import { prepareGeometry } from './refine.js';
// 曦晴 SUNSHINE     Parametric vehicle assembly
// +Z is the nose, +Y up. Local units are proportional, with rear wheel radius 0.45.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A second sampling density for cars that do not fill the display. It keeps
// the same panel functions, material boundaries, hierarchy and animation axes.
let low = false;
export function sampleCarBody(race, build) {
  const before = low;
  try {
    low = race;
    return build();
  } finally {
    low = before;
  }
}
const cuts = (n, min = 3, k = 0.362) => (low ? Math.min(n, Math.max(min, Math.ceil(n * k))) : n);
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
  if (low) r = 0;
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
  seg = cuts(seg, 7);
  const o = mesh(g, m, new T.SphereGeometry(1, seg, Math.max(8, seg / 2)), p);
  o.scale.set(a, b, c);
  return o;
}
function cyl(g, m, p, r, h, axis = Z, segments = 32, rTop = r) {
  const o = mesh(g, m, new T.CylinderGeometry(rTop, r, h, cuts(segments, 5, 0.347)), p);
  o.quaternion.setFromUnitVectors(V(...Y), V(...axis).normalize());
  return o;
}
function hoop(g, m, p, r, w, axis = Z, n = 40, k = 6) {
  const o = mesh(g, m, new T.TorusGeometry(r, w, low ? 3 : k, cuts(n, 10, 0.349)), p);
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
  return mesh(
    g,
    m,
    new T.TubeGeometry(c, cuts(Math.ceil(points.length * 1.4), 4, 0.286), r, low ? 3 : ns, false),
  );
}
// Irregular chamfered panels. Plan views are [x,z], side elevations [z,y].
function slab(g, m, points, v, t = 0.025, b = 0.006, axis = 'y') {
  let sh = new T.Shape(points.map((p) => new T.Vector2(...p)));
  let geo = new T.ExtrudeGeometry(sh, {
    depth: t,
    bevelEnabled: b > 0 && !low,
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
  if (low && f.length <= 2 && !m.map && Math.max(cols, rows) > 13) {
    cols = cuts(cols, 2, 0.447);
    rows = cuts(rows, 2, 0.439);
  }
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
  n = cuts(n, 10, 0.4);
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
  n = cuts(n, 13, 0.348);
  let body = grid(g, m, n, profile.length - 1, (u, v, i, j) => {
    const [z, r] = profile[j],
      a = u * tau;
    return axis === X ? [z, r * Math.cos(a), r * Math.sin(a)] : [r * Math.cos(a), r * Math.sin(a), z];
  });
  body.position.set(...origin);
  weldSeam(body, n, profile.length - 1);
  return body;
}
function bore(g, M, p, r = 0.009, axis = Y) {
  cyl(g, M.gap, p, r, 0.003, axis, 10);
  cyl(g, M.nickel, add(p, mul(axis, 0.002)), r * 0.68, 0.003, axis, 6);
}
function twin(parent, label, fn) {
  for (let s of [-1, 1]) {
    const tag = s === 1 ? 'L' : 'R',
      gr = group(parent, label + '_' + tag);
    gr.scale.x = s;
    fn(gr, s, tag);
  }
}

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
      const geo = prepareGeometry(mergeGeometries(gs), m, low);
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
  U = cuts(U, 3, 0.397);
  V = cuts(V, 3, 0.397);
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
  if (low && r < 0.007) return;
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
function skin(g, m, n, rows) {
  const density = low ? 2 : 4;
  const a = Array.from({ length: (rows.length - 1) * density + 1 }, (_, i) =>
    at(rows, i / ((rows.length - 1) * density)),
  );
  return loft(g, m, a, n);
}

export {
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
};
