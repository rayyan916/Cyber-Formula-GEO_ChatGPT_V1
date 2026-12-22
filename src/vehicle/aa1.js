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
// AA-1 ● Coordinate system: +Z nose / +Y up. Both banks use the same local half.
const E = [0, 0, 0],
  back = [0, 0, -1],
  inX = [-1, 0, 0],
  down = [0, -1, 0];
const sub = (a, b) => a.map((v, i) => v - b[i]);
const f = (n, k) => Math.sign(n) * Math.pow(Math.abs(n), k);
const max = Math.max,
  min = Math.min;
const sample = (a, z) => {
  let l = 0,
    h = 1;
  for (let j = 0; j < 13; j++) {
    const m = (l + h) / 2;
    if (at(a, m)[0] < z) l = m;
    else h = m;
  }
  return at(a, (l + h) / 2);
};
const coat = (g, m, F, ofs, Y0 = Y, n = 24, k = 15) => sheet(g, m, n, k, F, ofs, Y0);
const ruled = (a, b) => (u, v) => mix(a(u), b(u), v);
function panel(g, m, P, A = Y, k = 0.008) {
  const mid = P.reduce((a, b) => add(a, mul(b, 1 / P.length)), E);
  for (let i = 0; i < P.length; i++) {
    let a = P[i],
      b = P[(i + 1) % P.length];
    const c =
      V3(sub(a, mid))
        .cross(V3(sub(b, mid)))
        .dot(V3(A)) < 0;
    grid(g, m, 1, 1, (u, v) => mix(mid, mix(a, b, u), v), !c);
    if (k) grid(g, m, 1, 1, (u, v) => add(mix(a, b, u), mul(A, -k * v)), c);
  }
}
function finish(race) {
  const M = {
    satin: paint('Moon silver pearl', 0xeae6f1, 0.469, 0.262),
    frost: paint('Highlight silver', 0xfafaff, 0.386, 0.241),
    shadow: paint('Smoky titanium', 0xa3a1b3, 0.627, 0.287),
    purple: paint('Amethyst metallic', 0x641d9b, 0.534, 0.188),
    iris: paint('Iris lacquer', 0x4a146c, 0.514, 0.224),
    wine: paint('Violet edge', 0x2f114c, 0.534, 0.294),
    pink: paint('Fuchsia trim', 0xf8259a, 0.446, 0.215),
    berry: paint('Anodised raspberry', 0x991051, 0.543, 0.303),
    glass: paint('Cobalt canopy', 0x001974, 0.74, 0.076),
    midnight: paint('Midnight window seal', 0x070c27, 0.473, 0.26),
    indigo: paint('Indigo seat shell', 0x152056, 0.331, 0.404),
    leather: material('Seat', 0x10152a, 0.08, 0.638),
    trim: material('Piping', 0x48598c, 0.316, 0.37),
    graphite: paint('Forged graphite', 0x4b4753, 0.59, 0.293),
    carbon: material('Carbon laminate', 0x20202b, 0.432, 0.469),
    rubber: material('Slick tyre', 0x0e0c10, 0.02, 0.615),
    rim: material('Sidewall', 0x15131b, 0.09, 0.489),
    black: material('Inlet', 0x060609, 0.075, 0.541),
    gap: material('Gasket', 0x1c1725, 0.22, 0.457),
    steel: material('Dark steel', 0x565260, 0.771, 0.294),
    nickel: material('Machined lip', 0x92929d, 0.84, 0.253),
    bright: material('Polished silver', 0xe4e3eb, 0.867, 0.178),
    honey: material('Intake wire', 0x8f8b94, 0.583, 0.351),
    brass: material('Gold titanium', 0xd6933b, 0.798, 0.265),
    lens: paint('Chartreuse lens', 0x98d016, 0.292, 0.172),
    led: material('Lemon headlight', 0xd9fb4a, 0.22, 0.21, {
      emissive: 0xbaff1c,
      emissiveIntensity: 0.52,
    }),
    peridot: material('Olive backing', 0x345201, 0.352, 0.322),
    diode: material('Brake light', 0xd9064c, 0.22, 0.247, {
      emissive: 0xed073a,
      emissiveIntensity: 0.146,
    }),
    pilot: material('Displays', 0x07cad7, 0.3, 0.257, {
      emissive: 0x21a8ff,
      emissiveIntensity: 0.57,
    }),
    hot: material('Boost annulus', 0x73366f, 0.51, 0.256, {
      emissive: 0xff2881,
      emissiveIntensity: 0.012,
    }),
    core: material('Spiral guide', 0x46819a, 0.51, 0.173, {
      emissive: 0x3ddfff,
      emissiveIntensity: 0.005,
    }),
  };
  Object.assign(M.glass, {
    opacity: 0.688,
    transparent: true,
    depthWrite: false,
    clearcoat: 0.57,
    clearcoatRoughness: 0.059,
    side: T.FrontSide,
  });
  M.glass.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
   float edge=1.-abs(dot(normal,normalize(vViewPosition)));
   outgoingLight*=vec3(.32,.53,1.);
   outgoingLight+=pow(edge,2.)*vec3(.016,.064,.416);
   outgoingLight+=max(0.,outgoingLight.b-.21)*vec3(.087,.17,.127);
   #include <opaque_fragment>
  `,
    );
  };
  M.lens.emissive.setHex(0x81bd00);
  M.satin.clearcoat = 0.34;
  M.pink.clearcoat = 0.6;
  for (const m of [M.purple, M.iris, M.satin, M.pink]) {
    // Subtle metallic grain on close inspection, filtered out as a panel recedes.
    if (!race)
      m.onBeforeCompile = (s) => {
        s.vertexShader =
          'varying vec3 paintCoord;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\npaintCoord = position;',
          );
        s.fragmentShader =
          'varying vec3 paintCoord;\n' +
          s.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
    vec3 tP=floor(paintCoord*317.0);
    vec3 uP=fract(tP*vec3(.11369,.19231,.14716));uP+=dot(uP,uP.zyx+19.77);
    float grain=fract((uP.x+uP.y)*uP.z);
    float mask=1.-smoothstep(.9,4.4,length(fwidth(paintCoord)*547.));
    diffuseColor.rgb *= 1.+(grain-.5)*.348*mask;
    diffuseColor.rgb += vec3(.063*pow(grain,13.)*mask);`,
          );
      };
  }
  if (race) {
    M.rim = M.rubber;
    M.leather = M.indigo;
    M.iris = M.purple;
    M.wine = M.graphite;
    M.berry = M.pink;
    M.bright = M.nickel;
    M.frost = M.satin;
    for (const a of Object.values(M))
      if (a.isMeshPhysicalMaterial && a !== M.glass) a.clearcoat = 0;
  }
  return M;
}
// Screen made of crossed metal wires inside the ducts. The underlying surface can curve.
function grille(g, M, F, nu, nv, norm, race) {
  const N = V3(norm).normalize().toArray();
  sheet(g, M.black, 11, 6, F, mul(N, -0.009), N);
  if (race) {
    nu = Math.ceil(nu * 0.63);
    nv = Math.ceil(nv * 0.63);
  }
  for (const d of [-1, 1]) {
    for (let j = 1; j < nu + nv; j++) {
      let a = max(0, (j - nv) / nu),
        b = min(j / nu, 1);
      const wire = (t) => {
        const u = a + (b - a) * t;
        let v = (j - u * nu) / nv;
        return add(F(u, d > 0 ? v : 1 - v), mul(N, 0.0051 + 0.00067 * d));
      };
      pipe(
        g,
        race ? M.steel : M.honey,
        Array.from({ length: race ? 2 : 4 }, (_, i) => wire(i / (race ? 1 : 3))),
        race ? 0.0027 : 0.00245,
        true,
        4,
      );
    }
  }
}
function loop(g, m, F, r = 0.0056, n = 24) {
  for (let j = 0; j < 2; j++) {
    seam(g, m, (t) => F(j, t), r, n);
    seam(g, m, (t) => F(t, j), r, n);
  }
}
// Six rolling assemblies. Independent steering for the first two axles.
const axles = [
  [1.299, 0.286, 1.854, 0.394],
  [1.297, 0.286, 1.241, 0.394],
  [1.492, 0.45, -1.866, 0.572],
];
function running(root, M, rig, race) {
  twin(root, 'Axles', (o, s, tag) => {
    for (const [i, [x, r, z, W]] of axles.entries()) {
      const rear = i === 2,
        w = 0.5 * W,
        ns = rear ? 76 : 60;
      const pivot = group(o, 'Knuckle_' + tag + (i + 1), [x, r, z]),
        g = group(pivot, 'Wheel_' + tag + (i + 1));
      rig.wheels.push({ group: g, radius: r });
      if (!rear) rig.steering.push({ group: pivot, sign: s, ratio: i ? 0.68 : 1 });
      const p = (a, b = 0, c = 0) => [w + a * r, b * r, c * r];
      spun(
        g,
        M.rubber,
        E,
        [
          [-w, 0.652],
          [-w, 0.846],
          [-w + 0.011, 0.933],
          [-w + 0.027, 0.984],
          [-w + 0.061, 0.997],
          [0, 1],
          [w - 0.052, 0.998],
          [w - 0.025, 0.985],
          [w - 0.009, 0.964],
          [w, 0.913],
          [w + 0.004, 0.844],
          [w, 0.738],
          [w - 0.011, 0.714],
        ].map(([a, b]) => [a, b * r]),
        X,
        ns,
      );
      for (let a of [0.766, 0.792, 0.916]) hoop(g, M.rim, p(0.004), r * a, 0.0075 * r, X, ns, 5);
      const rim = (m, A) =>
        spun(
          g,
          m,
          E,
          A.map(([a, b]) => [w + r * a, b * r]),
          X,
          ns,
        );
      rim(M.graphite, [
        [-W / r, 0.721],
        [-0.56, 0.716],
        [-0.2, 0.733],
        [0.011, 0.747],
        [0.02, 0.73],
        [0.025, 0.697],
        [0.019, 0.681],
        [-0.035, 0.649],
        [-0.286, 0.636],
        [-0.328, 0.602],
      ]);
      rim(M.black, [
        [-0.043, 0.657],
        [-0.33, 0.615],
        [-0.383, 0.38],
        [-0.555, 0.12],
      ]);
      hoop(g, M.steel, p(0.017), r * 0.719, 0.008 * r, X, ns);
      hoop(g, M.nickel, p(0.015), r * 0.687, 0.0065 * r, X, ns, 5);
      cyl(g, M.steel, p(-0.29), 0.53 * r, 0.053 * r, X, ns);
      cyl(g, M.gap, p(-0.238), 0.363 * r, 0.05 * r, X, 25);
      if (!race)
        for (let a of [0.44, 0.492]) hoop(g, M.graphite, p(-0.258), r * a, 0.005 * r, X, ns);
      box(pivot, M.wine, p(-0.219, 0, -0.422), [0.112 * r, 0.511 * r, 0.236 * r], 0.011);
      for (let k = 0; k < 5; k++) {
        const j = group(g, 'Fork');
        j.rotation.x = (k * tau) / 5 + 0.5;
        for (let sign of [-1, 1]) {
          const spoke = (u, v) => {
            let [y, c, b, h] = at(
              [
                [0.124, 0.061, 0.07, -0.047],
                [0.225, 0.069, 0.066, -0.057],
                [0.416, 0.101, 0.059, -0.071],
                [0.592, 0.14, 0.05, -0.046],
                [0.677, 0.156, 0.064, -0.023],
              ],
              v,
            );
            return p(h + 0.016 * Math.sin(pi * u), y, c * sign + b * (2 * u - 1));
          };
          sheet(j, M.graphite, 5, 8, spoke, [-0.088 * r, 0, 0], X, M.gap);
          if (!race) seam(j, M.steel, (t) => spoke(sign < 0 ? 0.01 : 0.99, t), 0.005 * r, 9);
        }
        cyl(j, M.black, p(-0.021, 0.164), r * 0.046, 0.055 * r, X, 14);
        cyl(j, M.nickel, p(0.003, 0.164), r * 0.028, r * 0.021, X, 6);
        if (!race)
          for (let n = 0; n < 4; n++) {
            let a = ((n + 0.13) * tau) / 20;
            cyl(
              j,
              M.black,
              p(-0.258, 0.469 * Math.sin(a), 0.469 * Math.cos(a)),
              0.024 * r,
              0.012 * r,
              X,
              7,
            );
          }
      }
      cyl(g, M.graphite, p(-0.095), r * 0.198, 0.13 * r, X, 26);
      cyl(g, M.steel, p(-0.034), 0.108 * r, 0.055 * r, X, 12);
      cyl(g, M.black, p(-0.005), r * 0.075, r * 0.009, X, 16);
      hoop(g, M.steel, p(0.001), 0.084 * r, r * 0.006, X, 26);
      cyl(pivot, M.graphite, [-w, 0, 0], r * 0.719, 0.084, X, 36);
      cyl(pivot, M.gap, [-w - 0.057, 0, 0], r * 0.427, 0.042, X, 30);
      cyl(pivot, M.steel, [-w - 0.086, 0, 0], r * 0.202, 0.071, X, 24);
      for (let dir of rear ? [-1, 1] : [-1]) {
        rod(
          o,
          M.carbon,
          [0.196, rear ? 0.123 : 0.259, z + dir * 0.292],
          [x - w - 0.081, r + (rear ? -0.073 : 0.011), z],
          rear ? 0.028 : 0.015,
        );
        rod(o, M.gap, [0.182, 0.294, z + dir * 0.259], [x - w - 0.053, r + 0.046, z], 0.021);
      }
      if (rear) rod(o, M.graphite, [0.238, 0.23, z], [x - w - 0.078, r, z], 0.062);
      if (rear) continue;
      const arm = surf([
        [
          [0.214, 0.336, z - 0.132],
          [0.511, 0.33, z - 0.129],
          [0.963, 0.341, z - 0.114],
          [1.119, 0.334, z - 0.083],
        ],
        [
          [0.212, 0.347, z - 0.043],
          [0.528, 0.371, z - 0.047],
          [0.946, 0.365, z - 0.055],
          [1.131, 0.354, z - 0.032],
        ],
        [
          [0.223, 0.324, z + 0.051],
          [0.565, 0.331, z + 0.06],
          [0.988, 0.327, z + 0.046],
          [1.129, 0.321, z + 0.031],
        ],
      ]);
      sheet(o, i ? M.carbon : M.satin, 19, 9, arm, [0, -0.029, 0], Y, M.graphite);
      seam(o, M.gap, (t) => arm(0.291, t), 0.005, 12);
      sheet(
        o,
        M.graphite,
        7,
        6,
        (u, v) => add(arm(0.251 * u, v), [0, 0.0038, 0]),
        [0, -0.034, 0],
        Y,
      );
    }
  });
}
// Centre section. The glazed crown and both silver rails share one sill line.
// Sections: Z, edge X, edge Y, glazing half-width, sill Y, roof Y.
function fuselage(root, M, rig, race) {
  const g = group(root, 'Fuselage');
  const belly = [
    [0, 2.97],
    [0.223, 2.672],
    [0.301, 2.26],
    [0.354, 0.937],
    [0.476, 0.163],
    [0.552, -0.795],
    [0.692, -1.641],
    [0.576, -2.353],
    [0.261, -2.741],
    [0, -2.827],
  ];
  slab(g, M.carbon, both(belly), 0.044, 0.045, 0.009);
  skin(g, M.iris, 42, [
    [-2.737, 0.337, 0.155, 0.212, 0, 0.49],
    [-2.494, 0.341, 0.414, 0.262, 0, 0.658],
    [-2.12, 0.373, 0.536, 0.301, 0, 0.55],
    [-1.325, 0.36, 0.626, 0.31, 0, 0.614],
    [-0.543, 0.305, 0.507, 0.229, 0, 0.567],
    [0.06, 0.302, 0.452, 0.223, 0, 0.626],
    [0.824, 0.277, 0.357, 0.206, 0, 0.464],
    [1.41, 0.268, 0.329, 0.184, 0, 0.517],
    [2.084, 0.262, 0.289, 0.166, 0, 0.497],
    [2.361, 0.242, 0.202, 0.156, 0, 0.645],
    [2.676, 0.199, 0.01, 0.031, 0, 0.613],
  ]);
  skin(g, M.wine, 33, [
    [1.527, 0.395, 0.353, 0.071, 0, 0.483],
    [2.021, 0.409, 0.311, 0.064, 0, 0.466],
    [2.373, 0.382, 0.201, 0.063, 0, 0.398],
    [2.63, 0.365, 0.149, 0.059, 0, 0.49],
    [2.856, 0.392, 0.009, 0.021, 0, 0.752],
  ]);
  const data = [
    [-1.324, 0.063, 0.86, 0.001, 1.189, 1.196],
    [-1.176, 0.163, 0.836, 0.001, 1.207, 1.214],
    [-0.998, 0.255, 0.783, 0.002, 1.166, 1.188],
    [-0.815, 0.327, 0.712, 0.029, 1.142, 1.163],
    [-0.693, 0.398, 0.659, 0.139, 0.844, 1.177],
    [-0.507, 0.498, 0.632, 0.252, 0.706, 1.168],
    [-0.272, 0.537, 0.584, 0.301, 0.681, 1.138],
    [-0.128, 0.577, 0.571, 0.322, 0.661, 1.112],
    [0.096, 0.622, 0.554, 0.334, 0.642, 1.067],
    [0.293, 0.574, 0.523, 0.334, 0.623, 1.026],
    [0.589, 0.54, 0.518, 0.324, 0.603, 0.967],
    [1.034, 0.491, 0.52, 0.283, 0.566, 0.865],
    [1.345, 0.451, 0.529, 0.231, 0.55, 0.781],
    [1.526, 0.427, 0.526, 0.148, 0.562, 0.728],
    [1.722, 0.408, 0.519, 0.141, 0.548, 0.656],
    [1.913, 0.37, 0.514, 0.097, 0.538, 0.588],
    [2.046, 0.335, 0.509, 0.006, 0.527, 0.532],
    [2.182, 0.254, 0.505, 0.001, 0.538, 0.541],
    [2.242, 0.178, 0.504, 0.001, 0.538, 0.539],
    [2.422, 0.133, 0.488, 0.001, 0.524, 0.526],
    [2.666, 0.079, 0.476, 0.001, 0.509, 0.51],
    [2.896, 0.001, 0.47, 0, 0.475, 0.475],
  ];
  const row = (z) => sample(data, z);
  const upper = (z, u) => {
    const [_, w, y, x, b, h] = row(z);
    return [
      x + (w - x) * u,
      b + (y - b) * u + 0.021 * Math.sin(pi * u) * smooth(w, 0.11, 0.407),
      z,
    ];
  };
  const canopy = (u, v) => {
    let [z, w, y, x, b, h] = at(data.slice(3, 17), v),
      a = (u - 0.5) * pi;
    return [x * f(Math.sin(a), 0.952), b + (h - b) * Math.cos(a) ** 0.772, z];
  };
  const lid = grid(g, M.glass, race ? 28 : 67, race ? 42 : 94, canopy, true);
  lid.renderOrder = 3;
  lid.castShadow = false;
  // Tub, blue bucket seat, headrest, side bolsters, harness, instrument cluster, yoke.
  skin(g, M.midnight, 36, [
    [-0.821, 0.765, 0.05, 0.29, 0, 0.747],
    [-0.594, 0.589, 0.229, 0.133, 0, 0.607],
    [-0.221, 0.513, 0.312, 0.09, 0, 0.447],
    [0.279, 0.503, 0.339, 0.078, 0, 0.566],
    [0.976, 0.468, 0.283, 0.067, 0, 0.513],
    [1.649, 0.461, 0.186, 0.059, 0, 0.497],
    [2.064, 0.474, 0.021, 0.042, 0, 0.34],
  ]);
  box(g, M.indigo, [0, 0.678, -0.223], [0.416, 0.537, 0.126], 0.059, [-0.337, 0, 0]);
  box(g, M.leather, [0, 0.706, -0.154], [0.336, 0.406, 0.093], 0.044, [-0.338, 0, 0]);
  box(g, M.indigo, [0, 0.948, -0.301], [0.282, 0.241, 0.157], 0.066, [-0.209, 0, 0]);
  box(g, M.leather, [0, 0.94, -0.241], [0.239, 0.178, 0.082], 0.036, [-0.16, 0, 0]);
  box(g, M.leather, [0, 0.572, 0.168], [0.391, 0.089, 0.486], 0.041, [0.071, 0, 0]);
  box(g, M.midnight, [0, 0.636, 0.821], [0.472, 0.139, 0.29], 0.053);
  box(g, M.indigo, [0, 0.716, 0.757], [0.33, 0.161, 0.158], 0.042, [0.266, 0, 0]);
  box(g, M.black, [0, 0.731, 0.669], [0.272, 0.107, 0.014], 0.005, [0.266, 0, 0]);
  for (let j = -3; j < 4; j++)
    box(g, j == 0 ? M.led : M.pilot, [0.032 * j, 0.75, 0.664], [0.018, 0.006, 0.009], 0.002);
  rod(g, M.steel, [0, 0.64, 0.97], [0, 0.741, 0.482], 0.033);
  const wheel = group(g, 'Yoke', [0, 0.744, 0.467]);
  wheel.rotation.x = 0.265;
  box(wheel, M.indigo, [0, 0, 0], [0.31, 0.07, 0.043], 0.018);
  box(wheel, M.trim, [0, 0, -0.021], [0.103, 0.09, 0.026], 0.012);
  cyl(wheel, M.black, [0, 0, -0.036], 0.032, 0.01, Z, 16);
  twin(g, 'Cowling', (q, s, tag) => {
    const lateral = surf([
      [
        [0.139, 0.84, -0.261],
        [0.188, 0.874, -0.061],
        [0.203, 0.686, 0.178],
        [0.17, 0.655, 0.412],
      ],
      [
        [0.182, 0.848, -0.288],
        [0.23, 0.881, -0.042],
        [0.239, 0.728, 0.171],
        [0.2, 0.669, 0.437],
      ],
      [
        [0.193, 0.677, -0.214],
        [0.241, 0.694, 0.034],
        [0.23, 0.619, 0.251],
        [0.196, 0.59, 0.469],
      ],
    ]);
    sheet(q, M.indigo, 16, 9, lateral, [0, -0.021, 0], Y);
    seam(q, M.trim, (u) => lateral(u, 0.311), 0.0056, 25);
    pipe(
      q,
      M.trim,
      [
        [0.072, 0.854, -0.137],
        [0.104, 0.681, -0.063],
        [0.086, 0.608, 0.121],
      ],
      0.019,
      true,
    );
    pipe(
      wheel,
      M.leather,
      [
        [s * 0.122, 0.094, 0],
        [s * 0.157, 0.071, 0],
        [s * 0.169, -0.019, 0],
        [s * 0.151, -0.073, 0],
        [s * 0.071, -0.086, 0],
      ],
      0.019,
      true,
    );
    cyl(wheel, M.diode, [s * 0.101, 0.013, -0.026], 0.012, 0.007, Z, 12);
    box(q, M.indigo, [0.272, 0.574, 0.087], [0.041, 0.126, 0.692], 0.015);
    if (!race)
      for (let k = 0; k < 5; k++)
        box(
          q,
          k === 1 ? M.pilot : M.steel,
          [0.256, 0.641, 0.045 + 0.042 * k],
          [0.024, 0.008, 0.018],
          0.002,
        );
    const sill = (v) => canopy(1, v);
    sheet(
      q,
      M.midnight,
      57,
      7,
      (u, v) => {
        let [x, y, z] = sill(u);
        return [x * (1 - 0.094 * v), y - (y - 0.433) * v, z];
      },
      [-0.018, 0, 0],
      X,
    );
    seam(q, M.midnight, sill, 0.012, 72);
    seam(q, M.shadow, (v) => add(sill(v), [0.012, 0.001, 0]), 0.0052, 69);
    // The underside is inset to preserve a sharp uninterrupted magenta belt.
    const fair = (u, v) => {
      let [z] = at(data, v);
      return upper(z, u);
    };
    sheet(q, M.satin, 17, 126, fair, [0, -0.031, 0], Y, M.shadow);
    const belt = (u, v) => {
      let [z, w, y] = at(data.slice(5), u);
      return [w + 0.003 + 0.002 * Math.sin(v * pi), y - 0.002 - v * 0.046, z + 0.01 * v];
    };
    sheet(q, M.pink, 108, 5, belt, [-0.031, -0.003, 0], X, M.berry);
    seam(q, M.pink, (u) => belt(u, 0.88), 0.0077, 91);
    const flange = (u, v) => {
      let [z, w, y] = at(data.slice(5), u);
      return [
        w * (1 - 0.23 * v),
        y - 0.043 - v * (0.096 - 0.079 * smooth(z, 1.681, 2.91)),
        z - 0.026 * v,
      ];
    };
    sheet(q, M.wine, 98, 6, flange, [-0.011, 0, 0], X, M.gap);
    for (const z of [-0.356, -0.145, 0.035, 1.462, 1.861]) {
      seam(
        q,
        M.shadow,
        (u) => add(upper(z + (z > 1 ? 0.075 : -0.049) * u, u), [0, 0.001, 0]),
        0.0029,
        17,
      );
    }
    // The two pointed tabs break into the glass ahead of the wheel.
    const tab = surf([
      [
        [0.148, 0.697, 1.394],
        [0.173, 0.636, 1.473],
        [0.208, 0.605, 1.509],
      ],
      [
        [0.139, 0.618, 1.52],
        [0.177, 0.6, 1.543],
        [0.237, 0.571, 1.589],
      ],
      [
        [0.15, 0.579, 1.645],
        [0.19, 0.572, 1.608],
        [0.248, 0.561, 1.586],
      ],
    ]);
    sheet(q, M.satin, 9, 8, tab, [0.008, -0.05, 0], Y, M.shadow);
    seam(q, M.shadow, (t) => tab(0, t), 0.0036);
    const cap = (u, v) => upper(1.505 + 0.216 * v + 0.069 * u, 0.023 + 0.396 * u);
    sheet(q, M.frost, 11, 8, (u, v) => add(cap(u, v), [0, 0.006, 0]), [0, -0.008, 0], Y, M.shadow);
    loop(
      q,
      M.shadow,
      (u, v) => add(cap(0.151 + 0.664 * u, 0.114 + 0.714 * v), [0, 0.007, 0]),
      0.0027,
      10,
    );
    // The angular shoulders on both sides of the cockpit continue into the deck.
    const nape = surf([
      [
        [0.058, 1.17, -1.217],
        [0.153, 1.087, -0.874],
        [0.211, 0.837, -0.64],
        [0.265, 0.709, -0.475],
      ],
      [
        [0.163, 1.016, -1.123],
        [0.207, 0.962, -0.86],
        [0.27, 0.824, -0.715],
        [0.314, 0.71, -0.436],
      ],
      [
        [0.264, 0.808, -0.981],
        [0.295, 0.798, -0.896],
        [0.375, 0.744, -0.737],
        [0.426, 0.66, -0.418],
      ],
    ]);
    sheet(q, M.satin, 23, 18, nape, [-0.02, -0.023, 0], [1, 0.59, 0]);
    const gas = upper(-0.285, 0.539);
    cyl(q, M.steel, add(gas, [0, 0.008, 0]), 0.049, 0.008, [0.33, 1, 0.126], 32);
    cyl(q, M.satin, add(gas, [0, 0.014, 0]), 0.041, 0.009, [0.33, 1, 0.126], 32);
    if (!race)
      for (let j = 0; j < 3; j++)
        bore(q, M, add(upper(0.67 + j * 0.191, 0.879), [0, 0.002, 0]), 0.006, [0.27, 1, 0]);
    // Illuminated bevelled eye, independent inserts and two reflector cells under the brow.
    const eye = surf([
      [
        [0.127, 0.359, 2.34],
        [0.176, 0.382, 2.251],
        [0.265, 0.417, 2.134],
        [0.305, 0.441, 2.053],
        [0.33, 0.464, 2.009],
      ],
      [
        [0.14, 0.398, 2.348],
        [0.195, 0.424, 2.26],
        [0.283, 0.44, 2.129],
        [0.309, 0.454, 2.059],
        [0.334, 0.484, 2.013],
      ],
      [
        [0.174, 0.476, 2.263],
        [0.222, 0.478, 2.219],
        [0.288, 0.481, 2.124],
        [0.319, 0.485, 2.062],
        [0.337, 0.493, 2.012],
      ],
    ]);
    const bezel = (u, v) => add(eye(u, v), [0.011, 0.0, 0.042]);
    const lens = (u, v) =>
      add(bezel(0.117 + 0.793 * u, 0.155 + 0.666 * v), [
        0.009 + 0.009 * Math.sin(pi * u) * Math.sin(pi * v),
        0,
        0.011,
      ]);
    sheet(q, M.black, 24, 9, bezel, [-0.03, -0.003, -0.04], [1, 0, 0.73]);
    loop(q, M.berry, bezel, 0.0064, 19);
    sheet(q, M.lens, 22, 8, lens, [-0.005, 0, -0.006], [1, 0, 0.91], M.peridot);
    seam(q, M.peridot, (t) => add(lens(0.436, t), [0.003, 0, 0.004]), 0.0045, 9);
    seam(q, M.led, (t) => add(lens(0.091 + 0.792 * t, 0.265), [0.005, 0.001, 0.003]), 0.0044, 21);
    for (let j of [0.273, 0.641])
      ball(q, M.led, add(lens(j, 0.56), [0.002, 0, 0.001]), 0.009, 0.009, 0.011, 12);
    rig.lamps.push({
      parent: q,
      pt: add(lens(0.44, 0.41), [0.024, 0.007, 0.042]),
      color: 0xc0fe2d,
      size: 0.332,
    });
    // Two under-nose lances alongside a charcoal V.
    const snout = surf([
      [
        [0, 0.451, 2.868],
        [0.103, 0.449, 2.57],
        [0.144, 0.466, 2.35],
      ],
      [
        [0, 0.371, 2.844],
        [0.083, 0.37, 2.632],
        [0.18, 0.362, 2.328],
      ],
      [
        [0, 0.236, 2.722],
        [0.113, 0.282, 2.522],
        [0.184, 0.324, 2.241],
      ],
    ]);
    sheet(q, M.wine, 14, 8, snout, [0, 0, -0.097], Z);
    const chin = surf([
      [
        [0, 0.397, 2.828],
        [0.106, 0.388, 2.58],
        [0.186, 0.377, 2.252],
      ],
      [
        [0, 0.325, 2.756],
        [0.11, 0.322, 2.514],
        [0.173, 0.347, 2.249],
      ],
      [
        [0, 0.194, 2.7],
        [0.12, 0.252, 2.528],
        [0.205, 0.31, 2.265],
      ],
    ]);
    sheet(q, M.iris, 14, 9, chin, [0, 0.003, -0.102], Z);
    seam(q, M.wine, (t) => chin(t, 1), 0.005);
    const fork = skin(q, M.purple, 34, [
      [1.33, 0.207, 0.069, 0.136, 0.26, 0.618],
      [1.856, 0.211, 0.079, 0.158, 0.273, 0.562],
      [2.147, 0.205, 0.076, 0.155, 0.274, 0.584],
      [2.462, 0.182, 0.069, 0.131, 0.264, 0.633],
      [2.725, 0.128, 0.059, 0.081, 0.253, 0.789],
      [3.03, 0.098, 0.043, 0.051, 0.234, 0.793],
      [3.267, 0.069, 0.023, 0.025, 0.223, 0.742],
      [3.331, 0.06, 0.009, 0.009, 0.221, 0.824],
    ]);
    const chine = surf([
      [
        [0, 0.074, 3.043],
        [0.075, 0.079, 2.924],
        [0.142, 0.076, 2.828],
        [0.202, 0.069, 2.761],
      ],
      [
        [0, 0.137, 2.819],
        [0.079, 0.1, 2.766],
        [0.142, 0.084, 2.697],
        [0.21, 0.071, 2.578],
      ],
      [
        [0, 0.166, 2.568],
        [0.086, 0.126, 2.527],
        [0.166, 0.117, 2.472],
        [0.231, 0.081, 2.447],
      ],
    ]);
    sheet(q, M.graphite, 14, 9, chine, [0, -0.033, 0], Y, M.steel);
    seam(q, M.steel, (t) => chine(t, 0), 0.0049, 16);
  });
  // Rearward dorsal blade.
  skin(g, M.satin, 32, [
    [-1.334, 1.187, 0.012, 0.017, 0, 0.651],
    [-1.211, 1.13, 0.077, 0.087, 0, 0.671],
    [-0.995, 1.041, 0.149, 0.135, 0, 0.756],
    [-0.815, 0.951, 0.199, 0.21, 0, 0.861],
    [-0.68, 0.876, 0.177, 0.105, 0, 0.786],
    [-0.508, 0.785, 0.106, 0.029, 0, 0.671],
  ]);
}
// Front wheels have a raised silver wing, a chamfered violet housing, mesh
// cut-outs and a pair of deliberately separate blades on the centreline.
function forebody(root, M, rig, race) {
  twin(root, 'Front_bank', (g, s, tag) => {
    const beam = surf([
      [
        [0.268, 0.141, 2.221],
        [0.698, 0.147, 2.362],
        [0.819, 0.143, 2.401],
        [1.037, 0.152, 2.48],
        [1.259, 0.115, 2.609],
      ],
      [
        [0.271, 0.153, 2.106],
        [0.69, 0.17, 2.206],
        [0.811, 0.177, 2.241],
        [0.996, 0.16, 2.301],
        [1.222, 0.151, 2.415],
      ],
      [
        [0.271, 0.14, 1.934],
        [0.66, 0.144, 1.99],
        [0.823, 0.173, 2.007],
        [1.021, 0.175, 2.034],
        [1.191, 0.171, 2.128],
      ],
      [
        [0.281, 0.125, 1.956],
        [0.686, 0.132, 1.997],
        [0.813, 0.174, 1.756],
        [1.036, 0.144, 1.804],
        [1.136, 0.148, 1.852],
      ],
    ]);
    sheet(g, M.purple, 39, 15, beam, [0, -0.035, 0], Y, M.wine);
    seam(g, M.iris, (t) => beam(t, 0.002), 0.005, 34);
    // Low outer tip. The illuminated edge above the tyre runs into this fairing.
    const stations = [
      [1.976, 0.992, 0.496, 1.215, 0.612, 1.455, 0.491, 0.286],
      [2.077, 1.01, 0.435, 1.251, 0.58, 1.484, 0.464, 0.134],
      [2.181, 1.046, 0.373, 1.267, 0.574, 1.499, 0.468, 0.049],
      [2.322, 1.101, 0.264, 1.326, 0.495, 1.497, 0.423, 0.043],
      [2.491, 1.177, 0.159, 1.324, 0.425, 1.488, 0.367, 0.039],
      [2.659, 1.251, 0.108, 1.344, 0.31, 1.481, 0.281, 0.037],
      [2.817, 1.317, 0.078, 1.363, 0.208, 1.484, 0.158, 0.034],
      [2.99, 1.388, 0.061, 1.434, 0.142, 1.494, 0.114, 0.032],
      [3.167, 1.454, 0.049, 1.478, 0.084, 1.499, 0.067, 0.031],
      [3.257, 1.478, 0.041, 1.489, 0.051, 1.496, 0.045, 0.03],
    ];
    const point = (u, v) => {
      let [z, a, b, x, y, c, d, l] = at(stations, v);
      return at(
        [
          [a, l, z],
          [a, b, z],
          [x, y, z],
          [(x + c) * 0.5, (y + d) * 0.5 + 0.006 * (1 - v), z],
          [c, d, z],
          [c + 0.003, l, z],
          [a, l, z],
        ],
        u,
      );
    };
    sheet(g, M.purple, 34, 43, (u, v) => point(u, v * 0.685), [-0.012, -0.012, 0], Y, M.purple);
    sheet(
      g,
      M.satin,
      32,
      27,
      (u, v) => point(u, 0.681 + 0.319 * v),
      [-0.008, -0.012, 0],
      Y,
      M.shadow,
    );
    const vent = (u, v) => {
      let p = point(0.348 + 0.304 * u, 0.443 + v * (0.178 + 0.084 * u));
      return add(p, [0.001, 0.009, 0.004]);
    };
    sheet(g, M.wine, 14, 9, vent, [-0.009, -0.021, 0], Y);
    grille(
      g,
      M,
      (u, v) => add(vent(0.054 + 0.887 * u, 0.067 + 0.884 * v), [0.003, 0.008, 0.003]),
      6,
      8,
      [0.34, 0.722, 0.645],
      race,
    );
    seam(g, M.iris, (t) => add(vent(t, 0.012), [0, 0.012, 0]), 0.0095, 12);
    // Three dark slotted vanes on the outer face.
    const wall = [
      [2.049, 0.111],
      [2.133, 0.044],
      [2.826, 0.044],
      [2.543, 0.363],
      [2.328, 0.426],
      [2.181, 0.48],
    ];
    side(g, M.iris, wall, 1.461, 0.028, 0.008);
    const slots = [
      [2.112, 0.177],
      [2.221, 0.433],
      [2.403, 0.373],
      [2.491, 0.185],
    ];
    side(g, M.black, slots, 1.516, 0.008, 0.005);
    for (let i = 0; i < 3; i++)
      rod(
        g,
        M.graphite,
        [1.525, 0.186, 2.177 + i * 0.113],
        [1.525, 0.417 - 0.038 * i, 2.202 + i * 0.102],
        0.018,
        8,
        0.016,
      );
    const bench = surf([
      [
        [1.071, 0.595, 0.878],
        [0.96, 0.619, 1.156],
        [0.932, 0.635, 1.445],
        [0.931, 0.534, 1.769],
        [0.978, 0.414, 2.121],
        [1.097, 0.26, 2.281],
        [1.173, 0.151, 2.49],
      ],
      [
        [1.233, 0.66, 0.878],
        [1.137, 0.656, 1.218],
        [1.054, 0.643, 1.466],
        [1.073, 0.626, 1.848],
        [1.144, 0.601, 2.133],
        [1.218, 0.511, 2.302],
        [1.286, 0.378, 2.491],
      ],
      [
        [1.346, 0.623, 0.919],
        [1.321, 0.656, 1.179],
        [1.266, 0.651, 1.571],
        [1.22, 0.637, 1.823],
        [1.259, 0.61, 2.124],
        [1.323, 0.546, 2.301],
        [1.335, 0.439, 2.487],
      ],
      [
        [1.423, 0.538, 0.938],
        [1.467, 0.575, 1.232],
        [1.483, 0.595, 1.568],
        [1.476, 0.566, 1.87],
        [1.482, 0.519, 2.097],
        [1.486, 0.437, 2.321],
        [1.482, 0.395, 2.489],
      ],
    ]);
    sheet(g, M.purple, 49, 26, bench, [0, -0.039, 0], Y, M.purple);
    const inner = ruled(
      (t) => bench(t, 0),
      (t) => {
        let p = bench(t, 0);
        return [p[0] + 0.039, 0.154 + 0.126 * (1 - t), p[2]];
      },
    );
    sheet(g, M.purple, 33, 8, inner, [0.034, 0, 0], inX);
    const lip = (u, v) => {
      const [x, y, z] = bench(u, 1);
      const y0 = max(
        0.06,
        0.286 + Math.sqrt(max(0, 0.314 ** 2 - min((z - 1.854) ** 2, (z - 1.241) ** 2))),
      );
      return [x + 0.023 * v, y + (min(y - 0.008, y0) - y) * v, z];
    };
    sheet(g, M.iris, 66, 5, lip, [-0.013, 0, 0], X);
    // Swept shoulders. The outer trailing edge swings up in the air-brake test.
    const foil = hinge(rig, g, 'Front_wing_' + tag, [1.333, 0.682, 1.485], (b, h, a) => [
      [0, 0.008 * b - 0.009 * h, 0],
      [0.125 * a * (1 - h) + 0.009 * b, -0.014 * h, -0.043 * a * (1 - h)],
    ]);
    const crest = surf([
      [
        [0.917, 0.677, 1.462],
        [0.924, 0.711, 1.436],
        [0.986, 0.721, 1.461],
        [1.158, 0.691, 1.597],
        [1.287, 0.659, 1.805],
        [1.393, 0.648, 1.966],
        [1.443, 0.548, 2.236],
        [1.47, 0.434, 2.458],
      ],
      [
        [0.921, 0.707, 1.269],
        [0.983, 0.738, 1.309],
        [1.093, 0.734, 1.38],
        [1.228, 0.718, 1.48],
        [1.337, 0.679, 1.677],
        [1.424, 0.65, 1.88],
        [1.466, 0.563, 2.148],
        [1.487, 0.434, 2.438],
      ],
      [
        [1.052, 0.734, 1.082],
        [1.131, 0.757, 1.12],
        [1.227, 0.742, 1.225],
        [1.331, 0.731, 1.373],
        [1.417, 0.687, 1.579],
        [1.474, 0.623, 1.814],
        [1.493, 0.544, 2.071],
        [1.49, 0.414, 2.445],
      ],
      [
        [1.361, 0.713, 0.902],
        [1.397, 0.725, 0.966],
        [1.431, 0.716, 1.111],
        [1.451, 0.691, 1.319],
        [1.465, 0.649, 1.526],
        [1.481, 0.625, 1.767],
        [1.488, 0.537, 2.076],
        [1.49, 0.41, 2.438],
      ],
    ]);
    sheet(foil, M.satin, 48, 18, crest, [0, -0.046, 0], Y, M.pink);
    const verm = (u, v) => add(crest(u, 0), [-0.006 + 0.003 * u, -0.004 - 0.055 * v, 0.003]);
    sheet(foil, M.pink, 42, 4, verm, [0.011, -0.003, -0.015], [0, 0, 1], M.berry);
    const trim = (u, v) => add(crest(u, 1), [0.002, -0.003 - 0.048 * v, 0]);
    sheet(foil, M.pink, 47, 4, trim, [-0.009, -0.006, 0], X, M.berry);
    const fin = surf([
      [
        [0.695, 0.781, 1.012],
        [0.948, 0.791, 1.199],
        [1.154, 0.772, 1.361],
        [1.313, 0.697, 1.585],
        [1.39, 0.656, 1.958],
      ],
      [
        [0.708, 0.826, 0.857],
        [0.942, 0.821, 1.011],
        [1.168, 0.789, 1.227],
        [1.333, 0.728, 1.529],
        [1.414, 0.658, 1.867],
      ],
      [
        [0.715, 0.806, 0.731],
        [0.967, 0.834, 0.824],
        [1.236, 0.814, 1.048],
        [1.353, 0.729, 1.409],
        [1.426, 0.678, 1.841],
      ],
      [
        [0.736, 0.8, 0.692],
        [1.075, 0.81, 0.734],
        [1.354, 0.756, 0.91],
        [1.449, 0.694, 1.277],
        [1.429, 0.665, 1.839],
      ],
    ]);
    sheet(foil, M.satin, 38, 17, fin, [0, -0.028, 0], Y, M.shadow);
    seam(foil, M.shadow, (t) => add(fin(t, 0), [0, -0.008, 0.001]), 0.0034, 37);
    seam(foil, M.shadow, (t) => fin(0.089 + 0.831 * t, 0.501 + 0.028 * t), 0.0032, 29);
    const latch = (u, v) => add(fin(0.749 + 0.135 * u, 0.32 + 0.184 * v), [0, 0.003, 0]);
    loop(foil, M.shadow, latch, 0.0028, 9);
    // Flush filler on the inboard gap and a retractable outer sleeve, as on AN-21.
    const fill = hinge(rig, g, 'Bridge_infill_' + tag, [0.987, 0.478, 1.492], (b, h) => [
      [0, -0.014 * (1 - h), 0],
      null,
      [0.021 + 0.979 * h, 0.049 + 0.951 * h, 0.125 + 0.875 * h],
    ]);
    const bridge = surf([
      [
        [0.429, 0.446, 0.755],
        [0.399, 0.437, 1.321],
        [0.347, 0.41, 1.907],
        [0.289, 0.342, 2.32],
      ],
      [
        [0.677, 0.509, 0.799],
        [0.671, 0.495, 1.311],
        [0.606, 0.429, 1.977],
        [0.597, 0.365, 2.329],
      ],
      [
        [0.895, 0.546, 0.817],
        [0.878, 0.548, 1.301],
        [0.849, 0.476, 1.896],
        [0.824, 0.335, 2.397],
      ],
      [
        [1.135, 0.59, 0.931],
        [1.023, 0.588, 1.41],
        [1.07, 0.513, 1.999],
        [1.163, 0.285, 2.395],
      ],
    ]);
    sheet(fill, M.satin, 29, 21, bridge, [0, -0.044, 0], Y, M.purple);
    for (let z of [0.249, 0.664]) seam(fill, M.shadow, (u) => bridge(z, u), 0.0051, 19);
    seam(fill, M.pink, (t) => add(bridge(1, t), [0, -0.019, 0.005]), 0.0126, 25);
    const sleeve = hinge(rig, g, 'Spiral_guard_' + tag, [1.424, 0.613, 1.531], (b, h) => [
      [0.03 * h, -0.006 * h, 0],
      null,
      [0.11 + 0.89 * h, 0.02 + 0.98 * h, 0.041 + 0.959 * h],
    ]);
    const shroud = surf([
      [
        [1.374, 0.681, 0.804],
        [1.398, 0.691, 1.196],
        [1.418, 0.662, 1.574],
        [1.432, 0.621, 1.86],
        [1.449, 0.514, 2.137],
        [1.454, 0.349, 2.523],
      ],
      [
        [1.467, 0.638, 0.854],
        [1.496, 0.624, 1.223],
        [1.512, 0.633, 1.568],
        [1.514, 0.6, 1.936],
        [1.511, 0.469, 2.147],
        [1.492, 0.33, 2.524],
      ],
      [
        [1.526, 0.477, 0.898],
        [1.554, 0.504, 1.233],
        [1.553, 0.489, 1.548],
        [1.551, 0.447, 1.926],
        [1.536, 0.356, 2.113],
        [1.494, 0.242, 2.519],
      ],
      [
        [1.522, 0.224, 0.947],
        [1.556, 0.21, 1.234],
        [1.552, 0.214, 1.55],
        [1.548, 0.176, 1.942],
        [1.532, 0.147, 2.112],
        [1.484, 0.126, 2.508],
      ],
      [
        [1.521, 0.088, 1.031],
        [1.538, 0.056, 1.21],
        [1.541, 0.061, 1.548],
        [1.535, 0.049, 1.901],
        [1.519, 0.05, 2.097],
        [1.476, 0.049, 2.503],
      ],
    ]);
    sheet(sleeve, M.purple, 29, 23, shroud, [-0.027, -0.011, 0], X, M.iris);
    const coat = (u, v) =>
      add(shroud(u, v * (0.323 + 0.192 * Math.sin(u * pi))), [0.008, 0.012, 0]);
    sheet(sleeve, M.satin, 33, 8, coat, [-0.01, -0.016, 0], Y, M.pink);
    seam(sleeve, M.pink, (t) => coat(t, 1), 0.012, 24);
    for (let v of [0.804, 0.89]) seam(sleeve, M.iris, (t) => shroud(t, v), 0.0054, 27);
  });
}
export function createAA1({ merge = true, race = false } = {}) {
  return sampleCarBody(race, () => assemble(merge, race));
}
function assemble(merge, race) {
  const M = finish(race),
    model = group(null, 'Phoenix_Ogre_AA_1');
  const rig = { wheels: [], steering: [], nozzles: [], motion: [], lamps: [] };
  for (const fn of [running, fuselage, forebody, tail, turbines]) fn(model, M, rig, race);
  if (merge) {
    const nodes = new Set([
      ...rig.wheels.map((w) => w.group),
      ...rig.steering.map((w) => w.group),
      ...rig.motion.map((o) => o.h),
    ]);
    for (const lamp of rig.lamps) {
      lamp.pt = lamp.parent.localToWorld(V(...lamp.pt)).toArray();
      lamp.parent = model;
    }
    compact(model, nodes);
  }
  function animate({
    distance = 0,
    steer = 0,
    extension = 0,
    spiral = 0,
    phase = 0,
    aero = 0,
    headlights = false,
  } = {}) {
    const b = smooth(max(extension, spiral)),
      h = smooth(spiral),
      a = lim(aero);
    rig.boost = h;
    for (const u of rig.wheels) u.group.rotation.x = distance / u.radius - 0.31;
    for (const u of rig.steering)
      u.group.rotation.y =
        u.sign * u.ratio * T.MathUtils.clamp(steer, -0.26, 0.26) * (1 - 0.91 * h);
    for (const { h: node, fn, origin } of rig.motion) {
      const [delta, angles, scale] = fn(b, h, a, phase);
      node.position.set(...add(origin, delta));
      if (angles) node.rotation.set(...angles);
      if (scale) node.scale.set(...scale);
    }
    M.led.emissiveIntensity = headlights ? 4.26 : 0.41;
    M.lens.emissiveIntensity = headlights ? 1.76 : 0.073;
    M.diode.emissiveIntensity = 0.086 + 0.31 * b + 0.32 * h;
    M.core.emissiveIntensity = 0.001 + 0.366 * b + 2.231 * h;
    M.hot.emissiveIntensity = 0.005 + 1.079 * b + 1.321 * h;
  }
  animate();
  return { model, animate, rig, materials: M };
}

