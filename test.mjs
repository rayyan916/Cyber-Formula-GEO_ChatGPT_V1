// Run with npm test. No graphics device or network connection is required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  Race,
  L,
  point,
  wrap,
  street,
  hk,
  cars,
  lineup,
  speedCap,
  activeCap,
  drivetrain,
  modes,
  threshold,
  cooldown,
  queueTime,
  linkTime,
  venue,
  selectCircuit,
  gap,
  clamp,
  time,
} from './src/race.js';

const dt = 1 / 120;
const run = (r, seconds, c = {}) => {
  for (let i = 0; i < Math.round(seconds / dt); i++) r.step(dt, c);
};
const fresh = (model = 0, assist = true) => new Race('測試車手', model, 3, assist);

assert.ok(L > 7240 && L < 7260);
assert.equal(wrap(L), 0);
assert.deepEqual(point(0), point(L));
assert.equal(street(0)[1], '英皇道');
for (const street of ['英皇道', '高士威道', '軒尼詩道', '金鐘道', '龍和道', '維園道'])
  assert(hk.sectors.some((q) => q[1] === street));
assert.equal(time(59.9998), '01:00.000');
assert.equal(cars.length, 13);
assert.equal(lineup.length, cars.length);
assert.equal(new Set(lineup).size, cars.length);
assert.equal(lineup.at(-1), 12);
assert.ok(
  lineup.some((id) => id !== 11 && fresh(id).all.some((d) => d.model === 11)),
  'Vision can join as an opponent',
);
assert.equal(new Set(cars.map((v) => v.name)).size, cars.length);
assert.deepEqual(
  cars.filter((v) => v.spiral).map((v) => v.name),
  [
    'ν-Asurada AKF-0/G',
    'Ogre AN-21',
    'Zenith Asurada AKF-S0/G',
    'Phoenix Ogre AA-1',
    'VISION ASURADA',
    'SUNSHINE',
  ],
);
for (const [id, v] of cars.entries()) {
  assert.equal(new Set(fresh(id).all.map((d) => d.model)).size, 6);
  assert.ok([5, 6].every((model) => fresh(id).all.some((d) => d.model === model)));
  for (const paint of v.paints?.map((p) => p[3]) ?? [''])
    for (const form of v.spiral ? ['', 'b', 's'] : ['', 'b']) {
      for (const [group, count] of [
        ['c', 16],
        ['r', 3],
      ])
        for (let i = 0; i < count; i++) {
          if (group === 'r' && id < 3 && form === 'b') continue;
          const image = readFileSync('src/frames/' + group + id + paint + form + '_' + i + '.webp');
          assert.ok(image.byteLength > 2048 && image.subarray(8, 12).toString() === 'WEBP');
        }
    }
}
console.log('Thirteen-car garage with all preview and chase views OK');
// All thirteen cars in garage order. Measure actual wheel
// speed using the simulation with no edits to velocity or position after launch.
const rated = [
  ['Super Asurada 01', 505, 601],
  ['Garland SF-03/G', 695, 785],
  ['ν-Asurada AKF-0/G', 707, 810, 850],
  ['Al-Zard NP-1', 692, 785],
  ['Ogre AN-21', 710, 815, 855],
  ['SPIEGEL HP-022', 695, 785],
  ['ISSUXARK 00-X3/II', 685, 790],
  ['Zenith Asurada AKF-S0/G', 730, 830, 870],
  ['Phoenix Ogre AA-1', 730, 830, 870],
  ['Superion GTR', 435, 580],
  ['Stealth Jaguar Z-7', 390, 508],
  ['VISION ASURADA', 725, 815, 860],
  ['SUNSHINE', 730, 830, 870],
];
selectCircuit('sea');
for (const [idx, id] of lineup.entries()) {
  const [name, ...targets] = rated[idx],
    spec = cars[id];
  assert.equal(spec.name, name);
  assert.deepEqual(
    targets.map((_, i) => speedCap(spec, i)),
    targets,
  );
  const race = fresh(id);
  race.startSpeedRun();
  const d = race.player;
  for (let f = 0; f < 120 * 42 && d.end == null; f++) {
    if (!race.boosts && d.v * 3.6 >= spec.v - 1e-8) assert.ok(race.ignite());
    if (race.canSpiral()) assert.ok(race.ignite());
    race.step(dt, { throttle: true });
    assert.ok(d.v * 3.6 <= activeCap(d) + 1e-8);
    assert.ok(drivetrain(d.v)[1] <= 15200);
  }
  assert.ok(d.end > 0 && d.s >= 34000 && d.laps.length === 0 && race.all.length === 1);
  assert.deepEqual(race.speedRun.peak.map(Math.round), [targets[0], targets[1], targets[2] || 0]);
  assert.equal(race.spirals, spec.spiral ? 1 : 0);
  assert.equal(Math.round(d.max), targets.at(-1));
  console.log(name, 'km/h', race.speedRun.peak.map(Math.round).join(' / '));
  for (let mode = 0; mode < 3; mode++)
    for (const [i, max] of targets.entries()) {
      const test = fresh(id, false),
        t = test.player;
      Object.assign(t, {
        mode,
        s: 31600,
        x: 0,
        v: max / 3.6 - 0.025,
        boost: i === 1 ? 1 : 0,
        spiral: i === 2 ? 1 : 0,
      });
      Object.assign(test.all[0], { s: 31614, x: 0 });
      for (let j = 0; j < 5; j++) test.human(dt, { throttle: true });
      assert.equal(t.draft, true);
      assert.ok(Math.abs(t.v * 3.6 - max) < 1e-6);
      test.advance(t, 1);
      assert.ok(t.v * 3.6 <= spec.v + 1e-6);
    }
}
assert.equal(drivetrain(870 / 3.6)[0], 9);
selectCircuit('hk');
assert.equal(new Set(modes.map((v) => v.grip)).size, 3);
for (let s = 0; s < L; s += 2) {
  const p = point(s);
  assert.ok(p.w > 8 && p.safe > 18 && Number.isFinite(p.k));
  const q = point(s + 0.5);
  assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < 0.51, 'Unexpected jump at ' + s);
}
console.log('Circuit OK', L.toFixed(2), 'm,', hk.buildings.length, 'building outlines');
{
  const r = fresh(),
    d = r.player;
  assert.equal(d.rank, 6);
  assert.equal(r.canBoost(), false);
  assert.equal(r.ignite(), false);
  d.s = 1580;
  d.x = 0;
  run(r, 0.68, { throttle: true, steer: 1 });
  assert.ok(d.v > 10 && d.x > 1);
  const v = d.v;
  run(r, 1.4, { brake: true });
  assert.equal(d.v, 0);
  assert(d.v < v);
  d.v = (threshold - 0.01) / 3.6;
  assert.equal(r.canBoost(), false);
  d.v = (threshold + 0.01) / 3.6;
  assert.equal(r.ignite(), true);
  assert.equal(r.ignite(), false);
  run(r, 0.6, { throttle: true });
  assert.ok(d.ext > 0.94 && d.v > 78);
  run(r, d.car.life - 0.55, { throttle: true });
  assert.ok(d.boost === 0 && d.cd > 11 && r.ignite() === false);
  run(r, cooldown + 0.2);
  assert.equal(d.cd, 0);
  assert.ok(d.ext < 0.01);
}
{
  const r = fresh(),
    d = r.player;
  d.s = 1640;
  d.x = point(d.s).w - 1.49;
  d.v = 70;
  d.side = 14;
  assert.ok(r.ignite());
  r.step(dt, { steer: 1, throttle: true });
  assert.ok(r.hits === 1 && d.v < 60 && d.side < 0 && d.boost === 0 && d.cd > 0);
  const t = fresh(),
    car = t.player,
    other = t.all[0];
  Object.assign(other, { x: 0, s: 270, v: 21 });
  Object.assign(car, { x: 0.1, s: 266, v: 53 });
  t.contact(car, other);
  assert.ok(car.v < 45 && other.v > 21 && t.hits === 1);
  assert.ok(other.s - car.s >= 5.199);
  other.x = 1;
  other.s = 2;
  car.x = 0;
  car.s = L - 1;
  car.lap = 1;
  t.contact(other, car);
  assert.ok(other.s === 2 && car.s < L);
}
{
  const r = fresh(5);
  const d = r.player;
  d.twist = 0.5;
  d.ext = 1;
  const other = r.all[0];
  Object.assign(other, { x: 0, s: 260, v: 32 });
  Object.assign(d, { x: 3.1, s: 260, v: 32 });
  r.contact(d, other);
  assert.ok(d.x - other.x > 3.2, 'Space for the rotating Zenith wing');
}
{
  // The AA-1 must make room for the four extended rear cones and the rising wings.
  const r = fresh(6),
    d = r.player;
  const other = r.all.find((o) => o.model === 3);
  Object.assign(d, { x: 0, s: 265.33, v: 40 });
  Object.assign(other, { x: 0, s: 260, v: 43 });
  r.contact(d, other);
  assert.equal(other.s, 260, 'Clearance in normal trim');
  d.ext = d.twist = 1;
  r.contact(d, other);
  assert.ok(other.s < 260, 'Allow room for AA-1 nozzles');
  Object.assign(d, { x: 2.97, s: 260 });
  Object.assign(other, { x: 0, s: 260 });
  r.contact(d, other);
  assert.ok(d.x - other.x > 2.99, 'Allow room for AA-1 tailplanes');
}
{
  // A fully raised wing clears the same gap that the moving tip sweeps through.
  const r = fresh(11),
    d = r.player,
    other = r.all.find((o) => o.model === 6);
  for (const ext of [0, 0.4, 1]) {
    Object.assign(d, { s: 260, x: 3.19, ext, v: 25 });
    Object.assign(other, { s: 260, x: 0, v: 25 });
    r.contact(d, other);
    if (ext === 0.4) assert.ok(d.x - other.x > 3.23);
    else assert.equal(d.x - other.x, 3.19);
  }
  Object.assign(d, { s: 265.18, x: 0, ext: 0 });
  r.contact(d, other);
  assert.equal(other.s, 260);
  d.ext = 1;
  r.contact(d, other);
  assert.ok(other.s < 260, 'Extended Vision exhausts have clearance');
}
console.log('Steering, braking, boost threshold, cooldown and collisions OK');

