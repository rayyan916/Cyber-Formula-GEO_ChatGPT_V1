import { reserveGestures, raceKey, fitScreen, setupFullscreen } from './mobile.js';
import { renderer } from './garage.js';
import { photo, software } from './lite.js';
import {
  Race,
  L,
  venue,
  selectCircuit,
  point,
  bend,
  street,
  cars,
  lineup,
  SUNSHINE,
  liftDuration,
  liftMin,
  liftRecovery,
  speedCap,
  activeCap,
  modes,
  clamp,
  drivetrain,
  time,
  threshold,
  cooldown,
  queueTime,
  linkTime,
} from './race.js';
import { enable, sound, motor } from './sound.js';
import { course, miniMap } from './map.js';
import { lakePanorama } from './lake.js';
import cover from './cover.webp';

const $ = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)],
  tap = (id, fn) => $(id).addEventListener('click', fn);
const put = (id, s) => {
  let el = $(id);
  if (el.textContent !== String(s)) el.textContent = String(s);
};
const storage = {
  get(k, def = '') {
    try {
      return localStorage.getItem('geo-hk-1-' + k) ?? def;
    } catch {
      return def;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('geo-hk-1-' + k, String(v));
    } catch {}
  },
};
const nextFrame = () =>
  new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
let game = null,
  track = null,
  car = SUNSHINE,
  laps = 3,
  assist = true,
  stage = 'home',
  pilot = '',
  on = storage.get('sound', '1') === '1',
  busy = false,
  paused = false,
  lite = false,
  canvas = $('world'),
  quality = 0;
let msgTimer = 0,
  alertClock = 0,
  cd = 3,
  prevCount = 0,
  last = 0,
  accum = 0,
  slow = 0,
  quick = 0,
  sharedText = '',
  savedCard;
const pointer = { steer: 0, gas: false, brake: false },
  keys = new Set(),
  input = { steer: 0, brake: false, throttle: false };
const state = { az: 35, el: 18, d: 10.27, zoom: 1, jet: 0, spiral: 0, pose: 0 };
let spin = false,
  dirty = true,
  best = Infinity;
const paints = cars.map(
  (v, id) => v.paints?.find((p) => p[0] === storage.get('paint-' + id))?.[0] ?? v.paints?.[0][0],
);
const pics = Array.from({ length: cars.length }, (_, n) => {
    const a = new Image();
    a.src = photo(n, 45, paints[n]);
    return a;
  }),
  coverArt = new Image();
coverArt.src = cover;
const say = (s, t = 2180) => {
  clearTimeout(msgTimer);
  put('notice', s);
  msgTimer = setTimeout(() => put('notice', ''), t);
};
function banner(t, duration = 1.35) {
  put('alert', t);
  alertClock = duration;
}
function wait(txt) {
  busy = !!txt;
  $('loading').hidden = !txt;
  if (txt) put('loadingTxt', txt);
}
function show(page) {
  stage = page;
  if (page !== 'garage') {
    clearTimeout(settleTimer);
    cancelAnimationFrame(railFrame);
    requestSerial++;
  }
  document.body.dataset.page = page;
  for (let s of all('.screen')) s.classList.toggle('active', s.id === page);
  if (page === 'race' || page === 'garage') {
    $(page === 'garage' ? 'showroom' : 'scene').append(canvas);
    canvas.hidden = false;
  } else canvas.hidden = true;
  if (page !== 'race') {
    paused = false;
    motor(null);
  }
  if (page === 'track') chooseTrack(firstCourse ? 'kowloon' : venue.id);
  $('pause').hidden = true;
  $('manual').hidden = true;
  put('notice', '');
  dirty = true;
  clearInput();
}
function setSound(flag, activate = true) {
  on = flag;
  storage.set('sound', on ? 1 : 0);
  if (activate) enable(on);
  $('audio')
    .querySelector('use')
    .setAttribute('href', on ? '#i-audio' : '#i-mute');
  $('audio').setAttribute('aria-pressed', String(on));
  put('pauseAudio', on ? '音效開' : '音效關');
  if (activate && on) sound('click');
}
setSound(on, false);
for (let id of ['pauseAudio', 'audio']) tap(id, () => setSound(!on));
function help() {
  put(
    'rendererName',
    track
      ? lite
        ? '目前使用兼容畫面，可分段旋轉觀看車身。'
        : '目前使用 WebGL 2，可自由旋轉觀看車身。'
      : '手機橫向操作可同時看到賽道、搖桿和油門。',
  );
  $('manual').hidden = false;
}
tap('downloadMap', () => {
  const href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify({
          ...venue.data,
          credit:
            '© OpenStreetMap contributors • ODbL 1.0' +
            (venue.expedition
              ? ' / Mapzen Terrain Tiles, adapted'
              : venue.kansai
                ? ' / 国土地理院 標高タイル DEM10B 加工'
                : venue.hkNew
                  ? ' / 香港地政總署 5 米數碼地形模型（2019）加工'
                  : venue.open
                    ? ' / 國土地理院 標高タイル DEM10B 加工'
                    : ''),
          source: 'https://www.openstreetmap.org/copyright',
          projection:
            venue.id !== 'hk'
              ? 'xz=(lonlat-origin)*scale; height in metres'
              : 'x=(lon-114.16)*103053; z=(22.28-lat)*110742',
        }),
      ],
      { type: 'application/json' },
    ),
  );
  const link = document.createElement('a');
  link.href = href;
  link.download = venue.id + '.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 30000);
});
tap('help', help);
tap('pauseHelp', help);
tap('closeHelp', () => ($('manual').hidden = true));
$('manual').addEventListener('click', (e) => {
  if (e.target === $('manual')) $('manual').hidden = true;
});
setupFullscreen($, say);
const driving = () => stage === 'race' && !busy && !paused && $('screenHelp').hidden;
reserveGestures(driving);
function nameCount() {
  put('amount', $('name').value.length + ' / 16');
  $('name').setCustomValidity('');
}
$('name').value = storage.get('name').slice(0, 16);
nameCount();
$('name').addEventListener('input', nameCount);
$('nameForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  pilot = $('name')
    .value.trim()
    .replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '');
  if (!pilot) {
    $('name').setCustomValidity('請輸入車手名稱');
    $('name').reportValidity();
    return;
  }
  $('name').blur();
  storage.set('name', pilot);
  enable(on);
  sound('click');
  await openGarage();
});
function setSpin(x) {
  spin = x;
  $('rotate').setAttribute('aria-pressed', String(x));
  $('rotate').querySelector('span').textContent = x ? '停止旋轉' : '自動旋轉';
}
let demoTime = 0,
  demoDir = -1;
