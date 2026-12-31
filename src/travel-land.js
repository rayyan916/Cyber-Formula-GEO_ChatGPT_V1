import { bank, tint, checkNear, between, beam, P, bridge } from './travel-kit.js';
import { venue, point, clamp, L } from './race.js';
import { random } from './travel-art.js';
import { Batch } from './world.js';

export function landscape(scene, m, near) {
  const jp = venue.id === 'seto',
    yk = venue.id === 'york',
    vf = venue.id === 'falls';
  const [x0, z0, n, k, d, heights] = venue.data.terrain;
  const [cx, cy, cz] = P(3312),
    rng = random(420),
    river = [];
  if (yk)
    for (let arr of venue.data.river) {
      for (let i = 2; i < arr.length; i += 2) {
        let x = arr[i - 2],
          z = arr[i - 1],
          dx = arr[i] - x,
          dz = arr[i + 1] - z;
        const cuts = Math.ceil(Math.hypot(dx, dz) / 10);
        for (let j = 0; j < cuts; j++) river.push([x + (dx * j) / cuts, z + (dz * j) / cuts]);
      }
    }
  const onRiver = (x, z) => river.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 32 ** 2);
  const vertex = (i, j) => {
    let x = x0 + i * d,
      z = z0 + j * d,
      y = heights[j * n + i];
    if (yk) y = onRiver(x, z) ? 2 : Math.min(10, y - 0.26);
    if (jp) {
      y = y <= 2 ? -3 : y - 1;
      if (y > 0)
        for (let [p, half] of crossings) {
          let dx = x - p.x,
            dz = z - p.z;
          if (
            Math.abs(dx * p.fx + dz * p.fz) < half &&
            Math.abs(dx * p.fz - dz * p.fx) < (half < 190 ? 232 : 146)
          ) {
            y = -19;
            break;
          }
        }
    }
    if (vf && (x - cx) ** 2 + (z - cz) ** 2 < 495 ** 2) y = 745;
    return [x, y, z];
  };
  // Grade the banks to expose the water between each bridge's abutments.
  const crossings = jp
    ? venue.data.bridges.map(([a, b, kind, span]) => {
        const p = point((a + b) * 0.5);
        return [p, kind === 'arch' ? span * 0.51 : (b - a) * 0.41];
      })
    : [];
  const step = jp ? 17 : 24;
  for (let a = 0; a < n - 1; a += step)
    for (let b = 0; b < k - 1; b += step) {
      const mesh = new Batch();
      for (let i = a; i < Math.min(n - 1, a + step); i++)
        for (let j = b; j < Math.min(k - 1, b + step); j++) {
          const A = vertex(i, j),
            B = vertex(i + 1, j),
            C = vertex(i + 1, j + 1),
            D = vertex(i, j + 1);
          const max = Math.max(A[1], B[1], C[1], D[1]);
          if (jp && max < 0) continue;
          const slope = (B[1] + C[1] - D[1] - A[1]) / (d * 2),
            shade = clamp(0.85 + 0.56 * slope + 0.12 * rng(), 0.54, 1.35);
          const color = jp
            ? max < 14
              ? 0x95ab67
              : max < 100
                ? 0x658842
                : max < 215
                  ? 0x467c4b
                  : 0x32684e
            : yk
              ? 0x8e744b
              : 0xa8a65a;
          mesh.quad(A, B, C, D, tint(color, shade));
        }
      mesh.draw(scene, m.ground);
    }
  // Walls and roofs follow the local footprint polygons. Remove any which would overlap widened race lanes.
  const grid = new Map();
  for (let [s, y, h, ...coords] of venue.data.lots) {
    if (
      yk &&
      (between(s, 0, 94) || between(s, 694, 850) || between(s, 1582, 1700) || between(s, 1120, 1255))
    )
      continue;
    if (jp && (between(s, 35284, 35616) || between(s, 22900, 23086))) continue;
    const count = coords.length / 2 - 1;
    if (count < 3) continue;
    let x = 0,
      z = 0,
      skip = false;
    for (let i = 0; i < 2 * count; i += 2) {
      x += coords[i];
      z += coords[i + 1];
      if (
        near(coords[i], coords[i + 1], y, yk ? 2.45 : 3.3) ||
        near((coords[i] + coords[i + 2]) / 2, (coords[i + 1] + coords[i + 3]) / 2, y, 2.1)
      ) {
        skip = true;
        break;
      }
    }
    if (skip) continue;
    x /= count;
    z /= count;
    if (near(x, z, y, 5) || (yk && onRiver(x, z))) continue;
    let key = Math.floor(s / (yk ? 420 : jp ? 1450 : 840));
    if (!grid.has(key)) grid.set(key, bank());
    const st = grid.get(key),
      roof = st.use(m.plain),
      b = st.use(m.faces[jp ? 3 : vf ? 4 : rng() < 0.13 ? 1 : 0]);
    const top = y + Math.min(yk ? 18 : 32, h),
      peak = [x, top + (h < 15 ? 1.6 : 0), z];
    let roofCol = jp ? 0x6a7281 : vf ? 0xc0794c : 0x62403b;
    for (let i = 0; i < count * 2; i += 2) {
      const X = coords[i],
        Z = coords[i + 1],
        u = coords[i + 2],
        v = coords[i + 3],
        len = Math.hypot(X - u, Z - v);
      if (len < 0.1) continue;
      const c = tint(yk ? 0xffead9 : 0xffffff, 0.82 + (0.16 * (Z - v)) / len);
      b.wall(X, Z, u, v, y - 5, top, c, len / 11, (top - y + 5) / 10);
      roof.quad([X, top, Z], [u, top, v], peak, peak, tint(roofCol, 0.84 + (0.19 * (Z - v)) / len));
    }
  }
  for (const v of grid.values()) v.emit(scene);
  if (yk) {
    const stone = new Batch(),
      trim = new Batch();
    for (let section of venue.data.wall) {
      for (let i = 2; i < section.length; i += 2) {
        let x = section[i - 2],
          z = section[i - 1],
          u = section[i],
          v = section[i + 1];
        let len = Math.hypot(u - x, v - z);
        if (len < 1 || near(x, z, 17, 3) || near(u, v, 17, 3) || near((x + u) / 2, (z + v) / 2, 17, 2.7))
          continue;
        let h = z < 0 ? 20.7 : 23.1;
        stone.wall(x, z, u, v, 6, h, 0xffe6c6, len / 12, 1.6);
        beam(trim, [x, h, z], [u, h, v], 1.3, 0xecc99c, 0.39);
        let N = Math.ceil(len / 2.39);
        for (let i = 0; i < N; i++) {
          let f = (t) => [x + ((u - x) * t) / N, h + 0.58, z + ((v - z) * t) / N];
          beam(trim, f(i), f(i + 0.55), 1.1, 0xe8c59d, 1.2);
        }
      }
    }
    stone.draw(scene, m.faces[2]);
    trim.draw(scene, m.plain);
  }
}
