import { createGarland } from './vehicle/grid/garland.js';
import garlandShade from './vehicle/grid/garland.gz';
import { createAlZard } from './vehicle/grid/alzard.js';
import alzardShade from './vehicle/grid/alzard.gz';
import { createSpiegel } from './vehicle/grid/spiegel.js';
import spiegelShade from './vehicle/grid/spiegel.gz';
import { createSunshine } from './vehicle/sun/sunshine.js';
import sunShade from './vehicle/sun/sunshine.gz';
import { installJets } from './lift.js';
import { createVision } from './vehicle/grid/vision.js';
import visionShade from './vehicle/grid/vision.gz';
import { createIssuxark } from './vehicle/grid/issuxark.js';
import issuxarkShade from './vehicle/grid/issuxark.gz';
import * as T from 'three';
import { exhaust } from './exhaust.js';
import { createAsurada } from './vehicle/asurada.js';
import { createAKF } from './vehicle/akf.js';
import { createAA1 } from './vehicle/aa1.js';
import phoenixShade from './vehicle/aa1.gz';
import { createZenith } from './vehicle/zenith.js';
import zenithShade from './vehicle/zenith.gz';
import { createOgre } from './vehicle/ogre.js';
import akfShade from './vehicle/akf.gz';
import ogreShade from './vehicle/ogre.gz';
import { rival } from './vehicle/rivals.js';
import { indexModel } from './vehicle/pack.js';
import { shade } from './vehicle/shading.js';
import { loadFonts } from './vehicle/load-fonts.js';
import { studio } from './vehicle/studio.js';
import { fitCamera, silhouette } from './vehicle/camera.js';
import { cityRace } from './city.js';
import { expedition } from './expedition.js';
import { kansai } from './kansai.js';
import { western } from './western.js';
import { japan } from './japan.js';
import {
  point,
  L,
  wrap,
  clamp,
  mix,
  venue,
  gap,
  VISION,
  visionScale,
  SUNSHINE,
  sunshineScale,
} from './race.js';
import { world, canvasTex, loadTextures } from './world.js';
const pi = Math.PI;
const scale = [
    0.825,
    0.894,
    0.92,
    0.835,
    0.85,
    0.812,
    0.817,
    0.79,
    0.8,
    0.78,
    0.775,
    visionScale,
    sunshineScale,
  ],
  pipes = [
    [0.538, 1.023, -2.65],
    [0.482, 0.544, -2.62],
    [0.649, 0.68, -2.62],
  ];
