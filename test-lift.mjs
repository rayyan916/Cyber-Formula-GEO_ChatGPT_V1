// End-to-end assisted runs start at the actual grid, with all five opponents.
// Check speed from the physics integrator rather than the rounded HUD.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  Race,
  lineup,
  cars,
  speedCap,
  activeCap,
  selectCircuit,
  SUNSHINE,
  liftMin,
  liftRecovery,
  liftDuration,
  point,
} from './src/race.js';
const dt = 1 / 120,
  gas = { throttle: true };
const advance = (r, s, input = gas) => {
  for (let i = 0; i < Math.round(s / dt); i++) r.step(dt, input);
};
const road = (assist = true, model = SUNSHINE) => {
  const r = new Race('Sun', model, 1, assist);
  Object.assign(r.player, { s: 31200, x: 0 });
  return r;
};
assert.deepEqual(
  [0, 1, 2].map((n) => speedCap(cars[SUNSHINE], n)),
  [730, 830, 870],
);
assert.deepEqual(
  [0, 1, 2].map((n) => speedCap(cars[5], n)),
  [730, 830, 870],
);
assert.ok(
  lineup.some((id) => id !== SUNSHINE && new Race('R', id, 1).all.some((d) => d.model === SUNSHINE)),
);
for (const tag of ['l', 'bl', 'sl'])
  for (let i = 0; i < 3; i++) {
    const image = readFileSync('src/frames/r12' + tag + '_' + i + '.webp');
    assert.equal(image.subarray(8, 12).toString(), 'WEBP');
  }
selectCircuit('sea');
for (const id of lineup) {
  const r = road(true, id),
    d = r.player;
  d.v = liftMin / 3.6;
  assert.equal(r.canLift(), id === SUNSHINE);
  assert.equal(r.beginLift(d, 0), false);
  r.startSpeedRun();
  assert.equal(r.beginLift(d, 1), false);
}
// Test the two sides, fan spool-up, physical lateral displacement and early touchdown.
for (const sign of [-1, 1]) {
  const r = road(false),
    d = r.player;
  d.v = (liftMin - 0.01) / 3.6;
  assert.equal(r.beginLift(d, sign), false);
  d.v = 80;
  assert.ok(r.beginLift(d, sign));
  assert.equal(r.beginLift(d, -sign), false);
  advance(r, 0.15);
  assert.ok(d.suction > 0.95 && d.lift === 0 && d.fan > 0.75 && d.liftState === 'lock');
  advance(r, 0.61);
  assert.ok(d.lift > 0.99 && d.bank * sign > 0.97 && d.x * sign > 0.2 && d.liftState === 'fly');
  assert.deepEqual(r.events.slice(0, 2), ['lock', 'lift']);
  advance(r, 0.12, { brake: true });
  assert.ok(d.liftState === 'land' && d.lift > 0 && d.lift < 1);
  advance(r, 0.36);
  assert.equal(d.lift, 0);
  assert.ok(d.liftCD > liftRecovery - 0.02 && !r.beginLift(d, sign));
  advance(r, liftRecovery + 0.05);
  assert.ok(r.canLift());
}
// Concurrent first and second stages. Heavy impact aborts thrust and sets down.
{
  const r = road(),
    d = r.player;
  d.v = 100;
  assert.ok(r.ignite());
  advance(r, 2.96);
  assert.ok(r.canSpiral() && r.ignite() && r.beginLift(d, -1));
  advance(r, 0.74);
  assert.ok(d.lift > 0.95 && d.spiral > 0 && d.twist > 0 && d.ext === 1 && d.v * 3.6 > 830);
  d.x = point(d.s).w;
  d.side = 14;
  r.step(dt, gas);
  assert.ok(r.hits === 1 && d.hit > 0 && d.side < 0 && d.liftTime <= 0.47 && d.spiral === 0);
  advance(r, 0.5);
  assert.ok(!d.lift && d.liftCD && d.cd);
}
{
  const r = road(),
    d = r.player;
  d.v = 80;
  assert.ok(r.beginLift(d, 1));
  advance(r, liftDuration, { ...gas, steer: 0.22 });
  assert.ok(!d.liftTime && !d.lift && d.liftCD > 0);
}
// At a straight with the assist active, all classes and setups must keep pulling.
for (const id of lineup)
  for (const mode of [0, 1, 2]) {
    const r = road(true, id),
      d = r.player;
    d.mode = mode;
    const peak = [0, 0, 0];
    for (let i = 0; i < 120 * 50 && d.s < 33900; i++) {
      if (!r.boosts && d.v * 3.6 >= d.car.v - 1e-6) assert.ok(r.ignite());
      if (r.canSpiral()) assert.ok(r.ignite());
      const stage = d.spiral ? 2 : d.boost ? 1 : 0;
      peak[stage] = Math.max(peak[stage], d.v * 3.6);
      r.step(dt, gas);
      assert.ok(!d.assistBrake && !d.liftTime && d.v * 3.6 <= activeCap(d) + 1e-7);
    }
    assert.deepEqual(
      peak.map(Math.round),
      [d.car.v, d.car.boostMax, d.car.spiral?.v || 0],
      d.car.name + ' setup ' + mode,
    );
  }
