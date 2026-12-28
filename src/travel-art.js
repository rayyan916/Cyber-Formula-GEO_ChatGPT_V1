// Procedural detail maps. One texture per family of surfaces, reused along the route.
import * as T from 'three';
import { canvasTex } from './world.js';
export function random(seed = 93) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function basic(settings = {}) {
  return new T.MeshBasicMaterial({
    side: T.DoubleSide,
    toneMapped: false,
    vertexColors: true,
    ...settings,
  });
}
const ink = (c, fill, x, y, w, h) => {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
};
function grain(c, w, h, r, count = 15000) {
  for (let i = 0; i < count; i++)
    ink(c, r() < 0.5 ? '#ffffff14' : '#06051418', r() * w, r() * h, 1 + r() * 3, 1 + r() * 2);
}
function facade(type) {
  return canvasTex(384, 384, (c, w, h) => {
    const r = random(45 + type),
      wood = type === 1,
      stone = type === 2,
      ja = type === 3,
      af = type === 4,
      brick = !wood && !stone && !ja && !af;
    ink(
      c,
      wood ? '#f4dbb2' : stone ? '#d9c6a9' : ja ? '#e7e1d6' : af ? '#f2d9ad' : '#9f5942',
      0,
      0,
      w,
      h,
    );
    if (stone || brick) {
      const sx = stone ? 60 : 25,
        sy = stone ? 26 : 10;
      for (let y = 0; y < h; y += sy)
        for (let x = -((y / sy) % 2) * sx * 0.5; x < w; x += sx) {
          ink(c, '#fef4d23d', x, y, sx, 1);
          ink(c, '#1608052d', x, y + 1, 1, sy);
          ink(c, r() < 0.5 ? '#4524231e' : '#ffe6c620', x + 2, y + 2, sx - 3, sy - 3);
        }
    }
    if (wood) {
      for (let x = 0; x <= w; x += 48) ink(c, '#392528', x, 0, 8, h);
      for (let y = 0; y <= h; y += 128) ink(c, '#302028', 0, y, w, 12);
      for (let j = 0; j < 4; j++)
        for (let y = 2; y < 360; y += 128) {
          c.strokeStyle = '#452e27';
          c.lineWidth = 7;
          c.beginPath();
          c.moveTo(j * 96, y + (j % 2 ? 124 : 3));
          c.lineTo(j * 96 + 96, y + (j % 2 ? 3 : 124));
          c.stroke();
        }
    }
    if (!stone) {
      for (let y = 0; y < 3; y++) {
        let base = y * 128 + 30;
        ink(c, ja ? '#9c9389' : '#2d2424a6', 0, base - 25, 384, 5);
        for (let j = 0; j < 4; j++) {
          const x = 22 + 96 * j,
            lit = !ja && !af && r() < 0.63;
          ink(c, '#21162277', x - 6, base - 1, 70, 83);
          ink(c, ja ? '#7b8487' : wood ? '#422922' : '#e0ca9e', x - 4, base - 5, 64, 78);
          const g = c.createLinearGradient(0, base, 0, base + 69);
          g.addColorStop(0, lit ? '#603832' : '#112433');
          g.addColorStop(0.59, lit ? '#ffbf6a' : '#435467');
          g.addColorStop(1, lit ? '#ffecab' : '#263244');
          ink(c, g, x, base, 56, 68);
          for (let k = 1; k < 3; k++) {
            ink(c, wood ? '#342023' : '#907c69', x + 18 * k, base, 2, 70);
            ink(c, wood ? '#322321' : '#998771', x, base + 22 * k, 56, 2);
          }
          ink(c, '#f4d0a4', x - 6, base + 72, 69, 4);
          ink(c, '#0000006b', x - 4, base + 76, 66, 4);
          if (af) ink(c, '#763b2d', x - 11, base - 6, 78, 9);
        }
      }
    }
    grain(c, w, h, r);
  });
}
function foliage(k) {
  return canvasTex(384, 512, (c, w, h) => {
    const r = random(k * 130 + 12),
      palm = k === 1,
      sav = k === 2,
      baobab = k === 3,
      orange = k === 4;
    const y = palm ? 142 : sav ? 156 : baobab ? 204 : 166;
    let x = 193;
    function twig(a, b, A, B, n, t) {
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(A, B);
      c.lineWidth = n;
      c.strokeStyle = t;
      c.stroke();
    }
    function leaf(a, b, rx, ry, col) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(a, b, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
    }
    if (palm) {
      for (let i = 0; i < 87; i++) {
        let b = i / 86;
        const f = (b) => 191 + 24 * b * b;
        twig(
          f(b),
          h - 364 * b,
          f(b + 0.012),
          h - 364 * (b + 0.012),
          16 - 8 * b,
          i % 3 ? '#7b6648' : '#c4a06a',
        );
      }
      for (let i = 0; i < 20; i++) {
        let t = i * 2.399,
          dx = 161 * Math.cos(t),
          dy = 30 + Math.sin(t) * 105;
        let a = 215,
          b = 148;
        for (let j = 1; j <= 33; j++) {
          let u = j / 33,
            A = 215 + dx * u,
            B = 148 + dy * u - 60 * Math.sin(Math.PI * u);
          twig(a, b, A, B, 5 - u * 4, '#405826');
          for (let side of [-1, 1])
            twig(
              A,
              B,
              A + side * 18 * Math.sin(Math.PI * u) + dx * 0.09,
              B + (17 + r() * 46) * Math.sin(Math.PI * u),
              3,
              ['#3d662c', '#649338', '#91ad3e', '#1c532e'][i % 4],
            );
          a = A;
          b = B;
        }
      }
      return;
    }
    const tw = baobab ? 84 : sav ? 14 : 23;
    for (let i = 0; i < 23; i++) {
      const a = i / 23;
      twig(
        x + 6 * Math.cos(a * 4),
        508 - (508 - y) * a,
        x + 6 * Math.cos((a + 0.05) * 4),
        508 - (508 - y) * (a + 0.05),
        tw * (1.15 - a * 0.55),
        baobab ? '#765444' : '#49382a',
      );
    }
    twig(194 + tw * 0.23, 494, 194 + tw * 0.22, y, tw * 0.19, '#9b7955');
    let cl = [];
    for (let j = 0; j < 28; j++) {
      const side = (r() - 0.5) * 291,
        level = y + (sav ? 25 : 94) * (r() - 0.7) + (sav ? 0.17 : 0.44) * Math.abs(side),
        u = x + side * 0.36;
      twig(x, y + 130 * r(), u, level + 55, baobab ? 17 : 8, '#513a2b');
      twig(u, level + 55, x + side, level - 22, baobab ? 11 : 5, '#473125');
      cl.push([x + side, level - (baobab ? 76 : 24)]);
    }
    cl.sort((a, b) => b[1] - a[1]);
    const colors =
      sav || baobab
        ? ['#293c21', '#43552b', '#59652d', '#78823b', '#b0a350']
        : ['#0b3829', '#175032', '#36703a', '#5d913c', '#a0b83f'];
    for (const [a, b] of cl)
      for (let l = 0; l < 5; l++)
        for (let j = 0; j < 53; j++) {
          let t = r() * Math.PI * 2,
            rr = Math.sqrt(r()),
            dx = Math.cos(t) * rr * (sav ? 46 : 37),
            dy = Math.sin(t) * rr * (sav ? 17 : 37);
          leaf(a + dx + l * 1.8, b + dy - l * (sav ? 4 : 8), 3 + r() * 6, 3 + r() * 5, colors[l]);
          if (orange && l === 4 && r() < 0.05) leaf(a + dx, b + dy - 23, 5, 6, '#ff912a');
        }
  });
}
export function arts(york) {
  const m = {
    plain: basic(),
    faces: Array.from({ length: 5 }, (_, i) => basic({ map: facade(i) })),
    trees: Array.from({ length: 5 }, (_, i) => basic({ map: foliage(i), alphaTest: 0.49 })),
    black: basic({
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  };
  m.cobble = basic({
    map: canvasTex(512, 512, (c, w, h) => {
      const r = random(80);
      ink(c, '#4e4442', 0, 0, w, h);
      for (let j = 0; j < 24; j++)
        for (let i = -1; i < 13; i++) {
          let x = ((i + (j % 2) * 0.5) * w) / 13,
            y = (j * h) / 24,
            k = 88 + r() * 69;
          ink(c, '#f7d8aa', x + 0.6, y + 1, 37.6, 19);
          c.fillStyle = 'rgb(' + k + ',' + k * 0.85 + ',' + k * 0.8 + ')';
          c.beginPath();
          c.roundRect(x + 1.6, y + 2, 37, 18, 3);
          c.fill();
        }
      grain(c, w, h, r);
    }),
  });
  m.rock = basic({
    map: canvasTex(384, 512, (c, w, h) => {
      const r = random(235);
      ink(c, '#6b4d40', 0, 0, w, h);
      for (let j = 0; j < 80; j++) {
        let x = r() * w,
          d = 5 + r() * 41;
        for (let y = -23; y < h; y += 30 + r() * 80) {
          const g = c.createLinearGradient(x, y, x + d, y);
          g.addColorStop(0, '#2b2830');
          g.addColorStop(0.32, ['#7d5140', '#a66946', '#61493f', '#684b3e'][j % 4]);
          g.addColorStop(0.96, '#3f3331');
          ink(c, g, x, y, d, r() * 95 + 65);
        }
      }
      grain(c, w, h, r, 43000);
    }),
  });
  m.ground = basic({
    map: canvasTex(512, 512, (c, w, h) => {
      const r = random(71);
      ink(c, '#f1f0ec', 0, 0, w, h);
      for (let i = 0; i < 16500; i++) {
        const a = r() * 4 + 0.6;
        ink(c, i % 2 ? '#492c162d' : '#3e5a1528', r() * w, r() * h, a, a * 1.72);
      }
      grain(c, w, h, r, 75000);
    }),
  });
  m.shade = basic({
    map: canvasTex(128, 128, (c, w, h) => {
      const g = c.createRadialGradient(64, 64, 5, 64, 64, 61);
      g.addColorStop(0, '#1a1424c9');
      g.addColorStop(0.64, '#11152270');
      g.addColorStop(1, '#11152200');
      ink(c, g, 0, 0, w, h);
    }),
    transparent: true,
    opacity: 0.61,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const cache = new Map();
  m.sign = (a, b, color, kind = 'road') => {
    const key = [a, b, color, kind].join('/');
    if (cache.has(key)) return cache.get(key);
    const mat = basic({
      map: canvasTex(512, 192, (c, w, h) => {
        const road = kind === 'road',
          dark = color === '#f9f4e3';
        ink(c, color, 0, 0, w, h);
        let col = dark ? '#28242a' : road ? '#fffef7' : '#ffe5ab';
        c.strokeStyle = col;
        c.lineWidth = road ? 4 : 3;
        c.strokeRect(7, 7, 498, 178);
        if (!road) c.strokeRect(14, 14, 484, 164);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = col;
        c.font = 'bold ' + (road ? 66 : 54) + 'px Han,Arial,serif';
        c.fillText(a, 256, b ? 67 : 97, 454);
        if (b) {
          c.font = 'bold 34px Barlow,Han,sans-serif';
          c.fillText(b, 256, 141, 442);
        }
        grain(c, w, h, random(3), 2700);
      }),
    });
    cache.set(key, mat);
    return mat;
  };
  m.foam = basic({
    map: canvasTex(256, 512, (c, w, h) => {
      const r = random(912);
      ink(c, '#bad0c4', 0, 0, w, h);
      for (let i = 0; i < 850; i++)
        ink(
          c,
          r() < 0.6 ? '#ffffff5e' : '#81acba38',
          r() * w,
          r() * h - 100,
          1 + r() * 4,
          90 + r() * 270,
        );
    }),
  });
  m.mist = canvasTex(256, 256, (c, w, h) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 125);
    g.addColorStop(0, '#ffffffdd');
    g.addColorStop(0.52, '#d7efff68');
    g.addColorStop(1, '#e1f4ff00');
    ink(c, g, 0, 0, 256, 256);
  });
  m.free = () => {
    for (const t of [
      m.plain,
      ...m.faces,
      ...m.trees,
      m.black,
      m.ground,
      m.shade,
      m.cobble,
      m.rock,
      ...cache.values(),
      m.foam,
    ]) {
      t.map?.dispose();
      t.dispose();
    }
    m.mist.dispose();
  };
  return m;
}
