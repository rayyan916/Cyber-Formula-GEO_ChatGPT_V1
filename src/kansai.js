import * as T from 'three';
import { Batch } from './world.js';
import { venue, point, L, clamp, mix, wrap } from './race.js';
import { frame as F, box } from './hk-landmarks.js';
import { strip } from './japan.js';
import { sunlight } from './hk-light.js';
import { paints } from './kansai-paint.js';
import { landmarks } from './kansai-landmarks.js';

const between = (s, a, b) => s >= a && s < b;
const deck = (s, os) =>
  os
    ? between(s, 1020, 16540) ||
      between(s, 22000, 22940) ||
      between(s, 38940, 49350) ||
      between(s, 50280, 51700) ||
      between(s, 52600, 54370) ||
      between(s, 59377, 64040) ||
      between(s, 68100, 69920) ||
      between(s, 71000, 71900) ||
      between(s, 74250, 86150)
    : between(s, 1650, 2260) ||
      between(s, 8880, 9050) ||
      between(s, 21200, 21580) ||
      between(s, 23150, 23490) ||
      between(s, 34210, 34690);
const tunnel = (s) => between(s, 64192, 67756);
const oldTown = (s) =>
  s < 450 ||
  between(s, 5300, 6240) ||
  between(s, 9990, 11040) ||
  between(s, 22800, 23148) ||
  between(s, 23490, 23700) ||
  s > 39520;
const neon = (s) => between(s, 24780, 25940) || between(s, 26940, 27770);
const cut = (s, os) => os && between(s, 63970, 68010);
const rails = (s) => between(s, 32980, 33680);
const side = (v, d) => [v.x + d * -v.fz, v.z + d * v.fx];
function shade(s) {
  return Number(venue.data.shade[Math.floor(wrap(s) / 4)]) || 0;
}

