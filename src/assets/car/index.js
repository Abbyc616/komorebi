// The drivable car: merges parts by material, poses body, wheels and steering wheel, feeds lights and ground shade.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { G } from '../../core/globals.js';
import { applyMaterial } from '../../core/material.js';
import { LAYER } from '../../core/layers.js';
import { createCarMaterials } from './materials.js';
import { createDriverRig } from './fittings/rig.js';
import { CAR } from './spec.js';

const TINTS = { [0x7c7e82]: 'wool' };

const clean = g => { const o = new THREE.BufferGeometry(); const src = g.index ? g : g; o.setAttribute('position', src.attributes.position); o.setAttribute('normal', src.attributes.normal); if (src.index) o.setIndex(src.index); return o.index ? o.toNonIndexed() && indexed(o) : indexed(o); };
function indexed(g) { if (g.index) return g; const n = g.attributes.position.count, a = n > 65535 ? new Uint32Array(n) : new Uint16Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); return g; }
const plain = g => { const f = a => a.array instanceof Float32Array && !a.isInterleavedBufferAttribute ? a : new THREE.BufferAttribute(Float32Array.from({ length: a.count * 3 }, (_, i) => a.getComponent(Math.floor(i / 3), i % 3)), 3); const o = clean(g); o.setAttribute('position', f(o.attributes.position)); o.setAttribute('normal', f(o.attributes.normal)); return o; };

