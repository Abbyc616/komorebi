// Pastel confetti thrown from the car when it crosses the finish line. Tumbling paper hearts and sparkles on slow, drag-limited flights.
import * as THREE from 'three';
import { applyMaterial, createMaterial } from '../../core/material.js';
import { rng } from '../../core/rng.js';
import { SpawnRing } from './common.js';

const VERTEX = /* glsl */`
mat3 spinMat(vec3 a, float t){ float c=cos(t), s=sin(t); vec3 k=a*(1.-c);
  return mat3(k.x*a.x+c,k.x*a.y+a.z*s,k.x*a.z-a.y*s, k.y*a.x-a.z*s,k.y*a.y+c,k.y*a.z+a.x*s, k.z*a.x+a.y*s,k.z*a.y-a.x*s,k.z*a.z+c); }
void vertexObject(inout Vertex v){
  float age=uTime-gA.w, life=gB.w;
  vConf=vec2(gC.z,gC.w); v.seed=gC.z;
  float size=gC.x*(1.-smoothstep(life*.78,life,age));
  if(age<0.||age>life||size<=0.){ v.pos=vec3(0.,-1e4,0.); return; }
  float k=gC.y, e=(1.-exp(-k*age))/k;
  vec3 p=gA.xyz+gB.xyz*e+vec3(0.,-2.3*age,0.);
  float flutter=(1.-exp(-age*1.6))*.24;
  p.x+=sin(age*5.3+gC.z*31.)*flutter; p.z+=cos(age*4.7+gC.z*17.)*flutter;
  p.y=max(p.y,groundHeight(p.xz)+.02);
  vec3 ax=normalize(hash32(vec2(gC.z*97.,3.))-.5);
  mat3 M=spinMat(ax,gC.z*40.+age*(6.+18.*fract(gC.z*17.)));
  v.pos=p+M*(v.pos*vec3(1.,.86,1.))*size; v.nrm=M*v.nrm; v.origin=p;
}`;

// Two shapes share one quad: a plump heart and a four-point sparkle, selected by each piece's seed.
const ALPHA = /* glsl */`
float alphaAt(){
  vec2 p=vUV*2.-1.;
  if(fract(vConf.x*7.31)<.6){
    p*=1.2; float a=dot(p,p)-1.;
    return clamp(.5-(a*a*a-p.x*p.x*p.y*p.y*p.y)*18.,0.,1.);
  }
  vec2 q=abs(p)*1.12;
  return clamp(.5-(pow(q.x,.55)+pow(q.y,.55)-1.)*7.,0.,1.);
}`;

const SURFACE = /* glsl */`
void surface(inout Surface s){
  float k=floor(vConf.y*6.);
  vec3 col=k<.5?vec3(1.,.38,.68):k<1.5?vec3(1.,.62,.48):k<2.5?vec3(.62,.45,.98)
    :k<3.5?vec3(.42,.86,.68):k<4.5?vec3(1.,.82,.42):vec3(1.,.68,.82);
  s.albedo=col; s.roughness=.5; s.sheen=.35; s.emissive=col*.18;
}`;

export class Confetti {
  constructor(engine) {
    this.engine = engine; this.r = rng('confetti');
    const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
    for (const k in base.attributes) g.setAttribute(k, base.attributes[k]);
    if (base.index) g.setIndex(base.index);
    this.ring = new SpawnRing(g, 360, ['gA', 'gB', 'gC']);
    this.material = createMaterial({ name: 'fx:confetti', side: 'double', probe: false, attrs: ['uv'], varyings: 'flat vec2 vConf;',
      vertexDecl: 'in vec4 gA, gB, gC; float groundHeight(vec2 p);', vertex: VERTEX, alpha: ALPHA, surface: SURFACE });
    this.mesh = new THREE.Mesh(g, this.material.main); this.mesh.name = 'fx:confetti';
    this.mesh.frustumCulled = false; this.mesh.visible = false;
    applyMaterial(this.mesh, this.material, { probe: false, shadow: false }); engine.addMesh(this.mesh);
  }
  /** Bursts from around the cabin, carrying some of the car's speed. s = vehicle state. */
  burst(s) {
    const now = this.engine.time, r = this.r;
    const q = new THREE.Quaternion(...s.quat), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q), left = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
    for (let i = 0; i < 220; i++) {
      const lat = r.range(-0.9, 0.9), along = r.range(-1.6, 1.2), spread = r.range(1.2, 4.8) * r.sign();
      const x = s.pos[0] + left.x * lat + fwd.x * along, y = s.pos[1] + r.range(0.75, 1.5), z = s.pos[2] + left.z * lat + fwd.z * along;
      const vx = left.x * spread + fwd.x * r.range(-1.5, 2.5) + s.vel[0] * 0.35 + r.range(-0.6, 0.6);
      const vy = r.range(2.8, 7.2);
      const vz = left.z * spread + fwd.z * r.range(-1.5, 2.5) + s.vel[2] * 0.35 + r.range(-0.6, 0.6);
      const life = r.range(3.8, 6.2), size = r.range(0.065, 0.115), drag = r.range(0.9, 1.6), seed = r(), kind = Math.floor(r() * 6);
      const o = this.ring.spawn(now + life), d = this.ring.data;
      d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = now;
      d[o + 4] = vx; d[o + 5] = vy; d[o + 6] = vz; d[o + 7] = life;
      d[o + 8] = size; d[o + 9] = drag; d[o + 10] = seed; d[o + 11] = kind;
    }
    this.mesh.visible = true;
  }
  update(now) { this.mesh.visible = this.ring.flush(now); }
  clear() { this.ring.clear(); this.mesh.visible = false; }
  dispose() { this.mesh.geometry.dispose(); }
}
