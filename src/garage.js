import * as T from 'three';
import { createAsurada } from './vehicle/asurada.js';
import { rival } from './vehicle/rivals.js';
import { indexModel } from './vehicle/pack.js';
import { shade } from './vehicle/shading.js';
import { loadFonts } from './vehicle/load-fonts.js';
import { studio } from './vehicle/studio.js';
import { fitCamera, silhouette } from './vehicle/camera.js';
import { point, L, wrap, clamp, mix } from './race.js';
import { world, canvasTex, loadTextures } from './world.js';
const pi = Math.PI;
const scale = [0.825, 0.894, 0.92],
  pipes = [
    [0.538, 1.023, -2.65],
    [0.482, 0.544, -2.62],
    [0.649, 0.68, -2.62],
  ];
const V = (x, y, z) => new T.Vector3(x, y, z);
export async function makeCar(id) {
  const car = id ? rival(id) : createAsurada();
  if (!id) await shade(car.model);
  indexModel(car.model);
  car.hull = silhouette(car.model);
  car.id = id;
  return car;
}
// Cluster small parts in local space. Keep articulated groups and painted markings,
// but merge the opaque surfaces of the same part to reduce fill and driver costs.
function lightweight(source, coarse) {
  const step = coarse ? 0.047 : 0.014;
  const plain = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.43,
    roughness: 0.295,
    side: T.DoubleSide,
  });
  const dim = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.16,
    roughness: 0.56,
    side: T.DoubleSide,
  });
  const rig = new Map(),
    body = new T.Group(),
    m = source.materials;
  function rec(src, dst) {
    rig.set(src, dst);
    dst.name = src.name;
    dst.position.copy(src.position);
    dst.rotation.copy(src.rotation);
    dst.scale.copy(src.scale);
    const buckets = new Map();
    for (let obj of src.children) {
      if (!obj.isMesh) {
        let a = new T.Group();
        dst.add(a);
        rec(obj, a);
        continue;
      }
      const mat = obj.material;
      if (mat.map || mat.transparent || mat === m.stop || mat === m.led || mat === m.jet) {
        if (coarse && mat.map) continue;
        let o = new T.Mesh(obj.geometry, mat);
        dst.add(o);
        continue;
      }
      const target = mat.roughness > 0.41 || mat === m.rubber ? dim : plain;
      if (!buckets.has(target)) buckets.set(target, { pos: [], col: [], norm: [], idx: [] });
      const { pos, col, norm, idx } = buckets.get(target);
      const { position: P, color: C, normal: Q } = obj.geometry.attributes,
        I = obj.geometry.index.array;
      const snap = new Map(),
        indexes = new Int32Array(P.count);
      for (let i = 0; i < P.count; i++) {
        let x = Math.round(P.getX(i) / step),
          y = Math.round(P.getY(i) / step),
          z = Math.round(P.getZ(i) / step);
        let key = x + y * 1024 + z * 1048576;
        if (snap.has(key)) {
          indexes[i] = snap.get(key);
          continue;
        }
        let f = pos.length / 3;
        indexes[i] = f;
        snap.set(key, f);
        pos.push(P.getX(i), P.getY(i), P.getZ(i));
        norm.push(Q.getX(i), Q.getY(i), Q.getZ(i));
        const shade = C?.getX(i) ?? 1;
        let c = mat.color;
        col.push(c.r * shade, c.g * shade, c.b * shade);
      }
      for (let i = 0; i < I.length; i += 3) {
        let a = indexes[I[i]],
          b = indexes[I[i + 1]],
          c = indexes[I[i + 2]];
        if (a !== b && a !== c && b !== c) idx.push(a, b, c);
      }
    }
    for (let [mat, b] of buckets) {
      if (!b.idx.length) continue;
      let geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(b.norm, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(b.col, 3));
      geo.setIndex(b.idx);
      dst.add(new T.Mesh(geo, mat));
    }
  }
  rec(source.model, body);
  return { body, rig };
}
function shadowMap() {
  return canvasTex(256, 384, (c, w, h) => {
    c.translate(128, 192);
    c.scale(125, 190);
    const rad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    rad.addColorStop(0, '#00000aff');
    rad.addColorStop(0.61, '#00000ade');
    rad.addColorStop(1, '#01040a00');
    c.fillStyle = rad;
    c.fillRect(-1, -1, 2, 2);
  });
}
function flameMap() {
  return canvasTex(256, 128, (c, w, h) => {
    c.translate(128, 64);
    c.scale(128, 64);
    let r = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    r.addColorStop(0, '#ffffff');
    r.addColorStop(0.11, '#abffff');
    r.addColorStop(0.31, '#24b6ffbc');
    r.addColorStop(0.62, '#126fff7b');
    r.addColorStop(1, '#2700ff00');
    c.fillStyle = r;
    c.fillRect(-1, -1, 2, 2);
  });
}
function entry(source, lod, player, shadeMap, flame, slot) {
  const root = new T.Group(),
    parent = new T.Group(),
    id = source.id;
  root.add(parent);
  parent.scale.setScalar(scale[id]);
  let shell = player ? lod.body : lod.body.clone();
  parent.add(shell);
  // Cars with the same chassis share meshes but have independent rear lights and paint.
  const lamps = player
    ? source.materials
    : { stop: source.materials.stop.clone(), jet: source.materials.jet.clone() };
  if (!player)
    shell.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material === source.materials.stop) o.material = lamps.stop;
      if (o.material === source.materials.jet) o.material = lamps.jet;
      if ((slot !== 3 && slot !== 4) || !o.material.vertexColors || !o.geometry.attributes.color)
        return;
      const paint = o.geometry.attributes.color.clone();
      for (let j = 0; j < paint.count; j++) {
        const r = paint.getX(j),
          g = paint.getY(j),
          b = paint.getZ(j);
        if (r > 0.027 && r > 3.8 * g && r > 1.58 * b) {
          if (slot === 3) paint.setXYZ(j, g * 0.72, r * 0.79, r * 0.68);
          else paint.setXYZ(j, r * 1.38, 0.45 * r + g, 0.035 * r);
        }
      }
      const panel = o.geometry.clone();
      panel.setAttribute('color', paint);
      o.geometry = panel;
    });
  const shadow = new T.Mesh(
    new T.PlaneGeometry(4.46, 6.46),
    new T.MeshBasicMaterial({
      map: shadeMap,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  shadow.rotation.x = -pi / 2;
  shadow.position.y = 0.054;
  shadow.renderOrder = 1;
  root.add(shadow);
  const jet = new T.Group();
  parent.add(jet);
  const mat = new T.MeshBasicMaterial({
    transparent: true,
    map: flame,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
  });
  for (let j of [-1, 1]) {
    const [x, y, z] = pipes[id],
      light = new T.Sprite(
        new T.SpriteMaterial({
          map: flame,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        }),
      );
    light.scale.set(1.33, 1.23, 1);
    light.position.set(j * x, y, z - 0.31);
    jet.add(light);
    for (let v of [0, 1, 2]) {
      let quad = new T.Mesh(new T.PlaneGeometry(1.11, 4.4), mat);
      quad.position.set(x * j, y, z - 1.67);
      quad.rotation.order = 'ZXY';
      quad.rotation.x = -pi / 2;
      quad.rotation.z = (v * pi) / 3;
      jet.add(quad);
    }
  }
  return {
    root,
    update(d, near, clock) {
      if (!player && (d.end !== null || near > 355 || near < -8)) {
        root.visible = false;
        return;
      }
      root.visible = true;
      const p = point(d.s, d.x);
      root.position.set(p.x, p.y + 0.039, p.z);
      root.rotation.order = 'YXZ';
      root.rotation.set(
        -Math.atan(p.slope),
        Math.atan2(p.fx, p.fz) - d.yaw,
        -clamp(p.k * d.v * d.v * 0.00093 + d.steer * 0.028, -0.06, 0.06),
        'YXZ',
      );
      jet.visible = d.ext > 0.03;
      if (jet.visible) {
        jet.scale.z = 0.996 + d.ext * 0.04 + 0.018 * Math.cos(clock * 109);
        mat.opacity = d.ext * 0.91;
      }
      if (!player) {
        lamps.stop.emissiveIntensity = d.braking ? 5 : 0.4;
        lamps.jet.emissiveIntensity = d.ext * 4;
      }
      if (player) {
        source.animate({
          steer: -d.steer * 0.31,
          extension: d.ext,
          distance: d.s / scale[id],
          aero: d.mode === 1 ? 0 : d.mode === 2 ? 0.33 : 1,
          headlights: true,
        });
        source.materials.stop.emissiveIntensity = d.braking ? 5 : 0.59;
        for (let [a, b] of lod.rig) {
          b.quaternion.copy(a.quaternion);
          b.position.copy(a.position);
        }
        parent.position.y = d.mode === 2 ? 0.064 : 0;
      }
    },
  };
}
export function renderer(canvas) {
  const r = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 0.98;
  const textureJob = loadTextures();
  let env,
    cam = new T.PerspectiveCamera(),
    garage = new T.Scene(),
    cars = [],
    shapes = [],
    stage,
    level,
    actors = [],
    objects = [],
    sizeW = 0,
    sizeH = 0,
    garageSize = [0, 0],
    px = 1.42;
  const ash = shadowMap(),
    fire = flameMap();
  function size(w, h, play = false) {
    const factor = Math.min(
      devicePixelRatio || 1,
      play ? px : 1.65,
      Math.sqrt((play ? 1520000 : 2280000) / w / h),
    );
    const W = Math.round(w * factor),
      H = Math.round(h * factor);
    if (W !== sizeW || H !== sizeH) {
      sizeW = W;
      sizeH = H;
      r.setSize(W, H, false);
    }
  }
  async function init() {
    await loadFonts();
    let car = await makeCar(0);
    cars[0] = car;
    garage.add(car.model);
    stage = studio(r, garage, car);
    stage.params.paintMarks.value = 1;
    env = garage.environment;
    for (let j = 1; j < 3; j++) {
      const c = await makeCar(j);
      c.model.visible = false;
      garage.add(c.model);
      cars[j] = c;
    }
  }
  function show(id, state) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    size(w, h);
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    for (let c of cars) c.model.visible = c.id === id;
    let car = cars[id];
    car.animate({ aero: state.wings || 0, extension: state.jet || 0, headlights: true });
    car.materials.stop.emissiveIntensity = 0.53;
    fitCamera(cam, car.hull, state, w, h, {
      top: h * 0.09,
      bottom: h * 0.14,
      left: w * 0.043,
      right: w * 0.043,
    });
    stage.render(cam, true);
  }
  async function prepare(race) {
    if (!level) {
      level = world(await textureJob, env);
      // Precompute horizontal bounds to skip off-track districts in the player's view.
      for (const obj of level.scene.children) {
        if (obj === level.sky || !obj.geometry || obj.userData.moving) continue;
        obj.geometry.computeBoundingSphere();
        let q = obj.geometry.boundingSphere;
        objects.push({
          o: obj,
          r: q.radius,
          x: q.center.x + obj.position.x,
          z: q.center.z + obj.position.z,
        });
      }
    }
    r.shadowMap.enabled = false;
    for (let a of actors) level.scene.remove(a.root);
    actors = race.all.map((d) => {
      const p = d === race.player,
        id = d.model,
        i = id * 2 + (p ? 0 : 1);
      if (!shapes[i]) shapes[i] = lightweight(cars[id], !p);
      const key = d.id + '-' + id;
      if (!reuse.has(key)) reuse.set(key, entry(cars[id], shapes[i], p, ash, fire, d.id));
      const node = reuse.get(key);
      level.scene.add(node.root);
      return node;
    });
    cam.clearViewOffset();
    cam.near = 0.19;
    cam.far = 3260;
    qualityScale(1.32);
    draw(race);
  }
  const reuse = new Map();
  function qualityScale(f) {
    px = clamp(f, 0.66, 1.58);
  }
  function draw(race) {
    const d = race.player,
      w = canvas.clientWidth,
      h = canvas.clientHeight,
      ar = w / h;
    if (!w || !h) return;
    size(w, h, true);
    const p = point(d.s, d.x),
      tail = 8.19 + clamp((1.59 - ar) * 6.5, 0, 5.4) + d.ext * 0.44;
    let v = point(d.s - tail, d.x * 0.86),
      aim = point(d.s + Math.min(11, 6 + d.v * 0.046), d.x * 0.78 + d.yaw * 3.8);
    cam.fov = 48 + Math.min(7, d.v * 0.056) + 7 * d.ext + Math.max(0, 1.26 - ar) * 20;
    cam.aspect = ar;
    const shake = d.flash * 0.26 * Math.sin(race.t * 177);
    cam.position.set(v.x + shake, v.y + 3.35 + 0.145 * d.ext + shake, v.z);
    cam.lookAt(aim.x, aim.y + 0.36, aim.z);
    cam.rotateZ(clamp(p.k * d.v * d.v * 0.00064, -0.055, 0.055) + d.steer * 0.014);
    cam.updateProjectionMatrix();
    level.sky.position.copy(cam.position);
    level.water(race.t);
    for (let item of objects)
      item.o.visible = (item.x - p.x) ** 2 + (item.z - p.z) ** 2 < (item.r + 920) ** 2;
    actors.forEach((a, i) => a.update(race.all[i], wrap(race.all[i].s - d.s + L / 2) - L / 2, race.t));
    r.render(level.scene, cam);
  }
  return {
    init,
    show,
    draw,
    prepare,
    qualityScale,
    get scale() {
      return px;
    },
    get info() {
      return r.info.render;
    },
    get models() {
      return cars;
    },
  };
}