export function createCar(engine, set) {
  const { M, u } = createCarMaterials(engine), root = new THREE.Group(), body = new THREE.Group(); root.name = 'car'; root.add(body);
  const add = (parent, k, geometry, flags) => { const m = new THREE.Mesh(geometry); m.name = k; m.frustumCulled = false; applyMaterial(m, M[k], { probe: false, ...flags }); m.userData.cascades = [0]; parent.add(m); return m; };
  const moving = p => /^(driver-pullover|driver-cloth|driver-hand|driver-belts|driver-belt-steel|driver-buckle|head-)/.test(p.name || ''); // the rig or the profile switches these, they must stay on their own
  const attach = (parent, parts, flags = {}) => { // one mesh per material
    const by = new Map(); for (const p of parts || []) { const k = TINTS[p.tint] || (M[p.material] ? p.material : 'dark'); if (moving(p)) { const m = add(parent, k, plain(p.geometry), flags); m.userData.alone = true; m.userData.part = p.name; continue; } if (!by.has(k)) by.set(k, []); by.get(k).push(plain(p.geometry)); }
    for (const [k, list] of by) add(parent, k, list.length > 1 ? mergeGeometries(list, false) : list[0], flags);
  };
  const driver = new THREE.Group(), cockpit = body; body.add(driver); attach(body, [...set.body, ...(set.interior || [])]); attach(driver, set.driver);
  let steer = null; if (set.steeringWheel) { steer = new THREE.Group(); steer.position.set(...set.steeringWheel.pivot); attach(steer, set.steeringWheel.parts); steer.userData.axis = new THREE.Vector3(...set.steeringWheel.axis).normalize(); body.add(steer); }
  const wheels = set.wheels.map(w => { const hub = new THREE.Group(), spin = new THREE.Group(); hub.position.set(...w.position); hub.add(spin); attach(spin, w.spin); attach(hub, w.fixed); root.add(hub); return { hub, spin, rest: hub.position.clone(), was: new THREE.Matrix4(), angle: 0 }; });
  const rig = set.driver?.some(p => p.name === 'driver-pullover') ? createDriverRig(set.driver) : null; let look = 0, turn = 0, odd = false;
  // Body styles: aero pieces and a small stance drop give each garage car its own silhouette.
  const STANCE = { coupe: 0, sport: -0.022, gt: -0.038, rs: -0.052 };
  const aero = [];
  const box = (w, h, d, x, y, z, rx = 0, rz = 0) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz);
    return g.translate(x, y, z);
  };
  const kit = (styles, name, geometry, material = 'carbon') => {
    const m = add(body, material, geometry); m.name = name;
    m.userData.alone = true; m.userData.styles = styles; m.visible = false; aero.push(m);
  };
  const sport = ['sport', 'gt', 'rs'], winged = ['gt', 'rs'];
  kit(sport, 'aero-splitter', box(1.66, 0.025, 0.30, 0, 0.112, 2.42));
  kit(sport, 'aero-skirt-l', box(0.085, 0.035, 1.92, 0.925, 0.125, -0.05));
  kit(sport, 'aero-skirt-r', box(0.085, 0.035, 1.92, -0.925, 0.125, -0.05));
  kit(['sport'], 'aero-lip', box(1.48, 0.032, 0.15, 0, 0.838, -2.28, -0.16), 'paint');
  kit(winged, 'aero-wing-gt', box(1.66, 0.032, 0.28, 0, 1.16, -2.16, -0.11));
  kit(winged, 'aero-strut-l', box(0.028, 0.33, 0.11, 0.52, 0.99, -2.12));
  kit(winged, 'aero-strut-r', box(0.028, 0.33, 0.11, -0.52, 0.99, -2.12));
  kit(winged, 'aero-end-l', box(0.02, 0.18, 0.32, 0.83, 1.16, -2.16));
  kit(winged, 'aero-end-r', box(0.02, 0.18, 0.32, -0.83, 1.16, -2.16));
  kit(winged, 'aero-diffuser', box(1.34, 0.10, 0.20, 0, 0.20, -2.30), 'blackPlastic');
  kit(['rs'], 'aero-wing-rs', box(1.82, 0.036, 0.33, 0, 1.30, -2.19, -0.14));
  kit(['rs'], 'aero-end-rs-l', box(0.02, 0.23, 0.36, 0.91, 1.29, -2.19));
  kit(['rs'], 'aero-end-rs-r', box(0.02, 0.23, 0.36, -0.91, 1.29, -2.19));
  kit(['rs'], 'aero-canard-l', box(0.13, 0.018, 0.22, 0.92, 0.30, 1.92, 0, 0.22));
  kit(['rs'], 'aero-canard-r', box(0.13, 0.018, 0.22, -0.92, 0.30, 1.92, 0, -0.22));
  // Depth and shadow only need the shape, so everything that moves together is drawn there in one go instead of once per material.
  const own = new Set(['lightWhite', 'lightRed', 'lightRedOff', 'glass', 'lens']);
  for (const p of [body, driver, steer, ...wheels.flatMap(w => [w.hub, w.spin])]) {
    if (!p) continue; const list = p.children.filter(m => m.isMesh && !m.userData.alone && !own.has(m.name) && m.userData.mats.pre && m.userData.mats.shadow); if (list.length < 2) continue;
    const m = new THREE.Mesh(mergeGeometries(list.map(x => x.geometry), false)); m.name = 'shell'; m.frustumCulled = false; applyMaterial(m, M.shell, { probe: false }); m.userData.mats = { pre: M.shell.pre, shadow: M.shell.shadow }; m.material = M.shell.pre; m.userData.cascades = [0]; m.userData.only = LAYER.PRE; p.add(m);
    for (const x of list) { x.userData.mats = { main: x.userData.mats.main }; x.userData.castShadow = false; x.userData.only = LAYER.LIT; }
  }
  engine.addMesh(root);
  const all = []; root.traverse(o => { if (o.isMesh) all.push(o); });
  const spinM = new THREE.Matrix4(), tmp = new THREE.Vector3(), hl = [new THREE.Vector3(0.62, 0.60, 2.05), new THREE.Vector3(-0.62, 0.60, 2.05)];
  const car = {
    root, body, cockpit, driver, wheels, steer, uniforms: u, materials: M, spec: CAR, headPower: 5, tailPower: 1,
    /** s: vehicle state, dt only for the brake light fade */
    update(s) {
      root.position.set(s.pos[0], s.pos[1], s.pos[2]); root.quaternion.set(s.quat[0], s.quat[1], s.quat[2], s.quat[3]);
      wheels.forEach((w, i) => { const ws = s.wheels[i]; w.hub.position.y = w.rest.y + (ws.compression || 0); w.hub.rotation.y = ws.steer || 0; w.spin.rotation.x = ws.spin || 0; });
      // The hands stay on the rim, so the wheel turns no further than arms can follow. The driver looks where the car goes.
      const a = 1.15 * Math.tanh((s.wheels[0].steer || 0) * 4.4), gaze = Math.max(-0.62, Math.min(0.62, a * 0.42 - (s.driftAngle || 0) * 0.75)); turn += (a - turn) * 0.35; look += (gaze - look) * 0.08;
      if (steer) steer.quaternion.setFromAxisAngle(steer.userData.axis, turn); if (rig && driver.visible && (odd = !odd)) rig.update({ steer: turn, look });
      root.updateMatrixWorld(true); this.settlePrevious(); this.publish(s);
    },
    publish(s) {
      G.uCarInv.value.copy(root.matrixWorld).invert(); G.uCarOn.value = 1;
      hl.forEach((h, i) => G.uHeadPos.value[i].copy(h).applyMatrix4(root.matrixWorld)); G.uHeadDir.value.set(0, -0.09, 1).normalize().transformDirection(root.matrixWorld);
      G.uBrakePos.value.set(0, 0.55, -2.5).applyMatrix4(root.matrixWorld);
      const on = u.uLights.value > 0.5 ? 1 : 0, b = u.uBrake.value; G.uHeadCol.value.set(1, 0.96, 0.885).multiplyScalar(on * this.headPower); G.uBrakeCol.value.set(1.1, 0.05, 0.03).multiplyScalar((on * 0.005 + b * 0.05) * this.tailPower);
      engine.probe.pos.copy(tmp.set(0, 0.95, 0).applyMatrix4(root.matrixWorld));
    },
    /** A wheel turns up to a radian per frame. The full chord would smear the rim across the picture, so the motion vectors only see a small part of the spin. */
    settlePrevious() {
      for (const w of wheels) {
        const a = w.spin.rotation.x; let d = a - w.angle; d = Math.atan2(Math.sin(d), Math.cos(d)); d = Math.max(-0.28, Math.min(0.28, d));
        spinM.makeRotationX(a - d).premultiply(w.was); for (const m of w.spin.children) m.userData.prevMatrix?.copy(spinM);
        w.angle = a; w.was.copy(w.hub.matrixWorld);
      }
    },
    setPaint({ srgb, flake, metal }) { u.uPaint.value.set(srgb).multiplyScalar(0.8); u.uFlake.value.set(flake); u.uPaintMetal.value = metal; },
    setSparkle(v) { u.uSparkle.value = Math.max(0, +v || 0); },
    setSeat(srgb) { u.uSeat.value.set(srgb); },
    setRim(srgb) { u.uRim.value.set(srgb); },
    /** Switches the aero kit and stance to the chosen car type. */
    setStyle(style) {
      body.position.y = STANCE[style] ?? 0;
      for (const m of aero) m.visible = !!m.userData.styles?.includes(style);
      engine.post.reset = true;
    },
    /** Shows the chosen driver parts and paints cloth, trousers, hair and cap. */
    setProfile(p) {
      const female = p.gender === 'female', cloth = female ? 'driver-cloth-f' : 'driver-pullover', skin = female ? 'head-skin-f' : 'head-skin', belt = female ? '-f' : '';
      u.uCloth.value.set(p.cloth); u.uTrousers.value.set(p.trousers); u.uHair.value.set(p.hairColor); u.uCap.value.set(p.capColor || p.cloth);
      for (const m of driver.children) {
        const n = m.userData.part; if (!n) continue;
        if (n.startsWith('driver-cloth') || n === 'driver-pullover') m.visible = n === cloth;
        else if (n === 'driver-belts' || n === 'driver-belt-steel' || n === 'driver-buckle' || n === 'driver-belts-f' || n === 'driver-belt-steel-f' || n === 'driver-buckle-f') m.visible = n === 'driver-belts' + belt || n === 'driver-belt-steel' + belt || n === 'driver-buckle' + belt;
        else if (n === 'head-skin' || n === 'head-skin-f') m.visible = n === skin;
        else if (n.startsWith('head-hair-')) m.visible = n === 'head-hair-' + p.hair;
        else if (n === 'head-cap') m.visible = p.cap !== false;
      }
    },
  };
  return car;
}
/** Adapts the raw buildCar() format (designers' variants) for tests. */
export function setFromParts(c) { return { body: c.parts, interior: [], driver: [], wheels: (c.wheels || []).map(w => ({ position: w.position, spin: w.parts, fixed: [] })) }; }
