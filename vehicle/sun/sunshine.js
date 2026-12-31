import * as T from 'three';
import {
  sampleCarBody,
  pi,
  Z,
  add,
  material,
  paint,
  group,
  mesh,
  box,
  ball,
  cyl,
  hoop,
  rod,
  pipe,
  slab,
  side,
  face,
  reverse,
  grid,
  loft,
  weldSeam,
  spun,
  bore,
  twin,
  compact,
  mix,
  at,
  surf,
  sheet,
  V3,
  seam,
  stamp,
  hinge,
  smooth,
  skin,
  tau,
  V,
  X,
  Y,
  UP,
  mul,
  lim,
  both,
} from './geometry.js';
// SUNSHINE   +Z is the nose. See README.md for controls and build notes.
const E = [0, 0, 0],
  down = [0, -1, 0],
  back = [0, 0, -1],
  negX = [-1, 0, 0];
const profile = (a, z) => {
  let l = 0,
    h = 1;
  for (let i = 0; i < 15; i++) {
    let t = (l + h) / 2;
    if (at(a, t)[0] < z) l = t;
    else h = t;
  }
  return at(a, (l + h) / 2);
};
// Hand-drawn markings  share one removable print layer.
function graphics(race) {
  const c = document.createElement('canvas');
  c.width = c.height = 2048;
  const ctx = c.getContext('2d'),
    map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const ink = material('Screen printed graphics', 0xfffaff, 0.115, 0.56, {
    map,
    alphaTest: 0.28,
    alphaToCoverage: false,
    polygonOffset: true,
    polygonOffsetFactor: -0.9,
    polygonOffsetUnits: -1,
  });
  const fields = {},
    grey = '#a39baa',
    cold = '#a3a5b2',
    ice = '#687886',
    silver = '#bebeba';
  const patch = (name, x, y, w, h, draw) => {
    fields[name] = [x, y, w, h];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / 100, h / 100);
    draw();
    ctx.restore();
  };
  const path = (P, color = grey, sz = 0) => {
    ctx.beginPath();
    for (let [x, y] of P) ctx.lineTo(x, y);
    if (sz) {
      ctx.strokeStyle = color;
      ctx.lineWidth = sz;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.closePath();
      ctx.fill();
    }
  };
  const txt = (s, x, y, w, h, col = grey, weight = 740, font = 'Detail', slant = 0) => {
    ctx.save();
    ctx.fillStyle = col;
    ctx.font = weight + ' 100px ' + font + ', sans-serif';
    let m = ctx.measureText(s);
    ctx.translate(x, y + h);
    ctx.scale(w / m.width, h / (m.actualBoundingBoxAscent || 74));
    ctx.transform(1, 0, -slant, 1, 0, 0);
    ctx.fillText(s, 0, 0);
    ctx.restore();
  };
  const navy = '#06142d',
    red = '#f1410d',
    orange = '#ffb312',
    white = '#ffffff';
  patch('roundel', 10, 10, 652, 429, () => {
    txt('07', 2, 5, 85, 87, navy, 935, 'Race', 0.154);
    path(
      [
        [79, 96],
        [95, 96],
        [97, 88],
        [81, 88],
      ],
      red,
    );
  });
  patch('whiteNo', 700, 10, 632, 417, () => txt('07', 2, 6, 84, 86, white, 925, 'Race', 0.155));
  patch('sun', 1371, 10, 638, 452, () => {
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * 0.337;
      const pol = (v, w) => [
        50 + 36 * v * Math.sin(a) + w * Math.cos(a),
        63 - 50 * v * Math.cos(a) + w * Math.sin(a),
      ];
      path(
        [pol(0.71, -3.65), pol(1.05 + (i % 2 === 0 ? 0.146 : 0), 0), pol(0.71, 3.65)],
        i % 2 === 0 ? red : orange,
      );
    }
    ctx.beginPath();
    ctx.ellipse(50, 63, 21.5, 29, 0, Math.PI, 2 * Math.PI);
    ctx.fillStyle = orange;
    ctx.fill();
    path(
      [
        [1, 68],
        [99, 68],
        [82, 79],
        [18, 79],
      ],
      red,
    );
    path(
      [
        [21, 84],
        [79, 84],
        [50, 98],
      ],
      navy,
    );
  });
  for (const [k, col] of [navy, white].entries())
    patch(k ? 'sunshineW' : 'sunshine', 12, 489 + k * 282, 2024, 261, () => {
      txt('SUNSHINE', 1, 5, 95, 89, col, 893, 'Race', 0.177);
    });
  patch('crew', 10, 1070, 1412, 222, () => {
    txt('SOLAR   RACING', 3, 5, 93, 85, white, 820, 'Detail', 0.09);
  });
  patch('type', 1450, 1074, 568, 240, () => {
    txt('07', 2, 4, 91, 87, red, 880, 'Detail', 0.128);
  });
  patch('warning', 12, 1345, 733, 172, () => {
    path(
      [
        [3, 85],
        [8, 6],
        [14, 85],
      ],
      red,
      2,
    );
    txt('INTAKE', 20, 8, 74, 45, navy, 840);
    path(
      [
        [21, 64],
        [94, 64],
        [94, 74],
        [21, 74],
      ],
      red,
    );
  });
  patch('micro', 792, 1341, 1222, 153, () => {
    txt('SUNSHINE   //   07', 1, 8, 95, 80, navy, 850, 'Race', 0.134);
  });
  patch('tyre', 10, 1550, 1952, 210, () => txt('SOLAR', 1, 5, 94, 83, '#dcd8ce', 880, 'Detail', 0.15));
  patch('team', 15, 1802, 1232, 207, () => {
    txt('GEO', 1, 6, 28, 84, navy, 924, 'Race', 0.155);
    path(
      [
        [33, 91],
        [36, 5],
        [39, 5],
        [36, 91],
      ],
      red,
    );
    txt('MOTORSPORT', 41, 16, 56, 66, navy, 850, 'Detail', 0.09);
  });
  patch('insignia', 1312, 1776, 689, 235, () => {
    txt('曦 晴', 2, 6, 92, 82, navy, 855, 'PaintHan', 0.137);
  });
  const D = (g, id, F, n = 14, k = 9, offset = Y, lift = 0.0038) => {
    if (race) {
      n = Math.ceil(n * 0.6);
      k = Math.ceil(k * 0.53);
    }
    const [x, y, w, h] = fields[id];
    const o = grid(g, ink, n, k, (u, v) => add(F(u, v), mul(offset, lift)));
    const uv = o.geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (x + w * uv.getX(i)) / 2048, 1 - (y + h * (1 - uv.getY(i))) / 2048);
    return o;
  };
  D.ink = ink;
  return D;
}
const signpow = (a, b) => Math.sign(a) * Math.pow(Math.abs(a), b);
const FX = 1.205,
  RX = 1.327,
  FR = 0.291,
  RR = 0.45,
  RZ = -1.883;
