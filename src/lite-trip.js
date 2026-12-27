import { point, wrap, venue, gap, L } from './race.js';
// Canvas fallback. Project the same centreline, grid and timing on devices without WebGL 2.
export function drawTrip(c, w, h, d, base, f, H, proj, quad, others, car, t) {
  const y = venue.id === 'york',
    j = venue.id === 'seto',
    v = venue.id === 'falls';
  const rect = (x, y, w, h, fill) => {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  };
  const oval = (x, y, w, h, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  };
  const line = (a, b, color, width) => {
    c.strokeStyle = color;
    c.lineWidth = Math.max(0.6, width);
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
  };
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, y ? '#554771' : '#2378b9');
  sky.addColorStop(0.71, y ? '#f69274' : '#a0d4f4');
  sky.addColorStop(1, y ? '#ffcd85' : '#e5f7ff');
  rect(0, 0, w, h, sky);
  rect(0, H, w, h, y ? '#755657' : j ? '#318ea1' : '#a9a35a');
  const sun = w * (0.5 + 0.34 * base.fx);
  oval(sun, H * 0.64, h * 0.06, h * 0.06, y ? '#ffeead' : '#fffced');
  for (let i = 0; i < 27; i++) {
    const x = (i / 21 + 0.25 * base.fz - 0.18) * w,
      r = h * (0.057 + 0.038 * Math.cos(i * 13.85));
    if (y) {
      rect(x, H - r, w * 0.056, r, '#804b44');
      for (let z = 0; z < 4; z++) rect(x + z * w * 0.012, H - r * 0.7, w * 0.006, r * 0.26, '#e79953');
    } else oval(x, H, w * 0.094, r, j ? '#467f5f' : '#697143');
  }
  if (v && d.s > 1500 && d.s < 3850) {
    for (let i = 0; i < 40; i++)
      oval(
        w * 0.23 + Math.sin(i * 9.1) * h * 0.24,
        H - (i % 10) * h * 0.026 + h * 0.04 * Math.sin(t + i),
        w * 0.092,
        h * 0.19,
        '#edfaff25',
      );
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.strokeStyle = 'hsla(' + i * 53 + ',88%,68%,.54)';
      c.lineWidth = h * 0.011;
      c.arc(w * 0.46, H, h * (0.236 - i * 0.011), Math.PI, 2 * Math.PI);
      c.stroke();
    }
  }
  const first = Math.floor(d.s / 4) * 4;
  for (let s = first + 376; s >= first - 4; s -= 4) {
    const r = wrap(s),
      p = point(s),
      q = point(s + 4),
      [x, z, k] = proj(s),
      a = p.w,
      b = q.w,
      i = Math.round(s / 4);
    const br = venue.data.bridges.find((e) => r >= e[0] && r < e[1]),
      stone = y && r >= 1125 && r < 1248;
    const u = (o, h = 0) => [x + o * k, z - h * k],
      U = (o, h = 0) => {
        let [X, Y, K] = proj(s + 4, o);
        return [X, Y - h * K];
      };
    if (!br) quad(y ? '#ad8973' : v ? '#b28250' : '#7c9e61', u(-52), u(52), U(52), U(-52));
    quad(
      stone
        ? i % 2
          ? '#845f4d'
          : '#76574f'
        : y
          ? '#585163'
          : p.spray > 0.3
            ? '#718695'
            : i % 2
              ? '#545f6a'
              : '#56616b',
      u(-a),
      u(a),
      U(b),
      U(-b),
    );
    if (stone)
      for (let q = 0; q < 7; q++)
        line(
          [x - k * a, z + ((U(0)[1] - z) * q) / 7],
          [x + k * a, z + ((U(0)[1] - z) * q) / 7],
          '#463834',
          0.031 * k,
        );
    else if (i % 3 === 0) line(u(0), U(0), '#ffffee', 0.15 * k);
    for (let side of [-1, 1]) {
      const A = a * side,
        B = b * side;
      line(u(A * 0.95), U(B * 0.95), y ? '#ffcf6a' : '#ffffef', 0.14 * k);
      if (j && !br && a < 6.45) line(u(A * 0.83), U(B * 0.83), '#32b6ff', 0.23 * k);
      if (br) {
        const C = v ? '#255b4b' : y ? '#4c4541' : '#d7e4ea';
        line(u(A, 0.64), U(B, 0.64), C, 0.39 * k);
        line(u(A), u(A, 1.3), C, 0.12 * k);
        if (v) {
          line(u(A, 2.95), U(B, 2.95), C, 0.2 * k);
          line(u(A), U(B, 2.95), C, 0.2 * k);
          if (side === 1) for (let j of [1, 2.2]) line(u(A + j), U(B + j), '#221e2d', 0.25 * k);
        }
        if (j && br[2] !== 'arch' && br[2] !== 'box') {
          const span = br[3],
            mid = (br[0] + br[1]) / 2,
            high = span * 0.121,
            peak = Math.abs(r - mid) - span / 2;
          const h = high * (1 - Math.min(1, Math.abs(peak) / (span * 0.51))) ** 1.63 + 5;
          line(u(A + side, 0.64), u(A + side, h), C, 0.13 * k);
          line(u(A + side, h), U(B + side, h), C, 0.64 * k);
          if (Math.abs(peak) < 2) {
            line(u(A + side), u(A + side, high + 5), C, 2.4 * k);
            line(u(A + side, high * 0.3), u(-A - side, high * 0.3), C, 1.7 * k);
          }
        }
      } else if (y || (v && (r < 1150 || r > 11200)) || (j && r > 35000 && r < 36100)) {
        const church = y && r > 724 && r < 851 && side < 0;
        let dh = church ? 33 : stone ? 12 : y ? 9 + Math.cos(i) : 6,
          m = stone ? 1.1 : 2.4;
        let pos = x + (A + side * m) * k;
        rect(
          pos,
          z - dh * k,
          side * k * 8,
          dh * k,
          church ? '#dfbc89' : stone ? '#ecd4a5' : y ? (i % 2 ? '#ac7556' : '#9b5844') : '#e7c194',
        );
        for (let n = 0; n < 3; n++)
          for (let q = 0; q < Math.trunc(dh / 3); q++) {
            rect(
              pos + (n * 2 + 0.33) * side * k,
              z - (q * 3 + 2.42) * k,
              side * k * 1.1,
              1.82 * k,
              church ? '#413947' : y ? '#ffc372' : '#394957',
            );
            if (stone) rect(pos + n * 2 * side * k, z - (q * 3 + 3) * k, 0.19 * k, 3 * k, '#30202b');
          }
      } else if (i % 3 === 0) {
        const X = x + (A + side * 3.4) * k;
        rect(X, z - 6 * k, k * 0.52, k * 6, '#594531');
        oval(X, z - k * 7, k * (v ? 5 : 3.1), k * (v ? 1.97 : 3.32), v ? '#576334' : '#386336');
      }
    }
    if (Math.abs(gap(s)) < 2 || (venue.open && Math.abs(s - L) < 2)) {
      for (let q = 0; q < 16; q++)
        rect(x - k * a + (q * k * a) / 8, z, (a * k) / 8, 0.49 * k, q % 2 ? '#272732' : '#fff');
    }
    for (const [dist, o] of others) if (dist + d.s >= s && dist + d.s < s + 4) car(o);
  }
  car(d);
}