// The scalloped bridge spans the four separate ram ducts. Its leading edge
// continues the magenta belt past the cockpit to the two wheel arches.
function tail(root, M, rig, race) {
  twin(root, 'Aft_deck', (g, s, tag) => {
    const F = surf([
      [
        [0.524, 0.566, -0.081],
        [0.616, 0.585, -0.174],
        [0.796, 0.613, -0.31],
        [1.06, 0.651, -0.605],
        [1.346, 0.693, -0.913],
        [1.51, 0.725, -1.065],
        [1.6, 0.723, -1.048],
      ],
      [
        [0.417, 0.647, -0.451],
        [0.512, 0.643, -0.503],
        [0.727, 0.664, -0.627],
        [0.991, 0.705, -0.827],
        [1.314, 0.757, -1.126],
        [1.477, 0.835, -1.244],
        [1.671, 0.765, -1.345],
      ],
      [
        [0.275, 0.698, -0.909],
        [0.449, 0.669, -0.925],
        [0.648, 0.716, -1.031],
        [0.969, 0.763, -1.198],
        [1.203, 0.84, -1.449],
        [1.483, 0.902, -1.652],
        [1.71, 0.916, -1.705],
      ],
      [
        [0.181, 0.655, -1.449],
        [0.39, 0.674, -1.504],
        [0.613, 0.695, -1.672],
        [0.891, 0.738, -1.828],
        [1.211, 0.805, -1.93],
        [1.493, 0.924, -1.992],
        [1.709, 0.927, -1.976],
      ],
      [
        [0.111, 0.576, -2.185],
        [0.353, 0.585, -2.174],
        [0.59, 0.606, -2.16],
        [0.864, 0.64, -2.177],
        [1.19, 0.727, -2.212],
        [1.458, 0.881, -2.294],
        [1.688, 0.876, -2.343],
      ],
    ]);
    const off = (u, v) => [0, -0.035 - 0.04 * v, 0];
    sheet(g, M.satin, 45, 27, F, off, Y, M.satin);
    const belt = (u, t) => add(F(u, 0), [0, -0.028 - t * 0.046, 0.003]);
    sheet(g, M.pink, 48, 3, belt, [-0.017, 0, -0.026], Z, M.berry);
    seam(g, M.frost, (t) => add(F(t, 0), [0, -0.005, 0.001]), 0.0048, 39);
    seam(g, M.berry, (t) => belt(t, 1), 0.007, 32);
    if (!race) for (let v of [0.562, 0.813]) seam(g, M.shadow, (t) => F(v, t * 0.55), 0.0028, 21);
    // Paired side tunnels with knife edges. The inner and outer scoops
    // start at different stations along the car.
    for (let k = 0; k < 2; k++) {
      const x = k ? 1.111 : 0.708,
        z = k ? -0.279 : 0.285,
        y = k ? 0.126 : 0.143,
        w = k ? 0.176 : 0.188;
      const rail = (a, t) => {
        const p = at(
          [
            [0, 0, 0, 0.026, 0.024],
            [-0.006, -0.007, 0.168, 0.39, 0.098],
            [0.009, 0.013, 0.443, 0.88, 0.226],
            [0.037, 0.052, 0.739, 1, 0.365],
            [0.042, 0.085, 1.05, 1.033, 0.417],
            [0.008, 0.126, 1.33, 1.03, 0.443],
          ],
          t,
        );
        return [
          x + p[0] + w * a * p[3],
          y + p[1] + p[4] * Math.abs(a) ** 1.41,
          z - p[2] + 0.095 * a * p[3],
        ];
      };
      for (let s1 of [-1, 1]) {
        const fan = (u, v) => rail(u * s1, v);
        sheet(
          g,
          s1 === 1 ? M.purple : M.wine,
          9,
          18,
          fan,
          [0.007 * s1, -0.037, 0],
          s1 === 1 ? X : inX,
          M.iris,
        );
        const lip = (u, v) => add(rail(s1 * (0.817 + 0.183 * u), v), [-s1 * 0.008, 0.008, 0.005]);
        sheet(g, M.shadow, 4, 19, lip, [0, -0.011, 0], Y, M.steel);
        seam(g, M.nickel, (t) => lip(1, t), 0.0056, 22);
      }
      skin(g, M.steel, 12, [
        [z - 1.228, y + 0.242, 0.032, 0.038, x + 0.019],
        [z - 0.76, y + 0.086, 0.018, 0.036, x + 0.044],
        [z - 0.259, y + 0.008, 0.018, 0.018, x],
        [z + 0.011, y - 0.029, 0.004, 0.006, x],
      ]);
      const guard = (u, v) =>
        mix(rail(u * 2 - 1, 0.78), [x + w * (2 * u - 1) + 0.043, 0.621 + 0.081 * k, z - 0.879], v);
      grille(g, M, guard, 8, 5, Z, race);
      for (let j = 0; j < 3; j++)
        rod(g, M.carbon, guard(0.055, 0.24 * j + 0.19), guard(0.945, 0.24 * j + 0.19), 0.013, 6);
    }
    // A hard shoulder over each rear slick. The lower line follows the tyre.
    const A = (t) =>
      at(
        [
          [-1.034, 1.556, 0.685, 0.598],
          [-1.162, 1.713, 0.706, 0.376],
          [-1.283, 1.786, 0.799, 0.305],
          [-1.395, 1.804, 0.873, 0.562],
          [-1.551, 1.809, 0.951, 0.815],
          [-1.702, 1.807, 0.992, 0.916],
          [-1.895, 1.799, 0.983, 0.929],
          [-2.115, 1.789, 0.998, 0.883],
          [-2.306, 1.788, 0.975, 0.689],
          [-2.438, 1.784, 0.937, 0.384],
          [-2.64, 1.725, 0.88, 0.483],
          [-2.835, 1.64, 0.832, 0.594],
        ],
        t,
      );
    const wall = (u, v) => {
      const [z, x, y, y0] = A(u);
      return [x - 0.018 * v + 0.009 * Math.sin(pi * v), y + (y0 - y) * v, z];
    };
    sheet(g, M.purple, 65, 6, wall, [-0.052, 0, 0], X, M.wine);
    seam(g, M.wine, (t) => wall(t, 1), 0.008, 61);
    const sideBelt = (u, v) => add(wall(u, 0), [0.006, 0.042 - 0.048 * v, 0]);
    sheet(g, M.pink, 66, 3, sideBelt, [-0.05, 0, 0], X, M.berry);
    const top = (u, v) => {
      const [z, x, y] = A(u),
        t = smooth(u, 0, 0.36);
      const width = at(
        [[0.076], [0.282], [0.262], [0.19], [0.158], [0.097], [0.128], [0.143], [0.172]],
        u,
      )[0];
      return [
        x - v * width,
        y + 0.038 + (0.005 + 0.034 * t) * Math.sin(v * pi * 0.68) + v * t * 0.004,
        z - v * 0.035 * (1 - t) + v * 0.044 * smooth(u, 0.76, 1),
      ];
    };
    sheet(g, M.satin, 65, 10, top, [0, -0.043, 0]);
    const bolster = (u, v) => {
      const a = top(0.131 + 0.857 * v, 1),
        b = at(
          [
            [1.338, 0.779, -1.265],
            [1.244, 0.881, -1.51],
            [1.179, 0.932, -1.881],
            [1.149, 0.967, -2.143],
            [1.195, 0.896, -2.514],
            [1.264, 0.857, -2.768],
          ],
          v,
        );
      const t = mix(b, a, u);
      t[1] += 0.074 * Math.sin(u * pi) * Math.sin(pi * v) ** 0.5 - 0.005;
      return t;
    };
    sheet(g, M.purple, 16, 34, bolster, [0, -0.071, 0], Y, M.iris);
    seam(g, M.iris, (t) => bolster(1, t), 0.0054, 39);
    seam(g, M.shadow, (t) => top(0.128 + t * 0.864, 1), 0.0033, 38);
    const endcap = surf([
      [
        [1.181, 0.9, -2.423],
        [1.499, 0.898, -2.593],
        [1.689, 0.882, -2.798],
      ],
      [
        [1.26, 0.803, -2.758],
        [1.414, 0.774, -2.809],
        [1.67, 0.724, -2.771],
      ],
      [
        [1.15, 0.623, -2.69],
        [1.429, 0.593, -2.705],
        [1.624, 0.527, -2.668],
      ],
    ]);
    sheet(g, M.iris, 14, 13, endcap, [0, 0, 0.134], back, M.wine);
    const apron = (u, v) => mix(F(0.839 + 0.161 * u, 0), wall(0.166 * u, 0.045 + 0.578 * v), v);
    sheet(g, M.purple, 9, 6, apron, [-0.014, 0, -0.028], Z);
    const fold = (u, v) => mix(belt(0.88 + 0.12 * u, v), sideBelt(0.016 + 0.089 * u, v), u);
    sheet(g, M.pink, 9, 4, fold, [-0.018, 0, -0.019], Z);

    seam(g, M.frost, (t) => top(t, 0), 0.0059, 52);
    const inlet = surf([
      [
        [1.589, 0.721, -1.046],
        [1.707, 0.746, -1.15],
        [1.785, 0.82, -1.283],
      ],
      [
        [1.478, 0.586, -1.158],
        [1.622, 0.534, -1.196],
        [1.754, 0.507, -1.23],
      ],
      [
        [1.26, 0.449, -1.364],
        [1.51, 0.352, -1.312],
        [1.773, 0.307, -1.285],
      ],
    ]);
    sheet(g, M.wine, 8, 9, inlet, [0, 0.006, -0.04], Z);
    seam(g, M.purple, (t) => inlet(t, 1), 0.011);
    const tailblock = surf([
      [
        [1.295, 0.878, -2.411],
        [1.455, 0.933, -2.419],
        [1.777, 0.94, -2.432],
      ],
      [
        [1.274, 0.893, -2.716],
        [1.469, 0.905, -2.775],
        [1.644, 0.846, -2.837],
      ],
      [
        [1.292, 0.807, -2.802],
        [1.431, 0.788, -2.913],
        [1.627, 0.777, -2.848],
      ],
      [
        [1.205, 0.54, -2.656],
        [1.424, 0.51, -2.699],
        [1.599, 0.55, -2.731],
      ],
      [
        [1.246, 0.445, -2.451],
        [1.494, 0.412, -2.456],
        [1.741, 0.428, -2.448],
      ],
    ]);
    sheet(g, M.iris, 15, 21, tailblock, [0, 0, 0.032], back);
    const taillight = (u, v) => add(tailblock(0.75 + 0.117 * v, u * 0.448 + 0.395), [0, 0, -0.008]);
    sheet(g, M.diode, 15, 3, taillight, [0, 0, 0.024], back, M.pink);
    for (let i of [0.672, 0.901])
      seam(g, M.graphite, (t) => tailblock(i, 0.37 + 0.503 * t), 0.009, 19);
    // Retracting wheel fairing housed below the outer shoulder.
    const flap = hinge(rig, g, 'Wheel_flap_' + tag, [1.818, 0.923, -1.89], (b, h) => [
      [-0.074 + 0.095 * h, 0.038 - 0.035 * h, 0],
      null,
      [0.7 + 0.3 * h, 0.038 + 0.962 * h, 0.41 + 0.59 * h],
    ]);
    const shield = (u, v) => {
      const z = -1.866 + 1.011 * (u - 0.5),
        a = 1 - ((u - 0.5) * 2) ** 2;
      return [
        1.795 + 0.034 * a + 0.019 * Math.sin(v * pi),
        0.91 - (0.501 + 0.317 * a) * v - 0.325 * (1 - a) * (1 - v),
        z,
      ];
    };
    sheet(flap, M.iris, 23, 13, shield, [-0.022, 0, 0], X, M.graphite);
    sheet(
      flap,
      M.satin,
      23,
      6,
      (u, v) => add(shield(u, 0.524 * v), [0.009, 0, 0]),
      [-0.01, 0, 0],
      X,
    );
    seam(flap, M.pink, (t) => add(shield(t, 0.525), [0.008, 0, 0]), 0.011, 25);
    seam(flap, M.purple, (t) => shield(t, 1), 0.014);
    // Chassis spine under the folding banks.
    skin(g, M.iris, 22, [
      [-2.349, 0.379, 0.081, 0.081, 0.57, 0.723],
      [-2.13, 0.43, 0.312, 0.159, 0.63, 0.564],
      [-1.62, 0.436, 0.411, 0.205, 0.677, 0.484],
      [-1.269, 0.387, 0.373, 0.151, 0.734, 0.764],
      [-0.784, 0.356, 0.223, 0.123, 0.636, 0.637],
    ]);
    rod(g, M.steel, [0.459, 0.341, -2.219], [1.122, 0.516, -2.126], 0.057, 12);
    // A pair of secondary exhaust pipes and the central keel.
    const pipeAxis = [0, 0.423, -0.906],
      end = [0.101, 0.406, -2.844];
    cyl(g, M.steel, end, 0.069, 0.17, pipeAxis, 25);
    const tip = add(end, mul(pipeAxis, 0.089));
    hoop(g, M.nickel, tip, 0.06, 0.01, pipeAxis, 24, 6);
    cyl(g, M.black, tip, 0.054, 0.005, pipeAxis, 25);
  });
  skin(root, M.shadow, 32, [
    [-3.042, 0.241, 0.012, 0.006],
    [-2.872, 0.295, 0.197, 0.056],
    [-2.649, 0.366, 0.287, 0.172],
    [-2.314, 0.433, 0.363, 0.231],
    [-1.95, 0.457, 0.385, 0.208],
    [-1.306, 0.564, 0.324, 0.115],
  ]);
  skin(root, M.satin, 28, [
    [-2.81, 0.432, 0.012, 0.01],
    [-2.618, 0.522, 0.207, 0.085],
    [-2.306, 0.565, 0.279, 0.103],
    [-1.803, 0.638, 0.285, 0.122],
    [-1.295, 0.728, 0.196, 0.075],
    [-0.925, 0.749, 0.053, 0.023],
  ]);
}

