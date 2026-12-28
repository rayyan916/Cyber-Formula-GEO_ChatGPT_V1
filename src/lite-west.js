// Compact perspective view for devices where WebGL 2 is unavailable.
import { point, wrap, venue, gap, clamp, L } from './race.js';
import { signs } from './hk-landmarks.js';
export function drawWest(c, w, h, d, base, f, hz, proj, quad, others, car, t) {
  const jp = venue.kansai,
    os = venue.id === 'osaka',
    ky = venue.id === 'kyoto',
    sea = venue.sea || jp,
    s0 = wrap(d.s),
    tunnel = (s) => (jp ? os && s >= 64192 && s < 67756 : sea && s > 30505 && s < 35980);
  const rect = (x, y, W, H, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, W, H);
  };
  const line = (a, b, col, size) => {
    c.strokeStyle = col;
    c.lineWidth = Math.max(0.46, size);
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
  };
  const text = (a, v, k, col) => {
    c.fillStyle = col;
    c.font = 'bold ' + k + 'px Han, sans-serif';
    c.textAlign = 'center';
    c.fillText(v, ...a);
  };
  const sky = c.createLinearGradient(0, 0, 0, hz * 1.15);
  (sea ? ['#4c497f', '#d4718d', '#ffbf75'] : ['#2781d5', '#7cc2fd', '#fffaeb']).forEach((k, i) =>
    sky.addColorStop(i * 0.5, k),
  );
  rect(0, 0, w, h, sky);
  const theta = Math.atan2(base.fx, -base.fz),
    angle = theta + 1.93;
  const sun = w / 2 + Math.atan2(-Math.sin(angle), Math.cos(angle)) * f;
  if (sea) {
    const glow = c.createRadialGradient(sun, hz * 0.84, 0, sun, hz * 0.84, hz * 0.86);
    glow.addColorStop(0, '#fffff3');
    glow.addColorStop(0.21, '#fff8b6');
    glow.addColorStop(0.27, '#ffc255bb');
    glow.addColorStop(1, '#ff925300');
    rect(sun - hz, 0, hz * 2, hz * 1.4, glow);
  }
  for (let n = 0; n < 3; n++) {
    c.beginPath();
    c.moveTo(0, hz * 1.4);
    for (let x = 0; x < w + 10; x += 6) {
      const u = theta + x / f;
      c.lineTo(
        x,
        hz *
          (0.79 +
            0.123 * n +
            0.137 * Math.cos(u * 7 + 2 * n) +
            0.036 * Math.cos(u * 34 + n * 15) +
            0.027 * Math.sin(u * 57)),
      );
    }
    c.lineTo(w, hz * 1.4);
    c.closePath();
    c.fillStyle = (sea ? ['#bb7381', '#97647a', '#665570'] : ['#83b9d7', '#5995b6', '#467977'])[n];
    c.fill();
  }
  const water = c.createLinearGradient(0, hz, 0, h);
  water.addColorStop(0, sea ? '#e08e78' : '#69b2d7');
  water.addColorStop(1, sea ? '#342e51' : '#1f5275');
  rect(0, hz * 1.14, w, h, water);
  for (let i = 0; i < 110; i++) {
    let k = ((i * 367.77 + t * 31) % (w * 1.1)) - 20;
    rect(
      k,
      hz * 1.16 + ((i * 189.58) % (0.56 * h)),
      5 + (i % 18),
      0.9,
      sea && Math.abs(k - sun) < hz * 0.76 ? '#ffebad' : '#f7e3f04d',
    );
  }
  if (os ? s0 < 740 || s0 > L - 490 : !jp && sea && s0 > 23000 && s0 < 30480) {
    const x = ((t * 42) % (w + 180)) - 90,
      y = hz * 0.72 - x * 0.045,
      r = w / 625;
    quad(
      '#fff3e6',
      [x - 51 * r, y - 16 * r],
      [x - 40 * r, y - 6 * r],
      [x + 31 * r, y - 7 * r],
      [x + 49 * r, y - 2 * r],
      [x + 31 * r, y + 1],
      [x - 44 * r, y + 2],
    );
    quad(
      '#d4b19f',
      [x + 7 * r, y - 1],
      [x - 16 * r, y + 14 * r],
      [x - 26 * r, y + 15 * r],
      [x - 8 * r, y - 2],
    );
  }
  if (tunnel(s0)) rect(0, 0, w, h, '#192034');
  const first = Math.floor(d.s / 4) * 4;
  const pp = (s, o = 0, z = 0) => {
    const [x, y, k] = proj(s, o);
    return [x, y - z * k];
  };
  const stationSign = [
    [0, venue.name, 'FORMULA GEO'],
    ...(jp
      ? venue.data.sectors.slice(1).map(([s, n]) => [s, n, os ? 'OSAKA' : 'KYOTO'])
      : signs[venue.id]),
  ];
  for (let j = 135; j >= -1; j--) {
    const s = first + j * 4,
      r = wrap(s),
      p = point(s),
      a = p.w,
      b = point(s + 4).w,
      [x, y, k] = proj(s),
      u = pp.bind(null, s),
      v = pp.bind(null, s + 4);
    if (y < 0 || y > h * 4) continue;
    const bridge = jp ? os && r > 41100 && r < 45900 : sea && r > 6890 && r < 10206,
      bore = tunnel(r),
      town = jp
        ? !bore &&
          !bridge &&
          !(
            (os && ((r > 38800 && r < 50440) || (r > 59300 && r < 63500))) ||
            (ky && r > 23072 && r < 23648)
          )
        : sea
          ? r < 2570 || r > 56800 || (r > 37850 && r < 41300) || (r > 25800 && r < 27200)
          : r < 5830 || r > 8110;
    const id = Math.floor(s / 4),
      z = id % 2 === 0;
    const katsura = ky && r > 23295 && r < 23466;
    const bamboo = ky && r > 23655 && r < 24177;
    if (town || bore || (ky && !katsura))
      quad(sea ? '#75616b' : '#8b9397', u(-a * 5), u(a * 5), v(b * 5), v(-b * 5));
    if (town && !bamboo && id % 3 === 0)
      for (const side of [-1, 1]) {
        const historic = ky
          ? r < 1080 || r > 39270 || (r > 5220 && r < 6370)
          : !sea && side < 0 && (r < 32 || (r > 900 && r < 1140) || (r > 3100 && r < 3200));
        const top = ky
          ? 7 + ((id + 22) % 6)
          : historic
            ? 16
            : 16 + ((((id * 3 + side * 17) % 52) + 52) % 52);
        const l = (a + 4) * side,
          W = 13;
        const [x1, y1] = u(l, top),
          [x2, y2] = v(l, top);
        quad(
          historic
            ? r < 32
              ? '#ecd3af'
              : '#ab5340'
            : sea
              ? id % 2
                ? '#926773'
                : '#6a607b'
              : id % 2
                ? '#9caabb'
                : '#bfbab5',
          u(l),
          pp(s + 13, l),
          pp(s + 13, l, top),
          u(l, top),
        );
        if (k > 0.92)
          for (let q = 3; q < top - 1; q += 3.4) {
            quad(
              historic ? '#4e3830' : '#35465c',
              u(l, q),
              pp(s + 11.8, l, q),
              pp(s + 11.8, l, q + 1.84),
              u(l, q + 1.84),
            );
            if (historic) line(u(l, q + 2.1), pp(s + 13, l, q + 2.1), '#fff1d1', k * 0.29);
          }
      }
    if (!jp && sea && (r < 54 || r > L - 55)) {
      const pos = -a - 4;
      for (let i = 0; i < 9; i++) {
        const n = (t) => 0.85 + i * 0.81 + Math.cos(t * 0.073 + i * 0.241) * 0.72;
        quad(
          ['#fca367', '#257674', '#862b35', '#ffcf81'][i % 4],
          u(pos, n(r)),
          v(pos, n(r + 4)),
          v(pos, n(r + 4) + 0.86),
          u(pos, n(r) + 0.86),
        );
      }
    }
    if (jp && k > 0.35 && !bore) {
      for (const side of [-1, 1]) {
        const e = side * (a + 2.4);
        if (bamboo) {
          for (let i = 0; i < 4; i++) {
            let q = e + side * i * 0.83,
              h = 14 + Math.sin(i + id) * 2;
            line(u(q, 0), u(q + 0.52, h), i % 2 ? '#535735' : '#778045', k * 0.158);
            line(u(q, 5.4), u(q + 0.7, h - 1), i % 2 ? '#393d2c' : '#676e30', k * 0.73);
          }
        }
        if (ky && (r < 485 || r > 39530 || (r >= 9990 && r < 11020)) && id % 2 === 0) {
          line(u(e, 1.88), u(e, 2.54), '#fd9a47', k * 0.42);
          line(u(e, 2.03), u(e, 2.47), '#ffe3a2', k * 0.21);
        }
        if (os && ((r > 24783 && r < 25915) || (r > 26970 && r < 27755)) && id % 3 === 0) {
          let m = (((id + side * 2) % 4) + 4) % 4,
            chars = ['道頓堀', 'たこ焼', '大阪', '新世界'][m];
          line(u(e, 2.66), u(e, 11.47), ['#ad174d', '#1e5aa2', '#ce5124', '#4030a1'][m], k * 2.62);
          if (k > 2)
            Array.from(chars).forEach((letter, n) =>
              text(u(e, 8.59 - n * 1.83), letter, k * 1.63, '#fff8d5'),
            );
        }
      }
    }
    if (bore) quad('#212b3c', u(-a, 7.7), u(a, 7.7), v(b, 7.7), v(-b, 7.7));
    quad(
      bore
        ? z
          ? '#444454'
          : '#404558'
        : sea
          ? z
            ? '#68606a'
            : '#655e69'
          : z
            ? '#656d77'
            : '#626974',
      u(-a),
      u(a),
      v(b),
      v(-b),
    );
    if (id % 4 === 0) quad('#fff9dc', u(-0.094), u(0.094), v(0.094), v(-0.094));
    for (const side of [-1, 1]) {
      const e = a * side,
        e1 = b * side;
      line(u(e * 0.91), v(e1 * 0.91), town ? '#ffce56' : '#fef1dd', 0.164 * k);
      quad(
        bore ? (z ? '#a1a29f' : '#8a929d') : z ? (town ? '#d24d39' : '#8f888a') : '#c2bdba',
        u(e),
        v(e1),
        v(e1, bore ? 7.8 : 0.76),
        u(e, bore ? 7.8 : 0.76),
      );
      line(u(e, 0.74), v(e1, 0.74), bore ? '#f6a825' : '#eee8df', k * 0.095);
      if (bore) {
        line(u(e, 4.95), v(e1, 4.95), '#067b70', k * 0.56);
        if (id % 4 === 0) line(u(e * 0.78, 7.64), v(e1 * 0.78, 7.64), '#fff5d2', k * 0.31);
      } else if (id % 9 === 0) {
        line(u(e, 0.6), u(e, 8.45), '#48495b', k * 0.116);
        line(u(e, 8.45), u(e * 0.61, 8.92), '#605965', k * 0.12);
        line(u(e * 0.57, 8.86), u(e * 0.77, 8.75), sea ? '#fff4bf' : '#bfc6d2', k * 0.22);
      }
      if (katsura) {
        line(u(e, 0.28), v(e1, 0.28), '#743721', k * 0.47);
        line(u(e, 1.14), v(e1, 1.14), '#ba7a48', k * 0.18);
        line(u(e, 0.44), u(e, 1.32), '#552816', k * 0.23);
      }
      if (bridge && r < 8953) {
        const Y = (t) =>
          t < 7111
            ? 13 + 119 * clamp((t - 6890) / 221, 0, 1)
            : t > 8488
              ? 132 - 119 * clamp((t - 8488) / 465, 0, 1)
              : 13 + 119 * Math.pow((t - 7799.5) / 688.5, 2);
        line(u(side * 15, Y(r)), v(side * 15, Y(r + 4)), '#5b4450', k * 0.78);
        if (id % 4 === 0) line(u(side * 15, 0.4), u(side * 15, Y(r)), '#574451', k * 0.22);
      }
    }
    if (bridge)
      for (let m of jp ? [44440, 44790] : [7111, 8488, 9614, 10044])
        if (r <= m && m < r + 4) {
          const H = m < 9000 ? 132 : 92;
          for (let a of [-1, 1]) {
            line(u(a * 16, -4), u(a * 16, H), '#8e6a6a', k * 4.25);
            line(u(a * 14, -4), u(a * 14, H), '#ffcc8c', k * 0.59);
            if (m > 9000)
              for (let j = 0; j < 14; j++)
                line(u(a * 16, H - 8 - j * 2.8), pp(s + 24 + j * 11, a * 14), '#ffdeb9', k * 0.26);
            for (let j of [H * 0.3, H * 0.95]) line(u(-16, j), u(16, j), '#a38584', k * 3.8);
          }
        }
    for (const [m, cn, en] of stationSign)
      if (gap(m - r) >= 0 && gap(m - r) < 4 && k > 1) {
        line(u(-a, 7.62), u(a, 7.62), '#393644', k * 0.29);
        rect(
          x - 5.22 * k,
          y - 8.67 * k,
          10.44 * k,
          k * 3.29,
          m ? (ky ? '#1a4992' : '#006e53') : '#153052',
        );
        text(u(0, 6.95), cn, jp ? k * Math.min(1.12, 9.7 / cn.length) : k * 1.12, 'white');
        text(u(0, 5.9), en, k * 0.49, '#f3ffff');
      }
    for (const [distance, o] of others) if (distance + d.s >= s && distance + d.s < s + 4) car(o);
  }
  car(d);
}
