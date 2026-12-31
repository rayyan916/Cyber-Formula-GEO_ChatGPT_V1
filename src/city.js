// Geography uses the same local metric axes as the driving and map engines.
// Stream streets by chainage. Limit both the live draw calls and the geometry cache.
import * as T from 'three';
import { point, venue, L, wrap, gap, clamp } from './race.js';
import {
  bank,
  kit,
  bridge,
  tube,
  local,
  between,
  checkNear,
  P,
  plant,
  beam,
  tint,
} from './travel-kit.js';
import { sunlight } from './hk-light.js';
import { skyDome, roadSurface, rainMirror } from './japan.js';
import { cityArt, seed } from './city-art.js';
import { sites } from './city-sites.js';
import { streetSection } from './city-road.js';

function terrain(scene, m) {
  let [X, Z, n, h, d, samples] = venue.data.terrain;
  let yy = samples.map((y) => (venue.wet ? Math.max(-0.8, y - 9) : y < 2 ? -6 : y - 3));
  for (const [x, z, y] of venue.data.center) {
    let j = Math.floor((x - X) / d) + Math.floor((z - Z) / d) * n;
    for (let v of [j, j + 1, j + n, j + n + 1]) yy[v] = Math.min(yy[v], y - 3);
  }
  const q = (x, z) => [X + x * d, yy[x + z * n], Z + z * d];
  for (let u = 0; u < n; u += 18)
    for (let v = 0; v < h; v += 18) {
      const store = bank(),
        b = store.use(m.ground);
      for (let x = u; x < Math.min(n - 1, u + 18); x++)
        for (let z = v; z < Math.min(h - 1, v + 18); z++) {
          let a = q(x, z),
            c = q(x + 1, z),
            e = q(x, z + 1),
            g = q(x + 1, z + 1);
          if (!venue.wet && Math.max(a[1], c[1], e[1], g[1]) < -1) continue;
          let shade = clamp(0.84 + ((e[1] - c[1]) * 0.35) / d + seed(x + z * 21) * 0.15, 0.45, 1.22);
          b.quad(
            a,
            c,
            g,
            e,
            tint(venue.wet ? 0x161927 : a[1] > 53 ? 0x83ac69 : a[1] > 20 ? 0x94ae7c : 0xbcbeaf, shade),
            5,
            5,
          );
        }
      store.emit(scene);
    }
}
// Ray-plane intersection for the illuminated rim on the tidal Thames.
function river(scene, m) {
  const data = venue.data,
    cx = (-0.11955 - data.origin[0]) * data.scale[0],
    cz = (51.5033 - data.origin[1]) * data.scale[1];
  m.eye = [cx, 69, cz];
  // Paved quays, floating piers and illuminated south-bank balustrade.
  const bankSide = bank(),
    q = bankSide.use(m.plain),
    a = (u, h, v) => [cx + 0.987 * u + 0.155 * v, h, cz + 0.155 * u - 0.987 * v];
  q.quad(a(0, 2, -155), a(65, 2, -155), a(65, 2, 432), a(0, 2, 432), 0x262331, 1, 1);
  q.quad(a(0, -6, -155), a(0, 2, -155), a(0, 2, 432), a(0, -6, 432), 0x75625c);
  for (let j = -152; j < 425; j += 9) {
    beam(q, a(0, 2, j), a(0, 3.25, j), 0.14, 0x787171);
    beam(q, a(0, 3.25, j), a(0, 3.25, j + 9), 0.13, 0xd98778);
    if (j % 3 === 0) q.block(a(0, 3, j), 0.43, 0.66, 0.43, 0xffc26e);
  }
  bankSide.emit(scene);
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { centre: { value: new T.Vector3(...m.eye) }, t: { value: 0 } },
    vertexShader:
      'varying vec3 v; void main(){ v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v; uniform vec3 centre; uniform float t;
 void main(){
 vec3 dir=normalize(v-cameraPosition);
 float w=sin(v.x*.63+t)*sin(v.z*3.6+t*.9)+sin(1.14*v.x+v.z*4.7-t);
 vec3 ray=reflect(dir,normalize(vec3(.014*w,1.,.008*w)));
 vec3 norm=vec3(.988,0.,.155);
 float d=dot(centre-v,norm)/dot(ray,norm);
 float r=length(v+d*ray-centre);
 float light=pow(max(0.,sin(v.x*.09+v.z*.061+1.4*w)),14.);
 vec3 c=vec3(.027,.071,.14)+vec3(.13,.103,.122)*light+.016*w;
 if(d>0.) c+=vec3(.98,.21,.69)*exp(-abs(r-60.)*.18);
 gl_FragColor=vec4(mix(c,vec3(.128,.189,.3),smoothstep(170.,960.,distance(cameraPosition,v))),1.);
 }`,
  });
  const flow = bank();
  flow
    .use(mat)
    .quad(a(-269, 1.015, -164), a(2, 1.015, -164), a(2, 1.015, 433), a(-269, 1.015, 433), 0xffffff);
  flow.emit(scene);
  for (let [a, b, n] of data.bridges) {
    if (!n.includes('Bridge')) continue;
    let store = bank(),
      s = (a + b) * 0.5,
      f = local(s, 0, 1.02 - point(s).y),
      w = (b - a) * 0.51;
    store.use(mat).quad(f(-740, 0, -w), f(740, 0, -w), f(740, 0, w), f(-740, 0, w), 0xffffff);
    store.emit(scene);
  }
  return mat;
}
export function cityRace(env) {
  const scene = new T.Scene(),
    night = !!venue.wet,
    m = cityArt(night),
    views = [],
    near = checkNear(),
    lights = [];
  let sky, light, mirror, water;
  if (night) {
    scene.background = new T.Color(0x263452);
    scene.environment = env;
    scene.environmentIntensity = 0.59;
    sky = skyDome(scene, true);
    scene.fog = new T.FogExp2(0x233451, 0.00204);
    scene.add(new T.HemisphereLight(0xbdcfff, 0xc988a1, 1.36));
    const sun = new T.DirectionalLight(0xa6ceff, 1.53);
    sun.position.set(-4, 7, -4);
    scene.add(sun);
    for (let c of [0xffba81, 0x668aff]) {
      let lamp = new T.PointLight(c, 102, 21, 2);
      lights.push(lamp);
      scene.add(lamp);
    }
    terrain(scene, m);
    m.road = roadSurface(true);
    mirror = rainMirror(m.road, scene);
    water = river(scene, m);
  } else {
    light = sunlight(scene, false, env);
    m.road = light.pavement;
    sky = light.sky;
    m.road.fragmentShader = m.road.fragmentShader.replace(
      'float warm=',
      'result+=vec3(.33,.38,.42)*pow(burn,2.)*sunlit*fres*.46;float warm=',
    );
    terrain(scene, m);
  }
  sites(scene, m, views, near);
  const groups = new Map(),
    size = 180,
    count = Math.ceil(L / size),
    lots = Array.from({ length: count }, () => []);
  for (let a of venue.data.lots) lots[Math.min(count - 1, Math.floor(a[0] / size))].push(a);
  let last = -1;
  function stream(s) {
    let j = Math.floor(s / size);
    if (j === last) return;
    last = j;
    let wanted = new Set();
    for (let k = -3; k <= 6; k++) wanted.add((j + k + count) % count);
    for (let [i, g] of groups)
      if (!wanted.has(i)) {
        scene.remove(g);
        for (let child of g.children) child.geometry.dispose();
        groups.delete(i);
      }
    for (let i of wanted)
      if (!groups.has(i)) {
        let g = streetSection(m, i * size, Math.min((i + 1) * size, L), lots[i], near);
        scene.add(g);
        groups.set(i, g);
      }
  }
  return {
    scene,
    sky,
    views,
    mirror: {
      draw: mirror?.draw,
      dispose() {
        mirror?.dispose();
        light?.mirror.dispose();
        m.release();
        groups.clear();
        if (night) {
          m.road.map.dispose();
          m.road.dispose();
          water.dispose();
        }
      },
    },
    water(t, s, cam) {
      stream(s);
      const bore = tube(s);
      if (night) {
        water.uniforms.t.value = t;
        scene.fog.density = bore ? 0.005 : 0.00185;
        lights.forEach((lamp, i) => {
          let p = point(s + (i ? -5 : 6), i ? 4 : -4);
          lamp.position.set(p.x, p.y + 5, p.z);
        });
      } else {
        light.tick(t, s, cam, bore, 0.9);
        light.sea.position.y = -0.35;
        scene.fog.density = bore ? 0.0032 : 0.00064;
      }
    },
  };
}
