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
} from './coachwork.js';
// Zenith Asurada AKF-0/G. +Z is the nose. Body stations are in model space.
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
function lacquer(race) {
  const m = {
    white: paint('Pearl ceramic', 0xfff9fa, 0.252, 0.31),
    ice: paint('Glacier pearl', 0xb9ced4, 0.445, 0.277),
    cool: paint('Pale blue foil', 0xd5ebee, 0.325, 0.266),
    grey: paint('Graphite pearl', 0x7d909c, 0.521, 0.323),
    metal: paint('Blue titanium', 0x5e7985, 0.719, 0.284),
    smoked: paint('Blue glass', 0x005874, 0.486, 0.204),
    blue: paint('Indigo shadow', 0x01243a, 0.431, 0.235),
    cyan: paint('Clear blue cap', 0x048cb7, 0.546, 0.167),
    red: paint('Candy carmine', 0xb8062c, 0.553, 0.227),
    ruby: paint('Tail lamps', 0x8c0019, 0.346, 0.186),
    amber: paint('Amber glazing', 0xff9400, 0.531, 0.26),
    gold: paint('Gold anodised alloy', 0xffb736, 0.711, 0.277),
    orange: material('Filament', 0xffaf20, 0.28, 0.249, {
      emissive: 0xff901a,
      emissiveIntensity: 0.12,
    }),
    brass: material('Deep gold', 0x995215, 0.81, 0.303),
    nickel: material('Barrel lining', 0xadb4c0, 0.854, 0.299),
    chrome: material('Machined silver', 0xd1ccca, 0.854, 0.22),
    carbon: material('Carbon laminate', 0x15151a, 0.323, 0.494),
    dark: material('Tungsten', 0x434955, 0.738, 0.325),
    tyre: material('Slick rubber', 0x0c0b0d, 0.006, 0.574),
    edge: material('Embossed rubber', 0x221f23, 0.035, 0.52),
    black: material('Recess', 0x070a12, 0.177, 0.484),
    gap: material('Body joints', 0x25252b, 0.331, 0.463),
    light: material('Charge core', 0x1386cc, 0.45, 0.198, {
      emissive: 0x03bfff,
      emissiveIntensity: 0.18,
    }),
    spiral: material('Helix emitter', 0x33475b, 0.721, 0.276, {
      emissive: 0x39e6ff,
      emissiveIntensity: 0,
    }),
  };
  m.smoked.emissive.setHex(0x00394c);
  m.smoked.emissiveIntensity = 0.12;
  m.smoked.clearcoat = 1;
  m.smoked.clearcoatRoughness = 0.125;
  m.white.clearcoat = 0.362;
  m.ice.clearcoat = 0.45;
  m.amber.emissive.setHex(0xff8a0e);
  m.red.clearcoat = 0.83;
  m.cyan.emissive.setHex(0x00abff);
  m.ruby.emissive.setHex(0xdb0024);
  if (race) {
    m.edge = m.tyre;
    m.brass = m.gold;
    m.gap = m.black;
    m.grey = m.metal;
    m.chrome = m.nickel;
    for (const a of Object.values(m)) if (a.isMeshPhysicalMaterial) a.clearcoat = 0;
  }
  return m;
}
// Vector artwork generated locally. One atlas keeps lettering sharp on the flanks,
// spoke covers, wing tops and the two tyre diameters.
function graphics(race) {
  const c = document.createElement('canvas');
  c.width = c.height = 2048;
  const ctx = c.getContext('2d'),
    map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const ink = material('Screen printed graphics', 0xfffaff, 0.079, 0.57, {
    map,
    alphaTest: 0.27,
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
  const warning = (x, y, w, h, color = grey) => {
    let outline = [
      [0, 19],
      [3, 2],
      [97, 2],
      [100, 19],
      [100, 79],
      [97, 98],
      [3, 98],
      [0, 79],
      [0, 19],
    ];
    path(
      outline.map(([i, j]) => [x + w * i * 0.01, y + h * j * 0.01]),
      color,
      Math.min(w, h) * 0.049,
    );
    txt('NO STEP', x + 0.075 * w, y + 0.17 * h, w * 0.85, h * 0.66, color, 735, 'BodyMark');
  };
  const zig = (col = grey) =>
    path(
      [
        [2, 39],
        [38, 39],
        [48, 4],
        [65, 4],
        [61, 17],
        [51, 17],
        [43, 45],
        [64, 45],
        [54, 86],
        [97, 86],
        [97, 91],
        [48, 91],
        [58, 50],
        [35, 50],
      ],
      col,
    );
  const sigil = () => {
    path(
      [
        [0, 9],
        [8, 25],
        [16, 1],
        [13, 38],
        [19, 44],
        [14, 55],
        [16, 93],
        [9, 76],
        [6, 82],
        [6, 67],
        [1, 64],
        [6, 52],
      ],
      grey,
    );
    path(
      [
        [1, 9],
        [9, 46],
        [16, 3],
        [9, 62],
        [2, 63],
        [7, 52],
      ],
      '#c1c3cc',
    );
  };
  patch('nose', 8, 8, 1224, 208, () => {
    sigil();
    txt('Sugo GIO Grand Prix', 21, 16, 77, 58, grey, 710, 'BodyMark', 0.12);
  });
  patch('mark', 8, 236, 1216, 251, () => {
    txt('Zenith', 1, 5, 57, 54, cold, 820, 'Race', 0.37);
    txt('ASURADA  AKF-0/G', 58, 31, 40, 23, cold, 830, 'BodyMark', 0.14);
    path(
      [
        [2, 67],
        [73, 67],
        [82, 49],
        [97, 49],
      ],
      cold,
      2.2,
    );
    txt('SUGO  CYBER  SYSTEM', 26, 73, 43, 21, cold, 700, 'BodyMark');
  });
  patch('wing', 8, 501, 1110, 420, () => {
    txt('Zenith', 21, 7, 55, 31, grey, 890, 'Race', 0.396);
    txt('ASURADA  AKF-0/G', 22, 43, 57, 12, grey, 630, 'BodyMark', 0.14);
    path(
      [
        [3, 7],
        [14, 7],
        [21, 63],
        [82, 63],
        [90, 20],
        [98, 20],
      ],
      cold,
      1.88,
    );
    txt('Sugo GIO Grand Prix', 6, 67, 89, 23, grey, 680, 'BodyMark', 0.18);
  });
  patch('S', 1258, 12, 485, 560, () => {
    ctx.beginPath();
    ctx.moveTo(94, 12);
    ctx.bezierCurveTo(78, -3, 35, 1, 22, 20);
    ctx.bezierCurveTo(5, 42, 72, 48, 53, 73);
    ctx.bezierCurveTo(37, 95, 7, 77, 11, 59);
    ctx.bezierCurveTo(-17, 98, 48, 113, 77, 78);
    ctx.bezierCurveTo(99, 49, 24, 37, 43, 19);
    ctx.bezierCurveTo(60, 5, 75, 18, 75, 30);
    ctx.closePath();
    ctx.fillStyle = grey;
    ctx.fill();
  });
  patch('ring', 1771, 16, 245, 245, () => {
    ctx.beginPath();
    ctx.arc(50, 50, 37, 0, tau);
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#db2033';
    ctx.stroke();
  });
  patch('kite', 1771, 284, 245, 228, () => {
    path(
      [
        [6, 41],
        [50, 4],
        [94, 41],
        [50, 98],
      ],
      '#df001f',
    );
    path(
      [
        [50, 4],
        [94, 41],
        [50, 96],
      ],
      '#97001d',
    );
  });
  patch('warning', 1220, 601, 777, 192, () => warning(3, 7, 94, 86));
  patch('step', 12, 936, 922, 162, () => {
    path(
      [
        [1, 74],
        [27, 74],
        [29, 63],
        [67, 63],
        [69, 74],
        [99, 74],
      ],
      grey,
      2.5,
    );
    warning(30, 11, 36, 52);
  });
  patch('pontoon', 12, 1111, 1000, 225, () => {
    txt('Zenith', 1, 8, 62, 42, cold, 870, 'Race', 0.263);
    txt('ASURADA', 65, 11, 32, 18, cold, 730, 'BodyMark');
    txt('AKF-0/G', 66, 34, 28, 16, cold, 710, 'BodyMark');
    txt('ENGINEERED  FOR  THE  FUTURE', 24, 72, 61, 14, cold, 600, 'BodyMark');
  });
  patch('code', 10, 1351, 1016, 87, () =>
    txt('Zenith  ASURADA  AKF-0/G', 1, 8, 96, 64, grey, 670, 'BodyMark'),
  );
  patch('ceramic', 10, 1451, 1016, 99, () =>
    txt('Cyber Composite Material', 1, 7, 96, 60, grey, 570, 'Detail'),
  );
  patch('zig', 10, 1575, 905, 200, () => zig());
  patch('arm', 10, 1796, 1015, 210, () => {
    zig(ice);
    txt('PUSH ROD  SUSPENSION', 53, 56, 42, 20, silver, 640, 'BodyMark');
    path(
      [
        [84, 88],
        [97, 88],
        [97, 56],
        [94, 48],
        [97, 39],
      ],
      ice,
      1.9,
    );
  });
  patch('duct', 1291, 824, 440, 482, () => {
    path(
      [
        [50, 4],
        [96, 40],
        [59, 35],
        [59, 77],
        [41, 77],
        [41, 35],
        [4, 40],
      ],
      '#aec4cf',
    );
    path(
      [
        [12, 45],
        [34, 39],
        [34, 78],
        [29, 78],
        [29, 48],
      ],
      ice,
    );
    path(
      [
        [88, 45],
        [66, 39],
        [66, 78],
        [71, 78],
        [71, 48],
      ],
      ice,
    );
    path(
      [
        [16, 82],
        [84, 82],
        [84, 89],
        [60, 88],
        [50, 96],
        [40, 88],
        [16, 89],
      ],
      ice,
    );
    path(
      [
        [49, 32],
        [51, 32],
        [51, 78],
        [49, 78],
      ],
      grey,
    );
  });
  patch('letter', 1050, 1345, 972, 221, () =>
    txt('TRACTUS', 4, 8, 88, 80, silver, 840, 'Race', 0.291),
  );
  patch('compound', 1050, 1595, 972, 114, () =>
    txt('Z-COMPOUND', 4, 15, 92, 71, silver, 730, 'BodyMark', 0.148),
  );
  patch('label', 1050, 1743, 960, 278, () => {
    txt('Sugo GIO Grand Prix', 3, 7, 92, 49, grey, 770, 'BodyMark', 0.214);
    path(
      [
        [1, 67],
        [93, 67],
        [97, 54],
      ],
      grey,
      2.2,
    );
    txt('RACING TEAM', 32, 73, 39, 20, grey, 780, 'BodyMark');
  });
  return (g, id, F, n = 14, k = 9, offset = Y, lift = 0.0038) => {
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
}
const signpow = (a, b) => Math.sign(a) * Math.pow(Math.abs(a), b);
function weldTube(g, m, F, n = 36, k = 7) {
  const o = grid(g, m, n, k, F);
  weldSeam(o, n, k);
  return o;
}
function outline(g, m, F, r = 0.004) {
  for (const h of [0, 1]) {
    seam(g, m, (t) => F(h, t), r, 16);
    seam(g, m, (t) => F(t, h), r, 19);
  }
}
// Front and rear uprights use different tyre profiles and share the five-bladed wheel.
const AXLES = [
  [1.2, 0.235, 1.699, 0.374],
  [1.2, 0.235, 1.143, 0.374],
  [1.421, 0.402, -1.921, 0.591],
];
function wheels(root, M, D, rig, race) {
  twin(root, 'Axle_bank', (g, s, tag) => {
    for (const [i, [x, r, z, width]] of AXLES.entries()) {
      const f = i < 2,
        w = width * 0.5;
      const kn = group(g, 'Knuckle_' + tag + (i + 1), [x, r, z]);
      if (f) rig.steering.push({ group: kn, sign: s, ratio: i ? 0.712 : 1 });
      const t = group(kn, 'Wheel_' + tag + (i + 1));
      rig.wheels.push({ group: t, radius: r });
      const j = (a, b = 0, c = 0) => [w + a * r, b * r, c * r];
      const steps = f ? 64 : 74;
      spun(
        t,
        M.tyre,
        E,
        [
          [-w, 0.671],
          [-w, 0.865],
          [-w + 0.017 * r, 0.961],
          [-w + 0.042 * r, 0.989],
          [-w + 0.115 * r, 0.997],
          [0, 1],
          [w - 0.119 * r, 0.997],
          [w - 0.059 * r, 0.993],
          [w - 0.017 * r, 0.977],
          [w, 0.912],
          [w + 0.006 * r, 0.86],
          [w, 0.689],
        ].map(([a, b]) => [a, b * r]),
        X,
        steps,
      );
      if (!race)
        for (let k of [-1, 1]) {
          hoop(t, M.edge, [k * w, 0, 0], r * 0.72, 0.007 * r, X, steps, 5);
          hoop(t, M.edge, [k * w, 0, 0], r * 0.937, 0.004 * r, X, steps, 5);
        }
      const arc = (a, b, o, h) => [w + o * r, Math.cos(a) * b * r, Math.sin(a) * b * r];
      D(
        t,
        'letter',
        (u, v) => arc(s * (0.5 - u) * 1.75, 0.768 + 0.156 * v, 0.012),
        32,
        3,
        X,
        0.0008,
      );
      D(
        t,
        'compound',
        (u, v) => arc(pi + s * (u - 0.5) * 1.511, 0.936 - 0.126 * v, 0.013),
        32,
        3,
        X,
        0.0008,
      );
      for (let k of [-1, 1]) {
        const F = (u, v) => arc(k * (0.917 + 1.383 * u), 0.843 + 0.019 * v, 0.015);
        grid(t, M.cool, race ? 11 : 31, 1, F);
      }
      const spin = (m, A) =>
        spun(
          t,
          m,
          E,
          A.map(([a, b]) => [w + a * r, b * r]),
          X,
          steps - 6,
        );
      spin(M.black, [
        [-1.15, 0.15],
        [-0.34, 0.646],
        [-0.041, 0.718],
        [0.004, 0.702],
        [0.008, 0.65],
      ]);
      spin(M.gold, [
        [-0.453, 0.651],
        [-0.096, 0.684],
        [-0.017, 0.694],
        [0.005, 0.684],
        [0.014, 0.667],
        [0.004, 0.644],
        [-0.021, 0.634],
        [-0.255, 0.616],
        [-0.291, 0.481],
      ]);
      hoop(t, M.gold, j(0.004), r * 0.677, 0.011 * r, X, steps, 6);
      cyl(t, M.dark, j(-0.345), 0.611 * r, 0.107 * r, X, 46);
      cyl(t, M.black, j(-0.277), r * 0.53, r * 0.036, X, 32);
      if (!race) {
        hoop(t, M.nickel, j(-0.243), 0.506 * r, 0.011 * r, X, 49);
        box(kn, M.red, j(-0.218, 0.076, -0.52), [0.082 * r, 0.292 * r, 0.12 * r], 0.01);
      }
      for (let n = 0; n < 5; n++) {
        const p = group(t, 'Rotor_blade');
        p.rotation.x = (n * tau) / 5;
        const B = (u, v) => {
          const [b, a, d, x] = at(
            [
              [0.133, -0.478, 0.571, -0.04],
              [0.264, -0.547, 0.231, -0.082],
              [0.513, -0.316, 0.29, -0.114],
              [0.608, -0.321, 0.362, -0.109],
              [0.65, -0.389, 0.401, -0.035],
            ],
            v,
          );
          const ang = (a + (d - a) * u) * s;
          return j(x + 0.043 * Math.sin(pi * u) - 0.052 * u, b * Math.cos(ang), b * Math.sin(ang));
        };
        sheet(p, M.gold, 7, 11, B, [-0.075 * r, 0, 0], X, M.brass);
        if (!race) {
          seam(p, M.gold, (v) => B(0, v), 0.008 * r, 11);
          for (let k = 0; k < 3; k++)
            cyl(
              p,
              M.gap,
              j(-0.239, 0.392 * Math.cos(0.417 + 0.211 * k), 0.392 * Math.sin(0.417 + 0.211 * k)),
              r * 0.032,
              0.007,
              X,
              7,
            );
          cyl(p, M.brass, j(-0.027, 0.177), r * 0.028, 0.021, X, 8);
        }
      }
      cyl(t, M.gold, j(-0.084), 0.197 * r, 0.179 * r, X, 32);
      hoop(t, M.gold, j(0.014), r * 0.139, 0.022 * r, X, 38);
      cyl(t, M.black, j(0.018), 0.119 * r, 0.021 * r, X, 12);
      cyl(t, M.brass, j(0.021), 0.084 * r, 0.021 * r, X, 8);
      const J = x - w;
      cyl(kn, M.carbon, [-w, r * 0, 0], r * 0.72, r * 0.184, X, 36);
      cyl(kn, M.dark, [-w - 0.061, 0, 0], r * 0.456, 0.052, X);
      cyl(kn, M.black, [-w - 0.095, 0, 0], r * 0.225, 0.047, X, 20);
      if (!race)
        for (let n = 0; n < 8; n++)
          cyl(
            kn,
            M.nickel,
            [-w - 0.094, r * 0.34 * Math.cos((n * pi) / 4), r * 0.34 * Math.sin((n * pi) / 4)],
            0.009,
            0.018,
            X,
            7,
          );
      if (f) {
        const end = [J - 0.082, 0.238, z - 0.038],
          start = [0.217, 0.195, z - 0.517];
        const pad = (u, v) =>
          add(mix(start, end, u), [
            0.021 * v,
            0.027 * Math.sin(u * pi) + 0.013 * (1 - v),
            (0.5 - v) * (0.282 - 0.061 * u),
          ]);
        sheet(g, M.carbon, 21, 8, pad, [0, -0.059, 0], Y, M.black);
        D(g, 'arm', (u, v) => pad(0.047 + u * 0.885, 0.047 + 0.904 * v), 14, 4);
        rod(g, M.dark, [0.202, 0.126, z - 0.295], [J - 0.086, 0.123, z - 0.039], 0.024, 11, 0.019);
        rod(g, M.carbon, [0.198, 0.158, z - 0.702], [J - 0.086, 0.118, z - 0.063], 0.018, 9);
        cyl(g, M.black, [J - 0.084, 0.221, z - 0.041], 0.062, 0.122, Y, 16);
        cyl(g, M.dark, [J - 0.084, 0.284, z - 0.041], 0.045, 0.008, Y, 12);
        hoop(g, M.grey, [J - 0.084, 0.29, z - 0.041], 0.04, 0.0035, Y, 18);
      } else {
        const top = surf([
          [
            [0.271, 0.439, -1.247],
            [0.697, 0.516, -1.494],
            [0.906, 0.527, -1.632],
            [1.144, 0.479, -1.833],
          ],
          [
            [0.237, 0.334, -1.308],
            [0.662, 0.361, -1.501],
            [0.887, 0.354, -1.696],
            [1.109, 0.348, -1.908],
          ],
        ]);
        sheet(g, M.dark, 19, 6, top, [0, -0.032, -0.093], Z);
        rod(g, M.carbon, [0.213, 0.263, -1.679], [1.028, 0.402, -1.908], 0.034);
        rod(g, M.dark, [0.189, 0.559, -1.957], [1.009, 0.388, -1.911], 0.051);
        cyl(g, M.dark, [1.021, 0.403, -1.919], 0.103, 0.097, X);
        bore(g, M, [0.974, 0.399, -1.924], 0.051, negX);
      }
    }
  });
}
// The body is lofted from measured longitudinal stations. The peripheral deck
// and the glazed bubble share their edge, including the V under the roof.
function monocoque(root, M, D, rig, race) {
  const g = group(root, 'Zenith_main_tub');
  const pan = [
    [0, 2.838],
    [0.154, 2.433],
    [0.214, 1.719],
    [0.259, 1.418],
    [0.357, 0.578],
    [0.603, 0.257],
    [0.653, -0.461],
    [0.488, -1.159],
    [0.306, -1.544],
    [0, -1.746],
  ];
  slab(g, M.carbon, both(pan), 0.05, 0.041, 0.009);
  // Ventral nose, central keel and the faceted diffuser.
  skin(g, M.ice, 42, [
    [-1.688, 0.281, 0.276, 0.199, 0, 0.426],
    [-1.245, 0.301, 0.511, 0.225, 0, 0.477],
    [-0.582, 0.317, 0.661, 0.247, 0, 0.485],
    [0.129, 0.279, 0.622, 0.223, 0, 0.435],
    [0.379, 0.254, 0.527, 0.194, 0, 0.558],
    [0.738, 0.261, 0.369, 0.174, 0, 0.522],
    [1.22, 0.249, 0.303, 0.168, 0, 0.548],
    [1.681, 0.239, 0.236, 0.144, 0, 0.569],
    [2.039, 0.205, 0.199, 0.128, 0, 0.607],
    [2.311, 0.184, 0.169, 0.095, 0, 0.584],
    [2.608, 0.128, 0.099, 0.061, 0, 0.698],
    [2.876, 0.076, 0.009, 0.014, 0, 0.701],
  ]);
  skin(g, M.grey, 34, [
    [-0.331, 0.319, 0.52, 0.202, 0, 0.564],
    [0.154, 0.317, 0.55, 0.173, 0, 0.627],
    [0.666, 0.348, 0.416, 0.11, 0, 0.568],
    [1.16, 0.311, 0.371, 0.119, 0, 0.591],
    [1.87, 0.287, 0.275, 0.083, 0, 0.517],
    [2.287, 0.257, 0.165, 0.068, 0, 0.686],
    [2.652, 0.186, 0.071, 0.038, 0, 0.685],
  ]);
  skin(g, M.ice, 28, [
    [2.044, 0.224, 0.116, 0.103, 0, 0.44],
    [2.353, 0.243, 0.093, 0.081, 0, 0.43],
    [2.47, 0.233, 0.055, 0.097, 0, 0.53],
    [2.581, 0.197, 0.028, 0.036, 0, 0.81],
  ]);
  skin(g, M.carbon, 34, [
    [-2.056, 0.639, 0.105, 0.065, 0, 0.753],
    [-1.923, 0.472, 0.239, 0.232, 0, 0.58],
    [-1.699, 0.355, 0.324, 0.318, 0, 0.446],
    [-1.404, 0.329, 0.401, 0.259, 0, 0.541],
    [-1.158, 0.369, 0.48, 0.217, 0, 0.617],
  ]);
  const rows = [
    // z      half   sill   glazing at rail         crest   floor
    [-2.118, 0.019, 0.668, 0.009, 0.69, 0.693, 0.603],
    [-1.958, 0.214, 0.637, 0.074, 0.715, 0.756, 0.562],
    [-1.639, 0.381, 0.574, 0.133, 0.701, 0.828, 0.47],
    [-1.275, 0.478, 0.508, 0.179, 0.71, 0.881, 0.279],
    [-0.957, 0.548, 0.487, 0.232, 0.719, 0.927, 0.214],
    [-0.693, 0.617, 0.495, 0.303, 0.728, 0.994, 0.227],
    [-0.433, 0.551, 0.439, 0.341, 0.721, 1.066, 0.241],
    [-0.149, 0.51, 0.426, 0.359, 0.713, 1.119, 0.226],
    [0.103, 0.48, 0.396, 0.351, 0.681, 1.019, 0.237],
    [0.302, 0.465, 0.412, 0.334, 0.658, 0.934, 0.258],
    [0.53, 0.473, 0.449, 0.339, 0.598, 0.881, 0.294],
    [0.755, 0.504, 0.461, 0.335, 0.541, 0.844, 0.326],
    [1.026, 0.479, 0.459, 0.311, 0.515, 0.809, 0.311],
    [1.299, 0.449, 0.447, 0.263, 0.492, 0.736, 0.309],
    [1.559, 0.411, 0.422, 0.179, 0.479, 0.631, 0.321],
    [1.787, 0.368, 0.395, 0.093, 0.474, 0.555, 0.309],
    [2.006, 0.324, 0.382, 0.004, 0.466, 0.467, 0.313],
    [2.215, 0.273, 0.368, 0.002, 0.437, 0.438, 0.299],
    [2.491, 0.191, 0.346, 0.001, 0.403, 0.405, 0.298],
    [2.701, 0.092, 0.322, 0.001, 0.365, 0.365, 0.281],
    [2.868, 0.002, 0.305, 0.0001, 0.31, 0.31, 0.302],
  ];
  const sample = (z) => profile(rows, z);
  const roof = (z, u) => {
    const [_, w, y, a, b, h] = sample(z);
    const shoulder = 1.349 + 0.378 * smooth(z, 0.25, 1.824);
    return [a * Math.sin(u * pi * 0.5), b + (h - b) * Math.cos((u * pi) / 2) ** shoulder, z];
  };
  const hull = (z, u) => {
    const [_, w, y, a, b, h, f] = sample(z);
    return at(
      [
        [a, b, z],
        [a + (w - a) * 0.32, mix([b], [y], 0.111)[0], z],
        [a + (w - a) * 0.752, b + (y - b) * 0.412, z],
        [w - 0.005 * (w - a), b + (y - b) * 0.869, z],
        [w, y - 0.018 * smooth(w, 0.013, 0.128), z],
        [w - 0.061 * w, f + 0.029, z],
        [0.658 * w, f, z],
        [0, f - 0.006, z],
      ],
      u,
    );
  };
  const rail = (u, v) => hull(0.11 + v * 2.758, 0.431 * u);
  const canopy = (u, v) => {
    const start = 0.034 + 0.353 * (1 - u) ** 2;
    return add(roof(start + (2.003 - start) * v, u), [0.0012 * u, 0.0022, 0]);
  };
  const body = (u, v) => {
    const z = -2.091 + 4.954 * v,
      p = hull(z, u);
    const k = smooth(z, 0.423, 0.459) * (1 - smooth(u, 0.57, 0.721));
    return [p[0] * (1 - k * 0.061), p[1] - 0.012 * k, p[2]];
  };
  const band = (g0, material, F, offset = Y, n = 17, m = 7) => {
    sheet(g0, material, n, m, F, mul(offset, -0.009), offset);
  };
  twin(g, 'Cowl', (q, s, tag) => {
    sheet(q, M.ice, 31, 83, body, (u, v) => [-Math.min(0.011, body(u, v)[0]), -0.016, 0], Y);
    sheet(
      q,
      M.white,
      19,
      74,
      (u, v) => hull(0.459 + v * 2.409, 0.67 * u),
      (u, v) => [-0.003 * u, -0.016, 0],
      Y,
      M.ice,
    );
    sheet(
      q,
      M.white,
      22,
      82,
      (u, v) => roof(-2.097 + (0.036 + 0.351 * (1 - u) ** 2 + 2.097) * v, u),
      [0, -0.034, 0],
      Y,
    );
    sheet(q, M.smoked, 31, 66, canopy, [-0.008, -0.023, 0], Y, M.blue);
    seam(q, M.blue, (v) => canopy(1, v), 0.008, 68);
    seam(q, M.black, (t) => canopy(t, 0), 0.0061, 26);
    seam(q, M.grey, (t) => add(canopy(1, 0.038 + 0.39 * t), [0.003, 0.001, 0]), 0.0033, 31);
    const railcap = (u, v) =>
      add(hull(0.696 + 0.08 * v + 0.035 * u, 0.016 + 0.607 * u), [0.005, 0.007, 0]);
    band(q, M.ice, railcap, [0.5, 1, 0], 18, 6);
    seam(q, M.gap, (t) => railcap(t, 1), 0.0051, 15);
    for (let z of [1.381, 1.956, 2.304]) {
      const a = sample(z);
      seam(q, M.gap, (t) => add(hull(z + 0.089 * t, 0.576 + 0.325 * t), [0.001, 0, 0]), 0.004, 14);
    }
    // Ceramic canopy frame and the inscribed "S" on the flanks.
    const post = (u, v) => {
      const z = -0.734 + v * (0.799 + 0.106 * u);
      return add(roof(z, 0.302 + 0.698 * u), [0.003 * u, 0.005, 0]);
    };
    sheet(q, M.white, 18, 24, post, [-0.01, -0.04, 0], [1, 1, 0]);
    const breast = (u, v) => add(hull(-0.862 + 0.981 * v, 0.534 * u), [0.005, 0.006, 0]);
    sheet(q, M.white, 16, 25, breast, [-0.022, -0.017, 0], [1, 1, 0]);
    seam(q, M.grey, (t) => breast(0.916, t), 0.004);
    const postLine = (t) =>
      t < 0.55 ? post(0.243 + t * 1.37, 1) : breast((t - 0.55) * 1.03, 0.966);
    seam(q, M.grey, (t) => postLine(0.549 * t), 0.007);
    seam(q, M.grey, (t) => postLine(0.55 + 0.45 * t), 0.004);
    const sideLogo = (u, v) => {
      const z = -0.246 + 0.37 * s * (0.5 - u) + 0.027 * v;
      let a = 0.73 - 0.42 * v;
      return add(roof(z, a), [0.009, 0.009, 0]);
    };
    D(q, 'S', sideLogo, 20, 21, [1, 1, 0], 0.003);
    D(
      q,
      'warning',
      (u, v) => add(roof(0.044 - 0.17 * s * (u - 0.5), 0.199 - 0.095 * v), [0.005, 0.006, 0]),
      9,
      5,
    );
    D(
      q,
      'nose',
      (u, v) => rail(0.735 - 0.495 * v, (0.805 + 0.85 * (s === 1 ? 1 - u : u) - 0.11) / 2.758),
      36,
      10,
      [0.5, 1, 0],
      0.0044,
    );
    D(
      q,
      'code',
      (u, v) => rail(0.214 - 0.139 * v, (0.868 + 0.758 * (s === 1 ? 1 - u : u) - 0.11) / 2.758),
      27,
      4,
      [0.5, 1, 0],
      0.005,
    );
    D(
      q,
      'zig',
      (u, v) => rail(0.1 + 0.691 * (s === 1 ? 1 - v : v), (0.81 + 0.738 + 0.66 * u - 0.11) / 2.758),
      23,
      8,
      [0.28, 1, 0],
      0.0048,
    );
    D(
      q,
      'warning',
      (u, v) => rail(0.216 - 0.137 * v, (1.672 + 0.265 * (s === 1 ? 1 - u : u) - 0.11) / 2.758),
      12,
      5,
      [0.32, 1, 0],
      0.0051,
    );
    // Amber triangular headlight, with its own chrome ledge and amber emitters.
    const lights = (u, v) => {
      let z = 1.755 + 0.709 * v;
      let a = at(
        [
          [0.393, 0.498],
          [0.347, 0.576],
          [0.353, 0.589],
          [0.261, 0.621],
          [0.274, 0.633],
          [0.342, 0.648],
          [0.417, 0.467],
        ],
        v,
      );
      return add(hull(z, a[0] + u * (a[1] - a[0])), [0.007, 0.005, 0]);
    };
    sheet(q, M.brass, 13, 32, lights, [-0.012, -0.008, 0], [1, 1, 0]);
    const lens = (u, v) =>
      add(
        lights(0.057 + 0.876 * u, 0.019 + 0.96 * v),
        mul([1, 0.694, 0], 0.003 + 0.011 * Math.sin(u * pi) * Math.sin(v * pi)),
      );
    sheet(q, M.amber, 12, 26, lens, [-0.007, -0.003, 0], [1, 1, 0], M.orange);
    seam(q, M.orange, (u) => add(lens(0.581, 0.057 + 0.889 * u), [0.003, 0.001, 0]), 0.0036, 32);
    rig.lamps.push({
      parent: q,
      pt: add(lens(0.387, 0.648), [0.03, 0.021, 0.043]),
      color: 0xffb024,
      size: 0.296,
    });
    const bottom = surf([
      [
        [0.203, 0.064, 1.651],
        [0.271, 0.054, 0.739],
        [0.494, 0.058, 0.303],
        [0.596, 0.069, -0.522],
        [0.401, 0.063, -1.294],
      ],
      [
        [0.22, 0.188, 1.673],
        [0.311, 0.209, 0.632],
        [0.582, 0.259, 0.334],
        [0.681, 0.267, -0.377],
        [0.458, 0.316, -1.29],
      ],
      [
        [0.239, 0.274, 1.686],
        [0.409, 0.329, 0.723],
        [0.509, 0.382, 0.298],
        [0.612, 0.402, -0.56],
        [0.475, 0.543, -1.338],
      ],
    ]);
    sheet(q, M.ice, 36, 11, bottom, [-0.021, 0, 0], X);
    seam(q, M.dark, (t) => bottom(t, 0.24), 0.0058, 41);
    const diffuser = surf([
      [
        [0.105, 0.056, -1.796],
        [0.209, 0.061, -1.622],
        [0.358, 0.063, -1.529],
        [0.448, 0.064, -1.433],
      ],
      [
        [0.106, 0.267, -1.927],
        [0.223, 0.261, -1.857],
        [0.399, 0.419, -1.681],
        [0.514, 0.428, -1.408],
      ],
      [
        [0.14, 0.571, -2.042],
        [0.271, 0.578, -1.944],
        [0.433, 0.576, -1.702],
        [0.479, 0.611, -1.414],
      ],
    ]);
    sheet(q, M.grey, 22, 12, diffuser, [0, 0, 0.053], back);
    side(
      q,
      M.carbon,
      [
        [-1.831, 0.034],
        [-2.048, 0.567],
        [-1.934, 0.621],
        [-1.548, 0.206],
        [-1.524, 0.036],
      ],
      0.09,
      0.042,
      0.006,
    );
  });
  seam(g, M.gap, (t) => [0, sample(1.992 + 0.877 * t)[4] + 0.001, 1.992 + 0.877 * t], 0.0062, 33);
  skin(g, M.white, 42, [
    [0.043, 0.893, 0.104, 0.06, 0, 0.775],
    [0.118, 0.929, 0.122, 0.059, 0, 0.81],
    [0.249, 0.934, 0.094, 0.046, 0, 0.841],
    [0.372, 0.916, 0.027, 0.028, 0, 0.851],
    [0.386, 0.91, 0.003, 0.004, 0, 0.816],
  ]);
  D(
    g,
    'kite',
    (u, v) => [
      (u - 0.5) * 0.116,
      0.981 + (v - 0.5) * 0.022 - 0.008 * (2 * u - 1) ** 2,
      0.257 - (v - 0.5) * 0.108,
    ],
    11,
    7,
    Y,
    0.003,
  );
  // Roof intake, pivoted antenna and longitudinal air spine.
  skin(g, M.blue, 25, [
    [-0.491, 1.072, 0.042, 0.044, 0, 0.75],
    [-0.272, 1.112, 0.103, 0.059, 0, 0.86],
    [-0.072, 1.092, 0.128, 0.099, 0, 0.773],
    [0.051, 1.047, 0.086, 0.078, 0, 0.771],
    [0.114, 1.024, 0.04, 0.035, 0, 0.828],
  ]);
  skin(g, M.ice, 35, [
    [-0.5, 1.194, 0.013, 0.017, 0, 0.607],
    [-0.362, 1.185, 0.058, 0.041, 0, 0.772],
    [-0.226, 1.19, 0.114, 0.057, 0, 0.786],
    [-0.09, 1.187, 0.099, 0.052, 0, 0.802],
    [0.026, 1.168, 0.053, 0.046, 0, 0.669],
    [0.097, 1.142, 0.005, 0.006, 0, 0.838],
  ]);
  const spine = hinge(rig, g, 'Antenna', [0, 1.199, -0.219], (b, h) => [
    [0, 0, 0],
    [0.36 * h, 0, 0],
    [1, 1 + 0.24 * h, 1],
  ]);
  side(
    spine,
    M.cool,
    [
      [-0.12, 1.191],
      [-0.407, 1.419],
      [-0.443, 1.435],
      [-0.456, 1.426],
      [-0.312, 1.186],
    ],
    -0.014,
    0.028,
    0.009,
  );
  skin(g, M.white, 29, [
    [-2.129, 0.718, 0.006, 0.011, 0, 0.659],
    [-1.967, 0.77, 0.067, 0.061, 0, 0.684],
    [-1.586, 0.799, 0.094, 0.082, 0, 0.755],
    [-1.258, 0.85, 0.107, 0.094, 0, 0.833],
    [-0.992, 0.913, 0.101, 0.085, 0, 0.811],
    [-0.693, 0.98, 0.13, 0.079, 0, 0.731],
    [-0.469, 1.026, 0.11, 0.09, 0, 0.8],
    [-0.35, 1.045, 0.058, 0.042, 0, 0.979],
  ]);
  skin(g, M.cyan, 24, [
    [-0.89, 0.996, 0.006, 0.009, 0, 0.799],
    [-0.792, 1.016, 0.061, 0.025, 0, 0.821],
    [-0.704, 1.032, 0.075, 0.043, 0, 0.913],
    [-0.626, 1.026, 0.056, 0.026, 0, 0.867],
  ]);
}
// Each lower canard telescopes on a spar until both inner tips meet in the centre.
// The upper vanes, front nacelles and wheel hoods use separate pivots.
function forward(root, M, D, rig, race) {
  twin(root, 'Front_assembly', (q, s, tag) => {
    const fair = hinge(rig, q, 'Leading_edge_' + tag, [1.214, 0.211, 2.441], (b, h, a) => [
      [0.008 * h, 0.006 * b, -0.018 * b],
      [0.035 * a * (1 - h), 0, 0],
    ]);
    const ribs = [
      [1.927, 1.17, 0.209, 1.226, 0.297, 1.428, 0.197, 1.453, 0.112],
      [1.996, 1.105, 0.296, 1.226, 0.368, 1.406, 0.279, 1.482, 0.069],
      [2.113, 1.076, 0.308, 1.215, 0.383, 1.362, 0.273, 1.444, 0.051],
      [2.347, 1.064, 0.263, 1.212, 0.327, 1.319, 0.258, 1.395, 0.049],
      [2.613, 1.05, 0.212, 1.221, 0.269, 1.299, 0.191, 1.346, 0.051],
      [2.775, 1.069, 0.179, 1.231, 0.208, 1.276, 0.16, 1.304, 0.047],
      [2.988, 1.134, 0.132, 1.229, 0.156, 1.258, 0.113, 1.271, 0.045],
      [3.17, 1.193, 0.077, 1.231, 0.089, 1.245, 0.073, 1.251, 0.043],
      [3.268, 1.223, 0.044, 1.232, 0.048, 1.235, 0.043, 1.238, 0.039],
    ];
    const blade = (u, v) => {
      let [z, x, y, c, h, x1, y1, r, b] = at(ribs, v);
      return at(
        [
          [x, b, z],
          [x, y, z],
          [c, h, z],
          [x1, y1, z],
          [r, b + 0.048 * (1 - v), z],
          [r, b, z],
          [x, b, z],
        ],
        u,
      );
    };
    sheet(fair, M.ice, 27, 59, blade, [-0.005, -0.008, 0], Y);
    const cheek = (u, v) => blade(0.779 - 0.295 * v, 0.115 + 0.716 * (s > 0 ? 1 - u : u));
    D(fair, 'zig', cheek, 34, 10, [1, 0.55, 0]);
    D(
      fair,
      'warning',
      (u, v) => blade(0.698 - 0.051 * v, 0.43 + 0.134 * (s > 0 ? 1 - u : u)),
      12,
      4,
      X,
      0.005,
    );
    D(
      fair,
      'ring',
      (u, v) => blade(0.641 - 0.103 * v, 0.071 + 0.103 * u),
      15,
      11,
      [1, 0.24, 0],
      0.006,
    );
    const front = hinge(rig, q, 'Joining_plane_' + tag, [1.129, 0.114, 2.668], (b, h, a) => {
      const k = smooth(h, 0.019, 0.974);
      return [
        [0.009 * k, 0.014 * k, -0.018 * b],
        [-0.103 * a * (1 - h), 0, -0.025 * a * (1 - h)],
        [1 + 0.567494 * k, 1, 1 + 0.089 * k],
      ];
    });
    const lower = surf([
      [
        [0.403, 0.079, 3.074],
        [0.613, 0.083, 2.969],
        [0.817, 0.112, 2.887],
        [0.963, 0.126, 2.856],
        [1.137, 0.146, 2.791],
      ],
      [
        [0.403, 0.099, 3.039],
        [0.647, 0.116, 2.934],
        [0.819, 0.139, 2.846],
        [0.989, 0.156, 2.789],
        [1.16, 0.175, 2.739],
      ],
      [
        [0.403, 0.104, 2.967],
        [0.637, 0.132, 2.842],
        [0.804, 0.15, 2.751],
        [0.966, 0.167, 2.666],
        [1.127, 0.194, 2.58],
      ],
      [
        [0.403, 0.088, 2.886],
        [0.65, 0.127, 2.741],
        [0.831, 0.15, 2.629],
        [0.947, 0.173, 2.579],
        [1.142, 0.191, 2.449],
      ],
      [
        [0.403, 0.079, 2.856],
        [0.699, 0.137, 2.693],
        [0.816, 0.151, 2.612],
        [0.868, 0.166, 2.528],
        [1.15, 0.204, 2.373],
      ],
    ]);
    sheet(front, M.ice, 33, 16, lower, [0, -0.033, 0], Y, M.cool);
    seam(front, M.cool, (u) => lower(u, 0.032), 0.0055, 35);
    D(
      front,
      'warning',
      (u, v) => lower(0.095 + 0.301 * (s > 0 ? u : 1 - u), 0.139 + 0.266 * v),
      18,
      6,
    );
    D(front, 'zig', (u, v) => lower(0.38 + 0.56 * u, 0.211 + 0.537 * v), 19, 8);
    const join = (u, v) => add(lower(0.028 + 0.42 * u, 0.115 + 0.24 * v), [0, 0.005, 0]);
    seam(front, M.grey, (u) => join(u, 0), 0.0034, 16);
    const rocker = hinge(rig, q, 'Upper_canard_' + tag, [1.22, 0.371, 2.22], (b, h, a) => [
      [0.006 * h, 0.022 * b, -0.029 * h],
      [0.039 * b, -0.036 * h, 0.051 * a],
    ]);
    const bed = (u, v) =>
      add(blade(0.203 + 0.253 * u, 0.082 + 0.509 * v), [0.003, 0.017 - 0.007 * v, 0]);
    sheet(rocker, M.black, 19, 33, bed, [0, -0.065, 0.006], Y);
    const topper = surf([
      [
        [1.226, 0.487, 1.874],
        [1.236, 0.5, 1.963],
        [1.175, 0.486, 2.061],
        [1.102, 0.401, 2.178],
        [1.126, 0.323, 2.414],
        [1.18, 0.298, 2.645],
        [1.216, 0.249, 2.761],
      ],
      [
        [1.233, 0.499, 1.894],
        [1.241, 0.526, 1.986],
        [1.221, 0.525, 2.116],
        [1.217, 0.477, 2.239],
        [1.223, 0.404, 2.436],
        [1.219, 0.325, 2.642],
        [1.22, 0.259, 2.746],
      ],
      [
        [1.241, 0.469, 1.914],
        [1.288, 0.445, 1.992],
        [1.336, 0.382, 2.096],
        [1.337, 0.368, 2.203],
        [1.298, 0.318, 2.419],
        [1.244, 0.273, 2.636],
        [1.225, 0.239, 2.744],
      ],
    ]);
    sheet(rocker, M.white, 45, 18, topper, [0, -0.055, 0], Y);
    const flick = surf([
      [
        [0.738, 0.252, 2.49],
        [0.865, 0.309, 2.451],
        [1.016, 0.349, 2.41],
        [1.187, 0.409, 2.365],
      ],
      [
        [0.752, 0.289, 2.387],
        [0.89, 0.357, 2.344],
        [1.038, 0.397, 2.292],
        [1.195, 0.435, 2.269],
      ],
      [
        [0.827, 0.272, 2.283],
        [0.913, 0.35, 2.244],
        [1.062, 0.391, 2.181],
        [1.185, 0.429, 2.163],
      ],
    ]);
    sheet(rocker, M.white, 17, 11, flick, [0, -0.028, 0], Y, M.cool);
    const lamp = (u, v) =>
      add(topper(0.229 + 0.516 * u, 0.622 + (0.243 * v - 0.118) * Math.sin(pi * u) ** 0.72), [
        0.003,
        0.005 + 0.01 * Math.sin(pi * u) * Math.sin(pi * v),
        0,
      ]);
    sheet(rocker, M.amber, 25, 7, lamp, [0, -0.007, 0], Y, M.brass);
    seam(rocker, M.orange, (t) => lamp(t, 0.511), 0.0034);
    rig.lamps.push({
      parent: rocker.parent,
      pt: [0.018, 0.066, 0.026],
      color: 0xff9010,
      size: 0.161,
    });
    const cover = hinge(rig, q, 'Forewheel_hood_' + tag, [1.223, 0.442, 2.104], (b, h) => {
      const k = smooth(h, 0, 0.931);
      return [
        [0.003, -0.141 * (1 - k), 0.123 * (1 - k)],
        null,
        [0.344 + 0.656 * k, 0.319 + 0.681 * k, 0.093 + 0.907 * k],
      ];
    });
    const coverRow = [
      [0.791, 1.16, 0.467, 0.293, 0.045],
      [0.886, 1.197, 0.531, 0.37, 0.143],
      [1.126, 1.206, 0.577, 0.382, 0.206],
      [1.41, 1.205, 0.594, 0.399, 0.226],
      [1.682, 1.211, 0.61, 0.378, 0.228],
      [1.871, 1.219, 0.591, 0.359, 0.221],
      [2.04, 1.216, 0.557, 0.342, 0.173],
      [2.237, 1.223, 0.496, 0.308, 0.119],
      [2.427, 1.224, 0.413, 0.296, 0.065],
    ];
    const hood = (u, v) => {
      const [z, x, y, k, w] = at(coverRow, v),
        p = (u - 0.5) * pi;
      return [x + w * signpow(Math.sin(p), 0.767), k + (y - k) * Math.cos(p) ** 0.687, z];
    };
    sheet(cover, M.white, 26, 41, hood, [0, -0.024, 0], Y, M.ice);
    for (let k of [0.091, 0.953]) seam(cover, M.ice, (t) => hood(k, t), 0.0071, 35);
    const ports = (u, v) => {
      const a = u * tau;
      return add(
        hood(0.702 + 0.155 * v * Math.cos(a), 0.586 + 0.226 * v * Math.sin(a)),
        [0.003, 0.009, 0],
      );
    };
    grid(cover, M.grey, 42, 9, ports);
    seam(cover, M.metal, (u) => ports(u, 1), 0.0078, 38);
    const hoods = (u, v) => {
      const p = ports(u, v * 0.906);
      return add(p, [0.003, 0.003, 0]);
    };
    grid(cover, M.blue, 41, 7, hoods);
    for (let [z, d] of [
      [0.498, 0.064],
      [0.651, 0.044],
      [0.713, 0.026],
    ]) {
      let pt = add(hood(0.69, z), [0.007, 0.02, 0]);
      let ax = [0.453, 0.849, 0.135];
      cyl(cover, M.metal, pt, d, 0.022, ax, 26);
      hoop(cover, M.chrome, pt, d * 0.798, 0.0087, ax, 26, 6);
      cyl(cover, M.cyan, add(pt, mul(ax, 0.013)), d * 0.678, 0.012, ax, 23);
      cyl(cover, M.light, add(pt, mul(ax, 0.022)), d * 0.31, 0.005, ax, 19);
    }
    const support = surf([
      [
        [0.188, 0.138, 2.065],
        [0.527, 0.151, 2.179],
        [0.892, 0.178, 2.254],
        [1.153, 0.171, 2.258],
      ],
      [
        [0.204, 0.164, 1.918],
        [0.447, 0.178, 2.038],
        [0.79, 0.205, 2.062],
        [1.118, 0.239, 2.076],
      ],
    ]);
    sheet(q, M.dark, 8, 5, (u, v) => support(0.832 + 0.165 * u, v), [0, -0.024, 0], Y);
    rod(q, M.dark, [1.029, 0.156, 1.733], [1.201, 0.164, 2.098], 0.027);
  });
}
// The two short side ducts have rounded rectilinear mouths, an inner lip, and
// nine individually modelled louvres. Their leading sleeves slide forward.
function ducts(root, M, D, rig, race) {
  twin(root, 'Side_duct', (g, s, tag) => {
    const shape = [
      [-1.293, 0.281, 0.088, 0.079, 0.708, 0.641],
      [-1.137, 0.278, 0.139, 0.117, 0.767, 0.746],
      [-0.924, 0.29, 0.184, 0.158, 0.779, 0.759],
      [-0.622, 0.309, 0.242, 0.201, 0.799, 0.795],
      [-0.377, 0.327, 0.254, 0.243, 0.798, 0.879],
      [-0.19, 0.335, 0.256, 0.251, 0.795, 0.882],
      [0.059, 0.319, 0.248, 0.258, 0.789, 0.831],
      [0.219, 0.319, 0.246, 0.252, 0.788, 0.811],
      [0.381, 0.318, 0.223, 0.217, 0.79, 0.8],
    ];
    skin(g, M.ice, 49, shape);
    const outer = (z, u) => {
      let [_, y, w, h, x, e] = profile(shape, z);
      return [x + w * signpow(Math.cos(u), e), y + h * signpow(Math.sin(u), e), z];
    };
    D(g, 'pontoon', (u, v) => outer(-0.418 - 0.926 * s * (u - 0.5), -0.129 + 0.679 * v), 34, 10, X);
    seam(
      g,
      M.metal,
      (u) => add(outer(-0.984 + u * 1.13, -0.364 + 0.177 * Math.min(1, u * 5)), [0.003, 0, 0]),
      0.0052,
      33,
    );
    seam(g, M.grey, (t) => outer(0.226 - 0.177 * t, 0.07 + 0.682 * t), 0.0065, 15);
    const slide = hinge(rig, g, 'Ram_air_' + tag, [0.789, 0.321, 0.208], (b, h) => [
      [0, 0.009 * b, 0.056 * b + 0.045 * h],
      [0.015 * b, 0, 0],
      [1 + 0.026 * b, 1 + 0.04 * b, 1],
    ]);
    const cross = (a, w, h, z, base = 0.319, f = 0.741) => {
      return [0.792 + w * signpow(Math.cos(a), f), base + h * signpow(Math.sin(a), f), z];
    };
    const lip = (u, v) => {
      const a = u * tau;
      const [z, w, h, y, e] = at(
        [
          [0.073, 0.223, 0.24, 0.318, 0.842],
          [0.153, 0.242, 0.264, 0.323, 0.796],
          [0.321, 0.245, 0.26, 0.321, 0.741],
          [0.453, 0.229, 0.235, 0.316, 0.726],
          [0.508, 0.216, 0.198, 0.313, 0.706],
          [0.517, 0.201, 0.187, 0.317, 0.695],
          [0.51, 0.179, 0.171, 0.323, 0.718],
          [0.461, 0.171, 0.17, 0.324, 0.719],
          [0.348, 0.152, 0.154, 0.334, 0.747],
        ],
        v,
      );
      const k = v < 0.27 ? Math.pow(1 - v / 0.27, 1.48) : 0;
      return cross(
        a,
        w,
        h,
        z - 0.153 * Math.max(0, Math.sin(a)) ** 4 * k + 0.064 * (Math.sin(a) - 0.067),
        y,
        e,
      );
    };
    weldTube(slide, M.metal, lip, race ? 28 : 52, race ? 13 : 27);
    for (let t of [0.014, 0.712])
      seam(slide, t > 0.2 ? M.grey : M.gap, (u) => lip(u, t), 0.0057, 43);
    const rim = (u, v) => cross(u * tau, 0.161 * v, 0.157 * v, 0.441, 0.331, 0.68);
    grid(slide, M.black, 38, 4, rim);
    for (let i = -4; i <= 4; i++) {
      let w = 0.308 * Math.sqrt(1 - (i / 5) ** 2);
      box(
        slide,
        M.black,
        [0.792, 0.332 + i * 0.029, 0.457],
        [w, 0.009, 0.032],
        0.002,
        [0.056, 0, 0],
      );
    }
    D(slide, 'duct', (u, v) => lip(0.325 - 0.15 * u, 0.44 - 0.363 * v), 16, 14, Y, 0.005);
    const spine = (u, v) => add(outer(-1.037 - 0.249 * v, pi * u), [0, 0, 0.041]);
    sheet(g, M.ice, 21, 4, spine, [0, -0.019, 0]);
    const exit = (u, v) =>
      cross(
        u * tau,
        0.146 * (1 - 0.21 * v),
        0.134 * (1 - 0.201 * v),
        -1.21 - 0.095 * v,
        0.279,
        0.575,
      );
    weldTube(g, M.cool, exit, 32, 6);
    grid(g, M.black, 32, 5, (u, v) => cross(u * tau, 0.107 * v, 0.096 * v, -1.302, 0.279, 0.61));
    seam(g, M.grey, (u) => exit(u, 1), 0.006, 29);
    const buttress = surf([
      [
        [0.304, 0.116, 0.58],
        [0.536, 0.101, 0.285],
        [0.778, 0.155, 0.193],
      ],
      [
        [0.442, 0.366, 0.6],
        [0.551, 0.395, 0.194],
        [0.756, 0.324, -0.024],
      ],
      [
        [0.417, 0.485, -0.055],
        [0.571, 0.467, -0.263],
        [0.714, 0.403, -0.453],
      ],
    ]);
    sheet(g, M.ice, 17, 13, buttress, [0, -0.042, -0.084], Y);
  });
}
// Rear deck: swept front spars, separated rear ligaments, split central brake light.
function deck(root, M, D, rig, race) {
  twin(root, 'Rear_deck', (q, s, tag) => {
    const girder = surf([
      [
        [0.217, 0.434, -0.294],
        [0.443, 0.424, -0.335],
        [0.639, 0.47, -0.521],
        [0.833, 0.548, -0.691],
        [1.174, 0.677, -0.956],
        [1.412, 0.781, -1.077],
        [1.626, 0.713, -1.174],
        [1.705, 0.385, -1.246],
      ],
      [
        [0.184, 0.536, -0.368],
        [0.455, 0.541, -0.406],
        [0.64, 0.549, -0.583],
        [0.876, 0.645, -0.762],
        [1.166, 0.737, -0.985],
        [1.422, 0.812, -1.134],
        [1.646, 0.737, -1.193],
        [1.716, 0.44, -1.289],
      ],
      [
        [0.179, 0.642, -0.417],
        [0.472, 0.621, -0.524],
        [0.621, 0.634, -0.701],
        [0.863, 0.699, -0.863],
        [1.208, 0.787, -1.11],
        [1.42, 0.824, -1.183],
        [1.662, 0.742, -1.25],
        [1.73, 0.507, -1.332],
      ],
      [
        [0.176, 0.702, -0.723],
        [0.422, 0.691, -0.711],
        [0.599, 0.673, -0.838],
        [0.881, 0.72, -1.023],
        [1.237, 0.794, -1.238],
        [1.466, 0.866, -1.286],
        [1.673, 0.779, -1.347],
        [1.727, 0.587, -1.411],
      ],
      [
        [0.142, 0.714, -1.077],
        [0.403, 0.701, -1.102],
        [0.555, 0.643, -1.067],
        [0.878, 0.722, -1.279],
        [1.157, 0.77, -1.438],
        [1.449, 0.881, -1.508],
        [1.716, 0.796, -1.526],
        [1.734, 0.64, -1.608],
      ],
    ]);
    sheet(q, M.white, 51, 29, girder, [0, -0.031, -0.044], Y, M.ice);
    const line = (k, t) => add(girder(k, t), [0.003, 0.003, 0.001]);
    seam(q, M.gap, (t) => line(0.302, t), 0.0063, 25);
    seam(q, M.ice, (t) => line(0.311, t), 0.0035, 25);
    const flank = (u, v) => girder(0.322 + 0.282 * (s === 1 ? u : 1 - u), v);
    D(q, 'ceramic', (u, v) => flank(0.069 + 0.791 * u, 0.659 + 0.171 * v), 24, 6, [0, 1, 0.32]);
    D(q, 'zig', (u, v) => girder(0.336 + 0.246 * u, 0.296 + 0.363 * v), 16, 9, [0, 1, 0.21]);
    D(q, 'warning', (u, v) => flank(0.188 + 0.37 * u, 0.171 + 0.105 * v), 16, 5, [0, 1, 0.4]);
    D(q, 'zig', (u, v) => girder(0.159 + 0.115 * u, 0.256 + 0.274 * v), 12, 9, [0, 1, 0.19]);
    const returnArm = surf([
      [
        [0.061, 0.6, -1.671],
        [0.346, 0.614, -1.597],
        [0.667, 0.61, -1.709],
        [1.053, 0.711, -1.916],
        [1.321, 0.735, -2.032],
      ],
      [
        [0.021, 0.679, -1.754],
        [0.342, 0.693, -1.713],
        [0.727, 0.708, -1.815],
        [1.039, 0.798, -2.005],
        [1.282, 0.853, -2.095],
      ],
      [
        [0.027, 0.744, -1.994],
        [0.29, 0.706, -1.849],
        [0.698, 0.712, -1.917],
        [1.116, 0.818, -2.172],
        [1.347, 0.893, -2.306],
      ],
      [
        [0.016, 0.682, -2.095],
        [0.272, 0.65, -1.978],
        [0.637, 0.647, -2.046],
        [1.109, 0.757, -2.286],
        [1.431, 0.857, -2.417],
      ],
    ]);
    sheet(q, M.ice, 34, 19, returnArm, [0, -0.071, 0.021], Y);
    const saddle = surf([
      [
        [0.022, 0.744, -0.651],
        [0.173, 0.74, -0.561],
        [0.354, 0.732, -0.523],
        [0.523, 0.629, -0.545],
        [0.6, 0.523, -0.51],
      ],
      [
        [0.055, 0.79, -0.915],
        [0.19, 0.751, -0.811],
        [0.354, 0.706, -0.782],
        [0.495, 0.657, -0.756],
        [0.564, 0.547, -0.721],
      ],
      [
        [0.085, 0.806, -1.298],
        [0.201, 0.771, -1.231],
        [0.337, 0.749, -1.211],
        [0.46, 0.688, -1.138],
        [0.551, 0.588, -1.069],
      ],
      [
        [0.038, 0.786, -1.693],
        [0.158, 0.786, -1.679],
        [0.323, 0.764, -1.654],
        [0.423, 0.727, -1.599],
        [0.478, 0.635, -1.548],
      ],
      [
        [0.011, 0.774, -2.044],
        [0.164, 0.751, -1.966],
        [0.303, 0.794, -1.945],
        [0.401, 0.738, -1.887],
        [0.456, 0.622, -1.841],
      ],
    ]);
    sheet(q, M.ice, 34, 37, saddle, [0, -0.129, 0.037], Y);
    const glass = (u, v) => {
      const [x, w, z] = at(
        [
          [0.309, 0.041, -0.562],
          [0.326, 0.091, -0.631],
          [0.335, 0.116, -0.83],
          [0.333, 0.121, -1.056],
          [0.329, 0.103, -1.127],
          [0.318, 0.099, -1.242],
          [0.333, 0.029, -1.343],
        ],
        v,
      );
      return [x + w * (2 * u - 1), 0.731 + 0.066 * v + 0.019 * Math.sin(pi * u), z];
    };
    sheet(q, M.ice, 12, 23, (u, v) => add(glass(u, v), [0, -0.012, 0]), [0, -0.083, 0]);
    sheet(q, M.cyan, 17, 27, glass, [0, -0.015, 0], Y, M.metal);
    for (let n of [0, 1]) seam(q, M.metal, (t) => glass(n, t), 0.008, 29);
    const axis = [0.061, 1, -0.076],
      disc = [0.326, 0.772, -0.699];
    for (let [a, r, m] of [
      [0, 0.098, M.cyan],
      [0.007, 0.078, M.blue],
      [0.014, 0.057, M.cyan],
      [0.021, 0.035, M.light],
    ])
      cyl(q, m, add(disc, [0, a, 0]), r, 0.018, axis, 28);
    hoop(q, M.cyan, [0.326, 0.795, -0.699], 0.063, 0.008, axis, 36);
    for (let k of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const u = 0.5 + k * (0.126 + 0.21 * j);
        pipe(
          q,
          j ? M.blue : M.light,
          [
            glass(u, 0.376),
            glass(u + 0.051 * k, 0.48),
            glass(u + 0.042 * k, 0.598),
            glass(u, 0.741),
            glass(u, 0.824),
          ].map((p) => add(p, [0, 0.008, 0])),
          0.011,
          true,
          7,
        );
      }
    }
    for (let j of [0.38, 0.489, 0.594, 0.765, 0.81]) {
      box(
        q,
        M.cyan,
        add(glass(0.538, j), [0, 0.012, 0]),
        [0.131, 0.021, 0.034],
        0.008,
        [-0.08, 0.31, 0.04],
      );
    }
    const light = (u, v) => add(returnArm(0.01 + 0.247 * u, 0.711 + 0.288 * v), [0, 0.018, -0.009]);
    sheet(q, M.ruby, 18, 9, light, [0, -0.026, 0.007], back);
    const signal = (u, v) => {
      const p = saddle(0.246 + 0.401 * u, 0.93 + 0.066 * v);
      return add(p, [0, 0.005, -0.003]);
    };
    sheet(q, M.red, 13, 5, signal, [0, -0.021, 0.004], Y);
    seam(q, M.red, (t) => light(t, 0.887), 0.007, 21);
    D(
      q,
      'warning',
      (u, v) => saddle(0.279 + 0.304 * (s > 0 ? u : 1 - u), 0.824 + 0.048 * v),
      10,
      5,
    );
  });
  skin(root, M.ruby, 27, [
    [-2.146, 0.691, 0.011, 0.009, 0, 0.699],
    [-2.075, 0.696, 0.073, 0.082, 0, 0.614],
    [-1.963, 0.708, 0.064, 0.084, 0, 0.611],
    [-1.855, 0.743, 0.022, 0.043, 0, 0.672],
  ]);
}
// Both nacelles sit above the wheels. A belly fence runs down the inner face
// of each arch, separated from the forward bulkhead by the visible opening.
function nacelles(root, M, D, rig, race) {
  twin(root, 'Jet_bank', (q, s, tag) => {
    const x = 1.42,
      y = 0.981;
    const cr = [
      [-2.653, 0.953, 0.295, 0.217, x, 0.785],
      [-2.433, 0.984, 0.296, 0.256, x, 0.848],
      [-2.28, 0.994, 0.304, 0.236, x, 0.907],
      [-2.132, 0.989, 0.302, 0.225, x, 0.921],
      [-1.937, 0.976, 0.303, 0.206, x, 0.91],
      [-1.646, 0.941, 0.303, 0.179, x, 0.956],
      [-1.441, 0.914, 0.284, 0.161, x, 0.948],
      [-1.259, 0.872, 0.239, 0.112, x, 0.921],
      [-1.132, 0.842, 0.129, 0.043, x, 0.884],
      [-1.107, 0.847, 0.033, 0.014, x, 0.893],
    ];
    const outer = (z, t) => {
      let [_, h, w, r, X, e] = profile(cr, z);
      return [X + w * signpow(Math.cos(t), e), h + r * signpow(Math.sin(t), e), z];
    };
    const cap = (u, v) => outer(-2.571 + 1.463 * v, -0.269 + u * (pi + 0.538));
    sheet(q, M.ice, 43, 61, cap, [0, -0.043, 0], Y);
    seam(q, M.gap, (t) => cap(0, t), 0.0064, 50);
    seam(q, M.grey, (t) => cap(1, t), 0.006, 47);
    D(
      q,
      'mark',
      (u, v) => outer(-2.032 - 0.713 * (s > 0 ? u - 0.5 : 0.5 - u), 0.083 + 0.535 * v),
      27,
      9,
      X,
      0.005,
    );

    const lower = surf([
      [
        [1.214, 0.846, -1.228],
        [1.368, 0.838, -1.157],
        [1.51, 0.829, -1.161],
        [1.576, 0.801, -1.199],
      ],
      [
        [1.147, 0.837, -1.431],
        [1.341, 0.848, -1.374],
        [1.581, 0.843, -1.437],
        [1.694, 0.788, -1.427],
      ],
      [
        [1.121, 0.893, -1.819],
        [1.348, 0.918, -1.782],
        [1.598, 0.906, -1.773],
        [1.706, 0.88, -1.802],
      ],
      [
        [1.132, 0.895, -2.076],
        [1.389, 0.912, -2.11],
        [1.573, 0.933, -2.096],
        [1.708, 0.893, -2.095],
      ],
      [
        [1.149, 0.831, -2.579],
        [1.37, 0.796, -2.529],
        [1.543, 0.784, -2.567],
        [1.69, 0.807, -2.616],
      ],
    ]);
    sheet(q, M.ice, 23, 48, lower, [0, -0.077, 0], Y, M.grey);
    const arch = (u, v) => {
      const [z, r, h] = at(
        [
          [-1.268, 1.706, 0.713],
          [-1.429, 1.729, 0.761],
          [-1.591, 1.735, 0.786],
          [-1.828, 1.742, 0.852],
          [-2.009, 1.742, 0.879],
          [-2.223, 1.738, 0.821],
          [-2.469, 1.736, 0.824],
          [-2.739, 1.739, 0.896],
        ],
        u,
      );
      const d = z + 1.921;
      const edge = at(
        [[0.471], [0.386], [0.412], [0.55], [0.524], [0.476], [0.451], [0.654]],
        u,
      )[0];
      const bottom = Math.max(edge, 0.402 + Math.sqrt(Math.max(0, 0.433 ** 2 - d * d)));
      return [
        r + 0.011 * Math.sin(v * pi),
        bottom + (h - bottom) * v,
        z + (0.041 - 0.173 * smooth(u, 0.895, 1)) * (v - 0.51),
      ];
    };
    sheet(q, M.white, 132, 9, arch, [-0.053, 0, 0.006], X, M.ice);
    seam(q, M.ice, (t) => arch(t, 0.994), 0.0098, 66);
    seam(q, M.grey, (t) => arch(t, 0), 0.006, 81);
    D(
      q,
      'label',
      (u, v) => arch(0.756 + 0.202 * (s > 0 ? u : 1 - u), 0.459 + 0.426 * v),
      21,
      9,
      X,
      0.006,
    );
    D(
      q,
      'warning',
      (u, v) => arch(0.041 + 0.071 * (s > 0 ? u : 1 - u), 0.321 + 0.153 * v),
      11,
      4,
      X,
      0.005,
    );
    const fair = (u, v) => mix(arch(u, 1), outer(-1.264 - 1.328 * u, -0.222), v);
    sheet(q, M.ice, 52, 6, fair, [0, -0.045, 0], Y);

    const lip = (u, v) => [
      1.736 - 0.575 * u,
      0.402 + 0.438 * Math.sin(0.181 + 2.829 * v),
      -1.92 + 0.438 * Math.cos(0.181 + 2.829 * v),
    ];
    sheet(q, M.grey, 6, 38, lip, [0, 0.021, 0], Y);
    seam(q, M.gap, (t) => add(lip(0.002, t), [0.006, 0, 0]), 0.006, 39);
    const under = surf([
      [
        [1.455, 0.756, -1.388],
        [1.406, 0.635, -1.36],
        [1.351, 0.442, -1.33],
        [1.278, 0.31, -1.312],
        [1.137, 0.261, -1.177],
      ],
      [
        [1.297, 0.751, -1.494],
        [1.214, 0.622, -1.466],
        [1.173, 0.458, -1.439],
        [1.084, 0.356, -1.416],
        [1.014, 0.272, -1.347],
      ],
      [
        [1.163, 0.764, -1.635],
        [1.105, 0.659, -1.614],
        [1.024, 0.539, -1.599],
        [0.988, 0.439, -1.576],
        [0.961, 0.309, -1.512],
      ],
    ]);
    const scoop = (u, v) => {
      const p = under(u, v);
      return [p[0] + u * 0.043, p[1] - 0.016 * u, p[2]];
    };
    sheet(q, M.ice, 22, 11, scoop, [-0.039, -0.023, 0.009], Z);
    seam(q, M.ice, (v) => scoop(1, v), 0.019, 17);
    const vane = (u, v) => {
      let p = arch(0.669 + 0.331 * u, v);
      return [1.124 + 0.061 * u, p[1] + 0.043, p[2]];
    };
    sheet(q, M.ice, 29, 9, vane, [0.026, 0.004, 0], negX);
    const ledge = (u, v) => [
      1.109 + 0.621 * u,
      0.765 + 0.019 * Math.sin(u * pi) - 0.019 * v,
      -2.298 - 0.388 * v,
    ];
    sheet(q, M.grey, 18, 10, ledge, [0, -0.068, 0.007]);
    const frontMouth = surf([
      [
        [1.181, 0.84, -1.271],
        [1.283, 0.799, -1.18],
        [1.431, 0.783, -1.13],
        [1.563, 0.793, -1.176],
        [1.657, 0.818, -1.257],
      ],
      [
        [1.165, 0.875, -1.275],
        [1.283, 0.855, -1.144],
        [1.43, 0.841, -1.101],
        [1.589, 0.851, -1.167],
        [1.667, 0.853, -1.266],
      ],
    ]);
    sheet(q, M.black, 24, 6, frontMouth, [0, 0.013, -0.011], Z);
    const ram = hinge(rig, q, 'Shoulder_intake_' + tag, [x, 0.934, -1.742], (b, h) => [
      [0, 0.024 * b, 0.016 * b],
      [0.032 * b, 0, 0],
    ]);
    const lid = (u, v) => {
      let [z, w, h, hc] = at(
        [
          [-1.102, 0.014, 0.847, 0.852],
          [-1.209, 0.161, 0.879, 0.967],
          [-1.497, 0.167, 0.984, 1.117],
          [-1.702, 0.142, 1.059, 1.157],
          [-1.797, 0.026, 1.152, 1.17],
        ],
        v,
      );
      let t = 2 * u - 1;
      const [_, m, a, d, j, e] = profile(cr, z);
      const xx = w * t * (1.055 - 0.08 * v),
        dz = d * Math.max(0, 1 - Math.abs(xx / a) ** (2 / e)) ** (e / 2);
      return [x + xx, m + dz + 0.012 + 0.033 * (1 - Math.abs(t) ** 1.31) * Math.sin(v * pi), z];
    };
    sheet(ram, M.metal, 28, 42, lid, [0, -0.049, -0.006], Y, M.grey);
    for (let i of [0, 1]) seam(ram, M.ice, (t) => lid(i, t), 0.0072, 28);
    const slit = (u, v) => {
      let a = 2 * v - 1;
      return add(
        lid(0.5 + 0.064 * (u * 2 - 1) * Math.sqrt(Math.max(0, 1 - a ** 12)), 0.308 + 0.504 * v),
        [0, 0.005, 0.004],
      );
    };
    sheet(ram, M.black, 6, 19, slit, [0, -0.009, 0], Y, M.nickel);
    outline(ram, M.grey, slit, 0.0043);
    const turbo = group(q, 'Engine_' + tag, [x, y, -2.484]);
    const outside = [
      [-0.432, 0.231],
      [-0.431, 0.247],
      [-0.42, 0.258],
      [-0.396, 0.266],
      [-0.279, 0.285],
      [-0.15, 0.289],
      [-0.039, 0.288],
      [0.034, 0.274],
      [0.062, 0.267],
    ];
    spun(turbo, M.red, E, outside, Z, 60);
    spun(
      turbo,
      M.black,
      E,
      [
        [-0.433, 0.232],
        [-0.421, 0.225],
        [-0.31, 0.22],
        [-0.164, 0.222],
      ],
      Z,
      58,
    );
    hoop(turbo, M.ruby, [0, 0, -0.427], 0.239, 0.0054, Z, 56);
    cyl(turbo, M.black, [0, 0, -0.204], 0.229, 0.053, Z, 56);
    hoop(turbo, M.grey, [0, 0, 0.037], 0.281, 0.004, Z, 56);
    for (let k of [-1, 1]) {
      const tab = surf([
        [
          [0.216 * k, 0.113, 0.005],
          [0.213 * k, 0.141, 0.042],
          [0.178 * k, 0.199, 0.048],
        ],
        [
          [0.158 * k, 0.208, 0.026],
          [0.145 * k, 0.225, 0.136],
          [0.124 * k, 0.239, 0.152],
        ],
      ]);
      sheet(turbo, M.red, 9, 6, tab, [0, -0.024, 0]);
    }
    const core = hinge(rig, turbo, 'Nozzle_' + tag, [0, 0, -0.475], (b, h) => [
      [0, 0, -0.105 * b - 0.107 * h],
      null,
      [1 + 0.056 * b + 0.063 * h, 1 + 0.056 * b + 0.063 * h, 1],
    ]);
    const fan = hinge(rig, turbo, 'Swirl_' + tag, [0, 0, -0.408], (b, h, a, phase = 0) => [
      [0, 0, -0.021 * b - 0.011 * h],
      [0, 0, s * (0.511 * b + 5 * pi * h + phase * h)],
    ]);
    for (let j = 0; j < 16; j++) {
      const p = group(fan, 'Guide');
      p.rotation.z = (j * pi) / 8;
      const f = (u, v) => {
        let theta = 0.24 * (v - 0.5) + 0.19 * u;
        return [
          (0.139 + 0.078 * v) * Math.cos(theta),
          (0.139 + 0.078 * v) * Math.sin(theta),
          -0.381 - 0.038 * u + 0.019 * v,
        ];
      };
      sheet(p, M.dark, 5, 7, f, [0, -0.005, 0], back, M.nickel);
      seam(p, M.spiral, (t) => f(0.9, t), 0.005, 8);
    }
    hoop(fan, M.spiral, [0, 0, -0.383], 0.204, 0.012, Z, 44, 7);
    spun(
      core,
      M.dark,
      E,
      [
        [-0.546, 0.135],
        [-0.487, 0.151],
        [-0.432, 0.158],
        [-0.35, 0.147],
        [-0.104, 0.128],
      ],
      Z,
      54,
    );
    for (let j = 0; j < 4; j++)
      hoop(core, M.nickel, [0, 0, -0.439 + 0.046 * j], 0.148, 0.007, Z, 52, 6);
    spun(
      core,
      M.nickel,
      E,
      [
        [-0.716, 0.085],
        [-0.713, 0.097],
        [-0.708, 0.103],
        [-0.68, 0.11],
        [-0.531, 0.139],
        [-0.459, 0.142],
        [-0.439, 0.135],
      ],
      Z,
      59,
    );
    spun(
      core,
      M.black,
      E,
      [
        [-0.716, 0.085],
        [-0.697, 0.084],
        [-0.639, 0.085],
        [-0.565, 0.089],
        [-0.461, 0.094],
      ],
      Z,
      54,
    );
    hoop(core, M.chrome, [0, 0, -0.709], 0.094, 0.005, Z, 58, 7);
    cyl(core, M.black, [0, 0, -0.54], 0.098, 0.059, Z, 48);
    hoop(core, M.spiral, [0, 0, -0.623], 0.062, 0.009, Z, 44);
    cyl(core, M.spiral, [0, 0, -0.603], 0.037, 0.018, Z, 31);
    // The spiral sits inside the sliding sleeve, clear of the stationary stator.
    const iris = hinge(rig, core, 'Helix_' + tag, [0, 0, -0.63], (b, h, a, phase = 0) => [
      [0, 0, 0.104 * (1 - h)],
      [0, 0, s * (5 * pi * h + phase * h)],
    ]);
    for (let j = 0; j < 3; j++) {
      const helix = (t) => {
        let a = (j * tau) / 3 + t * 2.652;
        let r = 0.012 + 0.063 * t;
        return [r * Math.cos(a), r * Math.sin(a), -0.655 - 0.045 * t];
      };
      seam(iris, M.spiral, helix, 0.0069, 19);
    }
    rig.nozzles.push({ parent: core.parent, pt: [0, 0, -0.257], color: 0x18d9ff, size: 0.561 });
    // The pivot travels laterally while the aerofoil rolls into a vertical fence.
    const anchor = [1.416, 1.462, -2.264];
    const fold = (b, h) => {
      const k = smooth(h, 0.069, 0.972),
        e = smooth(h, 0.003, 0.634);
      return [
        [0.465 * e, 0.023 * b - 0.313 * k, -0.241 * k],
        [0.012 * b + 0.057 * k, -0.291 * k, 0.061 * b + 1.417 * k],
        [1 - 0.235 * k, 1, 1 - 0.162 * k],
      ];
    };
    const wing = hinge(rig, q, 'Tailplane_' + tag, anchor, fold);
    const planes = [
      [0.514, 1.238, -1.963, -2.229],
      [0.576, 1.249, -1.965, -2.256],
      [1.011, 1.366, -2.054, -2.434],
      [1.342, 1.446, -2.097, -2.572],
      [1.426, 1.454, -2.098, -2.611],
      [1.497, 1.453, -2.086, -2.576],
      [1.796, 1.419, -2.039, -2.411],
      [1.952, 1.406, -2.012, -2.302],
    ];
    const aero = (u, v) => {
      let [x, h, f, b] = at(planes, u);
      return [x, h + 0.061 * v + 0.01 * Math.sin(v * pi), f + (b - f) * v];
    };
    sheet(wing, M.cool, 41, 15, aero, [0, -0.051, 0.003], Y, M.ice);
    for (let k of [0, 1]) seam(wing, M.cool, (t) => aero(t, k), 0.0075, 37);
    const across = (x) => {
      let a = 0,
        b = 1;
      for (let i = 0; i < 12; i++) {
        let k = (a + b) * 0.5;
        if (at(planes, k)[0] < x) a = k;
        else b = k;
      }
      return (a + b) * 0.5;
    };
    D(
      wing,
      'wing',
      (u, v) => aero(across(0.556 + 1.239 * (s === 1 ? u : 1 - u)), 0.055 + v * 0.874),
      45,
      13,
      Y,
      0.005,
    );
    D(wing, 'ring', (u, v) => aero(across(1.825 + 0.1 * u), 0.069 + 0.301 * v), 15, 8, Y, 0.0054);
    const base = [1.42, 1.161, -2.303];
    const rootPin = hinge(rig, q, 'Wing_pylon_' + tag, base, (b, h) => {
      const [shift, rotation, scale] = fold(b, h);
      const dir = V(0.002, -0.052, -0.019)
        .multiply(V(...scale))
        .applyEuler(new T.Euler(...rotation))
        .add(V(...add(anchor, shift)))
        .sub(V(...base));
      const length = dir.length(),
        quat = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize());
      const e = new T.Euler().setFromQuaternion(quat);
      return [
        [0, 0, 0],
        [e.x, e.y, e.z],
        [1, length / 0.252, 1 - 0.297 * h],
      ];
    });
    const pylon = surf([
      [
        [1.481, 1.147, -2.12],
        [1.483, 1.161, -2.287],
        [1.493, 1.139, -2.436],
      ],
      [
        [1.465, 1.265, -2.136],
        [1.485, 1.269, -2.237],
        [1.49, 1.272, -2.351],
      ],
      [
        [1.463, 1.436, -2.178],
        [1.46, 1.435, -2.297],
        [1.467, 1.451, -2.426],
      ],
    ]);
    sheet(rootPin, M.ice, 15, 16, pylon, [-0.099, 0, 0], X);
    hoop(q, M.grey, [1.422, 1.186, -2.313], 0.079, 0.009, Z, 26);
    cyl(q, M.ice, [1.422, 1.186, -2.322], 0.081, 0.113, Z, 23);
    const socket = hinge(rig, q, 'Spindle_' + tag, anchor, fold);
    box(socket, M.ice, [1.418, 1.407, -2.283], [0.136, 0.063, 0.21], 0.021);
  });
}
export function createZenith({ merge = true, race = false } = {}) {
  return sampleCarBody(race, () => assemble(merge, race));
}
function assemble(merge, race) {
  const model = group(null, 'Zenith_Asurada_AKF_0G'),
    M = lacquer(race),
    D = graphics(race);
  const rig = { steering: [], wheels: [], motion: [], lamps: [], nozzles: [] };
  for (const fn of [wheels, monocoque, forward, ducts, deck, nacelles]) fn(model, M, D, rig, race);
  if (merge) {
    const nodes = new Set([
      ...rig.wheels.map((w) => w.group),
      ...rig.steering.map((w) => w.group),
      ...rig.motion.map((o) => o.h),
    ]);
    for (const l of rig.lamps)
      if (!nodes.has(l.parent)) {
        l.pt = l.parent.localToWorld(V(...l.pt)).toArray();
        l.parent = model;
      }
    compact(model, nodes);
  }
  function animate({
    distance = 0,
    steer = 0,
    aero = 0,
    extension = 0,
    spiral = 0,
    phase = 0,
    headlights = false,
  } = {}) {
    const h = smooth(spiral),
      b = smooth(Math.max(extension, spiral)),
      a = lim(aero);
    rig.boost = h;
    for (const u of rig.wheels) u.group.rotation.x = distance / u.radius - 0.31;
    for (const u of rig.steering)
      u.group.rotation.y =
        u.sign * u.ratio * T.MathUtils.clamp(steer, -0.26, 0.26) * (1 - 0.81 * h);
    for (const { h: p, origin, fn } of rig.motion) {
      const [delta, rot, scale] = fn(b, h, a, phase);
      p.position.set(...add(origin, delta));
      if (rot) p.rotation.set(...rot);
      if (scale) p.scale.set(...scale);
    }
    M.cyan.emissiveIntensity = 0.067 + 0.19 * b + 0.42 * h;
    M.light.emissiveIntensity = 0.07 + 0.75 * b + 1.88 * h;
    M.spiral.emissiveIntensity = 0.0 + 0.255 * b + 2.42 * h;
    M.amber.emissiveIntensity = headlights ? 1.15 : 0.046;
    M.orange.emissiveIntensity = headlights ? 2.52 : 0.081;
    M.ruby.emissiveIntensity = 0.042 + 0.26 * b + 0.38 * h;
  }
  animate();
  return { model, animate, rig, materials: M };
}
