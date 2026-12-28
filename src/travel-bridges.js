import { Batch } from './world.js';
import { bank, local, kit, beam, PI, P, plant, tint } from './travel-kit.js';
import { point, venue } from './race.js';
import { random } from './travel-art.js';
import * as T from 'three';
export function bridges(scene, m, views) {
  const steel = 0xdce9ed,
    grey = 0x51677b,
    green = 0x336d66;
  for (const [a, b, type, span] of venue.data.bridges) {
    const pool = bank(),
      mid = (a + b) * 0.5,
      start = mid - span / 2,
      end = mid + span / 2,
      h = point(mid).y;
    const girder = pool.use(m.plain),
      jp = venue.id === 'seto',
      vic = type === 'gorge',
      yk = !jp && !vic;
    const width = jp ? 9 : vic ? 10.3 : 8.2,
      deck = jp ? 4.7 : 1.55,
      at = (s, x, y) => P(s, x, y),
      line = (s, x, y, t, u, v, d, c, dep = d) => beam(girder, at(s, x, y), at(t, u, v), d, c, dep);
    const cuts = Math.ceil((b - a) / (jp ? 23 : 9));
    for (let i = 0; i < cuts; i++) {
      const s = a + ((b - a) * i) / cuts,
        t = a + ((b - a) * (i + 1)) / cuts;
      girder.quad(
        P(s, -width, -0.3),
        P(s, width, -0.3),
        P(t, width, -0.3),
        P(t, -width, -0.3),
        yk ? 0x8c7965 : 0x627787,
      );
      for (let j of [-1, 1]) {
        const x = width * j;
        line(s, x, -deck, t, x, -deck, 0.8, yk ? 0x214842 : grey);
        line(s, x, -0.65, t, x, -0.65, 0.96, yk ? 0x497868 : steel);
        line(s, x, -deck, t, x, -0.6, 0.31, yk ? green : steel);
        line(s, x, -0.6, t, x, -deck, 0.31, yk ? green : steel);
        if (type === 'double') {
          line(s, x, -9, t, x, -9, 0.82, grey);
          line(s, x, -8.9, t, x, -deck, 0.32, steel);
          line(s, x, -deck, t, x, -8.9, 0.32, steel);
          girder.quad(P(s, -8.9, -8.7), P(s, 8.9, -8.7), P(t, 8.9, -8.7), P(t, -8.9, -8.7), 0x6a7c7e);
        }
      }
      line(s, width, -deck, s, -width, -deck, 0.67, grey);
      if (vic) {
        // Separate rail bed on the east/downstream side of the road deck.
        for (let k = 0; k < 8; k++) {
          let q = s + (k * (t - s)) / 8;
          line(q, 5.75, -0.09, q, 9.3, -0.09, 0.29, 0x684d39, 0.2);
        }
        for (let x of [6.9, 8.02]) line(s, x, 0.035, t, x, 0.035, 0.16, 0xc0bcc0, 0.18);
        for (let j of [-1, 1]) {
          let x = j === -1 ? -6.65 : 9.77;
          line(s, x, 0, s, x, 3.8, 0.29, 0x28554f);
          line(s, x, 3.8, t, x, 3.8, 0.37, 0x376b5d);
          line(s, x, 3.8, t, x, 0, 0.23, 0x44796c);
          line(s, x, 0, t, x, 3.8, 0.23, 0x376955);
        }
      }
      if (yk)
        for (let j of [-1, 1]) {
          const X = j * (point(s).w + 0.49);
          for (let k = 0; k < 5; k++) {
            const q = s + ((t - s) * k) / 5,
              qq = q + (t - s) / 5;
            line(q, X, 0.14, q, X, 1.3, 0.09, green);
            line(q, X, 0.12, qq, X, 1.18, 0.065, 0x295a53);
            line(q, X, 1.18, qq, X, 0.12, 0.065, 0x34645f);
          }
          line(s, X, 1.3, t, X, 1.3, 0.16, 0xcaa569);
          if (!(i % 2)) {
            const u = kit(pool, m, s, X);
            u.pole(0, 0, 0, 0.16, 2.96, 0x1d3436, 0.075);
            u.pole(0, 2.9, 0, 0.29, 0.62, 0xffdc88, 0.34, 6);
            u.pole(0, 3.52, 0, 0.42, 0.3, 0x21312b, 0, 6);
          }
        }
    }
    if (['double', 'suspend', 'stayed', 'tatara'].includes(type)) {
      const stay = type === 'stayed' || type === 'tatara',
        HH = span * (stay ? 0.187 : 0.122) + 12;
      for (const anchor of [start, end]) {
        const e = kit(pool, m, anchor);
        for (const j of [-1, 1]) {
          const x = j * 11.3;
          e.box(x, -95, 0, 6.1, 95, 9.8, 0x839499);
          if (stay) {
            e.line([x, -4, 0], [j * 1.6, HH * 0.7, 0], 4, 0xeaf0ed, 3.3);
            e.line([j * 1.6, HH * 0.7, 0], [0, HH, 0], 3.4, 0xdbe3e3, 2.8);
            for (let k = -1; k <= 1; k += 2)
              for (let v = 1; v <= 22; v++) {
                const f = v / 22,
                  q =
                    anchor +
                    k * f * (k * (mid - anchor) > 0 ? 0.49 * span : Math.min(0.4 * span, start - a));
                beam(
                  girder,
                  e.f(j * (4 - 3 * f), HH * (0.44 + f * 0.536), 0),
                  P(q, j * 8.6, 0.23),
                  0.19,
                  0xf5f2e9,
                );
              }
          } else {
            e.line([x, -1, 0], [j * 9.3, HH, 0], 3.55, steel, 4.75);
            e.box(j * 9.3, HH - 0.5, 0, 3.85, 1.15, 5.1, grey);
          }
          e.pole(stay ? j : j * 9.3, HH + 0.45, 0, 0.35, 0.69, 0xff573b);
        }
        if (!stay)
          for (let q of [0.22, 0.61, 0.963]) {
            e.box(0, HH * q, 0, 19.5, 2.48, 3.7, steel);
            e.box(0, HH * q - 0.34, 0, 20, 0.43, 3.8, grey);
          }
        e.box(0, -8.4, 0, 27, 4.2, 10, 0xaab3b3);
      }
      if (!stay) {
        for (let j of [-1, 1]) {
          for (let [lo, hi, type] of [
            [a, start, -1],
            [start, end, 0],
            [end, b, 1],
          ]) {
            const N = Math.ceil((hi - lo) / 14),
              F = (t) =>
                type === 0
                  ? 0.113 + 0.887 * (t * 2 - 1) ** 2
                  : 0.031 + 0.969 * (type === 1 ? 1 - t : t) ** 1.43;
            for (let k = 0; k < N; k++) {
              const s = lo + ((hi - lo) * k) / N,
                t = lo + ((hi - lo) * (k + 1)) / N;
              line(s, j * 9.3, F(k / N) * HH, t, j * 9.3, F((k + 1) / N) * HH, 0.71, 0xe3edeb);
              line(s, j * 9.3, F(k / N) * HH, s, j * 8.62, 0.25, 0.19, 0xc6d8df);
            }
          }
        }
      }
    } else if (type !== 'box') {
      const archCol = vic ? 0x385c4c : yk ? 0x1d5247 : 0xd9e1d9,
        rise = vic ? 33 : yk ? 5.4 : 43;
      for (let side of [-1, 1]) {
        const x = side * width * 0.91,
          N = 36;
        const H = (k) => -2.25 - rise * ((2 * k) / N - 1) ** 2;
        for (let k = 0; k < N; k++) {
          const s = start + (k / N) * span,
            t = s + span / N;
          line(s, x, H(k), t, x, H(k + 1), vic ? 1.2 : 1.55, archCol);
          line(s, x, H(k) - rise * 0.12, t, x, H(k + 1) - rise * 0.12, 0.72, archCol);
          line(s, x, H(k), t, x, H(k + 1) - rise * 0.12, 0.35, archCol);
          line(s, x, H(k) - rise * 0.12, t, x, H(k + 1), 0.29, archCol);
          if (k % 2 === 0) {
            line(s, x, -0.72, s, x, H(k), 0.82, archCol);
            line(s, x, H(k), s, -x, H(k), 0.65, tint(archCol, 0.78));
          }
        }
      }
    } else for (let s = a + 35; s < b; s += 80) kit(pool, m, s).box(0, -62, 0, 15, 59, 5.3, 0xa6a09a);
    if (yk) {
      const f = kit(pool, m, a + 3);
      for (let j of [-1, 1]) {
        f.pole(j * 8, -7, 0, 2.3, 10, 0xbb906e, 2.1, 8);
        f.pole(j * 8, 3, 0, 2.5, 2.2, 0x364950, 0, 8);
        f.box(j * 8, 0.8, -2, 0.92, 1.14, 0.28, 0xb88749);
      }
    }
    const names = {
      double: '因島大橋',
      stayed: '生口橋',
      tatara: '多多羅大橋',
      arch: '大三島橋',
      suspend:
        mid > 68000
          ? '來島海峽第' + (mid > 71600 ? '三' : mid > 70155 ? '二' : '一') + '大橋'
          : '大島大橋',
      box: '伯方橋',
      lendal: '倫達爾橋',
      skelder: '斯凱爾德蓋特橋',
      gorge: '瀑布大橋',
    };
    const f = local(mid),
      dist = jp ? (type === 'arch' ? 254 : (b - a) * 0.6) : vic ? 149 : 69;
    views.push({
      s: a - 105,
      r: jp ? b - a + 275 : vic ? 520 : 199,
      label: names[type],
      eye: f(dist, vic ? 13 : dist * 0.41, -dist * 0.48),
      target: f(0, vic ? -19 : jp ? 11 : -2, 0),
    });
    pool.emit(scene);
  }
}
export function gorge(scene, m, views) {
  const st = bank(),
    f = local(3312),
    rng = random(987),
    cliff = st.use(m.rock),
    jet = st.use(m.foam),
    ledge = st.use(m.plain);
  // Across the ravine, both walls are built down from the bridge approaches.
  const bankAt = (z, j) => j * (85 + 10 * Math.sin(z * 0.023)) + z * 0.033;
  const rim = (z, j) => {
    const a = bankAt(z, j) + j * (5 + 4 * Math.sin(z * 0.105) + 2 * Math.cos(z * 0.54)),
      h = Math.abs(z) < 60 ? -6 : -1.6 + 1.6 * Math.sin(z * 0.13);
    return [f(z, h, a), f(z, h - 0.95, j * (Math.abs(z) < 60 ? 116 : 174)), f(z, -4, 372 * j)];
  };
  for (let j of [-1, 1])
    for (let i = -49; i < 51; i++) {
      const z = i * 11,
        A = bankAt(z, j),
        B = bankAt(z + 11, j),
        a = rng() * 9,
        b = rng() * 8;
      const top = z > -56 && z < 61 ? -6 : -1 + rng() * 6;
      const [v, w, h] = rim(z, j),
        [V, W, H] = rim(z + 11, j),
        shade = 0.69 + rng() * 0.29;
      cliff.quad(
        f(z, -131, A * 0.46),
        f(z + 11, -131, B * 0.46),
        V,
        v,
        tint(0xdac6bc, shade),
        0.5,
        1.52,
        i * 0.5,
        0,
        tint(0xffebd5, shade),
      );
      cliff.quad(
        f(z, -131, A * 0.42),
        f(z + 11, -131, B * 0.42),
        f(z + 11, -13 - b, B * 0.9),
        f(z, -9 - a, A * 0.92),
        tint(0xffddd2, shade),
        0.46,
        1.6,
      );
      st.use(m.ground).quad(v, V, W, w, tint(0x536d32, shade), 1, 3);
      st.use(m.ground).quad(w, W, H, h, 0x596e37, 1, 4);
      if (Math.abs(z) > 38)
        for (let k = 0; k < 4; k++)
          plant(st, m, f(z + rng() * 10, -4, A + j * (13 + 25 * k)), 8 + rng() * 16, k === 2 ? 2 : 0);
    }
  for (let j = 0; j < 90; j++) {
    const u = -720 + j * 13,
      k = -355 + Math.sin(u * 0.013) * 15;
    if (u >= -510 && u <= 520) {
      ledge.quad(f(k, 1, u - 2), f(k, 1, u + 15), f(-650, 0.5, u + 15), f(-650, 0.5, u - 2), 0x73adab);
      if (!(j % 4)) plant(st, m, f(-384, 0, u), 18 + rng() * 17);
    }
    const end = -355 + Math.sin((u + 13) * 0.013) * 15;
    jet.quad(
      f(k + 24, -131, u),
      f(end + 24, -131, u + 13),
      f(end, 2, u + 13),
      f(k, 2, u),
      0xe1ffff,
      0.55,
      2.3,
    );
    if (Math.abs(u) < 223 && j % 3 === 0)
      jet.quad(
        f(k + 33, -129, u),
        f(k + 25, -129, u + 8),
        f(end, 2, u + 11),
        f(k, 2, u),
        0xffffff,
        0.37,
        1.62,
      );
  }
  const vapor = new T.SpriteMaterial({
    map: m.mist,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    toneMapped: false,
  });
  const sprites = [];
  for (let i = 0; i < 80; i++) {
    const ob = new T.Sprite(vapor),
      drift = rng(),
      sz = 63 + rng() * 151;
    ob.position.set(...f(-298 + rng() * 178, -39 + rng() * 161, (rng() - 0.5) * 675));
    ob.scale.set(sz, sz * 1.28, 1);
    ob.userData.moving = true;
    scene.add(ob);
    sprites.push([ob, ob.position.y, drift]);
  }
  const colors = [0xf65e48, 0xffb256, 0xffef89, 0x55eeaa, 0x5dcafd, 0x7d80ff, 0xd7a4ff];
  const rainbow = new Batch();
  for (let i = 0; i < 72; i++)
    for (let j = 0; j < 7; j++) {
      const vertex = (k, c) => {
        const a = (k * PI) / 72;
        return f((123 - c * 2.7) * Math.cos(a) - 79, -15 + (123 - c * 2.7) * Math.sin(a), 189);
      };
      rainbow.quad(vertex(i, j), vertex(i + 1, j), vertex(i + 1, j + 1), vertex(i, j + 1), colors[j]);
    }
  const arc = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.43,
    vertexColors: true,
    depthWrite: false,
    toneMapped: false,
  });
  rainbow.draw(scene, arc);
  st.emit(scene);
  views.push({ s: 2970, r: 1160, label: '雷霆之煙', eye: f(-83, 33, -29), target: f(-309, -24, 42) });
  return (t) => {
    for (const [ob, base, k] of sprites) ob.position.y = base + Math.sin(t * 0.345 + k * 6.28) * 12;
    m.foam.map.offset.y = t * 0.27;
    arc.opacity = 0.41 + 0.042 * Math.sin(t * 0.7);
  };
}
