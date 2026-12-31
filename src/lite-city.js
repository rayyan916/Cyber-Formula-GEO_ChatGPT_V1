// Software fallback: reuse the 3D raceline, grade and bridge sections.
import { point, venue, wrap, gap, street } from './race.js';
import { tube, bridge, between } from './travel-kit.js';
import { seed } from './city-art.js';
export function liteCity(c, w, h, d, base, f, H, proj, quad, others, car, t) {
  let uk = venue.wet,
    tk = venue.id === 'tko',
    here = wrap(d.s),
    inside = tube(here),
    span = bridge(here),
    bay = tk && span && Math.abs(here - 13487) < 860;
  const rect = (x, y, W, B, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, W, B);
  };
  let g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, uk ? '#07122b' : '#1475d1');
  g.addColorStop(1, uk ? '#553852' : '#caedff');
  rect(0, 0, w, H, g);
  rect(0, H, w, h, bay ? '#1989ab' : uk ? '#1a1d2c' : '#819496');
  for (let i = -3; i < 50; i++) {
    let x = (i / 44 + Math.sin(Math.atan2(base.fz, base.fx)) * 0.06) * w,
      a = (uk ? 0.12 : 0.1) * h * seed(i) + (bay ? 0 : seed(i + 8) * h * 0.23),
      b = w * (0.028 + 0.018 * seed(i + 8));
    rect(x, H - a, b, a, uk ? '#182039' : bay ? '#6e9289' : '#7fa1b7');
    for (let q = 1; q < 10; q++)
      if (uk || q % 2)
        rect(
          x + 2,
          H - (a * q) / 11,
          b * 0.77,
          1.53,
          uk ? (seed(q + i) > 0.48 ? '#e7af66' : '#566491') : '#b0cadc',
        );
  }
  if (uk && between(here, 118680, 119800)) {
    c.strokeStyle = '#ff68bb';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(0.28 * w, H - 0.15 * h, 0.14 * h, 0, 2 * Math.PI);
    c.stroke();
  }
  if (inside) rect(0, 0, w, h, '#292836');
  for (let q = Math.floor(d.s / 4) * 4 + 268; q > d.s - 8; q -= 4) {
    let s = wrap(q),
      a = point(s),
      b = point(s + 4),
      j = Math.floor(q / 4),
      k = proj(q)[2],
      bo = tube(s),
      br = bridge(s),
      arc = tk && Math.abs(s - 13487) < 102,
      ukb = uk && Math.abs(s - 125977) < 136;
    const band = (x, X, col, off = 0, Off = off) => {
      let p = proj(q, x * a.w),
        r = proj(q, X * a.w),
        u = proj(q + 4, X * b.w),
        v = proj(q + 4, x * b.w);
      for (let z of [p, v]) z[1] -= off * z[2];
      for (let z of [r, u]) z[1] -= Off * z[2];
      quad(col, p, r, u, v);
    };
    band(
      -1,
      1,
      bo ? '#4d4543' : uk ? (j % 2 ? '#292a3b' : '#292c3b') : j % 11 < 4 ? '#575f6b' : '#69717e',
    );
    for (let i of [-1, 1]) {
      let [x, y] = proj(q, i * (a.w + 0.5));
      band(i * 0.91, i * 0.93, bo || br ? '#effaff' : '#ffdb89');
      if (j % 3 === 1) band(i * 0.007, i * -0.007, '#f7f8ed');
      if (bo) {
        band(i, i, '#6b6463', 0, 6.55);
        band(-1, 1, '#2d2a34', 6.55);
        if (j % 4 !== 0) band(i * 0.84, i * 0.93, '#ffda86', 6.38);
      } else if (br) {
        band(i, i, '#bac3c8', 0, 0.92);
        band(i, i, '#ecf6ff', 1.03, 1.12);
        if (arc || ukb) {
          let high = arc
            ? 1 + 35 * (1 - ((s - 13487) / 102) ** 2)
            : 2 + 31 * (1 - Math.abs(Math.abs(s - 125977) - 43) / 100) ** 2;
          rect(x - k * 0.06, y - high * k, 0.12 * k, high * k, arc ? '#e5ebf0' : '#3598e6');
          band(i, i, arc ? '#ffffff' : '#94dbff', high, high + 1.32);
          if (ukb && Math.abs(Math.abs(s - 125977) - 43) < 2.1) {
            for (let n of [-1, 1]) rect(x - (i < 0 ? 9 : 0) * k, y - 38 * k, 9 * k, 38 * k, '#b09c84');
            rect(x - (i > 0 ? 2 : 0) * a.w * k, y - 16 * k, 2 * a.w * k, 3.3 * k, '#67b0ee');
          }
        }
      } else {
        band(i, 2.1 * i, uk ? '#4f4458' : '#c1bdb2');
        if (j % 3 === 0 && q > d.s - 2) {
          const n = seed(i + Math.floor(s / 12)),
            W = 11 * k,
            sz = (uk ? 7 + n * 17 : 12 + n * 61) * k,
            px = x + (i < 0 ? -W - k : k);
          rect(px, y - sz, W, sz, uk ? '#342b37' : n > 0.48 ? '#b9cace' : '#bcb8b1');
          let step = 3.45 * k;
          for (let r = 0; r < sz - step; r += step)
            rect(
              px + k,
              y - sz + r + 0.6 * k,
              W - 2 * k,
              2.12 * k,
              uk
                ? n < 0.68
                  ? '#ffca83'
                  : '#96b7ed'
                : tk
                  ? '#59748b'
                  : between(s, 14580, 14928)
                    ? ['#ff9f87', '#ffe47e', '#5fc597', '#65bbea'][Math.round(r / step) % 4]
                    : '#4e708b',
            );
          if (uk) {
            let color = n > 0.48 ? '#38cdfb' : '#fe3d89';
            rect(px, y - 5 * k, W, 1.5 * k, color);
            c.globalAlpha = 0.17;
            rect(x - i * k * 2, y, k * 0.32, 7 * k, color);
            c.globalAlpha = 1;
          }
        }
      }
    }
    for (let [dist, o] of others) if (d.s + dist >= q && d.s + dist < q + 4) car(o);
  }
  car(d);
}
