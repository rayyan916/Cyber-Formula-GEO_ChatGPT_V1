import { prepareGeometry } from './refine.js';
// ν-Asurada AKF-0  •  1     Parametric vehicle assembly
// +Z is the nose, +Y up. Local units are proportional, with rear wheel radius 0.45.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pi = Math.PI,
  tau = pi * 2,
  V = (...p) => new T.Vector3(...p);
const Z = [0, 0, 1],
  X = [1, 0, 0],
  Y = [0, 1, 0],
  UP = [0, 0, -1];
const add = (a, b) => a.map((v, i) => v + b[i]),
  mul = (a, x) => a.map((v) => v * x);
function material(name, color, metalness, roughness, props = {}) {
  return new T.MeshStandardMaterial({
    name,
    color,
    metalness,
    roughness,
    side: T.DoubleSide,
    ...props,
  });
}
function paint(name, color, metalness, roughness) {
  return new T.MeshPhysicalMaterial({
    name,
    color,
    metalness,
    roughness,
    side: T.DoubleSide,
    clearcoat: 0.58,
    clearcoatRoughness: 0.18,
  });
}
function palette() {
  return {
    white: paint('White pearl enamel', 0xfffbf3, 0.21, 0.243),
    shell: paint('Warm ceramic', 0xfaf9f5, 0.25, 0.268),
    blue: paint('Indigo metallic', 0x102572, 0.56, 0.235),
    mid: paint('Azure anodised', 0x0c39a3, 0.64, 0.239),
    navy: paint('Midnight lacquer', 0x101e51, 0.5, 0.215),
    sky: paint('Blue titanium', 0x628bba, 0.66, 0.336),
    cyan: paint('Boost cyan', 0x04a6dd, 0.51, 0.238),
    red: paint('Ruby booster petals', 0xc90a2b, 0.51, 0.224),
    crimson: paint('Burgundy shroud', 0x71091d, 0.57, 0.27),
    seat: material('Seat cushion', 0x203349, 0.19, 0.74),
    rubber: material('Slick rubber', 0x1c1c20, 0.035, 0.541),
    edge: material('Sidewall rubber', 0x111115, 0.056, 0.65),
    black: material('Carbon composite', 0x171920, 0.35, 0.416),
    gap: material('Matte seal', 0x0a0d15, 0.07, 0.63),
    void: material('Intake recess', 0x03060b, 0.08, 0.71),
    steel: material('Nickel', 0x87929c, 0.83, 0.309),
    chrome: material('Polished titanium', 0xa6a7ac, 0.943, 0.257),
    silver: material('Airframe alloy', 0xdfdfdf, 0.62, 0.308),
    iron: material('Gunmetal', 0x343941, 0.76, 0.291),
    alloy: material('Copper magnesium', 0xe3a365, 0.83, 0.288),
    gold: material('Heat shield', 0xd99b4c, 0.84, 0.289),
    darkgold: material('Burnished bronze', 0x744029, 0.73, 0.348),
    fire: material('Nozzle lining', 0x653528, 0.77, 0.346),
    burn: material('Blued exhaust lip', 0x3455a7, 0.87, 0.217),
    led: material('Lamp filament', 0xffd654, 0.58, 0.204, {
      emissive: 0xffab05,
      emissiveIntensity: 0.24,
    }),
    amber: material('Gold headlamp', 0xea8a0a, 0.78, 0.214, {
      emissive: 0xe88600,
      emissiveIntensity: 0.108,
    }),
    lens: paint('Amber lens', 0xffb414, 0.31, 0.135),
    glass: paint('Turquoise canopy', 0x005f7d, 0.385, 0.135),
    seal: paint('Canopy border', 0x073956, 0.61, 0.18),
    dash: material('Dash illumination', 0x04baff, 0.2, 0.3, {
      emissive: 0x0076d9,
      emissiveIntensity: 0.41,
    }),
    stop: material('Signal red', 0xbe0016, 0.29, 0.2, {
      emissive: 0xff0025,
      emissiveIntensity: 0.26,
    }),
    jet: material('Turbine throat', 0x261620, 0.69, 0.27, {
      emissive: 0x388fff,
      emissiveIntensity: 0,
    }),
  };
}
const group = (parent, name, p = [0, 0, 0]) => {
  const g = new T.Group();
  g.name = name;
  g.position.set(...p);
  if (parent) parent.add(g);
  return g;
};
function mesh(g, m, geo, p = [0, 0, 0], ang = [0, 0, 0]) {
  const o = new T.Mesh(geo, m);
  o.position.set(...p);
  o.rotation.set(...ang);
  o.castShadow = !m.transparent && m.alphaTest === 0;
  o.receiveShadow = true;
  g.add(o);
  return o;
}
function box(g, m, p, size, r = 0, ang) {
  let [a, b, c] = size;
  return mesh(
    g,
    m,
    r > 0
      ? new RoundedBoxGeometry(a, b, c, 1, Math.min(r, 0.49 * Math.min(...size)))
      : new T.BoxGeometry(a, b, c),
    p,
    ang,
  );
}
function ball(g, m, p, a, b, c, seg = 24) {
  const o = mesh(g, m, new T.SphereGeometry(1, seg, Math.max(8, seg / 2)), p);
  o.scale.set(a, b, c);
  return o;
}
function cyl(g, m, p, r, h, axis = Z, segments = 32, rTop = r) {
  const o = mesh(g, m, new T.CylinderGeometry(rTop, r, h, segments), p);
  o.quaternion.setFromUnitVectors(V(...Y), V(...axis).normalize());
  return o;
}
function hoop(g, m, p, r, w, axis = Z, n = 40, k = 6) {
  const o = mesh(g, m, new T.TorusGeometry(r, w, k, n), p);
  o.quaternion.setFromUnitVectors(V(...Z), V(...axis).normalize());
  return o;
}
function rod(g, m, a, b, r, seg = 10, rB = r) {
  const d = V(...b).sub(V(...a));
  if (d.length() < 1e-6) return;
  return cyl(g, m, mul(add(a, b), 0.5), r, d.length(), d.toArray(), seg, rB);
}
function pipe(g, m, points, r, smooth = false, ns = 7) {
  if (!smooth) {
    for (let j = 1; j < points.length; j++) rod(g, m, points[j - 1], points[j], r, ns);
    return;
  }
  const c = new T.CatmullRomCurve3(
    points.map((a) => V(...a)),
    false,
    'catmullrom',
    0.4,
  );
  return mesh(g, m, new T.TubeGeometry(c, Math.ceil(points.length * 1.4), r, ns, false));
}
// Irregular chamfered panels. Plan views are [x,z], side elevations [z,y].
function slab(g, m, points, v, t = 0.025, b = 0.006, axis = 'y') {
  let sh = new T.Shape(points.map((p) => new T.Vector2(...p)));
  let geo = new T.ExtrudeGeometry(sh, {
    depth: t,
    bevelEnabled: b > 0,
    bevelSegments: 2,
    bevelThickness: b,
    bevelSize: b,
    curveSegments: 8,
  });
  let pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let a = pos.getX(i),
      c = pos.getY(i),
      d = (typeof v === 'function' ? v(a, c) : v) + pos.getZ(i);
    if (axis === 'y') pos.setXYZ(i, a, d, c);
    else if (axis === 'x') pos.setXYZ(i, d, c, a);
    else pos.setXYZ(i, a, c, d);
  }
  if (axis !== 'z') reverse(geo);
  geo.computeVertexNormals();
  return mesh(g, m, geo);
}
const side = (g, m, pts, x, w, b) => slab(g, m, pts, x, w, b, 'x');
const face = (g, m, pts, z, t, b) => slab(g, m, pts, z, t, b, 'z');
function reverse(geo) {
  for (const a of Object.values(geo.attributes)) {
    const ar = a.array,
      N = a.itemSize;
    for (let i = 0; i < ar.length; i += 3 * N)
      for (let j = i + N; j < i + 2 * N; j++) [ar[j], ar[j + N]] = [ar[j + N], ar[j]];
  }
}
function grid(g, m, cols, rows, f, flip = false) {
  const points = [],
    uv = [],
    ix = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = i / cols,
        v = j / rows;
      points.push(...f(u, v, i, j));
      uv.push(u, v);
      if (i && j) {
        const d = i + (cols + 1) * j,
          c = d - 1,
          b = d - cols - 1,
          a = b - 1;
        ix.push(...(flip ? [a, c, b, c, d, b] : [a, b, c, c, b, d]));
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  return mesh(g, m, geo);
}
// Stations [z, centre height, semi-width, semi-height, centre x, roundness exponent].
function loft(g, m, stations, n = 32, caps = true) {
  const fun = (s, a) => {
    let [z, y, w, h, x = 0, e = 1] = s;
    const f = (t) => Math.sign(t) * Math.pow(Math.abs(t), e);
    return [x + w * f(Math.cos(a)), y + h * f(Math.sin(a)), z];
  };
  const S = stations,
    rev = S[0][0] > S.at(-1)[0];
  const body = grid(g, m, n, S.length - 1, (u, v, i, j) => fun(S[j], u * tau), rev);
  weldSeam(body, n, S.length - 1);
  if (caps)
    for (let j of [0, S.length - 1])
      grid(
        g,
        m,
        n,
        1,
        (u, v) => (v ? fun(S[j], u * tau) : [S[j][4] || 0, S[j][1], S[j][0]]),
        !!j !== rev,
      );
  return body;
}
function weldSeam(o, n, rows) {
  const v = o.geometry.attributes.normal;
  for (let i = 0; i <= rows; i++) {
    let k = (n + 1) * i;
    const a = V()
      .fromBufferAttribute(v, k)
      .add(V().fromBufferAttribute(v, k + n))
      .normalize();
    v.setXYZ(k, ...a);
    v.setXYZ(k + n, ...a);
  }
}
// Revolved parts have no coplanar end discs. Profile coordinates are [axis, radius].
function spun(g, m, origin, profile, axis = Z, n = 48) {
  let body = grid(g, m, n, profile.length - 1, (u, v, i, j) => {
    const [z, r] = profile[j],
      a = u * tau;
    return axis === X
      ? [z, r * Math.cos(a), r * Math.sin(a)]
      : [r * Math.cos(a), r * Math.sin(a), z];
  });
  body.position.set(...origin);
  weldSeam(body, n, profile.length - 1);
  return body;
}
function bore(g, M, p, r = 0.009, axis = Y) {
  cyl(g, M.gap, p, r, 0.003, axis, 10);
  cyl(g, M.steel, add(p, mul(axis, 0.002)), r * 0.68, 0.003, axis, 6);
}
function twin(parent, label, fn) {
  for (let s of [-1, 1]) {
    const tag = s === 1 ? 'L' : 'R',
      gr = group(parent, label + '_' + tag);
    gr.scale.x = s;
    fn(gr, s, tag);
  }
}
// One dynamically typeset atlas for the silk-screen markings. No photographs or image files.
function livery() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d'),
    atlas = new T.CanvasTexture(canvas);
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.anisotropy = 8;
  const ink = material('Sugo • printed markings', 0xffffff, 0.06, 0.44, {
    map: atlas,
    alphaTest: 0.27,
    alphaToCoverage: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const rect = {},
    paper = '#f9fcff',
    blue = '#043a9b',
    dark = '#10131d',
    red = '#d50a23';
  let index = 0;
  function mark(k, fn) {
    const x = (index % 4) * 512,
      y = Math.floor(index / 4) * 204;
    index++;
    rect[k] = [x + 4, y + 4, 504, 196];
    ctx.save();
    ctx.translate(x + 4, y + 4);
    ctx.scale(5.04, 1.96);
    fn(ctx);
    ctx.restore();
  }
  function txt(t, col = dark, x = 0, y = 0, w = 100, h = 100, italic = true) {
    ctx.font = '900 100px BodyMark, Arial, sans-serif';
    ctx.fillStyle = col;
    const m = ctx.measureText(t);
    ctx.save();
    ctx.translate(x + (italic ? w * 0.002 : 0), y + h * 0.93);
    ctx.scale(
      w / (m.width + (italic ? 19 : 2)),
      (h * 0.91) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 70),
    );
    if (italic) ctx.transform(1, 0, -0.225, 1, 0, 0);
    ctx.fillText(t, 0, 0);
    ctx.restore();
  }
  function polygon(points, col, stroke, w = 1) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    if (col) {
      ctx.fillStyle = col;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = w;
      ctx.stroke();
    }
  }
  function star(x, y, w, h) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / 100, h / 100);
    polygon(
      [
        [7, 2],
        [30, 18],
        [97, 9],
        [73, 56],
        [40, 100],
        [32, 70],
        [3, 89],
        [14, 50],
      ],
      dark,
    );
    polygon(
      [
        [41, 23],
        [87, 16],
        [67, 49],
        [46, 51],
      ],
      '#15469e',
    );
    polygon(
      [
        [43, 53],
        [69, 53],
        [41, 91],
      ],
      red,
    );
    polygon(
      [
        [10, 10],
        [32, 24],
        [53, 12],
        [42, 43],
        [53, 55],
        [36, 60],
        [34, 82],
        [25, 62],
        [6, 79],
        [18, 46],
      ],
      '#ffdf20',
      dark,
      1.8,
    );
    ctx.restore();
  }
  // Bespoke markings use a single small procedural atlas.
  const word = (k, t, col, italic = false) => mark(k, () => txt(t, col, 1, 1, 98, 98, italic));
  function wide(t, col, italic = false, spacing = 0) {
    const font = '900 100px Detail, Arial, sans-serif';
    ctx.font = font;
    ctx.fillStyle = col;
    let width =
      [...t].reduce((sum, ch) => sum + ctx.measureText(ch).width, 0) + (t.length - 1) * spacing;
    ctx.save();
    ctx.translate(1, 94);
    ctx.scale(98 / (width + (italic ? 14 : 0)), 1.22);
    if (italic) ctx.transform(1, 0, -0.2, 1, 0, 0);
    for (let ch of t) {
      ctx.fillText(ch, 0, 0);
      ctx.translate(ctx.measureText(ch).width + spacing, 0);
    }
    ctx.restore();
  }
  mark('badge', () => star(0, 0, 100, 100));
  mark('one', () =>
    polygon(
      [
        [6, 18],
        [48, 2],
        [66, 2],
        [66, 89],
        [95, 94],
        [95, 98],
        [5, 98],
        [5, 94],
        [33, 89],
        [33, 18],
      ],
      red,
    ),
  );
  mark('teamS', () => {
    ctx.save();
    ctx.translate(15, 96);
    ctx.scale(0.824, 0.906);
    ctx.transform(1, 0, -0.252, 1, 0, 0);
    ctx.beginPath();
    ctx.moveTo(81, -74);
    ctx.bezierCurveTo(96, -105, 39, -110, 19, -91);
    ctx.bezierCurveTo(-10, -63, 63, -48, 61, -27);
    ctx.bezierCurveTo(60, -7, 14, 0, 26, -31);
    ctx.lineTo(2, -24);
    ctx.bezierCurveTo(-13, 13, 63, 4, 76, -21);
    ctx.bezierCurveTo(92, -51, 30, -62, 36, -83);
    ctx.bezierCurveTo(41, -100, 76, -98, 61, -67);
    ctx.closePath();
    ctx.fillStyle = '#d40925';
    ctx.fill();
    ctx.restore();
  });
  mark('pulse', () => wide('PULSE', '#0c48aa', true, -4));
  mark('ainos', () => wide('AINOS', paper, false, -4));
  mark('sunset', () => wide('SUNSET', paper, false, 18));
  mark('gio', () => {
    ctx.strokeStyle = dark;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(2, 3, 96, 94, 12);
    else ctx.rect(2, 3, 96, 94);
    ctx.stroke();
    txt('GiO', dark, 7, 8, 86, 83, false);
    ctx.fillStyle = red;
    ctx.fillRect(46, 14, 9, 13);
  });
  mark('side', () => {
    star(0, 7, 13, 86);
    txt('Sugo GIO Grand Prix', dark, 13, 8, 86, 84, false);
  });
  mark('sign', () => {
    txt('Sugo GIO Grand Prix', paper, 0, 6, 98, 88, true);
  });
  mark('akf', () => wide('ν-ASURADA AKF-0/G', dark, false, -3));
  mark('sponsor', () => {
    polygon(
      [
        [0, 20],
        [10, 26],
        [21, 8],
        [18, 35],
        [26, 41],
        [16, 57],
        [10, 88],
        [9, 58],
        [1, 80],
        [6, 43],
      ],
      paper,
    );
    txt('GiO', paper, 23, 24, 34, 65, false);
    txt('AINOS', paper, 58, 2, 42, 41, false);
    txt('B.B.M', paper, 60, 53, 37, 33, false);
    ctx.fillStyle = paper;
    ctx.fillRect(59, 89, 39, 3);
  });
  mark('cts', () => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        if ((i + j) % 2 === 0) {
          ctx.fillStyle = paper;
          ctx.fillRect(5 * i, 7 + j * 22, 5, 22);
        }
    txt('C.T.S.', paper, 21, 9, 78, 65, true);
    txt('CYBER TECHNOLOGY SYSTEM', paper, 14, 78, 85, 17, false);
  });
  mark('composite', () => {
    txt('CYBER', dark, 1, 18, 21, 59, false);
    txt('COMPOSITE', dark, 24, 18, 49, 59, false);
    txt('MATERIAL', dark, 74, 18, 25, 59, false);
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(48, 50, 25, 47, 0, 0, tau);
    ctx.stroke();
  });
  mark('pilot', () => {
    ctx.fillStyle = dark;
    ctx.fillRect(1, 6, 15, 86);
    ctx.fillStyle = paper;
    ctx.fillRect(2, 10, 13, 78);
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.ellipse(8.5, 49, 4.8, 28, 0, 0, tau);
    ctx.fill();
    txt('H.KAZAMI', dark, 18, 2, 81, 95, false);
  });
  word('speed', 'V-SPEC-02', '#c00418', true);
  mark('service', () => {
    ctx.strokeStyle = red;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(50, 50, 46, 0, tau);
    ctx.stroke();
    txt('E', red, 28, 22, 47, 54, false);
  });
  mark('port', () => {
    for (const r of [42, 34, 16]) {
      ctx.strokeStyle = r > 40 ? red : dark;
      ctx.setLineDash(r > 40 ? [6, 5] : []);
      ctx.lineWidth = r > 40 ? 4 : 2;
      ctx.beginPath();
      ctx.arc(50, 50, r, 0, tau);
      ctx.stroke();
    }
    polygon(
      [
        [34, 62],
        [63, 36],
        [68, 41],
        [40, 68],
      ],
      dark,
    );
  });
  mark('chevron', () =>
    polygon(
      [
        [1, 13],
        [10, 7],
        [50, 42],
        [90, 7],
        [99, 13],
        [58, 53],
        [58, 93],
        [42, 93],
        [42, 53],
      ],
      paper,
    ),
  );
  mark('triangle', () =>
    polygon(
      [
        [5, 84],
        [51, 8],
        [95, 84],
      ],
      red,
    ),
  );
  mark('traction', () => {
    ctx.translate(50, 50);
    const col = '#f1d56d';
    const ring = (t, r, sz, w, a) => {
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = col;
      ctx.font = '900 ' + sz + 'px Detail, Arial';
      ctx.textAlign = 'center';
      [...t].forEach((ch, i) => {
        ctx.save();
        ctx.rotate((i - (t.length - 1) / 2) * w);
        ctx.fillText(ch, 0, -r);
        ctx.restore();
      });
      ctx.restore();
    };
    ring('AINOS', 37, 9.2, 0.19, 0);
    ring('MAXIAM', 37, 8.8, 0.186, pi);
    for (let a of [0, pi]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.07;
      ctx.beginPath();
      ctx.arc(0, 0, 41, a - 0.88, a + 0.986);
      ctx.stroke();
    }
  });
  return (g, k, p, w, h, right = X, up = UP, warp = null, N = 1, M = 1) => {
    const [a, b, c, d] = rect[k];
    const o = grid(g, ink, N, M, (u, v) => {
      let x = (u - 0.5) * w,
        y = (v - 0.5) * h;
      return warp ? warp(x, y) : add(add(p, mul(right, x)), mul(up, y));
    });
    let uv = o.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (a + c * uv.getX(i)) / 2048, 1 - (b + d * (1 - uv.getY(i))) / 2048);
    return o;
  };
}
// Merge static components by material while retaining usable transformation nodes.
function compact(root, moving) {
  let parts = new Map();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh) return;
    let parent = o.parent;
    while (parent !== root && !moving.has(parent)) parent = parent.parent;
    if (!parts.has(parent)) parts.set(parent, new Map());
    const sub = parts.get(parent);
    if (!sub.has(o.material)) sub.set(o.material, []);
    const m = parent.matrixWorld.clone().invert().multiply(o.matrixWorld);
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    geo.applyMatrix4(m);
    if (m.determinant() < 0) reverse(geo);
    sub.get(o.material).push(geo);
  });
  const keep = new Set([root]);
  for (const n of moving) {
    let p = n;
    while (p) {
      keep.add(p);
      p = p.parent;
    }
  }
  for (let p of keep) for (let c of [...p.children]) if (!keep.has(c)) p.remove(c);
  for (const [p, mp] of parts)
    for (const [m, gs] of mp) {
      const geo = prepareGeometry(mergeGeometries(gs), m, 3);
      const o = mesh(p, m, geo);
      o.name = p.name + ' / ' + m.name;
    }
  root.updateMatrixWorld(true);
}
// Cubic section interpolation with linear end extrapolation.
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
  lim = (x) => Math.min(1, Math.max(0, x));
