import * as T from 'three';
import { Batch, canvasTex } from './world.js';
import { venue, point, L, clamp, mix, wrap } from './race.js';
import { strip } from './japan.js';

export const frame = (p, u, y = 0, z = 0) => [
  p.x - p.fz * u + p.fx * z,
  p.y + y,
  p.z + p.fx * u + p.fz * z,
];
const withOffset = (p, u, h, z = 0) => {
  const [x, y, a] = frame(p, u, h, z);
  return { ...p, x, y, z: a };
};
const place = (lon, lat, y, fx = 1, fz = 0) => {
  const { origin: o, scale: k } = venue.data;
  return { x: (lon - o[0]) * k[0], y, z: (lat - o[1]) * k[1], fx, fz };
};
const fix = (p, dir) => ({ ...p, fx: dir * p.fz, fz: -dir * p.fx });
export function box(b, p, x, y, z, w, h, d, col, side = col, top = col) {
  const v = (i, j, k) => frame(p, x + i * w * 0.5, y + h * j, z + k * d * 0.5);
  for (const i of [-1, 1]) {
    b.quad(v(-1, 0, i), v(1, 0, i), v(1, 1, i), v(-1, 1, i), col);
    b.quad(v(i, 0, -1), v(i, 0, 1), v(i, 1, 1), v(i, 1, -1), side);
  }
  b.quad(v(-1, 1, -1), v(1, 1, -1), v(1, 1, 1), v(-1, 1, 1), top);
  b.quad(v(-1, 0, -1), v(1, 0, -1), v(1, 0, 1), v(-1, 0, 1), side);
}
function tex(scene, p, x, y, z, w, h, map) {
  const b = new Batch(),
    pt = (a, t) => frame(p, x + (a * w) / 2, y + t * h, z);
  b.quad(pt(-1, 0), pt(1, 0), pt(1, 1), pt(-1, 1), 0xffffff);
  return b.draw(
    scene,
    new T.MeshBasicMaterial({ map, side: T.DoubleSide, toneMapped: false, alphaTest: 0.16 }),
  );
}
function nameplate(cn, en, col = '#133046', green = false) {
  return canvasTex(768, 208, (c, w, h) => {
    c.fillStyle = col;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#f7f4ed';
    c.lineWidth = 6;
    c.beginPath();
    if (c.roundRect) c.roundRect(7, 7, w - 14, h - 14, 18);
    else c.rect(7, 7, w - 14, h - 14);
    c.stroke();
    c.fillStyle = '#f9fcff';
    c.textAlign = 'center';
    c.font = 'bold 85px Han,sans-serif';
    c.fillText(cn, green ? 334 : 384, 102, green ? 563 : 696);
    c.font = 'bold 56px Barlow,sans-serif';
    c.fillText(en, green ? 334 : 384, 174, green ? 558 : 690);
    if (green) {
      c.beginPath();
      c.moveTo(680, 37);
      c.lineTo(628, 107);
      c.lineTo(664, 107);
      c.lineTo(664, 173);
      c.lineTo(696, 173);
      c.lineTo(696, 107);
      c.lineTo(732, 107);
      c.fill();
    }
  });
}
export const signs = {
  west: [
    [167, '蘭桂坊', 'Lan Kwai Fong'],
    [716, '大館', 'Tai Kwun'],
    [1480, '半山區', 'Mid-Levels'],
    [2540, '香港大學', 'The University of Hong Kong'],
    [3494, '堅尼地城', 'Kennedy Town'],
    [4328, '薄扶林', 'Pok Fu Lam'],
    [5654, '山道天橋', 'Hill Road Flyover'],
    [6262, '中環', 'Central'],
    [6604, '干諾道西', 'Connaught Road West'],
    [7135, '中山紀念公園', 'Sun Yat Sen Memorial Park'],
    [7910, '上環　中環', 'Sheung Wan  ·  Central'],
    [8990, '皇后像廣場', 'Statue Square'],
  ],
  sea: [
    [87, '荃灣路', 'Tsuen Wan Road'],
    [1141, '青衣　機場', 'Tsing Yi  ·  Airport'],
    [2478, '青荃橋', 'Tsing Tsuen Bridge'],
    [3995, '青衣西北', 'North West Tsing Yi'],
    [5810, '大嶼山　機場', 'Lantau  ·  Airport'],
    [6732, '青馬大橋', 'Tsing Ma Bridge'],
    [7860, '馬灣　大嶼山', 'Ma Wan  ·  Lantau'],
    [9262, '汲水門大橋', 'Kap Shui Mun Bridge'],
    [10500, '北大嶼山公路', 'North Lantau Highway'],
    [13012, '欣澳　機場', 'Sunny Bay  ·  Airport'],
    [16714, '東涌　機場', 'Tung Chung  ·  Airport'],
    [20052, '赤鱲角', 'Chek Lap Kok'],
    [23380, '機場', 'Airport'],
    [25356, '一號客運大樓', 'Terminal 1'],
    [26680, '屯門　市區', 'Tuen Mun  ·  Kowloon'],
    [29282, '屯門', 'Tuen Mun'],
    [30476, '屯門赤鱲角隧道', 'Tuen Mun – Chek Lap Kok Tunnel'],
    [36537, '龍富路', 'Lung Fu Road'],
    [38672, '屯門市中心', 'Tuen Mun Town Centre'],
    [39555, '皇珠路', 'Wong Chu Road'],
    [41018, '青山灣', 'Castle Peak Bay'],
    [43732, '大欖', 'Tai Lam'],
    [47660, '青龍頭', 'Tsing Lung Tau'],
    [50853, '深井', 'Sham Tseng'],
    [52700, '汀九', 'Ting Kau'],
    [55338, '荃灣', 'Tsuen Wan'],
    [57028, '南豐紗廠', 'The Mills'],
  ],
};
export function gantries(scene, mt) {
  const b = new Batch();
  for (const [s, cn, en] of [
    [0, venue.name, 'FORMULA GEO     /     HONG KONG'],
    ...signs[venue.id],
  ]) {
    const p = point(s),
      w = p.w + 0.45,
      top = s ? 6.24 : 5.88;
    const light = s ? 0xadb3b5 : 0xff5626;
    for (let j of [-w, w])
      box(b, p, j, -0.35, 0, s ? 0.23 : 0.49, top + 2.72, 0.53, light, 0x56566b);
    for (let t of [0, 1])
      box(b, p, 0, top + t * 1.92, 0, w * 2 + 0.5, 0.195, 0.34, 0x9295a2, 0x625d65);
    for (let j = -w; j < w; j += 1.31)
      strip(b, frame(p, j, top), frame(p, j + 1.31, top + 1.95), 0.088, 0x9e9593);
    const plate = s ? Math.min(9.7, w * 1.46) : 2 * w + 0.33;
    tex(
      scene,
      p,
      0,
      top - 0.26,
      -0.36,
      plate,
      2.71,
      nameplate(cn, en, s ? '#006746' : '#0b213f', !!s),
    );
    if (!s) {
      box(b, p, 0, top - 0.65, 0, plate, 0.28, 0.5, 0xff622e);
      for (let j = -2; j <= 2; j++) box(b, p, 0.8 * j, top - 1, 0, 0.44, 0.37, 0.37, 0x22efc8);
      for (let i = -10; i < 10; i++)
        for (let r = 0; r < 3; r++) {
          const v = (j, z) => frame(p, j * (w - 0.45) * 0.1, 0.035, z * 0.52);
          b.quad(
            v(i, r),
            v(i + 1, r),
            v(i + 1, r + 1),
            v(i, r + 1),
            (i + r) & 1 ? 0x222633 : 0xfffcf0,
          );
        }
    }
  }
  b.draw(scene, mt.post);
}
function crossings(scene, mt) {
  const b = new Batch(),
    c = new Batch(),
    steel = 0xc6a69c,
    shade = 0x534853,
    lit = 0xffd391;
  const piers = (s, top, w, h, d, arms) => {
    const p = point(s),
      width = w;
    const y = top - p.y;
    for (let j of [-1, 1]) {
      box(b, p, j * w, -p.y - 1, 0, h, top + 1, d, steel, shade, 0xffc496);
      box(b, p, j * w, -p.y - 4, 0, h + 10, 11, d + 14, 0x5b4c51, 0x4f414c);
      box(b, p, j * w, y + 0.15, 0, 0.91, 1.33, 0.91, 0xff4323);
      for (let t = -1; t < y; t += 6)
        strip(
          c,
          frame(p, j * w - h * 0.48, t, -d * 0.502),
          frame(p, j * w + h * 0.48, t, -d * 0.502),
          0.076,
          0x6e5b5b,
        );
      box(b, p, j * (w - h * 0.41), 0, -d * 0.53, 0.39, y, 0.43, lit);
    }
    for (let a of arms) box(b, p, 0, y * a - 1, 0, width * 2, 4.18, d - 0.51, steel, shade);
    box(b, p, 0, -11.1, 0, width * 2, 4, d, steel, shade);
  };
  // The railway and sheltered lower road sit beneath the racing surface.
  for (let s = 6816; s < 10203; s += 12) {
    const v = frame.bind(null, point(s)),
      u = frame.bind(null, point(s + 12));
    for (let k of [1, -1]) {
      b.quad(v(k * 17.5, -0.12), v(k * 8, -0.12), u(k * 8, -0.12), u(k * 17.5, -0.12), 0x4e4555);
      b.quad(
        v(k * 17.5, -0.12),
        v(k * 17.5, -1.26),
        u(k * 17.5, -1.26),
        u(k * 17.5, -0.12),
        0x9e7f71,
      );
      b.quad(v(k * 16, -7), v(0, -7), u(0, -7), u(k * 16, -7), shade);
      b.quad(v(k * 16, -7), v(k * 16, -8), u(k * 16, -8), u(k * 16, -7), steel);
      for (let i of [0, 1])
        strip(c, v(k * 16, i ? -7 : -1), u(k * 16, i ? -1 : -7), 0.48, 0x967777);
      strip(c, v(k * 16, 0), v(k * 16, -7), 0.57, 0xbc8a78);
      strip(c, v(k * 17.4, 0.91), u(k * 17.4, 0.91), 0.25, 0xffd7b6);
    }
    if (s % 72 === 0 && (s < 6990 || (s > 8760 && s < 9550) || s > 10090))
      box(b, point(s), 0, -78, 0, 8, 71, 5, steel, shade);
  }
  const A = 7111,
    B = A + 1377;
  for (let m of [A, B]) piers(m, 206, 20.1, 7.6, 11, [0.32, 0.67, 0.975]);
  function cable(s, side) {
    const p = point(s),
      t = (s - A) / (B - A);
    const y =
      s < A
        ? mix(80, 206, Math.pow(clamp((s - 6820) / (A - 6820), 0, 1), 1.5))
        : s > B
          ? mix(206, 70, Math.pow(clamp((s - B) / (9070 - B), 0, 1), 0.84))
          : 87 + 119 * (2 * t - 1) ** 2;
    return frame(p, side * 16.6, y - p.y);
  }
  for (let side of [-1, 1])
    for (let s = 6820; s < 9070; s += 9) {
      const a = cable(s, side),
        z = cable(s + 9, side);
      strip(c, a, z, 1.39, 0x594855);
      strip(c, [a[0], a[1] + 0.55, a[2]], [z[0], z[1] + 0.55, z[2]], 0.38, lit);
      if ((s - 6820) % 18 === 0) {
        strip(c, a, frame(point(s), 16.6 * side, 0.05), 0.252, shade);
        if ((s - 6820) % 54 === 0) b.block(a, 1.55, 1.04, 1.03, 0xffe1b6);
      }
    }
  // Kap Shui Mun has a fan of individual stays anchored to the two towers.
  for (let m of [9614, 10044]) {
    piers(m, 150, 18.86, 4.9, 7.2, [0.33, 0.97]);
    for (let side of [-1, 1])
      for (let dir of [-1, 1])
        for (let j = 0; j < 18; j++) {
          const a = point(m),
            q = point(m + dir * (25 + j * 10.86));
          strip(
            c,
            frame(a, 17.86 * side, 106 + j * 2.34 - a.y, dir * 3),
            frame(q, 16.76 * side, 0.12),
            0.31,
            0xffc9a2,
          );
        }
  }
  // Ting Kau Bridge, seen on approach from Sham Tseng.
  const centre = place(114.07978, 22.36395, 62, 0.439, 0.898);
  for (const u of [-8, 8]) box(b, centre, u, -3, 0, 16, 3, 1580, 0x594750, 0x8d6769);
  for (let m of [-448, 0, 475]) {
    const h = m === 0 ? 132 : 110;
    box(b, centre, 0, -67, m, 6, h + 67, 9, 0x6d4b52, 0x543943);
    box(b, centre, 0, h, m, 1.2, 2, 1.2, 0xff8860);
    for (let k of [-1, 1]) {
      strip(c, frame(centre, 0, h - 6, m), frame(centre, 18 * k, -1, m), 1.4, 0xa07154);
      for (let dir of [-1, 1])
        for (let i = 1; i <= 18; i++)
          strip(
            c,
            frame(centre, 1.4 * k, h - 59 + 3.12 * i, m),
            frame(centre, 14 * k, 0, m + dir * 12.2 * i),
            0.56,
            0x634759,
          );
    }
  }
  b.draw(scene, mt.post);
  c.draw(scene, mt.post);
}
// Masonry arcades use actual openings above the colonnade and recessed windows.
function heritage(scene, mt, p, style, count = 11) {
  const b = new Batch(),
    stone = style === 'court',
    uni = style === 'hku',
    step = stone ? 4.2 : uni ? 5.75 : 4.02;
  const w = step * count,
    cream = 0xffecd1,
    base = stone ? 0xdbcaba : 0xa24432,
    edge = stone ? 0xa79083 : 0x6f2f26;
  const h = uni ? 18 : 15,
    top = uni ? 8 : 6;
  box(b, p, 0, -12, 7, w, 12.2, 24, 0x83716b, 0x604d48);
  box(b, p, 0, 0, 7.2, w, h, 14.5, base, edge);
  box(b, p, 0, h, 7.2, w + 0.83, 0.66, 15.6, cream, edge);
  for (let t = 0; t < 2; t++) {
    const y = (t * h) / 2,
      scale = h / 2;
    for (let j = 0; j <= count; j++) {
      const x = (j - count * 0.5) * step;
      box(b, p, x, y, -3.4, 0.72, scale, 0.82, cream, 0x94837a);
      box(b, p, x, y + scale - 2.42, -3.4, 1.18, 0.3, 1.03, cream, 0xb5a499);
      if (j === count) break;
      const u = x + step * 0.5;
      box(b, p, u, y + 1.4, -0.25, 2.42, scale - 2.7, 0.48, 0x273744, 0x3e3032);
      for (let k of [-1, 0, 1])
        box(b, p, u + k * 1.17, y + 1.36, -0.55, 0.112, scale - 2.7, 0.18, cream);
      for (let k of [1.42, 3.68, scale - 1.37]) box(b, p, u, y + k, -0.6, 2.6, 0.13, 0.18, cream);
      for (let i = 0; i < 12; i++) {
        const arch = (j, r) =>
          frame(
            p,
            u + Math.cos((j * Math.PI) / 12) * r,
            y + scale - 2.33 + Math.sin((j * Math.PI) / 12) * r * 0.8,
            -3.8,
          );
        const hi = (i) => frame(p, u + (Math.cos((i * Math.PI) / 12) * step) / 2, y + scale, -3.8);
        b.quad(
          arch(i, step * 0.42),
          arch(i + 1, step * 0.42),
          hi(i + 1),
          hi(i),
          i % 2 ? base : stone ? 0xd7c4ab : 0xa95038,
        );
        strip(b, arch(i, step * 0.42), arch(i + 1, step * 0.42), 0.22, cream);
      }
      if (t)
        for (let k = 0; k < 10; k++)
          box(b, p, x + (k * step) / 10, y, -3.69, 0.13, 1.17, 0.18, 0xeddbbf);
    }
    for (let y1 of [y, y + scale]) box(b, p, 0, y1 - 0.21, 5, w + 1, 0.49, 18.65, cream, edge);
    box(b, p, 0, y + 1.12, -3.65, w, 0.21, 0.23, cream);
  }
  for (let k of [-1, 1]) {
    b.quad(
      frame(p, -w * 0.54, h + 0.6, k * 9 + 5),
      frame(p, w * 0.54, h + 0.6, k * 9 + 5),
      frame(p, w * 0.51, h + 4, 5),
      frame(p, -w * 0.51, h + 4, 5),
      stone ? 0x586365 : 0x622e27,
    );
  }
  if (stone || uni) {
    box(b, p, 0, h, -0.08, 12.5, top, 10, stone ? 0xd4c3a9 : 0xb25039, edge);
    for (let i = 0; i < 26; i++)
      for (let j = 0; j < 6; j++) {
        const d = (i, j) => {
          const a = (i * 2 * Math.PI) / 26,
            k = (j * Math.PI) / 12;
          return frame(
            p,
            6 * Math.cos(a) * Math.cos(k),
            h + top + 6 * Math.sin(k),
            Math.sin(a) * 6,
          );
        };
        b.quad(d(i, j), d(i + 1, j), d(i + 1, j + 1), d(i, j + 1), i % 3 ? 0x586967 : 0x425855);
      }
    box(b, p, 0, h + top + 5.2, 0, 1.4, 3, 1.35, 0xe9dbb7);
    if (stone) {
      for (let k of [0, 1]) {
        box(b, p, 0, h + k * top, -0.28, 13.2, 0.39, 10.56, cream, 0x928575);
        box(
          b,
          p,
          0,
          h + top + k * 0.35,
          -0.28,
          13.36 - k * 0.8,
          0.27,
          10.86 - k * 0.5,
          cream,
          0x867568,
        );
      }
      for (let j = -3; j <= 3; j++) {
        box(b, p, j * 1.72, h + 0.93, -5.12, 1.08, 3.54, 0.29, 0x445456);
        box(b, p, j * 1.72, h + 0.57, -5.28, 1.22, 0.28, 0.35, cream);
      }
      for (let j = -4; j <= 4; j++) box(b, p, j * 1.5, h + 0.2, -5.47, 0.25, top, 0.37, cream);
      box(b, p, 0, h + top + 6.46, 0.2, 0.7, 2, 0.76, 0x574e3c);
      box(b, p, 0, h + top + 7.85, 0.2, 3.26, 0.28, 0.34, 0x574e3c);
      for (let t of [-1, 1])
        strip(
          b,
          frame(p, t * 1.52, h + top + 7.85, 0),
          frame(p, t * 1.52, h + top + 7.16, 0),
          0.08,
          0x493422,
        );
    }
    if (uni)
      tex(
        scene,
        p,
        0,
        h + 0.98,
        -5.15,
        5,
        5,
        canvasTex(256, 256, (c) => {
          c.fillStyle = '#f7edd8';
          c.beginPath();
          c.arc(128, 128, 120, 0, Math.PI * 2);
          c.fill();
          c.translate(128, 128);
          c.fillStyle = '#221b19';
          for (let i = 0; i < 12; i++) {
            c.rotate(Math.PI / 6);
            c.fillRect(-4, -110, 8, 25);
          }
          c.fillRect(-4, -103, 8, 103);
          c.rotate(Math.PI / 3);
          c.fillRect(-5, -70, 10, 74);
        }),
      );
  }
  tex(
    scene,
    p,
    0,
    4.32,
    -4.4,
    uni ? 16 : 12,
    2.67,
    nameplate(
      ...(stone
        ? ['香港終審法院', 'COURT OF FINAL APPEAL', '#554337']
        : uni
          ? ['香港大學', 'THE UNIVERSITY OF HONG KONG', '#164f43']
          : ['大館', 'TAI KWUN', '#892d23']),
    ),
  );
  b.draw(scene, mt.post);
}
function central(scene, mt) {
  const b = new Batch();
  const court = place(114.160327, 22.280883, 5, -0.254, 0.967);
  heritage(scene, mt, court, 'court');
  heritage(scene, mt, fix(withOffset(point(947), -15, 0), 1), 'tai', 14);
  // HKU's main entrance looks north, above Pok Fu Lam Road.
  const uni = place(114.13778, 22.28417, 62, -0.27, 0.963);
  heritage(scene, mt, uni, 'hku', 13);
  const fs = point(3102);
  tex(
    scene,
    fix(withOffset(fs, -9, 0), 1),
    0,
    1.1,
    0,
    9,
    2.3,
    nameplate('香港大學', 'The University of Hong Kong', '#184934'),
  );
  for (let i of [-1, 1]) box(b, fs, -9.2, -1, i * 4.48, 0.7, 4.92, 0.7, 0xa84e38, 0x562c27);
  // Plaza paving, planters, boundary posts and pools.
  const square = point(38);
  for (let k of [1, -1]) {
    box(b, square, 19 * k, -1.2, 6, 24, 1.27, 84, 0xada99e, 0xb8b4a8, 0xcdc9bf);
    for (let j = -3; j <= 3; j++) {
      box(b, square, k * 9, 0.07, j * 9, 0.26, 1.09, 0.26, 0x5f625e);
      for (let o of [13, 23]) {
        box(b, square, k * o, 0.07, j * 10, 3.72, 0.55, 6.46, 0x7c7970, 0x585650, 0x8a9480);
        box(b, square, k * o, 0.61, j * 10, 3.57, 0.54, 6.31, 0x3a6947, 0x2d583c, 0x609553);
      }
    }
    box(b, square, 18 * k, 0.18, 0, 5.9, 0.14, 32, 0x95b7ba, 0x97a6a1, 0x6eb1bb);
  }
  // Nearby skyline: the stepped glass fins of Two IFC, the bank's trusses and the chamfered BOC tower.
  const ifc = place(114.15928, 22.285286, 4);
  for (let i = -5; i <= 5; i++) {
    const h = 408 - 1.43 * i * i;
    box(b, ifc, i * 6, 0, 0, 5.96, h, 68 - 1.5 * i * i, 0x5786a3, 0x315979);
    for (let q of [-1, 1])
      box(b, ifc, i * 6, 0, q * (34 - 0.75 * i * i), 0.77, h + 2, 0.54, 0xd5e6ec);
    for (let k = 0; k < h; k += 12)
      box(b, ifc, i * 6, k, 0, 6, 0.54, 69 - 1.5 * i * i, 0xa5bacb, 0xaeced7);
  }
  const hs = place(114.159535, 22.28029, 5, -0.24, 0.97);
  box(b, hs, 0, 10, 0, 76, 161, 45, 0x6b8694, 0x6a7380);
  for (let i = 0; i < 44; i++)
    box(b, hs, 0, 10 + i * 3.66, -22.8, 75, 0.93, 1.8, 0xccd1ca, 0x63717c);
  for (let i = -3; i <= 3; i += 2) box(b, hs, i * 12.4, 1, -24, 2.26, 178, 4.9, 0xe6ded2, 0x888785);
  for (let i = 0; i < 5; i++)
    for (let j = -1; j <= 1; j++)
      for (let k of [-1, 1])
        strip(
          b,
          frame(hs, j * 24.8, 16 + i * 32, -27),
          frame(hs, j * 24.8 + k * 12.4, 33 + i * 32, -27),
          1.74,
          0xecdfc7,
        );
  const boc = place(114.161533, 22.279327, 5);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      const h = 221 + i * 58 + j * 39;
      box(b, boc, i * 14.5, 0, j * 14.5, 29, h, 29, 0x2e5172, 0x628cb6);
      for (let k = 0; k < h - 36; k += 41)
        for (let n of [-1, 1]) {
          strip(
            b,
            frame(boc, i * 14.5 + n * 14.5, k, j * 29.2),
            frame(boc, i * 14.5 - n * 14.5, k + 41, j * 29.2),
            1.28,
            0xecf3f4,
          );
          strip(
            b,
            frame(boc, i * 29.2, k, j * 14.5 + n * 14.5),
            frame(boc, i * 29.2, k + 41, j * 14.5 - n * 14.5),
            1.28,
            0xecf3f4,
          );
        }
    }
  for (let t of [7, 23]) box(b, boc, t, 300, 14, 1.06, 62, 1.06, 0xc6d7de);
  box(b, point(20), -28, -2, 0, 42, 2, 142, 0xb2afa6);
  // Actual side street tram alignments and embedded steel grooves at the junction.
  for (const row of venue.data.rails)
    for (let j = 2; j < row.length; j += 2) {
      const x = row[j - 2],
        z = row[j - 1],
        dx = row[j] - x,
        dz = row[j + 1] - z,
        l = Math.hypot(dx, dz);
      if (l < 0.1) continue;
      const p = { x, z, fx: dx / l, fz: dz / l, y: x > 700 ? 5.045 : 5.55 };
      if (x > 700)
        for (const o of [-0.56, 0.56]) {
          strip(b, frame(p, o - 0.03, 0), frame(p, o - 0.03, 0, l), 0.184, 0x202a36);
          strip(b, frame(p, o, 0.095), frame(p, o, 0.095, l), 0.09, 0xcecbba);
        }
      strip(b, frame(p, 0, 6.38), frame(p, 0, 6.38, l), 0.065, 0x342e2c);
    }
  // Hillside bar fronts, balconies and bilingual projecting signs.
  const boards = [
    ['蘭桂坊', 'LAN KWAI FONG', '#12624c'],
    ['德己立街', 'D’AGUILAR ST', '#2e4163'],
    ['咖啡', 'COFFEE', '#794332'],
    ['小館', 'BISTRO', '#a12d27'],
    ['現場音樂', 'LIVE MUSIC', '#252d5a'],
    ['酒吧', 'BAR', '#802346'],
  ];
  for (let t = 0; t < 25; t++) {
    const s = 452 + t * 9.24,
      p = point(s),
      k = t % 2 ? 1 : -1;
    if (Math.abs(p.k) > 0.032) continue;
    const front = fix(withOffset(p, k * 10.2, 0), -k);
    box(b, front, 0, -4, 1.28, 16.4, 17, 2.6, t % 3 ? 0xb9a68b : 0xac684f, 0x575767);
    for (let j = 0; j < 3; j++)
      for (let i = -2; i <= 2; i++)
        box(b, front, i * 3, 1.2 + j * 4, -0.17, 2.4, 2.6, 0.38, 0x273c4a, 0x262330);
    box(b, front, 0, 4.32, -0.84, 15.8, 0.27, 1.76, t % 3 ? 0xa6342b : 0x297558);
    strip(b, frame(p, k * 10.2, 6.18), frame(p, k * 6.1, 6.18), 0.15, 0x222c2e);
    tex(scene, p, k * 7.66, 4.55, 0, 4.62, 1.58, nameplate(...boards[t % 6]));
  }
  const park = point(7430);
  box(b, park, -42, -4, 0, 63, 3.4, 231, 0x658960, 0x61754a);
  const sign = fix(withOffset(park, -12, 0), 1);
  tex(
    scene,
    sign,
    0,
    1,
    0,
    12,
    2.9,
    nameplate('中山紀念公園', 'SUN YAT SEN MEMORIAL PARK', '#367456'),
  );
  for (let t = 0; t < 21; t++) {
    const p = point(7330 + 9.4 * t);
    box(b, p, -12, -2, 0, 0.43, 4.6, 0.43, 0x75786d);
    box(b, p, -15, 2.6, 0, 6.4, 0.2, 0.5, 0xdad5be);
  }
  b.draw(scene, mt.post);
}
function mills(scene, mt) {
  const b = new Batch(),
    p = fix(withOffset(point(4), -12, 0), 1);
  box(b, p, 0, -8, 12, 107, 32, 24, 0xb9a3a7, 0x726173, 0x93858e);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 20; i++) {
      const x = (i - 9.5) * 5;
      box(b, p, x, 1 + j * 4.7, -0.32, 4.16, 3.34, 0.7, 0x37465b, 0x625b6d);
      for (let u = -1; u <= 1; u++) box(b, p, x + u, 1 + j * 4.7, -0.7, 0.1, 3.3, 0.13, 0xd7bec0);
      box(b, p, x, 2.7 + j * 4.7, -0.7, 4.16, 0.11, 0.13, 0xcfb8b4);
    }
  for (let i = 0; i <= 20; i++)
    box(b, p, (i - 10) * 5, -1, -0.41, 0.62, 25.8, 1.11, 0xe1c5b8, 0x85707d);
  tex(scene, p, 0, 11.9, -1.15, 31, 8.2, nameplate('南豐紗廠', 'THE MILLS', '#214343'));
  tex(
    scene,
    p,
    0,
    0.28,
    -1.34,
    95,
    9.76,
    canvasTex(2048, 256, (c, w, h) => {
      c.fillStyle = '#1f6161';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 65; i++) {
        c.strokeStyle = [
          '#e2955c',
          '#a4383a',
          '#f3c580',
          '#488689',
          '#154345',
          '#ffe3bb',
          '#c43e42',
        ][i % 7];
        c.lineWidth = 7;
        c.beginPath();
        for (let x = 0; x < w; x += 4)
          c.lineTo(
            x,
            131 + 52 * Math.sin(x * 0.016 + i * 0.35) + 67 * Math.cos(i * 0.25 + x * 0.0041),
          );
        c.stroke();
      }
    }),
  );
  b.draw(scene, mt.post);
}
function airport(scene, mt) {
  const b = new Batch(),
    p = point(26430);
  // OSM runway, taxiway and road centre lines near Chek Lap Kok.
  // These strips sit on the field, below the elevated race deck.
  const tarmac = new Batch();
  for (const [type, lines] of venue.data.airfield.entries()) {
    const w = [30, 11, 2.2, 5.8, 3.8][type];
    for (const line of lines)
      for (let j = 2; j < line.length; j += 2) {
        const x = line[j - 2],
          z = line[j - 1],
          dx = line[j] - x,
          dz = line[j + 1] - z;
        const len = Math.hypot(dx, dz);
        if (!len) continue;
        const v = (a, m, h = 0) => [
          x + dx * a - (dz * m) / len,
          4.93 - type * 0.049 + h,
          z + dz * a + (dx * m) / len,
        ];
        tarmac.quad(
          v(0, w),
          v(0, -w),
          v(1, -w),
          v(1, w),
          [0x473c49, 0x554857, 0x675464, 0x47394c, 0x5a4651][type],
        );
        if (type !== 2) {
          tarmac.quad(
            v(0, 0.19, 0.09),
            v(0, -0.19, 0.09),
            v(1, -0.19, 0.09),
            v(1, 0.19, 0.09),
            type === 1 ? 0xc39a55 : 0xb69386,
          );
          if (type === 0 || (type === 1 && x > -10250)) {
            for (let a = 0; a < 1; a += 33 / len)
              for (const k of [-1, 1])
                tarmac.block(v(a, w * k, 0.31), 1.43, 0.67, 1.43, type === 0 ? 0xffe8c6 : 0x88d9f6);
          }
        }
      }
  }
  tarmac.draw(scene, mt.post);
  // Scalloped roof bays, glazing and the terminal drop-off canopy.
  box(b, p, -73, -22, 0, 104, 31, 562, 0xa68988, 0x534966);
  for (let j = -17; j < 18; j++) {
    for (let i = 0; i < 10; i++) {
      const z = (a) => j * 16 + a * 1.6 - 8,
        v = (x, a) => frame(p, x, 9 + 3.32 * Math.sin((a * Math.PI) / 10), z(a));
      b.quad(v(-10, i), v(-135, i), v(-135, i + 1), v(-10, i + 1), 0xffd5ac, 1, 1, 0, 0, 0xac9098);
      b.quad(
        v(-10, i),
        v(-10, i + 1),
        frame(p, -10, 8.17, z(i + 1)),
        frame(p, -10, 8.17, z(i)),
        0xc29a83,
      );
    }
    for (let k = 0; k < 4; k++)
      box(b, p, -20.95, -12, 16 * j + k * 4 - 6, 0.32, 21, 0.19, 0xeed3bb);
    const u = 16 * j + 8;
    box(b, p, -13, -9, u, 0.59, 15.8, 0.59, 0xf9cfb0, 0x735865);
    for (let k of [-1, 1])
      strip(b, frame(p, -13, 5.84, u), frame(p, -13, 9.7, u + 4 * k), 0.51, 0xffdbc5);
    strip(b, frame(p, -13, 7.77, u), frame(p, -94, 7.77, u), 0.34, 0xa28a96);
  }
  const glass = new Batch();
  for (let j = -68; j < 68; j++) {
    const z = j * 4;
    glass.quad(
      frame(p, -20.8, -5, z),
      frame(p, -20.8, -5, z + 4),
      frame(p, -20.8, 8, z + 4),
      frame(p, -20.8, 8, z),
      0x4e4160,
      1,
      1,
      0,
      0,
      j % 12 ? 0xc28887 : 0xe7b286,
    );
    if (j % 3 === 0) box(b, p, -20, 4.95, z, 1, 0.16, 8, 0xffe4b3);
    for (let k = 0; k < 3; k++) box(b, p, -20.64, k * 4, z, 0.28, 0.14, 4, 0xaca0ad);
  }
  glass.draw(scene, mt.post);
  const side = fix(withOffset(p, -11, 0), 1);
  tex(
    scene,
    side,
    9,
    4,
    0,
    24,
    4.3,
    nameplate('香港國際機場', 'HONG KONG INTERNATIONAL AIRPORT', '#0e3a65'),
  );
  {
    let p = point(30499),
      m = point(35983);
    for (let q of [p, m]) {
      for (let k of [-1, 1]) box(b, q, k * 12.2, -7, 0, 7.46, 16, 13, 0x7e7885, 0x494658);
      box(b, q, 0, 7.13, 0, 33, 3.24, 14, 0xbab3ac, 0x65626b);
    }
  }
  b.draw(scene, mt.post);
  const obj = airliner(scene, mt);
  let flight = null,
    previous = -1;
  return (t, s) => {
    obj.visible = s > 22000 && s < 30560;
    if (!obj.visible) {
      flight = null;
      return;
    }
    const line = s < 26950 ? 25812 : 29237;
    if (flight === null || line !== previous || line - s > 760) {
      flight = t + clamp((line - 340 - s) / 92, -1.65, 28);
      previous = line;
    }
    const elapsed = ((((t - flight + 45) % 30) + 30) % 30) - 15;
    const crossing = point(line),
      h = line === 25812 ? 1 : -1;
    // Align the flight path with the south runway axis. Both passes use the
    // same glide line. This animation does not run on real-world flight times.
    const x = crossing.x + elapsed * 78 * h;
    obj.position.set(x, 8.4 + Math.max(0, (x + 9400) * 0.066), 3824 - (x + 9395) * 0.3465);
    obj.rotation.set(-0.06 * h, Math.atan2(h, -h * 0.3465), h * 0.054, 'YXZ');
  };
}
export function landmarks(scene, mt) {
  if (venue.sea) {
    crossings(scene, mt);
    mills(scene, mt);
    return airport(scene, mt);
  }
  central(scene, mt);
  return () => {};
}