// Project the 3D model against all portions of the route, including the two
// separate decks at Hokko and the underpass below Kujo-dori.
function corridors() {
  const index = new Map(),
    cell = (x, z) => Math.floor(x / 28) * 5000 + Math.floor(z / 28);
  for (let s = 0; s < L; s += 4) {
    let p = point(s),
      key = cell(p.x, p.z);
    if (!index.has(key)) index.set(key, []);
    p.dist = s;
    index.get(key).push(p);
  }
  return (x, z, r, fn) => {
    const m = Math.ceil(r / 28),
      k = cell(x, z);
    for (let i = -m; i <= m; i++)
      for (let j = -m; j <= m; j++) {
        const row = index.get(k + 5000 * i + j);
        if (!row) continue;
        for (let p of row) if ((x - p.x) ** 2 + (z - p.z) ** 2 < r * r && fn(p)) return true;
      }
    return false;
  };
}
function landscape(scene, mat, os, rand, near) {
  const [mx, mz, n, k, d, A] = venue.data.terrain;
  const h = A.map((a, i) => {
    let x = mx + (i % n) * d,
      z = mz + Math.floor(i / n) * d;
    if (os && x >= -10020 && x < -3160 && z > 0 && z < 10580) a = Math.min(-3, a);
    if (os && a < 1) a = (x < -4200 && z > 1200) || a < 0 ? -5 : 0;
    if (!os && x < -6130 && Math.abs(z + 1420) < 164) a = Math.min(a, 33);
    // Preserve the low canal banks and the entrance courts along the two hill
    // cuts where the coarse terrain would otherwise bury the footpaths.
    if (!os) {
      if (Math.abs(x - 2110) < 156 && Math.abs(z - 3650) < 170) a = Math.min(a, 35);
      if (Math.abs(x - 4070) < 134 && Math.abs(z + 2106) < 220) a = Math.min(a, 69);
      if (Math.abs(x - 3166) < 170 && Math.abs(z - 571) < 131) a = Math.min(a, 97);
    }
    if (os && x < -2700 && x > -6400 && z > 500 && z < 3500) {
      near(x, z, 1.55 * d, (p) => {
        if (between(p.dist, 63920, 68150)) a = Math.min(a, p.y - 2);
        return false;
      });
    }
    return a - 1.35;
  });
  for (let iz = 0; iz < k - 1; iz += 10)
    for (let ix = 0; ix < n - 1; ix += 10) {
      let b = new Batch();
      for (let j = iz; j < Math.min(k - 1, iz + 10); j++)
        for (let i = ix; i < Math.min(n - 1, ix + 10); i++) {
          let l = j * n + i,
            x = mx + d * i,
            z = mz + d * j;
          let color =
            h[l] > (os ? 38 : 88)
              ? h[l + 1] > h[l]
                ? 0x645d40
                : 0x40403d
              : os
                ? 0x73666a
                : 0x726950;
          b.quad(
            [x, h[l], z],
            [x + d, h[l + 1], z],
            [x + d, h[l + n + 1], z + d],
            [x, h[l + n], z + d],
            color,
          );
        }
      b.draw(scene, mat.solid);
    }
  // Osaka harbour uses fine quays and river mouths instead of the coarse
  // elevation grid. Interior rings in the coastline become open water.
  for (const panel of venue.data.harbour || []) {
    let dock = new Batch(),
      rings = panel.map((r) => {
        const pts = [];
        for (let i = 0; i < r.length; i += 2) {
          let j = (i + 2) % r.length;
          dock.quad(
            [r[i], -0.92, r[i + 1]],
            [r[j], -0.92, r[j + 1]],
            [r[j], 0.31, r[j + 1]],
            [r[i], 0.31, r[i + 1]],
            0x97705f,
          );
          pts.push(new T.Vector2(r[i], r[i + 1]));
        }
        return pts;
      });
    const tri = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1)),
      pts = rings.flat();
    let from = (i) => [pts[i].x, 0.31, pts[i].y];
    for (let [a, b, c] of tri) dock.quad(from(a), from(b), from(c), from(c), 0x7f7072);
    dock.draw(scene, mat.solid);
  }
  const tiles = new Map(),
    buildings = venue.data.buildings;
  for (let row of buildings) {
    let [alt, H, ...a] = row;
    const x = a[0],
      z = a[1];
    const key = 5000 * Math.floor(x / 520) + Math.floor(z / 520);
    if (!tiles.has(key)) tiles.set(key, [new Batch(), new Batch()]);
    const [walls, roofs] = tiles.get(key);
    if (
      os &&
      ((x - 2365) ** 2 + (z - 1408) ** 2 < 335 ** 2 ||
        (Math.abs(x - 112) < 100 && Math.abs(z - 3450) < 51) ||
        (Math.abs(x - 563) < 55 && Math.abs(z - 5267) < 53) ||
        (Math.abs(x + 6050) < 108 && Math.abs(z - 3605) < 88) ||
        (Math.abs(x + 775) < 44 && Math.abs(z - 9710) < 51))
    )
      continue;
    if (
      !os &&
      ((x - 3110) ** 2 + (z - 559) ** 2 < 143 ** 2 ||
        (Math.abs(x - 2060) < 99 && Math.abs(z - 3655) < 33) ||
        (x < 118 && x > -412 && z < -1130 && z > -1670) ||
        (Math.abs(x - 1100) < 212 && Math.abs(z + 2800) < 360))
    )
      continue;
    if (os && z < -9050 && x < -4690) {
      const lateral = (x + 5277 - z - 10069) * 0.707;
      if (lateral < -30 && lateral > -953 && Math.abs(x + 5277 + z + 10069) < 1920) continue;
      if (near(x, z, 110, (p) => p.dist < 430 || p.dist > L - 340)) continue;
    }
    if (os && x < -3000 && z > 2200 && z < 10400 && H > 19 && maxSpan(a) > 64) H = 13;
    function maxSpan(a) {
      let mn = a[0],
        mx = mn;
      for (let i = 2; i < a.length; i += 2) {
        mn = Math.min(mn, a[i]);
        mx = Math.max(mx, a[i]);
      }
      return mx - mn;
    }
    if (!os && x < -6100 && z < -950) {
      H = Math.min(H, 6.4 + Math.abs(x % 2));
      if (Math.abs(z + 1420) < 145 && Math.abs(x + 6600) < 490) continue;
    }
    if (!os && Math.abs(x - 4070) < 55 && Math.abs(z + 2106) < 120) continue;
    if (!os && H < 13 && near(x, z, 20, (p) => oldTown(p.dist))) continue;
    // A ground floor below the sampled DEM closes small steps at lot edges.
    const top = alt + H,
      base = alt - 4;
    const pts = [];
    let maxx = -1e8,
      minx = 1e8,
      maxz = -1e8,
      minz = 1e8;
    for (let i = 0; i < a.length; i += 2) {
      let X = a[i],
        Z = a[i + 1],
        j = (i + 2) % a.length,
        u = a[j],
        v = a[j + 1];
      pts.push(new T.Vector2(X, Z));
      maxx = Math.max(maxx, X);
      minx = Math.min(minx, X);
      maxz = Math.max(maxz, Z);
      minz = Math.min(minz, Z);
      const len = Math.hypot(X - u, Z - v);
      let sun = (v - Z + 0.145 * (u - X)) / Math.max(0.1, len);
      const bright = sun > 0.26,
        low = bright ? 0x957777 : 0x554f66;
      const high = bright ? (os ? 0xffc89c : 0xffd298) : os ? 0xaaa2bc : 0xbca5aa;
      walls.wall(
        X,
        Z,
        u,
        v,
        base,
        top,
        low,
        Math.max(0.25, Math.round(len / 3.35) / 8),
        Math.max(0.25, Math.round((H + 4) / 3.2) / 8),
        high,
      );
    }
    const triangles = T.ShapeUtils.triangulateShape(pts, []),
      roof = os ? 0x998489 : 0x665454;
    for (let [i, j, k] of triangles) {
      let c = (t) => [pts[t].x, top, pts[t].y];
      roofs.quad(c(i), c(j), c(k), c(k), roof);
    }
    if (H > 26 && maxx - minx > 9 && maxz - minz > 9 && rand() > 0.28)
      roofs.block([(minx + maxx) / 2, top, (minz + maxz) / 2], 6, 2.5, 7, 0x736071);
  }
  for (let [b, r] of tiles.values()) {
    b.draw(scene, mat.windows);
    r.draw(scene, mat.solid);
  }
  tiles.clear();
  // Neighbouring elevated carriageways. Suppress spans and columns that would
  // intrude into the playable width or obstruct the low follow camera.
  const ramps = new Map();
  for (const [w, y, ...v] of venue.data.viaducts || []) {
    const key = 5000 * Math.floor(v[0] / 550) + Math.floor(v[1] / 550);
    if (!ramps.has(key)) ramps.set(key, new Batch());
    const b = ramps.get(key);
    function pose(i) {
      let l = Math.max(0, i - 2),
        r = Math.min(v.length - 2, i + 2),
        dx = v[r] - v[l],
        dz = v[r + 1] - v[l + 1],
        len = Math.hypot(dx, dz) || 1;
      return { x: v[i], z: v[i + 1], y, fx: dx / len, fz: dz / len };
    }
    for (let i = 2; i < v.length; i += 2) {
      let p = pose(i - 2),
        q = pose(i);
      if (
        [0, 0.5, 1].some((a) =>
          near(mix(p.x, q.x, a), mix(p.z, q.z, a), 20, (o) => Math.abs(o.y - y) < 7),
        )
      )
        continue;
      for (let j of [-w, w]) {
        b.quad(F(p, j, -1.5), F(p, j, 0.87), F(q, j, 0.87), F(q, j, -1.5), 0x8f7b79);
        b.quad(F(p, j, 0.87), F(p, j * 0.92, 0.87), F(q, j * 0.92, 0.87), F(q, j, 0.87), 0xeac199);
      }
      for (let h of [0, -1.5])
        b.quad(F(p, -w, h), F(p, w, h), F(q, w, h), F(q, -w, h), h ? 0x483948 : 0x655661);
      if (i % 6 === 2 && !near(p.x, p.z, 13, () => true))
        box(b, p, 0, -60, 0, 1.9, 58.55, 2.13, 0x9c8278, 0x725760);
    }
  }
  for (let b of ramps.values()) b.draw(scene, mat.solid);
}
function lineworks(scene, mt, os, rand, near) {
  const pieces = [
    'pavement',
    'solid',
    'stone',
    'glow',
    'markings',
    'signs',
    'neon',
    'wood',
    'trees',
    'lantern',
  ];
  let s = 0,
    cl = 0;
  while (s < L - 0.001) {
    const chunk = s + 488;
    const B = Object.fromEntries(pieces.map((k) => [k, new Batch()]));
    const b = B.solid;
    while (s < Math.min(L - 0.001, chunk)) {
      const p = point(s),
        el = deck(s, os),
        trench = cut(s, os),
        bore = os && tunnel(s),
        old = !os && oldTown(s),
        ads = os && neon(s),
        tram = os && rails(s),
        bamboo = !os && between(s, 23655, 24177),
        tog = !os && between(s, 23154, 23495);
      const g = point(s + 10),
        turn = Math.max(Math.abs(p.k), Math.abs(g.k));
      let step = turn > 0.016 ? 1.65 : turn > 0.004 ? 3.15 : el ? 10 : 6.5;
      let t = Math.min(L, s + step);
      for (let k of os ? [64192, 67756, 25424, 25460, 45905, 45923] : [23154, 23495, 1802, 1960])
        if (k > s && k < t) t = k;
      let dist = t - s,
        q = point(t),
        w = p.w,
        W = q.w;
      const span = (a, h, d, j, col, pass = b, rep = 1, across = 1) =>
        pass.quad(F(p, a * w, h), F(p, d * w, j), F(q, d * W, j), F(q, a * W, h), col, across, rep);
      const lane = (a, d, h, col) => span(a, h, d, h, col);
      const dark = shade(s),
        next = shade(t),
        bits = (v, k) =>
          (v & (1 << k) ? 0xff0000 : 0x500000) |
          (bore ? 0xff00 : 0) |
          (ads ? 255 : bamboo ? 150 : old ? 95 : 0);
      for (let i = 0; i < 2; i++) {
        const a = B.pavement,
          k = a.c.length;
        a.quad(
          F(p, (i - 1) * w),
          F(p, i * w),
          F(q, i * W),
          F(q, (i - 1) * W),
          bits(dark, i),
          0.5,
          dist / 16,
          i * 0.5,
          s / 16,
          bits(next, i),
        );
        a.c[k + 3] = dark & (2 << i) ? 1 : 0.08;
        a.c[k + 6] = next & (2 << i) ? 1 : 0.08;
      }
      if (el) span(-1.04, -1.36, 1.04, -1.36, 0x443943);
      if (Math.floor(s / 10) !== Math.floor(t / 10) || (el && dist > 6)) {
        const center = (s + t) / 2,
          h = Math.min(dist * 0.41, 2.25),
          a = point(center - h),
          d = point(center + h);
        for (let x of w > 7 ? [-0.333, 0.333] : [0])
          b.quad(
            F(a, x * a.w - 0.075, 0.034),
            F(a, x * a.w + 0.075, 0.034),
            F(d, x * d.w + 0.075, 0.034),
            F(d, x * d.w - 0.075, 0.034),
            bore ? 0xf5d5a5 : 0xe3d8d0,
          );
      }
      if (tram)
        for (let x of [-2.64, -1.2, 1.2, 2.64]) {
          lane((x - 0.105) / w, (x + 0.105) / w, 0.038, 0x352634);
          lane(x / w, (x + 0.075) / w, 0.054, 0xf4ba8c);
        }
      if (bore) {
        span(-1, 7.15, 1, 7.15, 0x36303a);
        if (cl % 2 === 0) span(-1, 7.09, 1, 7.09, 0x2d2832);
      }
      for (let dir of [-1, 1]) {
        const x = dir * w,
          off = (a, h, z, j, col, pass = b, r = 1) =>
            pass.quad(
              F(p, x + dir * a, h),
              F(p, x + dir * z, j),
              F(q, dir * (W + z), j),
              F(q, dir * (W + a), h),
              col,
              r,
              dist / 4,
            );
        off(-0.6, 0.028, -0.43, 0.028, old || tron() ? 0xefaf4d : 0xe3dbd7);
        function tron() {
          return Math.abs(p.k) > 0.018;
        }
        if (!el && !trench && !(os && between(s, 25424, 25460))) {
          let width = os ? (between(s, 58630, 59550) || between(s, 55500, 56700) ? 1.65 : 13) : 9;
          if (!os && between(s, 12196, 12955) && dir < 0) width = 4;
          off(0, 0.02, width, 0.02, old ? 0xddb89e : 0x817076, old ? B.stone : b, width / 4);
          off(width, 0.02, width, -3, 0x776364);
        }
        if (trench) {
          off(0.15, 0.3, 0.15, bore ? 7.16 : 9, cl % 2 ? 0x827883 : 0x807581);
          off(0.04, 1.33, 0.04, 1.62, 0x354966);
          if (bore) {
            off(0.12, 5.7, 0.12, 6.02, 0x4a4052);
            off(-1.32, 6.96, -1.08, 6.96, cl % 3 ? 0xffe3a1 : 0x605459);
          }
        }
        const rail = tog ? 0x633629 : bore ? 0x796c66 : el ? 0x958183 : 0x736775;
        const sharp = turn > 0.013 && p.k * dir < 0;
        let h = tog ? 0.32 : el ? 0.95 : 0.53;
        off(0, el ? -1.4 : -0.13, 0, h, sharp ? (cl % 2 ? 0xde4d39 : 0xffefcc) : rail);
        off(0, h, 0.27, h, 0xd8b99d);
        if (el) off(0.24, -1.37, 0.24, -0.16, 0x483e4c);
        if (!bore) {
          off(0.09, h + 0.13, 0.09, h + 0.28, tog ? 0x643b24 : 0xb7aba8);
          off(0.06, h + 0.28, 0.22, h + 0.28, tog ? 0xea9b56 : 0xf4d4ad);
          if (tog) {
            off(0.05, 1.13, 0.05, 1.31, 0x5b3830);
            off(0.05, 1.31, 0.25, 1.31, 0xd68f54);
          }
          strip(
            b,
            F(p, x + dir * 0.11, h),
            F(p, x + dir * 0.11, tog ? 1.43 : h + 0.32),
            tog ? 0.19 : 0.13,
            tog ? 0x523626 : 0x66575f,
          );
        }
        if (s % 16 < dist) off(-0.06, 0.36, -0.06, 0.44, dir === 1 ? 0xf88e4e : 0xfcefd8);
        if (old && Math.abs(p.k) < 0.048) {
          const y = dir > 0 ? 0 : 1,
            idx = (cl + y) % 8,
            X = dir * (w + 3.6),
            Z = dir * (W + 3.6),
            A = (a, h) => F(p, X - dir * a, h),
            C = (a, h) => F(q, Z - dir * a, h);
          B.wood.quad(
            A(0, 0),
            C(0, 0),
            C(0, 7.1),
            A(0, 7.1),
            0xffeddb,
            0.246,
            0.496,
            (idx % 4) * 0.25 + 0.002,
            idx > 3 ? 0.002 : 0.502,
          );
          for (let base of [3.48, 7.2]) {
            b.quad(
              A(1, base - 0.45),
              C(1, base - 0.45),
              C(-0.4, base + 0.1),
              A(-0.4, base + 0.1),
              0x59494b,
            );
            b.quad(
              A(1, base - 0.58),
              C(1, base - 0.58),
              C(1, base - 0.45),
              A(1, base - 0.45),
              0x382726,
            );
            b.quad(
              A(1, base - 0.45),
              C(1, base - 0.45),
              C(1, base - 0.4),
              A(1, base - 0.4),
              0xbc815a,
            );
          }
          const u = dir * (w + 2.5);
          B.lantern.quad(
            F(p, u, 1.99, -0.39),
            F(p, u, 1.99, 0.39),
            F(p, u, 3.09, 0.39),
            F(p, u, 3.09, -0.39),
            0xffffff,
          );
          B.glow.quad(
            F(p, u - 1.1, 1.47),
            F(p, u + 1.1, 1.47),
            F(p, u + 1.1, 3.67),
            F(p, u - 1.1, 3.67),
            0xffb881,
          );
        }
        if (ads && !between(s, 25401, 25477) && cl % 2 === 0) {
          let u = dir * (w + 3.9),
            k = (cl / 2 + (dir < 0 ? 4 : 0)) % 16,
            h = 7 + rand() * 7;
          box(b, p, u, 1.7, 0, 2.24, h, 0.68, 0x362a3c, 0x2e2030);
          B.neon.quad(
            F(p, u - 1.1, 1.8, -0.37),
            F(p, u + 1.1, 1.8, -0.37),
            F(p, u + 1.1, 1.69 + h, -0.37),
            F(p, u - 1.1, 1.69 + h, -0.37),
            0xffffff,
            0.121,
            0.496,
            (k % 8) / 8 + 0.002,
            k < 8 ? 0.502 : 0.002,
          );
          B.glow.quad(
            F(p, u - 5, 1, -0.45),
            F(p, u + 5, 1, -0.45),
            F(p, u + 5, 13, -0.45),
            F(p, u - 5, 13, -0.45),
            k % 2 ? 0x6c1431 : 0x233277,
          );
        }
        if (
          !el &&
          !trench &&
          !old &&
          (!os || !between(s, 25400, 25468)) &&
          (bamboo || (os && between(s, 24740, 25760)) || rand() < (os ? 0.23 : 0.56))
        ) {
          let u = w + (bamboo ? 3.15 : 2.1) + rand() * 0.9,
            sz = bamboo ? 13 + rand() * 5 : 6 + rand() * 6;
          const x = dir * u;
          if (!near(...side(p, x), 7, (q) => Math.abs(q.y - p.y) < 5)) {
            tree(B.trees, p, x, 0, sz, bamboo ? 1 : 0);
            if (bamboo) {
              tree(B.trees, p, x + dir * 3.8, 3, sz * 1.27, 1);
              tree(B.trees, p, x + dir * 1.5, -2, sz * 1.04, 1);
              tree(B.trees, p, x + dir * 3.72, 2, 12, 0, 3.82);
            }
          }
        }
        if (
          !trench &&
          Math.floor(s / 43) !== Math.floor(t / 43) &&
          !((os && between(s, 45865, 45962)) || (!os && between(s, 7020, 7260)) || tog || bamboo)
        ) {
          const X = dir * (w + 0.35),
            H = old ? 4.8 : 8.35;
          strip(b, F(p, X, 0.36), F(p, X, H), 0.17, 0x433d47);
          strip(b, F(p, X, H), F(p, X - dir * 1.51, H + 0.57), 0.13, 0x514859);
          strip(b, F(p, X - dir * 1.45, H + 0.53), F(p, X - dir * 2.61, H + 0.53), 0.24, 0xffe4ae);
          const a = X - dir * 2;
          B.glow.quad(
            F(p, a - 1.8, H - 1.3),
            F(p, a + 1.8, H - 1.3),
            F(p, a + 1.8, H + 2.3),
            F(p, a - 1.8, H + 2.3),
            0xffcb9a,
          );
          if (tram) strip(b, F(p, X, 5.9), F(p, 0, 5.9), 0.08, 0x433d47);
        }
      }
      if (
        el &&
        Math.floor(s / 43) !== Math.floor(t / 43) &&
        !(
          (os &&
            (between(s, 41840, 42660) ||
              between(s, 44200, 45020) ||
              between(s, 60120, 60600) ||
              between(s, 61800, 62440))) ||
          tog
        ) &&
        !near(p.x, p.z, 12, (q) => q.y < p.y - 4.5)
      ) {
        box(b, p, 0, -65, 0, 2.24, 63.69, 2.65, 0x8d7272, 0x665060);
        box(b, p, 0, -2.7, 0, w * 1.67, 1.4, 3.5, 0x927977, 0x624e5a);
      }
      if (Math.floor(s / 122) !== Math.floor(t / 122) && turn < 0.012 && !bore && !tog) {
        let a = point(s - 1),
          z = point(s + 5),
          k = cl % 3 === 0 ? (turn > 0.006 ? 1 : el ? 4 : 7) : 0;
        for (let x of [-0.46, 0.46])
          B.markings.quad(
            F(a, x * w - 1.03, 0.068),
            F(a, x * w + 1.03, 0.068),
            F(z, x * W + 1.03, 0.068),
            F(z, x * W - 1.03, 0.068),
            0xeed9c1,
            0.125,
            1,
            k / 8,
            0,
          );
      }
      cl++;
      s = t;
    }
    for (let k of pieces) B[k].draw(scene, mt[k]);
  }
  // Striped launch line, start arch and bilingual direction boards.
  const a = new Batch(),
    b = new Batch(),
    signals = new Batch();
  const p = point(0);
  for (let i = -12; i < 12; i++)
    for (let k = 0; k < 3; k++)
      a.quad(
        F(p, (i * p.w) / 12, 0.067, 0.5 * k),
        F(p, ((i + 1) * p.w) / 12, 0.067, 0.5 * k),
        F(p, ((i + 1) * p.w) / 12, 0.067, 0.5 * (k + 1)),
        F(p, (i * p.w) / 12, 0.067, 0.5 * (k + 1)),
        (i + k) % 2 ? 0xffeddb : 0x312b35,
      );
  mt.signList.forEach(([m], i) => {
    const p = point(m),
      w = p.w + 0.26;
    for (let d of [-1, 1]) {
      box(a, p, w * d, 0.16, 0, 0.32, 9, 0.47, 0x645361, 0xc29a88);
      box(a, p, w * d, 0, 0, 0.73, 1.76, 0.89, 0x948179);
    }
    for (let j of [6.44, 8.56]) box(a, p, 0, j, 0, w * 2, 0.22, 0.51, 0x635461);
    for (let j = -w; j < w - 1; j += 1.8)
      strip(a, F(p, j, 6.42), F(p, j + 1.8, 8.64), 0.09, 0x574451);
    box(a, p, 0, 5.28, 0, 8.67, 4.31, 0.61, 0x423a3e);
    b.quad(
      F(p, -4.25, 5.32, -0.34),
      F(p, 4.25, 5.32, -0.34),
      F(p, 4.25, 9.54, -0.34),
      F(p, -4.25, 9.54, -0.34),
      0xfff7ee,
      0.249,
      0.124,
      (i % 4) / 4 + 0.0005,
      1 - (Math.floor(i / 4) + 1) / 8 + 0.0005,
    );
    if (i % 6 === 5 || i === mt.signList.length - 1) {
      a.draw(scene, mt.solid);
      b.draw(scene, mt.signs);
      for (let q of [a, b]) for (let k of ['p', 't', 'c', 'i']) q[k] = [];
    }
  });
}
export function tree(b, p, x, z, h, idx, base = -0.2) {
  let r = h * (idx === 1 ? 0.096 : 0.39);
  for (let axis of [0, 1]) {
    let f = (k, y) => F(p, x + (axis ? 0 : k), base + y, z + (axis ? k : 0));
    b.quad(
      f(-r, 0),
      f(r, 0),
      f(r, h),
      f(-r, h),
      0xb39889,
      0.33,
      0.997,
      idx / 3 + 0.001,
      0,
      0xffdc9d,
    );
  }
}
export function kansai(env) {
  let seed = 1467;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const os = venue.id === 'osaka',
    scene = new T.Scene(),
    light = sunlight(scene, true, env);
  const mt = paints(os, rand);
  mt.pavement = light.pavement;
  const sky = light.sky.material,
    water = light.sea.material,
    road = mt.pavement;
  const dusk = { value: 0 };
  for (const m of [sky, road, water]) {
    m.uniforms.geoDusk = dusk;
    m.fragmentShader =
      'uniform float geoDusk;\n' +
      m.fragmentShader.replace(
        'gl_FragColor=',
        'result=mix(result,result*vec3(.48,.54,.74)+vec3(.021,.017,.065),geoDusk);gl_FragColor=',
      );
  }
  sky.fragmentShader = sky.fragmentShader
    .replace(
      'gl_FragColor=',
      'result=mix(result,vec3(1.,.89,.58),1.-smoothstep(.022,.026,fd));gl_FragColor=',
    )
    .replace('vec3(.97,.48,.47)', 'vec3(1.,.598,.439)')
    .replace('vec3(.145,.132,.377)', 'vec3(.21,.32,.585)');
  road.fragmentShader = road.fragmentShader.replace(
    'float warm=',
    `
 float refl = pow(abs(2.*uv0.x-1.),1.3)*fres;
 if(mask.b>.88) {
  float pick=.5+.5*sin(uv0.y*5.91+uv0.x*14.);
  result+=mix(vec3(.072,.21,.37),vec3(.57,.076,.165),pick)*refl*(.96+2.*(a-.5))*(.62+geoDusk);
 }else if(mask.b>.2){
   float l=uv0.y*17.+uv0.x*32.;
   float twig=smoothstep(.38,.75,sin(l+.44*sin(l*2.71)+.13*sin(l*4.))) * (mask.b>.5?.47:.13);
   result*=1.-twig;
   result+=vec3(.46,.18,.04)*refl*pow(abs(cos(uv0.y*5.)),4.);
 }
 float warm=`,
  );
  if (os)
    water.fragmentShader = water.fragmentShader
      .replace(
        'float facing=',
        `
 float billboard=1.-smoothstep(0.,25.,abs(pos.z-3457.));
 float facing=`,
      )
      .replace(
        'result=mix(result,mix(vec3(.74',
        `
 result+=billboard*(.7+r)*mix(vec3(.035,.08,.36),vec3(.52,.04,.20),.5+.5*sin(pos.x*.56+3.*w));
 result=mix(result,mix(vec3(.74`,
      );
  const near = corridors();
  landscape(scene, mt, os, rand, near);
  lineworks(scene, mt, os, rand, near);
  const details = landmarks(scene, mt, os, rand, light, tree);
  return {
    scene,
    sky: light.sky,
    mirror: light.mirror,
    views: details.views,
    water(t, s, cam) {
      const bore = os && tunnel(s),
        sunlit = shade(s) & 2 ? 1 : 0.24;
      const u = clamp(t / (os ? 650 : 400), 0, 1);
      dusk.value = (os ? 0.92 : 0.56) * u * u * (3 - 2 * u);
      sky.uniforms.sun.value.set(-1, 0.091 - 0.135 * dusk.value, 0.145).normalize();
      light.key.position.copy(sky.uniforms.sun.value);
      light.tick(t, s, cam, bore, sunlit);
      if (!bore) {
        light.key.intensity *= 1 - 0.66 * dusk.value;
        light.rim.color.setHex(os && neon(s) ? 0xff5495 : 0xffc28c);
        light.rim.intensity = os && neon(s) ? 2.96 : 1.13;
        light.ambient.intensity *= 1 - 0.33 * dusk.value;
        scene.environmentIntensity *= 1 - 0.34 * dusk.value;
        scene.fog.color.setHex(os ? 0xe5a397 : 0xe7b594).lerp(new T.Color(0x66638f), dusk.value);
        scene.fog.density = os ? 0.00091 : 0.00124;
      }
      light.sea.visible = os && !between(s, 63860, 68130);
      details.tick(t, s);
    },
  };
}