function lacquer(race) {
  const M = {
    shell: paint('Pearl white', 0xfffdf5, 0.455, 0.259),
    metal: paint('Platinum gurneys', 0xd7e0ed, 0.61, 0.273),
    blue: paint('Midnight enamel', 0x10254b, 0.526, 0.242),
    lower: paint('Night blue', 0x081329, 0.519, 0.247),
    gold: paint('Dawn lacquer', 0xffb310, 0.473, 0.228),
    foil: paint('Ferric gold trim', 0xf3a235, 0.75, 0.19),
    daylight: material('Daytime lighting', 0xfdf7ce, 0.21, 0.122, {
      emissive: 0xffba39,
      emissiveIntensity: 1.55,
    }),
    glow: material('Power rail', 0x1cd7ee, 0.281, 0.173, {
      emissive: 0x0be1ff,
      emissiveIntensity: 0.863,
    }),
    flare: material('Sunlit filaments', 0xff9b13, 0.12, 0.19, {
      emissive: 0xff7213,
      emissiveIntensity: 2.63,
      transparent: true,
      opacity: 0.938,
      depthWrite: false,
    }),
    cyan: paint('Turquoise chine', 0x16d4ea, 0.41, 0.178),
    tyre: material('Slick rubber', 0x101116, 0.069, 0.499),
    edge: material('Sidewall', 0x191a21, 0.17, 0.461),
    carbon: material('Graphite', 0x1d2129, 0.334, 0.417),
    dark: material('Machined gunmetal', 0x41414e, 0.684, 0.324),
    gap: material('Joint', 0x0e1018, 0.274, 0.46),
    black: material('Aperture', 0x03040a, 0.058, 0.522),
    nickel: material('Nickel', 0xb1c1d3, 0.864, 0.246),
    chrome: material('Polished lip', 0xe8f6ff, 0.893, 0.173),
    bronze: material('Bronze titanium', 0x917161, 0.781, 0.242),
    violet: material('Tempered nozzle', 0x565780, 0.713, 0.247),
    rim: paint('Forged gold', 0xffb835, 0.725, 0.23),
    red: paint('Exhaust fairing', 0xd3270a, 0.604, 0.24),
    amber: paint('Amber rim', 0xec6309, 0.534, 0.211),
    led: material('Head lamp', 0xabfcff, 0.355, 0.133, { emissive: 0x7be6ff }),
    ruby: paint('Tail light', 0xc01117, 0.425, 0.188),
    lens: material('Projector glass', 0x1981c8, 0.184, 0.098, {
      transparent: true,
      opacity: 0.53,
      depthWrite: false,
      side: T.FrontSide,
    }),
    glass: material('Blue cockpit glazing', 0x00445e, 0.366, 0.083, {
      transparent: true,
      opacity: 0.822,
      depthWrite: false,
      side: T.FrontSide,
    }),
    seat: material('Blue bucket seat', 0x092047, 0.227, 0.487),
    trim: material('Instrument display', 0x0ebfe6, 0.256, 0.39, {
      emissive: 0x0fbfe4,
      emissiveIntensity: 0.52,
    }),
    core: material('Turbine annulus', 0x192640, 0.467, 0.27, { emissive: 0x29ccff }),
    arc: material('Helix light', 0x0085e6, 0.12, 0.34, {
      emissive: 0x2fcaff,
      emissiveIntensity: 2.5,
      transparent: true,
      opacity: 0.619,
      depthWrite: false,
    }),
    mist: material('Exhaust envelope', 0x1246ff, 0.13, 0.31, {
      emissive: 0x0c5bfc,
      emissiveIntensity: 1.9,
      transparent: true,
      opacity: 0.079,
      depthWrite: false,
    }),
    hot: material('Plasma filament', 0x87ffff, 0.06, 0.26, {
      emissive: 0x7ff6ff,
      emissiveIntensity: 3.9,
      transparent: true,
      opacity: 0.91,
      depthWrite: false,
    }),
  };
  M.cyan.emissive.setHex(0x006889);
  M.cyan.emissiveIntensity = 0.23;
  M.ruby.emissive.setHex(0xe00b22);
  if (race) {
    M.edge = M.tyre;
    M.bronze = M.dark;
    M.violet = M.dark;
    M.foil = M.rim;
    M.trim = M.cyan;
    M.gap = M.black;
    M.chrome = M.nickel;
    M.lower = M.blue;
    M.metal = M.shell;
    M.foil = M.rim;
    for (const m of Object.values(M)) if (m.isMeshPhysicalMaterial) m.clearcoat = 0;
  }
  return M;
}
export function createSunshine({ merge = true, race = false } = {}) {
  return sampleCarBody(race, () => {
    const model = group(null, 'Sunshine'),
      M = lacquer(race),
      D = graphics(race);
    const rig = { wheels: [], steering: [], nozzles: [], motion: [], lamps: [] };
    // Keep the display/game transform independent from air suspension.
    const cradle = hinge(rig, model, 'Airborne', [0, 0.34, 0], (b, a, c, t, l, d) => {
      return [
        [0.224 * d * l, 0.82 * l, 0],
        [-0.032 * l, 0.48 * d * l, -0.164 * d * l],
      ];
    });
    for (const part of [driveline, chassis, cockpit, foreplane, sidepods, rear, boosters])
      part(cradle, M, D, rig, race);
    if (merge) {
      const keep = new Set([
        ...rig.wheels.map((w) => w.group),
        ...rig.steering.map((w) => w.group),
        ...rig.motion.map((o) => o.h),
      ]);
      model.updateMatrixWorld(true);
      for (const p of [...rig.lamps, ...rig.nozzles]) {
        const v = p.parent.localToWorld(V(...p.pt));
        while (!keep.has(p.parent) && p.parent !== model) p.parent = p.parent.parent;
        p.pt = p.parent.worldToLocal(v).toArray();
      }
      compact(model, keep);
    }
    function animate({
      distance = 0,
      steer = 0,
      extension = 0,
      aero = 0,
      headlights = false,
      spiral = 0,
      phase = 0,
      lift = 0,
      fanPhase = 0,
      suction = 0,
    } = {}) {
      const b = lim(extension),
        a = smooth(aero),
        c = smooth(spiral) * smooth(b, 0.76, 1);
      rig.suction = lim(suction);
      rig.lift = lim(lift);
      rig.bank = T.MathUtils.clamp(steer / 0.26, -1, 1);
      rig.progress = b;
      rig.boost = smooth(b, 0.3, 1);
      rig.spiral = c;
      rig.turn = T.MathUtils.clamp(steer, -0.26, 0.26) * (1 - 0.77 * smooth(b, 0.07, 0.71));
      for (const p of rig.wheels) p.group.rotation.x = distance / p.radius;
      for (const p of rig.steering) p.group.rotation.y = p.sign * p.ratio * rig.turn;
      for (const { h, fn, origin } of rig.motion) {
        const [delta, rot, sc] = fn(b, a, c, phase, rig.lift, rig.bank, fanPhase);
        h.position.set(...add(origin, delta));
        if (rot) h.rotation.set(...rot);
        if (sc) h.scale.set(...sc);
      }
      M.led.emissiveIntensity = headlights ? 4.8 : 0.14;
      M.ruby.emissiveIntensity = 0.67 + rig.boost * 0.57;
      M.core.emissiveIntensity = 0.003 + 1.328 * smooth(b, 0.66, 1) + c * 2.85;
    }
    animate();
    return { model, animate, rig, materials: M };
  });
}
// Each upright translates its own axle to the origin before yaw and roll.
function wheel(g, M, rig, race, tag, i, D) {
  const front = i < 2,
    r = front ? FR : RR,
    w = front ? 0.171 : 0.269;
  const p = [front ? FX : RX, r, [1.872, 1.241, RZ][i]],
    key = ['Fore_', 'Tandem_', 'Rear_'][i] + tag;
  const kn = group(g, 'Upright_' + key, p);
  if (front) rig.steering.push({ group: kn, sign: tag === 'L' ? 1 : -1, ratio: i ? 0.702 : 1 });
  const t = group(kn, 'Wheel_' + key);
  rig.wheels.push({ group: t, radius: r });
  const profile = (mat, pts, n = 64) =>
    spun(
      t,
      mat,
      E,
      pts.map(([x, y]) => [x, y * r]),
      X,
      n,
    );
  const tire = [
    [-w, 0.691],
    [-w - 0.009, 0.819],
    [-w - 0.008, 0.901],
    [-w + 0.004, 0.949],
    [-w + 0.02, 0.985],
    [-w + 0.045, 0.997],
    [0, 1],
    [w - 0.045, 0.997],
    [w - 0.02, 0.985],
    [w - 0.004, 0.957],
    [w + 0.008, 0.929],
    [w + 0.011, 0.838],
    [w + 0.007, 0.779],
    [w, 0.693],
    [-w, 0.691],
  ];
  const d = front ? 0.0045 : 0.0075;
  profile(M.tyre, [...tire.slice(0, 6), [-d, 1]]);
  profile(M.tyre, [[d, 1], ...tire.slice(7)]);
  profile(M.amber, [
    [-d, 1],
    [d, 1],
  ]);
  if (!race)
    for (let k = 0; k < 2; k++) {
      D(
        t,
        'tyre',
        (u, v) => {
          const a = k * pi + (u - 0.5) * (tag === 'L' ? 1 : -1) * 0.924,
            rad = r * (0.822 + 0.104 * v);
          return [w + 0.011, rad * Math.cos(a), -rad * Math.sin(a)];
        },
        22,
        3,
        X,
        0.0018,
      );
    }
  if (!race)
    for (const a of [0.79, 0.86, 0.91]) hoop(t, M.edge, [w + 0.009, 0, 0], r * a, 0.0021, X, 64, 4);
  profile(M.chrome, [
    [w - 0.042, 0.751],
    [w, 0.762],
    [w + 0.012, 0.741],
    [w + 0.01, 0.715],
    [w - 0.002, 0.665],
    [w - 0.102, 0.657],
    [-w, 0.643],
    [-w + 0.002, 0.723],
    [w - 0.042, 0.751],
  ]);
  profile(M.rim, [
    [w, 0.69],
    [w + 0.012, 0.716],
    [w + 0.014, 0.732],
    [w + 0.01, 0.75],
  ]);
  cyl(t, M.gap, [w - 0.1, 0, 0], r * 0.676, 0.084, X, 48);
  cyl(t, M.dark, [w - 0.067, 0, 0], r * 0.55, 0.027, X, 40);
  hoop(t, M.nickel, [w - 0.051, 0, 0], r * 0.426, r * 0.026, X, 46);
  if (!race)
    for (let i = 0; i < 28; i++)
      cyl(
        t,
        M.black,
        [w - 0.052, r * 0.486 * Math.cos((i * pi) / 14), r * 0.486 * Math.sin((i * pi) / 14)],
        r * 0.021,
        0.003,
        X,
        6,
      );
  box(t, M.bronze, [w - 0.051, 0, r * 0.505], [0.042, r * 0.37, r * 0.155], 0.015);
  const K = 7;
  for (let j = 0; j < K; j++) {
    const a = (j * tau) / K;
    const F = (u, v) => {
      const theta =
        a +
        0.176 * u +
        0.071 * Math.sin(u * 3.31) +
        (v - 0.5) * (0.166 + 0.215 * (1 - u) + 0.308 * u ** 5);
      const rr = r * (0.17 + 0.525 * u);
      return [
        w + r * (0.019 - 0.034 * Math.sin(u * pi) + 0.038 * Math.sin(v * pi)),
        rr * Math.cos(theta),
        rr * Math.sin(theta),
      ];
    };
    sheet(t, M.rim, 8, 4, F, [-r * 0.092, 0, 0], X, M.bronze);
    if (!race) {
      seam(t, M.chrome, (u) => F(u, 0.13), r * 0.009, 9);
      seam(t, M.dark, (u) => F(0.53 + 0.439 * u, 0.465 + 0.035 * u), r * 0.017, 8);
    }
  }
  cyl(t, M.chrome, [w - 0.016, 0, 0], r * 0.218, r * 0.17, X, 36);
  cyl(t, M.blue, [w + 0.011, 0, 0], r * 0.166, 0.023, X, 28);
  cyl(t, M.nickel, [w + 0.024, 0, 0], r * 0.101, 0.014, X, 6);
  cyl(t, M.carbon, [w + 0.032, 0, 0], r * 0.057, 0.004, X, 10);
  if (!race)
    for (let j = 0; j < 5; j++)
      cyl(
        t,
        M.chrome,
        [w + 0.024, Math.cos((j * tau) / 5) * r * 0.137, Math.sin((j * tau) / 5) * r * 0.137],
        r * 0.024,
        0.007,
        X,
        7,
      );
}
function controlArm(g, M, p, q, r = 0.025, metal = M.carbon) {
  rod(g, metal, p, q, r, 12, r * 0.8);
  rod(g, M.dark, p, mix(p, q, 0.14), r * 1.15);
  rod(g, M.dark, mix(p, q, 0.91), q, r);
}
const narrow = (b) => smooth(b, 0.08, 0.86);
function driveline(root, M, D, rig, race) {
  twin(root, 'Wishbones', (g, s, tag) => {
    const track = hinge(rig, g, 'Track_' + tag, E, (b) => [[-0.535 * narrow(b), 0, 0]]);
    const rods = hinge(rig, g, 'Links_' + tag, E, (b) => [E, E, [1 - 0.522 * narrow(b), 1, 1]]);
    for (let i = 0; i < 3; i++) wheel(i < 2 ? track : g, M, rig, race, tag, i, D);
    for (const z of [1.872, 1.241]) {
      const y = 0.272;
      cyl(track, M.dark, [1.018, y, z], 0.091, 0.114, X);
      for (const dy of [-0.064, 0.062]) {
        for (const dz of [-1, 1])
          controlArm(
            rods,
            M,
            [0.109, 0.272 + dy * 1.23, z + dz * (dy > 0 ? 0.321 : 0.373)],
            [1.028, y + dy, z],
            dy > 0 ? 0.022 : 0.02,
          );
      }
      controlArm(rods, M, [0.171, 0.329, z + 0.035], [1.004, 0.238, z - 0.117], 0.013, M.dark);
    }
    cyl(g, M.dark, [1.098, 0.45, RZ], 0.156, 0.144, X);
    for (let dy of [-1, 1]) {
      for (let dz of [-1, 1])
        controlArm(
          g,
          M,
          [0.201, 0.32 + dy * 0.114, RZ + 0.567 * dz],
          [1.135, 0.425 + dy * 0.11, RZ + 0.065 * dz],
          0.035,
          dy > 0 ? M.bronze : M.carbon,
        );
    }
    rod(g, M.dark, [0.12, 0.343, RZ], [1.201, 0.45, RZ], 0.052);
    for (let j = 0; j < 4; j++)
      rod(g, M.nickel, [0.89 + j * 0.022, 0.43, RZ], [0.902 + j * 0.022, 0.431, RZ], 0.067);
  });
}
// Hull stations are [longitudinal position, half beam, sheer, crown].
// The upper arc is analytic so the graphic, trims and seals follow the paint exactly.
function arch(rows) {
  return (u, v) => {
    const [z, w, y, h] = at(rows, v),
      a = u * 1.518;
    return [Math.sin(a) * w, y + (h - y) * Math.cos(a), z];
  };
}
function shell(g, m, rows, n = 34, k = 42) {
  const F = arch(rows);
  grid(g, m, n, k, (u, v) => F(u * 2 - 1, v), true);
  return F;
}

