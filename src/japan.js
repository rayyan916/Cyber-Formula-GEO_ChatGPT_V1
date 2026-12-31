// The driving line in race.js is also the centreline for the pavement, markings,
// lights and roadside structures. Horizontal units and elevations in metres.
import * as T from 'three';
import { venue, point, L, clamp, mix } from './race.js';
import { canvasTex, Batch } from './world.js';
const pi = Math.PI,
  tau = pi * 2,
  vec = (...a) => new T.Vector3(...a);
const basic = (o = {}) => new T.MeshBasicMaterial({ toneMapped: false, side: T.DoubleSide, ...o });
const painted = (map, o) => basic({ map, vertexColors: true, ...o });
let seed = 3351;
function rand() {
  return (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const at = (p, u, y = 0, z = 0) => [p.x - u * p.fz + p.fx * z, p.y + y, p.z + u * p.fx + p.fz * z];
function grad(c, y, b, ...colors) {
  const g = c.createLinearGradient(0, y, 0, b);
  colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k));
  return g;
}
export function strip(batch, a, b, w, color) {
  const A = vec(...a),
    B = vec(...b),
    v = B.clone().sub(A).normalize();
  const u = v
    .clone()
    .cross(Math.abs(v.y) > 0.93 ? vec(1, 0, 0) : vec(0, 1, 0))
    .normalize()
    .multiplyScalar(w * 0.5);
  for (let n of [u, v.clone().cross(u)])
    batch.quad(
      A.clone().add(n).toArray(),
      A.clone().sub(n).toArray(),
      B.clone().sub(n).toArray(),
      B.clone().add(n).toArray(),
      color,
    );
}
export function skyDome(scene, night) {
  const sky = new T.Mesh(
    new T.SphereGeometry(4600, 72, 40),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { night: { value: night } },
      vertexShader:
        'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform bool night;
  float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
  float n(vec2 p){vec2 i=floor(p),s=fract(p); s=s*s*(3.-2.*s);return mix(mix(hash(i),hash(i+vec2(1.,0.)),s.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),s.x),s.y);}
  void main(){
   vec3 d=normalize(dir);float z=max(0.,d.y);vec2 p=2.*d.xz/(.08+z);
   float cloud=.48*n(p)+.29*n(p*2.4)+.137*n(p*5.6)+.091*n(p*11.);
   vec3 a=night?vec3(.32,.245,.306):vec3(.998,.885,.732);
   vec3 b=night?vec3(.014,.047,.118):vec3(.235,.541,.817);
   vec3 sky=mix(a,b,1.-exp(-(night?7.6:3.82)*z));
   sky+=smoothstep(.32,.78,cloud)*(night?vec3(.047,.063,.098):vec3(.286,.239,.178))*smoothstep(0.,.16,z);
   float glow=max(0.,dot(d,normalize(vec3(.93,.22,.24))));
   if(!night)sky+=vec3(.81,.52,.23)*pow(glow,26.)+vec3(1.1)*pow(glow,700.);
   gl_FragColor=vec4(sky,1.);
  }`,
    }),
  );
  sky.renderOrder = -10;
  scene.add(sky);
  return sky;
}
export function roadSurface(night) {
  const texture = canvasTex(768, 768, (c, w, h) => {
    const img = c.createImageData(w, h);
    for (let x = 0; x < w; x++)
      for (let y = 0; y < h; y++) {
        const i = (y * w + x) * 4,
          u = x / w,
          v = y / h,
          lane = 4 * pi * u;
        const shadow = 9 * Math.pow(Math.sin(lane), 8) + 5 * Math.cos(lane * 2),
          patch = Math.sin(5 * lane + Math.sin(12 * v)) * Math.sin(9 * tau * v + Math.cos(lane));
        const tone =
          (night ? 39 : 93) +
          rand() * 27 -
          17 +
          shadow * 0.54 +
          patch * (night ? 5 : 3) +
          rand() * 8;
        img.data.set([tone * 0.94, tone, tone + (night ? 10 : 4), 255], i);
      }
    c.putImageData(img, 0, 0);
    for (let i = 0; i < 780; i++) {
      c.fillStyle = i % 2 ? '#11213224' : '#aba8a719';
      c.fillRect(rand() * w, rand() * h, 0.55 + rand() * 1.4, rand() * 57);
    }
    for (let x of [20, w - 20]) {
      c.fillStyle = '#11141a62';
      c.fillRect(x, 0, 4, h);
    }
    for (let y of [2, 425]) {
      c.fillStyle = '#0a101544';
      c.fillRect(0, y, w, 2);
    }
    if (night)
      for (let k = 0; k < 22; k++) {
        c.fillStyle = grad(c, 0, h, '#8090a100', '#95a7bc20', '#95a7bc00');
        c.fillRect(w * rand(), 0, 1 + rand() * 4, h);
      }
  });
  texture.anisotropy = 8;
  return painted(texture);
}
// A second camera reflected in the local tangent plane and clipped at the road.
export function rainMirror(road, scene) {
  const target = new T.WebGLRenderTarget(480, 245, { depthBuffer: true }),
    view = new T.PerspectiveCamera(),
    projection = new T.Matrix4();
  const uniforms = { tPuddle: { value: target.texture }, wetProj: { value: projection } };
  road.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader =
      'uniform mat4 wetProj; varying vec4 puddle;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
      puddle=wetProj*modelMatrix*vec4(transformed,1.);`,
      );
    s.fragmentShader =
      'uniform sampler2D tPuddle; varying vec4 puddle;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   vec2 uv=puddle.xy/puddle.w*.5+.5;
   vec2 gravel=texture2D(map,vMapUv*vec2(1.3,2.14)).rb;
   float lines=sin(vMapUv.x*131.)*sin(vMapUv.y*18.+sin(vMapUv.x*81.));
   uv+=vec2(lines*.0016,(gravel.r-.014)*.86+lines*.002);
   vec3 reflected=texture2D(tPuddle,uv).rgb;
   reflected=reflected*.57+.215*(texture2D(tPuddle,uv+vec2(.001,.011)).rgb+texture2D(tPuddle,uv-vec2(.001,.011)).rgb);
   float off=smoothstep(.0,.06,uv.x)*smoothstep(.0,.06,1.-uv.x)*smoothstep(.0,.08,uv.y)*smoothstep(.0,.08,1.-uv.y);
   outgoingLight+=reflected*off*(.246+.069*lines);
   #include <opaque_fragment>`,
      );
  };
  return {
    draw(renderer, cam, p) {
      cam.updateMatrixWorld(true);
      const n = vec(-p.slope * p.fx, 1, -p.slope * p.fz).normalize(),
        plane = new T.Plane(n, -n.dot(vec(p.x, p.y, p.z)));
      const mirror = (v) => v.addScaledVector(n, -2 * plane.distanceToPoint(v));
      view.copy(cam);
      view.position.copy(mirror(cam.position.clone()));
      view.up.set(0, 1, 0).applyQuaternion(cam.quaternion).reflect(n);
      view.lookAt(mirror(cam.getWorldDirection(vec()).add(cam.position)));
      view.updateMatrixWorld(true);
      projection.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse);
      plane.applyMatrix4(view.matrixWorldInverse);
      const clip = new T.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant),
        e = view.projectionMatrix.elements;
      const q = new T.Vector4(
        (Math.sign(clip.x) + e[8]) / e[0],
        (Math.sign(clip.y) + e[9]) / e[5],
        -1,
        (1 + e[10]) / e[14],
      );
      clip.multiplyScalar(2 / clip.dot(q));
      e[2] = clip.x;
      e[6] = clip.y;
      e[10] = clip.z + 1;
      e[14] = clip.w;
      road.visible = false;
      try {
        renderer.setRenderTarget(target);
        renderer.render(scene, view);
      } finally {
        renderer.setRenderTarget(null);
        road.visible = true;
      }
    },
    dispose() {
      target.dispose();
    },
  };
}
function fillBuildings(scene, flat, night) {
  const maps = Array.from({ length: 4 }, (_, k) =>
      painted(
        canvasTex(384, 512, (c, w, h) => {
          const wall = night
            ? ['#202a42', '#2d3451', '#2b2d40', '#282b41'][k]
            : ['#b6aea2', '#ebe1cb', '#b1ac9c', '#c6bdad'][k];
          c.fillStyle = wall;
          c.fillRect(0, 0, w, h);
          const xstep = k === 1 ? 32 : k === 3 ? 48 : 24;
          for (let y = 0; y < h; y += 32) {
            c.fillStyle = night ? '#0b1123' : '#4a4541';
            c.fillRect(0, y, w, 3);
            for (let x = 0; x < w; x += xstep) {
              const on = rand() < 0.38 + k * 0.05;
              c.fillStyle = night
                ? on
                  ? ['#d2e6ff', '#ffdfae', '#c6d9f8', '#fff2d3'][Math.floor(rand() * 4)]
                  : '#10182b'
                : '#34424a';
              const a = k % 2 ? 4 : 1,
                ww = xstep - 2 * a;
              c.fillRect(x + a, y + 5, ww, 19);
              c.fillStyle = night
                ? '#0b173975'
                : ['#30433e6b', '#9aafa74e', '#5584a05e', '#79533775'][k];
              c.fillRect(x + a, y + 8, ww, 16);
              c.fillStyle = night ? '#0b1631ae' : '#726d66';
              c.fillRect(x + xstep / 2, y + 5, 2, 19);
              if (k === 3 || !night) {
                c.fillStyle = night ? '#121c31' : '#655e52';
                c.fillRect(x, y + 22, xstep, 5);
                c.fillStyle = night ? '#374357' : '#d7cec0';
                c.fillRect(x, y + 22, xstep, 1.8);
              }
              if (on && rand() > 0.4) {
                c.fillStyle = '#283548aa';
                c.fillRect(x + a, y + 14, ww * rand(), 10);
              }
            }
          }
        }),
      ),
    ),
    batches = new Map();
  for (let [x, z, w, d, angle, h, base] of venue.data.buildings) {
    const code = Math.floor(x / 360) + Math.floor(z / 360) * 1000;
    if (!batches.has(code))
      batches.set(
        code,
        Array.from({ length: 5 }, () => new Batch()),
      );
    const bs = batches.get(code),
      m = bs[Math.floor(rand() * 4)],
      roof = bs[4];
    let a = (angle * pi) / 180,
      co = Math.cos(a),
      si = Math.sin(a),
      bottom = base - (night ? 2 : 7),
      y = base + h;
    const pts = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) => [
      x + (u * co * w) / 2 - (v * si * d) / 2,
      z + (u * si * w) / 2 + (v * co * d) / 2,
    ]);
    for (let j = 0; j < 4; j++) {
      m.wall(
        ...pts[j],
        ...pts[(j + 1) % 4],
        bottom,
        y,
        night ? 0x8597b6 : 0x969084,
        (j % 2 ? d : w) / 24,
        (y - bottom) / 53,
        night ? 0xffffff : 0xf9f6e9,
      );
      if (!night)
        roof.wall(...pts[j], ...pts[(j + 1) % 4], bottom - 95, bottom, 0x49453f, 1, 1, 0x79736a);
    }
    roof.quad(...pts.map(([x, z]) => [x, y, z]), night ? 0x21283e : 0x54483c);
    if (night && h > 53) {
      roof.block([x, y, z], w * 0.26, 3, d * 0.4, 0x29324d);
      roof.block([x, y + 3, z], 0.98, 1.24, 0.98, 0xff3349);
    }
    if (!night && h < 14) {
      const top1 = [(pts[0][0] + pts[3][0]) / 2, y + 1.75, (pts[0][1] + pts[3][1]) / 2],
        top2 = [(pts[1][0] + pts[2][0]) / 2, y + 1.75, (pts[1][1] + pts[2][1]) / 2];
      for (let j of [0, 2])
        roof.quad(
          [pts[j][0], y, pts[j][1]],
          [pts[j + 1][0], y, pts[j + 1][1]],
          j ? top1 : top2,
          j ? top2 : top1,
          0x333e49,
          1,
          1,
          0,
          0,
          0x6a737c,
        );
    }
  }
  for (const bs of batches.values())
    for (let j = 0; j < 5; j++) bs[j].draw(scene, j === 4 ? flat : maps[j]);
}
function plateau(scene, poly, y, color) {
  const shape = new T.Shape(poly.map(([x, z]) => new T.Vector2(x, -z)));
  const mesh = new T.Mesh(new T.ShapeGeometry(shape), basic({ color }));
  mesh.rotation.x = -pi / 2;
  mesh.position.y = y;
  mesh.userData.moving = true;
  scene.add(mesh);
  return mesh;
}
// Keep the road corridor free from nearby switchbacks and unrelated flyovers.
function clearance() {
  const cells = new Map(),
    key = (x, z) => Math.floor(x / 24) + Math.floor(z / 24) * 2048;
  for (let s = -80; s < L + 64; s += 3) {
    const p = point(s),
      id = key(p.x, p.z);
    if (!cells.has(id)) cells.set(id, []);
    cells.get(id).push(p);
  }
  return ([x, y, z], padding) => {
    const id = key(x, z);
    for (let j of [-2048, 0, 2048])
      for (let i = -1; i <= 1; i++) {
        const points = cells.get(id + j + i);
        if (points)
          for (let p of points)
            if ((p.x - x) ** 2 + (p.z - z) ** 2 < (p.w + padding) ** 2) return false;
      }
    return true;
  };
}
function terrain(scene, flat) {
  const d = venue.data,
    [left, top, n, m, step, ht] = d.terrain,
    surface = ht.slice();
  for (let s = -86; s < L + 66; s += 2) {
    const p = point(s);
    for (const offset of [-9, 0, 9]) {
      const u = Math.floor((p.x - offset * p.fz - left) / step),
        v = Math.floor((p.z + offset * p.fx - top) / step),
        k = v * n + u;
      for (let t of [k, k + 1, k + n, k + n + 1]) surface[t] = Math.min(surface[t], p.y - 2.2);
    }
  }
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i,
        x = left + i * step,
        z = top + j * step;
      if (x > -1450 || z > 4200) continue;
      let inLake = false;
      for (let l = 1; l < d.lake.length; l++) {
        const [x1, z1] = d.lake[l - 1],
          [x2, z2] = d.lake[l];
        if (z1 > z !== z2 > z && x < x1 + ((x2 - x1) * (z - z1)) / (z2 - z1)) inLake = !inLake;
      }
      if (inLake)
        for (const r of [-n, 0, n])
          for (let t of [-1, 0, 1])
            if (k + r + t >= 0 && k + r + t < n * m)
              surface[k + r + t] = Math.min(surface[k + r + t], 721);
    }
  const geo = new T.BufferGeometry(),
    pos = [],
    color = [],
    idx = [];
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      let k = j * n + i,
        y = surface[k];
      pos.push(left + i * step, y, top + j * step);
      let tone = clamp(0.72 + ((ht[k - 1] ?? y) - y) / 138 + rand() * 0.135, 0.38, 1.32);
      color.push(0.087 * tone, 0.201 * tone, 0.112 * tone);
      if (i && j) idx.push(k, k - 1, k - n, k - n, k - n - 1, k - 1);
    }
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.setIndex(idx);
  const surfaceMat = flat.clone();
  surfaceMat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 geoPt;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
    geoPt=position;`,
      );
    s.fragmentShader =
      'varying vec3 geoPt;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec2 fields=geoPt.xz*.089+geoPt.y*.05;
    float twig=sin(fields.x*5.48+sin(fields.y*3.57))*sin(fields.y*7.47+cos(fields.x*4.9));
    outgoingLight*=.83+.14*twig+.15*sin(fields.x)*sin(fields.y);
    #include <opaque_fragment>`,
      );
  };
  const o = new T.Mesh(geo, surfaceMat);
  o.userData.moving = true;
  scene.add(o);
  const lake = plateau(scene, d.lake, 723.4, 0x376a85);
  lake.material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float water=.18*sin(gl_FragCoord.y*2.7+sin(gl_FragCoord.x*.087))+.21*sin(gl_FragCoord.y*.94+sin(gl_FragCoord.x*.18));
 outgoingLight+=vec3(.056,.136,.18)*(.95+water+water*water*4.);
 #include <opaque_fragment>`,
    );
  };
  const torii = new Batch(),
    [x, z] = d.torii;
  for (let sign of [-1, 1]) torii.block([x + 4.3 * sign, 723.4, z], 0.97, 12, 1, 0xb7381b);
  torii.block([x, 732.6, z], 13.7, 0.78, 0.75, 0xb5381a);
  torii.block([x, 734.5, z], 14.8, 0.87, 1.31, 0xb5381a);
  torii.block([x, 735.35, z], 15.64, 0.49, 1.53, 0x152320);
  torii.draw(scene, flat);
}
function bay(scene, flat, clear) {
  // Only the sunken section of the C1 passes below the shoreline.
  const trench = canvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'white';
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.lineWidth = 13;
    c.beginPath();
    for (let s = 3700; s < 6780; s += 3) {
      const p = point(s);
      if (p.y < 2.75) c.lineTo((p.x + 2700) / 3, (p.z + 3650) / 3);
      else c.moveTo((p.x + 2700) / 3, (p.z + 3650) / 3);
    }
    c.stroke();
  });
  trench.wrapT = trench.wrapS = T.ClampToEdgeWrapping;
  function carve(material) {
    const before = material.onBeforeCompile.bind(material);
    material.onBeforeCompile = (s) => {
      before(s);
      s.uniforms.tCut = { value: trench };
      s.vertexShader =
        'varying vec2 vCut;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
      vCut=((modelMatrix*vec4(transformed,1.)).xz+vec2(2700.,3650.))/3072.;vCut.y=1.-vCut.y;`,
        );
      s.fragmentShader =
        'varying vec2 vCut; uniform sampler2D tCut;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `if(texture2D(tCut,vCut).r>.21)discard;
    #include <opaque_fragment>`,
        );
    };
    material.customProgramCacheKey = () => material.color.getHexString() + 'trench';
  }
  const sea = new T.Mesh(new T.PlaneGeometry(18200, 18200), basic({ color: 0x0e2842 }));
  sea.rotation.x = -pi / 2;
  sea.userData.moving = true;
  scene.add(sea);
  sea.material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float f=sin(gl_FragCoord.x*.068+sin(gl_FragCoord.y*1.63));
   outgoingLight+=.064*vec3(.46,.77,1.)*f*f*f*f;
   #include <opaque_fragment>`,
    );
  };
  carve(sea.material);
  for (const a of venue.data.land) {
    const points = [];
    for (let i = 0; i < a.length; i += 2) points.push([a[i], a[i + 1]]);
    carve(plateau(scene, points, 1.95, 0x151d2a).material);
  }
  const beams = new Map();
  for (const [layer, pts] of venue.data.elevated) {
    for (let j = 0; j + 3 < pts.length; j += 2) {
      let x = pts[j],
        z = pts[j + 1],
        u = pts[j + 2],
        v = pts[j + 3],
        len = Math.hypot(x - u, z - v);
      if (len < 1 || len > 460) continue;
      const steps = Math.ceil(len / 16),
        a = ((v - z) * 4.4) / len,
        b = ((x - u) * 4.4) / len;
      const y = 6.5 + Math.max(0, layer) * 3.6;
      for (let n = 0; n < steps; n++) {
        let cx = mix(x, u, n / steps),
          cz = mix(z, v, n / steps),
          ex = mix(x, u, (n + 1) / steps),
          ez = mix(z, v, (n + 1) / steps);
        if (!clear([cx, 0, cz], 9.5) || !clear([ex, 0, ez], 9.5)) continue;
        let key = Math.floor(cx / 380) + Math.floor(cz / 380) * 1024;
        if (!beams.has(key)) beams.set(key, new Batch());
        let g = beams.get(key);
        g.quad(
          [cx + a, y, cz + b],
          [cx - a, y, cz - b],
          [ex - a, y, ez - b],
          [ex + a, y, ez + b],
          0x252d40,
        );
        for (let t of [-1, 1])
          g.wall(
            cx + t * a,
            cz + t * b,
            ex + t * a,
            ez + t * b,
            y - 2,
            y + 0.9,
            0x202c44,
            1,
            1,
            0x858da3,
          );
        if (n % 3 === 0) g.block([cx, 0.5, cz], 2, y - 1, 2, 0x353d4c);
      }
    }
  }
  for (const a of beams.values()) a.draw(scene, flat);
  return trench;
}
function landmarks(scene, flat) {
  const b = new Batch(),
    base = point(741);
  const P = (s, u, y) => [
    base.x + base.fx * (s - 741) - u * base.fz,
    y,
    base.z + base.fz * (s - 741) + u * base.fx,
  ];
  for (const sign of [-1, 1]) {
    for (const s of [456, 1026]) {
      b.block(P(s, sign * 13.7, 0), 5.7, 126, 6.3, sign === 1 ? 0xdedbf4 : 0xf7ecff);
      for (const u of [-1, 1])
        strip(
          b,
          P(s - 3.27, sign * 13.7 + u * 1.27, 5),
          P(s - 3.27, sign * 13.7 + u * 1.27, 126.5),
          0.68,
          0xffffff,
        );
      b.block(P(s, sign * 13.7, 126), 1.25, 2, 1.4, 0xff2438);
      if (sign > 0)
        for (const y of [35, 91, 119]) {
          strip(b, P(s, -14, y), P(s, 14, y), y === 119 ? 5.15 : 3.15, 0xc7c8db);
          strip(b, P(s - 1.9, -14, y - 0.77), P(s - 1.9, 14, y - 0.77), 0.66, 0xffffff);
        }
      strip(b, P(s, sign * 13, 111), P(s, sign * 7, 119), 2.5, 0xe0e5f4);
      strip(b, P(s, sign * 13, 84), P(s, sign * 6, 91), 1.9, 0xebe5fa);
    }
    const curve = (s) =>
      s < 456
        ? 65 + (60 * (s - 250)) / 206
        : s > 1026
          ? 125 - ((s - 1026) * 60) / 206
          : 70 + 55 * ((s - 741) / 285) ** 2;
    for (let s = 254, j = 0; s < 1230; s += 8, j++) {
      const u = sign * 11.8,
        y = curve(s);
      strip(b, P(s, u, y), P(s + 8, u, curve(s + 8)), 0.88, 0x8e9cba);
      if (!(j % 2)) {
        strip(b, P(s, u, point(s).y), P(s, u, y), 0.21, 0xa8b0ce);
        b.block(P(s, u, y + 0.41), 0.83, 0.84, 0.87, [0x51f9cd, 0xfaffff, 0xff434b][j % 3]);
      }
    }
  }
  b.draw(scene, flat).userData.moving = true;
  const [x, z] = venue.data.tower,
    tower = new Batch();
  const square = (i, r, h) => [
    x + Math.sin(pi * 0.25 + i * pi * 0.5) * r * 1.414,
    14 + h,
    z + Math.cos(pi * 0.25 + i * pi * 0.5) * r * 1.414,
  ];
  const w = (h) => 2.1 + 41 * Math.exp(-h / 73) - 0.004 * h;
  for (let h = 0; h < 250; h += 10)
    for (let k = 0; k < 4; k++) {
      let a = square(k, w(h), h),
        b = square(k + 1, w(h), h),
        c = square(k + 1, w(h + 10), h + 10),
        d = square(k, w(h + 10), h + 10);
      const col = h > 165 && Math.floor(h / 20) % 2 ? 0xffebbd : 0xff6d1e;
      strip(tower, a, b, 1.5, col);
      strip(tower, a, d, 2.35, col);
      strip(tower, a, c, 1.1, 0xff9b3a);
      strip(tower, b, d, 1.2, col);
    }
  for (const [h, wid] of [
    [143, 31],
    [245, 14],
  ]) {
    tower.block([x, h + 14, z], wid, 10, wid, 0xff8543);
    tower.block([x, h + 17, z], wid + 1, 3, wid + 1, 0xffdfab);
  }
  for (let j = 0; j < 9; j++)
    tower.block(
      [x, 264 + j * 9.23, z],
      4 - j * 0.31,
      9.35,
      4 - j * 0.31,
      j % 2 ? 0xfff5cf : 0xfe5635,
    );
  tower.draw(scene, basic({ vertexColors: true, fog: false })).userData.moving = true;
}
function pineAtlas() {
  return canvasTex(1024, 512, (c, w, h) => {
    for (let k = 0; k < 4; k++) {
      c.save();
      c.translate(k * 256 + 128, 506);
      c.fillStyle = '#493e30';
      c.fillRect(-6, -395, 12, 402);
      const conifer = k < 2;
      for (let j = 0; j < 78; j++) {
        const t = 1 - j / 78,
          y = -498 + t * (conifer ? 428 : 355),
          rad = conifer ? 10 + t * 95 : 18 + Math.sqrt(t * (1 - t)) * 157;
        for (let sg of [-1, 1]) {
          const dx = sg * rad * (0.47 + 0.53 * rand()),
            light = rand() > 0.5;
          c.fillStyle = k % 2 ? (light ? '#304935' : '#1b392b') : light ? '#325635' : '#224136';
          c.beginPath();
          c.moveTo(0, y - 14);
          c.lineTo(dx, y + rad * 0.38);
          c.lineTo(0, y + 23);
          c.fill();
          for (let q = 0; q < 15; q++) {
            const r = rand(),
              col = rand() + 0.35 * (1 - t) + 0.15 * sg;
            c.fillStyle = (
              k % 2
                ? ['#102f29', '#213f32', '#2e563d', '#40664b', '#7d9055']
                : ['#143627', '#2c4b24', '#4d7035', '#6a8b43', '#97a75c']
            )[clamp(Math.floor(col * 3.4), 0, 4)];
            c.beginPath();
            c.ellipse(
              dx * r,
              y + rad * 0.38 * r + rand() * 13,
              (conifer ? 3 : 5) + rand() * 8,
              (conifer ? 2 : 3) + rand() * 6,
              rand() * 3,
              0,
              tau,
            );
            c.fill();
          }
        }
      }
      c.restore();
    }
  });
}
function trees(batch, x, y, z, height, kind) {
  let a = rand() * pi;
  for (let j = 0; j < 2; j++) {
    const dx = Math.cos(a) * height * 0.26,
      dz = Math.sin(a) * height * 0.26;
    batch.quad(
      [x - dx, y, z - dz],
      [x + dx, y, z + dz],
      [x + dx, y + height, z + dz],
      [x - dx, y + height, z - dz],
      0x838992,
      0.247,
      0.99,
      kind * 0.25 + 0.001,
      0.002,
      0xffffff,
    );
    a += pi / 2;
  }
}
function glowMap() {
  return canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 1, 64, 64, 61);
    for (const [s, k] of [
      [0, '#ffffffff'],
      [0.1, '#fff4cbcc'],
      [0.33, '#ffc88950'],
      [1, '#eeac6200'],
    ])
      g.addColorStop(s, k);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