const V = (x, y, z) => new T.Vector3(x, y, z);
export async function makeCar(id) {
  const factory = [
    createAsurada,
    () => rival(1),
    () => rival(2),
    createAKF,
    createOgre,
    createZenith,
    createAA1,
    createGarland,
    createAlZard,
    createSpiegel,
    createIssuxark,
    createVision,
    createSunshine,
  ][id];
  const car = factory();
  const m = car.materials;
  if (id >= 7) {
    m.stop = m.ruby;
    m.jet ??= m.core;
    m.lamp ??= m.led;
    if (id === 8) m.stop.emissive.setHex(0xe90012);
  }
  if (id === 5) Object.assign(m, { stop: m.ruby, jet: m.spiral, lamp: m.light });
  if (id === 6) Object.assign(m, { stop: m.diode, jet: m.hot, lamp: m.core });
  if (!id || id >= 3)
    await shade(
      car.model,
      [
        undefined,
        null,
        null,
        akfShade,
        ogreShade,
        zenithShade,
        phoenixShade,
        garlandShade,
        alzardShade,
        spiegelShade,
        issuxarkShade,
        visionShade,
        sunShade,
      ][id],
    );
  indexModel(car.model);
  car.hull = silhouette(car.model);
  if (id >= 3) {
    car.animate({ extension: 1, spiral: 1 });
    car.openHull = silhouette(car.model);
    car.animate();
  }
  if (id === SUNSHINE) car.demoFX = installJets(car.model, car.model.getObjectByName('Airborne'));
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
    dst.visible = src === source.model || src.visible;
    dst.position.copy(src.position);
    dst.rotation.copy(src.rotation);
    dst.scale.copy(src.scale);
    const buckets = new Map();
    for (let obj of src.children) {
      if (obj.userData.onlyFX) continue;
      if (!obj.isMesh) {
        let a = new T.Group();
        dst.add(a);
        rec(obj, a);
        continue;
      }
      const mat = obj.material;
      if (
        mat.map ||
        mat.transparent ||
        mat === m.stop ||
        mat === m.led ||
        mat === m.jet ||
        mat === m.lamp ||
        (source.id === SUNSHINE &&
          [m.glow, m.gold, m.blue, m.cyan, m.red, m.amber, m.foil].includes(mat)) ||
        (source.id === VISION &&
          (mat === m.cyan || mat === m.blue || mat === m.rim || mat === m.violet || mat === m.red)) ||
        (source.id === 6 &&
          (mat === m.lens || mat === m.brass || mat === m.pink || mat === m.purple)) ||
        (source.id === 5 && (mat === m.amber || mat === m.orange || mat === m.cyan))
      ) {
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
function entry(source, lod, player, shadeMap, flame) {
  const root = new T.Group(),
    parent = new T.Group(),
    id = source.id;
  root.add(parent);
  parent.scale.setScalar(scale[id]);
  // Each AI now has a different chassis. The full LOD and the AI LOD
  // each have one rig, even when the player chooses the same chassis.
  const shell = lod.body;
  parent.add(shell);
  // Cars with the same chassis share meshes but have independent rear lights and paint.
  const lamps = player
    ? source.materials
    : {
        stop: source.materials.stop.clone(),
        jet: source.materials.jet.clone(),
        lamp: source.materials.lamp?.clone(),
      };
  if (!player)
    shell.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material === source.materials.stop) o.material = lamps.stop;
      if (o.material === source.materials.jet) o.material = lamps.jet;
      if (source.materials.lamp && o.material === source.materials.lamp) o.material = lamps.lamp;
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
  const jets =
    id === SUNSHINE
      ? installJets(parent, lod.rig.get(source.model.getObjectByName('Airborne')))
      : null;
  const flameUpdate = exhaust(parent, source, lod.rig, flame, pipes[id]);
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
      {
        source.animate({
          steer: id === SUNSHINE ? -0.26 * (d.liftTime ? d.bank : d.steer) : -d.steer * 0.31,
          lift: d.lift,
          fanPhase: d.fanPhase,
          suction: d.suction,
          extension: d.ext,
          spiral: d.twist,
          phase: d.helixPhase || 0,
          distance: d.s / scale[id],
          aero: id >= 4 ? (d.mode === 1 ? 1 : 0) : d.mode === 1 ? 0 : d.mode === 2 ? 0.33 : 1,
          headlights: true,
        });
        for (const [a, b] of lod.rig) {
          b.quaternion.copy(a.quaternion);
          b.position.copy(a.position);
          b.visible = a === source.model || a.visible;
          b.scale.copy(a.scale);
        }
        parent.position.y = (d.mode === 2 ? 0.064 : 0) - 0.025 * d.suction;
        if (jets) {
          jets(d);
          shadow.material.opacity = 1 - 0.48 * d.lift;
          shadow.scale.x = 1 + 0.22 * d.lift;
        }
      }
      lamps.stop.emissiveIntensity = d.braking ? 5 : 0.59;
      if (!player) {
        lamps.jet.emissiveIntensity = d.flame * 4 + d.twist * 2;
        if (lamps.lamp) lamps.lamp.emissiveIntensity = 0.095 + 1.22 * d.ext + 1.69 * d.twist;
      }
      flameUpdate(d, clock);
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
  async function init(selected = 0) {
    await loadFonts();
    // Build only the selected car on entry. Opponents load before the countdown.
    await ensure(selected);
    stage = studio(r, garage, cars[selected]);
    stage.params.paintMarks.value = 1;
    env = garage.environment;
  }
  // Release cars outside the next starting grid, including the GPU resources
  // belonging to the matching paint. Keep at most two when browsing the garage.
  function prune(ids) {
    for (const car of cars) {
      if (!car || ids.includes(car.id)) continue;
      const meshSet = new Set(),
        materials = new Set(),
        maps = new Set(car.paintMaps || []);
      const collect = (o) => {
        if (o.isMesh || o.isSprite) {
          if (!o.isSprite) meshSet.add(o.geometry);
          materials.add(o.material);
          if (o.material.map && ![ash, fire].includes(o.material.map)) maps.add(o.material.map);
        }
      };
      car.model.traverse(collect);
      garage.remove(car.model);
      for (const [key, actor] of reuse) {
        if (actor.id !== car.id) continue;
        actor.root.removeFromParent();
        actor.root.traverse(collect);
        reuse.delete(key);
      }
      for (const resource of [...meshSet, ...materials, ...maps]) resource.dispose();
      cars[car.id] = null;
    }
  }
  function paint(car, name) {
    if (!car.setLivery || car.currentPaint === name) return;
    car.paintMaps ??= new Set();
    for (const pass of [0, 1]) {
      if (pass) car.setLivery(name);
      car.model.traverse((o) => {
        if (o.material?.map) car.paintMaps.add(o.material.map);
      });
    }
    car.currentPaint = name;
  }
  let lastSelected = null;
  const recent = [],
    building = new Map();
  function select(id) {
    if (lastSelected !== id || actors.length) {
      if (level) for (const a of actors) level.scene.remove(a.root);
      actors.length = 0;
      const old = recent.indexOf(id);
      if (old >= 0) recent.splice(old, 1);
      recent.unshift(id);
      recent.length = Math.min(recent.length, (navigator.deviceMemory || 4) < 4 ? 2 : 3);
      prune(recent);
      lastSelected = id;
    }
  }
  async function ensure(id) {
    if (cars[id]) return;
    if (building.has(id)) return building.get(id);
    const task = loadModel(id).finally(() => building.delete(id));
    building.set(id, task);
    return task;
  }
  async function loadModel(id) {
    const c = await makeCar(id);
    c.model.visible = false;
    garage.add(c.model);
    cars[id] = c;
  }
  function show(id, state) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    size(w, h);
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    for (let c of cars) if (c) c.model.visible = c.id === id;
    let car = cars[id];
    if (car.currentPaint !== state.paint) paint(car, state.paint);
    car.animate({
      aero: state.wings || 0,
      lift: state.lift || 0,
      steer: -(state.bank || 0) * 0.26,
      fanPhase: state.fanPhase || 0,
      suction: state.suction || 0,
      extension: state.jet || 0,
      spiral: state.spiral || 0,
      phase: id >= 5 ? state.phase || 0 : 0,
      headlights: true,
    });
    car.demoFX?.(state);
    car.materials.stop.emissiveIntensity = 0.53;
    // Fit the changing outline as AA-1 or Vision unfolds its wings.
    // Rotation at full extension does not change the framing.
    let hull = car.openHull && (state.jet > 0 || state.spiral > 0) ? car.openHull : car.hull;
    if ((id === 6 || id === VISION) && state.jet > 0 && state.spiral < 1) {
      const progress = state.jet + state.spiral;
      if (progress !== car.fittedAt) {
        car.fittedAt = progress;
        car.movingHull = silhouette(car.model);
      }
      hull = car.movingHull;
    }
    const framing =
      state.lift && id === SUNSHINE
        ? {
            ...state,
            zoom: state.zoom * (1 - 0.21 * state.lift),
            py: (state.py || 0) + 0.088 * state.lift,
          }
        : state;
    fitCamera(cam, hull, framing, w, h, {
      top: h * (id >= 5 ? 0.147 : 0.09),
      bottom: h * (id >= 5 ? 0.156 : 0.14),
      left: w * 0.043,
      right: w * 0.043,
    });
    r.toneMappingExposure = [
      0.98, 0.98, 0.98, 0.98, 0.98, 0.77, 0.758, 0.758, 0.88, 0.827, 0.827, 0.827, 0.815,
    ][id];
    stage.render(cam, true);
    r.toneMappingExposure = 0.98;
  }
  async function prepare(race) {
    await Promise.allSettled([...building.values()]);
    prune(race.all.map((d) => d.model));
    for (const d of race.all) {
      if (!cars[d.model]) {
        await ensure(d.model);
        await new Promise(requestAnimationFrame);
      }
    }
    if (level) for (const a of actors) level.scene.remove(a.root);
    if (!level || level.id !== venue.id) {
      if (level) {
        const textures = await textureJob,
          mats = new Set(),
          geos = new Set();
        level.scene.traverse((o) => {
          if (o.geometry && !o.isSprite) geos.add(o.geometry);
          if (o.material) mats.add(o.material);
        });
        level.mirror?.dispose();
        for (const g of geos) g.dispose();
        for (const m of mats) {
          if (m.map && m.map !== textures.sky && m.map !== textures.faces) m.map.dispose();
          m.dispose();
        }
        objects.length = 0;
      }
      level = null;
      level = venue.metro
        ? cityRace(env)
        : venue.expedition
          ? expedition(env)
          : venue.kansai
            ? kansai(env)
            : venue.hkNew
              ? western(await textureJob, env)
              : venue.id === 'hk'
                ? world(await textureJob, env)
                : japan(env);
      level.id = venue.id;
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

    actors = race.all.map((d) => {
      const p = d === race.player,
        id = d.model;
      const key = (p ? 'player-' : 'ai-') + id + '-' + (d.paint || 'std');
      paint(cars[id], d.paint);
      if (!reuse.has(key)) {
        const shape = lightweight(cars[id], !p);
        reuse.set(key, { id, ...entry(cars[id], shape, p, ash, fire) });
      }
      const node = reuse.get(key);
      level.scene.add(node.root);
      return node;
    });
    cam.clearViewOffset();
    cam.near = 0.19;
    cam.far = venue.id === 'hk' ? 3260 : 6200;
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
      tail =
        (venue.open ? 7.95 : 8.19) +
        d.twist * 0.46 +
        clamp((1.59 - ar) * 6.5, 0, 5.4) +
        d.ext * 0.44 +
        d.lift * 0.72;
    let v = point(d.s - tail, d.x * 0.86),
      aim = point(d.s + Math.min(11, 6 + d.v * 0.046), d.x * 0.78 + d.yaw * 3.8);
    cam.fov = 48 + Math.min(7, d.v * 0.056) + 7 * d.flame + d.twist * 4 + Math.max(0, 1.26 - ar) * 20;
    cam.aspect = ar;
    const shake = d.flash * 0.26 * Math.sin(race.t * 177);
    cam.position.set(
      v.x + shake,
      v.y +
        3.35 +
        0.3 * d.lift +
        (d.model === 10 ? 0.46 : 0) +
        0.145 * d.ext +
        (d.model === 6 ? 0.28 * d.twist : 0) +
        shake,
      v.z,
    );
    if (venue.open || venue.hkNew) {
      const a = Math.atan2(p.z - v.z, p.x - v.x),
        b = Math.atan2(aim.z - v.z, aim.x - v.x);
      const delta = Math.atan2(Math.sin(b - a), Math.cos(b - a));
      const distance = Math.max(1, Math.hypot(p.x - v.x, p.z - v.z));
      const angle = a + 0.135 * Math.tanh(delta / 0.235);
      const pitch = Math.atan2(p.y + 0.46 - cam.position.y, distance) + 0.151;
      cam.lookAt(
        cam.position.x + Math.cos(angle),
        cam.position.y + Math.tan(pitch),
        cam.position.z + Math.sin(angle),
      );
    } else cam.lookAt(aim.x, aim.y + 0.36, aim.z);
    if (race.pan) {
      // Pause only. The eye stays on the tarmac, clear of the roadside walls.
      const near = (level.views || [])
        .map((a) => ({ ...a, delta: Math.abs(gap(a.s - d.s)) }))
        .filter((a) => a.delta <= a.r)
        .sort((a, b) => a.delta - b.delta);
      race.pan.labels = near.map((v) => v.label);
      let tour = near[race.pan.index];
      if (tour) {
        const [x, y, z] = tour.eye,
          [X, Y, Z] = tour.target;
        const a = Math.atan2(Z - z, X - x) + race.pan.yaw;
        cam.fov = 51;
        cam.position.set(x, y, z);
        const pitch = clamp(Math.atan2(Y - y, Math.hypot(X - x, Z - z)) + race.pan.pitch, -1.44, 1.45);
        cam.lookAt(x + Math.cos(a), y + Math.tan(pitch), z + Math.sin(a));
      } else {
        const a = Math.atan2(p.z - v.z, p.x - v.x) + race.pan.yaw;
        cam.position.set(v.x, v.y + 3.65, v.z);
        cam.fov = 63;
        cam.lookAt(v.x + Math.cos(a), v.y + 3.65 + Math.tan(race.pan.pitch), v.z + Math.sin(a));
      }
    } else cam.rotateZ(clamp(p.k * d.v * d.v * 0.00064, -0.055, 0.055) + d.steer * 0.014);
    cam.updateProjectionMatrix();
    level.sky.position.copy(cam.position);
    level.water(race.t, wrap(d.s), cam);
    const far = venue.metro
      ? venue.wet
        ? 1400
        : 2980
      : venue.expedition
        ? venue.id === 'seto'
          ? 2950
          : venue.id === 'falls'
            ? 1160
            : 460
        : venue.kansai
          ? 1340
          : venue.hkNew
            ? venue.sea
              ? 1650
              : 1060
            : venue.open
              ? 525
              : venue.wet
                ? 1420
                : 920;
    for (let item of objects)
      item.o.visible = (item.x - p.x) ** 2 + (item.z - p.z) ** 2 < (item.r + far) ** 2;
    actors.forEach((a, i) => a.update(race.all[i], gap(race.all[i].s - d.s), race.t));
    level.mirror?.draw?.(r, cam, p);
    r.render(level.scene, cam);
  }
  return {
    init,
    select,
    ensure,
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