selectCircuit('sea');
function straight(model) {
  const r = fresh(model);
  Object.assign(r.player, { s: 31600, x: 0, v: 71 });
  return r;
}
const pedal = { throttle: true };
{
  const r = lineup
    .filter((id) => id !== 11)
    .map((id) => fresh(id))
    .find((q) => q.all.some((d) => d.model === 11));
  const opponent = r.all.find((d) => d.model === 11);
  Object.assign(opponent, { s: 31600, v: 725 / 3.6 });
  assert.ok(r.ignite(opponent));
  for (let frame = 0; frame < 5 * 120; frame++) {
    if (r.canSpiral(opponent)) r.ignite(opponent);
    r.advance(opponent, dt);
  }
  assert.ok(opponent.spiral > 0 && opponent.helixPhase > 0 && opponent.twist === 1);
  assert.equal(r.spirals, 0, 'Opponent boost must not be counted for the player');
  assert.equal(activeCap(opponent), 860);
}

for (const model of [0, 1, 2, 7, 8, 9, 10]) {
  const r = straight(model),
    d = r.player;
  assert.ok(r.ignite());
  run(r, d.car.life - 1, pedal);
  assert.ok(!r.ignite() && !r.canSpiral());
  run(r, 1, pedal);
  assert.equal(d.link, 0);
  assert.equal(d.spiral, 0);
  assert.equal(d.cd, cooldown);
}
for (const model of [3, 4, 5, 6, 11, 12]) {
  const r = straight(model),
    d = r.player;
  const idle = fresh(model);
  assert.ok(!idle.ignite() && !idle.canSpiral());
  assert.ok(!r.canSpiral() && !r.startSpiral(d) && r.canBoost());
  assert.ok(r.ignite());
  assert.ok(!r.ignite());
  run(r, d.car.life - queueTime - dt, pedal);
  assert.ok(!r.canSpiral());
  r.step(dt, pedal);
  assert.ok(r.canSpiral() && r.ignite() && !r.ignite());
  assert.ok(d.queued && d.boost > 0 && !d.spiral);
  run(r, queueTime - dt, pedal);
  assert.ok(d.boost > 0 && !d.spiral);
  const first = d.v;
  r.step(dt, pedal);
  assert.equal(d.boost, 0);
  assert.equal(d.spiral, d.car.spiral.life);
  assert.ok(!d.queued && d.cd === 0 && !r.canBoost() && !r.ignite());
  run(r, 0.85, pedal);
  assert.ok(d.twist === 1 && d.ext === 1 && d.v > first + 8 && d.v * 3.6 <= d.car.spiral.v + 1e-8);
  run(r, d.car.spiral.life - 0.85, pedal);
  assert.equal(d.spiral, 0);
  assert.equal(d.cd, cooldown);
  assert.ok(!r.ignite());
  assert.deepEqual(r.events, ['boost', 'armed', 'spiral']);
  assert.equal(r.spirals, 1);
  console.log(d.car.name, 'spiral OK', Math.round(first * 3.6), '→', Math.round(d.max), 'km/h');
  for (let j = 0; j < cooldown * 120; j++) r.advance(d, dt);
  assert.ok(!d.cd && !d.twist && !d.ext && r.canBoost());
  const late = straight(model);
  late.ignite();
  run(late, late.player.car.life + linkTime - dt, pedal);
  assert.ok(late.player.link > 0 && late.ignite());
  assert.ok(late.player.spiral > 0 && !late.player.link && !late.player.cd && !late.ignite());
  const expired = straight(model);
  expired.ignite();
  run(expired, expired.player.car.life + linkTime, pedal);
  assert.ok(
    !expired.canSpiral() && !expired.ignite() && !expired.player.link && expired.player.cd > 10,
  );
  for (const phase of ['boost', 'queued', 'link', 'spiral']) {
    const a = straight(model),
      b = a.player;
    a.ignite();
    if (phase !== 'boost') run(a, b.car.life - 1, pedal);
    if (phase === 'queued' || phase === 'spiral') a.ignite();
    if (phase === 'link' || phase === 'spiral') run(a, 1.1, pedal);
    assert.ok(b[phase]);
    a.impact(0.35);
    assert.ok(!b.queued && !b.spiral && !b.link && !b.boost && b.cd === cooldown && !a.ignite());
    run(a, 1);
    assert.ok(b.twist === 0 && b.ext === 0 && b.cd > 10);
  }
}
console.log(
  'No early ignition, stacking or missed cooldown. Both collision paths and late handovers OK.',
);
selectCircuit('hk');
for (const [model, count, assist] of [
  [7, 1, true],
  [8, 1, true],
  [9, 1, true],
  [10, 1, true],
  [11, 1, true],
  [11, 3, false],
  [12, 1, true],
  [12, 3, false],
  [0, 3, true],
  [1, 5, false],
  [2, 10, true],
  [0, 15, true],
  [3, 3, true],
  [4, 3, true],
  [5, 3, true],
  [5, 5, false],
  [6, 3, true],
  [6, 5, false],
  [3, 5, false],
  [4, 5, false],
]) {
  const race = new Race('車手', model, count, assist),
    d = race.player;
  for (let i = 0; d.end === null && i < 120 * 170 * count; i++) {
    const p = point(d.s);
    const steer = clamp(
      -d.x * 0.098 - d.side * 0.037 + p.k * d.v * d.v * (assist ? 0.002 : 0.0108),
      -1,
      1,
    );
    if (race.canBoost() && p.safe > 106) race.ignite();
    if (race.canSpiral() && p.spiralSafe > 127) race.ignite();
    race.step(dt, { throttle: true, brake: !assist && d.v > p.safe * 1.03, steer });
    if (i % 120 === 0) {
      assert.ok(Math.abs(d.x) < point(d.s).w - 1.48);
      assert.ok(d.v >= 0 && Number.isFinite(d.v) && d.lap <= count);
    }
  }
  assert.ok(d.end > 0);
  assert.equal(d.laps.length, count);
  assert.equal(d.lap, count);
  assert.equal(race.events.filter((q) => q === 'lap').length, count - 1);
  assert.equal(race.order.length, 6);
  assert.ok(race.boosts > 0);
  if (cars[model].spiral) assert.ok(race.spirals > 0);
  assert.ok(Math.abs(d.end - d.laps.reduce((a, b) => a + b, 0)) < 0.00001);
  assert.equal(race.order[d.rank - 1], d);
  assert.equal(new Set(race.all.map((q) => q.rank)).size, 6);
  const t = race.t;
  run(race, 1, { throttle: true });
  assert.equal(race.t, t);
  console.log(
    'OK',
    d.car.name,
    '|',
    count,
    'laps |',
    assist ? 'assisted' : 'manual',
    '|',
    time(d.end),
    '| P' + d.rank,
  );
}
for (const id of ['tokyo', 'hakone']) {
  selectCircuit(id);
  const start = point(0),
    end = point(L);
  assert.equal(venue.id, id);
  assert.equal(new URL(venue.link).searchParams.get('travelmode'), 'driving');
  let top = 0;
  for (let s = 0; s < L; s += 1.5) {
    const p = point(s),
      next = point(s + 1.5);
    assert.ok(p.w > 5.5 && Number.isFinite(p.k) && p.safe > 0 && Math.abs(p.slope) < 0.14);
    const len = Math.hypot(next.x - p.x, next.z - p.z, next.y - p.y);
    assert.ok(len > 1.35 && len < 1.52, 'Continuity at ' + s + ' m');
    top = Math.max(top, p.y);
  }
  if (venue.open) {
    assert.ok(L > 16600 && L < 16700);
    assert.equal(wrap(L + 1), L);
    assert.equal(gap(L - 1), L - 1);
    assert.ok(Math.abs(top - 874) < 0.3 && Math.abs(start.y - 97) < 1 && Math.abs(end.y - 735) < 1);
    assert.ok(Math.hypot(start.x - end.x, start.z - end.z) > 7600);
    assert.ok(
      venue.data.sight.length > 0 && venue.data.sight.every((x) => x > L - 500 && x < L + 0.05),
    );
    assert.equal(street(L)[1], '蘆之湖');
    assert.ok(new Race('B', 3, 15).count === 1);
  } else {
    assert.ok(venue.wet && L > 17600 && L < 17700);
    assert.equal(wrap(L), 0);
    assert.deepEqual(start, end);
    assert.ok(Math.abs(gap(L - 1) + 1) < 0.01);
    for (const label of ['台場', '彩虹大橋', '芝浦', '銀座', '辰巳', '東京灣岸線'])
      assert.ok(venue.data.sectors.some((x) => x[1] === label));
    for (const count of [3, 5, 10, 15]) assert.equal(new Race('A', 3, count).count, count);
  }
  for (const model of lineup) {
    const r = new Race('車手', model, 3, true),
      d = r.player;
    assert.equal(r.count, venue.open ? 1 : 3);
    assert.equal(r.all.length, 6);
    for (let i = 0; i < 120 * 900 * r.count && d.end === null; i++) {
      const p = point(d.s);
      if (r.canBoost() && p.safe > 98) r.ignite();
      if (r.canSpiral() && p.spiralSafe > 90) r.ignite();
      r.step(dt, {
        throttle: true,
        steer: clamp(-d.x * 0.109 - d.side * 0.05 + p.k * d.v * d.v * 0.001, -1, 1),
      });
      if (i % 120 === 0) assert.ok(d.v >= 0 && Number.isFinite(d.v) && d.lap <= r.count);
    }
    assert.ok(d.end > 0 && d.rank >= 1 && d.rank <= 6);
    assert.equal(d.laps.length, r.count);
    assert.ok(Math.abs(d.laps.reduce((a, b) => a + b, 0) - d.end) < 0.002);
    assert.ok(d.s >= L * r.count);
    if (!cars[model].spiral) assert.equal(r.spirals, 0);
    if (!venue.open && cars[model].spiral) assert.ok(r.spirals > 0);
    console.log(venue.name, d.car.name, r.count, time(d.end), r.spirals, 'spirals');
  }
}
for (const id of ['west', 'sea', 'osaka', 'kyoto']) {
  selectCircuit(id);
  const sea = id === 'sea';
  assert.equal(venue.id, id);
  assert.ok(Math.abs(L - (id === 'osaka' ? 86575 : id === 'kyoto' ? 41171 : sea ? 58339 : 9429)) < 2);
  assert.deepEqual(point(0), point(L));
  const { sectors, buildings, center } = venue.data;
  assert.ok(buildings.length > 2000);
  assert.equal(new Set(center.map((a) => a.slice(0, 2).join('/'))).size, center.length);
  assert.equal(new URL(venue.link).searchParams.get('travelmode'), 'driving');
  let cursor = -1;
  for (const label of id === 'osaka'
    ? [
        '伊丹',
        '11號',
        '1號環狀',
        '大手前',
        '大阪城・',
        '大阪城公園',
        '御堂筋・心齋橋',
        '道頓堀',
        '新世界・通天閣',
        '26號',
        '住吉大社・阪堺',
        '4號',
        '5號灣岸線・天保山大橋',
        '日本環球影城',
        '2號淀川左岸線',
        '伊丹',
      ]
    : id === 'kyoto'
      ? [
          '清水寺',
          '東大路',
          '本町通・伏見稻荷',
          '四條通・錦市場',
          '堀川通',
          '二條城',
          '三條通',
          '渡月橋',
          '竹林',
          '丸太町通',
          '烏丸通・京都御所',
          '今出川',
          '白川通',
          '鹿谷通・哲學之路',
          '祇園',
          '清水寺',
        ]
      : sea
        ? [
            '南豐紗廠',
            '荃灣路',
            '青衣西北',
            '青馬大橋',
            '馬灣',
            '汲水門',
            '北大嶼山',
            '香港國際機場',
            '屯門赤鱲角隧道',
            '龍富路',
            '皇珠路',
            '青山灣',
            '大欖',
            '深井',
            '汀九',
            '南豐紗廠',
          ]
        : [
            '皇后像廣場',
            '蘭桂坊',
            '大館',
            '堅道',
            '般咸道',
            '香港大學',
            '山道',
            '山道天橋',
            '干諾道西',
            '中山紀念公園',
            '干諾道中',
            '皇后像廣場',
          ]) {
    const k = sectors.findIndex(([s, v], i) => i > cursor && v.includes(label));
    assert.ok(k > cursor, label);
    cursor = k;
  }
  for (let i = 0; i < L; i += 1.5) {
    const a = point(i),
      b = point(i + 1.5);
    const length = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    assert.ok(
      length > 1.34 && length < 1.51 && a.w > 5.5 && a.safe >= 9.9 && Math.abs(a.slope) < 0.19,
      id + ' near ' + i,
    );
  }
  if (venue.kansai) {
    assert.equal(venue.data.links.length, 3);
    for (const a of venue.data.links)
      assert.equal(new URL(a).searchParams.get('travelmode'), 'driving');
    if (id === 'osaka')
      assert.ok(
        point(44615).y > 49 &&
          point(65500).y < 0 &&
          Math.abs(point(45905).y - point(59786).y) > 15 &&
          Math.abs(point(45923).y - point(62758).y) > 19,
      );
    else assert.ok(Math.abs(point(23374).y - 40) < 2);
  } else
    assert.ok(sea ? point(33400).y < -45 && point(7730).y > 69 : point(5900).y - point(6510).y > 30);
  for (const model of [5, 6, 7, 8, 9, 10, 11, 12]) {
    const r = new Race('測試', model, 1, true),
      d = r.player;
    for (let i = 0; i < 120 * 1600 && d.end === null; i++) {
      const p = point(d.s);
      if (r.canBoost() && p.safe > 89) r.ignite();
      if (r.canSpiral() && p.spiralSafe > 89) r.ignite();
      r.step(dt, {
        throttle: true,
        steer: clamp(-d.x * 0.109 - d.side * 0.05 + p.k * d.v * d.v * 0.001, -1, 1),
      });
    }
    assert.ok(
      d.end > 0 && r.all.length === 6 && d.laps.length === 1 && d.s >= L && r.order[d.rank - 1] === d,
    );
    console.log(
      venue.name,
      d.car.name,
      time(d.end),
      r.boosts,
      'boosts',
      r.spirals,
      'spirals',
      d.rank,
      'of 6',
    );
    if (!cars[model].spiral) assert.equal(r.spirals, 0);
    else if (sea || venue.kansai) assert.ok(r.spirals > 0);
  }
}
selectCircuit('hk');
assert.ok(L > 7240 && L < 7260);
console.log('Return to Hong Kong, all OK.');