// Analytic crown. Rows contain z, width, belt height, crown, offset,
// and skirt depth. Reuse its parameterisation to paint flowing stripes.
function crown(g, m, rows, nu = 28, nv = 39, underside = m, well = false) {
  const f = (u, v) => {
    const [z, w, y, top, x] = at(rows, v),
      a = u * 1.562;
    const d = well
      ? smooth(z, -0.62, -0.08) *
        (1 - smooth(z, 1.56, 2.38)) *
        (1 - smooth(Math.abs(u), 0.359, 0.612)) *
        0.136
      : 0;
    return [x + w * Math.sin(a), y + (top - y) * Math.cos(a) - d, z];
  };
  const belly = (u, v) => {
    const [z, w, y, top, x, depth] = at(rows, v),
      a = u * 1.562;
    return [x + w * Math.sin(a), y - depth * Math.cos(a) + (top - y) * 0.008796, z];
  };
  const rev = rows[0][0] < rows.at(-1)[0];
  grid(g, m, nu, nv, (u, v) => f(2 * u - 1, v), rev);
  grid(g, underside, (nu / 2) | 0, nv, (u, v) => belly(2 * u - 1, v), !rev);
  for (const k of [0, 1])
    grid(g, m, nu, 1, (u, v) => mix(f(u * 2 - 1, k), belly(u * 2 - 1, k), v), Boolean(k) === rev);
  return f;
}
function enamel(g, m, F, u1, u2, lo = 0, hi = 1, r = 0.0031, n = 36) {
  if (
    !m.clearcoat &&
    (m.name.includes('lacquer') || m.name.includes('Amber') || m.name.includes('enamel'))
  )
    r += 0.002;
  const coord = (q, t) => (typeof q === 'function' ? q(t) : q);
  return grid(g, m, 6, n, (u, v) => {
    const a = coord(u1, v) * (1 - u) + coord(u2, v) * u;
    return add(F(a, lo + v * (hi - lo)), [Math.sin(a * 1.53) * r, Math.cos(a * 1.53) * r, 0]);
  });
}
function chassis(root, M, D, rig, race) {
  const g = group(root, 'Monocoque');
  skin(g, M.carbon, 32, [
    [-2.806, 0.309, 0.401, 0.118, 0, 0.39],
    [-2.286, 0.285, 0.514, 0.211, 0, 0.48],
    [-1.58, 0.29, 0.573, 0.217, 0, 0.54],
    [-0.654, 0.291, 0.59, 0.22, 0, 0.59],
    [0.12, 0.288, 0.468, 0.206, 0, 0.61],
    [0.906, 0.266, 0.312, 0.176, 0, 0.64],
    [1.845, 0.23, 0.166, 0.133, 0, 0.64],
    [2.375, 0.195, 0.121, 0.112, 0, 0.71],
    [2.96, 0.171, 0.08, 0.102, 0, 0.74],
    [3.32, 0.16, 0.009, 0.068, 0, 0.91],
  ]);
  skin(g, M.blue, 42, [
    [-2.84, 0.452, 0.215, 0.054],
    [-2.498, 0.435, 0.553, 0.127],
    [-1.036, 0.447, 0.602, 0.257],
    [-0.36, 0.453, 0.557, 0.275],
    [0.48, 0.382, 0.439, 0.246],
    [1.32, 0.322, 0.305, 0.154],
    [2.256, 0.295, 0.206, 0.128],
    [2.971, 0.23, 0.114, 0.122],
    [3.327, 0.218, 0.019, 0.053],
  ]);
  slab(
    g,
    M.lower,
    both([
      [0, 3.396],
      [0.079, 3.201],
      [0.223, 2.38],
      [0.236, 1.77],
      [0.352, 0.72],
      [0.736, 0.33],
      [1.12, -0.534],
      [1.026, -1.42],
      [0.783, -2.116],
      [0.726, -2.79],
      [0, -2.692],
    ]),
    0.072,
    0.043,
    0.012,
  );
  for (let i = -4; i <= 4; i++) {
    const r = Math.abs(i) * 0.163;
    side(
      g,
      i % 2 ? M.lower : M.carbon,
      [
        [-1.69, 0.097],
        [-2.155, 0.392],
        [-2.831 + 0.173 * r, 0.326],
        [-2.898 + 0.193 * r, 0.078],
        [-2.63, 0.045],
        [-1.979, 0.054],
      ],
      i * 0.173 - 0.013,
      0.026,
      0.004,
    );
  }
  twin(g, 'Keel', (p, s) => {
    const P = surf([
      [
        [0.19, 0.168, 1.537],
        [0.305, 0.146, 0.885],
        [0.52, 0.118, 0.332],
        [0.843, 0.112, -0.26],
        [1, 0.155, -1.395],
        [0.78, 0.145, -2.181],
      ],
      [
        [0.204, 0.116, 1.537],
        [0.367, 0.085, 0.885],
        [0.678, 0.073, 0.332],
        [1, 0.074, -0.26],
        [1.166, 0.104, -1.282],
        [0.792, 0.11, -2.239],
      ],
      [
        [0.197, 0.095, 1.536],
        [0.393, 0.082, 0.884],
        [0.735, 0.081, 0.332],
        [1.068, 0.097, -0.26],
        [1.204, 0.135, -1.282],
        [0.775, 0.125, -2.246],
      ],
    ]);
    sheet(p, M.blue, 30, 10, P, [0, -0.041, 0], Y, M.carbon);
    seam(p, M.foil, (u) => P(u, 0.93), 0.009, 28);
    side(
      p,
      M.blue,
      [
        [3.347, 0.171],
        [3.335, 0.081],
        [3.192, 0.062],
        [2.58, 0.105],
        [2.273, 0.274],
        [2.653, 0.323],
      ],
      0.001,
      0.032,
      0.006,
    );
  });
}
function cockpit(root, M, D, rig, race) {
  const g = group(root, 'FlightDeck');
  // The nose breaks into a dark, thin lower shell and a single pearl bonnet.
  const S = crown(
    g,
    M.shell,
    [
      [-2.646, 0.348, 0.516, 0.568, 0, 0.074],
      [-2.162, 0.527, 0.556, 0.688, 0, 0.133],
      [-1.34, 0.573, 0.557, 0.846, 0, 0.149],
      [-0.714, 0.526, 0.55, 0.918, 0, 0.138],
      [-0.186, 0.48, 0.519, 0.854, 0, 0.143],
      [0.587, 0.408, 0.475, 0.72, 0, 0.152],
      [1.223, 0.341, 0.411, 0.612, 0, 0.091],
      [1.941, 0.271, 0.364, 0.514, 0, 0.087],
      [2.414, 0.227, 0.332, 0.467, 0, 0.082],
      [2.888, 0.16, 0.292, 0.399, 0, 0.061],
      [3.232, 0.072, 0.264, 0.307, 0, 0.032],
      [3.366, 0.009, 0.244, 0.25, 0, 0.009],
    ],
    60,
    113,
    M.metal,
    true,
  );
  const windRows = [
    [-0.655, 0.067, 0.871, 0.889],
    [-0.457, 0.256, 0.789, 0.998],
    [-0.21, 0.331, 0.684, 1.044],
    [0.108, 0.353, 0.579, 1.053],
    [0.605, 0.326, 0.537, 0.981],
    [1.203, 0.282, 0.471, 0.808],
    [1.746, 0.207, 0.445, 0.661],
    [2.154, 0.124, 0.443, 0.541],
    [2.389, 0.035, 0.465, 0.472],
    [2.412, 0.003, 0.466, 0.468],
  ];
  const glass = arch(windRows);
  grid(g, M.glass, 48, 72, (u, v) => glass(2 * u - 1, v), true);
  // Tinted bottom and seat lie under the transparent upper shell.
  const inside = arch(
    windRows.map(([z, w, y, h]) => [z, w * 0.997, y, Math.min(h - 0.003, y + 0.101)]),
  );
  grid(g, M.seat, 38, 77, (u, v) => inside(2 * u - 1, v), true);
  if (!race) {
    box(g, M.carbon, [0, 0.788, 0.058], [0.33, 0.326, 0.124], 0.047, [-0.264, 0, 0]);
    box(g, M.dark, [0, 0.914, 0.058], [0.193, 0.149, 0.139], 0.051, [-0.264, 0, 0]);
    box(g, M.edge, [0, 0.806, 0.721], [0.293, 0.061, 0.118], 0.026, [0.129, 0, 0]);
    box(g, M.trim, [0, 0.817, 0.665], [0.157, 0.034, 0.027], 0.007);
    box(g, M.dark, [0, 0.792, 0.543], [0.226, 0.074, 0.053], 0.023, [-0.395, 0, 0]);
    box(g, M.glow, [0, 0.799, 0.512], [0.08, 0.031, 0.013], 0.001);
    for (let i = -4; i <= 4; i++)
      ball(g, i % 3 ? M.glow : M.red, [i * 0.015, 0.839, 0.713], 0.005, 0.004, 0.006, 8);
    for (let s of [-1, 1]) {
      box(g, M.foil, [s * 0.107, 0.815, 0.161], [0.042, 0.193, 0.041], 0.007, [-0.27, 0, s * 0.153]);
      box(g, M.blue, [s * 0.204, 0.72, 0.233], [0.074, 0.159, 0.383], 0.034);
      box(g, M.black, [s * 0.118, 0.788, 0.553], [0.049, 0.135, 0.071], 0.023, [-0.245, 0, 0.1 * s]);
    }
  }
  for (let s of [-1, 1]) {
    const rail = (t) => glass(s, t);
    seam(g, M.blue, rail, 0.028, 55);
    seam(g, M.foil, (t) => add(rail(t), [s * 0.013, 0.005, 0]), 0.0145, 54);
    seam(g, M.cyan, (t) => add(rail(t), [s * 0.003, 0.019, 0]), 0.007, 56);
    enamel(
      g,
      M.blue,
      S,
      (t) => s * (0.148 + 0.672 * t ** 1.3),
      (t) => s * (0.747 + 0.225 * t),
      0.142,
      0.965,
      0.0048,
      60,
    );
    enamel(
      g,
      M.gold,
      S,
      (t) => s * (0.167 + 0.683 * t ** 1.28),
      (t) => s * (0.55 + 0.415 * t),
      0.142,
      0.965,
      0.008,
      58,
    );
    enamel(
      g,
      M.amber,
      S,
      (t) => s * (0.178 + 0.686 * t ** 1.28),
      (t) => s * (0.301 + 0.648 * t),
      0.143,
      0.965,
      0.0111,
      56,
    );
    enamel(
      g,
      M.foil,
      S,
      (t) => s * (0.773 - 0.091 * Math.sin(pi * t)),
      (t) => s * (0.994 - 0.014 * t),
      0.109,
      0.464,
      0.0134,
      33,
    );
    seam(g, M.blue, (t) => S(s * (0.55 + 0.44 * t), 0.314 - 0.026 * t), 0.004, 10);
  }
  D(g, 'roundel', (u, v) => S((u - 0.5) * 0.753, 0.805 - v * 0.067), 20, 20, Y, 0.004);
  D(g, 'sun', (u, v) => S((u - 0.5) * 0.746, 0.881 - 0.063 * v), 19, 15, Y, 0.003);
  seam(g, M.dark, (t) => S(0, 0.886 + 0.111 * t), 0.0028, 12);
  const hood = crown(
    g,
    M.blue,
    [
      [-2.603, 0.037, 0.657, 0.703, 0, 0.041],
      [-1.797, 0.299, 0.704, 0.974, 0, 0.139],
      [-1.074, 0.328, 0.755, 1.075, 0, 0.178],
      [-0.571, 0.293, 0.785, 1.142, 0, 0.137],
      [-0.336, 0.243, 0.883, 1.124, 0, 0.099],
      [-0.207, 0.185, 0.947, 1.066, 0, 0.063],
      [-0.127, 0.059, 1.034, 1.053, 0, 0.015],
    ],
    30,
    37,
  );
  for (let s of [-1, 1])
    enamel(
      g,
      M.gold,
      hood,
      (t) => s * (0.09 + 0.83 * t),
      (t) => s * (0.355 + 0.637 * t),
      0.037,
      0.829,
      0.004,
      30,
    );
  // Split antenna with a small camera in the brow.
  side(
    g,
    M.gold,
    [
      [-1.859, 0.844],
      [-1.839, 1.035],
      [-1.304, 1.196],
      [-0.832, 1.303],
      [-0.393, 1.237],
      [-0.204, 1.109],
      [-0.503, 1.002],
    ],
    -0.038,
    0.076,
    0.019,
  );
  side(
    g,
    M.blue,
    [
      [-1.544, 1.036],
      [-0.819, 1.255],
      [-0.46, 1.203],
      [-0.793, 1.131],
    ],
    -0.061,
    0.122,
    0.003,
  );
  skin(g, M.shell, 26, [
    [-1.119, 1.226, 0.02, 0.018],
    [-0.745, 1.239, 0.069, 0.083],
    [-0.41, 1.208, 0.073, 0.074],
    [-0.122, 1.151, 0.053, 0.041],
    [-0.046, 1.142, 0.032, 0.027],
  ]);
  cyl(g, M.blue, [0, 1.14, -0.041], 0.026, 0.018, Z, 22);
  ball(g, M.glow, [0, 1.14, -0.031], 0.019, 0.019, 0.008);
  twin(g, 'Visor', (q, s, tag) => {
    const p = [0.553, 0.731, 0.38];
    rod(q, M.blue, [0.319, 0.566, 0.287], p, 0.022, 10, 0.014);
    skin(q, M.blue, 20, [
      [0.25, 0.737, 0.05, 0.024, 0.551],
      [0.266, 0.739, 0.071, 0.036, 0.549],
      [0.378, 0.731, 0.077, 0.054, 0.555],
      [0.528, 0.716, 0.036, 0.023, 0.545],
      [0.57, 0.711, 0.006, 0.005, 0.54],
    ]);
    ball(q, M.chrome, [0.552, 0.739, 0.258], 0.056, 0.026, 0.015);
    pipe(
      q,
      M.foil,
      [
        [0.62, 0.742, 0.299],
        [0.628, 0.746, 0.38],
        [0.543, 0.715, 0.56],
      ],
      0.011,
      true,
    );
    // Narrow, faceted cheek lights.
    const A = (u, v) =>
      S(0.589 + 0.19 * v + (0.268 - 0.171 * v) * u, 0.593 + 0.315 * v + 0.019 * u * (1 - v));
    grid(q, M.blue, 9, 26, (u, v) => add(A(u, v), [0.019, 0.007, 0]));
    const B = (u, v) => add(A(0.15 + 0.675 * u, 0.06 + 0.855 * v), [0.023, 0.008, 0]);
    grid(q, M.led, 7, 30, B);
    seam(q, M.daylight, (t) => B(0.92, t), 0.008, 28);
    rig.lamps.push({
      parent: q,
      pt: add(B(0.53, 0.73), [0.009, 0, 0.018]),
      size: 0.297,
      color: 0xbbf8ff,
    });
  });
}

