import * as T from 'three';
import { venue, point, L, wrap, gap } from './race.js';
import { sunlight } from './hk-light.js';
import { arts } from './travel-art.js';
import { bridge, tube, town, checkNear, between } from './travel-kit.js';
import { landscape } from './travel-land.js';
import { section } from './travel-road.js';
import { sites } from './travel-sites.js';
import { bridges, gorge } from './travel-bridges.js';

export function expedition(env) {
  const scene = new T.Scene(),
    york = venue.id === 'york',
    falls = venue.id === 'falls',
    seto = venue.id === 'seto';
  const light = sunlight(scene, york, env),
    m = arts(york),
    views = [],
    near = checkNear();
  m.road = light.pavement;
  m.road.fragmentShader = m.road.fragmentShader.replace(
    'float warm=',
    `
 float damp=mask.b;
 vec2 waterRay=dir.xz/(abs(dir.y)+.07);
 float wisps=clouds(waterRay+time*.002);
 result+=vec3(.70,.89,1.)*smoothstep(.41,.78,wisps)*(.11+damp*.34)*fres;
 result=mix(result,result*vec3(.67,.75,.86)+vec3(.15,.16,.15)*burn+.35*fres*pow(a,1.35),damp);
 result+=damp*.09*vec3(max(dir.x,0.),max(-dir.y,0.),max(-dir.x,0.))*fres;
 float warm=`,
  );
  landscape(scene, m, near);
  bridges(scene, m, views);
  sites(scene, m, views);
  const mist = falls ? gorge(scene, m, views) : null;
  const loaded = new Map(),
    length = york ? 120 : seto ? 240 : 200,
    first = venue.open ? -1 : 0,
    last = Math.ceil((L + (venue.open ? 140 : 0)) / length) - 1;
  let prev = -999;
  function stream(s) {
    const curr = Math.floor(s / length);
    if (curr === prev) return;
    prev = curr;
    for (let k = first; k <= last; k++) {
      let start = k * length,
        end = Math.min(L + (venue.open ? 140 : 0), start + length);
      const delta = gap((start + end) * 0.5 - s);
      const show =
        delta <= (york ? 499 : falls ? 960 : 1650) + length &&
        delta >= -(york ? 358 : falls ? 442 : 748) - length;
      if (show && !loaded.has(k)) {
        let chunk = section(m, start, end, near);
        scene.add(chunk);
        loaded.set(k, chunk);
      } else if (!show && loaded.has(k)) {
        const o = loaded.get(k);
        scene.remove(o);
        for (let mesh of o.children) mesh.geometry.dispose();
        loaded.delete(k);
      }
    }
  }
  return {
    scene,
    sky: light.sky,
    views,
    mirror: {
      dispose() {
        light.mirror.dispose();
        m.free();
        loaded.clear();
      },
    },
    water(t, s, cam) {
      stream(s);
      const bore = tube(s),
        shade = york ? 0.71 + 0.23 * Math.sin(s * 0.042) : town(s) ? 0.86 : 1;
      light.tick(t, s, cam, bore, shade);
      scene.fog.density = bore
        ? 0.00316
        : seto
          ? 0.00043
          : falls
            ? 0.00086 + point(s).spray * 0.00095
            : 0.0019;
      light.sea.position.y = seto ? -0.4 : falls ? 763 : 6;
      if (mist) mist(t);
    },
  };
}