function endDemo() {
  demoTime = 0;
  Object.assign(state, { lift: 0, suction: 0, fanPhase: 0, bank: 0 });
  put('liftDemoLabel', '凌空過彎');
  $('liftDemo').setAttribute('aria-pressed', 'false');
  dirty = true;
}
function demo() {
  if (!cars[car].lifting || busy) return;
  if (demoTime) {
    endDemo();
    return;
  }
  demoDir = -demoDir;
  demoTime = liftDuration;
  $('liftDemo').setAttribute('aria-pressed', 'true');
  put('liftDemoLabel', '風扇吸附');
  sound('lock');
  dirty = true;
}
tap('liftDemo', demo);
function resetView(az = 35) {
  endDemo();
  Object.assign(state, { az, el: 18, d: 10.27, zoom: 1 });
  setSpin(false);
  put('preset', az === 180 ? '車頭視角' : '車尾視角');
  dirty = true;
}
tap('rotate', () => setSpin(!spin));
tap('preset', () => resetView($('preset').textContent === '車頭視角' ? 0 : 180));
tap('resetView', () => resetView());
const forms = all('#forms button');
function setPose(n) {
  if (n === 2 && !cars[car].spiral) return;
  if (n === 2 && state.spiral === 0) state.phase = 0;
  state.pose = n;
  forms.forEach((el, j) => el.setAttribute('aria-pressed', String(j === n)));
  if (lite || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    state.jet = Number(n >= 1);
    state.spiral = Number(n === 2);
  }
  dirty = true;
}
forms.forEach(
  (el, j) =>
    (el.onclick = () => {
      setPose(j);
      sound(j === 2 ? 'spiral' : j ? 'boost' : 'click');
    }),
);
function pickPaint(name) {
  state.paint = paints[car] = name;
  for (const el of all('#paints button'))
    el.setAttribute('aria-pressed', String(el.dataset.id === name));
  pics[car].src = photo(car, 45, name);
  storage.set('paint-' + car, name);
  dirty = true;
}
// Browse with predecoded views. Build just the last requested chassis after the rail settles.
const rail = $('lineup'),
  instant = $('instant'),
  reduce = matchMedia('(prefers-reduced-motion: reduce)');
let requestSerial = 0,
  settleTimer = 0,
  railFrame = 0,
  drag = null,
  lastScroll = -Infinity,
  down = false;
function centerCar(animated = false) {
  const el = rail.querySelector('.selected');
  if (!el || !el.offsetWidth) return;
  const left = rail.scrollLeft,
    diff =
      clamp(
        el.offsetLeft + (el.offsetWidth - rail.clientWidth) * 0.5,
        0,
        rail.scrollWidth - rail.clientWidth,
      ) - left;
  cancelAnimationFrame(railFrame);
  if (animated !== true || reduce.matches || Math.abs(diff) < 1) {
    rail.scrollLeft = left + diff;
    return;
  }
  const begin = performance.now();
  function tick(now) {
    const u = clamp((now - begin) / 157, 0, 1);
    rail.scrollLeft = left + diff * (1 - (1 - u) ** 3);
    if (u < 1) railFrame = requestAnimationFrame(tick);
  }
  railFrame = requestAnimationFrame(tick);
}
function preview(yes) {
  instant.hidden = !yes;
  $('showroom').classList.toggle('preview', yes);
  if (yes) {
    instant.src = pics[car].src;
    instant.style.transform = '';
  }
}
function refineCar(i) {
  const serial = ++requestSerial;
  clearTimeout(settleTimer);
  preview(true);
  async function settle() {
    if (requestSerial !== serial || stage !== 'garage' || i !== car || lite) return;
    if (down || performance.now() - lastScroll < 105) {
      settleTimer = setTimeout(settle, 110);
      return;
    }
    try {
      track.select(i);
      await track.ensure(i);
      if (requestSerial !== serial || stage !== 'garage' || i !== car || lite) return;
      if (down || performance.now() - lastScroll < 75) {
        settleTimer = setTimeout(settle, 95);
        return;
      }
      track.show(i, state);
      preview(false);
      dirty = false;
    } catch (e) {
      if (serial !== requestSerial || stage !== 'garage') return;
      console.warn('Compatibility view', e);
      useLite();
      preview(false);
      dirty = true;
    }
  }
  settleTimer = setTimeout(settle, track.models[i] ? 65 : 320);
}
async function choose(i, opening = false) {
  if (busy && stage !== 'garage') return;
  car = i;
  const v = cars[i],
    idx = lineup.indexOf(i);
  if (opening) track.select?.(i);
  state.jet = state.spiral = state.phase = 0;
  state.paint = paints[i];
  setPose(0);
  $('forms').hidden = false;
  forms[2].hidden = !v.spiral;
  $('liftDemo').hidden = !v.lifting;
  $('garage').classList.toggle('hasLift', !!v.lifting);
  $('garage').classList.toggle('twoStage', !!v.spiral);
  resetView();
  put('carIndex', String(idx + 1).padStart(2, '0') + ' / ' + lineup.length);
  put('modelName', v.name);
  $('modelName').classList.toggle('zenith', car === 5);
  $('modelName').classList.toggle('phoenix', car === 6);
  put('modelTeam', v.zh || (idx >= 9 ? '原版追加車款' : v.team));
  put('modelClass', v.tag);
  $('modelName').setAttribute('aria-label', (v.zh ? v.zh + ' ' : '') + v.name);
  all('#lineup button').forEach((e, j) => {
    e.classList.toggle('selected', j === idx);
    e.setAttribute('aria-pressed', String(j === idx));
  });
  requestAnimationFrame(() => centerCar(!opening));
  const swatches = $('paints');
  swatches.hidden = !v.paints;
  swatches.replaceChildren();
  for (const [name, label, color] of v.paints || []) {
    const option = document.createElement('button');
    option.textContent = label;
    option.style.setProperty('--paint', color);
    option.dataset.id = name;
    option.setAttribute('aria-pressed', String(state.paint === name));
    option.onclick = () => {
      pickPaint(name);
      sound('click');
    };
    swatches.append(option);
  }
  forms.forEach((el, j) => {
    const value = speedCap(v, j);
    el.querySelector('b').textContent = value;
    el.setAttribute('aria-label', el.querySelector('span').textContent + ' ' + value + ' km/h');
  });
  const title = ['加速能力', '操控能力', '抓地能力', '制動能力'];
  $('stats').innerHTML = v.stats
    .slice(1, 5)
    .map(
      (x, j) =>
        '<div class="stat"><span>' +
        title[j] +
        '</span><div><i style="width:' +
        x +
        '%"></i></div><b>' +
        x +
        '</b></div>',
    )
    .join('');
  if (!lite && !opening) refineCar(i);
  else {
    clearTimeout(settleTimer);
    requestSerial++;
    preview(false);
  }
}
lineup.forEach((i, idx) => {
  const v = cars[i];
  const e = document.createElement('button');
  e.setAttribute('aria-label', (v.zh ? v.zh + '　' : '') + v.name);
  e.title = v.zh || v.name;
  e.dataset.model = i;
  pics[i].alt = '';
  pics[i].decoding = 'async';
  pics[i].draggable = false;
  pics[i].decode?.().catch(() => {});
  const b = document.createElement('b');
  b.textContent = v.badge || (v.zh ? v.name.split(' ').at(-1) : i === 1 ? 'GTR' : 'Z-7');
  if (v.spiral) e.className = 'spiralCar';
  e.append(b, pics[i]);
  $('lineup').append(e);
  e.onclick = () => {
    if (busy) return;
    if (i !== car) choose(i);
    else centerCar(true);
    sound('click');
  };
});
function browse(step) {
  if (busy) return;
  choose(lineup[(lineup.indexOf(car) + step + lineup.length) % lineup.length]);
  sound('click');
}
tap('carPrev', () => browse(-1));
tap('carNext', () => browse(1));
// Finger panning and deceleration stay on the browser's compositor thread.
rail.addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true });
rail.addEventListener(
  'pointerdown',
  (e) => {
    if (!e.isPrimary) return;
    down = true;
    cancelAnimationFrame(railFrame);
    if (e.pointerType === 'touch') return;
    drag = { id: e.pointerId, x: e.clientX, left: rail.scrollLeft, active: false };
  },
  { passive: true },
);
rail.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerId !== drag?.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.active && Math.abs(dx) > 5) {
      drag.active = true;
      rail.setPointerCapture(e.pointerId);
    }
    if (drag.active) rail.scrollLeft = drag.left - dx;
  },
  { passive: true },
);
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'])
  window.addEventListener(
    k,
    (e) => {
      if (e.isPrimary) down = false;
      if (e.pointerId === drag?.id) drag = null;
    },
    { passive: true },
  );