export function airliner(scene, mt) {
  const obj = new T.Group();
  scene.add(obj);
  obj.userData.moving = true;
  const coat = new T.MeshStandardMaterial({ color: 0xfff5ec, metalness: 0.34, roughness: 0.4 });
  const jet = new T.Mesh(new T.SphereGeometry(1, 24, 12), coat);
  jet.scale.set(3.29, 3.53, 31.4);
  obj.add(jet);
  const d = new Batch(),
    color = 0xe2dddb;
  for (let k of [-1, 1]) {
    d.quad([2 * k, 0, 9], [29 * k, 2, -7], [29 * k, 2, -11], [2 * k, 0, -3], color);
    d.quad([29 * k, 2, -7], [29 * k, 4, -8], [29 * k, 4, -10], [29 * k, 2, -11], 0x127f84);
    d.quad([1 * k, 1, -20], [10 * k, 2, -26], [10 * k, 2, -28], [1 * k, 1, -26], color);
    d.block([29 * k, 2, -9], 0.73, 0.63, 0.62, k === 1 ? 0x60ff54 : 0xff2314);
    for (let j = -21; j < 23; j += 1.51)
      d.block([k * 3.24 * Math.sqrt(1 - (j * j) / 1032), 0.42, j], 0.26, 0.52, 0.46, 0x1f3840);
    const motor = new T.Mesh(new T.CylinderGeometry(2.37, 2.14, 8.5, 16), coat);
    motor.rotation.x = Math.PI * 0.5;
    motor.position.set(10 * k, -2, 5);
    obj.add(motor);
    const inlet = new T.Mesh(
      new T.CircleGeometry(2.15, 20),
      new T.MeshBasicMaterial({ color: 0x211e23, side: T.DoubleSide }),
    );
    inlet.position.set(10 * k, -2, 9.27);
    obj.add(inlet);
    d.block([k * 1.27, 0.8, 28], 2.07, 1, 1.3, 0x22303a);
  }
  d.quad([0, 1, -17], [0, 12, -26], [0, 12, -30], [0, 1, -29], 0x137579);
  strip(d, [0, 6, -23], [0, 10, -29], 0.72, 0xffeed4);
  d.draw(obj, mt.post);
  return obj;
}
