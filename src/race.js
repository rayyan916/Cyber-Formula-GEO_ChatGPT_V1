// World axes in metres: +X east, +Z south, positive offset on driver's right.
import hk from './data/hk.json' with { type: 'json' };
import tokyo from './data/tokyo.json' with { type: 'json' };
import hakone from './data/hakone.json' with { type: 'json' };
import west from './data/west.json' with { type: 'json' };
import sea from './data/sea.json' with { type: 'json' };
import osaka from './data/osaka.json' with { type: 'json' };
import kyoto from './data/kyoto.json' with { type: 'json' };
import seto from './data/seto.json' with { type: 'json' };
import falls from './data/falls.json' with { type: 'json' };
import york from './data/york.json' with { type: 'json' };
import london from './data/london.json' with { type: 'json' };
import kowloon from './data/kowloon.json' with { type: 'json' };
import tko from './data/tko.json' with { type: 'json' };
export { hk };
const hkDriving = (a, stops) =>
  'https://www.google.com/maps/dir/?api=1&hl=zh-HK&origin=' +
  a +
  '&destination=' +
  a +
  '&waypoints=' +
  stops.join('%7C') +
  '&travelmode=driving';
export const clamp = (x, l, h) => Math.min(h, Math.max(l, x)),
  mix = (a, b, f) => a + (b - a) * f;
const dirs = 'https://www.google.com/maps/dir/?api=1&';
const base = {
  id: 'hk',
  name: '香港島北街道賽道',
  short: '香港島北',
  en: 'HONG KONG ISLAND NORTH',
  area: '港島北',
  tag: '黃昏　晴天',
  data: hk,
  origin: [114.16, 22.28],
  scale: [103053, -110742],
  link: 'https://www.google.com/maps/@22.28057,114.17867,15z?hl=zh-HK',
};
export const venues = [
  base,
  {
    id: 'west',
    name: '港島西高速賽',
    short: '港島西',
    en: 'HONG KONG ISLAND WEST',
    area: '中西區',
    tag: '14:00　晴朗',
    data: west,
    hkNew: true,
    link: hkDriving('22.281384,114.160277', [
      '22.280768,114.155070',
      '22.282016,114.153868',
      '22.281705,114.151558',
      '22.284408,114.142635',
      '22.284485,114.135767',
      '22.281546,114.131552',
      '22.287880,114.136098',
      '22.287881,114.150634',
    ]),
  },
  {
    id: 'sea',
    name: '青馬大橋高速賽',
    short: '青馬大橋',
    en: 'TSING MA BRIDGE',
    area: '新界西及離島',
    tag: '18:00　微雲晚霞',
    data: sea,
    hkNew: true,
    sea: true,
    link: hkDriving('22.374440,114.109976', [
      '22.368254,114.111111',
      '22.360272,114.090856',
      '22.349237,114.067545',
      '22.289969,113.949577',
      '22.313168,113.937126',
      '22.349880,113.957190',
      '22.387053,113.969008',
      '22.361593,114.045448',
    ]),
  },
  {
    id: 'tokyo',
    name: '東京灣岸高速賽',
    short: '東京灣岸',
    en: 'TOKYO BAYSIDE',
    area: '東京都',
    tag: '20:00　雨後濕地',
    data: tokyo,
    wet: true,
    link:
      dirs +
      'origin=35.6352125,139.7714797&destination=35.6352125,139.7714797&waypoints=35.6550386,139.7600898%7C35.6585094,139.8085318%7C35.6392005,139.7992151&travelmode=driving',
  },
  {
    id: 'hakone',
    name: '箱根山岳極速賽',
    short: '箱根山岳',
    en: 'HAKONE HILL CLIMB',
    area: '神奈川縣',
    tag: '06:00　晴有薄霧',
    data: hakone,
    open: true,
    link:
      dirs +
      'origin=35.2335336,139.1043474&destination=35.1989431,139.0296486&waypoints=35.2441665,139.0600552%7C35.237823,139.046851%7C35.217497,139.0384854&travelmode=driving',
  },
  {
    id: 'osaka',
    name: '大阪城市高速賽',
    short: '大阪',
    en: 'OSAKA CITY EXPRESS',
    area: '大阪府',
    tag: '17:30　微雲暮色',
    data: osaka,
    hkNew: true,
    kansai: true,
    link: osaka.links[0],
  },
  {
    id: 'kyoto',
    name: '京都傳統高速賽',
    short: '京都',
    en: 'KYOTO HERITAGE',
    area: '京都府',
    tag: '17:30　微雲夕照',
    data: kyoto,
    hkNew: true,
    kansai: true,
    link: kyoto.links[0],
  },
  {
    id: 'seto',
    name: '瀨戶內海高速賽',
    short: '瀨戶內海',
    en: 'SHIMANAMI KAIDO',
    area: '日本・廣島至愛媛',
    tag: '13:00　晴朗',
    data: seto,
    expedition: true,
    hkNew: true,
    open: true,
    ends: ['向島', '今治'],
    link: seto.links[0],
  },
  {
    id: 'falls',
    name: '津巴布韋維多利亞瀑布高速賽',
    short: '維多利亞瀑布',
    en: 'VICTORIA FALLS',
    area: '津巴布韋至贊比亞',
    tag: '13:00　晴有水霧',
    data: falls,
    expedition: true,
    hkNew: true,
    open: true,
    ends: ['瀑布鎮', '利文斯敦'],
    link: falls.links[0],
  },
  {
    id: 'york',
    name: '英國約克市高速賽',
    short: '約克市',
    en: 'YORK CITY',
    area: '英國・北約克郡',
    tag: '18:00　夕照',
    data: york,
    expedition: true,
    hkNew: true,
    link: york.links[0],
  },
  ...[
    ['london', london, '英國倫敦市高速賽', '倫敦市', 'LONDON NIGHT CIRCUIT', '英國・倫敦及溫莎'],
    ['kowloon', kowloon, '九龍高速賽', '九龍', 'KOWLOON CIRCUIT', '中國香港・九龍半島'],
    ['tko', tko, '將軍澳高速賽', '將軍澳', 'TSEUNG KWAN O CIRCUIT', '中國香港・將軍澳'],
  ].map(([id, data, name, short, en, area]) => ({
    id,
    data,
    name,
    short,
    en,
    area,
    tag: id === 'london' ? '21:00　雨後微霧' : '14:00　晴朗',
    metro: true,
    expedition: true,
    hkNew: true,
    wet: id === 'london',
    link: data.links[0],
  })),
];
const ramp = (s, a, b) => 0.5 - 0.5 * Math.cos(Math.PI * clamp((s - a) / (b - a), 0, 1));
export let venue = base,
  L;
