import * as T from 'three';
import { canvasTex } from './world.js';
import { arts } from './travel-art.js';
export const seed = (n) => {
  let x = Math.sin(n * 117.17 + 5.85) * 44418;
  return x - Math.floor(x);
};
export function glow(store, m, [x, y, z], r, col) {
  const b = store.use(m.glow);
  for (let [u, v] of [
    [r, 0],
    [0, r],
  ])
    b.quad(
      [x - u, y - r, z - v],
      [x + u, y - r, z + v],
      [x + u, y + r, z + v],
      [x - u, y + r, z - v],
      col,
    );
}
export function cityArt(night) {
  const m = arts(false),
    resources = [],
    cache = new Map();
  const tex = (w, h, fn, opts = {}) => {
    const mat = new T.MeshBasicMaterial({
      side: T.DoubleSide,
      toneMapped: false,
      vertexColors: true,
      map: canvasTex(w, h, fn),
      ...opts,
    });
    resources.push(mat);
    return mat;
  };
  const glowat = (c, x, y, r, col) => {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  m.glow = tex(
    128,
    128,
    (c) => {
      for (let [r, a] of [
        [64, '34'],
        [32, '79'],
        [10, 'ff'],
      ])
        glowat(c, 64, 64, r, '#ffffff' + a);
      c.fillStyle = '#ffffff39';
      c.fillRect(0, 63, 128, 2);
    },
    { transparent: true, blending: T.AdditiveBlending, depthWrite: false },
  );
  m.masonry = tex(384, 384, (c, w, h) => {
    c.fillStyle = '#554640';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 12)
      for (let x = -24; x < w; x += 32) {
        let a = Math.floor(174 + 66 * seed(y * 4 + x));
        c.fillStyle = 'rgb(' + a + ',' + (a - 6) + ',' + (a - 10) + ')';
        c.fillRect(x + (y % 24 ? 16 : 0), y, 31, 11);
      }
    if (night) glowat(c, 192, 350, 175, '#ffdf8dc9');
  });
  m.wall = [0, 1, 2, 3, 4, 5].map((kind) =>
    tex(512, 512, (c, w, h) => {
      const box = (x, y, w, h, col) => {
          c.fillStyle = col;
          c.fillRect(x, y, w, h);
        },
        office = kind === 0;
      box(
        0,
        0,
        w,
        h,
        (night
          ? ['#142235', '#773f36', '#b09984', '#482033', '#55463d', '#664333']
          : ['#3a6a89', '#cbc8b5', '#e8dac7', '#e5ebe4', '#afbab9', '#dfddca'])[kind],
      );
      if (night && !office)
        for (let y = 0; y < h; y += 8)
          for (let x = -32; x < w; x += 32)
            box(x + (y % 16 ? 15 : 0), y, 31, 7, seed(x + y * 53) > 0.62 ? '#ffda951f' : '#00061628');
      let cols = office ? 12 : kind === 3 ? 6 : 8,
        rows = office ? 10 : kind === 3 ? 2 : 6,
        dx = w / cols,
        dy = h / rows;
      for (let j = 0; j < rows; j++) {
        if (!night && kind === 5)
          box(0, j * dy, w, dy, ['#f59685', '#f3af71', '#f7d782', '#98ceb1', '#79add6', '#a9a1d1'][j]);
        for (let i = 0; i < cols; i++) {
          let x = i * dx,
            y = j * dy,
            a = seed(i + j * 13 + kind * 103),
            b = seed(i * 51 + j * 9),
            u = office ? 2 : kind === 5 ? 11 : 7,
            v = office ? 2 : kind === 5 ? 20 : 13;
          let tint = night
            ? a < (kind === 3 ? 0.94 : 0.54)
              ? !office || b < 0.18
                ? ['#ffb268', '#fcdc98', '#ffdbbb'][Math.floor(b * 3)]
                : ['#9df8ff', '#a4b8e6', '#4f80c4'][Math.floor(a * 5)]
              : '#182238'
            : office
              ? ['#b9e8ff', '#a0c9eb', '#82a9c4'][Math.floor(a * 3)]
              : a < 0.3
                ? '#b6c4ba'
                : '#799ab0';
          if (!office) {
            box(x + u - 3, y + v - 6, dx - 2 * u + 6, dy - 2 * v + 14, '#22212b77');
            box(x + u - 4, y + v - 5, dx - 2 * u + 8, 5, night ? '#ddbd91' : '#fff6da');
          }
          let g = c.createLinearGradient(x, y + v, x + dx * 0.3, y + dy - v);
          g.addColorStop(0, tint);
          g.addColorStop(1, night ? (office ? '#1e3455' : '#352232') : a < 0.36 ? '#344c5e' : '#425a67');
          box(x + u, y + v, dx - 2 * u, dy - 2 * v, g);
          box(x + dx * 0.48, y + v, 2, dy - 2 * v, office ? '#274361' : '#232a36');
          if (!office) {
            box(x + u, y + dy * 0.51, dx - 2 * u, 3, night ? '#472c2a' : '#bfc7bf');
            box(x + u - 3, y + dy - v, dx - 2 * u + 6, 4, '#fceacf');
            if (!night && b < 0.65) {
              box(x + u, y + dy - v + 1, 16, 9, '#405569');
              box(x + u - 1, y + dy - v - 3, 16, 9, '#f5f6eb');
              box(x + u, y + dy - v - 2, 8, 6, '#85969b');
            }
          } else box(x, y, dx, 2, night ? '#283448' : '#d4ecf7');
        }
        box(0, j * dy, w, 2, night ? '#211d2c' : '#677982');
      }
      if (office && !night) {
        let g = c.createLinearGradient(0, 0, w, h);
        ['#ffffff00', '#ffffff09', '#f2faff8c', '#ffffff0c', '#ffffff00'].forEach((s, i) =>
          g.addColorStop(i / 4, s),
        );
        box(0, 0, w, h, g);
      }
    }),
  );
  m.sign = (title, sub = '', bg = '#046143', style = 'road') => {
    let key = [title, sub, bg, style].join('|');
    if (cache.has(key)) return cache.get(key);
    let mat = tex(
      512,
      style === 'clock' ? 512 : sub ? 184 : 146,
      (c, w, h) => {
        let rect = (x, y, W, H, color) => {
          c.fillStyle = color;
          c.fillRect(x, y, W, H);
        };
        if (style === 'clock') {
          c.translate(256, 256);
          c.beginPath();
          c.arc(0, 0, 247, 0, Math.PI * 2);
          c.fillStyle = '#ffecb6';
          c.fill();
          c.strokeStyle = '#8a6022';
          c.lineWidth = 19;
          c.stroke();
          for (let i = 0; i < 60; i++) {
            rect(-3, -225, 6, i % 5 ? 17 : 31, '#4c291c');
            c.rotate(Math.PI / 30);
          }
          c.font = 'bold 43px serif';
          c.textAlign = 'center';
          c.fillStyle = '#342729';
          for (let i = 1; i <= 12; i++)
            c.fillText(
              ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1],
              161 * Math.sin((i * Math.PI) / 6),
              -161 * Math.cos((i * Math.PI) / 6) + 15,
            );
          rect(-7, -178, 14, 199, '#231e23');
          c.rotate(night ? 0 : (5 * Math.PI) / 6);
          rect(-137, -10, 158, 20, '#231e23');
          return;
        }
        if (style === 'mural') {
          rect(0, 0, w, h, '#271c3a');
          for (let j = 0; j < 67; j++) {
            c.beginPath();
            c.moveTo(w * seed(j + 30), h);
            c.lineTo(w * seed(j + 30) + 87, 0);
            c.lineWidth = 7 + seed(j) * 34;
            c.strokeStyle = ['#fe1766', '#33e7fe', '#271645', '#7446e3', '#fdac24', '#202439'][j % 6];
            c.stroke();
          }
        } else if (style !== 'ink') rect(0, 0, w, h, style === 'neon' ? '#161325' : bg);
        if (style === 'neon') {
          c.shadowColor = bg;
          c.shadowBlur = 19;
        }
        const color =
          style === 'ink'
            ? '#fff9d3'
            : bg === '#ffffff'
              ? '#122036'
              : style === 'ink'
                ? '#fff9e3'
                : '#fffdf1';
        if (style !== 'ink') {
          c.strokeStyle = style === 'neon' ? bg : color;
          c.lineWidth = 5;
          c.strokeRect(7, 7, w - 14, h - 14);
        }
        c.textBaseline = 'middle';
        c.textAlign = 'center';
        c.fillStyle = color;
        c.font = 'bold ' + (sub ? 74 : 94) + 'px Han,Arial,sans-serif';
        if (style === 'mural') {
          c.lineWidth = 13;
          c.strokeStyle = '#201836';
          c.strokeText(title, w / 2, h / 2, w - 55);
        }
        c.fillText(title, w / 2, sub ? h * 0.35 : h * 0.51, w - 39);
        if (sub) {
          c.font = 'bold 42px Arial,Han,sans-serif';
          c.fillText(sub, w / 2, h * 0.773, w - 36);
        }
      },
      { alphaTest: 0.4 },
    );
    cache.set(key, mat);
    return mat;
  };
  let release = m.free;
  m.release = () => {
    for (let mat of resources) {
      mat.map.dispose();
      mat.dispose();
    }
    release();
  };
  return m;
}