console.log('Assist reaches every limiter on a straight in all three driving modes');
selectCircuit('kowloon');
for (const id of lineup) {
  const r = new Race('GEO', id, 1, true),
    d = r.player,
    peak = [0, 0, 0];
  let braking = false,
    lifted = false;
  for (let i = 0; i < 120 * 200 && d.s < 5500; i++) {
    if (i % 6 === 0 && ((r.canBoost() && d.v * 3.6 >= d.car.v - 0.01) || r.canSpiral())) r.ignite();
    const stage = d.spiral ? 2 : d.boost ? 1 : 0;
    peak[stage] = Math.max(peak[stage], d.v * 3.6);
    r.step(dt, gas);
    assert.ok(d.v * 3.6 <= activeCap(d) + 1e-7);
    braking ||= d.assistBrake;
    lifted ||= d.lift > 0.85;
  }
  assert.ok(r.all.length === 6 && !r.speedRun && braking && d.s >= 5500);
  assert.equal(lifted, id === SUNSHINE);
  assert.deepEqual(peak.map(Math.round), [d.car.v, d.car.boostMax, d.car.spiral?.v || 0], d.car.name);
  console.log(
    'Kowloon 0–5.5 km',
    d.car.name,
    peak.map(Math.round).join('/'),
    'km/h',
    r.lifts,
    'lifts',
  );
}
const manual = new Race('Geo', SUNSHINE, 1, false);
advance(manual, 16);
assert.ok(!manual.lifts);
console.log('Manual and assisted Lifting Turn, landing, cooldown, boost and barrier contact OK');

// Hold throttle and activate each available stage as soon as the button
// lights up. This uses full-length six-car events with no simulated steering.
for (const track of ['kowloon', 'tko']) {
  selectCircuit(track);
  for (const id of [5, SUNSHINE]) {
    const r = new Race('Full throttle', id, 1, true),
      d = r.player,
      peak = [0, 0, 0];
    let over = 0,
      steps = 0;
    while (d.end == null && steps < 120 * 1400) {
      if (steps % 6 === 0 && (r.canBoost() || r.canSpiral())) r.ignite();
      const stage = d.spiral ? 2 : d.boost ? 1 : 0;
      peak[stage] = Math.max(peak[stage], d.v * 3.6);
      over += Number(d.v > 400 / 3.6);
      steps++;
      r.step(dt, gas);
    }
    assert.ok(d.end !== null && d.laps.length === 1 && r.spirals > 0);
    assert.deepEqual(peak.map(Math.round), [730, 830, 870]);
    console.log(
      track,
      d.car.name,
      peak.map(Math.round).join('/'),
      'km/h, time above 400 km/h',
      Math.round((100 * over) / steps) + '%',
    );
  }
}