window.addEventListener('blur', () => {
  down = false;
  drag = null;
});
rail.addEventListener(
  'wheel',
  (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    e.preventDefault();
    cancelAnimationFrame(railFrame);
    rail.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 18 : 1);
  },
  { passive: false },
);
function useLite() {
  let node = document.createElement('canvas');
  node.id = 'world';
  canvas.replaceWith(node);
  canvas = node;
  lite = true;
  track = software(canvas);
  bindView();
  put('rotateNote', '兼容畫面　拖曳分段旋轉 360°');
  dirty = true;
}
async function openGarage() {
  if (busy) return;
  if (!track) {
    wait('正在準備賽車');
    await nextFrame();
    try {
      await document.fonts.ready;
      if (
        !canvas.getContext('webgl2', {
          alpha: false,
          antialias: true,
          powerPreference: 'high-performance',
        })
      )
        throw Error('WebGL 2 unavailable');
      track = renderer(canvas);
      await track.init(car);
      bindView();
    } catch (e) {
      console.warn('Using compatibility renderer', e);
      useLite();
    }
  }
  show('garage');
  await choose(car, true);
  try {
    if (!lite && !track.models[car]) {
      refineCar(car);
      wait('');
      return;
    }
    track.show(car, state);
  } catch (e) {
    console.warn(e);
    useLite();
    track.show(car, state);
  }
  dirty = false;
  wait('');
}
const viewPts = new Map();
function fingers() {
  let [a, b] = viewPts.values();
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
}
function bindView() {
  canvas.addEventListener('pointerdown', (e) => {
    if (stage !== 'garage') return;
    e.preventDefault();
    setSpin(false);
    canvas.setPointerCapture(e.pointerId);
    viewPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!viewPts.has(e.pointerId) || stage !== 'garage') return;
    let p = viewPts.get(e.pointerId),
      before = fingers(),
      dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (before > 0) state.zoom = clamp((state.zoom * fingers()) / before, 0.57, 2.65);
    else {
      state.az -= (dx * 340) / canvas.clientWidth;
      state.el = clamp(state.el + (dy * 121) / canvas.clientHeight, 3, 88);
    }
    dirty = true;
  });
  for (let event of ['pointercancel', 'pointerup', 'lostpointercapture'])
    canvas.addEventListener(event, (e) => viewPts.delete(e.pointerId));
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (stage === 'garage') {
        e.preventDefault();
        state.zoom = clamp(state.zoom * Math.exp(-e.deltaY * 0.0012), 0.57, 2.65);
        dirty = true;
      }
    },
    { passive: false },
  );
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (lite) return;
    if (stage === 'race') pauseRace();
    useLite();
    if (stage === 'race') track.prepare(game);
    say('已自動切換至兼容畫面');
  });
}

const recordKey = (kind) => (venue.id === 'hk' ? '' : venue.id + '-') + kind;
let firstCourse = true,
  ordinaryLaps = 3;
const metroLaps = { kowloon: 1, london: 1, tko: 1 };
function chooseTrack(id) {
  firstCourse = false;
  if (venue.metro) metroLaps[venue.id] = laps;
  else if (!venue.open) ordinaryLaps = laps;
  laps = metroLaps[id] ?? ordinaryLaps;
  selectCircuit(id);
  for (const b of all('#courses button')) b.setAttribute('aria-pressed', String(id === b.dataset.id));
  put('weather', venue.area + '　' + venue.tag);
  put('courseName', venue.name);
  put('courseLen', (L / 1000).toFixed(2));
  $('courseName')
    .closest('.settings')
    .classList.toggle('cross', id === 'falls');
  $('lapsRow').hidden = $('lengthLine').hidden = !!venue.open;
  $('climb').hidden = !venue.open;
  $('mapsLink').href = venue.link;
  $('mapsLink').textContent =
    venue.kansai || venue.data.links?.length > 1 ? '地圖 ① ↗' : 'Google 地圖 ↗';
  if (venue.open) {
    put('totalDistance', (L / 1000).toFixed(2));
    const [a, b] = venue.ends || ['箱根湯本', '蘆之湖'];
    $('climb').firstElementChild.innerHTML = a + ' <b>→</b> ' + b + '　<span>單程</span>';
    $('elevation').setAttribute('aria-label', a + '至' + b + '的賽道高度變化');
    const c = $('elevation').getContext('2d');
    c.clearRect(0, 0, 640, 112);
    c.beginPath();
    c.moveTo(4, 108);
    for (let s = 0; s <= L; s += 20)
      c.lineTo(
        4 + (s / L) * 632,
        venue.expedition
          ? 106 - ((point(s).y - venue.data.lo) * 72) / (venue.data.hi - venue.data.lo)
          : 110 - point(s).y * 0.096,
      );
    c.lineTo(636, 108);
    c.closePath();
    const g = c.createLinearGradient(0, 0, 0, 110);
    g.addColorStop(0, '#83e7eb8c');
    g.addColorStop(1, '#3cb0b006');
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = '#7de2f3';
    c.lineWidth = 3;
    c.stroke();
    c.font = 'bold 28px Barlow, Han';
    c.fillStyle = '#e4faff';
    if (venue.expedition) {
      c.fillText('起點 ' + Math.round(point(0).y) + ' m', 8, 26);
      c.fillText('最高 ' + venue.data.hi + ' m', 228, 26);
      c.fillText('終點 ' + Math.round(point(L).y) + ' m', 450, 26);
    } else {
      c.fillText('97 m', 8, 65);
      c.fillText('874 m', 425, 22);
      c.fillText('735 m', 547, 89);
    }
  } else selectLaps(laps);
  if (stage === 'track') course($('map'));
}
for (const b of all('#courses button'))
  b.onclick = () => {
    chooseTrack(b.dataset.id);
    sound('click');
  };