function at(A, t) {
  const l = A.length - 1,
    p = lim(t) * l,
    i = Math.min(l - 1, Math.floor(p)),
    f = p - i,
    f2 = f * f,
    f3 = f * f2;
  const a = A[i - 1] || mix(A[i], A[i + 1], -1),
    b = A[i],
    c = A[i + 1],
    d = A[i + 2] || mix(b, c, 2);
  return b.map(
    (x, j) =>
      0.5 *
      (2 * x +
        (-a[j] + c[j]) * f +
        (2 * a[j] - 5 * x + 4 * c[j] - d[j]) * f2 +
        (-a[j] + 3 * x - 3 * c[j] + d[j]) * f3),
  );
}
const surf = (rows) => (u, v) =>
  at(
    rows.map((row) => at(row, u)),
    v,
  );
function sheet(g, m, U, V, F, off, out = Y, edge = m) {
  const o = typeof off === 'function' ? off : () => off;
  const B = (u, v) => add(F(u, v), o(u, v));
  const dx = V3(F(0.501, 0.5)).sub(V3(F(0.499, 0.5))),
    dy = V3(F(0.5, 0.501)).sub(V3(F(0.5, 0.499)));
  const flip = dx.cross(dy).dot(V3(out)) < 0;
  grid(g, m, U, V, (u, v) => F(u, v), flip);
  grid(g, m, U, V, B, !flip);
  for (let a of [0, 1]) {
    grid(g, edge, U, 1, (u, v) => mix(F(u, a), B(u, a), v), !!a !== flip);
    grid(g, edge, V, 1, (u, v) => mix(F(a, u), B(a, u), v), !!a === flip);
  }
  return F;
}
const V3 = (p) => V(...p),
  both = (half) =>
    half.concat(
      half
        .slice(1, -1)
        .reverse()
        .map(([x, z]) => [-x, z]),
    );