// Cross-country stages and the street circuit share the same race controller.
for (const [id, km, bridges] of [
  ['seto', 79.498, 9],
  ['falls', 13.565, 1],
  ['york', 2.974, 2],
  ['london', 140.965, 16],
  ['kowloon', 43.74, 8],
  ['tko', 22.603, 3],
]) {
  selectCircuit(id);
  const meta = venue.data;
  assert.ok(Math.abs(L - km * 1000) < 2);
  assert.equal(venue.open || false, !venue.metro && id !== 'york');
  assert.equal(meta.bridges.length, bridges);
  if (venue.metro) {
    assert.equal(venue.wet, id === 'london');
    assert.equal(meta.spots.length, { kowloon: 29, tko: 19, london: 30 }[id]);
    assert.ok(meta.links.length === meta.sections.length && meta.sites);
    assert.deepEqual(point(0), point(L));
    assert.ok(meta.links.every((link) => new URL(link).searchParams.get('travelmode') === 'driving'));
    assert.ok(meta.roadNames[0][0] === 0 && meta.roadNames.length > meta.sectors.length);
    for (const [s, title] of meta.spots) {
      assert.ok(
        Object.values(meta.sites).some(([at, , label]) => title === label && Math.abs(at - s) <= 185),
      );
      assert.ok(street(s)[1]);
    }
    const file = { kowloon: 'Kowloon', tko: 'Tseung-Kwan-O', london: 'London-Night' }[id];
    const route = JSON.parse(readFileSync('routes/' + file + '.geojson'));
    const line = route.features.find((f) => f.geometry.type === 'LineString');
    assert.deepEqual(line.geometry.coordinates[0], line.geometry.coordinates.at(-1));
    assert.equal(line.geometry.coordinates.length, meta.center.length + 1);
    assert.ok(Math.abs(line.properties.metres - L) < 0.1);
    assert.ok(meta.spots.every(([s], i) => !i || s > meta.spots[i - 1][0]));
  }
  assert.ok(meta.spots.every(([s]) => s >= 0 && s < L));
  for (let d = 0; d < L; d += 2) {
    const q = point(d);
    assert.ok(
      Number.isFinite(q.y) &&
        Number.isFinite(q.safe) &&
        Math.abs(q.k) * q.w < 0.95 &&
        q.w >= 4.2 &&
        Math.abs(q.slope) < 0.12,
      id + ' at ' + d,
    );
  }
  if (id === 'falls') assert.ok(point(3000).spray > 0.95 && point(5010).spray === 0);
  for (const i of [1, 3, 5, 10, 15]) assert.equal(new Race('測試', 7, i).count, venue.open ? 1 : i);
  for (const model of venue.metro ? lineup : [0, 7, 5, 6, 9, 10, 11, 12]) {
    const race = new Race('車手', model, id === 'york' ? 3 : 1, true);
    const pilot = race.player;
    for (let j = 0; j < 120 * (id === 'london' ? 4600 : 2200) && pilot.end == null; j++) {
      if (race.canBoost() || race.canSpiral()) race.ignite();
      race.step(1 / 120, { throttle: true });
    }
    assert.ok(pilot.end > 1);
    assert.equal(pilot.laps.length, race.count);
    assert.equal(new Set(race.order.map((o) => o.rank)).size, 6);
    console.log(
      id,
      model,
      'finish',
      pilot.end.toFixed(1),
      race.hits,
      'hits',
      race.boosts,
      'boosts',
      race.spirals,
      'spirals',
    );
  }
}
selectCircuit('hk');