let ds, N, table, at, corners;
export function wrap(s) {
  return venue.open ? clamp(s, 0, L) : ((s % L) + L) % L;
}
export function gap(s) {
  return venue.open ? s : wrap(s + L / 2) - L / 2;
}
export function street(s) {
  const d = wrap(s),
    rows = venue.data.roadNames || venue.data.sectors;
  let i = rows.length - 1;
  while (i > 0 && rows[i][0] > d) i--;
  return rows[i];
}
export function selectCircuit(id = 'hk') {
  const next = venues.find((v) => v.id === id);
  if (!next) throw new Error('Unknown circuit');
  if (venue === next && table) return;
  venue = next;
  const P = venue.data.center,
    open = !!venue.open,
    wet = venue.wet,
    original = venue === base,
    n = P.length - (open ? 1 : 0),
    D = [0];
  for (let i = 1; i <= n; i++) {
    const a = P[i - 1],
      b = P[i % P.length];
    D.push(D[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], original ? 0 : b[2] - a[2]));
  }
  L = D[n];
  N = Math.round(L / 2);
  ds = L / N;
  table = [];
  corners = [];
  for (let i = 0, j = 0; i < N + (open ? 1 : 0); i++) {
    const s = i * ds;
    while (j < n - 1 && D[j + 1] <= s) j++;
    const a = P[j],
      b = P[(j + 1) % P.length],
      f = (s - D[j]) / (D[j + 1] - D[j]);
    const y = original
      ? 1.45 * (ramp(s, 2580, 3110) - ramp(s, 3290, 3760)) +
        6.5 * (ramp(s, 5490, 5740) - ramp(s, 5880, 6120)) +
        1.75 * (ramp(s, 6150, 6370) - ramp(s, 6450, 6660)) +
        0.12 * Math.sin((12 * Math.PI * i) / N)
      : mix(a[2], b[2], f);
    const w = venue.expedition
      ? mix(a[3], b[3], f)
      : venue.kansai
        ? venue.id === 'osaka'
          ? 5.7 +
            0.86 *
              (ramp(s, 950, 1450) -
                ramp(s, 16214, 16680) +
                ramp(s, 38600, 39000) -
                ramp(s, 49600, 50000) +
                ramp(s, 59000, 59700) -
                ramp(s, 69400, 70000) +
                ramp(s, 74000, 74500) -
                ramp(s, 85800, 86100)) +
            2.7 * (ramp(s, 24685, 24862) - ramp(s, 25780, 26040))
          : 5.64 +
            1.42 *
              (ramp(s, 10040, 10160) -
                ramp(s, 12860, 12950) +
                ramp(s, 31400, 31900) -
                ramp(s, 36160, 36450))
        : venue.hkNew
          ? venue.sea
            ? 5.85 -
              0.32 * (ramp(s, 227, 256) - ramp(s, 290, 348)) +
              2.48 * (ramp(s, 870, 1290) - ramp(s, 39800, 40135)) -
              1.51 * (ramp(s, 25150, 25550) - ramp(s, 28900, 29860)) +
              1.1 * (ramp(s, 56030, 56270) - ramp(s, 57100, 57480))
            : 5.65 + 2.14 * (ramp(s, 6440, 6700) - ramp(s, 9090, 9220))
          : original
            ? 9.7 + 1.1 * (ramp(s, 3680, 3960) - ramp(s, 6540, 6800))
            : open
              ? 5.75 + 0.51 * (1 - ramp(s, 200, 550)) + 0.6 * ramp(s, L - 640, L - 410)
              : 7.65 + 1.5 * (ramp(s, 13280, 13450) - ramp(s, 15100, 15450));
    table.push({ s, x: mix(a[0], b[0], f), y, z: mix(a[1], b[1], f), w });
  }
  at = open ? (i) => table[clamp(i, 0, N)] : (i) => table[(i + N) % N];
  const step = open || venue.hkNew ? 2 : 4;
  table.forEach((p, i) => {
    const u = at(i - step),
      v = at(i + step),
      d = Math.max(0.0001, Math.hypot(v.x - u.x, v.z - u.z));
    p.fx = (v.x - u.x) / d;
    p.fz = (v.z - u.z) / d;
    p.slope = (v.y - u.y) / d;
    p.spray = venue.id === 'falls' ? ramp(p.s, 2000, 2760) - ramp(p.s, 3340, 3800) : 0;
  });
  table.forEach((p, i) => {
    const a = at(i - (open ? 2 : 5)),
      b = at(i + (open ? 2 : 5));
    p.k = Math.atan2(a.fx * b.fz - a.fz * b.fx, a.fx * b.fx + a.fz * b.fz) / (ds * (open ? 4 : 10));
    const lateral = wet ? 25 : open ? 26.4 - 3 * p.spray : venue.id === 'york' ? 22.8 : 31;
    p.spiralSafe = Math.min(280, Math.sqrt(lateral / Math.max(0.0001, Math.abs(p.k))));
    p.limit = clamp(p.spiralSafe, open || venue.hkNew ? 10 : wet ? 14 : 22, 280);
    p.safe = p.ai = p.limit;
  });
  // The race line looks across a short arc, so a single sampling kink
  // on a straight cannot turn into a long braking zone. Keep the original
  // curvature through tight turns and the surveyed road for rendering.
  table.forEach((p, i) => {
    const a = at(i - 11),
      b = at(i + 11);
    const arc = Math.atan2(a.fx * b.fz - a.fz * b.fx, a.fx * b.fx + a.fz * b.fz) / (ds * 22);
    p.lineK = mix(arc, p.k, 0.2 + 0.8 * clamp((Math.abs(p.k) - 0.003) / 0.018, 0, 1));
    const surface = wet ? 0.865 : 1 - 0.105 * p.spray;
    // Tyre grip plus aerodynamic load, capped even on a very long curve.
    const k = Math.abs(p.lineK);
    p.guide = Math.sqrt(
      Math.min(
        285 ** 2,
        (35.6 * surface) / Math.max(0.0001, k - 0.00205 * surface),
        (132 * surface) / Math.max(k, 0.0001),
      ),
    );
  });
  // Propagate braking envelopes backwards from each bend. Two passes join the loop.
  for (let i = table.length * (open ? 1 : 2) - 1; i >= 0; i--) {
    const k = i % table.length,
      p = table[k],
      b = at(k + 1);
    // Integrate braking work from the next turn. Speed-dependent air brakes
    // allow a later braking point at speed. Use the same profile at a boost
    // handover so changing stages cannot trigger a spurious brake input.
    const decel = (27.5 + 0.00235 * b.guide * b.guide) * (wet ? 0.84 : 1 - 0.115 * p.spray);
    p.guide = Math.min(p.guide, Math.sqrt(b.guide * b.guide + 2 * decel * ds));
    p.safe = Math.min(p.safe, Math.sqrt(b.safe * b.safe + 2 * (wet ? 17 : open ? 17.5 : 20) * ds));
    p.ai = Math.min(p.ai, Math.sqrt(b.ai * b.ai + 2 * (wet ? 15 : open ? 15 : 17) * ds));
    p.spiralSafe = Math.min(
      p.spiralSafe,
      Math.sqrt(b.spiralSafe * b.spiralSafe + 2 * (wet ? 19 : open ? 19 : 24) * ds),
    );
  }
  table.forEach((p, i) => {
    if (p.limit < 98 && p.limit <= at(i - 1).limit && p.limit < at(i + 1).limit) {
      const last = corners.at(-1);
      if (last && p.s - last.s < (open ? 32 : 72) && last.k * p.k > 0) {
        if (p.limit < last.limit) corners.pop();
        else return;
      }
      corners.push(p);
    }
  });
}
selectCircuit();
export function bend(s, assistedDriver) {
  const d = wrap(s),
    c = corners.find((c) => c.s >= d - 6) || (venue.open ? null : corners[0]);
  return c
    ? {
        length: c.s - d + (c.s < d - 6 ? L : 0),
        k: c.k,
        limit: assistedDriver
          ? Math.min(
              activeCap(assistedDriver) / 3.6,
              c.guide * Math.sqrt((assistedDriver.car.grip * modes[assistedDriver.mode].grip) / 38),
            )
          : c.limit,
      }
    : { length: Infinity, k: 0, limit: 0 };
}
export function point(s, r = 0) {
  const a = wrap(s),
    fi = a / ds,
    i = Math.min(N, fi | 0),
    f = fi - i,
    p = at(i),
    q = at(i + 1);
  const fx = mix(p.fx, q.fx, f),
    fz = mix(p.fz, q.fz, f),
    extra = venue.open ? s - a : 0;
  return {
    x: mix(p.x, q.x, f) - r * fz + extra * fx,
    y: mix(p.y, q.y, f) + extra * p.slope,
    z: mix(p.z, q.z, f) + r * fx + extra * fz,
    fx,
    fz,
    slope: p.slope,
    spray: p.spray,
    k: extra ? 0 : p.k,
    w: p.w,
    lineK: extra ? 0 : mix(p.lineK, q.lineK, f),
    guide: mix(p.guide, q.guide, f),
    safe: p.safe,
    spiralSafe: p.spiralSafe,
    ai: p.ai,
  };
}
export const SUNSHINE = 12,
  sunshineScale = 0.757,
  liftMin = 120,
  liftDuration = 3.15,
  liftRecovery = 4.5;