// Lower carbon bridge, deployable split flaps and two floating lamp pods.
function foreplane(root, M, D, rig, race) {
  // A nested lance telescopes through the end of the original central keel.
  const tip = hinge(rig, root, 'Needle', [0, 0.229, 2.845], (b) => {
    const k = narrow(b);
    return [[0, -0.012 * k, 0.225 * k], E, [0.56 + 0.44 * k, 0.45 + 0.55 * k, 0.42 + 0.58 * k]];
  });
  const bladeN = crown(
    tip,
    M.shell,
    [
      [2.76, 0.097, 0.283, 0.341, 0, 0.057],
      [2.86, 0.126, 0.28, 0.361, 0, 0.067],
      [3.036, 0.117, 0.26, 0.329, 0, 0.054],
      [3.264, 0.085, 0.231, 0.289, 0, 0.052],
      [3.532, 0.046, 0.204, 0.244, 0, 0.032],
      [3.735, 0.003, 0.177, 0.182, 0, 0.005],
    ],
    28,
    32,
    M.blue,
  );
  for (const d of [-1, 1]) {
    enamel(
      tip,
      M.gold,
      bladeN,
      (t) => d * (0.345 + 0.248 * t),
      (t) => d * 0.951,
      0.11,
      0.976,
      0.004,
      26,
    );
    seam(tip, M.blue, (t) => bladeN(d * 0.99, t), 0.008, 24);
  }
  seam(tip, M.dark, (t) => bladeN(0, t), 0.003, 24);
  twin(root, 'Foredeck', (mount, s, tag) => {
    const span = hinge(rig, mount, 'Span_' + tag, E, (b) => [E, E, [1 - 0.453 * narrow(b), 1, 1]]);
    const g = hinge(rig, mount, 'Prow_' + tag, [1.211, 0.238, 2.201], (b) => {
      const k = narrow(b);
      return [
        [-0.535 * k, 0, 0.037 * k],
        [0, -0.163 * k, 0],
        [1 - 0.135 * k, 1, 1 + 0.24 * k],
      ];
    });
    const K = surf([
      [
        [0.028, 0.137, 2.966],
        [0.431, 0.138, 2.833],
        [0.806, 0.163, 2.736],
        [1.121, 0.158, 2.787],
        [1.271, 0.137, 2.932],
      ],
      [
        [0.048, 0.218, 2.667],
        [0.427, 0.197, 2.545],
        [0.794, 0.224, 2.454],
        [1.117, 0.221, 2.451],
        [1.295, 0.179, 2.514],
      ],
      [
        [0.116, 0.165, 2.342],
        [0.418, 0.149, 2.285],
        [0.772, 0.185, 2.171],
        [1.119, 0.126, 2.22],
        [1.28, 0.133, 2.294],
      ],
    ]);
    sheet(span, M.blue, 33, 12, K, [0, -0.061, 0], Y, M.lower);
    seam(span, M.foil, (u) => K(u, 0.031), 0.011, 31);
    grid(span, M.carbon, 24, 4, (u, v) => add(K(0.22 + 0.719 * u, 0.43 + 0.285 * v), [0, 0.003, 0]));
    const skid = surf([
      [
        [1.062, 0.084, 2.728],
        [1.272, 0.079, 3.151],
        [1.448, 0.071, 3.267],
      ],
      [
        [0.995, 0.09, 2.54],
        [1.265, 0.137, 2.886],
        [1.486, 0.092, 2.998],
      ],
      [
        [0.998, 0.118, 2.317],
        [1.219, 0.159, 2.379],
        [1.503, 0.111, 2.479],
      ],
      [
        [1.076, 0.134, 2.203],
        [1.289, 0.157, 2.244],
        [1.477, 0.121, 2.129],
      ],
    ]);
    sheet(g, M.lower, 14, 24, skid, [0, -0.046, 0], Y, M.blue);
    seam(g, M.cyan, (t) => skid(0.998, t), 0.0085, 23);
    grid(g, M.gold, 5, 21, (u, v) => add(skid(1 - (0.207 * u + 0.01) * v, v), [0, 0.003, 0]));
    const flank = surf([
      [
        [1.284, 0.092, 3.106],
        [1.278, 0.273, 2.651],
        [1.222, 0.433, 2.259],
      ],
      [
        [1.386, 0.079, 3.204],
        [1.409, 0.281, 2.697],
        [1.39, 0.449, 2.228],
      ],
      [
        [1.441, 0.072, 3.235],
        [1.46, 0.269, 2.744],
        [1.425, 0.409, 2.222],
      ],
    ]);
    sheet(g, M.blue, 20, 7, flank, [0, -0.048, -0.008], Y);
    grid(g, M.carbon, 11, 6, (u, v) => add(flank(0.256 + 0.65 * u, 0.225 + 0.603 * v), [0, 0.003, 0]));
    seam(g, M.amber, (t) => flank(t, 0.99), 0.011, 22);
    const blade = hinge(rig, span, 'FrontFlap_' + tag, [0.317, 0.291, 2.558], (b, a, c) => {
      let m = Math.max(a, smooth(b, 0.051, 0.77));
      return [
        [0, 0.087 * m - 0.073 * narrow(b), -0.118 * m],
        [0.184 * m - 0.16 * narrow(b), 0, 0.052 * m],
      ];
    });
    for (let i = 0; i < 2; i++) {
      const h = i ? 0.16 : 1.168;
      rod(span, M.dark, [h, 0.185, 2.56], [h, 0.468, 2.385], 0.026);
      cyl(span, M.nickel, [h, 0.347, 2.445], 0.034, 0.058, X);
    }
    const flap = surf([
      [
        [0.082, 0.253, 2.841],
        [0.417, 0.257, 2.693],
        [0.806, 0.305, 2.588],
        [1.063, 0.346, 2.648],
        [1.288, 0.388, 2.746],
      ],
      [
        [0.125, 0.298, 2.66],
        [0.444, 0.319, 2.527],
        [0.808, 0.378, 2.412],
        [1.066, 0.432, 2.449],
        [1.266, 0.451, 2.478],
      ],
      [
        [0.174, 0.304, 2.514],
        [0.496, 0.322, 2.351],
        [0.804, 0.358, 2.241],
        [1.055, 0.398, 2.228],
        [1.256, 0.43, 2.266],
      ],
    ]);
    sheet(blade, M.shell, 32, 14, flap, [0, -0.033, 0], Y, M.metal);
    seam(blade, M.blue, (t) => flap(t, 0.997), 0.01, 30);
    grid(blade, M.gold, 26, 4, (u, v) => add(flap(u, 0.021 + v * (0.017 + 0.149 * u)), [0, 0.003, 0]));
    seam(blade, M.dark, (t) => flap(t, 0.828), 0.003, 27);
    if (s > 0) D(blade, 'roundel', (u, v) => flap(0.464 + 0.234 * u, 0.19 + 0.565 * v), 16, 10);
    else D(blade, 'sunshine', (u, v) => flap(0.806 - u * 0.58, 0.316 + v * 0.296), 28, 7);
    const canard = hinge(rig, g, 'Canard_' + tag, [1.229, 0.476, 2.295], (b, a, c) => {
      let k = Math.max(a * 0.692, 0.23 * smooth(b, 0.067, 0.91));
      return [
        [0.038 * k, 0.064 * k, -0.078 * k],
        [0.089 * k, -0.024 * k, 0.101 * k],
      ];
    });
    // The pods cantilever out over each leading tyre, leaving both hubs open.
    const A = crown(
      canard,
      M.shell,
      [
        [1.357, 0.021, 0.639, 0.679, 1.215, 0.024],
        [1.59, 0.094, 0.634, 0.749, 1.219, 0.036],
        [1.928, 0.157, 0.611, 0.786, 1.243, 0.025],
        [2.149, 0.172, 0.507, 0.718, 1.257, 0.073],
        [2.351, 0.18, 0.435, 0.625, 1.297, 0.114],
        [2.617, 0.159, 0.355, 0.511, 1.346, 0.108],
        [2.943, 0.078, 0.261, 0.343, 1.41, 0.054],
        [3.139, 0.004, 0.191, 0.2, 1.445, 0.007],
      ],
      32,
      50,
      M.metal,
    );
    for (let t of [-1, 1]) {
      enamel(
        canard,
        M.gold,
        A,
        (a) => t * (0.098 + 0.69 * a ** 1.93),
        (a) => t * (0.613 + 0.331 * a ** 1.35),
        0,
        0.932,
        0.0039,
      );
      enamel(
        canard,
        M.amber,
        A,
        (a) => t * (0.484 + 0.418 * a ** 1.5),
        (a) => t * (0.61 + 0.339 * a ** 1.5),
        0,
        0.901,
        0.007,
      );
    }
    enamel(
      canard,
      M.blue,
      A,
      (t) => -0.18 + 0.126 * t,
      (t) => 0.181 - 0.133 * t,
      0,
      0.632,
      0.006,
    );
    seam(canard, M.cyan, (t) => A(0, t * 0.492), 0.006, 24);
    for (let k = 0; k < 3; k++) {
      let f = 0.304 + k * 0.047;
      grid(canard, M.gap, 10, 3, (u, v) =>
        add(A(-0.465 + 0.93 * u, f + 0.017 * v + 0.03 * Math.abs(u - 0.5)), [0, 0.011, 0]),
      );
      seam(
        canard,
        M.nickel,
        (t) => add(A(-0.463 + 0.926 * t, f + 0.019 + 0.031 * Math.abs(t - 0.5)), [0, 0.011, 0]),
        0.0039,
        11,
      );
    }
    const light = (u, v) =>
      A(
        (0.5 - u) * (0.612 + 0.201 * Math.sin(pi * v) - 0.313 * v),
        0.544 + 0.423 * v - 0.067 * (2 * u - 1) ** 2 * (1 - 0.5 * v),
      );
    const L = (u, v) => add(light(u, v), [(0.5 - u) * 0.013, 0.011, 0.002]);
    grid(canard, M.blue, 18, 24, L);
    for (let side of [0, 1]) seam(canard, M.led, (t) => L(side, t), 0.009, 26);
    for (let k = 0; k < 3; k++) {
      const a = 0.132 + 0.21 * k;
      grid(canard, M.trim, 11, 6, (u, v) =>
        add(L(0.116 + 0.768 * u, a + 0.174 * v), [0, 0.004, 0.006]),
      );
      seam(
        canard,
        M.led,
        (t) => add(L(0.18 + 0.64 * t, a + 0.104), [0, 0.006, 0.009]),
        0.01 - k * 0.001,
        10,
      );
    }
    grid(canard, M.lens, 20, 22, (u, v) =>
      add(L(u, v), [0, 0.007 + 0.014 * Math.sin(u * pi) * Math.sin(v * pi), 0.013]),
    );
    rig.lamps.push({
      parent: canard,
      pt: add(L(0.51, 0.43), [0, 0.03, 0.044]),
      size: 0.592,
      color: 0x78edff,
    });
    const winglet = surf([
      [
        [1.439, 0.128, 3.154],
        [1.484, 0.162, 2.706],
        [1.496, 0.153, 2.257],
      ],
      [
        [1.433, 0.197, 3.039],
        [1.51, 0.226, 2.559],
        [1.533, 0.31, 2.069],
      ],
      [
        [1.43, 0.229, 3.024],
        [1.52, 0.25, 2.492],
        [1.561, 0.497, 1.944],
      ],
    ]);
    sheet(g, M.blue, 20, 8, winglet, [-0.021, 0, 0], X, M.foil);
    grid(g, M.gold, 18, 4, (u, v) => add(winglet(u, 0.698 + 0.302 * v), [0.003, 0, 0]));
    seam(g, M.amber, (t) => winglet(t, 1), 0.0065, 17);
    D(g, 'crew', (u, v) => winglet(0.661 + s * (u - 0.5) * 0.383, 0.276 + 0.36 * v), 18, 6, X, 0.003);
  });
}

