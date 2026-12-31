import { prepareGeometry } from './refine.js';
// Ogre AN-21  •  5     Parametric vehicle assembly
// +Z is the nose, +Y up. Local units are proportional, with rear wheel radius 0.44.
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
    white: paint('White pearl enamel', 0xfffefa, 0.23, 0.238),
    shell: paint('Warm ceramic', 0xfaf9f5, 0.25, 0.268),
    blue: paint('Amethyst metallic', 0x301d53, 0.55, 0.231),
    mid: paint('Violet silk', 0x49306a, 0.64, 0.239),
    navy: paint('Blackberry lacquer', 0x211436, 0.5, 0.215),
    sky: paint('Lavender pearl', 0x694e82, 0.66, 0.336),
    cyan: paint('Carmine foil', 0x951244, 0.51, 0.238),
    red: paint('Ruby booster petals', 0xda155c, 0.51, 0.224),
    crimson: paint('Burgundy shroud', 0x6d1034, 0.57, 0.27),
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
    alloy: material('Copper magnesium', 0xefaa6b, 0.77, 0.29),
    gold: material('Heat shield', 0xf7b13e, 0.716, 0.247),
    darkgold: material('Burnished bronze', 0x744029, 0.73, 0.348),
    fire: material('Nozzle lining', 0x653528, 0.77, 0.346),
    burn: material('Blued exhaust lip', 0x462554, 0.87, 0.217),
    led: material('Lamp filament', 0xffd654, 0.58, 0.204, {
      emissive: 0xffab05,
      emissiveIntensity: 0.24,
    }),
    amber: material('Gold headlamp', 0xea8a0a, 0.78, 0.214, {
      emissive: 0xe88600,
      emissiveIntensity: 0.108,
    }),
    lens: paint('Amber lens', 0xffb414, 0.31, 0.135),
    glass: paint('Turquoise canopy', 0x004572, 0.57, 0.12),
    seal: paint('Canopy border', 0x073956, 0.61, 0.18),
    dash: material('Dash illumination', 0x04baff, 0.2, 0.3, {
      emissive: 0x0076d9,
      emissiveIntensity: 0.41,
    }),
    rose: paint('Pearlescent magenta', 0xe51966, 0.37, 0.216),
    blush: paint('Cerise highlight', 0xff76a3, 0.29, 0.206),
    pear: paint('Diamond green sensor', 0x00513f, 0.49, 0.13),
    laser: material('Green aperture', 0xb3ff98, 0.45, 0.127, {
      emissive: 0x2aff83,
      emissiveIntensity: 0.41,
    }),
    lamp: material('Booster vane', 0xff4b69, 0.4, 0.244, {
      emissive: 0xf30a40,
      emissiveIntensity: 0.16,
    }),
    stop: material('Signal red', 0xbe0016, 0.29, 0.2, {
      emissive: 0xff0025,
      emissiveIntensity: 0.26,
    }),
    jet: material('Turbine throat', 0x261620, 0.69, 0.27, {
      emissive: 0xff285b,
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
  const ink = material('Aoi • printed markings', 0xffffff, 0.06, 0.44, {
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

  // The lime 5 has a dark keyline and a gently squared bowl.
  mark('five', () => {
    ctx.lineWidth = 4.2;
    ctx.fillStyle = '#a4d964';
    ctx.strokeStyle = '#1a162b';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(96, 4);
    ctx.lineTo(8, 4);
    ctx.lineTo(8, 54);
    ctx.lineTo(66, 54);
    ctx.bezierCurveTo(78, 54, 78, 57, 78, 66);
    ctx.bezierCurveTo(78, 80, 74, 81, 63, 81);
    ctx.lineTo(6, 81);
    ctx.lineTo(6, 97);
    ctx.lineTo(69, 97);
    ctx.bezierCurveTo(95, 97, 97, 89, 97, 65);
    ctx.bezierCurveTo(97, 42, 93, 38, 70, 38);
    ctx.lineTo(28, 38);
    ctx.lineTo(28, 20);
    ctx.lineTo(96, 20);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
  });
  for (let k of [0, 1])
    mark(k ? 'aoi' : 'zip', () => {
      let t = k ? paper : dark;
      txt('AOI', k ? '#e7e792' : '#c1b733', 0, 13, 18, 74, true);
      polygon(
        [
          [18, 9],
          [40, 9],
          [26, 76],
          [39, 76],
          [37, 93],
          [17, 93],
          [31, 26],
          [18, 26],
        ],
        t,
      );
      txt('IP', t, 38, 9, 11.6, 84, true);
      txt('FORMULA', t, 49, 23, 50.6, 62, true);
    });
  mark('ainos', () => wide('AINOS', paper, false, -3));
  mark('ard', () => wide('ARD', paper, false, 0));
  mark('motor', () => {
    txt('AOI PH', paper, 1, 5, 35, 89, false);
    txt('AOI CYBER SYSTEM', paper, 38, 36, 61, 53, false);
  });
  mark('small', () => {
    txt('AOI SYSTEM', dark, 1, 24, 39, 54, false);
    txt('CYBER FORMULA', dark, 43, 24, 55, 54, false);
  });
  mark('tamp', () => {
    txt('S.P.D.', paper, 1, 5, 27, 48, false);
    txt('GRAPHIC', paper, 2, 66, 29, 30, false);
    txt('AOI ZIP', paper, 34, 1, 61, 42, true);
    txt('FORMULA', paper, 34, 54, 61, 42, true);
    ctx.strokeStyle = paper;
    ctx.lineWidth = 1.3;
    ctx.strokeRect(1, 1, 30, 56);
  });
  mark('sign', () => {
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, 100, 100);
    txt('AOI  ZIP  FORMULA', paper, 5, 12, 90, 76, false);
  });
  mark('kaga', () => {
    ctx.fillStyle = dark;
    ctx.fillRect(1, 5, 18, 90);
    ctx.fillStyle = paper;
    ctx.fillRect(2, 10, 16, 80);
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.ellipse(10, 50, 4.6, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    txt('BLEED  KAGA', dark, 22, 9, 77, 81, false);
  });
  mark('cts', () => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        if ((i + j) % 2 === 0) {
          ctx.fillStyle = paper;
          ctx.fillRect(4 * i, 7 + j * 22, 4, 22);
        }
    txt('C.T.S.', paper, 18, 9, 40, 59, true);
    txt('S', paper, 76, 3, 21, 86, true);
    txt('CYBER TECHNOLOGY SYSTEM', paper, 8, 78, 68, 17, false);
  });
  mark('access', () => {
    ctx.fillStyle = red;
    polygon(
      [
        [1, 43],
        [20, 24],
        [20, 62],
      ],
      red,
    );
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(60, 47, 19, 0, tau);
    ctx.fill();
    for (const r of [35, 29, 22]) {
      ctx.strokeStyle = r === 35 ? red : dark;
      ctx.setLineDash(r === 35 ? [5, 4] : []);
      ctx.lineWidth = r === 35 ? 3.5 : 1.6;
      ctx.beginPath();
      ctx.arc(60, 47, r, 0, tau);
      ctx.stroke();
    }
    polygon(
      [
        [43, 39],
        [49, 34],
        [78, 56],
        [72, 60],
      ],
      paper,
    );
    txt('PUSH', dark, 38, 87, 45, 11, false);
  });
  mark('number', () => {
    txt('AN-21', paper, 3, 8, 95, 64, true);
    txt('AOI ZIP FORMULA', paper, 9, 78, 82, 19, false);
  });
  mark('engine', () => {
    txt('OGRE', paper, 1, 3, 94, 71, true);
    txt('NEURO  SYSTEM', paper, 6, 79, 90, 19, false);
  });
  mark('traction', () => {
    ctx.translate(50, 50);
    const col = '#c3ed74';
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
    ring('MAXIMA', 37, 8.8, 0.186, pi);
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
  [1.135, 0.25, 1.478, 0.336],
  [1.135, 0.25, 0.916, 0.336],
  [1.307, 0.44, -1.791, 0.524],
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
      for (let j = 0; j < 4; j++) {
        const arm = group(tire, 'Forged_spoke');
        arm.rotation.x = (tau * j) / 4;
        const poly = [
          [-0.112, 0.082],
          [-0.111, 0.177],
          [-0.076, 0.29],
          [-0.109, 0.416],
          [-0.229, 0.535],
          [0.206, 0.534],
          [0.124, 0.425],
          [0.081, 0.321],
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
          const a = j2 * 0.381;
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
    for (const z of [1.478, 0.916]) box(g, M.iron, [0.223, 0.308, z], [0.064, 0.211, 0.158], 0.012);
    rod(g, M.black, [0.223, 0.201, 0.756], [0.223, 0.201, 1.78], 0.021);
  });
}
// Continuous pink coachline and narrow pearl highlight. Width and direction follow a patch.
function stripe(g, M, F, lift = Y, n = 10, m = 36) {
  const S = (u, v) => add(F(u, v), mul(lift, 0.0033));
  const normal = V3(S(0.51, 0.5))
    .sub(V3(S(0.49, 0.5)))
    .cross(V3(S(0.5, 0.51)).sub(V3(S(0.5, 0.49))));
  const flip = normal.dot(V3(lift)) < 0;
  grid(g, M.rose, n, m, S, flip);
  grid(g, M.blush, 2, m, (u, v) => add(S(0.236 + u * 0.125, v), mul(lift, 0.0011)), flip);
}
function skin(g, m, n, rows) {
  const a = Array.from({ length: (rows.length - 1) * 4 + 1 }, (_, i) =>
    at(rows, i / ((rows.length - 1) * 4)),
  );
  return loft(g, m, a, n);
}
function chassis(root, M, D, rig) {
  const body = group(root, 'Composite_monocoque');
  skin(body, M.black, 36, [
    [-2.552, 0.381, 0.244, 0.252, 0, 0.71],
    [-2.287, 0.368, 0.396, 0.285, 0, 0.61],
    [-1.963, 0.361, 0.433, 0.298, 0, 0.58],
    [-1.374, 0.402, 0.471, 0.309, 0, 0.58],
    [-0.68, 0.381, 0.437, 0.302, 0, 0.69],
    [-0.181, 0.428, 0.404, 0.273, 0, 0.64],
    [0.624, 0.411, 0.321, 0.198, 0, 0.61],
    [1.121, 0.372, 0.239, 0.154, 0, 0.71],
    [1.686, 0.367, 0.16, 0.106, 0, 0.64],
    [2.178, 0.354, 0.093, 0.081, 0, 0.62],
    [2.482, 0.329, 0.009, 0.03, 0, 0.8],
  ]);
  const floor = [
    [0, 1.785],
    [0.214, 1.479],
    [0.229, 0.488],
    [0.359, 0.196],
    [0.67, 0.152],
    [0.817, -0.097],
    [0.866, -0.988],
    [0.95, -1.527],
    [0.927, -2.132],
    [0.471, -2.137],
    [0.362, -2.473],
    [0, -2.673],
  ];
  slab(body, M.black, both(floor), (x, z) => 0.088 + 0.049 * Math.abs(z + 0.82), 0.039, 0.011);
  skin(body, M.navy, 36, [
    [-1.318, 0.495, 0.411, 0.133, 0, 0.52],
    [-0.64, 0.518, 0.502, 0.186, 0, 0.57],
    [-0.188, 0.507, 0.467, 0.171, 0, 0.65],
    [0.565, 0.484, 0.399, 0.136, 0, 0.57],
    [1.146, 0.43, 0.338, 0.13, 0, 0.61],
    [1.756, 0.399, 0.265, 0.099, 0, 0.59],
    [2.288, 0.379, 0.159, 0.062, 0, 0.58],
    [2.564, 0.376, 0.006, 0.015, 0, 0.75],
  ]);
  const blade = surf([
    [
      [0, 0.156, 1.66],
      [0.151, 0.143, 1.688],
      [0.314, 0.124, 1.831],
      [0.695, 0.135, 1.779],
      [1.172, 0.126, 1.741],
    ],
    [
      [0, 0.158, 2.303],
      [0.176, 0.141, 2.127],
      [0.391, 0.111, 2.139],
      [0.723, 0.117, 2.079],
      [1.132, 0.125, 2.074],
    ],
    [
      [0, 0.139, 2.708],
      [0.183, 0.107, 2.432],
      [0.478, 0.094, 2.387],
      [0.77, 0.099, 2.356],
      [1.125, 0.115, 2.375],
    ],
    [
      [0, 0.105, 3.039],
      [0.16, 0.083, 2.87],
      [0.529, 0.091, 2.752],
      [0.853, 0.106, 2.709],
      [1.187, 0.096, 2.79],
    ],
  ]);
  twin(body, 'Keel', (g, s, tag) => {
    sheet(g, M.blue, 40, 27, blade, [0, -0.044, 0]);
    seam(g, M.navy, (t) => blade(t, 1), 0.008, 27);
    D(
      g,
      'ainos',
      null,
      0.373,
      0.105,
      X,
      Y,
      (u, v) => {
        const x = 0.692 + u * s,
          z = 2.609 - v - 0.14 * u * s;
        return [x, 0.102 + (x - 0.693) * 0.03 - v * 0.009, z];
      },
      15,
      5,
    );
    const strut = surf([
      [
        [0.022, 0.395, 1.85],
        [0.094, 0.401, 1.883],
        [0.152, 0.371, 1.844],
      ],
      [
        [0, 0.371, 2.565],
        [0.071, 0.328, 2.432],
        [0.129, 0.352, 2.137],
      ],
      [
        [0, 0.254, 2.596],
        [0.074, 0.242, 2.543],
        [0.099, 0.219, 2.41],
      ],
      [
        [0, 0.169, 2.664],
        [0.049, 0.188, 2.615],
        [0.065, 0.187, 2.512],
      ],
    ]);
    sheet(g, M.white, 9, 16, strut, [-0.017, -0.002, 0], X);
    slab(
      g,
      M.navy,
      [
        [0.009, 2.809],
        [0.106, 2.566],
        [0.186, 2.467],
        [0.336, 2.393],
        [0.449, 2.248],
        [0.352, 2.178],
        [0.015, 2.213],
      ],
      (x, z) => 0.1 + 0.079 * (2.668 - z),
      0.023,
      0.006,
    );
    // A low suspended side nacelle with a sloped white intake lip.
    const x = 0.606,
      y = 0.323;
    const prof = [
      [-1.357, 0.419, 0.087, 0.083, x, 0.82],
      [-1.209, 0.396, 0.193, 0.156, x, 0.83],
      [-0.935, 0.384, 0.236, 0.201, x, 0.774],
      [-0.59, 0.342, 0.245, 0.215, x, 0.794],
      [-0.24, 0.32, 0.234, 0.216, x, 0.768],
      [0.169, y, 0.217, 0.206, x, 0.73],
      [0.33, y, 0.194, 0.184, x, 0.73],
    ];
    skin(g, M.blue, 32, prof);
    const duct = (a, w, h, z) => [
      x + w * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.76,
      y + h * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.76,
      z - 0.065 * Math.sin(a),
    ];
    const lip = [
      [0.223, 0.221, 0.203],
      [0.243, 0.224, 0.203],
      [0.388, 0.209, 0.19],
      [0.413, 0.196, 0.18],
      [0.42, 0.178, 0.163],
      [0.411, 0.168, 0.154],
      [0.362, 0.159, 0.145],
    ];
    grid(g, M.white, 40, 6, (u, v, i, j) => duct(u * tau, lip[j][1], lip[j][2], lip[j][0]));
    grid(g, M.void, 36, 2, (u, v) => duct(u * tau, 0.166 * v, 0.157 * v, 0.39));
    for (let i = -6; i <= 6; i++) {
      const h = i * 0.0192;
      box(
        g,
        M.iron,
        [x, y + h, 0.396 - 0.38 * h],
        [0.293 - (0.049 * h * h) / 0.019, 0.007, 0.011],
        0,
      );
    }
    for (let i = 0; i < 4; i++)
      seam(
        g,
        i === 3 ? M.iron : M.navy,
        (t) => duct(t * tau, 0.219, 0.206, 0.205 - i * 0.024),
        0.0037,
        32,
      );
    D(
      g,
      'ainos',
      null,
      0.344,
      0.071,
      X,
      Y,
      (u, v) => [
        x + 0.249 * Math.cos(0.298 + v / 0.24),
        y + 0.229 * Math.sin(0.299 + v / 0.24),
        -0.141 - u * s,
      ],
      18,
      6,
    );
    D(
      g,
      'cts',
      null,
      0.387,
      0.084,
      X,
      Y,
      (u, v) => [
        x + 0.245 * Math.cos(-0.148 + v / 0.247),
        y + 0.222 * Math.sin(-0.148 + v / 0.247),
        -0.113 - u * s,
      ],
      15,
      5,
    );
    slab(
      g,
      M.blue,
      [
        [0.319, 0.359],
        [0.474, 0.311],
        [0.631, 0.168],
        [0.685, -0.522],
        [0.413, -1.363],
        [0.253, -0.887],
      ],
      0.17,
      0.056,
      0.008,
    );
    // Diffuser fins and triangulated rear suspension.
    for (const x of [0.115, 0.315, 0.497, 0.689]) {
      side(
        g,
        M.black,
        [
          [-1.97, 0.089],
          [-2.732 + 0.231 * x, 0.089],
          [-2.574 + 0.245 * x, 0.272],
          [-2.04, 0.27],
        ],
        x,
        0.016,
        0.004,
      );
    }
    rod(g, M.iron, [0.33, 0.46, -2.397], [1.025, 0.43, -1.937], 0.026);
    rod(g, M.black, [0.298, 0.52, -1.747], [0.982, 0.434, -2.064], 0.037);
    for (let i = 0; i < 6; i++)
      cyl(g, M.steel, [0.754 + 0.028 * i, 0.536, -1.998], 0.031, 0.012, X, 14);
  });
  skin(body, M.blue, 28, [
    [1.766, 0.202, 0.173, 0.113, 0, 0.522],
    [2.003, 0.198, 0.169, 0.095, 0, 0.58],
    [2.37, 0.18, 0.154, 0.081, 0, 0.67],
    [2.669, 0.141, 0.092, 0.055, 0, 0.78],
    [3.041, 0.118, 0.006, 0.008, 0, 0.8],
  ]);
  side(
    body,
    M.navy,
    [
      [-2.824, 0.073],
      [-2.586, 0.721],
      [-1.822, 0.493],
      [-1.877, 0.071],
    ],
    -0.032,
    0.064,
    0.011,
  );
}
function fairings(root, M, D, rig) {
  twin(root, 'Forward_cover', (o, s, tag) => {
    // Low circuit-mode fairings end just over the leading axle.
    const g = hinge(rig, o, 'Fore_aero_' + tag, [1.12, 0.384, 1.64], (b, stage, h) => [
      [0.014 * h, -0.112 * h, 0.171 * h],
      [0.093 * h, 0, -0.217 * h],
      [1 - 0.61 * h, 1 - 0.809 * h, 1 - 0.669 * h],
    ]);
    const ribs = [
      [1.498, 1.169, 0.563, 1.209, 0.559, 1.233, 0.53, 0.519],
      [1.565, 1.106, 0.603, 1.227, 0.6, 1.279, 0.523, 0.501],
      [1.643, 1.057, 0.602, 1.24, 0.591, 1.304, 0.506, 0.431],
      [1.748, 1.013, 0.57, 1.235, 0.586, 1.324, 0.384, 0.273],
      [1.887, 0.977, 0.531, 1.229, 0.567, 1.349, 0.317, 0.208],
      [2.065, 0.979, 0.481, 1.217, 0.529, 1.327, 0.248, 0.156],
      [2.274, 1.004, 0.42, 1.216, 0.453, 1.31, 0.206, 0.144],
      [2.465, 1.049, 0.344, 1.196, 0.373, 1.274, 0.189, 0.137],
      [2.68, 1.123, 0.25, 1.183, 0.26, 1.24, 0.171, 0.155],
    ];
    const patch = (u, v) => {
      const [z, x0, y0, x1, y1, x2, y2, y3] = at(ribs, v);
      return at(
        [
          [x0, y0 - 0.046, z],
          [x0 + 0.029, y0, z],
          [(x0 + x1) * 0.5, y0 + 0.009, z],
          [x1, y1 + 0.014, z],
          [x1 + 0.72 * (x2 - x1), 0.6 * y1 + 0.4 * y2 + 0.022, z],
          [x2, y2, z],
          [x2 - 0.009, y3, z],
        ],
        u,
      );
    };
    sheet(g, M.white, 27, 55, patch, [-0.009, -0.02, 0], Y, M.shell);
    seam(g, M.navy, (t) => patch(1, t), 0.005, 34);
    const diamond = (u, v) => {
      const width = v < 0.292 ? 0.045 + 1.939 * v : 0.611 - (v - 0.292) * 2.073;
      return patch(0.374 + 0.066 * v + (u - 0.5) * (v < 0.532 ? width : 0.114), v);
    };
    stripe(g, M, diamond, [0.165, 1, 0], 10, 65);
    grid(
      g,
      M.white,
      12,
      22,
      (u, v) => {
        let q = 1 - Math.abs(2 * v - 1);
        return add(
          patch(0.384 + 0.024 * v + 0.326 * q * (u - 0.5), 0.118 + 0.322 * v),
          [0.002, 0.008, 0],
        );
      },
      true,
    );
    const perimeter = [
      [1.749, 0.039, 0.099, 0.183, 1.477],
      [1.968, 0.029, 0.267, 0.223, 1.433],
      [2.33, 0.04, 0.205, 0.169, 1.343],
      [2.699, 0.06, 0.122, 0.112, 1.245],
      [3.126, 0.083, 0.004, 0.004, 1.194],
    ];
    const S = (u, v) => {
      const [z, y, w, h, x] = at(perimeter, v);
      return [x - w * u, y + h * (1 - Math.pow(1 - u, 1.517)), z];
    };
    sheet(g, M.blue, 15, 25, S, [-0.021, -0.018, 0], X);
    const P = surf([
      [
        [1.467, 0.049, 1.754],
        [1.24, 0.122, 1.742],
        [1.032, 0.174, 1.77],
      ],
      [
        [1.432, 0.045, 2.003],
        [1.219, 0.179, 2.068],
        [1.005, 0.195, 2.096],
      ],
      [
        [1.344, 0.043, 2.34],
        [1.185, 0.186, 2.381],
        [1.028, 0.185, 2.37],
      ],
      [
        [1.238, 0.06, 2.701],
        [1.18, 0.189, 2.71],
        [1.081, 0.164, 2.708],
      ],
      [
        [1.195, 0.077, 3.121],
        [1.19, 0.09, 3.125],
        [1.187, 0.084, 3.12],
      ],
    ]);
    sheet(g, M.blue, 18, 28, P, [0, -0.033, 0], X);
    const sideOut = surf([
      [
        [1.473, 0.047, 1.749],
        [1.435, 0.038, 2.018],
        [1.344, 0.054, 2.335],
        [1.242, 0.061, 2.693],
        [1.194, 0.073, 3.126],
      ],
      [
        [1.419, 0.136, 1.814],
        [1.375, 0.164, 2.024],
        [1.321, 0.129, 2.336],
        [1.213, 0.112, 2.701],
        [1.194, 0.081, 3.126],
      ],
      [
        [1.326, 0.275, 1.814],
        [1.303, 0.257, 2.061],
        [1.251, 0.221, 2.351],
        [1.192, 0.18, 2.674],
        [1.193, 0.09, 3.122],
      ],
    ]);
    sheet(g, M.blue, 36, 12, sideOut, [-0.024, -0.009, 0], X);
    stamp(
      g,
      D,
      'tamp',
      sideOut,
      s > 0 ? 0.636 : 0.371,
      s > 0 ? 0.371 : 0.636,
      0.117,
      0.603,
      [2, 1.4, 0],
      20,
      6,
    );
    seam(g, M.iron, (t) => sideOut(0.222 + 0.084 * t, 0.416), 0.008, 6);
    hoop(g, M.silver, [1.455, 0.083, 1.823], 0.022, 0.0035, [1, 0.49, 0.18], 20, 5);
    const whiteTip = surf([
      [patch(0.024, 1), patch(0.441, 1), patch(0.968, 1)],
      [
        [1.123, 0.196, 2.741],
        [1.183, 0.227, 2.786],
        [1.232, 0.142, 2.814],
      ],
      [
        [1.182, 0.136, 2.918],
        [1.19, 0.14, 2.924],
        [1.201, 0.136, 2.917],
      ],
    ]);
    sheet(g, M.white, 14, 8, whiteTip, [0, -0.027, 0]);
    // The white bridge over the low indigo splitter has an angular scallop.
    const ht = (x, z) => 0.467 - 0.21 * (z - 1.746) + 0.128 * (x - 1.054);
    const outline = [
      [1.148, 1.563],
      [1.156, 1.813],
      [1.126, 2.355],
      [1.033, 2.371],
      [0.75, 2.489],
      [0.699, 2.493],
      [0.473, 2.407],
      [0.223, 2.519],
      [0.19, 2.524],
      [0.198, 2.13],
      [0.268, 2.17],
      [0.555, 2.099],
      [0.688, 1.893],
      [0.954, 1.767],
    ];
    slab(g, M.white, outline, (x, z) => ht(x, z) - 0.038, 0.03, 0.009);
    slab(g, M.navy, outline, (x, z) => ht(x, z) - 0.061, 0.016, 0.007);
    if (s > 0)
      D(
        g,
        'five',
        null,
        0.254,
        0.345,
        X,
        Y,
        (u, v) => {
          const x = 0.764 + u,
            z = 2.174 - v - 0.04 * u;
          return [x, ht(x, z) + 0.005, z];
        },
        13,
        10,
      );
    D(
      g,
      'sign',
      null,
      0.127,
      0.03,
      X,
      Y,
      (u, v) => {
        const x = 0.897 + s * 0.34 * v - s * 0.936 * u,
          z = 1.852 - s * 0.939 * v - s * 0.34 * u;
        return [x, ht(x, z) + 0.006, z];
      },
      9,
      4,
    );
    box(g, M.black, [0.849, 0.211, 2.051], [0.119, 0.225, 0.211], 0.012, [0, 0.168, 0]);
    const fill = hinge(rig, o, 'Bridge_infill_' + tag, [0.944, 0.412, 1.722], (b, stage, h) => [
      [-0.034 * h, 0, 0],
      null,
      [0.016 + 0.984 * h, 0.017 + 0.983 * h, 0.038 + 0.962 * h],
    ]);
    const tunnel = (x, z) => 0.478 - 0.157 * (z - 1.766) + 0.043 * (x - 1);
    const plane = [
      [0.375, 0.713],
      [1.174, 0.684],
      [1.176, 1.957],
      [1.156, 2.241],
      [0.888, 2.351],
      [0.677, 2.303],
      [0.58, 2.221],
      [0.281, 2.199],
      [0.242, 1.855],
      [0.301, 1.583],
      [0.356, 1.268],
    ];
    slab(fill, M.white, plane, (x, z) => tunnel(x, z) - 0.043, 0.038, 0.008);
    slab(fill, M.navy, plane, (x, z) => tunnel(x, z) - 0.064, 0.015, 0.007);
    if (s > 0)
      D(
        fill,
        'five',
        null,
        0.257,
        0.355,
        X,
        Y,
        (u, v) => {
          const x = 0.741 + u,
            z = 1.84 - v;
          return [x, tunnel(x, z) + 0.006, z];
        },
        12,
        12,
      );
    for (let z of [1.127, 1.532]) {
      seam(
        fill,
        M.iron,
        (t) => [0.392 + 0.591 * t, tunnel(0.392 + 0.591 * t, z) + 0.003, z],
        0.0041,
        12,
      );
      box(
        fill,
        M.chrome,
        [0.783, tunnel(0.783, z) + 0.003, z],
        [0.118, 0.009, 0.054],
        0.003,
        [0.155, 0, 0.047],
      );
    }
    for (let x of [0.418, 0.844])
      seam(
        fill,
        M.silver,
        (t) => [x, tunnel(x, 0.805 + 0.702 * t) + 0.003, 0.805 + 0.702 * t],
        0.0022,
        12,
      );
    // The outer sleeve slides backwards in the final stage and shrouds both front tyres.
    const winglet = hinge(rig, o, 'Spiral_guard_' + tag, [1.245, 0.35, 1.732], (b, stage, h) => [
      [0.061 * h, -0.021 * (1 - h), 0],
      null,
      [0.049 + 0.951 * h, 0.035 + 0.965 * h, 0.015 + 0.985 * h],
    ]);
    const cover = surf([
      [
        [0.805, 0.486, 0.637],
        [0.834, 0.536, 1.109],
        [0.874, 0.547, 1.505],
        [0.962, 0.45, 1.841],
        [1.069, 0.361, 2.228],
      ],
      [
        [1.039, 0.53, 0.614],
        [1.064, 0.58, 1.07],
        [1.063, 0.591, 1.434],
        [1.111, 0.496, 1.809],
        [1.132, 0.385, 2.205],
      ],
      [
        [1.197, 0.476, 0.626],
        [1.211, 0.52, 0.978],
        [1.248, 0.505, 1.386],
        [1.252, 0.428, 1.822],
        [1.227, 0.298, 2.208],
      ],
      [
        [1.285, 0.34, 0.696],
        [1.305, 0.317, 1.112],
        [1.306, 0.301, 1.469],
        [1.292, 0.263, 1.821],
        [1.214, 0.165, 2.162],
      ],
      [
        [1.282, 0.08, 0.661],
        [1.314, 0.069, 1.11],
        [1.313, 0.057, 1.464],
        [1.268, 0.068, 1.89],
        [1.208, 0.091, 2.174],
      ],
    ]);
    sheet(winglet, M.white, 34, 25, cover, [-0.017, -0.014, 0], X);
    const dart = surf([
      [cover(1, 0), cover(1, 0.25), cover(1, 0.5), cover(1, 0.75), cover(1, 1)],
      [
        [0.998, 0.32, 2.351],
        [1.118, 0.358, 2.383],
        [1.218, 0.279, 2.378],
        [1.257, 0.182, 2.361],
        [1.237, 0.091, 2.332],
      ],
      [
        [1.042, 0.216, 2.677],
        [1.113, 0.254, 2.699],
        [1.184, 0.222, 2.714],
        [1.202, 0.134, 2.694],
        [1.197, 0.081, 2.692],
      ],
      [
        [1.102, 0.11, 3.025],
        [1.131, 0.134, 3.062],
        [1.15, 0.128, 3.07],
        [1.164, 0.096, 3.036],
        [1.163, 0.077, 3.048],
      ],
      [
        [1.139, 0.069, 3.217],
        [1.14, 0.071, 3.217],
        [1.142, 0.078, 3.217],
        [1.145, 0.069, 3.217],
        [1.144, 0.067, 3.217],
      ],
    ]);
    sheet(winglet, M.blue, 25, 33, dart, [-0.01, -0.015, 0], X);
    const lip = (u, v) =>
      add(dart(0.322 + 0.676 * u, v * (0.625 + 0.074 * Math.sin(u * pi))), [0.006, 0.006, 0]);
    sheet(winglet, M.white, 23, 21, lip, [-0.013, -0.018, 0], X);
    stripe(
      winglet,
      M,
      (u, v) => cover(v, 0.768 + 0.083 * (u - 0.5) - 0.039 * Math.cos(v * 3.1)),
      [1, 0.21, 0],
      7,
      30,
    );
    stripe(winglet, M, (u, v) => lip(0.749 + 0.11 * (u - 0.5) - 0.179 * v, v), [1, 0.35, 0], 7, 26);
    sheet(
      winglet,
      M.navy,
      19,
      5,
      (u, v) => mix(cover(u, 1), [0.819, 0.074, 0.732 + u * 1.428], v),
      [0, -0.021, 0],
    );
    sheet(winglet, M.navy, 18, 6, (u, v) => mix(dart(1, u), dart(0, u), v), [0, -0.025, 0]);
    sheet(
      winglet,
      M.shell,
      21,
      7,
      (u, v) => add(cover(0, u), [0, -0.084 * v * (1 - u), 0.017 * v]),
      [0, 0.01, 0.019],
    );
    sheet(
      winglet,
      M.iron,
      17,
      7,
      (u, v) => mix(cover(0, u), [0.841, 0.073, 0.653], v),
      [0, 0, 0.022],
      mul(Z, -1),
    );
    seam(winglet, M.navy, (t) => cover(t, 0.135), 0.005, 21);
    stamp(
      winglet,
      D,
      'small',
      cover,
      s > 0 ? 0.736 : 0.46,
      s > 0 ? 0.46 : 0.736,
      0.656,
      0.58,
      [1.4, 0.7, 0],
      16,
      5,
    );
  });
}
function canopy(root, M, D, rig) {
  const g = group(root, 'Control_cell');
  const shape = [
    [-0.891, 0.375, 0.643, 0.895],
    [-0.585, 0.414, 0.623, 0.969],
    [-0.27, 0.456, 0.588, 1.068],
    [-0.101, 0.471, 0.57, 1.108],
    [0.066, 0.473, 0.55, 1.111],
    [0.228, 0.452, 0.539, 1.062],
    [0.469, 0.434, 0.535, 0.955],
    [0.784, 0.399, 0.529, 0.843],
    [1.132, 0.353, 0.501, 0.734],
    [1.459, 0.299, 0.473, 0.646],
    [1.714, 0.25, 0.461, 0.579],
    [1.908, 0.222, 0.434, 0.562],
    [2.043, 0.176, 0.438, 0.56],
    [2.211, 0.184, 0.431, 0.546],
    [2.349, 0.118, 0.428, 0.512],
    [2.503, 0.055, 0.395, 0.455],
    [2.596, 0.004, 0.404, 0.409],
  ];
  // Pearl sill follows the angular cutout around the amber lights.
  const sill = (u, v) => {
    let [z, w, h, k] = at(shape, v);
    const h1 = h + (k - h) * (0.192 + 0.475 * smooth(v, 0.515, 0.753)) + 0.022;
    const x0 = w * (0.664 - 0.628 * smooth(v, 0.563, 0.805));
    return [x0 + (w - x0) * Math.sin((u * pi) / 2), h + (h1 - h) * Math.cos(u * pi * 0.494), z];
  };
  skin(g, M.white, 42, [
    [-0.7, 0.641, 0.401, 0.167, 0, 0.7],
    [-0.138, 0.619, 0.433, 0.152, 0, 0.548],
    [0.295, 0.565, 0.426, 0.137, 0, 0.648],
    [0.736, 0.518, 0.366, 0.123, 0, 0.601],
    [1.125, 0.494, 0.327, 0.101, 0, 0.681],
    [1.444, 0.465, 0.286, 0.091, 0, 0.561],
    [1.724, 0.456, 0.232, 0.082, 0, 0.511],
    [1.988, 0.419, 0.185, 0.085, 0, 0.637],
    [2.103, 0.436, 0.16, 0.079, 0, 0.662],
    [2.277, 0.425, 0.158, 0.072, 0, 0.704],
    [2.45, 0.401, 0.079, 0.05, 0, 0.711],
    [2.59, 0.384, 0.015, 0.024, 0, 0.812],
  ]);
  // Seat and controls are modelled in the cavity below the smoked canopy.
  box(g, M.gap, [0, 0.729, 0.176], [0.469, 0.327, 0.314], 0.063, [-0.423, 0, 0]);
  box(g, M.seat, [0, 0.871, 0.206], [0.283, 0.205, 0.231], 0.045, [-0.289, 0, 0]);
  box(g, M.crimson, [0, 0.898, 0.286], [0.228, 0.13, 0.083], 0.027, [-0.194, 0, 0]);
  rod(g, M.iron, [0, 0.601, 1.094], [0, 0.717, 0.826], 0.026);
  box(g, M.black, [0, 0.635, 1.03], [0.276, 0.092, 0.166], 0.028, [0.287, 0, 0]);
  box(g, M.dash, [0, 0.688, 1.014], [0.168, 0.011, 0.055], 0.004, [0.287, 0, 0]);
  for (let s of [-1, 1]) {
    rod(g, M.chrome, [s * 0.096, 0.65, 0.952], [s * 0.073, 0.55, 1.414], 0.017);
    box(g, M.iron, [s * 0.148, 0.673, 0.822], [0.058, 0.035, 0.166], 0.009, [0.21, 0, 0]);
    for (let k = 0; k < 3; k++)
      box(
        g,
        k === 2 ? M.amber : M.dash,
        [s * 0.147, 0.698 + 0.005 * k, 0.81 - 0.021 * k],
        [0.034, 0.006, 0.012],
        0.002,
      );
  }
  hoop(g, M.black, [0, 0.729, 0.839], 0.123, 0.017, [0, 0.24, -1], 40, 6).scale.y = 0.641;
  box(g, M.black, [0, 0.715, 0.846], [0.199, 0.081, 0.059], 0.014);
  box(g, M.dash, [0, 0.711, 0.817], [0.114, 0.047, 0.015], 0.004);
  for (let s of [-1, 1]) {
    pipe(
      g,
      M.gap,
      [
        [s * 0.203, 0.662, 0.873],
        [s * 0.216, 0.702, 0.591],
        [s * 0.206, 0.736, 0.433],
        [s * 0.182, 0.881, 0.273],
      ],
      0.063,
      true,
      10,
    );
    pipe(
      g,
      M.cyan,
      [
        [s * 0.158, 0.684, 0.553],
        [s * 0.162, 0.789, 0.356],
        [s * 0.106, 0.88, 0.344],
      ],
      0.017,
      true,
      9,
    );
    for (let k = 0; k < 6; k++)
      box(
        g,
        k % 2 === 0 ? M.led : M.dash,
        [s * 0.144, 0.68, 0.818 + 0.037 * k],
        [0.014, 0.014, 0.021],
        0.002,
      );
  }
  const glassRibs = [
    [0.034, 0.274, 0.634, 1.035],
    [0.137, 0.315, 0.615, 1.092],
    [0.262, 0.324, 0.599, 1.102],
    [0.469, 0.31, 0.573, 1.041],
    [0.737, 0.275, 0.552, 0.935],
    [1.016, 0.235, 0.538, 0.826],
    [1.298, 0.181, 0.524, 0.722],
    [1.573, 0.139, 0.515, 0.638],
    [1.733, 0.109, 0.518, 0.594],
    [1.878, 0.067, 0.519, 0.566],
    [1.944, 0.016, 0.524, 0.543],
  ];
  const glass = (u, v) => {
    const [z, w, lo, hi] = at(glassRibs, v),
      a = (u - 0.5) * pi;
    return [
      Math.sin(a) * w,
      lo + (hi - lo) * Math.cos(a) ** 0.74,
      z + 0.116 * Math.cos(a) * Math.max(0, 1 - v * 3.2),
    ];
  };
  grid(g, M.glass, 42, 43, glass, true);
  seam(g, M.navy, (t) => glass(t, 0.018), 0.014, 26);
  for (let u of [0, 1]) seam(g, M.seal, (t) => glass(u, t), 0.008, 25);
  skin(g, M.blue, 36, [
    [-1.103, 0.81, 0.085, 0.039, 0, 0.82],
    [-0.683, 0.861, 0.138, 0.09, 0, 0.758],
    [-0.318, 0.908, 0.178, 0.134, 0, 0.721],
    [-0.112, 0.929, 0.249, 0.155, 0, 0.63],
    [0.058, 0.894, 0.296, 0.212, 0, 0.67],
    [0.181, 0.922, 0.227, 0.171, 0, 0.64],
  ]);
  const crown = surf([
    [
      [-0.078, 0.884, -0.913],
      [0, 0.928, -0.938],
      [0.078, 0.884, -0.913],
    ],
    [
      [-0.121, 0.964, -0.386],
      [0, 1.041, -0.481],
      [0.121, 0.964, -0.386],
    ],
    [
      [-0.194, 1.008, -0.134],
      [0, 1.121, -0.143],
      [0.194, 1.008, -0.134],
    ],
    [
      [-0.276, 0.994, 0.094],
      [0, 1.123, 0.177],
      [0.276, 0.994, 0.094],
    ],
  ]);
  sheet(g, M.navy, 18, 26, crown, [0, -0.048, 0]);
  D(g, 'number', [0, 1.091, -0.244], 0.181, 0.084, X, [0, -0.296, -1]);
  twin(g, 'Canopy_rail', (q, s, tag) => {
    const surround = surf([
      [
        [0.114, 0.891, -0.837],
        [0.264, 0.868, -0.829],
        [0.422, 0.754, -0.819],
        [0.562, 0.665, -0.846],
      ],
      [
        [0.146, 0.978, -0.409],
        [0.28, 0.939, -0.461],
        [0.424, 0.812, -0.438],
        [0.538, 0.653, -0.449],
      ],
      [
        [0.179, 1.047, -0.143],
        [0.295, 0.952, -0.119],
        [0.417, 0.813, -0.152],
        [0.479, 0.612, -0.156],
      ],
      [
        [0.223, 1.053, 0.042],
        [0.311, 0.958, 0.084],
        [0.389, 0.778, 0.033],
        [0.47, 0.582, 0.048],
      ],
      [
        [0.32, 0.917, 0.138],
        [0.351, 0.832, 0.196],
        [0.393, 0.714, 0.216],
        [0.46, 0.572, 0.206],
      ],
      [
        [0.33, 0.662, 0.297],
        [0.363, 0.645, 0.324],
        [0.423, 0.599, 0.354],
        [0.451, 0.557, 0.377],
      ],
    ]);
    sheet(q, M.white, 23, 32, surround, [-0.017, -0.023, 0], X);
    D(
      q,
      'access',
      null,
      1,
      1,
      X,
      Y,
      (u, v) => add(surround(0.646 - 0.152 * v, 0.426 - 0.113 * u * s), [0.005, 0.005, 0]),
      14,
      9,
    );
    seam(q, M.shell, (t) => surround(0.22 + 0.78 * t, 0.698), 0.003, 18);
    D(q, 'sign', [0.228, 1.047, -0.034], 0.19, 0.033, mul(Z, -s), [-0.684, 0.684, 0]);
    const frame = sheet(q, M.white, 18, 68, sill, [-0.012, -0.039, 0], Y, M.shell);
    const line = (u, v) => add(sill(0.992, v), [0.0014, 0.001 - 0.029 * u, 0]);
    stripe(q, M, line, [1, 0.25, 0], 5, 88);
    seam(q, M.navy, (t) => add(line(1, t), [0, -0.008, 0]), 0.005);
    const put = (id, a, b, lo, hi) =>
      D(
        q,
        id,
        null,
        1,
        1,
        X,
        Y,
        (u, v) => {
          const x = (a + b) * 0.5 - u * s * (b - a),
            y = (lo + hi) * 0.5 + s * v * (hi - lo);
          return add(frame(y, x), [0.004, 0.006, 0]);
        },
        32,
        8,
      );
    put('zip', 0.451, 0.647, 0.113, 0.559);
    put('kaga', 0.319, 0.421, 0.054, 0.366);
    // Saw-tooth light strip in front of the cockpit.
    const lens = (u, v) => {
      let [z, x, y, h, w] = at(
        [
          [1.762, 0.242, 0.45, 0.012, 0.021],
          [1.839, 0.246, 0.467, 0.035, 0.032],
          [1.955, 0.228, 0.449, 0.059, 0.05],
          [2.057, 0.191, 0.46, 0.024, 0.026],
          [2.128, 0.206, 0.454, 0.041, 0.028],
          [2.237, 0.186, 0.448, 0.042, 0.041],
          [2.329, 0.139, 0.435, 0.013, 0.018],
        ],
        v,
      );
      return [
        x + 0.01 + 0.014 * Math.sin(pi * u) - u * w * 1.13,
        y - 0.48 * h + 1.29 * h * Math.sin(u * pi * 0.58),
        z,
      ];
    };
    sheet(q, M.lens, 7, 28, lens, [-0.007, -0.004, 0], X, M.gold);
    grid(q, M.amber, 7, 29, (u, v) => add(lens(u, v), [-0.004, -0.003, 0]));
    for (let a of [0, 1]) seam(q, M.darkgold, (t) => lens(a, t), 0.003, 17);
    for (let v of [0.303, 0.727]) {
      const pt = lens(0.534, v);
      ball(q, M.led, add(pt, [-0.003, 0, 0]), 0.012, 0.012, 0.042, 16);
    }
    rig.lamps.push({ parent: q, pt: lens(0.62, 0.713) });
  });
  const ridge = [
    [1.662, 0.554, 0.071, 0.035, 0, 0.732],
    [1.79, 0.557, 0.076, 0.053, 0, 0.704],
    [1.951, 0.568, 0.089, 0.061, 0, 0.647],
    [2.081, 0.561, 0.08, 0.047, 0, 0.754],
    [2.174, 0.543, 0.073, 0.041, 0, 0.844],
    [2.294, 0.505, 0.049, 0.037, 0, 0.863],
    [2.457, 0.448, 0.008, 0.012, 0, 0.758],
  ];
  skin(g, M.navy, 31, ridge);
  skin(g, M.pear, 28, [
    [2.158, 0.561, 0.027, 0.022, 0, 0.52],
    [2.213, 0.558, 0.046, 0.028, 0, 0.51],
    [2.313, 0.535, 0.047, 0.028, 0, 0.574],
    [2.391, 0.508, 0.039, 0.02, 0, 0.558],
    [2.439, 0.482, 0.012, 0.012, 0, 0.618],
  ]);
  for (let s of [-1, 1])
    pipe(
      g,
      M.laser,
      [
        [s * 0.036, 0.572, 2.205],
        [s * 0.042, 0.545, 2.326],
        [s * 0.031, 0.509, 2.392],
        [s * 0.011, 0.49, 2.427],
      ],
      0.004,
      true,
      6,
    );
  for (let k = 0; k < 3; k++)
    box(
      g,
      M.pear,
      [0, 0.556 - k * 0.012, 2.284 + k * 0.032],
      [0.043, 0.015, 0.013],
      0.004,
      [0.319, 0, 0],
    );
}
// The rear deck has a concave waist between the driver's cell and the wheels.
function rearBody(root, M, D, rig) {
  twin(root, 'Rear_wheelhouse', (g, s, tag) => {
    const skirt = surf([
      [
        [1.347, 0.064, -0.58],
        [1.512, 0.064, -0.903],
        [1.599, 0.064, -1.128],
        [1.609, 0.064, -1.365],
      ],
      [
        [1.302, 0.113, -0.769],
        [1.5, 0.116, -0.915],
        [1.601, 0.118, -1.128],
        [1.611, 0.117, -1.349],
      ],
      [
        [1.213, 0.225, -0.881],
        [1.501, 0.221, -0.947],
        [1.609, 0.224, -1.128],
        [1.616, 0.225, -1.338],
      ],
      [
        [1.218, 0.341, -0.902],
        [1.492, 0.341, -0.984],
        [1.614, 0.341, -1.138],
        [1.622, 0.341, -1.314],
      ],
      [
        [1.279, 0.471, -0.928],
        [1.459, 0.449, -1.066],
        [1.594, 0.452, -1.208],
        [1.623, 0.452, -1.311],
      ],
    ]);
    sheet(g, M.blue, 24, 19, skirt, [-0.053, 0, -0.015], X);
    seam(g, M.navy, (t) => skirt(t, 0.082), 0.011);
    D(
      g,
      'five',
      null,
      1,
      1,
      X,
      Y,
      (u, v) => {
        const z = -1.135 - 0.204 * u * s,
          y = 0.247 + 0.243 * v;
        let a = 0.668,
          c = 0.546;
        for (let i = 0; i < 5; i++) {
          const p = skirt(a, c),
            du = skirt(a + 0.001, c),
            dv = skirt(a, c + 0.001);
          a = lim(a + (0.001 * (z - p[2])) / (du[2] - p[2] || 0.001));
          c = lim(c + (0.001 * (y - p[1])) / (dv[1] - p[1] || 0.001));
        }
        return add(skirt(a, c), [0.005, 0, 0.003]);
      },
      22,
      15,
    );
    const wall = surf([
      [skirt(0, 0), [1.105, 0.096, -0.833], [0.956, 0.132, -1.231], [0.951, 0.167, -1.525]],
      [skirt(0, 0.25), [1.147, 0.144, -0.939], [0.972, 0.175, -1.233], [0.958, 0.25, -1.518]],
      [skirt(0, 0.5), [1.104, 0.239, -1.075], [1, 0.254, -1.255], [0.997, 0.344, -1.528]],
      [skirt(0, 0.75), [1.086, 0.321, -1.126], [1.016, 0.362, -1.279], [1.007, 0.422, -1.529]],
      [skirt(0, 1), [1.106, 0.496, -1.122], [0.935, 0.59, -1.312], [0.913, 0.528, -1.59]],
    ]);
    sheet(g, M.navy, 18, 16, wall, [-0.011, -0.002, -0.024], Z);
    for (let j = 0; j < 3; j++)
      seam(
        g,
        M.iron,
        (t) => add(wall(0.043 + 0.628 * t, 0.294 + 0.146 * j), [-0.006, 0.002, 0.01]),
        0.01,
        11,
      );
    // Rear fairing, viewed from behind, with an integrated signal light and skid plate.
    const tail = surf([
      [
        [1.616, 0.146, -2.244],
        [1.601, 0.187, -2.459],
        [1.51, 0.184, -2.537],
        [1.342, 0.179, -2.561],
        [1.069, 0.154, -2.444],
      ],
      [
        [1.619, 0.301, -2.258],
        [1.606, 0.327, -2.504],
        [1.528, 0.324, -2.596],
        [1.329, 0.316, -2.618],
        [1.066, 0.299, -2.523],
      ],
      [
        [1.618, 0.48, -2.262],
        [1.614, 0.472, -2.541],
        [1.51, 0.474, -2.665],
        [1.342, 0.485, -2.673],
        [1.046, 0.51, -2.615],
      ],
      [
        [1.633, 0.606, -2.221],
        [1.621, 0.578, -2.556],
        [1.539, 0.605, -2.698],
        [1.309, 0.658, -2.717],
        [1.019, 0.584, -2.632],
      ],
    ]);
    sheet(g, M.blue, 29, 16, tail, [-0.023, -0.004, 0.026], mul(Z, -1));
    slab(
      g,
      M.blue,
      [
        [1.063, -2.311],
        [1.046, -2.843],
        [1.324, -2.841],
        [1.631, -2.698],
        [1.632, -2.249],
        [1.422, -2.205],
      ],
      (x, z) => 0.129 + 0.058 * (-z - 2.196),
      0.027,
      0.006,
    );
    sheet(
      g,
      M.stop,
      19,
      4,
      (u, v) => add(tail(0.412 + 0.307 * u, 0.495 + 0.119 * v), [0.005, 0, -0.006]),
      [0, 0, 0.016],
      mul(Z, -1),
    );
    for (let t = 0; t < 4; t++)
      seam(
        g,
        M.lamp,
        (u) => add(tail(0.422 + 0.274 * u, 0.513 + 0.024 * t), [0.007, 0, -0.007]),
        0.0023,
        12,
      );
    // One unbroken pearl upper arch with a painted magenta lower edge.
    const C = surf([
      [
        [0.403, 0.56, 0.189],
        [0.494, 0.588, -0.185],
        [0.611, 0.623, -0.338],
        [0.901, 0.667, -0.575],
        [1.097, 0.655, -0.744],
        [1.184, 0.585, -0.836],
        [1.29, 0.516, -0.883],
        [1.39, 0.507, -1.092],
        [1.614, 0.589, -1.482],
        [1.617, 0.853, -1.79],
        [1.627, 0.63, -2.174],
        [1.631, 0.571, -2.434],
        [1.606, 0.663, -2.59],
      ],
      [
        [0.404, 0.687, -0.19],
        [0.554, 0.696, -0.383],
        [0.728, 0.739, -0.522],
        [0.944, 0.72, -0.694],
        [1.115, 0.702, -0.872],
        [1.191, 0.664, -0.904],
        [1.326, 0.583, -0.908],
        [1.535, 0.607, -1.193],
        [1.62, 0.776, -1.464],
        [1.634, 0.942, -1.797],
        [1.635, 0.812, -2.11],
        [1.644, 0.735, -2.426],
        [1.576, 0.71, -2.646],
      ],
      [
        [0.319, 0.817, -0.432],
        [0.475, 0.774, -0.553],
        [0.682, 0.769, -0.689],
        [0.961, 0.747, -0.831],
        [1.083, 0.73, -0.991],
        [1.211, 0.738, -1.063],
        [1.339, 0.695, -1.078],
        [1.527, 0.698, -1.263],
        [1.625, 0.848, -1.456],
        [1.623, 0.986, -1.833],
        [1.63, 0.878, -2.125],
        [1.614, 0.831, -2.42],
        [1.524, 0.774, -2.66],
      ],
      [
        [0.164, 0.948, -0.68],
        [0.371, 0.821, -0.695],
        [0.629, 0.812, -0.861],
        [0.87, 0.803, -1.078],
        [1.054, 0.729, -1.215],
        [1.143, 0.689, -1.263],
        [1.291, 0.629, -1.229],
        [1.454, 0.741, -1.424],
        [1.556, 0.901, -1.649],
        [1.518, 1.002, -1.894],
        [1.532, 0.985, -2.161],
        [1.54, 0.873, -2.431],
        [1.487, 0.796, -2.623],
      ],
    ]);
    // The visible upper deck and the side of the wheel arch meet at the same moulding.
    const deck = (u, v) => C(u * 0.5, v);
    sheet(g, M.white, 43, 19, deck, [-0.012, -0.052, 0.003], Y);
    const arch = (t) => {
      let a = pi * t;
      return [1.617 + 0.012 * t, 0.435 + 0.477 * Math.sin(a), -1.786 + 0.477 * Math.cos(a)];
    };
    const belt = (t) => {
      if (t < 0.31)
        return at(
          [
            [1.29, 0.516, -0.883],
            [1.411, 0.481, -0.99],
            [1.5, 0.469, -1.086],
            [1.58, 0.471, -1.208],
            [1.623, 0.513, -1.309],
          ],
          t / 0.31,
        );
      if (t > 0.839)
        return at(
          [
            [1.635, 0.513, -2.263],
            [1.632, 0.55, -2.44],
            [1.599, 0.604, -2.566],
            [1.566, 0.654, -2.664],
          ],
          (t - 0.839) / 0.161,
        );
      const k = (t - 0.31) / 0.529;
      let a = arch(k);
      return [a[0] + 0.006, a[1] + 0.045 + 0.034 * Math.cos(pi * k) ** 2, a[2]];
    };
    const top = (t) =>
      at(
        [
          [1.291, 0.629, -1.229],
          [1.422, 0.726, -1.269],
          [1.568, 0.784, -1.314],
          [1.604, 0.876, -1.472],
          [1.61, 0.964, -1.646],
          [1.587, 1.004, -1.839],
          [1.601, 0.943, -1.997],
          [1.603, 0.845, -2.175],
          [1.6, 0.834, -2.345],
          [1.584, 0.803, -2.552],
          [1.513, 0.717, -2.679],
        ],
        t,
      );
    const face = (u, v) => {
      let p = mix(belt(u), top(u), v);
      const a = 1 - smooth(u, 0, 0.16),
        dv = add(C(0.5, v), mul(mix(belt(0), top(0), v), -1));
      return add(
        add(p, mul(dv, a)),
        mul([0.029 * Math.sin(v * pi), 0.028 * Math.sin(v * pi), 0], 1 - a),
      );
    };
    sheet(g, M.white, 86, 11, face, [-0.04, -0.011, 0], X);
    const liner = (u, v) => {
      let a =
        u < 0.31
          ? skirt(u / 0.31, 1)
          : u > 0.839
            ? tail((0.554 * (u - 0.839)) / 0.161, 1)
            : arch((u - 0.31) / 0.529);
      return mix(a, belt(u), v);
    };
    sheet(g, M.navy, 72, 4, liner, [-0.025, -0.004, 0.004], X);
    seam(g, M.iron, (t) => arch(t), 0.009, 42);
    stripe(
      g,
      M,
      (u, v) => add(liner(v, 1 - u * 0.674), [0.005, -0.001, 0.001]),
      [1, 0, 0.25],
      6,
      144,
    );
    const low = (u, v) => {
      let a = C(u * 0.5, 0);
      return add(a, [0, -0.009 - 0.029 * v, 0.002]);
    };
    stripe(g, M, low, [0.4, 0, 1], 42, 5);
    seam(g, M.navy, (t) => low(t, 1), 0.006, 38);
    // Web between the wheel lip, shoulder and propulsion tray.
    const tray = surf([
      [
        [0.123, 0.892, -0.734],
        [0.282, 0.79, -0.771],
        [0.601, 0.771, -0.842],
        [0.845, 0.724, -0.972],
        [1.11, 0.641, -1.181],
        [1.274, 0.604, -1.201],
        [1.424, 0.635, -1.309],
        [1.562, 0.716, -1.429],
      ],
      [
        [0.071, 0.802, -1.031],
        [0.313, 0.78, -1.14],
        [0.57, 0.739, -1.182],
        [0.854, 0.737, -1.246],
        [1.122, 0.714, -1.295],
        [1.254, 0.709, -1.315],
        [1.469, 0.781, -1.427],
        [1.602, 0.91, -1.575],
      ],
      [
        [0.03, 0.691, -1.72],
        [0.309, 0.706, -1.72],
        [0.598, 0.734, -1.736],
        [0.86, 0.754, -1.752],
        [1.062, 0.802, -1.777],
        [1.256, 0.945, -1.822],
        [1.425, 0.96, -1.821],
        [1.61, 0.952, -1.774],
      ],
      [
        [0.014, 0.64, -2.164],
        [0.299, 0.653, -2.191],
        [0.531, 0.726, -2.194],
        [0.824, 0.737, -2.264],
        [1.041, 0.776, -2.3],
        [1.251, 0.817, -2.359],
        [1.456, 0.848, -2.363],
        [1.597, 0.851, -2.263],
      ],
      [
        [0.016, 0.581, -2.497],
        [0.269, 0.609, -2.466],
        [0.577, 0.697, -2.48],
        [0.836, 0.717, -2.523],
        [1.069, 0.755, -2.554],
        [1.225, 0.75, -2.622],
        [1.476, 0.72, -2.662],
        [1.592, 0.661, -2.557],
      ],
    ]);
    sheet(g, M.blue, 45, 29, tray, [0, -0.095, 0], Y);
    sheet(
      g,
      M.navy,
      32,
      19,
      (u, v) => add(mix(keelEdge(u), tray(u, 1), v), [0, -0.022 * Math.sin(v * pi), 0]),
      [0, -0.035, 0],
      Y,
    );
    function keelEdge(u) {
      return at(
        [
          [0.019, 0.821, -2.675],
          [0.252, 0.714, -2.794],
          [0.52, 0.801, -2.68],
          [0.747, 0.691, -2.561],
          [1.076, 0.623, -2.597],
          [1.348, 0.659, -2.644],
          [1.544, 0.635, -2.628],
        ],
        u,
      );
    }
    sheet(
      g,
      M.white,
      30,
      6,
      (u, v) => mix(top(u), tray(1, 0.005 + 0.995 * u), v),
      [-0.013, -0.025, 0],
      Y,
    );
    const saddle = surf([
      [
        [0.053, 0.824, -0.924],
        [0.257, 0.763, -0.967],
        [0.53, 0.775, -1.042],
        [0.781, 0.744, -1.169],
        [1.116, 0.718, -1.294],
        [1.41, 0.727, -1.307],
      ],
      [
        [0.04, 0.843, -1.198],
        [0.201, 0.773, -1.267],
        [0.536, 0.766, -1.277],
        [0.773, 0.735, -1.323],
        [1.098, 0.728, -1.433],
        [1.486, 0.805, -1.506],
      ],
      [
        [0.042, 0.819, -1.747],
        [0.229, 0.782, -1.777],
        [0.529, 0.756, -1.794],
        [0.852, 0.75, -1.731],
        [1.129, 0.799, -1.772],
        [1.441, 0.92, -1.829],
      ],
      [
        [0.049, 0.743, -2.201],
        [0.207, 0.765, -2.264],
        [0.479, 0.735, -2.223],
        [0.83, 0.739, -2.254],
        [1.116, 0.789, -2.253],
        [1.447, 0.813, -2.318],
      ],
    ]);
    sheet(g, M.navy, 33, 16, saddle, [0, -0.094, 0.01], Y);
    const intake = surf([
      [C(0.336, 0.855), C(0.415, 0.795), C(0.49, 0.91), face(0.094, 0.904)],
      [
        [1.005, 0.729, -1.235],
        [1.183, 0.686, -1.196],
        [1.347, 0.658, -1.171],
        [1.459, 0.731, -1.241],
      ],
      [
        [1.01, 0.787, -1.487],
        [1.196, 0.763, -1.411],
        [1.339, 0.754, -1.362],
        [1.511, 0.768, -1.36],
      ],
    ]);
    sheet(g, M.navy, 24, 12, intake, [0, -0.04, 0], Y);
    for (const u of [0.254, 0.393]) seam(g, M.gap, (t) => tray(u, 0.163 + 0.831 * t), 0.007, 23);
    for (let u of [0.287, 0.47])
      for (let v of [0.164, 0.905]) {
        bore(g, M, add(tray(u, v), [0, 0.004, 0]), 0.017);
        hoop(g, M.steel, add(tray(u, v), [0, 0.007, 0]), 0.016, 0.003, Y, 16, 5);
      }
    const vent = hinge(rig, g, 'Wheel_flap_' + tag, [1.632, 0.346, -1.807], (b, h) => [
      [0.02 * h, -0.062 * (1 - h), 0],
      null,
      [1, 0.01 + 0.99 * h, 0.01 + 0.99 * h],
    ]);
    const outline = [
      [-1.172, 0.078],
      [-1.303, 0.062],
      [-1.941, 0.049],
      [-2.412, 0.133],
      [-2.501, 0.332],
      [-2.326, 0.487],
      [-2.146, 0.437],
      [-1.931, 0.401],
      [-1.631, 0.342],
      [-1.323, 0.333],
    ];
    side(vent, M.blue, outline, 1.605, 0.032, 0.007);
    seam(vent, M.navy, (t) => [1.645, 0.168 + 0.101 * t, -1.322 - 0.783 * t], 0.006);
    for (let z of [-1.521, -1.942]) bore(vent, M, [1.645, 0.191, z], 0.009, X);
    // Clipped diamond-shaped tail fairing and lower nozzle pair.
    const keelline = surf([
      [
        [0.011, 0.13, -2.613],
        [0.186, 0.119, -2.648],
        [0.344, 0.125, -2.614],
      ],
      [
        [0.016, 0.411, -2.715],
        [0.236, 0.389, -2.708],
        [0.433, 0.448, -2.622],
      ],
      [
        [0.009, 0.597, -2.736],
        [0.273, 0.547, -2.782],
        [0.541, 0.639, -2.675],
      ],
      [
        [0.023, 0.819, -2.673],
        [0.251, 0.709, -2.813],
        [0.572, 0.857, -2.712],
      ],
    ]);
    sheet(g, M.blue, 15, 16, keelline, [0, 0, 0.211], mul(Z, -1));
    seam(g, M.navy, (t) => keelline(0.86, t), 0.009);
    side(
      g,
      M.gap,
      [
        [-2.498, 0.154],
        [-2.73, 0.154],
        [-2.632, 0.322],
        [-2.515, 0.361],
      ],
      0.051,
      0.228,
      0.008,
    );
    slab(
      g,
      M.iron,
      [
        [0.04, -2.723],
        [0.267, -2.724],
        [0.27, -2.422],
        [0.03, -2.422],
      ],
      0.115,
      0.02,
      0.006,
    );
    rod(g, M.iron, [1.301, 0.642, -2.58], [1.301, 0.775, -2.625], 0.061, 18);
    cyl(g, M.iron, [1.301, 0.764, -2.629], 0.056, 0.054, Z, 20);
    pipe(
      g,
      M.cyan,
      [
        [0.409, 0.779, -2.615],
        [0.748, 0.765, -2.643],
        [1.123, 0.793, -2.637],
        [1.318, 0.751, -2.607],
      ],
      0.042,
      true,
      10,
    );
    pipe(
      g,
      M.blush,
      [
        [0.412, 0.792, -2.649],
        [0.756, 0.781, -2.677],
        [1.134, 0.802, -2.674],
      ],
      0.008,
      true,
      6,
    );
  });
}
// A diamond-section ring. The radius at the round corners is controlled by e.
// Points lie on a smooth curve even at the transition from a round to a diamond duct.
function diamond(g, m, rings, n = 40) {
  const D = (r, u) => {
    const [z, x, y, w, h, e = 1, rot = 0] = r;
    const f = (a) => Math.sign(a) * Math.abs(a) ** e;
    const c = f(Math.cos(tau * u)) * w,
      d = f(Math.sin(tau * u)) * h;
    return [
      x + c * Math.cos(rot) - d * Math.sin(rot),
      y + c * Math.sin(rot) + d * Math.cos(rot),
      z,
    ];
  };
  const b = grid(
    g,
    m,
    n,
    rings.length - 1,
    (u, v, i, j) => D(rings[j], u),
    rings[0][0] > rings.at(-1)[0],
  );
  weldSeam(b, n, rings.length - 1);
  return (u, v) => D(at(rings, v), u);
}
function pods(root, M, D, rig) {
  twin(root, 'Boost_bank', (g, s, tag) => {
    const axis = [0.81, 0.818, -1.083];
    for (const outer of [false, true]) {
      const id = (outer ? 'Outer_' : 'Inner_') + tag;
      const sign = outer ? 1 : -1,
        origin = [outer ? 1.337 : 0.309, outer ? 0.954 : 0.913, outer ? -1.318 : -0.864];
      // The intake frames form a continuous V at their common hinge.
      const mount = hinge(rig, g, 'Yoke_' + id, axis, (b, z) => {
        const pitch = 0.013 + 0.153 * b + 0.068 * z;
        const lift = -0.043 + 0.066 * b + 0.045 * z;
        return [
          [0.103 * b + 0.007 * z, lift, -0.035 * b - 0.037 * z],
          [pitch, -sign * (0.037 * b + 0.017 * z), sign * (0.633 * b - 0.151 * z)],
        ];
      });
      const w = origin[0],
        y = origin[1],
        zz = origin[2];
      const sidewall = surf([
        [
          [0.81, 0.829, -1.078],
          [0.828, 0.836, -1.246],
          [0.846, 0.858, -1.413],
        ],
        [
          [0.81 + 0.249 * sign, 0.883, -1.07 - 0.139 * sign],
          [0.824 + 0.244 * sign, 0.903, -1.287 - 0.112 * sign],
          [0.82 + 0.254 * sign, 0.922, -1.495 - 0.124 * sign],
        ],
        [
          [w - sign * 0.045, y - 0.031, zz],
          [w - sign * 0.034, y, zz - 0.228],
          [w - sign * 0.012, y + 0.035, zz - 0.424],
        ],
      ]);
      sheet(mount, M.navy, 16, 8, sidewall, [0, -0.091, 0]);
      const bridge = (u, v) => {
        const a = [0.81 + 0.002 * sign, 0.797 + 0.139 * v, -1.056];
        const d = [w - 0.137 * sign, y - 0.092 + 0.127 * v, zz + 0.021];
        return add(mix(a, d, u), [0, 0.012 * Math.sin(pi * u), 0.021]);
      };
      sheet(mount, M.white, 18, 6, bridge, [0, 0, -0.048], Z);
      sheet(
        mount,
        M.gap,
        15,
        3,
        (u, v) => add(bridge(u, 0.287 + 0.419 * v), [0, 0, 0.004]),
        [0, 0, -0.018],
        Z,
      );
      rod(mount, M.steel, add(axis, [0, -0.071, -0.114]), [w, y - 0.17, zz - 0.092], 0.025);
      // Perforated intake louvres, a white surround, and an edge highlight.
      const t = outer ? -0.712 : 0.735;
      const ring = (z, r, h = r) => [z, w, y, r, h, 0.544, t];
      const trim = [
        ring(-0.132, 0.184),
        ring(-0.079, 0.193),
        ring(-0.025, 0.191),
        ring(0.007, 0.182),
        ring(0.017, 0.169),
        ring(0.022, 0.151),
        ring(0.017, 0.132),
        ring(-0.011, 0.121),
        ring(-0.045, 0.115),
      ];
      const engine = group(mount, 'Nacelle_' + id, [0, 0, zz]);
      diamond(engine, M.white, trim, 48);
      diamond(
        engine,
        M.gap,
        [
          ring(-0.083, 0.133),
          ring(0.004, 0.132),
          ring(0.006, 0.124),
          ring(-0.012, 0.118),
          ring(-0.014, 0.001),
        ],
        40,
      );
      const grille = group(engine, 'Wire_mesh', [w, y, 0.004]);
      grille.rotation.z = t;
      for (let j = -6; j <= 6; j++) {
        const q = j * 0.0178,
          l = 0.115 * (1 - 0.21 * (q / 0.111) ** 6);
        rod(grille, M.iron, [q, -l, -0.011], [q, l, -0.011], 0.0038, 5);
        rod(grille, M.black, [-l, q, -0.008], [l, q, -0.008], 0.0032, 5);
      }
      const length = outer ? 1.26 : 1.686;
      const taper = outer ? 0.074 : -0.035,
        dy = outer ? 0.059 : 0.039;
      const profile = [
        [-0.044, w, y, 0.177, 0.18, 0.551, t],
        [-0.113, w, y + 0.006, 0.201, 0.203, 0.611, t],
        [-0.185, w, y + 0.024, 0.223, 0.227, 0.754, t],
        [-0.297, w + 0.18 * taper, y + 0.047, 0.24, 0.248, 0.859, t],
        [-length * 0.457, w + 0.453 * taper, y + 0.067, 0.256, 0.252, 0.919, t],
        [-length * 0.734, w + 0.691 * taper, y + dy + 0.052, 0.26, 0.241, 0.86, t],
        [-length * 0.898, w + 0.924 * taper, y + dy + 0.029, 0.249, 0.236, 0.708, t],
        [-length, w + taper, y + dy, 0.235, 0.224, 0.649, t],
      ];
      const stations = Array.from({ length: 30 }, (_, i) => at(profile, i / 29));
      const F = diamond(engine, M.blue, stations, 52);
      for (let a of [0.16, 0.926]) seam(engine, M.navy, (u) => F(u, a), 0.0035, 35);
      if (!outer) {
        D(
          engine,
          'aoi',
          null,
          0.796,
          0.087,
          X,
          Y,
          (a, b) => {
            const x = 0.062 + (s * a) / length;
            let v = 0.506 + x * 0.853;
            const u = 0.025 + b * 0.662;
            const pt = F(u, v);
            return add(pt, [0.004, 0.004, 0]);
          },
          28,
          7,
        );
        D(
          engine,
          'motor',
          null,
          0.687,
          0.073,
          X,
          Y,
          (a, b) => add(F(0.318 + b * 0.674, 0.61 - s * a * 0.534), [-0.005, 0.003, 0]),
          23,
          6,
        );
      } else {
        D(
          engine,
          'motor',
          null,
          0.704,
          0.076,
          X,
          Y,
          (a, b) => add(F(0.107 + b * 0.661, 0.647 + s * a * 0.69), [0.006, 0.001, 0]),
          25,
          6,
        );
        D(
          engine,
          'sign',
          null,
          0.27,
          0.032,
          X,
          Y,
          (a, b) => add(F(0.057 + b * 0.674, 0.768 + s * a * 0.606), [0.006, 0, 0]),
          12,
          3,
        );
      }
      seam(engine, M.navy, (t) => F(0.74, 0.162 + 0.723 * t), 0.005);
      const c = [w + taper, y + dy, zz - length];
      const base = group(mount, 'Booster_' + id, c);
      diamond(
        base,
        M.iron,
        [
          [0.099, 0, 0, 0.237, 0.227, 0.69, t],
          [0.029, 0, 0, 0.238, 0.226, 0.67, t],
          [-0.114, 0, 0, 0.196, 0.197, 0.676, t],
        ],
        40,
      );
      for (let j = 0; j < 5; j++) {
        const z = -0.053 * j;
        diamond(
          base,
          j % 2 ? M.darkgold : M.steel,
          [
            [z, 0, 0, 0.196, 0.186, 0.657, t],
            [z - 0.031, 0, 0, 0.201, 0.19, 0.65, t],
          ],
          36,
        );
      }
      const bell = hinge(rig, base, 'Cowl_' + id, [0, 0, 0], (b, h) => [
        [0, 0, -0.019 * b - 0.065 * h],
        null,
        [1 + 0.017 * b, 1 + 0.017 * b, 1 + 0.154 * b + 0.358 * h],
      ]);
      const shell = [
        [0.038, 0.239],
        [0.017, 0.247],
        [-0.027, 0.247],
        [-0.115, 0.231],
        [-0.209, 0.202],
        [-0.261, 0.176],
        [-0.268, 0.164],
        [-0.26, 0.146],
        [-0.233, 0.139],
      ];
      diamond(
        bell,
        M.rose,
        shell.map(([q, r]) => [q, 0, 0, r, r * 0.96, 0.62, t]),
        48,
      );
      diamond(
        bell,
        M.crimson,
        [
          [-0.251, 0, 0, 0.146, 0.141, 0.624, t],
          [-0.222, 0, 0, 0.143, 0.134, 0.655, t],
          [-0.141, 0, 0, 0.122, 0.126, 0.826, t],
        ],
        40,
      );
      for (let u of [0.014, 0.5, 0.75])
        seam(
          bell,
          M.cyan,
          (k) => {
            let a = u * tau + t;
            const [z, r] = at(shell.slice(0, 5), k);
            return [r * Math.cos(a), 0.956 * r * Math.sin(a), z];
          },
          0.0028,
          13,
        );
      const core = hinge(rig, base, 'Spike_' + id, [0, 0, -0.154], (b, h) => [
        [0, 0, -0.065 * b - 0.198 * h],
        null,
        [1, 1, 1 + 0.086 * b + 0.148 * h],
      ]);
      rig.nozzles.push(core.parent);
      spun(
        core,
        M.fire,
        [0, 0, 0],
        [
          [-0.252, 0.126],
          [-0.189, 0.135],
          [-0.095, 0.14],
          [-0.071, 0.1],
        ],
        Z,
        44,
      );
      cyl(core, M.jet, [0, 0, -0.254], 0.131, 0.011, Z, 48);
      hoop(core, M.lamp, [0, 0, -0.266], 0.129, 0.006, Z, 48);
      spun(
        core,
        M.gold,
        [0, 0, 0],
        [
          [-0.461, 0.001],
          [-0.453, 0.014],
          [-0.423, 0.033],
          [-0.363, 0.072],
          [-0.299, 0.104],
          [-0.263, 0.112],
          [-0.245, 0.116],
          [-0.203, 0.117],
        ],
        Z,
        48,
      );
      hoop(core, M.alloy, [0, 0, -0.303], 0.102, 0.003, Z, 44, 5);
      for (let j = 0; j < 8; j++) {
        const e = group(core, 'Radial_vane');
        e.rotation.z = (tau * j) / 8;
        box(e, M.darkgold, [0.116, 0, -0.259], [0.015, 0.009, 0.042], 0.001);
      }
      // Telescopic rear support. Slotted metal faces are only exposed under boost.
      const post = hinge(rig, g, 'Ram_' + id, [w, 0.708, -2.012], (b, h) => {
        let f = 0.652 * b + 0.348 * h;
        return [
          [0.103 * b - 0.119 * sign * f, 0.01 * f, 0.021 * f],
          [0.065 * f, 0.06 * f, 0.068 * sign * f],
          [0.793 + 0.207 * f, 0.186 + 1.099 * b + 0.105 * h, 1],
        ];
      });
      side(
        post,
        M.iron,
        [
          [-1.69, 0.687],
          [-1.998, 1.217],
          [-2.223, 1.215],
          [-2.121, 0.863],
          [-1.982, 0.716],
        ],
        w - 0.062,
        0.124,
        0.009,
      );
      side(
        post,
        M.black,
        [
          [-1.718, 0.733],
          [-1.991, 1.162],
          [-2.086, 1.164],
          [-1.901, 0.729],
        ],
        w + 0.062,
        0.009,
        0.003,
      );
      for (let k = 0; k < 7; k++)
        box(
          post,
          M.steel,
          [w + 0.078, 0.785 + k * 0.049, -1.85 - k * 0.031],
          [0.022, 0.012, 0.151],
          0.001,
          [-0.084, 0, 0],
        );
      rod(post, M.chrome, [w - 0.122, 0.735, -1.648], [w - 0.093, 1.183, -1.995], 0.026, 12);
      rod(post, M.iron, [w - 0.122, 0.735, -1.648], [w - 0.11, 0.96, -1.823], 0.037, 14);
      if (outer) {
        // The swept upper vane goes from a horizontal bridge to a near-vertical blade.
        const sail = hinge(rig, engine, 'ARD_tailplane_' + tag, [1.375, 1.225, -0.845], (b, h) => {
          return [
            [-0.016 * b, 0.055 * b, -0.041 * b],
            [0.021 * b, -0.146 * b, -0.698 * b - 1.289 * h],
          ];
        });
        const blade = surf([
          [
            [0.29, 1.417, -0.809],
            [0.688, 1.402, -0.823],
            [1.055, 1.386, -0.831],
            [1.276, 1.349, -0.823],
            [1.421, 1.268, -0.697],
            [1.501, 1.134, -0.439],
          ],
          [
            [0.292, 1.431, -0.982],
            [0.652, 1.41, -1.001],
            [1.026, 1.394, -0.989],
            [1.272, 1.353, -0.961],
            [1.441, 1.256, -0.821],
            [1.503, 1.102, -0.568],
          ],
          [
            [0.299, 1.446, -1.144],
            [0.619, 1.423, -1.152],
            [1.019, 1.405, -1.133],
            [1.27, 1.359, -1.108],
            [1.456, 1.25, -0.931],
            [1.501, 1.083, -0.693],
          ],
        ]);
        sheet(sail, M.blue, 29, 10, blade, [0, -0.043, 0], Y);
        grid(sail, M.white, 24, 6, (u, v) =>
          add(blade(0.605 * u, 0.645 + 0.355 * v), [0, 0.003, 0]),
        );
        grid(sail, M.white, 24, 4, (u, v) =>
          add(blade(0.605 * u, 1), [0, 0.003 - 0.046 * v, -0.003]),
        );
        seam(sail, M.navy, (k) => blade(k, 0.008), 0.006, 24);
        D(
          sail,
          'ard',
          null,
          1,
          1,
          X,
          Y,
          (u, v) => add(blade(0.232 + s * u * 0.285, 0.303 + v * 0.373), [0, 0.005, 0]),
          21,
          6,
        );
        D(
          sail,
          'zip',
          null,
          1,
          1,
          X,
          Y,
          (u, v) => add(blade(0.268 + s * u * 0.385, 0.817 + v * 0.238), [0, 0.006, 0]),
          23,
          6,
        );
        rod(engine, M.iron, [1.372, 1.219, -0.731], [1.409, 1.215, -1.081], 0.034, 12);
        cyl(engine, M.silver, [1.405, 1.215, -1.074], 0.02, 0.029, Z, 14);
      }
    }
    cyl(g, M.chrome, axis, 0.043, 0.107, Z, 20);
    cyl(g, M.black, add(axis, [0, 0, 0.056]), 0.021, 0.008, Z, 6);
    const link = hinge(rig, g, 'Crossbar_' + tag, [0.851, 0.818, -2.519], (b, h) => [
      [0.103 * b, 0.62 * b + 0.04 * h, 0.036 * b],
      [-0.14 * b, 0, 0.033 * b],
      [1 - 0.066 * b, 1, 1],
    ]);
    rod(link, M.cyan, [0.406, 0.835, -2.58], [1.24, 0.87, -2.645], 0.038, 12);
    rod(link, M.blush, [0.406, 0.846, -2.611], [1.24, 0.876, -2.678], 0.007, 8);
  });
}
export function createOgre({ merge = true } = {}) {
  const M = palette(),
    D = livery(),
    model = group(null, 'Ogre_AN_21');
  const rig = { wheels: [], steering: [], motion: [], lamps: [], nozzles: [] };
  for (const [m, q] of [
    [M.glass, 0.864],
    [M.lens, 0.36],
  ]) {
    m.transparent = true;
    m.opacity = q;
    m.depthWrite = false;
    m.forceSinglePass = true;
  }
  M.glass.side = T.FrontSide;
  chassis(model, M, D, rig);
  rolling(model, M, D, rig);
  fairings(model, M, D, rig);
  canopy(model, M, D, rig);
  rearBody(model, M, D, rig);
  pods(model, M, D, rig);
  if (merge) {
    const nodes = new Set([
      ...rig.wheels.map((w) => w.group),
      ...rig.steering.map((w) => w.group),
      ...rig.motion.map((o) => o.h),
    ]);
    for (let l of rig.lamps) {
      const a = l.parent;
      l.pt = a.localToWorld(V(...l.pt)).toArray();
      l.parent = model;
    }
    compact(model, nodes);
  }
  function animate({
    distance = 0,
    steer = 0,
    extension = 0,
    spiral = 0,
    aero = 0,
    headlights = false,
  } = {}) {
    const z = lim(spiral),
      b = Math.max(lim(extension), smooth(z, 0, 0.45)),
      h = smooth(z, 0.048, 0.992),
      f = Math.max(lim(aero), h);
    for (const u of rig.wheels) u.group.rotation.x = distance / u.radius - 0.295;
    for (const u of rig.steering)
      u.group.rotation.y = u.sign * u.ratio * T.MathUtils.clamp(steer, -0.29, 0.29);
    for (const { h: node, fn, origin } of rig.motion) {
      const [dp, rot, scale] = fn(b, h, f);
      node.position.set(...add(origin, dp));
      if (rot) node.rotation.set(...rot);
      if (scale) node.scale.set(...scale);
    }
    M.jet.emissiveIntensity = 0.07 + 1.68 * b + 1.45 * h;
    M.lamp.emissiveIntensity = 0.095 + 1.22 * b + 1.69 * h;
    M.led.emissiveIntensity = headlights ? 4.1 : 0.31;
    M.amber.emissiveIntensity = headlights ? 1.44 : 0.149;
    M.lens.emissive.setHex(0xffb124);
    M.lens.emissiveIntensity = headlights ? 1.09 : 0.085;
    M.laser.emissiveIntensity = headlights ? 2.83 : 0.54;
  }
  animate();
  return { model, rig, materials: M, animate };
}
