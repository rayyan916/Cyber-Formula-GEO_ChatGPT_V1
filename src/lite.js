import { liteCity } from './lite-city.js';
import { drawTrip } from './lite-trip.js';
import { drawWest } from './lite-west.js';
// Software renderer for devices without WebGL 2. Same lap geometry, opponents,
// collision and timing code as WebGL. Views baked from the actual car meshes.
import { drawJapan } from './lite-japan.js';
import { point, L, wrap, clamp, cars, venue, gap, skins } from './race.js';
import sky from './sky.webp';
import facade from './facade.webp';
import frameTable from './frames.js';
const img = (src) => {
  let a = new Image();
  a.src = src;
  return a;
};
export const photo = (model, az = 45, paint) =>
  frameTable['c' + model + skins(cars[model], paint) + '_' + (((Math.round(az / 22.5) % 16) + 16) % 16)];
// Lowest opaque tyre pixel, by rear view. Both paint schemes share the same mesh.
const rearFoot = {
  r11_1: 0.72515,
  r11_0: 0.7193,
  r11_2: 0.7193,
  r11b_1: 0.72515,
  r11b_0: 0.7193,
  r11b_2: 0.7193,
  r11s_1: 0.72515,
  r11s_0: 0.7193,
  r11s_2: 0.7193,
  r7_0: 0.782,
  r7_1: 0.779,
  r7_2: 0.782,
  r7b_0: 0.782,
  r7b_1: 0.779,
  r7b_2: 0.782,
  r8_0: 0.806,
  r8_1: 0.785,
  r8_2: 0.806,
  r8b_0: 0.815,
  r8b_1: 0.797,
  r8b_2: 0.815,
  r9_0: 0.879,
  r9_1: 0.85,
  r9_2: 0.879,
  r9b_0: 0.774,
  r9b_1: 0.759,
  r9b_2: 0.774,
  r10_0: 0.879,
  r10_1: 0.85,
  r10_2: 0.868,
  r10b_0: 0.894,
  r10b_1: 0.868,
  r10b_2: 0.882,
};
// Normalised positions projected from each model's animated exhaust joints.
const ports = {
  r11_1: [
    [0.80252, 0.62895],
    [0.19748, 0.62895],
  ],
  r11_0: [
    [0.79145, 0.63654],
    [0.19093, 0.59675],
  ],
  r11_2: [
    [0.80907, 0.59675],
    [0.20855, 0.63654],
  ],
  r11b_1: [
    [0.8036, 0.63267],
    [0.1964, 0.63267],
  ],
  r11b_0: [
    [0.79128, 0.6404],
    [0.18867, 0.60032],
  ],
  r11b_2: [
    [0.81133, 0.60032],
    [0.20872, 0.6404],
  ],
  r11s_1: [
    [0.8036, 0.63267],
    [0.1964, 0.63267],
  ],
  r11s_0: [
    [0.79128, 0.6404],
    [0.18867, 0.60032],
  ],
  r11s_2: [
    [0.81133, 0.60032],
    [0.20872, 0.6404],
  ],
  r7b_0: [
    [0.6119, 0.5527],
    [0.3388, 0.5323],
  ],
  r7b_1: [
    [0.6395, 0.5458],
    [0.3628, 0.5458],
  ],
  r7b_2: [
    [0.6614, 0.5323],
    [0.388, 0.5527],
  ],
  r7_0: [
    [0.6119, 0.5527],
    [0.3388, 0.5323],
  ],
  r7_1: [
    [0.6395, 0.5458],
    [0.3628, 0.5458],
  ],
  r7_2: [
    [0.6614, 0.5323],
    [0.388, 0.5527],
  ],
  r8b_0: [
    [0.8998, 0.6893],
    [0.0753, 0.623],
  ],
  r8b_1: [
    [0.9215, 0.6789],
    [0.0785, 0.6789],
  ],
  r8b_2: [
    [0.9247, 0.623],
    [0.1002, 0.6893],
  ],
  r8_0: [
    [0.8997, 0.6651],
    [0.0862, 0.6019],
  ],
  r8_1: [
    [0.9091, 0.6513],
    [0.0909, 0.6513],
  ],
  r8_2: [
    [0.9138, 0.6019],
    [0.1003, 0.665],
  ],
  r9b_0: [
    [0.6811, 0.6357],
    [0.278, 0.6023],
  ],
  r9b_1: [
    [0.7019, 0.6291],
    [0.2981, 0.6291],
  ],
  r9b_2: [
    [0.722, 0.6023],
    [0.3189, 0.6357],
  ],
  r9_0: [
    [0.8928, 0.67],
    [0.081, 0.6038],
  ],
  r9_1: [
    [0.9068, 0.654],
    [0.0932, 0.654],
  ],
  r9_2: [
    [0.919, 0.6038],
    [0.1072, 0.67],
  ],
  r10b_0: [[0.4917, 0.3251]],
  r10b_1: [[0.5, 0.328]],
  r10b_2: [[0.5083, 0.3133]],
  r10_0: [[0.5188, 0.5077]],
  r10_1: [[0.5, 0.5072]],
  r10_2: [[0.4812, 0.4957]],
  r6_0: [
    [0.6293, 0.7466],
    [0.7497, 0.7206],
    [0.394, 0.7625],
    [0.2626, 0.7527],
  ],
  r6_1: [
    [0.6183, 0.7477],
    [0.7447, 0.7298],
    [0.3817, 0.7477],
    [0.2553, 0.7298],
  ],
  r6_2: [
    [0.606, 0.7625],
    [0.7374, 0.7527],
    [0.3707, 0.7466],
    [0.2503, 0.7206],
  ],
  r6b_0: [
    [0.6642, 0.6243],
    [0.8332, 0.643],
    [0.408, 0.6392],
    [0.2247, 0.6797],
  ],
  r6b_1: [
    [0.6292, 0.6274],
    [0.8066, 0.6562],
    [0.3708, 0.6274],
    [0.1934, 0.6562],
  ],
  r6b_2: [
    [0.592, 0.6392],
    [0.7753, 0.6797],
    [0.3358, 0.6243],
    [0.1668, 0.643],
  ],
  r6s_0: [
    [0.6544, 0.5836],
    [0.8666, 0.5927],
    [0.4345, 0.5957],
    [0.2055, 0.6301],
  ],
  r6s_1: [
    [0.611, 0.5862],
    [0.8334, 0.6072],
    [0.389, 0.5862],
    [0.1666, 0.6072],
  ],
  r6s_2: [
    [0.5655, 0.5957],
    [0.7945, 0.6301],
    [0.3456, 0.5836],
    [0.1334, 0.5927],
  ],
  r5_0: [
    [0.8899, 0.611],
    [0.1803, 0.6748],
  ],
  r5_1: [
    [0.8598, 0.6614],
    [0.1402, 0.6614],
  ],
  r5_2: [
    [0.8197, 0.6748],
    [0.1101, 0.611],
  ],
  r5b_0: [
    [0.9003, 0.6253],
    [0.1813, 0.6908],
  ],
  r5b_1: [
    [0.8648, 0.6766],
    [0.1352, 0.6766],
  ],
  r5b_2: [
    [0.8187, 0.6908],
    [0.0997, 0.6253],
  ],
  r5s_0: [
    [0.9112, 0.6402],
    [0.1824, 0.7075],
  ],
  r5s_1: [
    [0.8701, 0.6926],
    [0.1299, 0.6926],
  ],
  r5s_2: [
    [0.8176, 0.7075],
    [0.0888, 0.6402],
  ],
  r3_0: [
    [0.8437, 0.4992],
    [0.2289, 0.5564],
  ],
  r3_1: [
    [0.8098, 0.547],
    [0.1902, 0.547],
  ],
  r3_2: [
    [0.7711, 0.5566],
    [0.1563, 0.4994],
  ],
  r3b_0: [
    [0.9022, 0.4045],
    [0.1979, 0.462],
  ],
  r3b_1: [
    [0.8626, 0.4465],
    [0.1374, 0.4465],
  ],
  r3b_2: [
    [0.8021, 0.462],
    [0.0978, 0.4045],
  ],
  r3s_0: [
    [0.9133, 0.4295],
    [0.2024, 0.4892],
  ],
  r3s_1: [
    [0.8721, 0.4727],
    [0.1279, 0.4727],
  ],
  r3s_2: [
    [0.7976, 0.4892],
    [0.0867, 0.4295],
  ],
  r4_0: [
    [0.6184, 0.5569],
    [0.9434, 0.5063],
    [0.4581, 0.5728],
    [0.1126, 0.5874],
  ],
  r4_1: [
    [0.5814, 0.5897],
    [0.9217, 0.5708],
    [0.4186, 0.5897],
    [0.0783, 0.5708],
  ],
  r4_2: [
    [0.5419, 0.5784],
    [0.8874, 0.5929],
    [0.3816, 0.5625],
    [0.0566, 0.5118],
  ],
  r4b_0: [
    [0.6965, 0.3418],
    [0.9579, 0.2858],
    [0.3969, 0.3656],
    [0.1156, 0.3504],
  ],
  r4b_1: [
    [0.6541, 0.3761],
    [0.933, 0.3397],
    [0.3459, 0.3761],
    [0.067, 0.3397],
  ],
  r4b_2: [
    [0.6026, 0.3714],
    [0.8836, 0.3562],
    [0.3032, 0.3476],
    [0.042, 0.2917],
  ],
  r4s_0: [
    [0.6343, 0.4921],
    [0.8937, 0.4445],
    [0.4456, 0.5065],
    [0.1639, 0.4982],
  ],
  r4s_1: [
    [0.602, 0.5136],
    [0.894, 0.4834],
    [0.398, 0.5136],
    [0.106, 0.4834],
  ],
  r4s_2: [
    [0.5549, 0.5109],
    [0.8392, 0.5026],
    [0.3644, 0.4964],
    [0.1026, 0.4484],
  ],
};
const loaded = {};
function frame(id) {
  return loaded[id] ?? (loaded[id] = img(frameTable[id]));
}
export function software(canvas) {
  const c = canvas.getContext('2d'),
    bg = img(sky),
    tex = img(facade);
  let scale = 1.32,
    showVersion = 0;
  function size() {
    const w = Math.ceil(canvas.clientWidth * scale),
      h = Math.ceil(canvas.clientHeight * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return [w, h];
  }
  function show(id, state) {
    const ver = ++showVersion,
      [w, h] = size(),
      idx = ((Math.round(state.az / 22.5) % 16) + 16) % 16,
      pic = frame(
        'c' +
          id +
          skins(cars[id], state.paint) +
          (state.spiral > 0.45 ? 's' : state.jet > 0.48 ? 'b' : '') +
          '_' +
          idx,
      );
    const back = c.createRadialGradient(w * 0.5, h * 0.6, 0, w * 0.5, h * 0.5, w * 0.63);
    back.addColorStop(0, '#394767');
    back.addColorStop(1, '#060e1e');
    c.fillStyle = back;
    c.fillRect(0, 0, w, h);
    if (!pic.complete) {
      pic.onload = () => {
        if (ver === showVersion) show(id, state);
      };
      return;
    }
    const a = Math.min((w * 0.86) / pic.width, (h * 0.85) / pic.height) * state.zoom;
    c.drawImage(
      pic,
      (w - a * pic.width) * 0.5,
      (h - a * pic.height) * 0.46,
      pic.width * a,
      pic.height * a,
    );
  }
  function draw(r) {
    showVersion++;
    let [w, h] = size(),
      d = r.player,
      base = point(d.s - 8, d.x),
      skyline = h * (venue.hkNew ? 0.307 : 0.354),
      f = Math.min(h * (venue.hkNew ? 0.961 : 1.08), w * 0.78) * (1 - 0.084 * d.flame - 0.041 * d.twist);
    c.fillStyle = '#1a2942';
    c.fillRect(0, 0, w, h);
    const az = (Math.atan2(base.fx, base.fz) / Math.PI) * 0.5;
    if (venue.id === 'hk' && bg.complete) {
      let tw = Math.max(w, h * 2.4),
        tx = az * tw;
      c.drawImage(bg, tx, skyline - h * 0.761, tw, h * 0.86);
      c.drawImage(bg, tx - tw, skyline - h * 0.761, tw, h * 0.86);
      c.drawImage(bg, tx + tw, skyline - h * 0.761, tw, h * 0.86);
    }
    c.fillStyle = '#384353';
    c.fillRect(0, skyline, w, h);
    const first = Math.floor(d.s / 5) * 5;
    const here = point(d.s, d.x),
      aimShift = clamp((base.fz * (here.x - base.x) - base.fx * (here.z - base.z)) / 8, -0.6, 0.6);
    function proj(s, x = 0) {
      const p = point(s, x),
        dx = p.x - base.x,
        dz = p.z - base.z,
        k = f / Math.max(1, s - d.s + 8);
      if (venue.id !== 'hk') {
        const dl = s - d.s + 8;
        const lateral = -base.fz * dx + base.fx * dz;
        return [
          w * 0.5 + (lateral + dl * aimShift) * k,
          skyline + (3.52 + clamp(base.y - p.y + base.slope * dl, -dl * 0.057, dl * 0.057)) * k,
          k,
        ];
      }
      return [w / 2 + (-base.fz * dx + base.fx * dz) * k, skyline + (3.52 + base.y - p.y) * k, k];
    }
    function quad(col, ...v) {
      c.fillStyle = col;
      c.beginPath();
      for (let [x, y] of v) c.lineTo(x, y);
      c.fill();
    }
    let other = r.all
      .filter((o) => o !== d && o.end == null)
      .map((o) => [gap(o.s - d.s), o])
      .filter((a) => a[0] > -2 && a[0] < 380)
      .sort((a, b) => b[0] - a[0]);
    function car(a) {
      const [x, y, k] = proj(d === a ? d.s : d.s + gap(a.s - d.s), a.x),
        name =
          'r' +
          a.model +
          (a.twist > 0.36 ? 's' : (a.car.spiral || a.model >= 7) && a.ext > 0.45 ? 'b' : '') +
          '_' +
          (a.yaw > 0.065 ? 2 : a.yaw < -0.065 ? 0 : 1),
        p = frame(name.replace('r' + a.model, 'r' + a.model + skins(a.car, a.paint))),
        phoenix = a.model === 6,
        anchor = rearFoot[name] ?? (phoenix ? (name.endsWith('_1') ? 0.6693 : 0.678) : 0.74),
        W = k * (a.model >= 7 ? 3.97 : phoenix ? 3.82 : a.model === 5 ? 3.76 : 4.35);
      if (!p.complete || !p.width) return;
      let H = (W * p.height) / p.width;
      c.fillStyle = '#06102b9c';
      c.beginPath();
      c.ellipse(
        x,
        y + H * (a.model >= 7 ? -0.016 : phoenix ? 0.08 : 0.13),
        W * 0.52,
        H * (a.model >= 7 ? 0.13 : phoenix ? 0.12 : 0.23),
        0,
        0,
        Math.PI * 2,
      );
      c.fill();
      c.drawImage(p, x - W / 2, y - H * anchor, W, H);
      if (a.flame < 0.05 || ((phoenix || a.model >= 7) && a.ext <= 0.45)) return;
      const coords = ports[name] || [
        [0.357, 0.646],
        [0.643, 0.646],
      ];
      const ogre = a.model === 4;
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (const [u, v] of coords) {
        const cx = x + (u - 0.5) * W,
          cy = y + H * (v - anchor);
        const radius =
          W * (a.model >= 7 ? 0.086 : phoenix ? 0.073 : ogre ? 0.083 : a.model === 5 ? 0.091 : 0.123);
        let g = c.createRadialGradient(cx, cy, 0, cx, cy, radius);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.27, phoenix ? '#f38eff' : a.twist && ogre ? '#ff819d' : '#55cbff');
        g.addColorStop(1, '#175bcc00');
        c.globalAlpha = a.flame;
        c.fillStyle = g;
        c.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
        if (a.twist > 0.02) {
          c.globalAlpha = 0.9 * a.twist;
          for (let side of [-1, 1]) {
            c.beginPath();
            for (let i = 0; i < 42; i++) {
              let t = i / 42,
                angle = t * 13 - r.t * 14;
              const w = radius * (0.38 + 0.36 * Math.sin(t * Math.PI));
              c.lineTo(
                cx + W * (u - 0.5) * t * 0.24 + side * w * Math.cos(angle),
                cy + t * H * (phoenix ? 0.38 : 0.68) + side * w * 0.42 * Math.sin(angle),
              );
            }
            c.lineWidth = Math.max(0.5, W * 0.011);
            c.strokeStyle = phoenix
              ? side > 0
                ? '#d34bffdc'
                : '#b6faffda'
              : ogre
                ? side > 0
                  ? '#ff436dc7'
                  : '#ffb317b9'
                : side > 0
                  ? '#418cffc0'
                  : '#92fcffce';
            c.stroke();
          }
        }
      }
      c.restore();
    }
    if (venue.metro) return liteCity(c, w, h, d, base, f, skyline, proj, quad, other, car, r.t);
    if (venue.expedition) return drawTrip(c, w, h, d, base, f, skyline, proj, quad, other, car, r.t);
    if (venue.hkNew) return drawWest(c, w, h, d, base, f, skyline, proj, quad, other, car, r.t);
    if (venue.id !== 'hk') return drawJapan(c, w, h, d, base, f, skyline, proj, quad, other, car);
    for (let j = 73; j >= -1; j--) {
      const s = first + j * 5,
        [x, y, k] = proj(s),
        [X, Y, K] = proj(s + 5),
        idx = Math.floor(wrap(s) / 5 + 0.5),
        R = 9.8;
      if (y < 0 || Y > h * 2) continue;
      quad(
        idx % 2 ? '#4f5868' : '#525a6b',
        [x - k * R, y],
        [x + k * R, y],
        [X + K * R, Y],
        [X - K * R, Y],
      );
      if (idx % 2 === 0)
        for (let l of [-4.9, 0, 4.9])
          quad(
            '#c6ced6',
            [x + k * l, y],
            [x + k * (l + 0.11), y],
            [X + K * (l + 0.11), Y],
            [X + K * l, Y],
          );
      for (let sign of [-1, 1]) {
        let p = x + k * R * sign,
          q = X + K * R * sign;
        if (tex.complete && idx % 4 === 0 && !(wrap(s) > 3900 && wrap(s) < 6980 && sign < 0)) {
          const width = k * 16,
            height = k * (21 + ((idx * 73) % 35)),
            sw = tex.width / 4,
            sh = tex.height / 2;
          c.drawImage(
            tex,
            ((idx / 4) % 4) * sw,
            idx % 12 === 0 ? 0 : sh,
            sw,
            sh,
            p + sign * 3 * k - (sign > 0 ? 0 : width),
            y - height,
            width,
            height,
          );
        }
        quad(idx % 3 ? '#0a2748' : '#ff6234', [p, y], [q, Y], [q, Y - K * 1.24], [p, y - k * 1.24]);
        quad('#ced9df', [p, y], [p - 0.21 * sign * k, y], [q - 0.21 * sign * K, Y], [q, Y]);
        c.strokeStyle = '#b2c7e0';
        c.lineWidth = Math.max(0.8, k * 0.049);
        c.beginPath();
        c.moveTo(p, y);
        c.lineTo(p, y - k * 3.1);
        c.lineTo(q, Y - K * 3.1);
        c.stroke();
      }
      for (let [gap, o] of other) if (gap + d.s >= s && gap + d.s < s + 5) car(o);
    }
    car(d);
  }
  return {
    init: async () => {},
    show,
    prepare: async (r) => {
      const ready = [];
      r.all.forEach(({ car: v, model: i, paint }) => {
        for (const tag of v.spiral ? ['', 'b', 's'] : i >= 7 ? ['', 'b'] : [''])
          for (let j = 0; j < 3; j++) {
            const image = frame('r' + i + skins(v, paint) + tag + '_' + j);
            if (image.decode) ready.push(image.decode());
          }
      });
      await Promise.allSettled(ready);
      draw(r);
    },
    draw,
    qualityScale: (x) => (scale = x),
    get scale() {
      return scale;
    },
  };
}