function seam(g, m, fn, r = 0.0035, n = 18) {
  pipe(
    g,
    m,
    Array.from({ length: n }, (_, i) => fn(i / (n - 1))),
    r,
    true,
    5,
  );
}
function stamp(g, D, id, fn, ua, ub, va, vb, lift = Y, nu = 18, nv = 7) {
  D(
    g,
    id,
    null,
    1,
    1,
    X,
    Y,
    (x, y) => add(fn(ua + (0.5 + x) * (ub - ua), va + (0.5 + y) * (vb - va)), mul(lift, 0.0031)),
    nu,
    nv,
  );
}
function hinge(rig, g, name, origin, fn) {
  const h = group(g, name, origin);
  rig.motion.push({ h, fn, origin });
  const comp = group(h, 'Local', mul(origin, -1));
  return comp;
}
const smooth = (t, a = 0, b = 1) => {
  let x = lim((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const AXLES = [
  [1.108, 0.252, 1.53, 0.378],
  [1.108, 0.252, 0.976, 0.378],
  [1.309, 0.45, -1.714, 0.569],
];
function rolling(root, M, D, rig) {
  twin(root, 'Undercarriage', (g, s, tag) => {
    AXLES.forEach(([x, r, z, width], i) => {
      const rear = i === 2,
        w = width / 2,
        hub = group(g, 'Knuckle_' + tag + (i + 1), [x, r, z]);
      if (!rear) rig.steering.push({ group: hub, sign: s, ratio: i ? 0.68 : 1 });
      const tire = group(hub, 'Wheel_' + tag + (i + 1));
      rig.wheels.push({ group: tire, radius: r });
      const O = [0, 0, 0],
        p = (d = 0) => [w + d * r, 0, 0];
      const profile = [
        [-w, 0.585],
        [-w, 0.78],
        [-w + 0.006, 0.888],
        [-w + r * 0.055, 0.954],
        [-w + r * 0.102, 0.985],
        [-w + r * 0.162, 0.998],
        [0, 1],
        [w - r * 0.162, 0.998],
        [w - r * 0.102, 0.985],
        [w - r * 0.055, 0.954],
        [w - 0.006, 0.888],
        [w, 0.78],
        [w, 0.585],
      ];
      spun(
        tire,
        M.rubber,
        O,
        profile.map(([a, b]) => [a, b * r]),
        X,
        72,
      );
      for (let k of [-1, 1]) {
        for (let a of [0.64, 0.708, 0.935])
          hoop(
            tire,
            M.edge,
            [k * (w - (a > 0.85 ? 0.012 : 0.0004)), 0, 0],
            a * r,
            r * (a > 0.85 ? 0.005 : 0.007),
            X,
            60,
            5,
          );
        hoop(tire, M.rubber, [k * (w - r * 0.118), 0, 0], r * 0.986, r * 0.004, X);
      }
      cyl(tire, M.void, [-w * 0.29, 0, 0], 0.602 * r, width * 0.683, X, 56);
      const rim = (mat, a) =>
        spun(
          tire,
          mat,
          O,
          a.map(([u, v]) => [w + r * u, r * v]),
          X,
          60,
        );
      rim(M.darkgold, [
        [-0.62, 0.576],
        [-0.16, 0.593],
        [-0.055, 0.625],
        [0.002, 0.619],
        [0.007, 0.594],
        [-0.029, 0.565],
        [-0.077, 0.53],
        [-0.235, 0.523],
      ]);
      rim(M.alloy, [
        [-0.033, 0.619],
        [-0.01, 0.623],
        [0.007, 0.61],
        [0.014, 0.591],
        [0.011, 0.557],
        [-0.009, 0.545],
        [-0.064, 0.537],
        [-0.074, 0.52],
      ]);
      hoop(tire, M.gold, p(0.009), 0.602 * r, 0.009 * r, X, 64);
      hoop(tire, M.iron, p(-0.01), 0.649 * r, 0.013 * r, X, 52);
      cyl(tire, M.iron, p(-0.242), 0.487 * r, r * 0.051, X, 48);
      hoop(tire, M.steel, p(-0.21), 0.435 * r, 0.009 * r, X);
      box(
        tire,
        M.crimson,
        [w - 0.171 * r, 0.01 * r, -0.392 * r],
        [0.09 * r, 0.367 * r, 0.12 * r],
        0.009,
      );
      for (let j = 0; j < 5; j++) {
        const arm = group(tire, 'Forged_spoke');
        arm.rotation.x = (tau * j) / 5;
        const poly = [
          [-0.112, 0.082],
          [-0.105, 0.177],
          [-0.078, 0.29],
          [-0.093, 0.416],
          [-0.159, 0.535],
          [0.164, 0.534],
          [0.079, 0.425],
          [0.063, 0.321],
          [0.085, 0.217],
          [0.121, 0.096],
        ];
        side(
          arm,
          M.alloy,
          poly.map((a) => mul(a, r)),
          (z, y) => w - (0.076 + (0.102 * y) / r) * r,
          0.053 * r,
          0.011 * r,
        );
        side(
          arm,
          M.gold,
          [
            [0, 0.193],
            [-0.023, 0.456],
            [0.015, 0.494],
            [0.022, 0.251],
          ].map((a) => mul(a, r)),
          (z, y) => w - (0.015 + (0.102 * y) / r) * r,
          0.003 * r,
          0.002 * r,
        );
        cyl(arm, M.iron, [w - 0.039 * r, r * 0.13, 0], r * 0.02, r * 0.026, X, 8);
        for (let j2 = 0; j2 < 4; j2++) {
          const a = j2 * 0.302;
          cyl(
            arm,
            M.gap,
            [w - r * 0.209, r * 0.397 * Math.cos(a), r * 0.397 * Math.sin(a)],
            0.021 * r,
            0.006,
            X,
            8,
          );
        }
      }
      cyl(tire, M.alloy, p(-0.075), 0.177 * r, 0.102 * r, X, 32);
      cyl(tire, M.gold, p(-0.026), 0.102 * r, 0.074 * r, X, 8);
      cyl(tire, M.iron, p(0.018), 0.068 * r, 0.024 * r, X, 12);
      cyl(tire, M.black, p(0.033), 0.038 * r, 0.017 * r, X, 12);
      D(tire, 'traction', p(0.008), 1.986 * r, 1.986 * r, mul(Z, -s), Y);
      const j = x - w - 0.018;
      cyl(g, M.iron, [j, r, z], r * 0.523, 0.055, X);
      cyl(g, M.black, [j - 0.029, r, z], r * 0.388, 0.022, X);
      cyl(g, M.steel, [j - 0.049, r, z], r * 0.159, 0.034, X, 20);
      const startX = rear ? 0.37 : 0.18;
      for (let dir of [-1, 1]) {
        let y = r * (1 + dir * 0.342);
        for (let k of [-1, 1]) {
          const a = [startX, y + 0.023, z + k * (rear ? 0.334 : 0.257)],
            b = [j - 0.053, y, z + dir * 0.012];
          rod(g, M.black, a, b, rear ? 0.021 : 0.027, 14);
          rod(g, M.iron, mix(a, b, 0.926), b, 0.031, 12);
          if (!rear) rod(g, M.iron, add(a, [0, 0.024, 0]), add(b, [0, 0.019, 0]), 0.006, 8);
        }
        box(g, M.black, [j - 0.047, y, z], [0.074, 0.069, 0.086], 0.01);
        bore(g, M, [j - 0.047, y + 0.035, z], 0.012);
      }
      rod(g, M.iron, [startX, r, z], [j - 0.051, r, z], rear ? 0.039 : 0.014, 16);
      if (rear) {
        for (let a of [0, 0.105, 0.195]) cyl(g, M.steel, [0.53 + a, 0.45, z], 0.046, 0.021, X);
        rod(g, M.steel, [0.4, 0.67, z - 0.09], [j - 0.046, 0.319, z], 0.016, 10);
      }
    });
    for (const z of [1.53, 0.976]) box(g, M.iron, [0.223, 0.308, z], [0.064, 0.211, 0.158], 0.012);
    rod(g, M.black, [0.223, 0.201, 0.756], [0.223, 0.201, 1.78], 0.021);
  });
}
function frame(root, M) {
  const g = group(root, 'Carbon_cell');
  loft(
    g,
    M.black,
    [
      [-2.347, 0.366, 0.318, 0.275, 0, 0.76],
      [-2.021, 0.406, 0.41, 0.331, 0, 0.61],
      [-1.594, 0.393, 0.475, 0.334, 0, 0.53],
      [-0.93, 0.345, 0.449, 0.267, 0, 0.51],
      [-0.42, 0.332, 0.374, 0.254, 0, 0.59],
      [0.161, 0.32, 0.285, 0.225, 0, 0.58],
      [0.51, 0.343, 0.25, 0.181, 0, 0.64],
      [1.227, 0.34, 0.226, 0.134, 0, 0.54],
      [1.679, 0.33, 0.187, 0.105, 0, 0.61],
      [2.077, 0.33, 0.122, 0.083, 0, 0.53],
      [2.35, 0.301, 0.056, 0.055, 0, 0.56],
    ],
    44,
  );
  slab(
    g,
    M.black,
    both([
      [0, 1.69],
      [0.135, 1.532],
      [0.221, 0.512],
      [0.342, 0.248],
      [0.354, -0.654],
      [0.409, -1.713],
      [0.307, -2.277],
      [0, -2.331],
    ]),
    0.096,
    0.068,
    0.021,
  );
  // Perforated rear carbon diffuser, red light strips, V-shaped strakes and spine.
  const rearFace = [
    [0, 0.088],
    [0.285, 0.11],
    [0.405, 0.533],
    [0.323, 0.714],
    [0.178, 0.767],
    [0, 0.745],
  ];
  face(g, M.black, both(rearFace), -2.398, 0.2, 0.017);
  for (const s of [-1, 1]) {
    const origin = [s * 0.179, 0.309, -2.426];
    cyl(g, M.void, origin, 0.108, 0.025, Z, 40);
    hoop(g, M.gap, add(origin, [0, 0, -0.013]), 0.106, 0.012, Z);
    for (let i = -3; i <= 3; i++)
      rod(
        g,
        M.black,
        add(origin, [i * 0.022, -0.075, -0.015]),
        add(origin, [i * 0.022, 0.073, -0.015]),
        0.002,
        5,
      );
    const fin = surf([
      [
        [0.346 * s, 0.108, -2.366],
        [0.283 * s, 0.131, -2.048],
        [0.228 * s, 0.266, -1.844],
      ],
      [
        [0.349 * s, 0.49, -2.5],
        [0.307 * s, 0.531, -2.16],
        [0.286 * s, 0.54, -1.916],
      ],
      [
        [0.344 * s, 0.844, -2.617],
        [0.313 * s, 0.786, -2.276],
        [0.277 * s, 0.766, -1.993],
      ],
      [
        [0.328 * s, 0.993, -2.666],
        [0.311 * s, 0.923, -2.355],
        [0.288 * s, 0.81, -2.082],
      ],
    ]);
    sheet(g, M.white, 12, 20, fin, [-s * 0.026, 0, 0], mul(X, s));
    box(g, M.stop, [0.18 * s, 0.693, -2.428], [0.291, 0.073, 0.029], 0.01, [
      0,
      -s * 0.06,
      s * 0.157,
    ]);
    for (let i = 0; i < 4; i++)
      box(g, M.crimson, [s * 0.174, 0.665 + i * 0.014, -2.449], [0.252, 0.004, 0.008], 0, [
        0,
        0,
        s * 0.157,
      ]);
  }
  loft(g, M.sky, [
    [-2.598, 0.812, 0.034, 0.036],
    [-2.482, 0.805, 0.071, 0.058],
    [-2.191, 0.8, 0.056, 0.048],
    [-1.785, 0.779, 0.117, 0.056],
  ]);
  cyl(g, M.iron, [0, 0.817, -2.596], 0.051, 0.066, Z, 24);
  hoop(g, M.chrome, [0, 0.817, -2.631], 0.042, 0.006);
  ball(g, M.gold, [0, 0.817, -2.638], 0.034, 0.036, 0.036, 16);
  side(
    g,
    M.blue,
    [
      [-2.596, 0.766],
      [-2.452, 0.528],
      [-2.321, 0.678],
      [-2.315, 0.797],
    ],
    -0.015,
    0.03,
    0.004,
  );
}
function ducts(root, M, D, rig) {
  twin(root, 'Side_intake', (g, s, tag) => {
    const x = 0.758,
      y = 0.321;
    slab(
      g,
      M.shell,
      [
        [0.188, 0.456],
        [0.34, 0.424],
        [0.531, 0.391],
        [0.707, 0.237],
        [0.728, -0.82],
        [0.272, -0.982],
      ],
      (a, z) => 0.184 - 0.069 * z,
      0.077,
      0.014,
    );
    for (let i = 0; i < 3; i++)
      box(g, M.black, [0.432, 0.287 + i * 0.009, -0.279 - 0.052 * i], [0.313, 0.011, 0.022], 0.002);
    loft(
      g,
      M.blue,
      [
        [-1.187, 0.368, 0.043, 0.052, x],
        [-1.104, 0.368, 0.131, 0.138, x],
        [-1.022, 0.367, 0.185, 0.183, x],
        [-0.895, 0.363, 0.212, 0.208, x],
        [-0.668, 0.347, 0.216, 0.215, x],
        [-0.299, 0.335, 0.201, 0.208, x],
        [-0.024, y, 0.19, 0.198, x, 0.85],
        [0.282, y, 0.177, 0.206, x, 0.83],
      ],
      40,
    );
    // Cream upper pod with its diagonal seam curving down to the lip.
    const band = (u, v) => {
      const a = -0.436 + v * 4.014,
        k = Math.sin(v * pi);
      const z = 0.241 - u * (0.236 + 0.864 * k ** 1.56);
      return [
        x + (0.211 + 0.034 * u * k) * Math.cos(a),
        y + 0.033 * u * k + (0.231 + 0.024 * u * k) * Math.sin(a),
        z,
      ];
    };
    sheet(
      g,
      M.white,
      22,
      36,
      band,
      (u, v) => {
        const a = -0.436 + v * 4.014;
        return [-0.019 * Math.cos(a), -0.018 * Math.sin(a), 0];
      },
      Y,
    );
    seam(g, M.mid, (t) => band(1, t), 0.005, 24);
    loft(
      g,
      M.sky,
      [
        [0.219, y, 0.196, 0.229, x, 0.889],
        [0.254, y, 0.201, 0.232, x, 0.89],
        [0.37, y, 0.179, 0.205, x, 0.858],
        [0.421, y, 0.174, 0.196, x, 0.826],
        [0.44, y, 0.165, 0.183, x, 0.814],
      ],
      40,
      false,
    );
    const line = (a, w, h) => [
      x + w * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.82,
      y + h * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.82,
    ];
    const arr = [
      [0.44, 0.165, 0.183],
      [0.45, 0.152, 0.171],
      [0.452, 0.136, 0.155],
      [0.444, 0.131, 0.15],
      [0.429, 0.129, 0.147],
      [0.38, 0.125, 0.144],
    ];
    grid(g, M.sky, 44, arr.length - 1, (u, v, i, j) => [
      ...line(u * tau, arr[j][1], arr[j][2]),
      arr[j][0],
    ]);
    loft(
      g,
      M.gap,
      [
        [0.343, y, 0.14, 0.159, x, 0.823],
        [0.407, y, 0.134, 0.149, x, 0.82],
      ],
      36,
    );
    for (let i = -8; i <= 8; i++) {
      const yy = 0.0149 * i,
        rx = 0.122 * Math.sqrt(1 - (yy / 0.155) ** 2);
      box(g, M.iron, [x, y + yy, 0.419], [rx * 2, 0.009, 0.017], 0.002, [0.431, 0, 0]);
    }
    D(
      g,
      'gio',
      null,
      0.209,
      0.108,
      X,
      Y,
      (u, v) => {
        const a = 0.51 + v / 0.217,
          z = -0.181 - u * s,
          t = (0.241 - z) / (0.236 + 0.864 * Math.sin(((a + 0.436) / 4.014) * pi) ** 1.56);
        return add(band(t, (a + 0.436) / 4.014), [0.004, 0, 0]);
      },
      15,
      8,
    );
    D(
      g,
      'speed',
      null,
      0.151,
      0.034,
      X,
      Y,
      (u, v) => {
        let a = 0.454 + v / 0.208,
          z = 0.022 - u * s;
        return add(
          band(
            (0.241 - z) / (0.236 + 0.864 * Math.sin(((a + 0.436) / 4.014) * pi) ** 1.56),
            (a + 0.436) / 4.014,
          ),
          [0.004, 0, 0],
        );
      },
      12,
      4,
    );
    // The cyan ring sits behind the intake in circuit configuration.
    const boost = hinge(rig, g, 'Intake_lip_' + tag, [x, y, 0.268], (b) => [
      [0, 0, 0.126 * b],
      null,
      [0.876 + 0.124 * b, 0.868 + 0.132 * b, 1],
    ]);
    loft(
      boost,
      M.cyan,
      [
        [0.134, y, 0.195, 0.233, x, 0.891],
        [0.181, y, 0.209, 0.241, x, 0.89],
        [0.298, y, 0.191, 0.215, x, 0.844],
        [0.316, y, 0.183, 0.207, x, 0.848],
      ],
      36,
      false,
    );
    const fair = hinge(rig, g, 'Intake_door_' + tag, [x + 0.203, y, -0.126], (b) => [
      [0.032 * b, 0, 0],
      null,
      [0.36 + 0.64 * b, 0.01 + 0.99 * b, 0.01 + 0.99 * b],
    ]);
    side(
      fair,
      M.shell,
      [
        [-0.628, 0.381],
        [-0.489, 0.454],
        [-0.059, 0.472],
        [0.097, 0.444],
        [0.123, 0.296],
        [-0.003, 0.237],
        [-0.412, 0.225],
        [-0.591, 0.269],
      ],
      x + 0.189,
      0.034,
      0.007,
    );
    pipe(
      fair,
      M.iron,
      [
        [x + 0.23, 0.468, -0.269],
        [x + 0.23, 0.381, -0.235],
        [x + 0.23, 0.346, -0.142],
        [x + 0.23, 0.241, -0.142],
      ],
      0.003,
    );
  });
}
function cockpit(root, M, D, rig) {
  const g = group(root, 'Canopy_cell');
  loft(
    g,
    M.navy,
    [
      [-0.66, 0.506, 0.366, 0.18, 0, 0.53],
      [-0.212, 0.502, 0.386, 0.173, 0, 0.52],
      [0.204, 0.493, 0.364, 0.142, 0, 0.62],
      [0.605, 0.435, 0.309, 0.097, 0, 0.58],
      [1.17, 0.405, 0.229, 0.094, 0, 0.59],
      [1.575, 0.402, 0.162, 0.101],
      [1.924, 0.4, 0.077, 0.059],
      [1.968, 0.412, 0.009, 0.018],
    ],
    44,
  );
  loft(
    g,
    M.white,
    [
      [-0.877, 0.637, 0.343, 0.114, 0, 0.48],
      [-0.546, 0.625, 0.377, 0.119, 0, 0.52],
      [-0.39, 0.583, 0.38, 0.137, 0, 0.61],
      [-0.041, 0.562, 0.388, 0.116, 0, 0.56],
      [0.235, 0.536, 0.36, 0.096, 0, 0.55],
      [0.72, 0.474, 0.318, 0.073, 0, 0.53],
      [1.25, 0.442, 0.21, 0.074, 0, 0.56],
      [1.714, 0.44, 0.128, 0.072],
      [1.969, 0.432, 0.012, 0.02],
    ],
    40,
  );
  // Inside the cockpit.
  box(g, M.seat, [0, 0.687, 0.14], [0.456, 0.299, 0.237], 0.064, [-0.45, 0, 0]);
  box(g, M.gap, [0, 0.831, 0.104], [0.28, 0.213, 0.149], 0.047, [-0.173, 0, 0]);
  box(g, M.red, [0, 0.828, 0.155], [0.249, 0.157, 0.079], 0.028, [-0.22, 0, 0]);
  for (let s of [-1, 1]) {
    pipe(
      g,
      M.black,
      [
        [s * 0.203, 0.578, 0.55],
        [s * 0.196, 0.657, 0.309],
        [s * 0.212, 0.754, 0.213],
        [s * 0.129, 0.816, 0.19],
      ],
      0.037,
      true,
    );
    pipe(
      g,
      M.sky,
      [
        [s * 0.132, 0.579, 0.497],
        [s * 0.106, 0.666, 0.332],
        [s * 0.125, 0.767, 0.231],
      ],
      0.022,
      true,
    );
    box(g, M.iron, [s * 0.204, 0.602, 0.622], [0.084, 0.069, 0.354], 0.013, [0.034, 0, 0]);
    for (let j = 0; j < 7; j++)
      cyl(
        g,
        j % 3 === 0 ? M.led : M.dash,
        [s * 0.207, 0.64, 0.462 + 0.037 * j],
        0.009,
        0.01,
        Y,
        10,
      );
  }
  rod(g, M.iron, [0, 0.589, 1.124], [0, 0.665, 0.733], 0.036);
  hoop(g, M.black, [0, 0.67, 0.715], 0.124, 0.018, [0, 0.26, -1], 42).scale.y = 0.69;
  box(g, M.iron, [0, 0.668, 0.718], [0.234, 0.073, 0.054], 0.015);
  box(g, M.dash, [0, 0.666, 0.69], [0.1, 0.039, 0.006], 0.003);
  loft(
    g,
    M.gap,
    [
      [0.87, 0.587, 0.191, 0.057],
      [0.999, 0.575, 0.188, 0.092],
      [1.26, 0.534, 0.144, 0.059],
      [1.554, 0.502, 0.072, 0.034],
    ],
    28,
  );
  // The windshield sections are [z, half width, sill, crown].
  const cs = [
    [-0.036, 0.267, 0.685, 0.948],
    [0.057, 0.312, 0.606, 0.994],
    [0.223, 0.351, 0.565, 1.012],
    [0.452, 0.346, 0.538, 0.987],
    [0.694, 0.303, 0.511, 0.926],
    [1.006, 0.242, 0.495, 0.823],
    [1.281, 0.17, 0.49, 0.711],
    [1.526, 0.105, 0.492, 0.612],
    [1.7, 0.038, 0.503, 0.541],
    [1.769, 0.003, 0.507, 0.518],
  ];
  const canopy = (u, v) => {
    const [z, w, lo, hi] = at(cs, v),
      a = (u - 0.5) * pi,
      h = Math.max(0, Math.cos(a)),
      k = Math.sin(a);
    return [w * k, lo + (hi - lo) * h ** 0.9, z + 0.133 * h ** 1.58 * Math.max(0, 1 - v * 3.55)];
  };
  grid(g, M.glass, 48, 48, canopy, true);
  for (const u of [0, 1]) {
    seam(g, M.seal, (t) => canopy(u, t), 0.011, 23);
    seam(g, M.silver, (t) => add(canopy(u, t), [u ? 0.008 : -0.008, -0.006, 0]), 0.006, 20);
  }
  seam(g, M.black, (t) => canopy(t, 0.035), 0.016, 28);
  seam(g, M.white, (t) => canopy(t, 0.051), 0.012, 32);
  // White central brow and roof intake.
  const peak = surf([
    [
      [-0.215, 0.941, 0.035],
      [0, 0.999, 0.094],
      [0.215, 0.941, 0.035],
    ],
    [
      [-0.176, 0.972, 0.158],
      [0, 1.013, 0.185],
      [0.176, 0.972, 0.158],
    ],
    [
      [-0.113, 0.997, 0.242],
      [0, 1.024, 0.287],
      [0.113, 0.997, 0.242],
    ],
    [
      [-0.027, 1.007, 0.345],
      [0, 1.008, 0.36],
      [0.027, 1.007, 0.345],
    ],
  ]);
  sheet(g, M.white, 20, 14, peak, [0, -0.018, 0]);
  const snorkel = (u, v) => {
    const a = u * pi,
      arc = Math.sin(a) ** 1.67;
    return [
      -0.162 * (1 - 0.18 * v) * Math.cos(a),
      0.976 + 0.034 * v + (0.108 + 0.129 * v) * arc + 0.017 * v * v * arc,
      0.154 - 0.591 * (1 - v) - 0.08 * v * arc,
    ];
  };
  sheet(g, M.white, 30, 18, snorkel, (u, v) => [
    0.014 * Math.cos(pi * u),
    -0.017 * Math.sin(pi * u),
    -0.005,
  ]);
  grid(g, M.void, 33, 7, (u, v) => {
    let [x, y, z] = snorkel(u, 0.97);
    return [x * 0.937, 1.001 + (y - 1.015) * v, z - 0.004];
  });
  for (let s of [-1, 1])
    D(g, 'triangle', [s * 0.113, 1.124, 0.023], 0.034, 0.026, [0, 0, -s], [-0.38, 0.93, 0]);
  const crest = [
    [-0.692, 1.49],
    [-0.666, 1.493],
    [-0.074, 1.2],
    [-0.026, 1.166],
    [-0.257, 1.105],
    [-0.312, 1.141],
  ];
  side(g, M.white, crest, -0.01, 0.02, 0.006);
  // The white headrest fairing has a sharp join at the window, easing into the tail.
  const spine = [
    [-1.508, 0.121, 0.694, 0.781],
    [-1.246, 0.206, 0.643, 0.842],
    [-0.966, 0.282, 0.611, 0.913],
    [-0.612, 0.351, 0.538, 1.005],
    [-0.311, 0.381, 0.505, 1.066],
    [-0.122, 0.391, 0.498, 1.08],
    [0.013, 0.372, 0.516, 1.064],
    [0.147, 0.338, 0.575, 0.99],
  ];
  const cowling = (u, v) => {
    const [z, w, lo, hi] = at(spine, v);
    const a = u * pi * 0.5,
      shape = Math.sin(a) ** 0.828;
    return [
      w * (1 - 0.869 * shape ** 1.68),
      lo + (hi - lo) * shape,
      z + 0.052 * (1 - u) * Math.cos(v * pi),
    ];
  };
  twin(g, 'Cabin_side', (q, s, tag) => {
    const shell = sheet(q, M.white, 32, 42, cowling, [-0.019, -0.012, 0], X);
    // Paint the S on the surface, allowing for curvature and the mirrored sides.
    const logo = (a, b) => {
      let v = 0.603 - 0.39 * a * s;
      let u = 0.379 + b * 0.479 - 0.023 * a * s;
      return add(shell(u, v), [0.0045, 0.004, 0]);
    };
    D(q, 'teamS', null, 1, 1, X, Y, logo, 28, 24);
    D(
      q,
      'port',
      null,
      1,
      1,
      X,
      Y,
      (u, v) => add(shell(0.328 + 0.114 * v, 0.813 - 0.084 * u * s), [0.008, 0.007, 0]),
      10,
      10,
    );
    seam(q, M.iron, (t) => shell(t, 0.923), 0.0029, 23);
    const pane = surf([
      [
        [0.343, 0.478, -0.222],
        [0.395, 0.468, -0.018],
        [0.363, 0.467, 0.299],
        [0.315, 0.439, 0.726],
      ],
      [
        [0.385, 0.596, -0.153],
        [0.392, 0.549, -0.012],
        [0.359, 0.523, 0.287],
        [0.312, 0.492, 0.742],
      ],
      [
        [0.36, 0.826, 0.01],
        [0.357, 0.707, 0.075],
        [0.352, 0.566, 0.284],
        [0.316, 0.536, 0.73],
      ],
      [
        [0.261, 0.953, 0.076],
        [0.321, 0.809, 0.152],
        [0.354, 0.598, 0.263],
        [0.315, 0.545, 0.737],
      ],
    ]);
    sheet(q, M.shell, 20, 16, pane, [-0.022, 0, 0], X);
    seam(q, M.gap, (t) => pane(t, 0.984), 0.0045);
    seam(q, M.iron, (t) => pane(0.23, t), 0.0029);
    D(
      q,
      'service',
      null,
      1,
      1,
      X,
      Y,
      (u, v) => add(shell(0.082 + 0.057 * v, 0.804 - 0.046 * u * s), [0.009, 0.004, 0]),
      10,
      10,
    );
    D(
      q,
      'pilot',
      null,
      0.214,
      0.032,
      X,
      Y,
      (u, v) => [0.404 - (0.229 - u * s) * 0.113, 0.501 + v + u * s * 0.061, 0.229 - u * s],
      16,
      3,
    );
    // Flat centre strip closes the mould line along the spine.
    grid(
      q,
      M.white,
      8,
      38,
      (u, v) => mix([0, shell(1, v)[1], shell(1, v)[2]], shell(1, v), u),
      true,
    );
  });
}
// Separate wing roots let the two lamp fairings spread out, revealing white connecting spars.
function frontAssembly(root, M, D, rig) {
  const g = group(root, 'Forward_structure');
  loft(
    g,
    M.blue,
    [
      [1.648, 0.35, 0.163, 0.099, 0, 0.69],
      [1.89, 0.304, 0.144, 0.082, 0, 0.77],
      [2.186, 0.289, 0.144, 0.088, 0, 0.56],
      [2.465, 0.271, 0.1, 0.063, 0, 0.64],
      [2.615, 0.241, 0.012, 0.018, 0, 0.54],
    ],
    28,
  );
  const spear = hinge(rig, g, 'Sliding_nose', [0, 0.469, 1.707], (b, a) => [
    [0, -0.005 * a, -0.041 * a],
    null,
    [1, 1, 1 - 0.928 * a],
  ]);
  const bridge = surf([
    [
      [-0.173, 0.479, 1.616],
      [0, 0.504, 1.569],
      [0.173, 0.479, 1.616],
    ],
    [
      [-0.17, 0.486, 1.753],
      [0, 0.517, 1.779],
      [0.17, 0.486, 1.753],
    ],
    [
      [-0.158, 0.458, 2.062],
      [0, 0.488, 2.085],
      [0.158, 0.458, 2.062],
    ],
    [
      [-0.119, 0.406, 2.351],
      [0, 0.422, 2.411],
      [0.119, 0.406, 2.351],
    ],
    [
      [-0.009, 0.346, 2.622],
      [0, 0.349, 2.652],
      [0.009, 0.346, 2.622],
    ],
  ]);
  sheet(spear, M.white, 16, 24, bridge, [0, -0.054, 0]);
  seam(spear, M.silver, (t) => bridge(0.5, t), 0.003, 24);
  const rail = surf([
    [
      [-0.141, 0.418, 1.635],
      [0, 0.498, 1.591],
      [0.141, 0.418, 1.635],
    ],
    [
      [-0.085, 0.398, 1.833],
      [0, 0.465, 1.795],
      [0.085, 0.398, 1.833],
    ],
    [
      [0, 0.43, 1.962],
      [0, 0.432, 1.974],
      [0.001, 0.43, 1.962],
    ],
  ]);
  sheet(g, M.shell, 12, 14, rail, [0, -0.039, 0]);
  // V front wing with edge scallops and a second metallic plane visible below.
  const lower = [
    [0, 2.726],
    [0.171, 2.625],
    [0.512, 2.564],
    [0.93, 2.436],
    [1.134, 2.447],
    [1.174, 1.976],
    [1.048, 1.932],
    [0.51, 2.127],
    [0.418, 2.194],
    [0.135, 2.226],
    [0, 2.408],
  ];
  const baseY = (x, z) => 0.067 + 0.064 * (2.741 - z);
  slab(g, M.blue, both(lower), baseY, 0.038, 0.012);
  slab(g, M.navy, both(lower), (x, z) => baseY(x, z) - 0.013, 0.013, 0.006);
  const center = [
    [0, 2.68],
    [0.187, 2.581],
    [0.353, 2.535],
    [0.429, 2.451],
    [0.744, 2.355],
    [0.819, 2.415],
    [0.932, 2.378],
    [0.994, 2.372],
    [1.019, 1.86],
    [0.392, 2.032],
    [0.332, 2.115],
    [0.214, 2.139],
    [0.153, 2.167],
    [0, 2.531],
  ];
  const upper = (x, z) => 0.183 + 0.129 * (2.679 - z);
  slab(g, M.white, both(center), (x, z) => upper(x, z) - 0.039, 0.031, 0.008);
  D(g, 'badge', [0, upper(0, 2.612) + 0.004, 2.612], 0.139, 0.119, X, [0, 0.129, -1]);
  twin(g, 'Variable_nose', (fixed, s, tag) => {
    const lettering = hinge(rig, fixed, 'Foil_markings_' + tag, [0.631, 0.178, 2.41], (b, f) => [
      [0, -0.048 * f, 0],
      null,
      [1 - 0.992 * f, 1 - 0.988 * f, 1 - 0.992 * f],
    ]);
    D(
      lettering,
      'ainos',
      [0.586, baseY(0, 2.478) + 0.052, 2.478],
      0.342,
      0.084,
      [s, 0.018 * s, -0.242 * s],
      [-0.241, 0.065, -1],
    );
    if (s == 1)
      D(
        lettering,
        'one',
        [0.646, upper(0, 2.197) + 0.004, 2.197],
        0.216,
        0.293,
        [0.963, 0.034, -0.271],
        [-0.267, 0.124, -0.964],
      );
    else
      D(
        lettering,
        'pulse',
        [0.688, upper(0, 2.071) + 0.003, 2.071],
        0.539,
        0.132,
        [-0.966, -0.034, 0.259],
        [-0.26, 0.124, -0.966],
      );
    const hingeWing = hinge(rig, fixed, 'Wing_tip_' + tag, [1.115, 0.19, 2.209], (b, a) => [
      [0.142 * a, 0, 0.034 * a],
      [0, 0.04 * a, 0],
    ]);
    const sBody = [
      [1.782, 0.218, 0.063, 0.135, 1.132, 0.41],
      [1.811, 0.218, 0.117, 0.168, 1.132, 0.45],
      [1.93, 0.222, 0.145, 0.17, 1.132, 0.51],
      [2.144, 0.206, 0.151, 0.16, 1.134, 0.53],
      [2.361, 0.174, 0.133, 0.135, 1.131, 0.54],
      [2.546, 0.163, 0.101, 0.126, 1.122, 0.62],
      [2.787, 0.115, 0.061, 0.083, 1.122, 0.82],
      [3.036, 0.065, 0.019, 0.029, 1.126],
      [3.106, 0.046, 0.004, 0.008, 1.127],
    ];
    loft(hingeWing, M.blue, sBody, 36);
    // Narrow metallic cap on each prong.
    const cap = surf([
      [
        [1.028, 0.286, 1.798],
        [1.132, 0.341, 1.788],
        [1.232, 0.291, 1.81],
      ],
      [
        [1.019, 0.346, 1.918],
        [1.125, 0.425, 1.865],
        [1.229, 0.335, 1.906],
      ],
      [
        [1.021, 0.349, 2.11],
        [1.119, 0.416, 2.057],
        [1.228, 0.343, 2.06],
      ],
      [
        [1.047, 0.313, 2.312],
        [1.117, 0.367, 2.281],
        [1.196, 0.313, 2.306],
      ],
      [
        [1.112, 0.28, 2.532],
        [1.118, 0.291, 2.566],
        [1.139, 0.281, 2.517],
      ],
    ]);
    sheet(hingeWing, M.sky, 14, 21, cap, [0, -0.051, 0]);
    const flank = surf([
      [
        [1.273, 0.044, 1.814],
        [1.361, 0.04, 2.072],
        [1.276, 0.04, 2.514],
        [1.209, 0.04, 2.793],
        [1.128, 0.039, 3.106],
      ],
      [
        [1.25, 0.176, 1.832],
        [1.322, 0.167, 2.07],
        [1.244, 0.159, 2.52],
        [1.182, 0.109, 2.785],
        [1.128, 0.046, 3.101],
      ],
      [
        [1.233, 0.297, 1.811],
        [1.232, 0.341, 2.086],
        [1.141, 0.291, 2.509],
        [1.127, 0.149, 2.822],
        [1.128, 0.05, 3.083],
      ],
    ]);
    sheet(hingeWing, M.blue, 33, 14, flank, [-0.026, 0, 0], X);
    const F = (u, v) => add(flank(u, v), [0.007, 0, 0]);
    const cut = surf([
      [F(0.118, 0.271), F(0.264, 0.331), F(0.45, 0.412)],
      [F(0.188, 0.79), F(0.321, 0.552), F(0.451, 0.416)],
    ]);
    sheet(hingeWing, M.navy, 14, 6, cut, [-0.013, 0, 0], X);
    seam(hingeWing, M.void, (t) => cut(0.006, t), 0.009, 8);
    seam(hingeWing, M.mid, (t) => cut(t, 0), 0.004);
    stamp(
      hingeWing,
      D,
      'cts',
      flank,
      s > 0 ? 0.747 : 0.474,
      s > 0 ? 0.474 : 0.747,
      0.258,
      0.641,
      [1.6, 1, 0],
    );
    // Hinged white shoulders carry the amber headlights with the moving wings.
    const a = hinge(rig, fixed, 'Light_carrier_' + tag, [0.375, 0.54, 0.687], (b, f) => [
      [0.653 * f, 0.203 * f + 0.066 * Math.sin(pi * f), 0.057 * f],
      [0.005 * f, 0.214 * f, 0.284 * f],
      [1, 1, 1 + 0.072 * f],
    ]);
    rig.lamps.push(a.parent);
    const shoulder = [
      [0.43, 0.318, 0.568, 0.387, 0.562, 0.481],
      [0.57, 0.322, 0.595, 0.438, 0.608, 0.478],
      [0.697, 0.3, 0.599, 0.456, 0.614, 0.47],
      [0.837, 0.28, 0.599, 0.459, 0.598, 0.462],
      [1.225, 0.212, 0.553, 0.426, 0.545, 0.411],
      [1.473, 0.133, 0.525, 0.38, 0.512, 0.389],
      [1.697, 0.028, 0.508, 0.326, 0.472, 0.355],
      [1.783, 0.006, 0.519, 0.29, 0.463, 0.349],
      [2.089, 0.006, 0.484, 0.203, 0.422, 0.321],
      [2.35, 0.004, 0.421, 0.121, 0.394, 0.313],
      [2.628, 0.002, 0.357, 0.006, 0.347, 0.319],
    ];
    const top = (u, v) => {
      const [z, x0, y0, x1, y1] = at(shoulder, v),
        r = 1 - Math.pow(1 - u, 1.35);
      return [
        x0 * (1 - r) + x1 * r,
        y0 * (1 - r) + y1 * r + 0.012 * Math.sin(pi * u) - 0.013 * u ** 9,
        z,
      ];
    };
    const fall = (u, v) => {
      let [z, x0, y0, x1, y1, y2] = at(shoulder, v);
      return [x1 + 0.011 * Math.sin(u * pi) - 0.023 * u * u, y1 - 0.013 - u * (y1 - y2 - 0.013), z];
    };
    const underside = (u, v) => {
      let [z, x0, y0, x1, y1, y2] = at(shoulder, v);
      return [x0 + (x1 - x0 - 0.023) * u, y2 - 0.018 * (1 - u), z];
    };
    grid(a, M.white, 15, 60, top, true);
    grid(a, M.white, 10, 60, fall, true);
    grid(a, M.navy, 14, 60, underside);
    grid(a, M.shell, 3, 60, (u, v) => mix(top(0, v), underside(0, v), u));
    for (let end of [0, 1])
      grid(a, M.white, 16, 4, (u, v) => mix(underside(u, end), top(u, end), v), !end);
    const stripe = (u, v) => add(top(u, 0.112 + v * 0.084 + 0.019 * u), [0, 0.0025, 0]);
    sheet(a, M.blue, 16, 5, stripe, [0, -0.014, 0]);
    // A curved lid over a bank of reflector bowls.
    const crystal = (u, v) => {
      const h = 0.518 + v * 0.377,
        [z, x0, y0, x1, y1, y2] = at(shoulder, h);
      const q = Math.sin(pi * v) ** 0.754;
      const w = Math.min(0.098, (x1 - x0) * 0.598);
      // Follow the upper lip first, then wrap round the vertical side face.
      const A = top(1 - Math.pow((w * q) / (x1 - x0), 1 / 1.35), h);
      const a = 1.5707963 * Math.min(1, u * 1.67);
      if (u < 0.599)
        return [
          A[0] + (x1 - A[0] + 0.019) * Math.sin(a),
          A[1] + 0.009 + 0.014 * q * Math.sin(a) + (y1 - A[1] - 0.012) * (1 - Math.cos(a)) ** 2,
          z,
        ];
      const v2 = (u - 0.599) / 0.401;
      const B = fall(v2 * q * 0.89, h);
      return [B[0] + 0.019 - 0.01 * v2, B[1] + 0.01 + 0.014 * q * (1 - v2), z];
    };
    sheet(a, M.lens, 22, 40, crystal, [-0.004, -0.006, 0], X, M.amber);
    grid(a, M.amber, 22, 40, (u, v) => add(crystal(u, v), [-0.0034, -0.004, 0.001]), true);
    seam(a, M.darkgold, (t) => crystal(0, t), 0.004);
    seam(a, M.darkgold, (t) => crystal(1, t), 0.005);
    for (let k of [0.225, 0.662]) {
      let p = crystal(0.514, k);
      ball(a, M.gold, add(p, [-0.009, -0.014, 0]), 0.017, 0.018, 0.097, 22);
      ball(a, M.led, add(p, [-0.006, -0.006, 0]), 0.009, 0.009, 0.082, 20);
    }
    seam(a, M.led, (t) => add(crystal(0.419, 0.137 + 0.657 * t), [-0.001, -0.001, 0]), 0.004, 10);
    // Longitudinal lettering lies on the actual curved white shoulders.
    const script = hinge(rig, a, 'Shoulder_script_' + tag, [0.314, 0.535, 1.193], (b, f) => [
      [0, -0.076 * f, 0],
      null,
      [1 - 0.994 * f, 1, 1 - 0.997 * f],
    ]);
    const label = (id, start, end, aa, bb) => {
      D(
        script,
        id,
        null,
        1,
        1,
        X,
        Y,
        (u, v) => {
          let t = (end + start) * 0.5 - u * s * (end - start),
            f = (aa + bb) * 0.5 - v * s * (bb - aa);
          return add(top(f, t), [0, 0.0045, 0]);
        },
        32,
        7,
      );
    };
    label('side', 0.21, 0.48, 0.463, 0.771);
    label('akf', 0.244, 0.458, 0.13, 0.295);
    // Raised blue root and black gap under the lamp assembly.
    const skirt = [
      [0.482, 0.458, 0.034, 0.056, 0.354, 0.61],
      [0.671, 0.456, 0.081, 0.071, 0.369, 0.55],
      [1.12, 0.396, 0.108, 0.067, 0.31, 0.62],
      [1.468, 0.38, 0.118, 0.073, 0.25, 0.67],
      [1.795, 0.329, 0.091, 0.063, 0.182, 0.67],
      [2.07, 0.319, 0.073, 0.047, 0.117, 0.79],
      [2.321, 0.309, 0.034, 0.031, 0.073, 0.79],
      [2.53, 0.295, 0.013, 0.018, 0.032, 0.92],
    ];
    loft(a, M.blue, skirt, 28);
    // Spar and wheelhouse appear as the two shoulder pieces travel outward.
    const carrier = hinge(rig, fixed, 'Wheelhouse_' + tag, [1.094, 0.496, 1.684], (b, f) => [
      [0, 0.111 * f - 0.04, 0.053 * f],
      null,
      [0.01 + 0.99 * f, 0.01 + 0.99 * f, 0.01 + 0.99 * f],
    ]);
    const housing = surf([
      [
        [0.96, 0.49, 0.718],
        [1.108, 0.527, 0.71],
        [1.274, 0.477, 0.72],
      ],
      [
        [0.921, 0.558, 0.943],
        [1.1, 0.609, 0.91],
        [1.312, 0.566, 0.883],
      ],
      [
        [0.907, 0.542, 1.41],
        [1.108, 0.597, 1.38],
        [1.314, 0.499, 1.407],
      ],
      [
        [0.927, 0.523, 1.713],
        [1.103, 0.559, 1.653],
        [1.313, 0.457, 1.757],
      ],
      [
        [0.963, 0.414, 1.87],
        [1.136, 0.444, 1.877],
        [1.283, 0.36, 1.976],
      ],
      [
        [1.016, 0.269, 2.176],
        [1.125, 0.287, 2.231],
        [1.25, 0.238, 2.263],
      ],
    ]);
    sheet(carrier, M.blue, 15, 28, housing, [0, -0.031, 0]);
    side(
      carrier,
      M.navy,
      [
        [0.679, 0.506],
        [0.636, 0.266],
        [0.739, 0.388],
        [0.881, 0.538],
        [1.312, 0.523],
        [1.773, 0.445],
        [1.928, 0.213],
        [2.21, 0.221],
        [2.263, 0.373],
        [1.737, 0.51],
        [1.091, 0.593],
      ],
      1.274,
      0.048,
      0.006,
    );
    side(
      carrier,
      M.cyan,
      [
        [0.658, 0.446],
        [0.695, 0.683],
        [0.848, 0.578],
        [0.902, 0.519],
      ],
      1.276,
      0.027,
      0.003,
    );
    for (const z of [0.964, 1.457]) {
      const o = hinge(
        rig,
        fixed,
        'Spar_' + tag + '_' + Math.round(z * 100),
        [0.23, 0.412, z],
        (b, f) => [[0, 0.014 * f, 0], null, [0.04 + 0.96 * f, 1, 1]],
      );
      slab(
        o,
        M.silver,
        [
          [0.211, z - 0.05],
          [0.977, z - 0.16],
          [1.017, z - 0.036],
          [0.202, z + 0.076],
        ],
        (x, z) => 0.389 + 0.135 * (x - 0.23),
        0.04,
        0.007,
      );
      rod(o, M.black, [0.24, 0.373, z], [1.011, 0.47, z - 0.074], 0.022);
    }
    const outer = hinge(rig, fixed, 'Aero_plane_' + tag, [0.642, 0.211, 2.179], (b, f) => [
      [0.085 * f, 0.075 * f, 0],
      null,
      [0.025 + 0.975 * f, 0.12 + 0.88 * f, 0.01 + 0.99 * f],
    ]);
    const pan = [
      [0.381, 2.554],
      [0.429, 2.446],
      [0.76, 2.353],
      [0.845, 2.445],
      [1.059, 2.39],
      [1.057, 1.836],
      [0.519, 1.999],
      [0.44, 2.075],
      [0.365, 2.124],
    ];
    slab(outer, M.shell, pan, (x, z) => 0.196 + 0.171 * (2.61 - z), 0.023, 0.006);
    if (s > 0)
      D(
        outer,
        'one',
        [0.657, 0.298, 2.176],
        0.193,
        0.243,
        [0.975, 0.045, -0.251],
        [-0.254, 0.168, -0.962],
      );
    slab(
      outer,
      M.black,
      [
        [0.397, 2.509],
        [0.787, 2.425],
        [0.823, 2.239],
        [0.44, 2.154],
      ],
      0.142,
      0.019,
      0.004,
    );
    // Folded short wing fences expose the black duct between the two levels.
    for (const x of [0.397, 0.8]) {
      side(
        outer,
        M.shell,
        [
          [2.453, 0.14],
          [2.45, 0.24],
          [2.347, 0.259],
          [2.168, 0.286],
          [2.131, 0.148],
        ],
        x,
        0.018,
        0.004,
      );
    }
    slab(
      outer,
      M.white,
      [
        [0.433, 2.159],
        [0.771, 2.021],
        [1.032, 1.979],
        [1.037, 1.827],
        [0.515, 1.99],
        [0.444, 2.082],
      ],
      (x, z) => 0.213 + 0.171 * (2.61 - z),
      0.019,
      0.004,
    );

    const plate = hinge(rig, fixed, 'Center_plane_' + tag, [0.251, 0.168, 2.394], (b, f) => [
      [0.005 * f, 0.017 * f, 0],
      null,
      [0.023 + 0.977 * f, 0.12 + 0.88 * f, 0.002 + 0.998 * f],
    ]);
    slab(
      plate,
      M.silver,
      [
        [0.017, 2.61],
        [0.479, 2.494],
        [0.535, 2.02],
        [0.349, 2.075],
        [0.223, 2.084],
        [0.166, 2.189],
      ],
      (x, z) => 0.195 + 0.162 * (2.572 - z),
      0.021,
      0.005,
    );
  });
}
function rearBody(root, M, D, rig) {
  twin(root, 'Rear_flank', (g, s, tag) => {
    // Continuous loft across the cut-out: the upper surface bows around the rear tyres.
    const A = [
      [
        [0.284, 0.618, -0.316],
        [0.421, 0.672, -0.502],
        [0.657, 0.761, -0.762],
        [0.958, 0.836, -0.872],
        [1.153, 0.86, -0.873],
        [1.311, 0.817, -0.866],
        [1.422, 0.72, -0.817],
        [1.464, 0.585, -0.738],
        [1.481, 0.369, -0.643],
      ],
      [
        [0.211, 0.712, -0.647],
        [0.436, 0.751, -0.747],
        [0.713, 0.824, -0.949],
        [0.981, 0.89, -1.042],
        [1.18, 0.925, -1.07],
        [1.321, 0.888, -1.076],
        [1.446, 0.835, -1.026],
        [1.512, 0.766, -0.977],
        [1.551, 0.695, -0.924],
      ],
      [
        [0.153, 0.725, -0.954],
        [0.446, 0.787, -1.099],
        [0.731, 0.862, -1.213],
        [0.968, 0.912, -1.305],
        [1.177, 0.96, -1.382],
        [1.342, 0.969, -1.41],
        [1.457, 0.946, -1.345],
        [1.541, 0.884, -1.281],
        [1.582, 0.829, -1.221],
      ],
      [
        [0.143, 0.742, -1.216],
        [0.437, 0.789, -1.338],
        [0.727, 0.865, -1.464],
        [0.959, 0.939, -1.584],
        [1.188, 0.992, -1.731],
        [1.354, 1.004, -1.759],
        [1.463, 0.999, -1.734],
        [1.545, 0.975, -1.691],
        [1.593, 0.966, -1.647],
      ],
      [
        [0.113, 0.745, -1.44],
        [0.443, 0.779, -1.541],
        [0.716, 0.853, -1.706],
        [0.954, 0.947, -1.868],
        [1.192, 1.013, -2.12],
        [1.405, 0.985, -2.348],
        [1.514, 0.948, -2.526],
        [1.58, 0.918, -2.656],
        [1.609, 0.912, -2.744],
      ],
    ];
    const C = surf(A);
    sheet(g, M.white, 54, 31, C, (u, v) => [-0.017 * u, -0.063 + 0.034 * u ** 4, 0], Y);
    const outer = (t) => C(1, t);
    const lower = [
      [1.476, 0.35, -0.63],
      [1.592, 0.346, -1.224],
      [1.603, 0.811, -1.381],
      [1.611, 0.921, -1.642],
      [1.613, 0.926, -1.738],
      [1.617, 0.886, -1.897],
      [1.62, 0.76, -2.079],
      [1.626, 0.535, -2.196],
      [1.637, 0.332, -2.196],
      [1.631, 0.436, -2.335],
      [1.61, 0.873, -2.741],
    ];
    // Sweep a precise circular wheel arch instead of projecting a wheel on the panel.
    const rim = (t) => {
      if (t < 0.182) return mix(lower[0], lower[1], t / 0.182);
      if (t > 0.842) return mix(lower[8], lower[10], (t - 0.842) / 0.158);
      let v = (t - 0.182) / 0.66,
        a = -0.215 + (pi + 0.43) * v;
      return [1.592 + 0.037 * v, 0.45 + 0.482 * Math.sin(a), -1.711 + 0.489 * Math.cos(a)];
    };
    const outline = (t) =>
      outer(
        at(
          [
            [0],
            [0.157],
            [0.299],
            [0.432],
            [0.621],
            [0.758],
            [0.834],
            [0.884],
            [0.94],
            [0.967],
            [1],
          ],
          t,
        )[0],
      );
    const flank = (u, v) => {
      let p = rim(u),
        q = outline(u);
      const h = mix(p, q, v);
      return add(h, [Math.sin(pi * v) * 0.023, 0.003 * Math.sin(pi * v), 0]);
    };
    sheet(g, M.white, 82, 14, flank, [-0.023, -0.012, 0], X);
    seam(g, M.shell, (t) => rim(0.182 + 0.66 * t), 0.0085, 40);
    const frontFace = surf([
      [
        [1.471, 0.36, -0.626],
        [1.551, 0.358, -0.931],
        [1.595, 0.35, -1.237],
      ],
      [
        [1.491, 0.195, -0.544],
        [1.539, 0.201, -0.862],
        [1.592, 0.219, -1.25],
      ],
      [
        [1.489, 0.118, -0.51],
        [1.529, 0.116, -0.866],
        [1.582, 0.129, -1.281],
      ],
    ]);
    sheet(g, M.blue, 18, 8, frontFace, [-0.026, 0, 0], X);
    stamp(
      g,
      D,
      'sponsor',
      frontFace,
      s > 0 ? 0.15 : 0.932,
      s > 0 ? 0.932 : 0.15,
      0.832,
      0.097,
      X,
      23,
      9,
    );
    // White fairing curls underneath the top edge and returns along the intake.
    const web = surf([
      [C(0.764, 0), C(0.878, 0), C(0.953, 0), C(1, 0)],
      [
        [1.353, 0.811, -1.023],
        [1.369, 0.745, -0.928],
        [1.41, 0.612, -0.827],
        [1.417, 0.373, -0.729],
      ],
      [
        [1.189, 0.82, -1.18],
        [1.249, 0.699, -1.088],
        [1.284, 0.538, -1.042],
        [1.297, 0.357, -0.922],
      ],
      [
        [1.004, 0.817, -1.262],
        [1.036, 0.682, -1.179],
        [1.052, 0.521, -1.153],
        [1.064, 0.334, -1.091],
      ],
    ]);
    sheet(g, M.shell, 16, 14, web, [0, -0.009, -0.014], mul(X, -1));
    const lowerFront = surf([
      [
        [1.489, 0.118, -0.51],
        [1.417, 0.19, -0.733],
        [1.283, 0.213, -0.942],
        [1.058, 0.227, -1.106],
      ],
      [
        [1.471, 0.36, -0.626],
        [1.41, 0.377, -0.734],
        [1.283, 0.35, -0.925],
        [1.056, 0.331, -1.097],
      ],
    ]);
    sheet(g, M.navy, 20, 6, lowerFront, [0, 0, -0.024], Z);
    const finLower = surf([
      [
        [1.624, 0.2, -2.224],
        [1.614, 0.39, -2.488],
        [1.606, 0.758, -2.744],
      ],
      [
        [1.63, 0.348, -2.193],
        [1.621, 0.581, -2.425],
        [1.607, 0.906, -2.738],
      ],
    ]);
    const trim = hinge(rig, g, 'Rear_tip_' + tag, [1.611, 0.61, -2.451], (b) => [
      [0.016 * b, 0, -0.029 * b],
      null,
      [1, 1 - 0.965 * b, 1 - 0.975 * b],
    ]);
    sheet(trim, M.blue, 19, 6, finLower, [-0.041, 0, 0], X);
    // Race digits and the composite-material inscription follow the curved panels.
    D(
      g,
      'one',
      null,
      1,
      1,
      X,
      Y,
      (x, y) => {
        // Invert the cheek surface in elevation so the number stays upright.
        const z = -0.964 - 0.153 * s * x,
          y0 = 0.499 + 0.223 * y;
        let lo = 0.005,
          hi = 0.185,
          t = 0.13,
          v = 0.56;
        for (let j = 0; j < 14; j++) {
          t = (lo + hi) * 0.5;
          const a = rim(t),
            b = outline(t);
          v = lim((y0 - a[1]) / (b[1] - a[1]));
          if (mix(a, b, v)[2] > z) lo = t;
          else hi = t;
        }
        return add(flank(t, v), [0.006, 0.002, 0]);
      },
      16,
      13,
    );
    D(
      g,
      'composite',
      null,
      1,
      1,
      X,
      Y,
      (x, y) => {
        let u = 0.382 + 0.379 * x * s,
          v = 0.138 + 0.107 * y + 0.042 * x * s;
        return add(C(u, v), [0, 0.003, 0]);
      },
      32,
      7,
    );
    // Blue centre deck under the two independent nacelles.
    const back = surf([
      [C(0, 1), C(0.124, 1), C(0.25, 1), C(0.375, 1), C(0.51, 1)],
      [
        [0.079, 0.776, -1.746],
        [0.369, 0.805, -1.783],
        [0.656, 0.881, -1.864],
        [0.929, 0.969, -2.032],
        [1.168, 1.003, -2.219],
      ],
      [
        [0.011, 0.749, -2.083],
        [0.328, 0.782, -2.119],
        [0.617, 0.827, -2.169],
        [0.89, 0.902, -2.233],
        [1.16, 0.949, -2.341],
      ],
    ]);
    sheet(g, M.blue, 25, 16, back, [0, -0.087, 0], Y);
    seam(g, M.navy, (t) => back(t, 0), 0.004);
    D(g, 'port', [0.25, 0.792, -1.601], 0.068, 0.068, [1, 0.087, -0.09], [0, 0.12, -1]);
    const trailing = surf([
      [
        [0.006, 0.779, -2.11],
        [0.365, 0.784, -2.141],
        [0.848, 0.94, -2.237],
        [1.22, 1.029, -2.374],
      ],
      [
        [0.003, 0.776, -2.25],
        [0.359, 0.791, -2.268],
        [0.86, 0.945, -2.393],
        [1.21, 1.052, -2.46],
      ],
      [
        [0.007, 0.806, -2.365],
        [0.343, 0.816, -2.368],
        [0.878, 0.956, -2.49],
        [1.21, 1.065, -2.587],
      ],
    ]);
    sheet(g, M.sky, 24, 9, trailing, [0, -0.044, 0], Y);
    const flap = hinge(rig, g, 'Rear_airbrake_' + tag, [0.324, 0.819, -2.314], (b) => [
      [0, 0.063 * b, 0],
      [0.275 * b, 0, 0],
      [1, 1, 0.07 + 0.93 * b],
    ]);
    sheet(flap, M.cyan, 24, 9, (u, v) => add(trailing(u, v), [0, 0.017, 0]), [0, -0.025, 0], Y);
    // These blades swing outboard to shield the rear wheel in the boost photographs.
    const panel = hinge(rig, g, 'Rear_shield_' + tag, [1.61, 0.462, -2.183], (b) => {
      let f = smooth(b, 0.115, 0.844);
      return [
        [0.061 * f - 0.078 * (1 - f), -0.063 * (1 - f), -0.133 * (1 - f)],
        [-0.57 * (1 - f), 0, 0],
        [0.023 + 0.977 * f, 0.007 + 0.993 * f, 0.008 + 0.992 * f],
      ];
    });
    const S = [
      [-1.258, 0.117],
      [-1.225, 0.35],
      [-1.264, 0.56],
      [-1.429, 0.728],
      [-1.714, 0.771],
      [-2.051, 0.719],
      [-2.191, 0.744],
      [-2.989, 0.996],
      [-2.907, 0.807],
      [-2.644, 0.628],
      [-1.73, 0.13],
    ];
    side(panel, M.blue, S, (z, y) => 1.574 - 0.044 * (z + 2.14), 0.072, 0.008);
    side(
      panel,
      M.cyan,
      [
        [-1.516, 0.116],
        [-1.616, 0.173],
        [-2.933, 0.829],
        [-2.872, 0.682],
        [-1.821, 0.116],
      ],
      (z, y) => 1.609 - 0.044 * (z + 2.14),
      0.046,
      0.006,
    );
    side(
      panel,
      M.navy,
      [
        [-1.385, 0.341],
        [-1.48, 0.667],
        [-1.681, 0.849],
        [-1.939, 0.86],
        [-2.169, 0.597],
        [-1.504, 0.198],
      ],
      1.612,
      0.024,
      0.009,
    );
    // Small upright spoiler exposed under the raised engines.
    const fin = hinge(rig, g, 'Raised_keel_' + tag, [1.165, 0.936, -1.664], (b) => [
      [0, -0.046 + 0.054 * b, 0],
      null,
      [1, 0.012 + 0.988 * b, 1],
    ]);
    side(
      fin,
      M.blue,
      [
        [-1.079, 0.887],
        [-1.45, 1.074],
        [-1.619, 1.14],
        [-2.075, 1.155],
        [-2.002, 0.951],
        [-1.652, 0.923],
      ],
      1.109,
      0.072,
      0.011,
    );
  });
  loft(
    root,
    M.blue,
    [
      [-2.228, 0.745, 0.124, 0.045],
      [-1.996, 0.758, 0.177, 0.091],
      [-1.55, 0.724, 0.165, 0.109],
      [-1.289, 0.731, 0.183, 0.101],
    ],
    30,
  );
}
// Tailplanes and booster assemblies. Local engine axis is Z, exhaust faces -Z.
const ENGINE = [1.205, 1.097, -2.259];
function engines(root, M, D, rig) {
  twin(root, 'Propulsion', (base, s, tag) => {
    let [cx, cy, cz] = ENGINE;
    // Telescopic mounts are anchored to the shoulder, behind the front lip of the nacelle.
    const support = hinge(rig, base, 'Jack_' + tag, [cx, 0.904, -1.871], (b) => [
      [0.051 * b, 0, 0.039 * b],
      null,
      [1, 0.18 + 1.94 * b, 1],
    ]);
    side(
      support,
      M.navy,
      [
        [-1.39, 0.861],
        [-1.565, 1.134],
        [-2.05, 1.181],
        [-2.14, 0.991],
        [-2.117, 0.842],
      ],
      cx - 0.107,
      0.214,
      0.018,
    );
    side(
      support,
      M.cyan,
      [
        [-1.678, 0.885],
        [-1.717, 1.136],
        [-1.947, 1.137],
        [-1.946, 0.89],
      ],
      cx + 0.105,
      0.016,
      0.005,
    );
    for (let z of [-1.682, -2.01]) {
      rod(support, M.iron, [cx - 0.081, 0.88, z], [cx - 0.099, 1.169, z - 0.016], 0.041);
      rod(support, M.chrome, [cx - 0.081, 1.027, z], [cx - 0.094, 1.207, z - 0.018], 0.028);
    }
    const boxG = group(base, 'Turbine_origin_' + tag, ENGINE);
    const pack = hinge(rig, boxG, 'Lift_' + tag, [0, 0, 0], (b) => {
      let l = smooth(b, 0.06, 0.667);
      return [
        [l * 0.06, 0.498 * l, 0.111 * l],
        [0.036 * l, 0.025 * l, 0],
      ];
    });
    // The two upper blades have a blue titanium trailing band with white SUNSET lettering.
    const blade = hinge(rig, pack, 'Folding_tailplane_' + tag, [0, 0.271, 0.231], (b) => {
      const f = smooth(b, 0, 0.446);
      return [
        [0, -0.227 * f, -0.025 * f],
        [0.112 * f, 0, -1.21 * f],
        [1 - 0.993 * f, 1 - 0.995 * f, 1 - 0.993 * f],
      ];
    });
    const tops = (a, z) => 0.477 + 0.183 * a - 0.11 * (z + 0.031);
    const contour = [
      [-0.693, -0.018],
      [-0.634, 0.271],
      [-0.574, 0.303],
      [-0.129, 0.474],
      [-0.034, 0.463],
      [0.642, 0.217],
      [0.718, 0.168],
      [0.697, -0.199],
      [0.671, -0.22],
      [-0.672, -0.066],
    ];
    slab(blade, M.blue, contour, (a, z) => tops(a, z) - 0.044, 0.031, 0.013);
    slab(
      blade,
      M.sky,
      [
        [-0.685, -0.014],
        [-0.671, -0.069],
        [0.677, -0.218],
        [0.706, -0.203],
        [0.717, -0.076],
        [-0.667, 0.084],
      ],
      (a, z) => tops(a, z) - 0.014,
      0.013,
      0.004,
    );
    const lettering = (u, v, mid, z0) => {
      const a = mid + s * u - 0.111 * v,
        z = z0 - 0.112 * s * u - v;
      return [a, tops(a, z) + 0.0055, z];
    };
    D(blade, 'sunset', null, 0.839, 0.108, X, Y, (u, v) => lettering(u, v, 0.014, -0.067), 10, 4);
    D(blade, 'sign', null, 0.518, 0.044, X, Y, (u, v) => lettering(u, v, 0.402, 0.005), 10, 3);
    for (let k of [-1, 1]) {
      side(
        blade,
        M.navy,
        [
          [0.084, 0.238],
          [0.122, 0.399],
          [0.321, 0.389],
          [0.386, 0.222],
        ],
        k * 0.115 - 0.012,
        0.024,
        0.008,
      );
      rod(blade, M.iron, [k * 0.116, 0.203, 0.13], [k * 0.137, 0.39, 0.193], 0.019, 12);
    }
    // Forward fairing moves forward to reveal a machined intake shaft.
    const hood = hinge(rig, pack, 'Thrust_hood_' + tag, [0, 0, 0.154], (b) => {
      const f = smooth(b, 0.27, 0.876);
      return [
        [0, 0.008 * f, 0.264 * f],
        [-0.104 * f, 0, 0],
        [1, 1, 1 + 0.106 * f],
      ];
    });
    const shaft = [
      [0.022, 0.273],
      [0.055, 0.297],
      [0.18, 0.307],
      [0.368, 0.303],
      [0.493, 0.279],
      [0.566, 0.255],
    ];
    spun(hood, M.navy, [0, 0, 0], shaft, Z, 60);
    spun(
      hood,
      M.blue,
      [0, 0, 0],
      [
        [0.047, 0.302],
        [0.091, 0.306],
        [0.191, 0.306],
        [0.381, 0.302],
        [0.505, 0.273],
        [0.548, 0.253],
      ],
      Z,
      60,
    );
    hoop(hood, M.iron, [0, 0, 0.546], 0.247, 0.01);
    const cow = hinge(rig, hood, 'Nacelle_cone_' + tag, [0, 0, 0.552], (b) => {
      let k = smooth(b, 0.258, 0.818);
      return [[0, 0.056 * k, 0], null, [1, 1 - 0.319 * k, 1 - 0.565 * k]];
    });
    const ogive = [
      [0.55, -0.002, 0.252, 0.242],
      [0.572, -0.006, 0.248, 0.236],
      [0.681, -0.037, 0.227, 0.202],
      [0.821, -0.087, 0.18, 0.153],
      [0.94, -0.146, 0.096, 0.082],
      [1.022, -0.188, 0.011, 0.013],
    ];
    loft(cow, M.mid, ogive, 40);
    pipe(
      cow,
      M.gap,
      [
        [0, 0.208, 0.626],
        [0, 0.159, 0.69],
        [0, 0.091, 0.772],
        [0, 0.002, 0.862],
        [0, -0.073, 0.952],
      ],
      0.021,
      true,
      10,
    );
    pipe(
      cow,
      M.chrome,
      [
        [0, 0.214, 0.63],
        [0, 0.164, 0.699],
        [0, 0.099, 0.774],
        [0, 0.012, 0.869],
        [0, -0.064, 0.951],
      ],
      0.011,
      true,
      10,
    );
    // Lower mouth and red inner surface are concealed by the wing when parked.
    loft(
      cow,
      M.gap,
      [
        [0.533, -0.113, 0.209, 0.102],
        [0.731, -0.151, 0.183, 0.099],
        [0.914, -0.183, 0.136, 0.058],
        [0.963, -0.177, 0.081, 0.027],
      ],
      28,
    );
    const newLip = hinge(rig, hood, 'Front_inlet_' + tag, [0, -0.104, 0.74], (b) => {
      const t = smooth(b, 0.264, 0.798);
      return [
        [0, 0.026 * t, 0.025 * t],
        [0, 0, 0],
        [1, 0.04 + 0.96 * t, 0.08 + 0.92 * t],
      ];
    });
    const mouth = (u, v) => {
      const a = u * pi;
      return [
        0.25 * Math.cos(a) * (0.58 + 0.42 * v),
        -0.154 + 0.244 * Math.sin(a) * (0.98 + 0.02 * v),
        1.004 - 0.48 * (1 - v) - 0.063 * Math.sin(a),
      ];
    };
    const chin = (u, v) => {
      let a = Math.PI * u;
      return [
        0.25 * Math.cos(a) * (0.58 + 0.42 * v),
        -0.154 - 0.057 * Math.sin(a) * (0.7 + 0.3 * v),
        0.99 - 0.466 * (1 - v) - 0.063 * Math.sin(a),
      ];
    };
    sheet(newLip, M.navy, 28, 12, chin, [0, 0.021, 0], mul(Y, -1));
    sheet(newLip, M.blue, 28, 16, mouth, (u, v) => [
      -0.023 * Math.cos(u * pi),
      -0.026 * Math.sin(u * pi),
      0,
    ]);
    grid(newLip, M.void, 30, 7, (u, v) => {
      let [x, y, z] = mouth(u, 0.949);
      return [x * 0.92, -0.151 + (y + 0.146) * v, z - 0.016];
    });
    seam(newLip, M.crimson, (t) => add(mouth(t, 0.966), [0, -0.023, -0.017]), 0.009);
    // Ribbed gold compressor core, linear actuators and rear cylinder.
    cyl(pack, M.iron, [0, 0, 0.099], 0.221, 0.536, Z, 48);
    for (let j = 0; j < 9; j++) {
      const z = 0.025 + j * 0.039;
      cyl(pack, j % 2 ? M.gold : M.alloy, [0, 0, z], 0.236, 0.027, Z, 48, 0.231);
      hoop(pack, M.darkgold, [0, 0, z - 0.014], 0.231, 0.005);
    }
    for (let j = 0; j < 6; j++) {
      const a = (j * pi) / 3;
      const arm = group(pack, 'Thrust_pin');
      arm.rotation.z = a;
      cyl(arm, M.chrome, [0.252, 0, 0.189], 0.013, 0.364, Z, 12);
      cyl(arm, M.iron, [0.252, 0, 0.025], 0.027, 0.081, Z, 12);
      cyl(arm, M.iron, [0.252, 0, 0.343], 0.022, 0.042, Z, 12);
    }
    spun(
      pack,
      M.crimson,
      [0, 0, 0],
      [
        [-0.26, 0.254],
        [-0.068, 0.321],
        [-0.017, 0.324],
        [0.024, 0.311],
        [0.053, 0.286],
        [0.053, 0.24],
      ],
      Z,
      60,
    );
    hoop(pack, M.red, [0, 0, 0.017], 0.301, 0.021, Z, 56);
    cyl(pack, M.darkgold, [0, 0, -0.297], 0.223, 0.502, Z, 48);
    for (let j = 0; j < 10; j++) {
      const z = -0.064 - j * 0.049;
      cyl(pack, M.gold, [0, 0, z], 0.235, 0.032, Z, 48, 0.228);
      for (let k = 0; k < 9; k++) {
        const a = ((k + j * 0.05) * tau) / 9;
        box(pack, M.fire, [0.232 * Math.cos(a), 0.232 * Math.sin(a), z], [0.011, 0.01, 0.045], 0, [
          0.08,
          0,
          a,
        ]);
      }
    }
    // Alternating inner and outer lobes, each pivoting at its own barrel hinge.
    for (let j = 0; j < 8; j++) {
      const p = group(pack, 'Petal_base_' + j);
      p.rotation.z = ((j + 0.5) * pi) / 4;
      const large = j % 2 === 0;
      const leaf = hinge(rig, p, 'Petal_' + tag + '_' + j, [0.298, 0, -0.056], (b) => {
        const k = smooth(b, 0.305 + 0.02 * (j % 2), 0.941);
        return [
          [k * (large ? 0.008 : 0.004), 0, -0.017 * k],
          [0, -k * (large ? 0.717 : 0.147), 0],
          [1, 1, 1 + k * (large ? 0.201 : -0.127)],
        ];
      });
      const skin = (u, v, off = 0) => {
        const width = 0.388 * (1 - 0.072 * v ** 6);
        let a = (u - 0.5) * width * 2,
          rad = 0.318 + 0.022 * Math.sin(v * pi * 0.965) - 0.039 * v ** 4 + off;
        return [
          rad * Math.cos(a),
          rad * Math.sin(a),
          -0.017 - v * (0.389 - 0.016 * (2 * u - 1) ** 4),
        ];
      };
      sheet(
        leaf,
        M.red,
        12,
        15,
        skin,
        (u, v) => add(skin(u, v, -0.021), mul(skin(u, v), -1)),
        X,
        M.crimson,
      );
      grid(leaf, M.iron, 9, 10, (u, v) => skin(0.067 + u * 0.866, 0.03 + v * 0.93, -0.023), true);
      cyl(leaf, M.iron, [0.285, 0, -0.047], 0.031, 0.121, Y, 16);
      for (let k of [-1, 1]) cyl(leaf, M.gold, [0.285, k * 0.066, -0.047], 0.016, 0.01, Y, 10);
      box(leaf, M.black, [0.293, 0, -0.213], [0.02, 0.034, 0.206], 0.004);
      rod(leaf, M.steel, [0.289, 0, -0.169], [0.261, 0, -0.317], 0.013);
      if (large) {
        seam(leaf, M.crimson, (t) => skin(0.375 + 0.25 * t, 0.753, 0.002), 0.002, 6);
        seam(leaf, M.crimson, (t) => skin(0.375 + 0.25 * t, 0.893, 0.002), 0.002, 6);
        for (let k of [0.375, 0.625])
          seam(leaf, M.crimson, (t) => skin(k, 0.753 + 0.14 * t, 0.002), 0.002, 5);
      }
      if (j === 1) stamp(leaf, D, 'chevron', skin, 0.366, 0.634, 0.537, 0.335, Y, 10, 4);
      const link = hinge(rig, p, 'Rod_' + tag + '_' + j, [0.239, 0, -0.244], (b) => [
        [0, 0, 0],
        [0, -(large ? 0.83 : 0.146) * smooth(b, 0.305, 0.941), 0],
      ]);
      rod(link, M.chrome, [0.239, 0, -0.244], [0.246, 0, -0.389], 0.012, 10);
    }
    const nozzle = hinge(rig, pack, 'Exhaust_' + tag, [0, 0, -0.384], (b) => {
      const f = smooth(b, 0.427, 0.995);
      return [[0, 0, -0.231 * f], null, [1, 1, 0.624 + 0.796 * f]];
    });
    rig.nozzles.push(nozzle.parent);
    const prof = [
      [-0.797, 0.195],
      [-0.782, 0.203],
      [-0.733, 0.205],
      [-0.676, 0.209],
      [-0.582, 0.222],
      [-0.443, 0.256],
      [-0.37, 0.266],
      [-0.322, 0.241],
    ];
    spun(nozzle, M.chrome, [0, 0, 0], prof, Z, 72);
    spun(
      nozzle,
      M.burn,
      [0, 0, 0],
      [
        [-0.801, 0.193],
        [-0.798, 0.2],
        [-0.784, 0.206],
        [-0.754, 0.2065],
      ],
      Z,
      72,
    );
    spun(
      nozzle,
      M.fire,
      [0, 0, 0],
      [
        [-0.342, 0.081],
        [-0.51, 0.157],
        [-0.651, 0.163],
        [-0.723, 0.176],
        [-0.797, 0.188],
      ],
      Z,
      64,
    );
    hoop(nozzle, M.steel, [0, 0, -0.799], 0.19, 0.005, Z, 64);
    for (let j = 0; j < 16; j++) {
      const arm = group(nozzle, 'Stator');
      arm.rotation.z = (tau * j) / 16;
      rod(arm, M.darkgold, [0.144, 0, -0.542], [0.171, 0, -0.753], 0.003, 6);
      box(arm, M.iron, [0.107, 0, -0.56], [0.116, 0.021, 0.083], 0.004, [0.386, 0, 0.172]);
    }
    cyl(nozzle, M.jet, [0, 0, -0.549], 0.153, 0.013, Z, 56);
    hoop(nozzle, M.jet, [0, 0, -0.663], 0.155, 0.009, Z, 64);
    hoop(nozzle, M.fire, [0, 0, -0.685], 0.16, 0.006, Z);
    cyl(nozzle, M.iron, [0, 0, -0.597], 0.048, 0.089, Z, 40, 0.067);
    hoop(nozzle, M.gold, [0, 0, -0.639], 0.045, 0.003);
    ball(nozzle, M.gap, [0, 0, -0.639], 0.045, 0.045, 0.025, 20);
  });
}
export function createAKF({ merge = true } = {}) {
  const M = palette(),
    D = livery(),
    model = group(null, 'Nu_Asurada_AKF_0');
  for (const [m, q] of [
    [M.glass, 0.782],
    [M.lens, 0.387],
  ]) {
    m.transparent = true;
    m.opacity = q;
    m.depthWrite = false;
    m.forceSinglePass = true;
  }
  M.glass.side = T.FrontSide;
  const rig = { wheels: [], steering: [], motion: [], lamps: [], nozzles: [] };
  frame(model, M);
  rolling(model, M, D, rig);
  ducts(model, M, D, rig);
  cockpit(model, M, D, rig);
  frontAssembly(model, M, D, rig);
  rearBody(model, M, D, rig);
  engines(model, M, D, rig);
  if (merge)
    compact(
      model,
      new Set([
        ...rig.wheels.map((w) => w.group),
        ...rig.steering.map((w) => w.group),
        ...rig.motion.map((o) => o.h),
      ]),
    );
  function animate({
    distance = 0,
    steer = 0,
    extension = 0,
    spiral = 0,
    aero = 0,
    headlights = false,
  } = {}) {
    const z = smooth(lim(spiral)),
      b = Math.max(lim(extension), z),
      f = Math.max(lim(aero), smooth(b, 0.03, 0.774));
    for (const o of rig.wheels) o.group.rotation.x = distance / o.radius - 0.295;
    for (const o of rig.steering)
      o.group.rotation.y = o.sign * o.ratio * T.MathUtils.clamp(steer, -0.29, 0.29);
    for (const { h, fn, origin } of rig.motion) {
      const [dp, rot, scale] = fn(b, f);
      h.position.set(...add(origin, dp));
      if (rot) h.rotation.set(...rot);
      if (scale) h.scale.set(...scale);
    }
    // In-game second stage. Apply after the base actuator, never cumulatively.
    for (const bell of rig.nozzles) {
      bell.position.z -= 0.16 * z;
      bell.scale.x = bell.scale.y = 1 + 0.18 * z;
      bell.scale.z += 0.12 * z;
    }
    M.jet.emissiveIntensity = 2.9 * smooth(b, 0.8, 1) + 4 * z;
    M.led.emissiveIntensity = headlights ? 4 : 0.246;
    M.amber.emissiveIntensity = headlights ? 1.38 : 0.065;
    M.lens.emissive.setHex(0xffb10a);
    M.lens.emissiveIntensity = headlights ? 1.09 : 0.066;
  }
  animate();
  return { model, rig, materials: M, animate };
}