export const VISION = 11,
  visionScale = 0.812;
export const cars = [
  {
    name: 'Super Asurada 01',
    zh: '超級阿斯拉達 01',
    badge: '01',
    no: '30',
    tag: '全能型',
    team: 'SUGO',
    color: '#3aa4ff',
    stats: [91, 92, 91, 90, 93, 96],
    v: 505,
    acc: 19.8,
    grip: 38,
    brake: 32,
    boostMax: 601,
    life: 3.6,
  },
  {
    name: 'Superion GTR',
    no: '05',
    tag: '極速型',
    team: 'AOI',
    color: '#ff5a46',
    stats: [99, 85, 80, 83, 87, 98],
    v: 435,
    acc: 18,
    grip: 35.2,
    brake: 30,
    boostMax: 580,
    life: 3.3,
  },
  {
    name: 'Stealth Jaguar Z-7',
    no: '09',
    tag: '靈活型',
    team: 'AOI ZIP',
    color: '#fd85c4',
    stats: [85, 99, 98, 96, 96, 87],
    v: 390,
    acc: 22,
    grip: 42,
    brake: 34.5,
    boostMax: 508,
    life: 3.9,
  },
  {
    name: 'ν-Asurada AKF-0/G',
    zh: '新阿斯拉達 AKF-0/G',
    no: '01',
    tag: '螺旋升壓',
    team: 'SUGO GIO',
    color: '#51daff',
    stats: [94, 96, 95, 94, 95, 99],
    v: 707,
    acc: 21.1,
    grip: 40.1,
    brake: 34.1,
    boostMax: 810,
    life: 3.6,
    spiral: { life: 2.2, v: 850, thrust: 35 },
  },
  {
    name: 'Ogre AN-21',
    zh: '凰呀 AN-21',
    no: '05',
    tag: '螺旋升壓',
    team: 'AOI ZIP',
    color: '#f74490',
    stats: [98, 94, 88, 89, 91, 100],
    v: 710,
    acc: 20.3,
    grip: 37.8,
    brake: 32.9,
    boostMax: 815,
    life: 3.4,
    spiral: { life: 2.2, v: 855, thrust: 38 },
  },
  {
    name: 'Zenith Asurada AKF-S0/G',
    no: 'S',
    badge: 'S0/G',
    tag: '螺旋升壓',
    team: 'SUGO GIO',
    color: '#9beaf9',
    stats: [97, 98, 94, 92, 94, 100],
    v: 730,
    acc: 21.55,
    grip: 39.3,
    brake: 33.8,
    boostMax: 830,
    life: 3.5,
    spiral: { life: 2.2, v: 870, thrust: 39 },
  },
  {
    name: 'Phoenix Ogre AA-1',
    zh: '鳳・凰呀 AA-1',
    badge: 'AA-1',
    tag: '螺旋升壓',
    team: 'AOI',
    color: '#ee80fa',
    stats: [99, 95, 89, 90, 93, 100],
    v: 730,
    acc: 20.65,
    grip: 38.2,
    brake: 33.65,
    boostMax: 830,
    life: 3.4,
    spiral: { life: 2.2, v: 870, thrust: 39.5 },
  },
  {
    name: 'Garland SF-03/G',
    zh: '花環 SF-03/G',
    badge: 'SF-03/G',
    team: 'SUGO',
    tag: '全能型',
    color: '#ff6453',
    stats: [95, 95, 93, 92, 94, 90],
    v: 695,
    boostMax: 785,
    acc: 21.4,
    grip: 39.1,
    brake: 33.8,
    life: 3.6,
  },
  {
    name: 'Al-Zard NP-1',
    zh: '阿爾札特 NP-1',
    badge: 'NP-1',
    team: 'AOI',
    tag: '加速型',
    color: '#ffab39',
    stats: [95, 99, 89, 90, 92, 90],
    v: 692,
    boostMax: 785,
    acc: 22.2,
    grip: 38.6,
    brake: 33.2,
    life: 3.4,
  },
  {
    name: 'SPIEGEL HP-022',
    zh: '明鏡 HP-022',
    badge: 'HP-022',
    team: 'STORMZENDER',
    tag: '操控型',
    color: '#8cbdff',
    paints: [
      ['silver', '銀色', '#c5d6ee', ''],
      ['pink', '粉紅色', '#ed8bbd', 'p'],
    ],
    stats: [95, 94, 99, 97, 98, 90],
    v: 695,
    boostMax: 785,
    acc: 20.9,
    grip: 41.1,
    brake: 34.7,
    life: 3.6,
  },
  {
    name: 'ISSUXARK 00-X3/II',
    zh: '伊修薩克 00-X3/II',
    badge: 'X3/II',
    team: 'UNION SAVIOR',
    tag: '制動型',
    color: '#ff6048',
    paints: [
      ['white', '白色', '#f8f8f1', ''],
      ['red', '紅色', '#ff3834', 'r'],
    ],
    stats: [94, 96, 96, 95, 100, 91],
    v: 685,
    boostMax: 790,
    acc: 21.55,
    grip: 40.3,
    brake: 35.6,
    life: 3.7,
  },
  {
    name: 'VISION ASURADA',
    zh: '幻象阿斯拉',
    badge: 'VISION',
    no: '30',
    team: 'SUGO',
    tag: '螺旋升壓',
    color: '#51cdff',
    stats: [97, 97, 95, 94, 95, 99],
    v: 725,
    boostMax: 815,
    acc: 21.4,
    grip: 39.8,
    brake: 34.2,
    life: 3.5,
    spiral: { life: 2.2, v: 860, thrust: 38 },
  },
];
// All three governed speeds, engine parameters and boost durations follow
// Zenith. Separate objects keep later setup adjustments independent.
cars.push({
  ...cars[5],
  name: 'SUNSHINE',
  zh: '曦晴',
  no: '07',
  badge: 'SUNSHINE',
  team: 'SOLAR RACING',
  tag: '螺旋升壓・凌空過彎',
  color: '#ffb53b',
  lifting: true,
  stats: [...cars[5].stats],
  spiral: { ...cars[5].spiral },
});
// Garage order is independent of the stable model IDs used by existing records and artwork.
export const lineup = [0, 7, 3, 8, 4, 9, 10, 5, 6, 1, 2, VISION, SUNSHINE];
export const speedCap = (car, stage = 0) =>
  stage === 2 && car.spiral ? car.spiral.v : stage ? car.boostMax : car.v;
