// Canvas 2D scenery for devices without WebGL 2.
import { venue, point, L, street, wrap, clamp } from './race.js';
const cache = new Map();
function sprite(kind) {
  if (cache.has(kind)) return cache.get(kind);
  const t = document.createElement('canvas');
  t.width = 160;
  t.height = 288;
  const c = t.getContext('2d');
  let seed = 16 + kind;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  if (kind >= 4) {
    c.fillStyle = '#172238';
    c.fillRect(0, 0, 160, 288);
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 22; j++) {
        c.fillStyle = rand() < 0.49 ? '#0c1427' : rand() < 0.36 ? '#f6ce93' : '#9db7d9';
        c.fillRect(2 + i * 16, 3 + j * 13, 11, 8);
      }
  } else {
    c.fillStyle = '#573d2f';
    c.fillRect(77, 46, 7, 244);
    const shades = ['#102c23', '#223d2d', '#376041', '#638148', '#849848'];
    for (let i = 0; i < 1150; i++) {
      let l = rand(),
        a = 2 * rand() - 1,
        x = 80 + a * 69 * (kind % 2 ? l ** 0.64 : Math.sqrt(l - l * l) * 2);
      c.fillStyle = shades[clamp(Math.floor(rand() * 3.2 + (0.32 - l) + a), 0, 4)];
      c.beginPath();
      c.ellipse(
        x,
        15 + l * 240 + Math.abs(a) * l * 13,
        6 + rand() * 7,
        3 + rand() * 6,
        a * 0.49,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }
  cache.set(kind, t);
  return t;
}
export function drawJapan(c, w, h, d, base, f, sky, project, quad, others, car) {
  const night = venue.wet;
  const line = (col, size, x, y, X, Y) => {
    c.strokeStyle = col;
    c.lineWidth = Math.max(0.4, size);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  };
  const rect = (col, x, y, u, v) => {
    c.fillStyle = col;
    c.fillRect(x, y, u, v);
  };
  const gradient = (y, Y, ...cols) => {
    const g = c.createLinearGradient(0, y, 0, Y);
    cols.forEach((a, i) => g.addColorStop(i / (cols.length - 1), a));
    return g;
  };
  const az = Math.atan2(base.fx, base.fz);
  if (night) {
    rect(gradient(0, sky, '#07112a', '#32354e', '#92504a'), 0, 0, w, sky + 1);
    rect(gradient(sky, h, '#36546f', '#10152a'), 0, sky, w, h);
    for (let i = -2; i < w / 46 + 2; i++) {
      let ht = h * (0.04 + Math.cos(i * 23 + az) * 0.024 + (0.06 * ((i + 33) % 5)) / 5);
      c.drawImage(sprite(4 + ((i + 5) % 3)), 46 * i - ((az * 63) % 46), sky - ht, 46, ht);
    }
    const [dx, dz] = [venue.data.tower[0] - base.x, venue.data.tower[1] - base.z];
    const z = dx * base.fx + dz * base.fz;
    if (z > 200 && Math.hypot(dx, dz) < 4070) {
      let x = w * 0.5 + (f * (dz * base.fx - dx * base.fz)) / z,
        u = (f * 333) / z,
        y = sky + (f * (base.y - 14)) / z;
      for (let side of [-1, 1]) {
        quad('#e66220', [x + side * u * 0.14, y], [x, y - u * 0.85], [x + side * u * 0.058, y]);
        line('#ffd388', u * 0.02, x, y - u, x + side * 0.11 * u, y);
      }
      rect('#ffcd8c', x - u * 0.08, y - u * 0.46, u * 0.16, u * 0.055);
      rect('#ffd29d', x - u * 0.047, y - u * 0.75, u * 0.094, u * 0.031);
    }
  } else {
    rect(gradient(0, sky, '#5b92c0', '#b7d5de', '#ffebc9'), 0, 0, w, sky);
    for (let n = 0; n < 3; n++) {
      c.fillStyle = ['#739097', '#5e7f74', '#40634f'][n];
      c.beginPath();
      c.moveTo(0, h);
      for (let i = 0; i <= w + 4; i += 4) {
        const a = az + i / f;
        c.lineTo(
          i,
          sky +
            h *
              (0.056 * n -
                0.131 +
                0.075 * Math.cos(a * 6 + n * 17) +
                0.025 * Math.sin(a * 14 + n) +
                0.004 * Math.sin(i * 405)),
        );
      }
      c.lineTo(w + 8, h);
      c.fill();
    }
    if (d.s > L - 530) rect(gradient(sky, h, '#94bfce', '#225273'), w * 0.33, sky, w, h);
  }
  const first = Math.floor(d.s / 4) * 4;
  for (let j = night ? 115 : 70; j >= -1; j--) {
    const s = first + j * 4,
      dist = venue.open ? s : wrap(s),
      p = point(s);
    const [x, y, k] = project(s),
      [X, Y, K] = project(s + 4);
    const u = Math.round(dist / 4),
      R = p.w;
    if (y < 0 || Y > h * 2.2) continue;
    const band = (a, b, col) =>
      quad(col, [x + k * a, y + 0.45], [x + k * b, y + 0.45], [X + K * b, Y], [X + K * a, Y]);
    band(-R, R, night ? (u % 2 ? '#293044' : '#2c3345') : u % 2 ? '#626461' : '#666764');
    if (night) {
      for (let v of [-6, -3, 3, 6]) band(v - 0.3, v + 0.3, '#adceea18');
      if (u % 3 !== 0) for (let l of [-2.53, 2.53]) band(l, l + 0.14, '#d8dce4');
    } else if (Math.abs(p.k) > 0.01 || u % 3 !== 1)
      band(-0.09, 0.09, Math.abs(p.k) > 0.01 ? '#ed9938' : '#fff9ed');
    const bridge = night && dist > 250 && dist < 1234;
    const tunnel = night && venue.data.tunnels.some(([a, b]) => dist > a - 4 && dist < b + 4);
    for (let side of [-1, 1]) {
      const a = x + side * R * k,
        b = X + side * R * K;
      band(side * (R - 0.48), side * (R - 0.34), '#ecebe6');
      if (night) {
        if (tunnel) {
          quad('#493d42', [a, y], [b, Y], [b, Y - 7.5 * K], [a, y - 7.5 * k]);
          quad(
            '#303248',
            [x - k * R, y - 7.5 * k],
            [x + k * R, y - 7.5 * k],
            [X + K * R, Y - 7.5 * K],
            [X - K * R, Y - 7.5 * K],
          );
          line('#ffc268', 0.12 * k, a, y - 7 * k, b, Y - 7 * K);
        } else if (bridge) {
          let high = (v) =>
            v < 456
              ? 65 + ((v - 250) * 60) / 206
              : v > 1026
                ? 125 - ((v - 1026) * 60) / 206
                : 70 + 55 * ((v - 741) / 285) ** 2;
          const t = x + 11.9 * side * k,
            T = X + 11.9 * side * K,
            v = y - (high(dist) - p.y) * k,
            V = Y - (high(dist + 4) - p.y) * K;
          line('#c2cce8', k * 0.61, t, v, T, V);
          if (u % 4 === 0) {
            line('#adb8ce', 0.16 * k, t, v, t, y);
            rect('#faf7dc', t - 0.46 * k, v - 0.4 * k, 0.92 * k, 0.86 * k);
          }
          if (Math.abs(dist - 456) < 2 || Math.abs(dist - 1026) < 2.01) {
            line('#f5e2da', k * 4.8, t, y + 6 * k, t, y - k * 66);
            for (let r of [31, 59]) line('#dccedf', k * 4, t, y - r * k, x, y - r * k);
          }
        } else if (dist > 1420 && dist < 12900 && u % 5 === 0) {
          const height = (25 + 14 * Math.cos(u * 28) + 16 * (u % 3)) * k;
          c.drawImage(
            sprite(4 + (u % 3)),
            a + side * 16 * k - 13 * k,
            y - height,
            26 * k,
            height + 7 * k,
          );
        }
        if (!tunnel && u % 7 === 0) {
          const P = a - side * 1.65 * k;
          line('#929db6', k * 0.15, a, y, a, y - 8 * k);
          line('#9ea7bc', k * 0.17, a, y - 8 * k, P, y - 8.55 * k);
          const radius = k * 2;
          let g = c.createRadialGradient(P, y - 8.55 * k, 0, P, y - 8.55 * k, radius);
          g.addColorStop(0, '#fff1c6');
          g.addColorStop(0.23, '#ffbc788f');
          g.addColorStop(1, '#ffc37400');
          rect(g, P - radius, y - 10.55 * k, 2 * radius, 2 * radius);
          band(side * (R - 2.44), side * (R - 1.12), '#e7c4923d');
        }
      } else {
        const lakeside = side === 1 && dist > L - 545;
        const bank =
          venue.data.sides[side < 0 ? 0 : 1][
            clamp(Math.floor(s / 16.05), 0, venue.data.sides[0].length - 1)
          ];
        if (!lakeside && u % 2 === 0) {
          const ht = (13 + 3 * Math.cos(u * 916 + side)) * k;
          c.drawImage(
            sprite(Math.abs(u + side) % 4),
            a + side * 4.5 * k - ht * 0.29,
            y - ht + 1.15 * k,
            0.58 * ht,
            ht,
          );
        }
        if (!lakeside && bank > 3) {
          const H = clamp(bank * 0.39, 1.8, 5.6);
          quad(
            u % 2 ? '#62675b' : '#64695b',
            [a, y],
            [b, Y],
            [b + side * 1.3 * K, Y - H * K],
            [a + side * 1.3 * k, y - H * k],
          );
          for (let n = 0.7; n < H; n += 0.69)
            line(
              '#444e43',
              k * 0.046,
              a + (1.3 * side * k * n) / H,
              y - k * n,
              b + (1.3 * side * K * n) / H,
              Y - K * n,
            );
        }
        if (Math.abs(p.k) > 0.009 && Math.sign(p.k) !== side && u % 13 === 0) {
          line('#cf6324', k * 0.13, a, y, a, y - k * 2.65);
          c.fillStyle = '#e87825';
          c.beginPath();
          c.arc(a, y - 2.65 * k, 0.56 * k, 0, 7);
          c.fill();
          c.fillStyle = '#b9caca';
          c.beginPath();
          c.arc(a, y - 2.65 * k, 0.47 * k, 0, 7);
          c.fill();
        }
      }
      const bot = night ? -0.2 : 0.38,
        top = night ? 1.26 : 0.88;
      quad(
        night ? '#414b65' : '#c1c7c3',
        [a, y - bot * k],
        [b, Y - bot * K],
        [b, Y - top * K],
        [a, y - top * k],
      );
      line('#d3d8dc', 0.07 * k, a, y - top * k, b, Y - top * K);
      line('#b5b7bd', 0.115 * k, a, y, a, y - k * (top + 0.15));
      if (u % 2 === 0) rect('#ff9e34', a - k * 0.093, y - k * (top + 0.18), k * 0.186, k * 0.18);
    }
    if ((s === 0 || (venue.open && Math.abs(dist - L) < 2) || u % 287 === 59) && k > 1) {
      const gate = s === 0 || dist >= L - 2;
      for (let i of [-1, 1])
        line('#8e97a3', k * 0.17, x + i * k * R, y, x + i * k * R, y - 7.4 * k);
      line('#8e97a3', k * 0.23, x - k * R, y - k * 6.3, x + k * R, y - k * 6.3);
      rect(
        gate ? '#182039' : night ? '#077451' : '#154f86',
        x - k * 5,
        y - 7.52 * k,
        10 * k,
        2.2 * k,
      );
      c.fillStyle = 'white';
      c.textAlign = 'center';
      c.font = 'bold ' + k * 1.1 + 'px Han, sans-serif';
      c.fillText(
        gate ? (s === 0 ? 'START' : 'FINISH') : '↑　' + street(s + 440)[1] + '　↑',
        x,
        y - k * 6.04,
        k * 9.3,
      );
    }
    for (const [distance, o] of others) if (distance + d.s >= s && distance + d.s < s + 4) car(o);
  }
  car(d);
}