function signTex(jp, en, night, gate = false, ad = 0) {
  return basic({
    map: canvasTex(768, 192, (c, w, h) => {
      c.fillStyle = gate
        ? '#0d192c'
        : ad
          ? ['', '#dd2639', '#1457a0', '#fff2b3', '#722563', '#1f789c'][ad]
          : night
            ? '#047454'
            : '#195995';
      c.fillRect(0, 0, w, h);
      c.fillStyle = ad === 3 ? '#212544' : '#f6fbff';
      c.strokeStyle = gate ? '#ff6722' : '#e5f7f3';
      c.lineWidth = 6;
      c.strokeRect(6, 6, w - 12, h - 12);
      c.textAlign = 'center';
      c.font = 'bold 83px Han, sans-serif';
      c.fillText(jp, w / 2, 93, w - 167);
      c.font = 'bold 51px Barlow, Han, sans-serif';
      c.fillText(en, w / 2, 158, w - 163);
      if (gate) {
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 4; k++)
            if ((k + j) % 2 === 0)
              for (let x of [20, w - 79]) c.fillRect(x + 15 * j, 66 + 15 * k, 15, 15);
      } else if (!ad) {
        c.font = 'bold 90px Han';
        c.fillText('↑', 65, 123);
        c.fillText('↑', w - 65, 123);
      }
    }),
  });
}
function signs(scene, flat, night) {
  const labels = night
    ? [
        [0, '台場　GEO', 'TOKYO  BAY'],
        [208, '芝浦　銀座', '11    Shibaura    Ginza'],
        [1520, '浜崎橋　銀座', 'C1   Hamazakibashi'],
        [2840, '汐留　銀座', 'Shiodome    Ginza'],
        [3750, '銀座　京橋', 'Ginza    Kyobashi'],
        [5810, '江戸橋', 'Edobashi JCT'],
        [6550, '箱崎　湾岸線', '6   Hakozaki'],
        [7370, '深川　辰巳', '9   Fukagawa'],
        [9400, '木場　湾岸線', 'Kiba    Bayshore'],
        [12020, '辰巳　横浜', 'Tatsumi   Yokohama'],
        [12850, '有明　台場', 'B    Ariake'],
        [14770, '台場　芝浦', '11   Daiba    Shibaura'],
        [16210, 'レインボーブリッジ', 'Rainbow Bridge'],
      ]
    : [
        [0, '箱根湯本', 'HAKONE   •   START'],
        [354, '宮ノ下　芦ノ湖', 'Miyanoshita    Ashinoko'],
        [1700, '大平台', 'Ohiradai'],
        [3300, '連続カーブ注意', 'SHARP BENDS'],
        [5430, '宮ノ下　箱根', 'Miyanoshita   Hakone'],
        [6610, '小涌谷　元箱根', 'Kowakidani'],
        [8620, '芦之湯', 'Ashinoyu'],
        [11700, '元箱根　芦ノ湖', 'Moto-Hakone'],
        [venue.data.summit, '国道１号最高地点', '874 m'],
        [14900, '芦ノ湖　元箱根', 'Lake Ashi'],
        [L, '芦ノ湖', 'FINISH   •   LAKE ASHI'],
      ];
  for (let [s, j, e] of labels) {
    const p = point(s),
      gate = !s || s === L,
      width = gate ? 2 * p.w : night ? 9.3 : 7.45,
      h = gate ? 2.04 : night ? 2.24 : 1.96;
    const b = new Batch(),
      u = gate ? 0 : -0.56,
      hi = gate ? 7.6 : 6.7;
    b.quad(
      at(p, u - width / 2, hi - h / 2),
      at(p, u + width / 2, hi - h / 2),
      at(p, u + width / 2, hi + h / 2),
      at(p, u - width / 2, hi + h / 2),
      0xffffff,
    );
    b.draw(scene, signTex(j, e, night, gate));
    const frame = new Batch();
    for (const sign of [-1, 1]) {
      const x = (p.w + 0.32) * sign;
      strip(frame, at(p, x), at(p, x, hi + 1.25), 0.29, 0x849096);
    }
    for (let y of [hi - 0.74, hi + 0.74])
      strip(frame, at(p, -p.w - 0.36, y, 0.31), at(p, p.w + 0.36, y, 0.31), 0.21, 0x687487);
    if (gate)
      for (let k = 0; k < 18; k++)
        for (let i = -1; i <= 1; i++) {
          const a = p.w * (k / 9 - 1),
            b = a + p.w / 9,
            z = i * 0.42;
          frame.quad(
            at(p, a, 0.042, z),
            at(p, b, 0.042, z),
            at(p, b, 0.042, z + 0.42),
            at(p, a, 0.042, z + 0.42),
            (k + i) % 2 ? 0xe1e3dd : 0x0a111d,
          );
        }
    frame.draw(scene, flat);
  }
  const ads = night
    ? [
        ['東京高速', 'TOKYO  EXPRESS'],
        ['光電工業', 'HIKARI'],
        ['湾岸ホテル', 'BAY HOTEL'],
        ['東京モーター', 'MOTOR SPORT'],
        ['海風通信', 'UMIKAZE'],
      ]
    : [
        ['箱根湯本駅', 'HAKONE-YUMOTO'],
        ['温泉旅館', 'ONSEN'],
        ['箱根温泉', 'HAKONE'],
        ['芦ノ湖', 'MOTO-HAKONE'],
      ];
  const banners = ads.map(([j, e], i) => signTex(j, e, night, false, i + 1));
  const where = night
    ? [
        1890, 2270, 2710, 3180, 3480, 3680, 4010, 4570, 4770, 5520, 5980, 6390, 6650, 7280, 8060,
        9370, 9930, 11700, 14040, 15160, 16590,
      ]
    : [60, 285, 592, 6030, 6260, 7220, 8720, 12100, 16250];
  for (let [i, s] of where.entries()) {
    const p = point(s),
      side = i % 2 ? -1 : 1,
      w = night ? 9 : 3.1,
      y = night ? rand() * 8 + 5 : 3.23,
      x = side * (night ? 16 + rand() * 8 : 8.7);
    const b = new Batch(),
      f = new Batch();
    b.quad(
      at(p, x - w / 2, y, (-side * w) / 3),
      at(p, x + w / 2, y, (side * w) / 3),
      at(p, x + w / 2, y + w * 0.36, (side * w) / 3),
      at(p, x - w / 2, y + w * 0.36, (-side * w) / 3),
      0xffffff,
    );
    b.draw(scene, banners[night ? i % 5 : i === 0 ? 0 : i === where.length - 1 ? 3 : 1 + (i % 2)]);
    strip(f, at(p, x, night ? -12 : -2, 1), at(p, x, y + 1, 1), 0.26, 0x424859);
    f.draw(scene, flat);
  }
}
function stoneMap() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#38413b';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++)
      for (let j = -1; j < 7; j++) {
        const t = 73 + rand() * 42;
        c.fillStyle = 'rgb(' + t + ',' + (t + 6) + ',' + (t - 6) + ')';
        c.fillRect((j + (i % 2) * 0.5) * 85.33, i * 51.2, 81, 48);
        c.fillStyle = '#c5ccc244';
        c.fillRect((j + (i % 2) * 0.5) * 85.33, i * 51.2, 80, 3);
      }
    for (let i = 0; i < 26000; i++) {
      c.fillStyle = rand() < 0.5 ? '#07111836' : '#fffffa1c';
      c.fillRect(rand() * w, rand() * h, 2, 3);
    }
  });
}
function mirrorMap() {
  return canvasTex(128, 128, (c, w, h) => {
    c.beginPath();
    c.arc(64, 64, 63, 0, tau);
    c.fillStyle = '#ed6c1b';
    c.fill();
    c.beginPath();
    c.arc(64, 64, 56, 0, tau);
    c.clip();
    c.fillStyle = grad(c, 0, 128, '#6290ae', '#feedd5', '#487044', '#192d1b');
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#818681';
    c.beginPath();
    c.moveTo(10, 124);
    c.lineTo(64, 71);
    c.lineTo(71, 71);
    c.lineTo(119, 124);
    c.fill();
    c.fillStyle = '#ffffffa2';
    c.beginPath();
    c.ellipse(38, 36, 26, 10, -0.63, 0, tau);
    c.fill();
  });
}
function ribbon(scene, flat, night, road, clear) {
  const glows = night
    ? painted(glowMap(), { transparent: true, blending: T.AdditiveBlending, depthWrite: false })
    : null;
  const bark = night ? null : painted(pineAtlas(), { alphaTest: 0.47 }),
    rock = night ? null : painted(stoneMap());
  const mirror = night ? null : painted(mirrorMap(), { alphaTest: 0.3 });
  const n = Math.ceil(L / (night ? 5 : 3.9)),
    d = L / n,
    begin = night ? 0 : -18,
    end = n + (night ? 0 : 14);
  let lastMirror = -50,
    treeIndex = 0;
  const tunnels = night ? venue.data.tunnels : [];
  for (let start = begin; start < end; start += 52) {
    const a = new Batch(),
      b = new Batch(),
      g = new Batch(),
      foliage = new Batch(),
      stones = new Batch(),
      mirrors = new Batch();
    for (let i = start; i < Math.min(start + 52, end); i++) {
      const s = i * d,
        p = point(s),
        q = point(s + d),
        w = p.w,
        W = q.w,
        A = (x, y = 0, z = 0) => at(p, x, y, z),
        B = (x, y = 0) => at(q, x, y);
      const line = (x, y, X, Y, col, endCol = col) =>
        b.quad(A(x, y), A(X, Y), B(X, Y), B(x, y), col, 1, 1, 0, 0, endCol);
      const tunnel = night && tunnels.some(([l, u]) => s >= l - 12 && s < u + 3);
      const lamp = i % 6 === 0;
      const shade = night
        ? tunnel
          ? 0xd2aa94
          : lamp
            ? 0xe4e1ff
            : 0xa7b4d2
        : s < 880 || s > L - 550
          ? 0xfff1db
          : i % 19 < 4
            ? 0xb9c4ba
            : 0xefe4ce;
      a.quad(A(-w), A(w), B(W), B(-W), shade, 1, d / 18, 0, s / 18);
      if (night) {
        if (i % 3 !== 0)
          for (let l of [-2.56, 2.56]) line(l - 0.093, 0.018, l + 0.093, 0.018, 0xf1f5f2);
        if (tunnel) {
          line(-w - 1, 7.7, w + 1, 7.7, 0x262539);
          for (let k of [-1, 1]) {
            line(k * (w + 0.75), 0, k * (w + 0.75), 7.8, 0x886f61, 0x353245);
            line(k * (w + 0.7), 3, k * (w + 0.7), 3.42, 0xd79247);
            line(k * (w - 0.84), 7.55, k * (w - 1.3), 7.55, 0xfff4d2);
          }
        }
        if (!(i % 8) && !tunnel && s > 1240 && p.y > 2.8)
          b.block(A(0, -p.y), 3.3, Math.max(0.16, p.y - 0.74), 3.2, 0x3b4758);
        if (s > 286 && s < 1145) line(-13, -1.5, 13, -1.5, 0x515a68);
      } else {
        if (Math.abs(p.k) > 0.018 || i % 3 !== 0)
          line(-0.075, 0.018, 0.075, 0.018, Math.abs(p.k) > 0.009 ? 0xed942b : 0xfffae6);
        if (Math.abs(p.k) > 0.022 && i % 4 === 0)
          for (let k of [-1, 1])
            b.quad(
              A(k * 2, 0.026),
              A(k * (w - 0.6), 0.026),
              A(k * (w - 0.6), 0.026, 0.32),
              A(k * 2, 0.026, 0.32),
              0xe7c38d,
            );
      }
      for (let side of [-1, 1]) {
        const H = w * side,
          K = W * side;
        b.quad(
          A(H - side * 0.51, 0.023),
          A(H - side * 0.36, 0.023),
          B(K - side * 0.36, 0.023),
          B(K - side * 0.51, 0.023),
          night ? 0xe1dcd4 : 0xefece1,
        );
        if (night) {
          b.quad(A(H, -1.65), B(K, -1.65), B(K, 1.1), A(H, 1.1), 0x35374b, 1, 1, 0, 0, 0x8895ae);
          line(H, 1.11, H + side * 0.5, 1.11, 0x9da8c2);
          if (!tunnel) {
            if (p.y < 3.5)
              line(
                H + side * 0.53,
                0.4,
                H + side * 0.53,
                Math.max(1.15, 2.09 - p.y),
                0x505365,
                0x2f3248,
              );
            line(H + side * 0.28, 1.38, H + side * 0.28, 1.47, 0x9eabc1);
            strip(b, A(H + 0.28 * side, 1.09), A(H + 0.28 * side, 1.49), 0.082, 0x84909f);
            if (lamp) {
              const pole = H + side * 0.31;
              strip(b, A(pole, 0.7), A(pole, 8.23), 0.156, 0x788498);
              strip(b, A(pole, 8.23), A(pole - side * 1.59, 8.74), 0.141, 0x9ba1b7);
              const x = pole - side * 1.93;
              b.block(A(x, 8.56), 0.97, 0.22, 0.84, 0xffefbe);
              g.quad(
                A(x + 2.8, 5.7),
                A(x - 2.8, 5.7),
                A(x - 2.8, 11.3),
                A(x + 2.8, 11.3),
                0xffcb86,
              );
              g.quad(
                A(x - 4.8, 0.036, -9),
                A(x + 4.8, 0.036, -9),
                A(x + 4.8, 0.036, 9),
                A(x - 4.8, 0.036, 9),
                0x694d2e,
              );
            }
          }
          if (!(i % 2))
            b.block(A(H - 0.034 * side, 0.79), 0.135, 0.23, 0.17, side === 1 ? 0xffaa46 : 0xe4eeff);
          if (Math.abs(p.k) > 0.0042 && Math.sign(p.k) !== side) {
            for (let u = 0; u < 4; u++) {
              const z = ((u + 0.5) * d) / 4;
              b.quad(
                A(H - side * 0.09, 0.21, z - 0.36),
                A(H - side * 0.09, 0.21, z - 0.04),
                A(H - side * 0.09, 1, z + 0.44),
                A(H - side * 0.09, 1, z + 0.12),
                0xff5e2d,
              );
            }
          }
        } else {
          const idx = clamp(Math.floor(s / 16.05), 0, venue.data.sides[0].length - 1);
          const bank = venue.data.sides[side < 0 ? 0 : 1][idx],
            lakeside = s > L - 560 && side === 1;
          const village =
            s < 730 || (s > 5700 && s < 6570) || (s > 7320 && s < 8100) || s > L - 535;
          const retaining = bank > 3 && !village && !lakeside;
          const rise = retaining ? clamp(bank * 0.47, 1.55, 6.8) : 0;
          const y = lakeside ? -19 : clamp(bank, -17, 18);
          const near = H + side * 1.16;
          b.quad(
            A(H, -0.01),
            A(near, -0.01),
            B(near, -0.01),
            B(K, -0.01),
            village ? 0x96958a : 0x71745e,
          );
          b.quad(A(near, -0.06), B(near, -0.06), B(near, -28), A(near, -28), 0x394d35);
          let ext = lakeside ? 15 : 36;
          for (let t = 4; t <= ext + 1; t += 3) {
            if (!clear(A(H + side * t), 2.1) || !clear(B(K + side * t), 2.1)) {
              ext = Math.max(1.4, t - 4);
              break;
            }
          }
          const farH = lakeside ? -16 : rise + (y - rise) * (ext / 36);
          b.quad(
            A(near, rise - 0.12),
            A(H + side * ext, farH),
            B(K + side * ext, farH),
            B(near, rise - 0.12),
            lakeside ? 0x565948 : 0x475d37,
          );
          if (!lakeside)
            b.quad(
              A(H + side * ext, farH),
              A(H + side * ext, farH - 36),
              B(K + side * ext, farH - 36),
              B(K + side * ext, farH),
              0x385239,
            );
          if (retaining)
            stones.quad(
              A(near, -0.1),
              B(near, -0.1),
              B(near + 0.26 * rise * side, rise),
              A(near + 0.26 * rise * side, rise),
              0x9aa59c,
              d / 5,
              rise / 5,
              s / 5,
              0,
              0xfff9ee,
            );
          const x = H + side * 0.09;
          strip(b, A(x, 0.005), A(x, 1.03), 0.112, 0x88908d);
          line(H, 0.435, H, 0.85, 0x899491, 0xe2e5de);
          line(H - side * 0.03, 0.54, H - side * 0.03, 0.62, 0xc4cbc6);
          line(H, 0.85, H + side * 0.14, 0.85, 0xededdf);
          if (i % 2 === 0) b.block(A(x, 0.95), 0.135, 0.135, 0.12, 0xff8b13);
          if (Math.abs(p.k) > 0.013 && Math.sign(p.k) !== side && s - lastMirror > 57) {
            lastMirror = s;
            strip(b, A(x, 0), A(x, 2.85), 0.11, 0xe06020);
            mirrors.quad(
              A(x - 0.55, 2.16),
              A(x + 0.55, 2.16),
              A(x + 0.55, 3.26),
              A(x - 0.55, 3.26),
              0xffffff,
            );
          }
          if (village && i % 7 === 0 && side < 0) {
            strip(b, A(near, -0.12), A(near, 8.9), 0.22, 0x555655);
            strip(b, A(near - 1, 8), A(near + 1, 8), 0.115, 0x394449);
            for (let x of [-0.83, 0.57]) {
              const f = point(s + 7 * d);
              strip(b, A(near + x, 8), at(f, near + x, 8), 0.032, 0x383737);
            }
          }
          if (!lakeside) {
            if (!village || i % 4 === 1) {
              let off = 3.9 + rand() * 4;
              if (clear(A(H + side * off), 3.5))
                trees(
                  foliage,
                  ...A(H + side * off, rise - 1.1 + bank * 0.06),
                  8.3 + rand() * 10,
                  treeIndex++ % 4,
                );
            }
            if (village && i % 2 === 0) {
              const r = H + side * (18 + rand() * 12);
              if (clear(A(r), 6.4)) trees(foliage, ...A(r, -3.3), 10 + rand() * 8, treeIndex++ % 4);
            }
            if (Math.abs(p.k) < 0.012 && !village && s < L - 700) {
              for (let row = 0; row < 2; row++) {
                const pos = 13 + rand() * 14;
                if (clear(A(H + side * pos), 5.4))
                  trees(
                    foliage,
                    ...A(H + side * pos, rise + (y - rise) * (pos / 35) - 1.87),
                    12 + rand() * 12,
                    Math.floor(rand() * 4),
                  );
              }
            }
          }
        }
      }
    }
    a.draw(scene, road);
    b.draw(scene, flat);
    if (night) g.draw(scene, glows);
    else {
      foliage.draw(scene, bark);
      stones.draw(scene, rock);
      mirrors.draw(scene, mirror);
    }
  }
}
export function japan(environment) {
  seed = 3351;
  const scene = new T.Scene(),
    night = !!venue.wet,
    flat = basic({ vertexColors: true }),
    sky = skyDome(scene, night),
    road = roadSurface(night),
    clear = clearance();
  scene.background = new T.Color(night ? 0x1e2038 : 0xa5c3d7);
  scene.fog = new T.FogExp2(night ? 0x282945 : 0xc9dbdb, night ? 0.00049 : 0.00178);
  scene.environment = environment;
  scene.environmentIntensity = night ? 0.55 : 1.11;
  const sun = new T.DirectionalLight(night ? 0xc1d4ff : 0xffdfa9, night ? 1.36 : 2.68);
  sun.position.set(1, 0.87, 0.3);
  scene.add(sun);
  scene.add(
    new T.HemisphereLight(
      night ? 0xb8ceff : 0xf6f7ff,
      night ? 0x3e2656 : 0x858067,
      night ? 0.89 : 1.48,
    ),
  );
  let trench;
  if (night) {
    trench = bay(scene, flat, clear);
    landmarks(scene, flat);
  } else terrain(scene, flat);
  fillBuildings(scene, flat, night);
  signs(scene, flat, night);
  ribbon(scene, flat, night, road, clear);
  const mirror = night ? rainMirror(road, scene) : null;
  if (mirror) {
    const free = mirror.dispose;
    mirror.dispose = () => {
      trench.dispose();
      free();
    };
  }
  return { scene, sky, water() {}, mirror, id: venue.id };
}
