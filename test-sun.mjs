import { createSunshine } from './src/vehicle/sun/sunshine.js';
import { indexModel } from './src/vehicle/pack.js';
import assert from 'node:assert/strict';
import * as T from 'three';
const noop = () => {};
const ctx = new Proxy(
  {
    measureText() {
      return { width: 100, actualBoundingBoxAscent: 90, actualBoundingBoxDescent: 8 };
    },
  },
  {
    get(o, k) {
      return o[k] || noop;
    },
  },
);
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const eps = (a, b, tol = 1e-6) => assert(Math.abs(a - b) < tol, 'Mismatch ' + a + ' / ' + b);
for (const race of [true, false]) {
  const { model, animate, rig } = createSunshine({ race });
  indexModel(model);
  const nodes = new Map();
  let tris = 0,
    meshes = 0,
    vertices = 0;
  model.traverse((o) => {
    if (!o.isMesh) {
      nodes.set(o.name, o);
      return;
    }
    const g = o.geometry;
    for (let a of Object.values(g.attributes)) for (let v of a.array) assert(Number.isFinite(v));
    tris += g.index.count / 3;
    vertices += g.attributes.position.count;
    meshes++;
  });
  assert.equal(rig.wheels.length, 6);
  assert.equal(rig.steering.length, 4);
  assert.equal(rig.nozzles.length, 4);
  assert.equal(rig.lamps.length, 4);
  const positions = [];
  const loc = (p) => p.parent.localToWorld(new T.Vector3(...p.pt));
  const symmetric = (a, b) => {
    eps(a.x, -b.x);
    eps(a.y, b.y);
    eps(a.z, b.z);
  };
  for (let i = 0; i <= 40; i++) {
    const b = i / 40,
      phase = (5 * i) / 40;
    animate({ extension: b, phase, steer: 0.231, distance: 0.618 });
    model.updateMatrixWorld(true);
    for (const { h } of rig.motion) {
      assert(h.matrixWorld.elements.every(Number.isFinite));
      assert(h.scale.x > 0 && h.scale.y > 0 && h.scale.z > 0);
    }
    const lamps = rig.lamps.map(loc),
      jets = rig.nozzles.map(loc);
    symmetric(lamps[0], lamps[1]);
    symmetric(lamps[2], lamps[3]);
    symmetric(jets[0], jets[2]);
    symmetric(jets[1], jets[3]);
    if (i) assert(jets[0].y >= positions.at(-1) - 0.00001);
    positions.push(jets[0].y);
    for (const t of rig.wheels) {
      eps(t.group.rotation.x, 0.618 / t.radius);
      eps(t.group.getWorldPosition(new T.Vector3()).y, t.radius);
    }
    for (const p of rig.steering) eps(p.group.rotation.y, rig.turn * p.sign * p.ratio);
  }
  assert(positions[0] < 1.1 && positions.at(-1) > 1.17 && positions.at(-1) < 1.22);
  assert(nodes.get('Wing_L').rotation.z < -1.48);
  eps(nodes.get('Track_L').position.x, -0.535);
  eps(nodes.get('Needle').position.z, 3.07);
  assert(nodes.get('Spiral_Main_R').scale.x < 0.001);
  animate({ extension: 1, spiral: 1, phase: 2.3 });
  model.updateMatrixWorld(true);
  eps(nodes.get('Spiral_Main_R').scale.x, 1);
  eps(nodes.get('Spiral_Outboard_L').rotation.z, -2.3);
  assert(nodes.get('Wing_L').rotation.z < -1.59);
  assert(nodes.get('Ray_Main_R_7').rotation.y < -0.9);
  assert(nodes.get('FrontFlap_L').rotation.x > 0.02);
  assert(nodes.get('Slide_Outboard_R').position.x > 0.17);
  const clipNames = rig.motion.map((m) => m.h.name);
  assert.equal(clipNames.length, new Set(clipNames).size);
  animate({ extension: 0, spiral: 1 });
  eps(nodes.get('Slide_Main_L').position.x, 0);
  eps(nodes.get('Spiral_Main_L').scale.x, 0.0001);
  eps(nodes.get('Wing_L').rotation.z, 0);
  animate({ aero: 1 });
  eps(nodes.get('Wing_R').rotation.z, 0);
  eps(nodes.get('FrontFlap_R').rotation.x, 0.184);
  animate();
  eps(nodes.get('FrontFlap_R').rotation.x, 0);
  for (const d of [-1, 1]) {
    animate({ steer: d * 0.26, lift: 1 });
    model.updateMatrixWorld(true);
    for (const t of rig.wheels) assert(t.group.getWorldPosition(new T.Vector3()).y > t.radius);
    assert(nodes.get('Airborne').rotation.z * d < 0);
  }
  console.log({
    race,
    tris,
    meshes,
    vertices,
    actuators: rig.motion.length,
    jetHeight: [positions[0], positions.at(-1)],
  });
}