export const activeCap = (d) => speedCap(d.car, d.spiral > 0 ? 2 : d.boost > 0 ? 1 : 0);
export const skins = (c, paint) => c.paints?.find((s) => s[0] === paint)?.[3] || '';
export const modes = [
  {
    name: 'Technical Circuit Mode',
    short: 'Technical',
    label: '彎道',
    v: 1,
    acc: 1,
    grip: 1.06,
    steer: 1.12,
    damp: 1,
    brake: 1.05,
  },
  {
    name: 'Aero Mode',
    short: 'Aero',
    label: '極速',
    v: 1.092,
    acc: 1.04,
    grip: 0.85,
    steer: 0.89,
    damp: 0.85,
    brake: 0.92,
  },
  {
    name: 'Rally Mode',
    short: 'Rally',
    label: '穩定',
    v: 0.91,
    acc: 1.09,
    grip: 1.12,
    steer: 0.96,
    damp: 1.25,
    brake: 1.09,
  },
];
export const threshold = 220,
  cooldown = 12,
  queueTime = 2,
  linkTime = 1.5;
const tick = (v, dt) => (v <= dt + 1e-9 ? 0 : v - dt);
export function drivetrain(v) {
  const km = clamp(v * 3.6, 0, 900),
    gears = [0, 84, 157, 225, 292, 362, 435, 570, 730, 900];
  let g = 1;
  while (km > gears[g] && g < gears.length - 1) g++;
  return [
    g,
    Math.round(
      g === 1 ? 2400 + km * 150 : 9100 + (6100 * (km - gears[g - 1])) / (gears[g] - gears[g - 1]),
    ),
  ];
}
export function time(t) {
  if (!Number.isFinite(t)) return '—:——.———';
  const a = Math.round(t * 1000);
  return (
    String(Math.floor(a / 60000)).padStart(2, '0') +
    ':' +
    String(Math.floor(a / 1000) % 60).padStart(2, '0') +
    '.' +
    String(a % 1000).padStart(3, '0')
  );
}
const grid = ['K. LAM', 'R. CHAN', 'A. WONG', 'S. MAK', 'T. YIP'];
// The two original flagships stay in the event. Rotate the other slots by
// circuit and selected model, always keeping six distinct chassis on the grid.
function gridFor(selected) {
  const seed = venues.indexOf(venue) + selected;
  const sort = (arr) =>
    arr.map((_, i) => arr[(i + seed) % arr.length]).filter((id) => id !== selected);
  const newcomers = sort([7, 8, 9, 10, VISION, SUNSHINE]);
  const previous = sort([0, 3, 4, 1, 2]);
  return [6, 5, newcomers[0], previous[0], newcomers[1], previous[1]]
    .filter((id) => id !== selected)
    .slice(0, 5)
    .reverse();
}
// In the Zenith model the split tailplanes swing outboard and the exhausts telescope.
// Reserve their physical envelope, including the intermediate positions of the wings.
// Sampled from the moving Vision surfaces at 10% travel intervals, without the jet plumes.
const wingReach = [2.084, 2.084, 2.107, 2.153, 2.188, 2.173, 2.101, 2.003, 1.919, 1.884, 1.884];
// Full travel measured from the Sunshine mesh. Keep collisions active
// during lift. The brief outward swing of the split wings is the widest pose.
const sunSpan = [1.858, 1.956, 2.194, 2.494, 2.78, 2.938, 2.877, 2.706, 2.486, 2.304, 2.247],
  sunBank = [2.968, 2.968, 2.937, 3.103, 3.35, 3.477, 3.485, 3.405, 3.267, 3.136, 3.066],
  sunDepth = [3.413, 3.413, 3.413, 3.413, 3.492, 3.634, 3.77, 3.882, 3.95, 3.962, 3.962],
  sunTiltDepth = [3.582, 3.598, 3.71, 3.856, 3.998, 4.052, 4.011, 3.94, 3.86, 3.8, 4.466];
