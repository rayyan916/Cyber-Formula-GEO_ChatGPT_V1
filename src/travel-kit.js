import * as T from 'three';
import { Batch } from './world.js';
import { point, venue, L, clamp, wrap } from './race.js';
export const PI = Math.PI,
  between = (s, a, b) => s >= a && s < b;
export function bank() {
  const batches = new Map();
  return {
    use(mat) {
      if (!batches.has(mat)) batches.set(mat, new Batch());
      return batches.get(mat);
    },
    emit(group) {
      for (const [mt, b] of batches) b.draw(group, mt);
      batches.clear();
    },
  };
}
const tintCache = new Map();
export function tint(rgb, f) {
  const key = rgb * 128 + Math.round(f * 50);
  if (tintCache.has(key)) return tintCache.get(key);
  const n = (k) => Math.min(255, Math.round(((rgb >> k) & 255) * f));
  const color = n(16) * 65536 + n(8) * 256 + n(0);
  tintCache.set(key, color);
  return color;
}
export function local(s, x = 0, y = 0, z = 0) {
  const p = point(s, x);
  return (u = 0, h = 0, v = 0) => [
    p.x + v * p.fx - u * p.fz + z * p.fx,
    p.y + h + y,
    p.z + v * p.fz + u * p.fx + z * p.fz,
  ];
}
export function P(s, x = 0, y = 0) {
  const p = point(s, x);
  return [p.x, p.y + y, p.z];
}
export function beam(b, p, q, width, col, depth = width) {
  const dx = q[0] - p[0],
    dy = q[1] - p[1],
    dz = q[2] - p[2],
    r = Math.hypot(dx, dz),
    l = Math.hypot(r, dy) || 1;
  const ax = r ? -dz / r : 1,
    az = r ? dx / r : 0;
  const bx = (dy * az) / l,
    by = r / l,
    bz = (-ax * dy) / l;
  const f = (v, i, j) => [
    v[0] + (i * ax * width) / 2 + (j * bx * depth) / 2,
    v[1] + (j * by * depth) / 2,
    v[2] + (i * az * width) / 2 + (j * bz * depth) / 2,
  ];
  const a = f(p, 1, 1),
    c = f(p, -1, 1),
    e = f(p, -1, -1),
    g = f(p, 1, -1),
    A = f(q, 1, 1),
    C = f(q, -1, 1),
    E = f(q, -1, -1),
    G = f(q, 1, -1);
  b.quad(a, c, C, A, col);
  b.quad(c, e, E, C, tint(col, 0.74));
  b.quad(e, g, G, E, tint(col, 0.51));
  b.quad(g, a, A, G, tint(col, 0.88));
  if (!r) {
    b.quad(A, C, E, G, col);
  }
}
export function kit(store, m, s, offset = 0, y = 0) {
  const f = local(s, offset, y),
    plain = store.use(m.plain);
  function box(x, base, z, w, h, d, col, face = null, u = 1, v = 1) {
    const A = f(x - w / 2, base, z - d / 2),
      B = f(x + w / 2, base, z - d / 2),
      C = f(x + w / 2, base, z + d / 2),
      D = f(x - w / 2, base, z + d / 2);
    const raise = (p) => [p[0], p[1] + h, p[2]],
      a = raise(A),
      b = raise(B),
      c = raise(C),
      d0 = raise(D);
    const walls = face ? store.use(face) : plain;
    walls.quad(A, B, b, a, tint(col, 0.9), u, v);
    walls.quad(B, C, c, b, tint(col, 0.76), (u * d) / w, v);
    walls.quad(C, D, d0, c, tint(col, 0.69), u, v);
    walls.quad(D, A, a, d0, col, (u * d) / w, v);
    plain.quad(a, b, c, d0, tint(col, 1.08));
    if (base > 1) plain.quad(D, C, B, A, tint(col, 0.46));
  }
  function pole(x, y, z, r, h, col, top = r, N = 10) {
    const V = (i, R, b) => f(x + R * Math.cos((2 * PI * i) / N), b, z + R * Math.sin((2 * PI * i) / N));
    for (let i = 0; i < N; i++) {
      const a = V(i, top, y + h),
        b = V(i + 1, top, y + h);
      plain.quad(
        V(i, r, y),
        V(i + 1, r, y),
        b,
        a,
        tint(col, 0.84 - 0.22 * Math.cos((i * PI * 2) / N + 0.45)),
      );
      if (top) plain.quad(a, b, f(x, y + h, z), a, col);
    }
  }
  function beamAt(a, b, r, color, d) {
    beam(plain, f(...a), f(...b), r, color, d);
  }
  function sign(x, b, z, w, h, top, lower, bg, k = 'road', turn = 0) {
    const mt = m.sign(top, lower, bg, k),
      dx = w * Math.cos(turn) * 0.5,
      dz = w * Math.sin(turn) * 0.5;
    store
      .use(mt)
      .quad(
        f(x - dx, b, z - dz),
        f(x + dx, b, z + dz),
        f(x + dx, b + h, z + dz),
        f(x - dx, b + h, z - dz),
        0xffffff,
      );
  }
  function arch(x, b, z, r, h, thick, col, span = 1) {
    let a;
    for (let i = 0; i <= 14; i++) {
      const t = (i * PI) / 14,
        c = [x + r * Math.cos(t), b + h * Math.sin(t), z];
      if (i) beamAt(a, c, span, col, thick);
      a = c;
    }
  }
  function roof(x, b, z, w, h, d, col) {
    const a = f(x - w / 2, b, z - d / 2),
      b0 = f(x + w / 2, b, z - d / 2),
      c = f(x + w / 2, b, z + d / 2),
      e = f(x - w / 2, b, z + d / 2);
    const u = f(x - w * 0.29, b + h, z),
      v = f(x + w * 0.29, b + h, z);
    plain.quad(a, b0, v, u, col);
    plain.quad(e, c, v, u, tint(col, 0.67));
    plain.quad(a, e, u, a, tint(col, 0.8));
    plain.quad(c, b0, v, c, tint(col, 1.12));
    plain.quad(a, b0, c, e, tint(col, 0.4));
  }
  return { box, pole, line: beamAt, sign, roof, arch, f, b: plain };
}
export function plant(store, m, p, h, k = 0, light = 0xffffff) {
  const [x, y, z] = p,
    w = h * (k === 2 ? 0.71 : k === 3 ? 0.48 : 0.392);
  const b = store.use(m.trees[k]);
  for (const [a, d] of [
    [w * 0.93, w * 0.36],
    [-w * 0.36, w * 0.93],
  ])
    b.quad([x - a, y, z - d], [x + a, y, z + d], [x + a, y + h, z + d], [x - a, y + h, z - d], light);
}
export function bridge(s) {
  return venue.data.bridges.find((a) => between(s, a[0], a[1]));
}
export function tube(s) {
  return venue.data.tunnels.some((a) => between(s, a[0], a[1]));
}
export function town(s) {
  if (venue.id === 'york') return true;
  if (venue.id === 'falls') return s < 1260 || s > 10600;
  return (
    s < 900 ||
    between(s, 16600, 18400) ||
    between(s, 21850, 25220) ||
    between(s, 31900, 36450) ||
    s > 75880
  );
}
export function coast(s) {
  return (
    venue.id === 'seto' &&
    (between(s, 1150, 7700) ||
      between(s, 28800, 35210) ||
      between(s, 36030, 36800) ||
      between(s, 48220, 48960) ||
      between(s, 62120, 62800))
  );
}
export function checkNear() {
  const map = new Map(),
    key = (x, z) => Math.floor(x / 32) * 10000 + Math.floor(z / 32);
  for (let s = 0; s < L; s += 4) {
    const p = point(s),
      k = key(p.x, p.z);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(p);
  }
  return (x, z, y, pad = 3) => {
    const k = key(x, z);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const list = map.get(k + 10000 * i + j);
        if (!list) continue;
        for (const v of list)
          if (Math.abs(y - v.y) < 28 && (x - v.x) ** 2 + (z - v.z) ** 2 < (v.w + pad) ** 2) return true;
      }
    return false;
  };
}