function paintVista() {
  const a = $('lakePicture'),
    d = Math.min(2, devicePixelRatio || 1);
  a.width = Math.floor(innerWidth * d);
  a.height = Math.floor(innerHeight * d);
  lakePanorama(a);
}
function showVista() {
  if (venue.id !== 'hakone') return;
  if (stage === 'race') {
    pauseRace();
    $('pause').hidden = true;
  }
  $('vista').hidden = false;
  paintVista();
}
function hideVista() {
  $('vista').hidden = true;
  if (stage === 'race') resumeRace();
}
raceKey($('look'), showVista, () => stage === 'race' && !paused && !busy);
tap('seeLake', showVista);
tap('closeVista', hideVista);
function selectLaps(n) {
  laps = n;
  for (let b of all('#laps button')) {
    b.classList.toggle('selected', +b.textContent === n);
    b.setAttribute('aria-pressed', String(+b.textContent === n));
  }
  put('totalDistance', ((n * L) / 1000).toFixed(2));
}
selectLaps(3);
for (let b of all('#laps button'))
  b.onclick = () => {
    selectLaps(+b.textContent);
    sound('click');
  };
tap('assist', () => {
  assist = !assist;
  $('assist').setAttribute('aria-pressed', String(assist));
  sound('mode');
});
tap('toHome', () => show('home'));
tap('toGarage', openGarage);
tap('toTrack', () => {
  setSpin(false);
  show('track');
  sound('click');
});
tap('practice', () => start(+$('practice').dataset.s));
tap('start', () => start());
let returnCourse = null;
tap('speedRun', () => {
  if (busy) return;
  setSpin(false);
  returnCourse = venue.id;
  selectCircuit('sea');
  start(null, true);
});
async function endSpeedRun(showPeaks = false) {
  const data = game.speedRun.peak
    .slice(0, game.player.car.spiral ? 3 : 2)
    .map((v, i) => ['常規', '升壓渦', '螺旋升壓'][i] + ' ' + (v ? Math.floor(v + 1e-7) : '—'))
    .join('　');
  selectCircuit(returnCourse || 'hk');
  returnCourse = null;
  await openGarage();
  if (showPeaks) say('實測　' + data + ' km/h', 6000);
}
tap('restart', () => start(game?.practice, !!game?.speedRun));
tap('again', () => start());
tap('quit', () =>
  game?.speedRun ? endSpeedRun() : game?.practice != null ? show('track') : openGarage(),
);
tap('change', openGarage);
function setMode(i, silent = false) {
  const m = modes[i];
  game.player.mode = i;
  put('modeLabel', m.label);
  put('modeEN', m.short);
  if (!silent) {
    sound('mode');
    banner(m.name, 1.18);
  }
}
function mode() {
  if (!paused && !busy && game) setMode((game.player.mode + 1) % 3);
}
function boost() {
  if (!game || paused || busy || cd > 0) return;
  const d = game.player;
  if (game.ignite()) {
    hud();
    return;
  }
  if (d.queued || d.spiral) return;
  if (d.boost) {
    if (d.car.spiral) banner('按鍵變金色時，再按一次', 0.95);
    return;
  }
  banner(d.cd > 0 ? '升壓渦冷卻中' : '需達 220 km/h 才可啟動', 1);
}
raceKey($('mode'), mode, driving);
raceKey($('boost'), boost, driving);
function liftTurn() {
  if (!game || paused || busy || cd > 0 || game.speedRun || !game.player.car.lifting) return;
  const d = game.player;
  if (d.liftTime || d.liftCD > 0) return;
  sample();
  if (input.brake) {
    banner('先放開煞車', 0.8);
    return;
  }
  if (game.beginLift(d, input.steer || d.steer)) {
    hud();
    return;
  }
  banner(
    d.v * 3.6 < liftMin
      ? '時速需達 ' + liftMin + ' km/h'
      : d.hit > 0 || d.recovery >= 0.12
        ? '等待車身穩定'
        : '入彎前或轉向時啟動',
    1,
  );
}
raceKey($('liftTurn'), liftTurn, driving);
raceKey($('pauseBtn'), pauseRace, driving);
tap('resume', resumeRace);
const qualityName = ['畫質自動', '畫質流暢', '畫質精細'];
function updateQuality() {
  put('quality', qualityName[quality]);
  track.qualityScale([1.22, 0.73, 1.58][quality]);
  slow = quick = 0;
}
tap('quality', () => {
  quality = (quality + 1) % 3;
  updateQuality();
});
function pauseRace() {
  if (stage !== 'race' || paused || busy) return;
  paused = true;
  clearInput();
  motor(null);
  put('runTime', time(game.t));
  $('pan').hidden = lite || !venue.hkNew;
  $('pause').hidden = false;
}
function resumeRace() {
  if (stage !== 'race' || busy || !paused) return;
  paused = false;
  last = performance.now();
  accum = 0;
  clearInput();
  enable(on);
  $('pause').hidden = true;
}
// The view has its own overlay. Pausing keeps the race clock, boost timers
// and other drivers frozen until the driver explicitly returns to the race.
const panorama = $('panorama');
let dragView = null,
  viewFrame = 0;
