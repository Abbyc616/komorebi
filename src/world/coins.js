// Gold coins along every lane. One instanced mesh, spinning and bobbing in the vertex shader; collected coins are scaled to nothing.
import * as THREE from 'three';
import { createMaterial, applyMaterial } from '../core/material.js';

const SPACING = 17;    // metres between coins along a lane
const PICKUP = 2.35;   // metres from the car centre

export function createCoins(engine, layout) {
  const x = [], y = [], z = [], seed = [];
  for (const R of layout.roads) {
    const stride = Math.max(1, Math.round(SPACING / R.step)), margin = Math.ceil(8 / R.step);
    for (let i = margin, k = 0; i < R.n - margin; i += stride, k++) {
      const w = R.width[i], lat = Math.sin(i * 0.055 + R.index * 1.3) * Math.min(1.15, w * 0.28);
      const px = R.x[i] + R.tz[i] * lat, pz = R.z[i] - R.tx[i] * lat;
      x.push(px); y.push(layout.heightAt(px, pz) + 0.95); z.push(pz); seed.push((x.length * 0.6180339) % 1);
    }
  }
  const count = x.length, pos = new Float32Array(count * 4), rot = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    pos[o] = x[i]; pos[o + 1] = y[i]; pos[o + 2] = z[i]; pos[o + 3] = 1;
    rot[o] = 0; rot[o + 1] = 0; rot[o + 2] = 0; rot[o + 3] = seed[i];
  }
  const bufA = new THREE.InstancedInterleavedBuffer(pos, 4); bufA.setUsage(THREE.DynamicDrawUsage);
  const bufB = new THREE.InstancedInterleavedBuffer(rot, 4);
  const base = new THREE.CylinderGeometry(0.38, 0.38, 0.09, 18, 1).rotateZ(Math.PI / 2);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index; for (const k in base.attributes) geo.setAttribute(k, base.attributes[k]);
  geo.setAttribute('iA', new THREE.InterleavedBufferAttribute(bufA, 4, 0));
  geo.setAttribute('iB', new THREE.InterleavedBufferAttribute(bufB, 4, 0));
  geo.instanceCount = count;
  const material = createMaterial({
    name: 'coin', scatter: true, attrs: ['uv'],
    vertex: `vec3 vertexWorld(vec3 wp, Vertex v, float t) {
      vec3 p = wp - v.origin; float a = t * 2.6 + v.seed * 6.2831853; float c = cos(a), s = sin(a);
      p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
      return v.origin + p + vec3(0., sin(t * 2.0 + v.seed * 6.2831853) * 0.12, 0.);
    }`,
    surface: `void surface(inout Surface s) {
      float r = length(vUV - .5);
      float rim = smoothstep(.47, .43, r) * smoothstep(.34, .38, r), core = smoothstep(.22, .18, r);
      vec3 gold = mix(vec3(1., .58, .10), vec3(1., .88, .45), saturate(rim * .75 + core * .35));
      float glow = .72 + .28 * sin(uTime * 3.2 + vSeed * 20.);
      s.albedo = gold * .55; s.emissive = gold * glow * (.48 + .30 * rim); s.roughness = .26; s.metallic = .7; s.ao = 1.;
    }`,
  });
  const mesh = new THREE.Mesh(geo); mesh.name = 'coins'; mesh.frustumCulled = false;
  applyMaterial(mesh, material, { shadow: false, probe: false }); engine.addMesh(mesh);
  const active = new Uint8Array(count).fill(1);
  let got = 0;
  return {
    count, mesh,
    get collected() { return got; },
    reset() {
      if (!got) return; got = 0; active.fill(1);
      for (let i = 0; i < count; i++) pos[i * 4 + 3] = 1;
      bufA.needsUpdate = true;
    },
    /** Collects every coin within reach of (cx, cz), returns how many were taken. */
    collect(cx, cz) {
      let n = 0;
      for (let i = 0; i < count; i++) {
        if (!active[i]) continue;
        const dx = x[i] - cx, dz = z[i] - cz;
        if (dx * dx + dz * dz < PICKUP * PICKUP) { active[i] = 0; pos[i * 4 + 3] = 0; n++; }
      }
      if (n) { got += n; bufA.needsUpdate = true; }
      return n;
    },
  };
}