// A cross-section shared by the tunnel, aperture and the tail bell.
// Separate section vertices at the corners keep the upper bevels tight.
const ductFront = [
  [1, -0.73],
  [0.996, -0.51],
  [0.71, 0.874],
  [0.654, 0.986],
  [0.59, 1],
  [-0.576, 1],
  [-0.666, 0.969],
  [-0.72, 0.875],
  [-0.987, -0.511],
  [-1, -0.703],
  [-0.916, -0.966],
  [-0.861, -1],
  [0.851, -1],
  [0.946, -0.974],
  [1, -0.73],
];
const ductRear = [
  [0.971, -0.076],
  [0.996, 0.152],
  [0.865, 0.476],
  [0.517, 0.821],
  [0.185, 0.948],
  [-0.543, 0.974],
  [-0.822, 0.773],
  [-0.793, 0.452],
  [-0.647, -0.081],
  [-0.74, -0.622],
  [-0.608, -0.918],
  [-0.34, -0.981],
  [0.325, -0.968],
  [0.679, -0.738],
  [0.971, -0.076],
];
function bell(u, A, hard) {
  let n = A.length - 1,
    k = u * n,
    j = Math.min(n - 1, Math.floor(k));
  return mix(at(A, u), mix(A[j], A[j + 1], k - j), hard);
}
function band(g, m, F, n, k, rev) {
  const o = grid(g, m, n, k, F, rev);
  weldSeam(o, n, k);
  return o;
}
function turbines(root, M, rig, race) {
  twin(root, 'Propulsion', (g, s, tag) => {
    for (let k = 0; k < 2; k++) {
      const id = tag + (k ? '_Outer' : '_Inner'),
        d = k ? 1 : -1;
      const x = k ? 1.172 : 0.702,
        y = k ? 0.876 : 0.793,
        z = k ? -1.123 : -0.652;
      const tx = k ? 0.987 : 0.471,
        ty = k ? 0.799 : 0.742,
        tz = k ? -2.81 : -2.853;
      const pivot = [0.935, 0.711, -0.908];
      const motion = (b, h) => [
        [0.08 * b + d * (0.036 * b + 0.028 * h), 0.137 * b + 0.068 * h, 0.039 * b],
        [0.143 * b + 0.062 * h, -d * (0.04 * b + 0.011 * h), d * (0.431 * b - 0.09 * h)],
      ];
      const c = hinge(rig, g, 'Bank_' + id, pivot, motion);
      const n = race ? 28 : 56;
      // Three-quarter elliptical section aft, trapezoid at first compressor.
      const keys = [
        [x, y, z, 0.174, 0.096, 0.87, 0.309, 0],
        [x - 0.012, y + 0.014, z - 0.105, 0.179, 0.111, 0.737, 0.296, 0.08],
        [x - 0.049, y + 0.06, z - 0.346, 0.192, 0.149, 0.41, 0.23, 0.24],
        [x - 0.106, y + 0.083, z - 0.619, 0.209, 0.179, 0.211, 0.14, 0.396],
        [tx + 0.064, ty + 0.102, tz + 0.74, 0.236, 0.214, 0.096, 0.098, 0.665],
        [tx + 0.032, ty + 0.043, tz + 0.366, 0.25, 0.222, 0.01, 0.052, 0.921],
        [tx, ty, tz + 0.184, 0.253, 0.225, 0, 0.032, 1],
      ];
      const D = (u, v, r = 1) => {
        let [cx, cy, cz, w, H, t, l, a] = at(keys, v),
          [p, q] = mix(bell(u, ductFront, 0.84), bell(u, ductRear, 0.394), a);
        let dx = w * r * p;
        return [cx + dx, cy + q * H * r + l * dx, cz - t * dx - 0.011 * q];
      };
      const m = race ? 13 : 30;
      band(c, M.purple, (u, v) => D(u, v * 0.923), n, m, true);
      for (let q of [0.163, 0.724, 0.907])
        seam(
          c,
          q === 0.907 ? M.iris : M.wine,
          (t) => D(t, q, 1.004),
          q === 0.907 ? 0.0054 : 0.0032,
          n + 1,
        );
      // Hatch stamp on top of each fairing.
      if (!race) {
        const hatch = (u, v) => D(0.305 + u * 0.102, 0.198 + v * 0.099, 1.005);
        loop(c, M.iris, hatch, 0.0025, 8);
        seam(c, M.shadow, (t) => hatch(t, 0.08), 0.0019, 8);
      }
      band(c, M.shadow, (u, v) => D(u, 0.92 + 0.08 * v), n, 4, true);
      band(c, M.iris, (u, v) => D(u, 0, 1 - 0.126 * v), n, 1);
      band(c, M.black, (u, v) => D(u, 0.061 * v, 0.887), n, 4, true);
      band(c, M.gap, (u, v) => D(u, 0.057, 0.891 * (1 - v)), n, 1);
      seam(c, M.iris, (u) => D(u, 0), 0.0062, n + 1);
      const tray = (u, v) => {
        const dx = (u - 0.5) * (0.31 + 0.016 * v);
        return [
          x + dx - 0.017 * v,
          y - 0.083 + 0.313 * dx - 0.057 * v,
          z - dx * (0.835 - 0.082 * v) - 0.042 + 0.298 * v,
        ];
      };
      const lip = (u, v) => add(tray((u - 0.5) * 1.144 + 0.5, 1.105 * v), [0, -0.009, 0.005]);
      sheet(c, M.steel, 7, 6, lip, [0, -0.031, -0.012], Y, M.satin);
      loop(c, M.frost, lip, 0.0053, 11);
      const mouth = (u, v) => add(tray(u, v), [0, 0.004, 0.009]);
      sheet(c, M.gap, 4, 6, mouth, [0, -0.012, 0]);
      const meshFace = (u, v) => add(mouth(0.047 + 0.902 * u, 0.056 + 0.744 * v), [0, 0.003, 0]);
      grille(c, M, meshFace, 8, 5, Y, race);
      for (let j = 1; j <= 2; j++)
        pipe(
          c,
          M.gap,
          [add(tray(0.055, 0.12), [0, 0.025 * j, 0]), add(tray(0.948, 0.12), [0, 0.025 * j, 0])],
          0.006,
        );
      const inside = (u, v) =>
        mix(tray(0.045 + u * 0.91, 0.177), D((5.65 - 1.17 * u) / 14, 0.046, 0.839), v);
      sheet(c, M.black, 7, 6, inside, [0, -0.005, -0.018], Z);
      for (let i of [0, 1])
        panel(
          c,
          M.iris,
          [lip(i, 0.991), lip(i, 0.05), D(i ? 0.108 : 0.56, 0), D(i ? 0.069 : 0.597, 0.13)],
          i ? X : inX,
          0.006,
        );
      // Actuators under each bank track its pivot. Shafts disappear into
      // the lower sleeve as the four pods settle into the rear deck.
      for (let j = 0; j < 2; j++) {
        const q = D(0.835, j ? 0.829 : 0.428, 0.79);
        const foot = add(q, [0, -(j ? 0.265 : 0.165), 0]);
        const aim = (b, h) => {
          const [t, a] = motion(b, h);
          const p = V3(sub(q, pivot))
            .applyEuler(new T.Euler(...a))
            .add(V3(add(pivot, t)))
            .sub(V3(foot));
          const L = p.length(),
            q1 = new T.Quaternion().setFromUnitVectors(V(...Y), p.normalize()),
            e = new T.Euler().setFromQuaternion(q1);
          return [E, [e.x, e.y, e.z], [1, L, 1]];
        };
        const frame = hinge(rig, g, 'Ram_' + j + '_' + id, foot, aim);
        const r = group(frame, 'Rail', foot);
        cyl(r, M.graphite, [0, 0.217, 0], 0.063, 0.433, Y, 16);
        cyl(r, M.nickel, [0, 0.663, 0], 0.038, 0.645, Y, 16);
        cyl(r, M.berry, [0, 0.429, 0], 0.069, 0.044, Y, 16);
        cyl(r, M.carbon, [0, 0.977, 0], 0.081, 0.145, Y, 16);
        ball(g, M.graphite, foot, 0.092, 0.058, 0.101, 16);
        if (j) {
          const dock = [k ? 0.837 : 0.427, k ? 0.418 : 0.369, -2.132];
          rod(g, M.wine, dock, foot, 0.083, 12, 0.115);
          rod(g, M.graphite, [k ? 1.116 : 0.276, k ? 0.518 : 0.46, -2.119], foot, 0.048, 10, 0.069);
          rod(g, M.nickel, add(dock, [0, 0.062, 0]), add(foot, [0, 0.06, 0]), 0.018, 12);
          skin(g, M.purple, 16, [
            [foot[2] - 0.04, foot[1] - 0.006, 0.08, 0.069, foot[0], 0.7],
            [-2.325, dock[1] - 0.007, 0.127, 0.106, dock[0], 0.68],
            [-2.016, dock[1] + 0.048, 0.172, 0.136, dock[0], 0.78],
            [-1.62, 0.467, 0.162, 0.098, dock[0], 0.78],
          ]);
        }
      }
      const bottom = surf([
        [
          [tx - 0.208, ty - 0.052, tz + 0.139],
          [tx - 0.119, ty - 0.211, tz + 0.071],
          [tx + 0.112, ty - 0.223, tz + 0.067],
          [tx + 0.242, ty - 0.045, tz + 0.166],
        ],
        [
          [tx - 0.187, ty - 0.215, tz + 0.332],
          [tx - 0.121, ty - 0.354, tz + 0.29],
          [tx + 0.124, ty - 0.386, tz + 0.334],
          [tx + 0.233, ty - 0.206, tz + 0.394],
        ],
        [
          [tx - 0.163, ty - 0.335, tz + 0.438],
          [tx - 0.061, ty - 0.43, tz + 0.322],
          [tx + 0.115, ty - 0.438, tz + 0.355],
          [tx + 0.195, ty - 0.311, tz + 0.501],
        ],
        [
          [tx - 0.094, ty - 0.44, tz + 0.155],
          [tx - 0.057, ty - 0.46, tz + 0.11],
          [tx + 0.037, ty - 0.468, tz + 0.109],
          [tx + 0.151, ty - 0.425, tz + 0.219],
        ],
        [
          [tx - 0.027, ty - 0.478, tz - 0.097],
          [tx - 0.013, ty - 0.484, tz - 0.129],
          [tx + 0.006, ty - 0.484, tz - 0.13],
          [tx + 0.031, ty - 0.482, tz - 0.09],
        ],
      ]);
      sheet(c, M.satin, 13, 21, bottom, [0, 0.016, 0.041], back, M.shadow);
      seam(c, M.shadow, (t) => bottom(t, 0.49), 0.0046);
      seam(c, M.shadow, (t) => bottom(0.46, t * 0.443 + 0.545), 0.005);
      const neck = (u, r, off) => {
        let [a, p] = bell(u, ductRear, 0.38);
        return [tx + 0.274 * a * r, ty + 0.224 * p * r, tz + off + 0.039 * a + 0.016 * p];
      };
      const ring = (m, a, b) => band(c, m, (u, v) => mix(neck(u, ...a), neck(u, ...b), v), n, 2);
      band(c, M.frost, (u, v) => mix(D(u, 1), neck(u, 1.005, 0.051), v), n, 4, true);
      ring(M.satin, [1.005, 0.051], [0.973, 0.021]);
      ring(M.frost, [0.973, 0.021], [0.911, 0.009]);
      ring(M.shadow, [0.911, 0.009], [0.77, 0.025]);
      ring(M.graphite, [0.77, 0.025], [0.783, 0.128]);
      ring(M.black, [0.783, 0.128], [0.036, 0.125]);
      ring(M.black, [0.036, 0.125], [0, 0.125]);
      ring(M.steel, [0.739, 0.073], [0.699, 0.081]);
      ring(M.gap, [0.699, 0.081], [0.692, 0.127]);
      if (!race)
        for (let j = 0; j < 6; j++) {
          const slot = (u, v) => {
            let dx = (u - 0.5) * (0.204 - 0.039 * Math.abs(j - 2.5)),
              dy = 0.0363 * (j - 2.5);
            return [tx + 0.026 + dx, ty + dy + 0.008 * v, tz + 0.111 + 0.089 * dx];
          };
          sheet(c, M.gap, 4, 1, slot, [0, 0, 0.011], back);
        }
      seam(c, M.nickel, (t) => neck(t, 0.767, 0.025), 0.0054, n + 1);
      // A telescoping shroud and independent rotor, recessed in normal trim.
      const pos = [tx + 0.009, ty - 0.004, tz + 0.191];
      const nozzle = hinge(rig, c, 'Nozzle_' + id, pos, (b, h) => [
        [0, 0, -0.408 * b - 0.154 * h],
        null,
        [0.594 + 0.386 * b + 0.02 * h, 0.594 + 0.386 * b + 0.02 * h, 0.203 + 0.797 * b],
      ]);
      const stage = group(nozzle, 'Power_unit', pos);
      rig.nozzles.push({ parent: nozzle.parent, pt: [0, 0, -0.118], color: 0xff3287, size: 0.548 });
      spun(
        stage,
        M.steel,
        E,
        [
          [-0.042, 0.153],
          [0.171, 0.151],
          [0.209, 0.161],
          [0.264, 0.161],
          [0.283, 0.149],
          [0.487, 0.141],
        ],
        Z,
        38,
      );
      for (let i = 0; i < 4; i++)
        hoop(stage, M.nickel, [0, 0, 0.208 + 0.061 * i], 0.149, 0.008, Z, 32, 5);
      spun(
        stage,
        M.pink,
        E,
        [
          [-0.101, 0.141],
          [-0.098, 0.152],
          [-0.084, 0.167],
          [0.012, 0.18],
          [0.099, 0.174],
          [0.118, 0.15],
        ],
        Z,
        46,
      );
      spun(
        stage,
        M.berry,
        E,
        [
          [-0.101, 0.141],
          [-0.075, 0.119],
          [0.037, 0.114],
        ],
        Z,
        40,
      );
      hoop(stage, M.hot, [0, 0, -0.091], 0.138, 0.0101, Z, 44, 6);
      cyl(stage, M.black, E, 0.121, 0.014, Z, 28);
      const spinner = hinge(rig, stage, 'Rotor_' + id, E, (b, h, a, p) => [
        [0, 0, -0.082 * h],
        [0, 0, h * (p + pi * 4.31) + b * 0.83],
      ]);
      for (let i = 0; i < (race ? 6 : 12); i++) {
        const a = (tau * i) / (race ? 6 : 12);
        grid(spinner, M.steel, 3, 1, (u, v) => {
          const r = 0.044 + 0.078 * u,
            w = a + 0.318 * u + 0.251 * v;
          return [r * Math.cos(w), r * Math.sin(w), -0.047 + 0.028 * u - 0.03 * v];
        });
      }
      for (let j = 0; j < 3; j++) {
        const helix = (t) => {
          let a = t * tau * 0.544 + (j * tau) / 3,
            r = 0.081 + 0.04 * t;
          return [r * Math.cos(a), r * Math.sin(a), -0.124 + 0.083 * t];
        };
        seam(spinner, M.core, helix, 0.0089, 19);
      }
      const spike = hinge(rig, spinner, 'Cone_' + id, E, (b, h) => [
        [0, 0, -0.011 * b - 0.012 * h],
        null,
        [1, 1, 0.329 + 0.617 * b + 0.054 * h],
      ]);
      spun(
        spike,
        M.brass,
        E,
        [
          [-0.304, 0.001],
          [-0.279, 0.018],
          [-0.183, 0.059],
          [-0.114, 0.078],
          [-0.039, 0.08],
          [0, 0.063],
        ],
        Z,
        37,
      );
      hoop(spike, M.bright, [0, 0, -0.119], 0.077, 0.0048, Z, 32, 5);
      if (!k) {
        const small = surf([
          [
            [0.526, 0.939, -1.655],
            [0.524, 0.985, -1.87],
            [0.531, 0.973, -2.064],
          ],
          [
            [0.411, 0.99, -1.79],
            [0.418, 1.022, -1.971],
            [0.424, 1.009, -2.132],
          ],
          [
            [0.226, 1.029, -1.86],
            [0.216, 1.032, -1.93],
            [0.217, 1.021, -2.016],
          ],
        ]);
        sheet(c, M.satin, 9, 12, small, [0, -0.027, 0], Y, M.shadow);
      } else crown(c, M, rig, tag);
    }
  });
}

