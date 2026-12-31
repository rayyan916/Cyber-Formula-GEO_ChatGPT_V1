import {
  bank,
  local,
  kit,
  beam,
  PI,
  P,
  plant,
  tint,
  between,
  bridge,
  tube,
  town,
  coast,
} from './travel-kit.js';
import { point, venue, L, clamp } from './race.js';
import { random } from './travel-art.js';
import * as T from 'three';
const pub = [
  ['THE LANTERN', 'PUBLIC HOUSE', '#61211c'],
  ['THE OAK', 'YORK • ENGLAND', '#233a37'],
  ['SHAMBLES', 'TEA ROOM', '#673c39'],
  ['BOOKSELLER', 'YORK', '#283445'],
  ['OLD YORK', 'CHOCOLATE', '#521d2f'],
];
const storeJA = [
  ['瀬戸田', '潮待ち商店街', '#145961'],
  ['島のレモン', 'SETOUCHI', '#ca611e'],
  ['しまなみ', '珈琲', '#233447'],
  ['みかん', '直売店', '#647722'],
];
const storeAF = [
  ['LODGE', 'ZAMBEZI', '#ae391c'],
  ['RIVER CAFÉ', 'SOUTHERN AFRICA', '#176951'],
  ['SAFARI', 'TOURS', '#bd5428'],
  ['MARKET', 'FRESH FRUIT', '#315986'],
];
function lamps(K, side, yk) {
  const { pole, box, line } = K;
  if (yk) {
    pole(0, -0.8, 0, 0.23, 1.3, 0x211d23, 0.18);
    pole(0, 0.5, 0, 0.103, 3.8, 0x171720, 0.073);
    for (let y of [0.5, 0.8, 3.64, 4.2]) pole(0, y, 0, 0.154, 0.09, 0xb39767);
    pole(0, 4.3, 0, 0.223, 0.62, 0xffcf78, 0.32, 6);
    pole(0, 4.92, 0, 0.39, 0.33, 0x252231, 0, 6);
    pole(0, 5.2, 0, 0.052, 0.23, 0x1d1722);
    for (let j of [-1, 1]) line([j * 0.2, 4.3, 0], [j * 0.29, 4.96, 0], 0.031, 0x231e21);
  } else {
    pole(0, -0.6, 0, 0.137, 8.48, 0x758491, 0.08, 7);
    line([0, 7.88, 0], [-2.8 * side, 8.51, 0], 0.13, 0x86979b);
    box(-2.95 * side, 8.4, 0, 1.15, 0.22, 0.47, 0x435865);
  }
}
function frontage(K, side, rng, yk, jp, narrow, idx) {
  const { box, sign, roof, pole, line, b, f } = K;
  const shops = yk ? pub : jp ? storeJA : storeAF,
    choice = shops[Math.floor(rng() * shops.length)];
  let height = yk ? 7.4 + 3.1 * rng() : jp ? 5.4 + 6 * rng() : 4.5 + 2.5 * rng(),
    length = yk ? 8.2 : jp ? 10 : 17;
  const wood = yk && (narrow || rng() < 0.28);
  const mt = K.art.faces[yk ? (wood ? 1 : 0) : jp ? 3 : 4];
  const roofC = yk ? 0x5d3935 : jp ? 0x465b68 : 0x9d542d;
  box(side * 3, -4, 0, 6, 7.2, length, yk ? 0x463337 : 0xa49380);
  box(
    side * (wood ? 2.45 : 3),
    3.2,
    0,
    6,
    height - 3.2,
    length,
    side > 0 && yk ? 0xffdbb6 : 0xe9e5e0,
    mt,
    0.72,
    (height - 3.2) / 10,
  );
  roof(side * 2.7, height, 0, 7, yk ? 3.6 : 2.4, length + 0.44, roofC);
  box(-0.4 * side, 2.77, 0, 1.1, 0.42, length + 0.14, wood ? 0x351e20 : roofC);
  for (let i = -1; i <= 1; i++) {
    box(
      -side * 0.045,
      0.24,
      i * length * 0.31,
      0.1,
      2.41,
      length * 0.276,
      i === 0 ? 0x33262b : yk ? 0xffc073 : 0x3c5965,
    );
    for (let j of [-1, 0, 1])
      box(-side * 0.14, 0.25, i * length * 0.31 + j * 0.086 * length, 0.1, 2.56, 0.075, 0x382527);
  }
  box(-side * 0.12, 1.89, 0, 0.16, 0.12, length, 0x412d23);
  if (idx % 2 === 0 || narrow) {
    box(-side * 0.91, 4.62, -2, 2, 0.09, 0.11, 0x281e21);
    sign(-side * 1.1, 3.41, -2, 1.88, 1.17, ...choice, 'shop');
    sign(-0.74 * side, 2.44, 0, 5, 0.79, ...[choice[0], '', choice[2]], 'shop', (-side * PI) / 2);
  }
}
function animal(K) {
  const { box, pole, b, f } = K;
  pole(0, -1, 0, 0.073, 3.61, 0xbdb9ad);
  for (let [r, c, z, y] of [
    [1.05, 0xb32019, 0, 1.5],
    [0.82, 0xfffce3, -0.03, 1.63],
  ])
    b.quad(f(-r, y, z), f(r, y, z), f(0, y + r * 1.77, z), f(0, y + r * 1.77, z), c);
  box(-0.07, 1.97, -0.092, 0.68, 0.39, 0.049, 0x302728);
  box(0.3, 1.96, -0.09, 0.29, 0.26, 0.049, 0x302728);
  for (let j of [-0.29, 0.17, 0.42]) box(j, 1.78, -0.099, 0.089, 0.29, 0.049, 0x302728);
  K.sign(0, 0.86, 0, 2.22, 0.55, 'WILD ANIMALS', '', '#f9f4e3');
}
function marker(K, side, main, lower, col) {
  K.pole(0, -0.68, 0, 0.078, 3.21, 0x6a6a69);
  K.sign(0, 1.53, 0, 3.38, 1.36, main, lower, col);
}
const routeSigns = [
  [147, 'Lendal Bridge', 'City Centre  ↑'],
  [492, 'York Minster', 'Museum St  ↑'],
  [998, 'The Shambles', '↑  Market'],
  [1307, 'JORVIK', 'Coppergate'],
  [1522, "Clifford's Tower", 'Tower Street  ↑'],
  [1788, 'Skeldergate', 'Bridge   ↑'],
  [2270, 'City Walls', 'Nunnery Lane'],
  [2532, 'Micklegate Bar', '↑   City Walls'],
  [2791, 'York Station', 'Queen Street  ↑'],
];
export function section(m, start, end, near) {
  const pool = bank(),
    st = new T.Group(),
    jp = venue.id === 'seto',
    yk = venue.id === 'york',
    vf = venue.id === 'falls';
  const rng = random((start + 823) * 713),
    plain = pool.use(m.plain),
    pave = pool.use(m.road),
    stones = pool.use(m.cobble),
    sh = pool.use(m.black);
  const ds = yk ? 2 : 4;
  for (let s = start; s < end - 0.005; s += ds) {
    const t = Math.min(s + ds, end),
      p = point(s),
      q = point(t),
      w = p.w,
      W = q.w,
      i = Math.round(s / ds);
    const br = bridge((s + t) / 2),
      tun = tube(s),
      urb = town(s),
      bay = coast(s),
      narrow = yk && between(s, 1125, 1250);
    const beach = jp && between(s, 4520, 4860);
    const step = (x, y, b = 0, c = b) => [P(s, x, b), P(t, y, c)];
    const strip = (x, X, u, U, y, c, B = plain, dy = y, r = 1, v = 1, ox = 0, oy = 0) =>
      B.quad(P(s, x, y), P(s, u, dy), P(t, U, dy), P(t, X, y), c, r, v, ox, oy);
    const shade = yk ? 0.77 + 0.21 * Math.sin(s * 0.042) : urb ? 0.92 : 0.99;
    const mask = tun ? 0x11ff00 : Math.round(255 * shade) * 65536 + Math.round(255 * p.spray);
    if (narrow) strip(-w, -W, w, W, 0, 0xf6d8bc, stones, 0, 2.6, (t - s) / 4.3, 0, s / 4.3);
    else strip(-w, -W, w, W, 0, mask, pave, 0, 1, (t - s) / 12, 0, s / 12);
    if (!narrow) {
      const paint = yk ? 0xffe6c1 : 0xf7f7e9;
      if (i % (yk ? 4 : 3) === 0) strip(-0.075, -0.075, 0.075, 0.075, 0.024, paint);
      if (!yk && w > 6.36 && i % 3 === 0)
        for (let j of [-0.5, 0.5])
          strip(w * j - 0.07, W * j - 0.07, w * j + 0.07, W * j + 0.07, 0.018, paint);
      if (i % 11 === 1 || i % 11 === 2)
        for (let j of [-1, 1])
          strip(j * (w - 0.9), j * (W - 0.9), j * (w - 0.76), j * (W - 0.76), 0.024, 0xffdc77);
      if (s > 15 && !br && !tun && i % 30 === 0 && Math.abs(p.k) < 0.025) {
        const c = local(s, -w / 2),
          top = (x, z) => c(x, 0.048 + p.slope * z, z);
        plain.quad(top(-0.14, 0), top(0.14, 0), top(0.14, 2), top(-0.14, 2), paint);
        plain.quad(top(-0.74, 2), top(0.74, 2), top(0, 3.58), top(-0.74, 2), paint);
      }
    }
    if (!tun && ((urb && i % 5 < 3) || i % 12 < 1) && !br && rng() < 0.67) {
      let a = yk ? -0.04 : 0.43;
      sh.quad(
        P(s, -w, 0.031),
        P(s, a * w, 0.031),
        P(t, (a + 0.22) * W, 0.031),
        P(t, -W, 0.031),
        0x241d37,
      );
    }
    for (const j of [-1, 1]) {
      const x = j * w,
        X = j * W,
        side = (a, b, h, c, y = h, B = plain) =>
          strip(x + a * j, X + a * j, x + b * j, X + b * j, h, c, B, y);
      if (!narrow) {
        side(-0.42, -0.27, 0.022, yk ? 0xf8c376 : 0xf2f5ee);
        if (yk && !br) side(-0.68, -0.58, 0.021, 0xffbd51);
        if (jp && !tun && w < 6.45 && !br) side(-1.16, -0.95, 0.023, 0x088eea);
      }
      if (tun) {
        side(0.0, 0.32, 0, 0x777976, 5.5);
        side(0.32, -2, 5.5, 0x444758, 8.3);
        side(0.04, 0.04, 0.64, 0xd78a53, 1.03);
        side(-2.2, -1.47, 7.85, 0xffe3ac, 7.85);
        if (j > 0) strip(-w + 1.95, -W + 1.95, w - 1.95, W - 1.95, 8.3, 0x35384c);
        continue;
      }
      const seaSide = bay && (between(s, 48100, 49000) ? j === 1 : j === -1);
      const covered =
        (yk &&
          (((between(s, 660, 889) ||
            between(s, 10, 87) ||
            between(s, 1336, 1391) ||
            between(s, 1550, 1746)) &&
            j < 0) ||
            (between(s, 2250, 2710) && j > 0))) ||
        (jp && (between(s, 22894, 23042) || between(s, 35331, 35583) || between(s, 48440, 48588))) ||
        (vf && (between(s, 1990, 2080) || between(s, 2280, 2351) || between(s, 3950, 4019)));
      const shoulder = br ? (vf ? 0.4 : 0.9) : narrow ? 0.89 : urb ? 2.14 : vf ? 3.19 : 1.04;
      const dirt = vf ? 0xb5774a : yk ? 0xb69b86 : beach ? 0xeac288 : 0x8d959b;
      side(0, 0, 0, 0x59535a, 0.14);
      side(0, shoulder, 0.14, dirt);
      if (!br) {
        // Fill shoulders down to the height grid. Keep the span under Innoshima open.
        const elevated = jp && venue.data.bridges.some(([a, b]) => between(s, a - 417, b + 417));
        const dist = seaSide
          ? beach
            ? 15
            : 3
          : elevated
            ? 2
            : Math.min(yk ? 9 : 30, 0.71 / (0.0001 + Math.abs(p.k)));
        const color = yk
          ? 0x95816e
          : vf
            ? urb
              ? 0xc59069
              : 0xa8a456
            : beach && seaSide
              ? 0xedcf9e
              : urb
                ? 0xa9a294
                : 0x7d994d;
        strip(
          x + j * shoulder,
          X + j * shoulder,
          x + j * dist,
          X + j * dist,
          0.14,
          color,
          pool.use(m.ground),
          seaSide ? -0.33 : elevated ? -0.36 : -0.37,
          Math.max(0.5, Math.abs(dist - shoulder) / 10),
          (t - s) / 10,
          0,
          s / 10,
        );
        side(
          dist,
          dist + 0.25,
          seaSide ? -0.33 : elevated ? -0.36 : -0.37,
          seaSide ? 0x776b59 : 0x776549,
          yk ? -6 : -56,
        );
        if (elevated && i % 9 === 0) kit(pool, m, s, x).box(0, -69, 0, 2, 68.4, 3.3, 0x797e81);
      }
      const rail = (br && !yk) || seaSide || (jp && !urb) || (vf && p.spray > 0.2);
      if (rail) {
        side(0.26, 0.26, 0.51, br ? 0xd4e1e3 : 0xadb9c4, 0.79);
        side(0.25, 0.42, 0.8, 0xe3e7e2);
        side(0.21, 0.21, 0.33, 0x505c66, 0.43);
        beam(plain, P(s, x + j * 0.33, 0.1), P(s, x + j * 0.33, 0.91), 0.104, 0x566579, 0.16);
        if (i % 3 === 0) side(0.0, 0, 0.055, jp ? 0xffffff : 0xd1925d, 0.17);
      } else if (!br && !narrow && i % 6 < 3)
        side(0, 0.32, 0.151, yk ? 0x665045 : vf ? 0xf3ecd1 : 0xc9d2cc);
      if (
        !br &&
        !covered &&
        i % (yk ? 11 : jp ? 16 : 21) === 0 &&
        !beach &&
        (urb || jp || p.spray > 0.2)
      )
        lamps(kit(pool, m, s, x + j * 0.95), j, yk);
      if (br || (jp && venue.data.bridges.some(([a, b]) => between(s, a - 437, b + 437)))) continue;
      if (yk && between(s, 2290, 2642) && j === 1) {
        const a = 3.64;
        strip(
          x + a,
          X + a,
          x + a,
          X + a,
          -1,
          0xffdfbb,
          pool.use(m.faces[2]),
          5.43,
          0.22,
          0.76,
          s / 9,
          0,
        );
        side(a - 0.3, a + 0.32, 5.43, 0xe6b587);
        side(a - 0.3, a - 0.29, 5.14, 0x99765d, 5.44);
        const K = kit(pool, m, s, x + a);
        K.box(0, 5.42, 0, 0.61, 1.05, 1.05, 0xefd2a5);
        if (i % 35 === 3) {
          K.pole(0, -1, 0, 2, 9, 0xc0a276, 1.94);
          K.pole(0, 8, 0, 2.21, 0.48, 0xdbbc91);
        }
      }
      if (covered || seaSide) continue;
      const close = narrow || (yk && between(s, 885, 1454)) || (jp && between(s, 35550, 35920));
      if (urb && i % (yk ? 4 : jp ? 3 : 5) === 0 && (close || rng() < 0.69) && Math.abs(p.k) < 0.047) {
        let xx = x + j * (narrow ? 1.31 : yk ? 3.23 : jp ? 4.3 : 6.11);
        const k = kit(pool, m, s, xx);
        if (!near(...xyz(k.f(0, 0, yk ? 4 : 7)), 0.18) && !near(...xyz(k.f(0, 0, yk ? -4 : -7)), 0.18)) {
          k.art = m;
          frontage(k, j, rng, yk, jp, narrow, Math.floor(s / 8) + j);
        }
      } else if (!close && i % (yk ? 7 : vf ? 2 : 3) === 0) {
        const forest = vf && s > 1000 && s < 5000,
          leaf = jp && !urb && s > 14700 && s < 68400 && w < 6.6;
        const type = vf && !forest ? (rng() < 0.18 ? 3 : 2) : leaf ? 4 : 0;
        const count = urb ? 1 : forest ? 4 : 2;
        for (let n = 0; n < count; n++) {
          const px = x + j * ((urb ? 2.66 : 3.58) + rng() * (urb ? 1 : 5) + n * 7);
          const pos = P(s, px, -1);
          if (!near(...xyz(pos), 2.42)) {
            const h = (forest ? 14 : leaf ? 6 : 9) + rng() * (forest ? 12 : leaf ? 4 : 8);
            plant(pool, m, pos, h, type, tint(0xfffbea, 0.67 + rng() * 0.34));
            if (n === 0 && !urb) {
              let r = Math.min(5, h * 0.33),
                ss = pool.use(m.shade),
                at = (X, Z) => P(s + Z, X, 0.255 - Math.abs(X - x) * 0.014);
              ss.quad(at(px - r, -r), at(px + r, -r), at(px + r, r), at(px - r, r), 0xffffff);
              if (forest && i % 4 === 0) {
                const O = (side) => P(s + side, side > 0 ? -w : w, 0.037);
                ss.quad(
                  P(s, -w, 0.038),
                  P(s, w, 0.038),
                  P(s + 9, w, 0.038),
                  P(s + 9, -w, 0.038),
                  0xd2cdd5,
                );
              }
            }
          }
        }
      }
      if (vf && !urb && s > 4270 && i % 104 === 0 && j < 0) animal(kit(pool, m, s, x - 1.72));
    }
  }
  if (yk)
    for (let [s, t, u] of routeSigns)
      if (s >= start && s < end)
        marker(
          kit(pool, m, s, -point(s).w - 1.82),
          -1,
          t,
          u,
          s === 147 || s === 1788 || s === 2791 ? '#f9f4e3' : '#773f25',
        );
  for (let line of venue.open ? [0, L] : [0])
    if (line >= start && line < end) {
      const w = point(line).w,
        f = local(line);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 24; i++) {
          let x1 = -w + (i * w) / 12,
            x2 = x1 + w / 12,
            z = j * 0.42,
            b = (x, z) => f(x, 0.045 + z * point(line).slope, z);
          plain.quad(
            b(x1, z),
            b(x2, z),
            b(x2, z + 0.42),
            b(x1, z + 0.42),
            (i + j) % 2 ? 0x252732 : 0xfaf8f1,
          );
        }
      const { box, sign } = kit(pool, m, line);
      for (let j of [-1, 1]) box(j * (w + 0.46), -1, 0, 0.59, 8, 0.53, 0x222e43);
      box(0, 5.3, 0.22, w * 2 + 1.5, 1.45, 0.37, 0x193046);
      sign(
        0,
        5.1,
        -0.08,
        6.6,
        2.13,
        venue.open ? (line === 0 ? 'START' : 'FINISH') : 'YORK CITY',
        'FORMULA  GEO',
        '#112c41',
      );
      for (let j of [-1, 1])
        for (let n = 0; n < 3; n++)
          box(j * (w - 0.31 - n * 0.47), 5.31, -0.1, 0.26, 1.42, 0.19, 0xf2ae36);
    }
  pool.emit(st);
  return st;
}
function xyz(p) {
  return [p[0], p[2], p[1]];
}