// Midship ducts. Radius is expressed as a function of angle so the duct,
// rolled rim, throat and mesh are all scribed from one closed section.
function sidepods(root, M, D, rig, race) {
  twin(root, 'Shoulder', (g, s, tag) => {
    const panel = crown(
      g,
      M.shell,
      [
        [-1.724, 0.356, 0.448, 0.687, 0.833, 0.194],
        [-1.331, 0.501, 0.468, 0.723, 0.81, 0.207],
        [-1.042, 0.554, 0.501, 0.723, 0.793, 0.239],
        [-0.603, 0.489, 0.485, 0.71, 0.771, 0.236],
        [-0.249, 0.435, 0.449, 0.697, 0.727, 0.252],
        [0.078, 0.391, 0.435, 0.652, 0.671, 0.24],
        [0.204, 0.322, 0.413, 0.63, 0.648, 0.247],
        [0.324, 0.254, 0.437, 0.596, 0.654, 0.208],
      ],
      36,
      51,
      M.blue,
    );
    const F = (a, r, t) => {
      const y = signpow(Math.sin(a), 0.634),
        x = signpow(Math.cos(a), 0.672);
      return [
        0.693 + r * (0.244 * x * (1 - 0.114 * y) - 0.038 * y) - 0.022 * t,
        0.408 + 0.205 * y * r + 0.025 * x * r + 0.004 * t,
        0.597 - y * 0.089 + x * 0.014 - t,
      ];
    };
    const path = (mat, profile) => {
      const o = grid(g, mat, 50, profile.length - 1, (u, v, i, j) => F(u * tau, ...profile[j]));
      weldSeam(o, 50, profile.length - 1);
    };
    path(M.shell, [
      [1.124, 0.402],
      [1.088, 0.228],
      [1.054, 0.065],
      [1.023, 0.024],
      [0.963, -0.004],
      [0.889, -0.004],
    ]);
    path(M.gold, [
      [0.921, -0.005],
      [0.873, -0.01],
      [0.828, -0.006],
      [0.784, 0.013],
      [0.765, 0.023],
    ]);
    path(M.gap, [
      [0.774, 0.018],
      [0.752, 0.047],
      [0.686, 0.152],
      [0, 0.168],
    ]);
    path(M.black, [
      [0.733, 0.054],
      [0, 0.066],
    ]);
    for (let k = -6; k <= 6; k++) {
      let x = k / 9.18,
        h = Math.sqrt(0.701 ** 2 - x * x) * 0.91;
      const P = (t) => [
        0.69 + 0.242 * x - 0.037 * t,
        0.408 + 0.206 * t + 0.025 * x,
        0.552 - 0.089 * t + 0.014 * x,
      ];
      rod(g, M.dark, P(-h), P(h), 0.0032, 6);
    }
    for (const a of [-0.358, -0.087, 0.186, 0.421]) {
      const P = (t) => [
        0.69 + 0.242 * t - 0.037 * a,
        0.408 + 0.203 * a + 0.025 * t,
        0.557 - 0.088 * a + 0.014 * t,
      ];
      rod(g, M.carbon, P(-0.672), P(0.674), 0.007, 7);
    }
    const sill = surf([
      [
        [0.597, 0.192, 0.748],
        [0.862, 0.214, 0.687],
        [1.061, 0.144, 0.014],
        [1.23, 0.131, -0.656],
        [1.455, 0.132, -1.47],
      ],
      [
        [0.622, 0.168, 0.786],
        [0.941, 0.219, 0.696],
        [1.102, 0.182, 0.014],
        [1.36, 0.196, -0.798],
        [1.55, 0.222, -1.422],
      ],
      [
        [0.668, 0.144, 0.792],
        [0.979, 0.174, 0.67],
        [1.164, 0.164, 0.013],
        [1.416, 0.164, -0.84],
        [1.565, 0.109, -1.429],
      ],
    ]);
    sheet(g, M.blue, 30, 8, sill, [0, -0.074, 0], Y, M.carbon);
    grid(g, M.gold, 30, 4, (u, v) => add(sill(u, 0.761 + v * 0.232), [0, 0.003, 0]));
    seam(g, M.red, (u) => sill(u, 1), 0.01, 28);
    const cove = surf([
      [
        [0.95, 0.196, 0.448],
        [1.125, 0.144, -0.121],
        [1.425, 0.128, -0.996],
        [1.459, 0.151, -1.381],
      ],
      [
        [0.907, 0.419, 0.483],
        [1.118, 0.341, -0.032],
        [1.331, 0.301, -0.808],
        [1.418, 0.381, -1.276],
      ],
      [
        [0.862, 0.57, 0.324],
        [1.053, 0.578, -0.106],
        [1.278, 0.62, -0.779],
        [1.33, 0.669, -1.19],
      ],
    ]);
    sheet(g, M.blue, 21, 10, cove, [-0.112, 0.002, 0], X);
    grid(g, M.gold, 26, 6, (u, v) =>
      add(cove(u, 0.85 - 0.619 * u + v * (0.052 + 0.33 * u)), [0.005, 0, 0]),
    );
    grid(g, M.amber, 26, 4, (u, v) => add(cove(u, 0.857 - 0.65 * u + v * 0.111 * u), [0.008, 0, 0]));
    D(
      g,
      'sunshineW',
      (u, v) => cove(0.251 + s * 0.257 * (u - 0.5), 0.285 + 0.172 * v + 0.047 * (u - 0.5) * s),
      32,
      6,
      X,
      0.008,
    );
    enamel(
      g,
      M.blue,
      panel,
      (a) => 0.345 + 0.343 * a,
      (a) => 0.479 + 0.447 * a,
      0.116,
      0.865,
      0.0065,
      30,
    );
    enamel(
      g,
      M.gold,
      panel,
      (a) => 0.407 + 0.328 * a,
      (a) => 0.47 + 0.442 * a,
      0.116,
      0.865,
      0.009,
      30,
    );
    D(g, 'warning', (u, v) => panel(0.281 * (u - 0.5) * s, 0.909 - 0.054 * v), 15, 4, Y, 0.006);
    const pos = [0.763, 0.685, -0.328];
    const p = group(g, 'Induction', pos);
    const halo = hinge(rig, p, 'LiftRing_' + tag, [0, 0.052, 0], (b, a, c, t, l) => [
      E,
      E,
      Array(3).fill(0.0001 + l + 0.95 * rig.suction),
    ]);
    hoop(halo, M.glow, [0, 0.058, 0], 0.266, 0.013, Y, 58);
    cyl(p, M.gap, E, 0.287, 0.043, Y, 54);
    cyl(p, M.blue, [0, 0.019, 0], 0.273, 0.041, Y, 54);
    hoop(p, M.rim, [0, 0.042, 0], 0.247, 0.018, Y, 54);
    const rim = hinge(rig, p, 'Intake_' + tag, E, (b, a, c, t, l, d) => {
      const k = smooth(b, 0.15, 0.8);
      return [
        [0, 0.075 * k + 0.015 * c + 0.082 * rig.suction + (0.103 - s * d * 0.025) * l, 0],
        [0, -0.55 * k, -s * d * l * 0.174],
      ];
    });
    const rotor = hinge(rig, rim, 'Compressor_' + tag, E, (b, a, c, t, l, d, f) => [
      E,
      [0, -b * 1.1 - t * 2 - f, 0],
    ]);
    // The fan exhaust stays attached to the undertray during banking.
    const vent = group(g, 'LiftVent', [0.763, 0.105, -0.328]);
    cyl(vent, M.gap, E, 0.212, 0.07, Y, 32);
    hoop(vent, M.foil, [0, -0.033, 0], 0.194, 0.013, Y, 36);
    const wake = hinge(rig, vent, 'LiftFlow_' + tag, [0, -0.03, 0], (b, a, c, t, l, d, f) => {
      const k = 0.0001 + 0.9999 * l;
      return [E, [0, f * 0.5, 0], [k, k * (1 - s * d * 0.22), k]];
    });
    for (let i = 0; i < 3; i++) {
      grid(wake, M.arc, 30, 3, (u, v) => {
        const phi = (i * tau) / 3 + u * 5 + 0.204 * v,
          r = 0.131 + 0.075 * u;
        return [r * Math.cos(phi), -0.032 - 0.345 * u, r * Math.sin(phi)];
      });
    }
    cyl(wake, M.mist, [0, -0.209, 0], 0.228, 0.351, Y, 32, 0.132);
    hoop(wake, M.glow, [0, -0.045, 0], 0.163, 0.013, Y, 38);
    hoop(rim, M.core, [0, 0.058, 0], 0.199, 0.011, Y, 38);
    cyl(p, M.gap, [0, 0.022, 0], 0.194, 0.058, Y, 46);
    cyl(rim, M.gap, [0, 0.042, 0], 0.215, 0.024, Y, 46);
    for (let l = 0; l < 12; l++) {
      let a = (tau * l) / 12;
      const W = (u, v) => {
        let f = a + 0.815 * u + 0.397 * v,
          r = 0.038 + 0.151 * u;
        return [Math.sin(f) * r, 0.062 + 0.024 * v, Math.cos(f) * r];
      };
      sheet(rotor, l % 2 ? M.nickel : M.bronze, 7, 3, W, [0, -0.009, 0]);
      const stud = (r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
      rod(rim, M.dark, stud(0.201, -0.072), stud(0.234, 0.057), 0.013, 8);
    }
    hoop(rim, M.cyan, [0, 0.069, 0], 0.178, 0.009, Y, 54);
    hoop(rim, M.shell, [0, 0.06, 0], 0.214, 0.023, Y, 54);
    cyl(rotor, M.dark, [0, 0.07, 0], 0.068, 0.044, Y, 32);
    ball(rotor, M.rim, [0, 0.093, 0], 0.057, 0.029, 0.057, 20);
    cyl(rotor, M.blue, [0, 0.121, 0], 0.021, 0.009, Y, 6);
  });
}

// The rear apron has a separate reverse face, brake bar, centre lamp,
// open diffuser tunnels, and six running lights at each fender.
function rear(root, M, D, rig, race) {
  const g = group(root, 'Afterbody');
  const deck = crown(
    g,
    M.shell,
    [
      [-2.894, 0.191, 0.491, 0.529, 0, 0.056],
      [-2.786, 0.462, 0.513, 0.602, 0, 0.073],
      [-2.233, 0.851, 0.533, 0.738, 0, 0.103],
      [-1.765, 1.173, 0.539, 0.743, 0, 0.173],
      [-1.195, 1.146, 0.494, 0.727, 0, 0.16],
      [-0.655, 0.638, 0.412, 0.631, 0, 0.16],
    ],
    46,
    36,
    M.blue,
  );
  skin(g, M.lower, 32, [
    [-2.935, 0.465, 0.156, 0.071, 0, 0.49],
    [-2.865, 0.461, 0.383, 0.096, 0, 0.58],
    [-2.674, 0.424, 0.769, 0.161, 0, 0.58],
    [-2.491, 0.43, 1.075, 0.18, 0, 0.61],
    [-2.25, 0.408, 1.212, 0.139, 0, 0.68],
  ]);
  skin(g, M.blue, 24, [
    [-2.923, 0.487, 0.196, 0.059],
    [-2.824, 0.543, 0.299, 0.082],
    [-2.364, 0.648, 0.345, 0.129],
    [-1.06, 0.76, 0.334, 0.171],
  ]);
  const A = (u, v) => {
    const t = u * 2 - 1;
    return [0.866 * t, 0.443 + 0.041 * v + 0.12 * t * t, -2.962 + 0.385 * t * t + 0.004 * v];
  };
  sheet(g, M.gap, 50, 5, (u, v) => add(A(u, v), [0, (v - 0.5) * 0.069, 0.023]), [0, 0, 0.068], back);
  sheet(g, M.ruby, 54, 4, A, [0, 0, 0.041], back, M.red);
  seam(g, M.ruby, (t) => add(A(t, 0.47), [0, 0, -0.01]), 0.008, 43);
  face(
    g,
    M.blue,
    [
      [-0.235, 0.451],
      [0.235, 0.451],
      [0.18, 0.56],
      [0.075, 0.615],
      [-0.075, 0.615],
      [-0.18, 0.56],
    ],
    -2.983,
    0.168,
    0.012,
  );
  for (let i = 0; i < 5; i++) {
    const sz = 0.149 - 0.0067 * i * i;
    box(g, M.ruby, [0, 0.486 + i * 0.024, -3.004], [sz * 1.98, 0.017, 0.024], 0.005);
  }
  box(g, M.foil, [0, 0.453, -3.003], [0.364, 0.012, 0.02], 0.004);
  D(g, 'crew', (u, v) => [0.263 - 0.526 * u, 0.275 + 0.068 * v, -2.879], 22, 6, back, 0.005);
  box(g, M.gap, [0, 0.309, -2.83], [0.649, 0.122, 0.089], 0.014);
  twin(g, 'Tail', (p, s, tag) => {
    const nose = crown(
      p,
      M.shell,
      [
        [-2.751, 0.122, 0.476, 0.554, 1.435, 0.121],
        [-2.634, 0.247, 0.512, 0.761, 1.364, 0.19],
        [-2.415, 0.314, 0.661, 0.914, 1.326, 0.132],
        [-2.168, 0.317, 0.859, 0.999, 1.322, 0.044],
        [-1.873, 0.32, 0.916, 1.038, 1.327, 0.021],
        [-1.553, 0.332, 0.831, 0.946, 1.33, 0.047],
        [-1.294, 0.317, 0.599, 0.809, 1.319, 0.113],
        [-0.902, 0.222, 0.46, 0.697, 1.302, 0.162],
        [-0.476, 0.131, 0.362, 0.525, 1.264, 0.081],
        [-0.181, 0.036, 0.281, 0.306, 1.189, 0.024],
      ],
      36,
      58,
      M.metal,
    );
    enamel(
      p,
      M.blue,
      nose,
      (u) => 0.007 + 0.563 * u,
      (u) => 0.724 - 0.066 * u,
      0.008,
      0.991,
      0.006,
    );
    enamel(
      p,
      M.gold,
      nose,
      (u) => 0.007 + 0.563 * u,
      (u) => 0.685 - 0.088 * u,
      0.008,
      0.952,
      0.009,
    );
    enamel(
      p,
      M.amber,
      nose,
      (u) => 0.535 + 0.04 * u,
      (u) => 0.682 - 0.088 * u,
      0.008,
      0.906,
      0.012,
    );
    enamel(p, M.gold, nose, -0.67, (t) => -0.138 - 0.509 * t, 0.006, 0.56, 0.006);
    D(
      p,
      'roundel',
      (u, v) => nose(0.227 - (v - 0.5) * 0.569, 0.739 - s * 0.107 * (u - 0.5)),
      17,
      10,
      [0.56, 1, 0],
      0.014,
    );
    for (let k = 0; k < 3; k++) {
      let l = 0.59 + 0.027 * k;
      grid(p, M.gap, 9, 3, (u, v) =>
        add(nose(0.195 + 0.549 * u, l + 0.012 * v - 0.024 * u), [0.012, 0.013, 0]),
      );
    }
    seam(p, M.blue, (t) => nose(0.99, t), 0.014, 32);
    const blade = surf([
      [
        [1.502, 0.127, -1.311],
        [1.609, 0.246, -1.36],
        [1.609, 0.484, -1.471],
        [1.594, 0.625, -1.497],
      ],
      [
        [1.443, 0.105, -1.072],
        [1.528, 0.272, -1.137],
        [1.568, 0.477, -1.145],
        [1.526, 0.652, -1.233],
      ],
      [
        [1.362, 0.101, -0.777],
        [1.379, 0.184, -0.649],
        [1.409, 0.35, -0.65],
        [1.386, 0.481, -0.746],
      ],
      [
        [1.22, 0.113, -0.263],
        [1.211, 0.159, -0.271],
        [1.194, 0.229, -0.252],
        [1.184, 0.296, -0.189],
      ],
    ]);
    sheet(p, M.shell, 11, 26, blade, [-0.103, 0, 0], X, M.metal);
    D(p, 'team', (u, v) => blade(0.323 + 0.193 * v, 0.417 - 0.501 * s * (u - 0.5)), 24, 7, X, 0.006);
    grid(p, M.blue, 3, 23, (u, v) => add(blade(0.254 * u, v), [0.004, 0, 0]));
    seam(p, M.rim, (t) => blade(0.243, t), 0.011, 18);
    const fair = surf([
      [
        [1.53, 0.1, -2.38],
        [1.626, 0.376, -2.413],
        [1.635, 0.632, -2.355],
      ],
      [
        [1.62, 0.12, -2.692],
        [1.636, 0.395, -2.677],
        [1.627, 0.645, -2.595],
      ],
      [
        [1.676, 0.141, -3.024],
        [1.584, 0.368, -2.895],
        [1.434, 0.51, -2.88],
      ],
    ]);
    sheet(p, M.blue, 12, 16, fair, [-0.147, 0, 0], X, M.lower);
    grid(p, M.gold, 5, 16, (u, v) => add(fair(0.173 + 0.221 * u + 0.44 * v, v), [0.004, 0, 0]));
    slab(
      p,
      M.blue,
      [
        [0.922, -2.444],
        [1.585, -2.372],
        [1.728, -2.969],
        [1.696, -3.082],
        [1.141, -2.937],
      ],
      0.074,
      0.039,
      0.011,
    );
    slab(
      p,
      M.foil,
      [
        [1.65, -2.717],
        [1.729, -2.986],
        [1.694, -3.074],
        [1.632, -3.014],
      ],
      0.116,
      0.012,
      0.002,
    );
    const end = surf([
      [
        [0.79, 0.127, -2.688],
        [1.211, 0.131, -2.865],
        [1.654, 0.126, -3.02],
      ],
      [
        [0.778, 0.322, -2.691],
        [1.223, 0.348, -2.87],
        [1.636, 0.352, -2.971],
      ],
      [
        [0.796, 0.532, -2.602],
        [1.172, 0.597, -2.82],
        [1.555, 0.608, -2.893],
      ],
    ]);
    sheet(p, M.lower, 19, 10, end, [0, 0, 0.295], back, M.blue);
    const lamp = (u, v) => end(u * 0.933 + 0.033, 0.722 + 0.164 * v - 0.309 * u ** 4);
    sheet(p, M.ruby, 27, 6, (u, v) => add(lamp(u, v), [0, 0, -0.009]), [0, 0, 0.027], back, M.red);
    for (let i = 0; i < 6; i++)
      seam(
        p,
        M.ruby,
        (t) => add(lamp(0.56 + i * 0.074 + 0.015 * t, 0.067 + 0.85 * t), [0, 0, -0.016]),
        0.011,
        6,
      );
    for (let j = 0; j < 3; j++) {
      const k = 0.168 + 0.144 * j;
      sheet(
        p,
        M.gap,
        19,
        3,
        (u, v) => add(end(0.127 + 0.594 * u, k + 0.071 * v), [0, 0, -0.006]),
        [0, 0, 0.012],
        back,
      );
      seam(p, M.nickel, (t) => add(end(0.127 + 0.59 * t, k), [0, 0, -0.012]), 0.007, 10);
    }
    for (const k of [0.799, 0.948, 1.166]) {
      side(
        p,
        M.carbon,
        [
          [-2.429, 0.088],
          [-2.423, 0.368],
          [-2.881, 0.321],
          [-3.015, 0.064],
          [-2.891, 0.048],
        ],
        k,
        0.027,
        0.005,
      );
    }
  });
}

// Two long primary units and two lighter wing units on independent carriages.
// Each power unit uses the same service parts at different scales.
function boosters(root, M, D, rig, race) {
  twin(root, 'Powertrain', (g, s, tag) => {
    for (let primary of [true, false]) {
      const id = (primary ? 'Main_' : 'Outboard_') + tag,
        k = primary ? 1 : 0.716;
      const C = primary ? [0.615, 1.016, -1.714] : [1.337, 1.213, -1.977];
      const p = group(g, 'Mount_' + id, C);
      p.scale.setScalar(k);
      const rise = (b, a, c) => {
        const u = smooth(b, primary ? 0.144 : 0.014, primary ? 0.903 : 0.69);
        return [
          [0, (primary ? 0.148 : 0.073) * u + (primary ? 0.024 : 0.033) * c, 0],
          [0, 0, 0],
        ];
      };
      const head = hinge(rig, p, 'Hoist_' + id, E, rise);
      const B = primary ? -0.331 : -0.319;
      for (let z of [-0.446, -0.076]) {
        const x = 0;
        box(p, M.blue, [x, B - 0.021, z], [0.369, 0.178, 0.317], 0.046);
        box(p, M.rim, [x, B + 0.065, z], [0.298, 0.062, 0.243], 0.015);
        for (let d of [-1, 1]) {
          const leg = hinge(
            rig,
            p,
            'LiftRod_' + (z < -0.26 ? 'A' : 'B') + (d > 0 ? '1_' : '2_') + id,
            [d * 0.09, B + 0.026, z],
            (...args) => {
              const h = rise(...args)[0][1];
              return [E, E, [1, 1 + 10 * h, 1]];
            },
          );
          cyl(leg, M.nickel, [d * 0.09, B + 0.076, z], 0.043, 0.1, Y, 18);
          cyl(leg, M.dark, [d * 0.09, B + 0.057, z], 0.059, 0.063, Y, 20);
          cyl(leg, M.foil, [d * 0.09, B + 0.083, z], 0.062, 0.012, Y, 20);
        }
        box(head, M.blue, [x, B + 0.163, z], [0.323, 0.148, 0.329], 0.024);
      }
      const carrier = hinge(rig, head, 'Slide_' + id, E, (b, a, c) => {
        const u = smooth(b, 0.23, 0.893);
        return [
          [(primary ? -0.054 : 0.188) * u, 0, -0.214 * u - 0.063 * c],
          [0.017 * u, 0, 0],
        ];
      });
      box(carrier, M.carbon, [0, -0.212, -0.116], [0.291, 0.111, 1.329], 0.04);
      const N = crown(
        carrier,
        primary ? M.blue : M.shell,
        [
          [-0.706, 0.243, 0.017, 0.278, 0, 0.224],
          [-0.539, 0.29, 0.001, 0.322, 0, 0.248],
          [-0.167, 0.316, 0.012, 0.347, 0, 0.254],
          [0.189, 0.319, 0.022, 0.356, 0, 0.253],
          [0.539, 0.295, 0.052, 0.319, 0, 0.252],
          [0.737, 0.252, 0.035, 0.248, 0, 0.215],
          [0.919, 0.131, -0.011, 0.126, 0, 0.143],
          [0.994, 0.021, -0.078, -0.054, 0, 0.032],
        ],
        32,
        50,
        M.lower,
      );
      for (let d of [-1, 1]) {
        enamel(
          carrier,
          M.gold,
          N,
          (t) => d * (0.413 + 0.228 * Math.sin(pi * t) - 0.363 * t * t),
          (t) => d * (0.941 - 0.017 * t),
          0,
          0.983,
          0.0045,
        );
        enamel(
          carrier,
          M.amber,
          N,
          (t) => d * (0.737 + 0.073 * Math.sin(pi * t) - 0.3 * t * t),
          (t) => d * (0.945 - 0.012 * t),
          0,
          0.975,
          0.0072,
        );
        seam(carrier, primary ? M.shell : M.blue, (t) => N(d * 0.992, t), 0.017, 32);
        seam(carrier, M.nickel, (t) => N(t * d, 0.169), 0.004, 13);
      }
      // The front inlet opens as a scoop over the nacelle.
      const lip = hinge(rig, carrier, 'Scoop_' + id, [0, 0.331, -0.354], (b, a, c) => [
        E,
        [-0.175 * smooth(b, 0.07, 0.8) - c * 0.032, 0, 0],
      ]);
      const scoop = crown(
        lip,
        primary ? M.shell : M.blue,
        [
          [-0.56, 0.158, 0.269, 0.328, 0, 0.024],
          [-0.344, 0.213, 0.269, 0.366, 0, 0.061],
          [0.117, 0.244, 0.269, 0.393, 0, 0.047],
          [0.412, 0.228, 0.248, 0.373, 0, 0.044],
          [0.589, 0.184, 0.236, 0.319, 0, 0.031],
        ],
        26,
        32,
      );
      const grille = (u, v) => {
        const z = 0.635 - 0.025 * (1 - v);
        let point = scoop((u - 0.5) * 1.858, 1);
        return [point[0], 0.106 + v * (point[1] - 0.119), z + 0.003 * Math.sin(pi * u)];
      };
      grid(lip, M.black, 22, 6, grille);
      for (let i = 1; i < 13; i++)
        seam(lip, M.dark, (t) => grille(i / 13, 0.12 + 0.823 * t), 0.0047, 5);
      for (let e of [0, 1]) {
        const f = (u, v) =>
          mix(grille(e, v), [scoop(2 * e - 1, 1)[0], 0.064 + 0.173 * v, 0.393 + 0.201 * v], u);
        sheet(lip, M.blue, 6, 6, f, [0.013 * (1 - 2 * e), 0, 0], e ? X : negX);
      }
      grid(lip, M.blue, 18, 3, (u, v) => mix(grille(u, 1), scoop((u - 0.5) * 1.99, 1), v));
      seam(lip, M.rim, (t) => grille(t, 0.945), 0.009, 17);
      D(
        lip,
        primary ? 'sun' : 'whiteNo',
        (u, v) => scoop((u - 0.5) * 0.81, 0.783 - 0.207 * v),
        18,
        9,
        Y,
        0.005,
      );
      for (let k = 0; k < 3; k++) {
        const v = 0.12 + 0.062 * k;
        grid(lip, primary ? M.blue : M.gold, 18, 3, (u, w) =>
          add(scoop(0.951 * (u - 0.5), v + 0.025 * w + 0.029 * Math.abs(u - 0.5)), [0, 0.005, 0]),
        );
      }
      D(
        carrier,
        primary ? 'sunshine' : 'insignia',
        (u, v) =>
          N(
            0.896 - 0.197 * v - 0.008 * Math.sin(pi * u),
            0.382 - s * (u - 0.5) * (primary ? 0.414 : 0.216),
          ),
        31,
        5,
        [1, 0.5, 0],
        0.012,
      );
      // Independent split wing. Its root rides on the lifting cylinders.
      if (!primary) {
        const bracket = group(carrier, 'WingFrame');
        bracket.scale.setScalar(1 / k);
        bracket.position.set(-0.722 / k, -0.197 / k, 0.263 / k);
        wing(bracket, M, D, rig, s, tag);
      }
      nozzle(carrier, M, D, rig, race, id, primary);
    }
  });
}
function wing(g, M, D, rig, s, tag) {
  // The two wings sweep out on telescoping links, then turn over.
  const pivot = [0.459, 0.526, -0.853],
    base = [0.723, 0.238, -0.853];
  const sweep = (b, a, c) => {
    const out = smooth(b, 0, 0.54),
      roll = smooth(b, 0.338, 0.98);
    const x = 1.082 * out - 0.313 * roll + 0.014 * c,
      y = 0.183 * out - 0.574 * roll - 0.037 * c;
    return [
      [x, y, 0],
      [0, 0, -1.498 * roll - 0.108 * c],
      [1 - 0.11 * roll, 1, 1],
    ];
  };
  const w = hinge(rig, g, 'Wing_' + tag, pivot, sweep);
  for (const dz of [-0.058, 0.058]) {
    const anchor = add(base, [0, 0, dz]);
    const link = hinge(rig, g, 'WingLink_' + (dz > 0 ? 'A_' : 'B_') + tag, anchor, (...args) => {
      const [x, y] = add(pivot, sweep(...args)[0]);
      return [
        E,
        [0, 0, Math.atan2(y - base[1], x - base[0])],
        [Math.hypot(y - base[1], x - base[0]), 1, 1],
      ];
    });
    rod(link, M.nickel, anchor, add(anchor, X), 0.031, 14);
    rod(link, M.blue, anchor, add(anchor, [0.652, 0, 0]), 0.049, 14);
    rod(link, M.rim, add(anchor, [0.557, 0, 0]), add(anchor, [0.677, 0, 0]), 0.052, 14);
  }
  cyl(g, M.blue, base, 0.099, 0.233, Z, 28);
  cyl(w, M.blue, pivot, 0.078, 0.225, Z, 28);
  for (const d of [-1, 1]) {
    for (const [p, q] of [
      [g, base],
      [w, pivot],
    ]) {
      cyl(p, M.rim, add(q, [0, 0, 0.117 * d]), 0.057, 0.018, Z, 24);
      cyl(p, M.carbon, add(q, [0, 0, 0.128 * d]), 0.026, 0.009, Z, 6);
    }
  }
  const F = surf([
    [
      [-0.409, 0.514, -0.478],
      [-0.112, 0.507, -0.599],
      [0.353, 0.531, -0.711],
      [0.823, 0.602, -0.771],
      [1.19, 0.702, -0.692],
    ],
    [
      [-0.448, 0.538, -0.632],
      [-0.121, 0.548, -0.797],
      [0.386, 0.589, -0.94],
      [0.886, 0.649, -0.988],
      [1.194, 0.712, -0.872],
    ],
    [
      [-0.51, 0.522, -0.77],
      [-0.084, 0.521, -1.01],
      [0.498, 0.566, -1.176],
      [0.982, 0.633, -1.183],
      [1.235, 0.741, -1.03],
    ],
  ]);
  sheet(w, M.shell, 36, 13, F, [0, -0.055, 0], Y, M.metal);
  sheet(
    w,
    M.blue,
    30,
    7,
    (u, v) => add(F(u, 0.47 + 0.53 * v), [0, -0.047, -0.093 * v]),
    [0, -0.024, 0],
    Y,
    M.blue,
  );
  grid(w, M.gold, 36, 4, (u, v) => add(F(u, 0.035 + 0.121 * v), [0, 0.004, 0]));
  grid(w, M.amber, 6, 14, (u, v) => add(F(0.88 + 0.017 * v + 0.101 * u, v), [0, 0.0045, 0]));
  grid(w, M.blue, 6, 12, (u, v) => add(F(0.798 + 0.015 * v + 0.075 * u, v), [0, 0.005, 0]));
  D(w, 'sunshine', (u, v) => F(0.409 + s * (u - 0.5) * 0.662, 0.326 + 0.579 * v), 33, 8, Y, 0.008);
  const tip = surf([
    [
      [1.207, 0.745, -0.687],
      [1.202, 0.744, -0.89],
      [1.235, 0.743, -1.1],
    ],
    [
      [1.176, 0.67, -0.637],
      [1.164, 0.632, -0.933],
      [1.208, 0.605, -1.146],
    ],
    [
      [1.049, 0.558, -0.621],
      [1.067, 0.492, -0.915],
      [1.192, 0.437, -1.232],
    ],
  ]);
  sheet(w, M.blue, 12, 10, tip, [-0.031, 0, 0], X, M.gold);
  grid(w, M.gold, 16, 4, (u, v) => add(tip(u, 0.82 + 0.18 * v), [0.004, 0, 0]));
  seam(w, M.red, (t) => tip(1, t), 0.008, 13);
  D(w, 'whiteNo', (u, v) => tip(0.552 + s * (u - 0.5) * 0.384, 0.764 - 0.406 * v), 11, 7, X, 0.008);
}
function nozzle(n, M, D, rig, race, id, main) {
  const turn = (m, rows, G = n, N = 56) => spun(G, m, E, rows, Z, N);
  turn(M.dark, [
    [-0.422, 0.24],
    [-0.576, 0.284],
    [-0.683, 0.291],
    [-0.719, 0.275],
    [-0.741, 0.193],
  ]);
  turn(M.rim, [
    [-0.584, 0.283],
    [-0.614, 0.295],
    [-0.659, 0.295],
    [-0.682, 0.282],
  ]);
  turn(M.black, [
    [-0.659, 0.283],
    [-0.711, 0.286],
    [-0.748, 0.221],
  ]);
  turn(M.core, [
    [-0.684, 0.293],
    [-0.701, 0.293],
  ]);
  const spindle = hinge(rig, n, 'Exhaust_' + id, [0, 0, -0.713], (b, a, c) => {
    const u = smooth(b, 0.283, 0.967);
    return [[0, 0, -0.243 * u - 0.105 * c], E, [1 + 0.031 * c, 1 + 0.031 * c, 1]];
  });
  const tube = (m, rows) => turn(m, rows, spindle);
  tube(M.bronze, [
    [-0.268, 0.174],
    [-0.527, 0.21],
    [-0.77, 0.219],
    [-0.93, 0.222],
  ]);
  for (let i = 0; i < 8; i++) {
    const t = -0.37 - 0.054 * i;
    tube(i % 2 ? M.rim : M.red, [
      [t, 0.208],
      [t - 0.008, 0.234],
      [t - 0.024, 0.239],
      [t - 0.048, 0.222],
    ]);
  }
  tube(M.red, [
    [-0.709, 0.224],
    [-0.775, 0.265],
    [-0.924, 0.278],
    [-1.038, 0.246],
    [-1.074, 0.211],
  ]);
  tube(M.foil, [
    [-0.827, 0.269],
    [-0.838, 0.279],
    [-0.866, 0.279],
    [-0.875, 0.272],
  ]);
  tube(M.nickel, [
    [-1.012, 0.23],
    [-1.056, 0.241],
    [-1.135, 0.22],
    [-1.146, 0.21],
    [-1.146, 0.185],
  ]);
  tube(M.violet, [
    [-1.109, 0.23],
    [-1.137, 0.223],
    [-1.157, 0.205],
    [-1.156, 0.19],
    [-1.124, 0.186],
  ]);
  tube(M.gap, [
    [-1.159, 0.19],
    [-1.129, 0.185],
    [-0.953, 0.176],
    [-0.951, 0.002],
  ]);
  tube(M.core, [
    [-1.146, 0.19],
    [-1.121, 0.184],
  ]);
  tube(M.rim, [
    [-1.141, 0.186],
    [-1.136, 0.186],
  ]);
  const fan = hinge(rig, spindle, 'Turbine_' + id, E, (b, a, c, t) => [E, [0, 0, -b * 1.52 - t]]);
  const count = race ? 12 : 18;
  for (let j = 0; j < count; j++) {
    const f = (t, u) => {
      const a = (tau * (j + 0.939 * u)) / count + 0.698 * t,
        r = 0.041 + 0.143 * t;
      return [r * Math.cos(a), r * Math.sin(a), -1.026 - 0.048 * u + 0.017 * t];
    };
    sheet(fan, j % 2 ? M.nickel : M.bronze, 7, 3, f, [0, 0, 0.013], back);
    if (!race) seam(fan, M.rim, (t) => f(t, 0.993), 0.003, 8);
    const a = (j * tau) / count;
    rod(
      spindle,
      M.dark,
      [0.185 * Math.cos(a), 0.185 * Math.sin(a), -1.133],
      [0.173 * Math.cos(a), 0.173 * Math.sin(a), -1.035],
      0.006,
      8,
    );
  }
  cyl(fan, M.dark, [0, 0, -1.067], 0.081, 0.067, Z, 32);
  hoop(fan, M.core, [0, 0, -1.102], 0.077, 0.009, Z, 38);
  turn(
    M.rim,
    [
      [-1.091, 0.064],
      [-1.128, 0.062],
      [-1.178, 0.041],
      [-1.215, 0.008],
      [-1.218, 0],
    ],
    fan,
    34,
  );
  // The petals nest at the low-power setting. The two main units bloom
  // when the second stage is engaged, revealing the revolving inner ring.
  const rotor = hinge(rig, spindle, 'SunRing_' + id, [0, 0, -0.882], (b, a, c, t) => [
    E,
    [0, 0, -0.44 * b - 0.84 * c - t],
  ]);
  const L = main ? 10 : 8;
  for (let j = 0; j < L; j++) {
    const a = (tau * j) / L;
    const radial = group(rotor, 'Sector');
    radial.rotation.z = a;
    const petal = hinge(rig, radial, 'Ray_' + id + '_' + j, [0.269, 0, -0.873], (b, a, c) => {
      const k = smooth(b, 0.49, 1);
      return [
        [0.014 * k, 0, 0],
        [0.073 * k, -0.295 * k - (main ? 0.675 : 0.457) * c, 0.31 * c],
      ];
    });
    const G = (u, v, r = 0) => {
      let f = ((v - 0.5) * (0.958 - 0.073 * u - 0.511 * u ** 5) * tau) / L + 0.096 * u;
      const t = 0.281 + 0.022 * Math.sin(u * pi) - 0.051 * u * u + r;
      return [Math.cos(f) * t, Math.sin(f) * t, -0.859 - u * 0.309 + 0.048 * (v - 0.5) ** 2];
    };
    sheet(
      petal,
      j % 2 ? M.blue : M.gold,
      9,
      5,
      G,
      [-0.017, 0, 0],
      X,
      race ? (j % 2 ? M.blue : M.gold) : M.bronze,
    );
    if (!race)
      grid(petal, j % 2 ? M.rim : M.amber, 10, 3, (u, v) =>
        G(0.08 + 0.851 * u, 0.37 + 0.239 * v, 0.003),
      );
  }
  rig.nozzles.push({
    parent: spindle,
    pt: [0, 0, -1.194],
    color: 0x5bddff,
    size: main ? 0.993 : 0.711,
  });
  const arc = hinge(rig, spindle, 'Spiral_' + id, [0, 0, -1.105], (b, a, c, t) => {
    const f = 0.0001 + c * 0.9999;
    return [E, [0, 0, -t], [f, f, f]];
  });
  const range = main ? 1.203 : 0.988;
  for (let j = 0; j < 3; j++) {
    const F = (v, w) => {
      const r = 0.156 + 0.101 * Math.sin(v * pi) - 0.151 * v * v + w * 0.013;
      const f = (j * tau) / 3 + v * 10.183 + w * 0.582 * (1 - v ** 3);
      return [r * Math.cos(f), r * Math.sin(f), -1.108 - range * v];
    };
    grid(arc, j === 0 ? M.flare : M.arc, 68, 4, F);
    grid(arc, j === 0 ? M.daylight : M.hot, 68, 3, (u, v) => F(u, 0.48 + v * 0.148));
  }
  turn(
    M.mist,
    [
      [-1.105, 0.172],
      [-1.345, 0.203],
      [-1.612, 0.211],
      [-1.946, 0.156],
      [-2.121, 0.057],
    ],
    arc,
    38,
  );
  turn(
    M.arc,
    [
      [-1.12, 0.166],
      [-1.244, 0.129],
      [-1.417, 0.094],
      [-1.979, 0.006],
    ],
    arc,
    38,
  );
  turn(
    M.hot,
    [
      [-1.13, 0.14],
      [-1.257, 0.137],
      [-1.463, 0.069],
      [-1.694, 0.002],
    ],
    arc,
    26,
  );
}