// Inverted gull wings. The narrow magenta hinge follows the outer pod;
// the silver vane rolls in the opposite direction as spiral mode locks.
function crown(c, M, rig, tag) {
  const upright = surf([
    [
      [1.431, 0.79, -1.576],
      [1.412, 0.929, -1.716],
      [1.416, 0.99, -1.908],
      [1.413, 1.046, -2.056],
    ],
    [
      [1.438, 0.948, -1.884],
      [1.527, 0.97, -1.963],
      [1.599, 1.015, -2.086],
      [1.653, 1.069, -2.221],
    ],
    [
      [1.2, 0.926, -2.19],
      [1.483, 0.983, -2.263],
      [1.652, 1.036, -2.306],
      [1.753, 1.155, -2.437],
    ],
    [
      [1.194, 0.901, -2.561],
      [1.478, 0.949, -2.636],
      [1.611, 1.052, -2.646],
      [1.74, 1.174, -2.701],
    ],
    [
      [1.272, 0.858, -2.729],
      [1.431, 0.903, -2.801],
      [1.59, 0.997, -2.883],
      [1.681, 1.17, -2.925],
    ],
  ]);
  sheet(c, M.purple, 13, 19, upright, [0, -0.053, 0], Y, M.iris);
  const panel = surf([
    [
      [1.609, 0.957, -1.93],
      [1.629, 1.006, -2.021],
      [1.635, 1.047, -2.116],
    ],
    [
      [1.78, 1.02, -2.13],
      [1.736, 1.043, -2.144],
      [1.663, 1.072, -2.205],
    ],
    [
      [1.785, 0.997, -2.352],
      [1.792, 1.098, -2.392],
      [1.748, 1.156, -2.424],
    ],
    [
      [1.743, 0.921, -2.619],
      [1.792, 1.078, -2.66],
      [1.736, 1.17, -2.702],
    ],
    [
      [1.645, 0.862, -2.838],
      [1.744, 1.04, -2.952],
      [1.683, 1.181, -2.949],
    ],
  ]);
  sheet(c, M.satin, 9, 21, panel, [-0.022, -0.016, 0], X, M.shadow);
  const gusset = (u, v) =>
    mix(panel(u, 0.263 + v * 0.702), upright(0.732 + 0.268 * u, 0.381 + v * 0.604), u);
  sheet(c, M.iris, 11, 18, gusset, [-0.018, 0, 0], X);
  const elbow = surf([
    [
      [1.678, 1.071, -2.209],
      [1.738, 1.159, -2.434],
      [1.741, 1.171, -2.676],
      [1.684, 1.177, -2.949],
    ],
    [
      [1.627, 1.134, -2.294],
      [1.694, 1.205, -2.48],
      [1.676, 1.228, -2.696],
      [1.651, 1.208, -2.977],
    ],
    [
      [1.569, 1.168, -2.347],
      [1.606, 1.234, -2.507],
      [1.617, 1.268, -2.729],
      [1.596, 1.248, -3.004],
    ],
  ]);
  sheet(c, M.pink, 11, 8, elbow, [0, -0.047, 0.014], Y, M.berry);
  skin(c, M.purple, 21, [
    [-2.927, 1.161, 0.026, 0.019, 1.651],
    [-2.799, 1.144, 0.033, 0.044, 1.627],
    [-2.562, 1.133, 0.038, 0.044, 1.621],
    [-2.42, 1.112, 0.031, 0.057, 1.625],
  ]);
  cyl(c, M.berry, [1.614, 1.197, -2.695], 0.028, 0.379, Z, 20);
  const sail = hinge(rig, c, 'Tailplane_' + tag, [1.613, 1.218, -2.695], (b, h) => [
    [0, 0.018 * b, -0.004 * b],
    [0.022 * b - 0.02 * h, 0.052 * h, -0.515 * b - 1.208 * h],
  ]);
  const wing = surf([
    [
      [1.605, 1.157, -2.321],
      [1.641, 1.232, -2.5],
      [1.64, 1.256, -2.731],
      [1.622, 1.244, -3.004],
    ],
    [
      [1.417, 1.255, -2.349],
      [1.423, 1.297, -2.517],
      [1.42, 1.306, -2.761],
      [1.417, 1.292, -3.088],
    ],
    [
      [1.079, 1.314, -2.411],
      [1.074, 1.342, -2.606],
      [1.071, 1.346, -2.853],
      [1.075, 1.328, -3.124],
    ],
    [
      [0.66, 1.319, -2.531],
      [0.657, 1.336, -2.739],
      [0.656, 1.342, -2.903],
      [0.658, 1.33, -3.118],
    ],
    [
      [0.352, 1.292, -2.66],
      [0.35, 1.319, -2.793],
      [0.346, 1.326, -2.947],
      [0.35, 1.321, -3.092],
    ],
  ]);
  sheet(
    sail,
    M.satin,
    18,
    32,
    wing,
    (u, v) => [0.004, -0.023 - 0.036 * (1 - u) * (0.72 + 0.28 * Math.sin(v * pi)), 0],
    Y,
    M.shadow,
  );
  const cap = (u, v) =>
    add(wing(0.511 + u * 0.489, v), [0, 0.009 + 0.009 * Math.sin(u * pi), -0.006]);
  sheet(sail, M.frost, 10, 28, cap, [0, -0.012, 0], Y, M.satin);
  seam(sail, M.shadow, (t) => cap(0, t), 0.0033, 26);
  seam(sail, M.frost, (t) => wing(t, 0.046), 0.0044);
}
