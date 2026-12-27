// Builds the physics spec and tune for a car from the garage catalogue.
import { CARS } from '../ui/data.js';
import { CAR } from '../assets/car/spec.js';
import { TUNE } from './vehicle/params.js';

const cache = new Map();

export function carBuild(id) {
  const car = CARS.find(c => c.id === id) || CARS[0];
  let build = cache.get(car.id);
  if (!build) {
    const t = car.tune || {}, base = TUNE, mass = t.mass ?? CAR.mass, k = mass / CAR.mass, s = base.suspension;
    const spec = { ...CAR, mass };
    const tune = {
      ...base,
      body: { ...base.body, inertia: base.body.inertia.map(v => v * k), dragArea: base.body.dragArea * (t.drag ?? 1), downforceArea: base.body.downforceArea * (t.downforce ?? 1) },
      suspension: {
        ...s,
        tyreStiffness: s.tyreStiffness * k, tyreDamping: s.tyreDamping * k,
        spring: s.spring.map(v => v * k), bump: s.bump.map(v => v * k), rebound: s.rebound.map(v => v * k),
        antiRoll: s.antiRoll.map(v => v * k), stopStiffness: s.stopStiffness * k,
      },
      tyre: { ...base.tyre, mu: base.tyre.mu * (t.grip ?? 1), muRear: base.tyre.muRear * (t.grip ?? 1) },
      brakes: { ...base.brakes, front: base.brakes.front * (t.brakes ?? 1), rear: base.brakes.rear * (t.brakes ?? 1), hand: base.brakes.hand * (t.brakes ?? 1) },
      engine: { ...base.engine, curve: base.engine.curve.map(([rpm, nm]) => [rpm, nm * (t.torque ?? 1)]) },
      gearbox: { ...base.gearbox, final: base.gearbox.final * (t.final ?? 1) },
    };
    build = { car, spec, tune };
    cache.set(car.id, build);
  }
  return build;
}