function sunExtent(d, base, angled) {
  const u = clamp(d.ext, 0, 1) * 10,
    i = Math.min(9, Math.floor(u));
  const bank = d.lift * Math.abs(d.bank);
  // Turned tips travel in an arc between the measured end poses.
  return (
    sunshineScale *
    (mix(mix(base[i], base[i + 1], u - i), mix(angled[i], angled[i + 1], u - i), bank) +
      0.038 +
      0.36 * bank * (1 - bank))
  );
}
function halfWidth(d) {
  if (d.model === SUNSHINE) return sunExtent(d, sunSpan, sunBank);
  if (d.model === VISION) {
    const f = 10 * clamp(d.ext, 0, 1),
      i = Math.min(9, Math.floor(f));
    return visionScale * mix(wingReach[i], wingReach[i + 1], f - i) + 0.01;
  }
  // AA-1 expands to 3.084 m when the two outer wings stand upright.
  if (d.model === 6) return 1.49 + 0.06 * d.twist;
  if (d.model >= 7) return [1.55, 1.57, 1.35 + 0.22 * d.ext, 1.55][d.model - 7];
  if (d.model !== 5) return 1.49;
  return 1.59 + 0.05 * d.twist + 0.153 * Math.sin(Math.PI * d.twist);
}
function halfLength(d) {
  if (d.model === SUNSHINE) return sunExtent(d, sunDepth, sunTiltDepth);
  if (d.model === VISION) return visionScale * (3.1 + 0.029 * d.ext);
  if (d.model >= 7) return 2.62 + [0, 0.16, 0.09, 0.1][d.model - 7] * d.ext;
  if (d.model === 6) return 2.65 + 0.05 * d.ext + 0.09 * d.twist;
  return d.model === 5 ? 2.63 + 0.036 * d.ext + 0.044 * d.twist : 2.6;
}
function driver(id, name, model) {
  return {
    id,
    name,
    model,
    car: cars[model],
    paint: cars[model].paints?.[0][0],
    s: -5 - id * 7,
    x: id % 2 ? 2.8 : -2.8,
    side: 0,
    v: 0,
    yaw: 0,
    max: 0,
    steer: 0,
    boost: 0,
    spiral: 0,
    link: 0,
    queued: false,
    twist: 0,
    helixPhase: 0,
    flame: 0,
    cd: 0,
    ext: 0,
    mode: 0,
    hit: 0,
    flash: 0,
    slip: 0,
    lap: 1,
    last: 0,
    laps: [],
    end: null,
    rank: 0,
    aiLane: 0,
    aiWait: 0,
    braking: false,
    draft: false,
    recovery: 0,
    liftTime: 0,
    liftCD: 0,
    lift: 0,
    bank: 0,
    fan: 0,
    fanPhase: 0,
    suction: 0,
    liftDir: 0,
    liftState: 'idle',
    assistBrake: false,
    passLane: 0,
    passHold: 0,
  };
}
export class Race {
  constructor(name, model, laps, assist = true) {
    this.player = driver(5, name, model);
    this.all = [...gridFor(model).map((id, i) => driver(i, grid[i], id)), this.player];
    this.assist = assist;
    this.count = venue.open ? 1 : laps;
    this.venue = venue;
    this.t = 0;
    this.finished = [];
    this.hits = 0;
    this.boosts = 0;
    this.spirals = 0;
    this.lifts = 0;
    this.events = [];
    this.contacts = new Map();
    this.rank();
  }
  // Solo session on the straight through the Tuen Mun – Chek Lap Kok tunnel.
  startSpeedRun() {
    if (this.venue.id !== 'sea') throw new Error('Select the bridge circuit first');
    this.speedRun = { start: 31120, end: 34000, peak: [0, 0, 0] };
    const d = this.player;
    this.all = [d];
    d.s = this.speedRun.start;
    d.x = 0;
    this.rank();
  }
  rank() {
    this.order = [...this.all].sort((a, b) =>
      a.end !== null || b.end !== null ? (a.end ?? Infinity) - (b.end ?? Infinity) : b.s - a.s,
    );
    this.order.forEach((a, i) => (a.rank = i + 1));
  }
  canBoost(d = this.player) {
    return (
      d.boost <= 0 && !d.spiral && !d.link && d.cd <= 0 && d.v * 3.6 >= threshold && d.end === null
    );
  }
  canSpiral(d = this.player) {
    return (
      !!d.car.spiral &&
      d.end === null &&
      !d.queued &&
      !d.spiral &&
      ((d.boost > 0 && d.boost <= queueTime + 1e-9) || d.link > 0)
    );
  }
  // A second input may reserve the handover. It cannot truncate or stack
  // with first-stage thrust. A late input is accepted only while the pods are open.
  startSpiral(d) {
    if (!d.car.spiral || d.boost || d.spiral || d.end !== null || !(d.queued || d.link)) return false;
    d.queued = false;
    d.link = d.cd = 0;
    d.spiral = d.car.spiral.life;
    if (d === this.player) {
      this.spirals++;
      this.events.push('spiral');
    }
    return true;
  }
  ignite(d = this.player) {
    if (this.canSpiral(d)) {
      if (d.link > 0) return this.startSpiral(d);
      d.queued = true;
      if (d === this.player) this.events.push('armed');
      return true;
    }
    if (!this.canBoost(d)) return false;
    d.boost = d.car.life;
    if (d === this.player) {
      this.boosts++;
      this.events.push('boost');
    }
    return true;
  }
  // Fan lock, side-thruster launch, bank, flare and touchdown.
  // Positive bank is a right turn in the road frame. The rig uses the opposite sign.
  canLift(d = this.player) {
    return (
      !!d.car.lifting &&
      !this.speedRun &&
      d.end === null &&
      !d.liftTime &&
      !d.liftCD &&
      d.v * 3.6 >= liftMin &&
      d.recovery < 0.12 &&
      d.hit <= 0
    );
  }
  beginLift(d = this.player, steering = d.steer) {
    if (!this.canLift(d)) return false;
    const k = this.liftBend(d),
      manual = Math.abs(steering) > 0.2;
    if (!manual && Math.abs(k) < 0.0026) return false;
    d.liftDir = manual ? Math.sign(steering) : Math.sign(k);
    d.liftTime = liftDuration;
    d.liftState = 'lock';
    d.bank = 0;
    if (d === this.player) {
      this.lifts++;
      this.events.push('lock');
    }
    return true;
  }
  liftBend(d) {
    // Aim into the approaching bend, not at the bend behind us.
    const s = d.s,
      reach = clamp(d.v * 0.61, 25, 108);
    const k0 = point(s).lineK,
      k1 = point(s + reach * 0.58).lineK,
      k2 = point(s + reach).lineK;
    return [k0, k1, k2].reduce((a, b) => (Math.abs(a) > Math.abs(b) ? a : b));
  }
  updateLift(d, dt, ctrl, automatic) {
    if (!d.car.lifting || this.speedRun) return;
    d.liftCD = tick(d.liftCD, dt);
    const brake = !!ctrl.brake;
    if (automatic && ctrl.throttle && !brake && this.canLift(d)) {
      const k = this.liftBend(d);
      if (
        Math.abs(k) > 0.0044 &&
        Math.abs(k) * d.v * d.v > 29 &&
        (Math.abs(d.steer) < 0.23 || d.steer * k > 0)
      )
        this.beginLift(d, d.steer);
    }
    if (d.liftTime) {
      if (brake || d.v < 12) d.liftTime = Math.min(d.liftTime, 0.47);
      const age = liftDuration - d.liftTime;
      const wanted = Math.abs(d.steer) > 0.17 ? d.steer : d.liftDir;
      d.bank = mix(d.bank, wanted, 1 - Math.exp(-dt * 9));
      const prev = d.liftState;
      d.liftState = d.liftTime <= 0.47 ? 'land' : age < 0.29 ? 'lock' : 'fly';
      if (prev === 'lock' && d.liftState === 'fly' && d === this.player) this.events.push('lift');
      d.suction = d.liftState === 'lock' ? Math.sin((Math.PI * age) / 0.29) : 0;
      const ceiling =
        d.liftTime <= 0.47 ? Math.min(d.lift, ramp(d.liftTime, 0, 0.47)) : ramp(age, 0.29, 0.69);
      d.lift = ceiling;
      if (age > 0.85 && d.liftTime > 0.47) {
        const ahead = point(d.s + d.v * 0.21).lineK;
        if (
          ahead * d.liftDir < -0.0025 ||
          (Math.abs(ahead) < 0.00155 && Math.abs(point(d.s).lineK) < 0.002 && Math.abs(d.steer) < 0.16)
        )
          d.liftTime = 0.47;
      }
      d.liftTime = tick(d.liftTime, dt);
      if (!d.liftTime) {
        d.lift = d.suction = d.bank = d.liftDir = 0;
        d.liftCD = liftRecovery;
        d.liftState = 'idle';
      }
    }
    d.fan = mix(d.fan, d.liftTime ? 1 : 0, 1 - Math.exp(-dt * (d.liftTime ? 18 : 6)));
    d.fanPhase = (d.fanPhase + dt * (6 + d.v * 0.065 + d.fan * 63)) % (2 * Math.PI);
  }
  advance(d, dt) {
    d.v = Math.min(d.v, activeCap(d) / 3.6);
    const delta = Math.max(0, Math.cos(d.yaw) * d.v * dt);
    d.s += delta;
    d.max = Math.max(d.max, Math.min(activeCap(d), d.v * 3.6));
    if (this.speedRun) {
      const stage = d.spiral ? 2 : d.boost ? 1 : 0;
      const { peak, end } = this.speedRun;
      peak[stage] = Math.max(peak[stage], Math.min(activeCap(d), d.v * 3.6));
      if (d.s >= end) {
        d.end = this.t;
        this.finished.push(d);
      }
    }
    d.hit = Math.max(0, d.hit - dt);
    d.flash = Math.max(0, d.flash - dt);
    if (d.boost > 0) {
      d.boost = tick(d.boost, dt);
      if (!d.boost) {
        if (d.queued) this.startSpiral(d);
        else {
          d.cd = cooldown;
          if (d.car.spiral) d.link = linkTime;
        }
      }
    } else if (d.spiral > 0) {
      d.spiral = tick(d.spiral, dt);
      if (!d.spiral) d.cd = cooldown;
    } else {
      d.cd = tick(d.cd, dt);
      d.link = tick(d.link, dt);
    }
    if (d.car.spiral) {
      const open = !!(d.boost || d.spiral || d.link);
      d.twist = clamp(d.twist + (d.spiral ? dt / 0.55 : -dt / 0.38), 0, 1);
      // Use time spent spinning, not race time, so a late boost cannot snap the iris.
      if (d.model === 5 || d.model === 6 || d.model === VISION || d.model === SUNSHINE)
        d.helixPhase = d.twist > 0 ? d.helixPhase + dt * 4.8 : 0;
      d.ext = clamp(d.ext + (open ? dt / 1.25 : -dt / 0.74), 0, 1);
      d.flame = mix(
        d.flame,
        d.spiral || d.boost ? Math.min(1, d.ext * 2.4) : 0,
        1 - Math.exp(-dt * 15),
      );
    } else {
      d.ext = mix(d.ext, d.boost > 0 ? 1 : 0, 1 - Math.exp(-dt * 10));
      d.flame = d.ext;
    }
    if (d.s >= L * d.lap) {
      let cross = this.t - (d.s - L * d.lap) / Math.max(d.v, 0.001);
      d.laps.push(cross - d.last);
      d.last = cross;
      if (d.lap === this.count) {
        d.end = cross;
        this.finished.push(d);
      } else {
        d.lap++;
        if (d === this.player) this.events.push('lap');
      }
    }
    // A queued handover keeps momentum. Otherwise the normal limiter takes over.
    d.v = Math.min(d.v, activeCap(d) / 3.6);
  }
  // Nudge towards a free passing line rather than repeatedly striking a
  // slower car on a straight. Yield immediately to the stick, pedals or jets.
  passing(d, p, dt, ctrl) {
    if (
      !this.assist ||
      !ctrl.throttle ||
      ctrl.brake ||
      ctrl.steer ||
      d.liftTime ||
      Math.abs(p.lineK) > 0.005
    ) {
      d.passHold = 0;
      return 0;
    }
    const width = halfWidth(d),
      margin = p.w - width - 0.65;
    d.passHold = tick(d.passHold, dt);
    if (!d.passHold && d.v > 12) {
      let distance = Infinity,
        ahead;
      for (const other of this.all) {
        if (other === d || other.end != null || other.v > d.v + 1) continue;
        const ds = gap(other.s - d.s);
        if (
          ds > 0 &&
          ds < Math.min(distance, 14 + Math.max(0, d.v - other.v) * 0.84) &&
          Math.abs(other.x - d.x) < width + halfWidth(other) + 0.2
        ) {
          ahead = other;
          distance = ds;
        }
      }
      if (ahead) {
        const space = width + halfWidth(ahead) + 0.48;
        let score = Infinity;
        for (const x of [ahead.x - space, ahead.x + space]) {
          if (Math.abs(x) > margin) continue;
          if (
            this.all.some(
              (o) =>
                o !== d &&
                o !== ahead &&
                o.end == null &&
                Math.abs(o.x - x) < width + halfWidth(o) + 0.12 &&
                Math.abs(gap(o.s - d.s)) < Math.min(32, distance + 5),
            )
          )
            continue;
          const cost = Math.abs(x - d.x) + 0.32 * Math.abs(x);
          if (cost < score) {
            score = cost;
            d.passLane = x;
            d.passHold = 0.79;
          }
        }
      }
    }
    return d.passHold
      ? clamp((clamp(d.passLane, -margin, margin) - d.x) * 8.5 - d.side * 1.35, -18, 18)
      : 0;
  }
  human(dt, ctrl) {
    const d = this.player,
      m = modes[d.mode],
      c = d.car,
      p = point(d.s),
      throttle = ctrl.throttle ? 1 : 0;
    d.steer = mix(d.steer, clamp(ctrl.steer || 0, -1, 1), 1 - Math.exp(-dt * (ctrl.steer ? 9.6 : 14)));
    this.updateLift(d, dt, ctrl, this.assist);
    const boost = d.boost > 0 || d.spiral > 0,
      brake = !!ctrl.brake;
    const surface = venue.wet ? 0.865 : 1 - 0.105 * p.spray;
    const aero = this.assist ? Math.min(104, 0.00215 * d.v * d.v) : 0;
    const liftForce = 1 + 0.38 * d.suction + 0.59 * d.lift;
    const grip = (c.grip * m.grip + aero) * surface * liftForce;
    const curvature = this.assist ? p.lineK : p.k;
    d.assistBrake = false;
    d.draft = this.all.some(
      (a) => a !== d && a.end == null && a.s - d.s > 5 && a.s - d.s < 35 && Math.abs(d.x - a.x) < 1.95,
    );
    // Drive mode, drag and the slipstream affect the time to the limiter.
    // The rated speed itself is independent of setup, grade and other cars.
    const max = activeCap(d) / 3.6;
    const highGear = 1 + clamp((c.v - 505) / 200, 0, 1) * 0.35 * clamp((d.v - 60) / 38, 0, 1);
    const motor = c.acc * highGear * m.acc * (d.draft ? 1.17 : 1),
      ratio = d.v / max;
    // A heavily loaded tyre has less grip left for propulsion. After a large
    // barrier strike, power returns progressively as the rear tyres settle.
    d.recovery = Math.max(0, d.recovery - dt);
    const load = (Math.abs(curvature) * d.v * d.v) / grip;
    const drive =
      clamp(1 - d.recovery * 0.92, 0.08, 1) * clamp(1 - Math.max(0, load - 0.79) * 0.53, 0.22, 1);
    let acc =
      drive *
        (throttle * motor * (1.06 - 0.2 * ratio) + (d.spiral ? c.spiral.thrust : boost ? 23 : 0)) -
      (c.acc * (0.62 / m.v) * ratio * ratio + 0.48);
    acc -= Math.min(23, Math.max(0, load - 1.18) * 9.3);
    acc -= Math.abs(d.steer) * Math.min(3, d.v * 0.035) + p.slope * 9.81;
    // Hold the racing gear under full throttle. No independent cruise
    // target on straight roads. Manual braking always takes precedence.
    const airBrake = this.assist ? 0.00292 * d.v * d.v : 0;
    if (this.assist && !brake) {
      acc += drive * throttle * (motor * (0.14 + 0.24 * ratio) + (boost ? 14 : 0));
      const f = wrap(d.s + d.v * dt) / ds,
        i = Math.min(N, Math.floor(f));
      const available = mix(at(i).guide, at(i + 1).guide, f - i);
      const factor = Math.sqrt((c.grip * m.grip) / 38);
      const aim = available * factor * (1 + 0.152 * d.lift);
      if (aim < max && d.v + acc * dt > aim) {
        const allowed = Math.max(-(c.brake * m.brake + airBrake) * surface, (aim - d.v) / dt);
        acc = Math.min(acc, allowed);
        d.assistBrake = acc < -3;
      }
    }
    if (brake) acc = -(c.brake * m.brake + airBrake) * surface - 3.2 * ratio;
    d.braking = brake || d.assistBrake;
    d.v = clamp(d.v + acc * dt, 0, max);
    // Lateral tyre force budget in the moving road frame, including slip and camber loss.
    const turn = d.v * d.v * curvature,
      blend = clamp(d.v / 17, 0, 1),
      response = Math.min(grip, 55) * m.steer * blend;
    const guide = this.assist ? 0.988 : mix(0.52, 0.98, d.lift);
    const restore = d.side * (this.assist ? 3.57 : 2.65) * m.damp;
    // The jets pull the chassis across the road frame to the inside lane.
    // Aim for an apex at most 43% of the usable half-width, then settle.
    const inner = d.bank * Math.min(2.42, (p.w - halfWidth(d)) * 0.43);
    const jet = d.lift * (11.5 * (inner - d.x) - 2.4 * d.side);
    const ease = this.assist ? clamp((Math.abs(d.x) - p.w + halfWidth(d) + 1.2) * 0.82, 0, 1) : 0;
    let force =
      d.steer * response * (1 - 0.65 * d.lift) +
      turn * guide -
      restore +
      jet +
      this.passing(d, p, dt, ctrl) -
      ease * Math.sign(d.x) * 8.5 * (1 - Math.abs(d.steer));
    const peak = grip * (brake ? 0.84 : 1),
      traction = clamp(force, -peak, peak);
    d.slip = mix(d.slip, clamp((Math.abs(force) - peak * 0.8) / 22, 0, 1), dt * 8);
    d.side += dt * (traction - turn);
    const cap = Math.min(0.64 * d.v, 16.5);
    d.side = clamp(d.side, -cap, cap);
    d.x += d.side * dt;
    d.yaw = mix(
      d.yaw,
      Math.atan2(d.side, Math.max(22, d.v)) * (1 + d.slip * 0.29) + d.steer * 0.068 * blend,
      1 - Math.exp(-dt * 11),
    );
    const edge = p.w - halfWidth(d);
    if (Math.abs(d.x) > edge) {
      const dir = Math.sign(d.x);
      d.x = edge * dir;
      if (d.hit <= 0) {
        const grazing = Math.abs(d.side) * 0.029 + Math.abs(d.yaw) * 0.27;
        const overspeed = clamp((load - 1.03) * 0.34, 0, 0.68);
        const severity = clamp(grazing + overspeed, 0.055, 0.875) * (d.mode === 2 ? 0.84 : 1);
        d.v *= 1 - severity;
        d.recovery = Math.max(d.recovery, Math.max(0, severity - 0.19) * 4.6);
        d.hit = 0.44;
        this.impact(severity);
      }
      d.side = -dir * clamp(Math.abs(d.side) * 0.58, 1, 7);
    }
  }
  impact(power) {
    const d = this.player;
    if (power > 0.22 && d.liftTime) d.liftTime = Math.min(0.47, d.liftTime);
    if (power > 0.22 && (d.boost > 0 || d.spiral > 0 || d.link > 0)) {
      d.queued = false;
      d.boost = d.spiral = d.link = 0;
      d.v = Math.min(d.v, activeCap(d) / 3.6);
      this.events.push('interrupted');
      d.cd = cooldown;
    }
    if (this.player.flash > 0) return;
    this.hits++;
    this.player.flash = 0.24;
    this.events.push('hit');
  }
  ai(d, dt) {
    const p = point(d.s),
      c = d.car;
    this.updateLift(d, dt, { throttle: true }, true);
    const pace = [0.989, 0.965, 1.03, 0.927, 0.979][d.id],
      future = point(d.s + Math.max(8, d.v * 0.43));
    const top = activeCap(d) / 3.6,
      goal = Math.min(
        top * Math.min(1, pace),
        (this.assist ? p.guide * 0.88 : d.spiral ? p.spiralSafe : p.ai) *
          pace *
          Math.sqrt(c.grip / 38) *
          (1 + 0.12 * d.lift),
      );
    d.aiWait -= dt;
    let desired =
      [-2.7, 2.6, -0.25, -4.6, 4.9][d.id] +
      clamp(future.k * 480, -2, 2) +
      Math.sin(d.s * 0.009 + d.id) * 1.25;
    let v = goal;
    for (const o of this.all) {
      if (o === d || o.end != null) continue;
      const dist = gap(o.s - d.s);
      if (dist > 0 && dist < 44 && Math.abs(o.x - d.x) < 3.45) {
        if (d.aiWait <= 0) {
          d.aiLane = o.x + (o.x > 1 ? -4.6 : o.x < -1 ? 4.6 : d.x > o.x ? 4.6 : -4.6);
          d.aiWait = 1.4;
        }
        if (dist < 13) v = Math.min(v, Math.max(6, o.v + (dist - 9) * 1.7));
      }
    }
    if (d.aiWait > 0) desired = d.aiLane;
    if (venue.open || (venue.hkNew && p.w < 6.5)) desired = clamp(desired * 0.78, -3.5, 3.5);
    if (
      goal > 89 &&
      (this.assist ? p.guide : p.safe) > 114 &&
      this.canBoost(d) &&
      (d.s + 500 * d.id) % 1490 < 130
    )
      this.ignite(d);
    if (d.boost < 0.35 && this.canSpiral(d) && p.spiralSafe > 138 && future.safe > 127) this.ignite(d);
    const accel = clamp(
      (v - d.v) * 3,
      this.assist ? -31 - 0.00275 * d.v * d.v : -29,
      (c.acc * (this.assist ? 1.18 - 0.32 * (d.v / top) : 0.93 - (d.v / top) * 0.58) +
        (d.spiral ? 29 : d.boost > 0 ? 18 : 0)) *
        pace,
    );
    d.braking = accel < -5;
    d.v = clamp(d.v + accel * dt, 0, top);
    desired = mix(desired, 1.6 * d.bank, d.lift * 0.62);
    d.side = mix(d.side, clamp((desired - d.x) * 2, -6, 6), dt * 5);
    d.x = clamp(d.x + d.side * dt, -p.w + 1.7, p.w - 1.7);
    d.yaw = Math.atan2(d.side, d.v + 12);
  }
  contact(a, b) {
    const dist = gap(b.s - a.s);
    const length = halfLength(a) + halfLength(b);
    if (Math.abs(dist) > length) return;
    const width = halfWidth(a) + halfWidth(b) - 0.04;
    if (Math.abs(a.x - b.x) > width) return;
    const side = Math.sign(b.x - a.x) || 1,
      dir = Math.sign(dist) || 1;
    const overX = width - Math.abs(a.x - b.x),
      overS = length - Math.abs(dist);
    const key = a.id * 10 + b.id,
      cool = (this.contacts.get(key) ?? -1) > this.t;
    if (overX < overS * 1.2) {
      a.x -= overX * 0.51 * side;
      b.x += overX * 0.51 * side;
      if (!cool) {
        const kick = clamp(1.1 + (a.side - b.side) * side * 0.65, 1.4, 7);
        a.side -= kick * side;
        b.side += kick * side;
        a.v *= 0.983;
        b.v *= 0.983;
      }
    } else {
      const front = dir > 0 ? b : a,
        back = dir > 0 ? a : b;
      const diff = Math.max(0, back.v - front.v);
      if (!cool) {
        front.v = Math.min(activeCap(front) / 3.6, front.v + diff * 0.37);
        back.v = Math.max(0, back.v - diff * 0.73 - 2.1);
        a.side -= side * 2.1;
        b.side += side * 2.1;
      }
      // Resting contact is a constraint, not a series of fresh impacts.
      // Let the two cars separate before applying a new low-speed impulse.
      if (cool && this.assist && diff < 5) back.v = Math.min(back.v, front.v);
      // Never move a car backwards over a timing line, nor force it over the finish line.
      back.s = Math.max(back.lap > 1 ? (back.lap - 1) * L : -70, back.s - overS);
    }
    if (cool && this.assist && Math.abs(a.v - b.v) < 5)
      this.contacts.set(key, Math.max(this.contacts.get(key), this.t + 0.2));
    if (!cool) {
      this.contacts.set(key, this.t + 0.48);
      if (b === this.player || a === this.player) this.impact(0.12);
    }
  }
  step(dt, ctrl) {
    if (this.player.end != null) return;
    this.t += dt;
    for (const d of this.all) {
      if (d.end != null) continue;
      if (d === this.player) this.human(dt, ctrl);
      else this.ai(d, dt);
      this.advance(d, dt);
    }
    for (let i = 0; i < this.all.length; i++)
      for (let j = i + 1; j < this.all.length; j++) {
        const a = this.all[i],
          b = this.all[j];
        if (a.end == null && b.end == null) this.contact(a, b);
      }
    for (const d of this.all) {
      let e = point(d.s).w - halfWidth(d);
      d.x = clamp(d.x, -e, e);
    }
    this.rank();
  }
}