function rotateView(x, y) {
  if (!game?.pan) return;
  game.pan.yaw += x;
  game.pan.pitch = clamp(game.pan.pitch + y, -0.72, 1.31);
  if (!viewFrame)
    viewFrame = requestAnimationFrame(() => {
      viewFrame = 0;
      if (game?.pan) track.draw(game);
    });
}
tap('pan', () => {
  if (!paused || !venue.hkNew || lite) return;
  $('pause').hidden = true;
  document.querySelector('.hud').hidden = true;
  $('fx').hidden = true;
  panorama.hidden = false;
  const s = game.player.s;
  put(
    'viewRoad',
    street(s)[1] +
      '　' +
      ((venue.open ? Math.max(0, s) : ((s % L) + L) % L) / 1000).toFixed(2) +
      ' km',
  );
  game.pan = { yaw: 0, pitch: 0, index: -1 };
  track.draw(game);
  refreshTour();
});
function refreshTour() {
  const bar = $('tour'),
    labels = game.pan.labels || [];
  bar.hidden = !labels.length;
  bar.replaceChildren();
  if (bar.hidden) return;
  ['路面', ...labels].forEach((label, i) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.setAttribute('aria-pressed', String(i - 1 === game.pan.index));
    b.onclick = () => {
      Object.assign(game.pan, { index: i - 1, yaw: 0, pitch: 0 });
      track.draw(game);
      refreshTour();
    };
    bar.append(b);
  });
}
function leaveView() {
  dragView = null;
  panorama.hidden = true;
  document.querySelector('.hud').hidden = false;
  $('fx').hidden = false;
  game.pan = null;
  track.draw(game);
  resumeRace();
}
tap('closePan', leaveView);
panorama.addEventListener('pointerdown', (e) => {
  if (e.target !== panorama || dragView) return;
  panorama.setPointerCapture(e.pointerId);
  dragView = { x: e.clientX, y: e.clientY, id: e.pointerId };
});
panorama.addEventListener('pointermove', (e) => {
  if (dragView?.id !== e.pointerId) return;
  const scale = 1.81 / Math.max(1, panorama.clientHeight);
  rotateView((dragView.x - e.clientX) * scale, (e.clientY - dragView.y) * scale);
  dragView.x = e.clientX;
  dragView.y = e.clientY;
});
panorama.addEventListener('lostpointercapture', (e) => {
  if (e.pointerId === dragView?.id) dragView = null;
});
window.addEventListener('blur', pauseRace);
window.addEventListener('pagehide', pauseRace);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseRace();
});
const pad = $('joystick'),
  pin = $('thumb');
let joystickID = null;
const pedals = { gas: new Set(), brake: new Set() };
function clearInput() {
  keys.clear();
  viewPts.clear();
  pointer.steer = 0;
  joystickID = null;
  pin.style.transform = '';
  pointer.gas = pointer.brake = false;
  for (let k of ['gas', 'brake']) {
    pedals[k].clear();
    $(k).classList.remove('held');
  }
  input.steer = 0;
  input.throttle = input.brake = false;
}
function setAxis(e) {
  let b = pad.getBoundingClientRect(),
    x = clamp((e.clientX - b.x - b.width / 2) / (b.width * 0.39), -1, 1);
  pointer.steer = Math.sign(x) * Math.max(0, (Math.abs(x) - 0.045) / 0.955);
  pin.style.transform = 'translateX(' + pointer.steer * 64 + '%)';
}
pad.onpointerdown = (e) => {
  if (!driving() || joystickID != null) return;
  e.preventDefault();
  joystickID = e.pointerId;
  pad.setPointerCapture(joystickID);
  setAxis(e);
};
pad.onpointermove = (e) => {
  if (e.pointerId === joystickID) setAxis(e);
};
for (let event of ['pointerup', 'pointercancel', 'lostpointercapture'])
  pad.addEventListener(event, (e) => {
    if (e.pointerId === joystickID) {
      joystickID = null;
      pointer.steer = 0;
      pin.style.transform = '';
    }
  });
for (let key of ['gas', 'brake']) {
  let el = $(key);
  el.onpointerdown = (e) => {
    if (!driving()) return;
    el.setPointerCapture(e.pointerId);
    pedals[key].add(e.pointerId);
    pointer[key] = true;
    el.classList.add('held');
    e.preventDefault();
  };
  for (let ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    el.addEventListener(ev, (e) => {
      pedals[key].delete(e.pointerId);
      pointer[key] = pedals[key].size > 0;
      el.classList.toggle('held', pointer[key]);
    });
}
$('ui').addEventListener('contextmenu', (e) => {
  if (e.target.id !== 'name') e.preventDefault();
});
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || busy) return;
  if (!panorama.hidden) {
    if (e.code === 'Escape' || e.code === 'KeyP') {
      e.preventDefault();
      if (!e.repeat) leaveView();
      return;
    }
    if (e.code.startsWith('Arrow')) {
      e.preventDefault();
      rotateView(
        0.12 * ((e.code === 'ArrowRight') - (e.code === 'ArrowLeft')),
        0.085 * ((e.code === 'ArrowUp') - (e.code === 'ArrowDown')),
      );
    }
    return;
  }
  if (!$('vista').hidden) {
    if (e.code === 'Escape') hideVista();
    return;
  }
  const k = e.code;
  if (!$('manual').hidden) {
    if (k === 'Escape') $('manual').hidden = true;
    return;
  }
  if (stage === 'garage' && k === 'KeyH' && cars[car].lifting) {
    e.preventDefault();
    if (!e.repeat) demo();
    return;
  }
  if (stage === 'garage' && k.startsWith('Arrow')) {
    e.preventDefault();
    if (!e.repeat) browse(['ArrowLeft', 'ArrowDown'].includes(k) ? -1 : 1);
    return;
  }
  if (stage !== 'race') return;
  if (
    ![
      'ArrowLeft',
      'KeyA',
      'ArrowRight',
      'KeyD',
      'KeyS',
      'ArrowDown',
      'KeyW',
      'ArrowUp',
      'KeyP',
      'Escape',
      'Space',
      'KeyM',
      'KeyH',
      'Digit1',
      'Digit2',
      'Digit3',
    ].includes(k)
  )
    return;
  e.preventDefault();
  if (e.repeat) return;
  if (k === 'Escape' || k === 'KeyP') {
    if (paused) resumeRace();
    else pauseRace();
    return;
  }
  if (paused) return;
  keys.add(k);
  if (k === 'Space') boost();
  if (k === 'KeyM') mode();
  if (k === 'KeyH') liftTurn();
  if (k.startsWith('Digit')) setMode(Number(k.at(-1)) - 1);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
function sample() {
  const k = (a, b) => keys.has(a) || keys.has(b);
  input.steer = pointer.steer || +k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft');
  input.throttle = pointer.gas || k('KeyW', 'ArrowUp');
  input.brake = pointer.brake || k('KeyS', 'ArrowDown');
  $('gas').classList.toggle('held', input.throttle);
  $('brake').classList.toggle('held', input.brake);
  if (joystickID === null) pin.style.transform = 'translateX(' + input.steer * 64 + '%)';
}
async function start(practice = null, trial = false) {
  if (busy) return;
  enable(on);
  sound('click');
  wait(trial ? '極速試車　2.88 km 單人直路' : '準備' + venue.name);
  paused = false;
  show('race');
  $('count').textContent = '';
  banner('', 0);
  game = new Race(pilot, car, venue.open || practice !== null ? 1 : laps, assist);
  game.player.paint = paints[car];
  if (trial) game.startSpeedRun();
  $('liftTurn').hidden = trial || !game.player.car.lifting;
  $('race').classList.toggle('sunHUD', !$('liftTurn').hidden);
  put('rankLabel', trial ? '極速' : '排名');
  put('rankOf', trial ? 'km/h' : '/6');
  put('bestType', trial ? 'LIMIT' : 'BEST');
  game.practice = practice;
  if (practice !== null) for (const d of game.all) d.s += practice;
  put('quit', practice !== null ? '返回賽道選單' : '返回車房');
  setMode(0, true);
  cd = 3;
  prevCount = 0;
  accum = 0;
  best = Number(storage.get(recordKey('lap-') + car + '-' + assist, 'Infinity'));
  if (!best) best = Infinity;
  put('lapTitle', trial ? '試車' : practice !== null ? '試跑' : venue.open ? '進度' : '圈數');
  put('outOf', trial ? '%' : practice !== null || venue.open ? '%' : '/' + laps);
  $('look').hidden = true;
  $('seeLake').hidden = venue.id !== 'hakone';
  put('best', time(practice !== null ? Infinity : best));
  hud();
  await nextFrame();
  try {
    await track.prepare(game);
  } catch (e) {
    console.warn(e);
    useLite();
    await track.prepare(game);
  }
  updateQuality();
  put('count', 3);
  await nextFrame();
  wait('');
  last = performance.now();
  sound('count');
  prevCount = 3;
}
function hud() {
  let d = game.player,
    km = d.v * 3.6,
    [gear, rpm] = drivetrain(d.v),
    turn = bend(d.s, game.assist ? d : null);
  put('speed', Math.floor(km + 1e-7));
  if (game.speedRun) put('best', activeCap(d) + ' km/h');
  put('gear', gear);
  put('rpm', rpm + ' RPM');
  $('revs').style.width = rpm / 154 + '%';
  put('timer', time(game.t));
  put(
    'lap',
    game.speedRun
      ? clamp(
          Math.floor((100 * (d.s - game.speedRun.start)) / (game.speedRun.end - game.speedRun.start)),
          0,
          100,
        )
      : game.practice != null
        ? clamp(Math.floor((100 * (d.s - game.practice + 40)) / (L - game.practice + 40)), 0, 100)
        : venue.open
          ? clamp(Math.floor((d.s / L) * 100), 0, 100)
          : d.lap,
  );
  $('look').hidden = !(
    venue.id === 'hakone' &&
    d.s > L - 460 &&
    venue.data.sight.some((q) => Math.abs(q - d.s) < 1.3)
  );
  put('position', game.speedRun ? Math.floor(d.max + 1e-7) : d.rank);
  put(
    'roadName',
    game.speedRun
      ? '屯門赤鱲角隧道　' + Math.max(0, Math.ceil(game.speedRun.end - d.s)) + ' m'
      : street(d.s)[1] + (venue.open ? '　' + Math.round(point(d.s).y) + ' m' : ''),
  );
  let dist = Math.max(0, Math.ceil(turn.length / 5) * 5),
    showTurn = !game.speedRun && dist < Math.max(120, d.v * 3.15);
  put(
    'turn',
    game.speedRun
      ? d.boost || d.spiral
        ? ''
        : d.link
          ? '可接續螺旋升壓'
          : game.boosts
            ? ''
            : d.v * 3.6 >= d.car.v - 0.001
              ? '已達常規極速　按升壓渦'
              : '按住油門，先達常規極速'
      : showTurn
        ? (turn.k > 0 ? '→ 右' : '← 左') +
          '彎  ' +
          dist +
          ' m  ·  ' +
          Math.round(turn.limit * 3.6) +
          ' km/h'
        : '',
  );
  $('turn').classList.toggle('warning', showTurn && d.v > turn.limit * 1.08);
  put(
    'status',
    d.braking
      ? input.brake
        ? '煞車'
        : '輔助減速'
      : d.boost > 0
        ? d.queued
          ? '已預備'
          : '升壓渦'
        : d.spiral
          ? '螺旋升壓'
          : d.link
            ? '可接力'
            : d.draft
              ? '尾流'
              : d.slip > 0.44
                ? '側滑'
                : '',
  );
  const b = $('boost'),
    link = game.canSpiral(),
    ready = game.canBoost();
  let cls = 'standby',
    title = '升壓渦',
    label = threshold + ' KM/H',
    frac = km / threshold;
  const seconds = (x) => (Math.ceil(x * 10 - 1e-8) / 10).toFixed(1) + ' S';
  if (!$('liftTurn').hidden) {
    const btn = $('liftTurn');
    let text = '凌空過彎',
      hint = liftMin + ' KM/H',
      fill = km / liftMin,
      status = 'wait';
    if (d.liftTime) {
      status = d.liftState;
      text =
        status === 'lock'
          ? '風扇吸附'
          : status === 'land'
            ? '準備着地'
            : d.bank < 0
              ? '凌空左彎'
              : '凌空右彎';
      hint = seconds(d.liftTime);
      fill = d.liftTime / liftDuration;
    } else if (d.liftCD > 0) {
      text = '冷卻中';
      hint = seconds(d.liftCD);
      fill = 1 - d.liftCD / liftRecovery;
    } else if (game.canLift()) {
      status = 'ready';
      hint = game.assist ? '自動 / H' : '手動 / H';
    } else if (km >= liftMin) hint = '回穩中';
    if (btn.dataset.stage !== status) btn.dataset.stage = status;
    put('liftTitle', text);
    put('liftStatus', hint);
    $('liftLine').style.width = 100 * clamp(fill, 0, 1) + '%';
  }
  if (d.spiral) {
    cls = 'spiralling';
    title = '螺旋升壓';
    label = seconds(d.spiral);
    frac = d.spiral / d.car.spiral.life;
  } else if (d.queued) {
    cls = 'queued';
    title = '已預備';
    label = seconds(d.boost);
    frac = d.boost / queueTime;
  } else if (link) {
    cls = 'link';
    title = '螺旋升壓';
    label = (d.link ? '啟動 ' : '再按 ') + seconds(d.boost || d.link);
    frac = d.link ? d.link / linkTime : d.boost / queueTime;
  } else if (d.boost) {
    cls = 'active';
    label = seconds(d.boost);
    frac = d.boost / d.car.life;
  } else if (d.cd > 0) {
    frac = 1 - d.cd / cooldown;
    label = Math.ceil(d.cd) + ' S';
  } else if (ready) {
    cls = 'ready';
    label = 'BOOST';
  }
  if (b.className !== cls) b.className = cls;
  put('boostTitle', title);
  put('boostLabel', label);
  $('boostLine').style.width = 100 * clamp(frac, 0, 1) + '%';
  $('fx').style.opacity = d.flame;
  $('fx').classList.toggle('spiral', !!d.spiral);
  $('fx').classList.toggle('ogre', d.model === 4);
  $('fx').classList.toggle('phoenix', d.model === 6);
  $('speedo').classList.toggle('overdrive', !!d.spiral);
  $('fx').classList.toggle('hit', d.flash > 0.115);
  miniMap($('mini'), game);
}
function animate(now) {
  requestAnimationFrame(animate);
  if (busy || paused) return;
  const raw = Math.max(0, (now - last) * 0.001);
  last = now;
  if (stage === 'garage') {
    if (demoTime && $('manual').hidden && $('screenHelp').hidden && instant.hidden) {
      const seconds = Math.min(0.09, raw),
        age = liftDuration - demoTime;
      const ease = (x) => {
        x = clamp(x, 0, 1);
        return x * x * (3 - 2 * x);
      };
      const next = ease((age - 0.29) / 0.4) * ease(demoTime / 0.47);
      if (next > 0 && !state.lift) sound('lift');
      state.suction = age < 0.29 ? Math.sin((Math.PI * age) / 0.29) : 0;
      state.lift = next;
      state.bank = demoDir * ease(age / 0.34);
      state.fanPhase += seconds * 51;
      put(
        'liftDemoLabel',
        age < 0.29
          ? '風扇吸附'
          : demoTime <= 0.47
            ? '準備着地'
            : demoDir > 0
              ? '凌空右彎'
              : '凌空左彎',
      );
      demoTime -= seconds;
      if (demoTime <= 0) endDemo();
      dirty = true;
    }
    const cur = state.jet + state.spiral;
    if (cur !== state.pose) {
      const speed = cur < state.pose ? (cur < 1 ? 1 : 1.7) : 1.65;
      const amount = Math.min(0.12, raw) * speed;
      const u =
        cur < state.pose ? Math.min(state.pose, cur + amount) : Math.max(state.pose, cur - amount);
      state.jet = Math.min(1, u);
      state.spiral = Math.max(0, u - 1);
      dirty = true;
    }
    if (
      car >= 5 &&
      state.spiral > 0 &&
      !lite &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      $('manual').hidden &&
      $('screenHelp').hidden
    ) {
      state.phase += Math.min(0.1, raw) * 4.8;
      dirty = true;
    }
    if (spin && $('manual').hidden && $('screenHelp').hidden) {
      state.az += Math.min(0.1, raw) * 28;
      dirty = true;
    }
    if (dirty) {
      dirty = false;
      if (!instant.hidden && !lite) {
        instant.src = photo(car, state.az, state.paint);
        instant.style.transform = 'scale(' + state.zoom + ')';
      } else if (lite || track.models[car]) track.show(car, state);
    }
    return;
  }
  if (stage !== 'race' || !game) return;
  const dt = Math.min(0.14, raw);
  if (cd > 0) {
    cd = Math.max(0, cd - dt);
    let n = Math.ceil(cd);
    if (n !== prevCount) {
      prevCount = n;
      put('count', n || 'GO!');
      sound(n ? 'count' : 'green');
    }
    sample();
    motor(game.player, input.throttle);
    if (dirty) {
      track.draw(game);
      dirty = false;
    }
    return;
  }
  if (game.t > 0.7) put('count', '');
  sample();
  accum += dt;
  for (; accum >= 1 / 120; accum -= 1 / 120) game.step(1 / 120, input);
  if (alertClock > 0) {
    alertClock -= dt;
    if (alertClock <= 0) put('alert', '');
  }
  let d = game.player;
  for (let e of game.events) {
    if (e !== 'interrupted') sound(e);
    if (e === 'armed') banner('已預備螺旋升壓', 0.85);
    if (e === 'spiral') banner('螺旋升壓', 0.96);
    if (e === 'interrupted') banner('撞擊中止升壓', 0.9);
    if (e === 'lap' && game.practice == null) {
      let t = d.laps.at(-1);
      if (t < best) {
        best = t;
        storage.set(recordKey('lap-') + car + '-' + assist, t);
        put('best', time(t));
      }
      banner('第 ' + (d.lap - 1) + ' 圈  ' + time(t), 2);
    }
  }
  game.events.length = 0;
  if (d.end !== null) {
    finish();
    return;
  }
  if (quality === 0) {
    slow = raw > 0.034 ? slow + 1 : Math.max(slow - 1, 0);
    quick = raw < 0.019 ? quick + 1 : 0;
    if (slow >= 14) {
      track.qualityScale(Math.max(0.71, track.scale * 0.82));
      slow = 0;
    }
    if (quick > 145) {
      track.qualityScale(Math.min(1.44, track.scale + 0.1));
      quick = 0;
    }
  }
  track.draw(game);
  hud();
  motor(d, input.throttle);
}
fitScreen(() => {
  dirty = true;
  if (stage === 'track') course($('map'));
  if (stage === 'garage') requestAnimationFrame(centerCar);
  if (!$('vista').hidden) paintVista();
  if (stage === 'race' && paused) track.draw(game);
});
requestAnimationFrame(animate);
function finish() {
  if (game.speedRun) {
    sound('finish');
    endSpeedRun(true);
    return;
  }
  if (game.practice != null) {
    show('track');
    sound('finish');
    say('試跑完成　' + time(game.t) + '　不計入圈速');
    return;
  }
  const d = game.player,
    rank = d.rank,
    fast = Math.min(...d.laps),
    carName = (d.car.zh ? d.car.zh + ' / ' : '') + d.car.name;
  if (fast < best) storage.set(recordKey('lap-') + car + '-' + assist, fast);
  const k = recordKey('total-') + car + '-' + game.count + '-' + assist,
    record = Number(storage.get(k, 'Infinity'));
  if (d.end < record) storage.set(k, d.end);
  show('results');
  sound('finish');
  put(
    'byline',
    d.end < record ? 'PERSONAL BEST' : venue.en + '  /  ' + (venue.open ? 'STAGE' : laps + ' LAPS'),
  );
  put('finalRank', 'P' + rank);
  put('playerName', pilot);
  $('endCar').src = pics[car].src;
  const stats = [
    ['總時間', time(d.end)],
    venue.open ? ['最高海拔', (venue.data.hi ?? 874) + ' m'] : ['最快圈速', time(fast)],
    ['極速 km/h', Math.floor(d.max + 1e-7)],
  ];
  $('summary').innerHTML = stats.map(([l, v]) => '<div>' + l + '<b>' + v + '</b></div>').join('');
  $('standing').replaceChildren();
  for (const a of game.order) {
    const el = document.createElement('div');
    el.className = 'row' + (d === a ? ' me' : '');
    const b = document.createElement('b'),
      s = document.createElement('span'),
      small = document.createElement('small'),
      tm = document.createElement('em');
    b.textContent = a.rank;
    s.textContent = a.name;
    small.textContent = a.car.name;
    tm.textContent = a.end !== null ? time(a.end) : '−' + Math.ceil(L * game.count - a.s) + ' m';
    s.append(small);
    el.append(b, s, tm);
    $('standing').append(el);
  }
  sharedText =
    '《高智能方程式Geo》' +
    venue.name +
    ' · ' +
    (venue.open ? '單程' : laps + ' 圈') +
    '\n' +
    pilot +
    ' ｜ ' +
    carName +
    ' ｜ 第 ' +
    rank +
    ' 名 / 6\n' +
    stats.map(([l, v]) => l + ' ' + v).join('　') +
    (game.spirals ? '\n螺旋升壓 ' + game.spirals + ' 次' : '') +
    (game.lifts ? '\n凌空過彎 ' + game.lifts + ' 次' : '') +
    (location.protocol === 'https:' ? '\n' + location.href.split('#')[0] : '');
  savedCard = makeCard(d, fast, rank);
}
function makeCard(d, fast, rank) {
  const a = document.createElement('canvas');
  a.width = 1440;
  a.height = 810;
  const c = a.getContext('2d');
  c.fillStyle = '#071529';
  c.fillRect(0, 0, a.width, a.height);
  if (venue.id === 'hk' && coverArt.complete && coverArt.width) {
    c.drawImage(coverArt, -160, 0, 1600, 763);
    let back = c.createLinearGradient(0, 0, 0, 790);
    back.addColorStop(0, '#07112466');
    back.addColorStop(0.34, '#071124ae');
    back.addColorStop(0.73, '#071124ee');
    back.addColorStop(1, '#071124');
    c.fillStyle = back;
    c.fillRect(0, 0, a.width, a.height);
  }
  if (venue.id !== 'hk') {
    if (venue.id === 'hakone') lakePanorama(a);
    else {
      let g = c.createLinearGradient(0, 0, 1370, 760);
      g.addColorStop(0, '#16356a');
      g.addColorStop(1, '#611543');
      c.fillStyle = g;
      c.fillRect(0, 0, 1440, 810);
    }
    c.fillStyle = '#041326be';
    c.fillRect(0, 0, 1440, 810);
    const path = venue.data.center,
      xs = path.map((q) => q[0]),
      zs = path.map((q) => q[1]),
      left = Math.min(...xs),
      right = Math.max(...xs),
      top = Math.min(...zs),
      bottom = Math.max(...zs);
    c.beginPath();
    for (const [x, z] of path)
      c.lineTo(730 + (540 * (x - left)) / (right - left), 35 + (465 * (z - top)) / (bottom - top));
    if (!venue.open) c.closePath();
    c.strokeStyle = '#85aff279';
    c.lineWidth = 6;
    c.stroke();
  }
  function write(text, x, y, size, color = 'white', face = 'Han', width = 1200) {
    c.font = 'bold ' + size + 'px ' + face + ', Han, sans-serif';
    c.fillStyle = color;
    c.fillText(text, x, y, width);
  }
  write('高智能方程式', 75, 102, 50);
  write('GEO', 397, 102, 53, '#ff6124', 'Race');
  write(venue.name + '   /   ' + (venue.open ? '單程' : laps + ' 圈'), 75, 166, 32, '#deedff');
  write('P' + rank, 65, 409, 230, '#ff6023', 'Dash');
  write(pilot, 79, 507, 58, '#f7fbff', 'Han', 500);
  write(d.car.zh ? d.car.name : d.car.name.toUpperCase(), 81, 563, 43, '#afdbfa', 'Barlow', 510);
  if (game.lifts) write('凌空過彎  ' + game.lifts + ' 次', 83, 601, 23, '#ffc460', 'Han', 490);
  if (pics[car].complete) c.drawImage(pics[car], 605, 83, 768, 498);
  c.fillStyle = '#8eb8dc70';
  c.fillRect(80, 619, 1280, 2);
  [
    ['總時間', time(d.end)],
    venue.open ? ['最高海拔', (venue.data.hi ?? 874) + ' m'] : ['最快圈速', time(fast)],
    ['極速', Math.floor(d.max + 1e-7) + ' KM/H'],
  ].forEach(([k, v], i) => {
    let x = [81, 520, 978][i];
    write(k, x, 675, 28, '#abc5db');
    write(v, x, 757, 74, '#fff', 'Dash');
  });
  return new Promise((resolve) => a.toBlob(resolve, 'image/png'));
}
async function copy() {
  try {
    await navigator.clipboard.writeText(sharedText);
    say('已複製比賽成績');
  } catch {
    const a = document.createElement('textarea');
    a.value = sharedText;
    document.body.append(a);
    a.focus();
    a.select();
    const ok = document.execCommand('copy');
    a.remove();
    if (ok) say('已複製比賽成績');
    else window.prompt('請複製比賽成績', sharedText);
  }
}
tap('copy', copy);
tap('share', async () => {
  try {
    if (!navigator.share) {
      await copy();
      return;
    }
    const pic = new File([await savedCard], 'Formula-Geo.png', { type: 'image/png' }),
      data = { title: '高智能方程式Geo', text: sharedText };
    if (navigator.canShare?.({ files: [pic] })) data.files = [pic];
    await navigator.share(data);
  } catch (e) {
    if (e.name !== 'AbortError') await copy();
  }
});
tap('card', async () => {
  const url = URL.createObjectURL(await savedCard),
    a = document.createElement('a');
  a.href = url;
  a.download = 'Formula-Geo-' + venue.id + '-' + game.count + 'L-P' + game.player.rank + '.png';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});
