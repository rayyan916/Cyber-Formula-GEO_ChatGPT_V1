import { hk, L, point, street, wrap, venue, clamp } from './race.js';
const route = hk.center;
const start = point(0),
  tau = Math.PI * 2;
let pinned = null;
function hkMap(canvas) {
  const d = Math.min(devicePixelRatio || 1, 2.2),
    W = (canvas.width = Math.round(canvas.clientWidth * d)),
    H = (canvas.height = Math.round(canvas.clientHeight * d));
  if (!W || !H) return;
  const c = canvas.getContext('2d'),
    scale = Math.min(W / 3920, H / 1980),
    X = (x) => W * 0.5 + (x - 1763) * scale,
    Y = (z) => H * 0.528 + (z + 157) * scale;
  c.fillStyle = '#071a32';
  c.fillRect(0, 0, W, H);
  const pin = document.getElementById('pin'),
    link = document.getElementById('streetLink');
  function mark(s) {
    const p = point(s),
      lat = (22.28 - p.z / 110742).toFixed(6),
      lon = (114.16 + p.x / 103053).toFixed(6);
    pin.hidden = false;
    pin.style.left = (100 * X(p.x)) / W + '%';
    pin.style.top = (100 * Y(p.z)) / H + '%';
    link.textContent = street(s)[1] + '街景 ↗';
    link.href =
      'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' +
      lat +
      '%2C' +
      lon +
      '&heading=' +
      Math.round((360 + (Math.atan2(p.fx, -p.fz) * 180) / Math.PI) % 360) +
      '&pitch=3&fov=86';
  }
  if (pinned != null) mark(pinned);
  canvas.onclick = (e) => {
    const rect = canvas.getBoundingClientRect(),
      x = ((e.clientX - rect.left) * W) / rect.width,
      y = ((e.clientY - rect.top) * H) / rect.height;
    let min = Infinity;
    for (let s = 0; s < L; s += 4) {
      const p = point(s),
        q = (X(p.x) - x) ** 2 + (Y(p.z) - y) ** 2;
      if (q < min) {
        min = q;
        pinned = s;
      }
    }
    mark(pinned);
  };
  const blue = '#12283c';
  c.fillStyle = blue;
  c.fillRect(0, Y(-288), W, H);
  for (let r of hk.coast) {
    const z0 = r[0][1];
    if (z0 < -1350 || z0 > 0 || r.length < 2) continue;
    c.beginPath();
    c.moveTo(X(r[0][0]), H);
    for (let p of r) c.lineTo(X(p[0]), Y(p[1]));
    c.lineTo(X(r.at(-1)[0]), H);
    c.fill();
  }
  function plot(arr, s = 0) {
    c.beginPath();
    for (let j = s; j < arr.length; j += 2) c.lineTo(X(arr[j]), Y(arr[j + 1]));
  }
  c.fillStyle = '#163c41';
  for (let r of hk.parks) {
    plot(r);
    c.fill();
  }
  c.fillStyle = '#203a51';
  for (let b of hk.buildings) {
    plot(b, 1);
    c.fill();
  }
  c.strokeStyle = '#324d64';
  c.lineWidth = Math.max(0.56, 6 * scale);
  for (let a of hk.roads) {
    plot(a);
    c.stroke();
  }
  c.strokeStyle = '#7997aa0d';
  c.lineWidth = 1;
  for (let i = 0; i < W + H; i += W / 24) {
    c.beginPath();
    c.moveTo(0, i);
    c.lineTo(W, i);
    c.moveTo(i, 0);
    c.lineTo(i, H);
    c.stroke();
  }
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  for (let p of route) c.lineTo(X(p[0]), Y(p[1]));
  c.closePath();
  const sw = W / 151;
  for (let [col, r] of [
    ['#041327', 2.35],
    ['#ff7437', 1.3],
    ['#ffb454', 0.42],
  ]) {
    c.lineWidth = r * sw;
    c.strokeStyle = col;
    c.stroke();
  }
  for (let s of [490, 1480, 2600, 3690, 4690, 6030, 6670]) {
    const p = point(s);
    c.save();
    c.translate(X(p.x), Y(p.z));
    c.rotate(Math.atan2(p.fz, p.fx));
    c.scale(sw, sw);
    c.beginPath();
    c.moveTo(1.7, 0);
    c.lineTo(-1.2, -1.5);
    c.lineTo(-0.65, 0);
    c.lineTo(-1.2, 1.5);
    c.closePath();
    c.fillStyle = 'white';
    c.strokeStyle = '#c74617';
    c.lineWidth = 0.4;
    c.stroke();
    c.fill();
    c.restore();
  }
  function label(name, x, y, col = '#eef7ff', size = 0.031) {
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.font = 'bold ' + Math.floor(W * size) + 'px Han,sans-serif';
    c.strokeStyle = '#071423';
    c.lineWidth = W / 125;
    c.strokeText(name, X(x), Y(y));
    c.fillStyle = col;
    c.fillText(name, X(x), Y(y));
  }
  label('金鐘', 475, 354);
  label('灣仔', 1547, 467);
  label('銅鑼灣', 2514, 201);
  label('會展', 1390, -464, '#a9cddd', 0.027);
  label('維多利亞港', 2104, -730, '#759abb', 0.029);
  label('天后', 3350, -774, 'white', 0.032);
  const ax = X(start.x),
    ay = Y(start.z);
  c.beginPath();
  c.arc(ax, ay, sw * 1.47, 0, tau);
  c.fillStyle = '#fff';
  c.fill();
  c.lineWidth = sw * 0.5;
  c.strokeStyle = '#ff5e22';
  c.stroke();
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      c.fillStyle = (i + j) % 2 ? '#fff' : '#0b1a2b';
      c.fillRect(ax + (i - 2) * sw * 0.45, ay + (j - 2) * sw * 0.45, sw * 0.45, sw * 0.45);
    }
}
function hkMini(canvas, race) {
  const c = canvas.getContext('2d'),
    X = (x) => x * 0.142 + 7,
    Y = (y) => y * 0.142 + 111;
  c.clearRect(0, 0, 520, 174);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  for (let p of route) c.lineTo(X(p[0]), Y(p[1]));
  c.closePath();
  c.lineWidth = 12;
  c.strokeStyle = '#030b1e';
  c.stroke();
  c.lineWidth = 6;
  c.strokeStyle = '#b6ccde';
  c.stroke();
  c.fillStyle = '#fff';
  c.fillRect(X(start.x) - 14, Y(start.z) - 3, 30, 6);
  for (let d of race.all) {
    let p = point(d.s),
      me = d === race.player;
    c.beginPath();
    c.arc(X(p.x), Y(p.z), me ? 13 : 7.5, 0, tau);
    c.fillStyle = me ? '#ff6429' : '#5fe8ff';
    c.fill();
    c.lineWidth = me ? 4 : 3;
    c.strokeStyle = me ? '#fff' : '#061735';
    c.stroke();
  }
}

let selectedPin = null,
  previous = null,
  miniBG = null;
function bounds(p) {
  const xs = p.map((q) => q[0]),
    zs = p.map((q) => q[1]);
  return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...zs), b: Math.max(...zs) };
}
export function course(canvas) {
  const v = venue;
  const spots = document.getElementById('spots');
  canvas.parentNode.classList.toggle('expedition', !!v.expedition);
  spots.hidden = !v.kansai && !v.expedition;
  if (previous !== v) {
    if (v.kansai || v.expedition) {
      spots.replaceChildren(new Option('地標試跑', ''));
      const picks = v.expedition
        ? v.data.spots
        : v.id === 'osaka'
          ? [
              [0, '伊丹空港'],
              [14290, '梅田・環狀線'],
              [18280, '大阪城'],
              [24756, '御堂筋・心齋橋'],
              [25312, '道頓堀'],
              [27140, '新世界・通天閣'],
              [33255, '住吉大社'],
              [42000, '港大橋'],
              [44270, '天保山大橋'],
              [57410, '環球影城外圍'],
              [60026, '此花大橋'],
              [63800, '淀川左岸線隧道'],
            ]
          : [
              [0, '清水寺・舞台'],
              [5436, '伏見稻荷大社'],
              [10100, '四條通・錦市場'],
              [12490, '二條城'],
              [15480, '三條通'],
              [23175, '渡月橋'],
              [23680, '嵐山竹林周邊'],
              [32660, '京都御所'],
              [37000, '哲學之路'],
              [39800, '祇園町家'],
              [40660, '清水寺・三重塔'],
            ];
      for (const [s, n] of picks) spots.add(new Option((s / 1000).toFixed(1) + ' · ' + n, s));
    }
    previous = v;
    selectedPin = pinned = miniBG = null;
    const link = document.getElementById('streetLink');
    document.getElementById('practice').hidden = true;
    link.textContent = v.hkNew ? '選點試跑或看街景' : '輕按路線選街景';
    link.removeAttribute('href');
    document.getElementById('pin').hidden = true;
  }
  if (v.id === 'hk') return hkMap(canvas);
  const a = v.data,
    d = Math.min(devicePixelRatio || 1, 2.2),
    W = (canvas.width = Math.round(canvas.clientWidth * d)),
    H = (canvas.height = Math.round(canvas.clientHeight * d));
  if (!W || !H) return;
  const c = canvas.getContext('2d'),
    top = document.getElementById('courses').getBoundingClientRect().height * d;
  const { l, r, t, b } = bounds(a.center),
    S = Math.max(0.8, Math.min(W / 413, H / 275)),
    bottom = v.expedition ? Math.max(34 * d, 0.11 * H) + (spots.offsetHeight + 6) * d : 0.094 * H,
    mid = v.expedition ? (H + top - bottom) * 0.5 : H * 0.47 + top * 0.51,
    span = v.expedition ? Math.max(H * 0.21, H - top - bottom - S * 27) : H * 0.79 - top,
    scale = Math.min((W * 0.8) / (r - l), span / (b - t));
  const X = (x) => W / 2 + (x - (l + r) / 2) * scale,
    Y = (z) => mid + (z - (t + b) / 2) * scale;
  const grad = c.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, v.open ? '#102f37' : '#0b203b');
  grad.addColorStop(1, '#071426');
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);
  function lines(rows, col, fill = false) {
    c.beginPath();
    for (const p of rows) {
      c.moveTo(X(p[0]), Y(p[1]));
      for (let k = 2; k < p.length; k += 2) c.lineTo(X(p[k]), Y(p[k + 1]));
      if (fill) c.closePath();
    }
    if (fill) {
      c.fillStyle = col;
      c.fill();
    } else {
      c.lineWidth = Math.max(0.44, S * 0.55);
      c.strokeStyle = col;
      c.stroke();
    }
  }
  if (v.hkNew) {
    const [mx, mz, n, k, step, h] = a.terrain;
    if (v.expedition) {
      const relief = document.createElement('canvas');
      relief.width = n;
      relief.height = k;
      const ctx = relief.getContext('2d'),
        img = ctx.createImageData(n, k);
      for (let i = 0; i < h.length; i++) {
        let y = h[i],
          ice = (v.id === 'seto' || (v.metro && !v.wet)) && y < 1,
          high = clamp((h[i - 1] - y) * 1.6, -40, 48);
        img.data.set(ice ? [12, 49, 78, 246] : [34 + high, 73 + high, 80 + high, 180], i * 4);
      }
      ctx.putImageData(img, 0, 0);
      c.drawImage(relief, X(mx - step / 2), Y(mz - step / 2), step * n * scale, step * k * scale);
    } else
      for (let j = 0; j < k; j++)
        for (let i = 0; i < n; i++) {
          const ix = j * n + i,
            y = h[ix];
          if (y < 2) continue;
          const f = clamp(0.15 + (h[ix - 1] - y) * 0.0018 + y * 0.00045, 0.09, 0.4);
          c.fillStyle = 'rgba(70,160,142,' + f + ')';
          c.fillRect(
            X(mx + (i - 0.5) * step),
            Y(mz + (j - 0.5) * step),
            Math.max(1, step * scale + 0.25),
            Math.max(1, step * scale + 0.25),
          );
        }
  } else if (v.open) {
    const [mx, mz, n, k, step, h] = a.terrain;
    for (let j = 0; j < k; j++)
      for (let i = 0; i < n; i++) {
        const y = h[j * n + i],
          m = clamp((h[j * n + i - 1] - y) / 55, -1, 1);
        c.fillStyle = 'rgba(88,172,142,' + (0.09 + 0.126 * m + 0.018 * Math.floor(y / 130)) + ')';
        c.fillRect(X(mx + i * step), Y(mz + j * step), step * scale + 1, step * scale + 1);
      }
    lines([a.lake.flat()], '#0b3956', true);
  } else lines(a.land, '#112641', true);
  lines(a.roads, '#88b0c82f');
  lines(a.water, v.hkNew ? '#50a5bb75' : '#193653', !v.hkNew);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.beginPath();
  for (const [x, z] of a.center) c.lineTo(X(x), Y(z));
  if (!v.open) c.closePath();
  for (const [color, w] of [
    ['#041127', 7],
    ['#ffeede', 4.6],
    ['#ff632e', 2.8],
  ]) {
    c.strokeStyle = color;
    c.lineWidth = w * S;
    c.stroke();
  }
  function name(t, x, y, col = '#e6f5ff') {
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.font = 'bold ' + Math.round(11.6 * S) + 'px Han,sans-serif';
    c.strokeStyle = '#061222';
    c.lineWidth = S * 3;
    c.strokeText(t, x, y);
    c.fillStyle = col;
    c.fillText(t, x, y);
  }
  function label(m, t, ax, ay, color) {
    const p = point(m);
    name(t, X(p.x) + S * ax, Y(p.z) + S * ay, color);
  }
  if (v.expedition) {
    const keep = [],
      sz = 11.6 * S;
    const samples = a.center.filter((_, k) => k % 3 === 0).map(([x, z]) => [X(x), Y(z)]);
    const pins = [point(0), point(L)].map((q) => [X(q.x), Y(q.z)]);
    for (let [m, text, ax, ay] of a.labels) {
      const p = point(m),
        x = X(p.x),
        y = Y(p.z),
        w = (text.length * sz) / 2 + S * 4,
        h = sz * 0.67;
      const order = ax >= 0 ? [1, -1] : [-1, 1];
      let winner = null;
      for (let sign of order)
        for (let dy of [ay * S, 0, -sz * 1.39, sz * 1.39, -sz * 2.7, sz * 2.7])
          for (let reach of [0, sz * 1.4, sz * 2.7]) {
            const xx = x + sign * (w + sz * 0.64 + reach),
              yy = clamp(y + dy, top + h + 3 * S, H - bottom - h);
            if (
              xx - w < 0 ||
              xx + w > W ||
              keep.some(([X, Y, W]) => Math.abs(X - xx) < W + w && Math.abs(Y - yy) < h * 2.17)
            )
              continue;
            if (pins.some(([X, Y]) => Math.abs(X - xx) < w + 5 * S && Math.abs(Y - yy) < h + 4 * S))
              continue;
            if (samples.some(([X, Y]) => Math.abs(X - xx) < w + 1.5 * S && Math.abs(Y - yy) < h + 2 * S))
              continue;
            const score = Math.abs(y - yy) + reach + (sign === order[0] ? 0 : sz * 1.3);
            if (!winner || score < winner.score) winner = { xx, yy, sign, score };
          }
      if (!winner) continue;
      const { xx, yy, sign, score } = winner;
      if (score > sz * 0.9) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(xx - sign * w, yy);
        c.strokeStyle = '#ffcb757a';
        c.lineWidth = 0.94 * S;
        c.stroke();
      }
      name(text, xx, yy, '#ffe7ba');
      keep.push([xx, yy, w]);
    }
  } else if (v.id === 'osaka') {
    label(0, '伊丹空港', 42, 0);
    label(8400, '池田線', -31, 0);
    label(18500, '大阪城', 32, -9, '#ffdf96');
    label(25441, '道頓堀', 34, 4);
    label(33394, '住吉大社', 36, 1);
    label(44616, '天保山大橋', -45, 10, '#ffdf96');
    label(57580, '環球影城', -41, -9);
  } else if (v.id === 'kyoto') {
    label(0, '清水寺', 33, 3);
    label(5580, '伏見稻荷', -41, 0);
    label(12634, '二條城', -33, 0);
    label(23374, '渡月橋', -7, 15, '#ffdf96');
    label(32700, '京都御所', -17, -13);
    label(37300, '哲學之路', 24, -11);
  } else if (v.sea) {
    label(0, '南豐紗廠', -20, -17);
    label(7690, '青馬大橋', 6, 15, '#ffdf96');
    label(10000, '汲水門', -11, 16);
    label(25930, '機場', -17, 16);
    label(33000, '屯赤隧道', -31, 2, '#9ae2ff');
    label(40100, '屯門', -22, -8);
    label(50900, '深井', 0, -15);
  } else if (v.hkNew) {
    label(0, '皇后像廣場', -7, -15);
    label(602, '蘭桂坊', 19, 17);
    label(968, '大館', -10, -15);
    label(2140, '般咸道', 4, 16);
    label(3140, '香港大學', 10, 21);
    label(6100, '山道天橋', -27, -10, '#ffdf96');
    label(7295, '中山紀念公園', -8, -17, '#9ae2ff');
  } else if (v.open) {
    label(0, '箱根湯本', -15, -16);
    label(4210, '大平台', 11, 19);
    label(6300, '宮之下', -31, -8);
    label(8700, '小涌谷', -36, 0);
    label(a.summit, '874 m', 31, 1, '#ffd18c');
    label(L, '蘆之湖', -31, 4, '#9ae2ff');
  } else {
    label(0, '台場', -2, 17);
    label(1550, '芝浦', -27, 0);
    label(4390, '銀座', -23, 3);
    label(7620, '箱崎', 1, -14);
    label(11310, '深川', 27, 0);
    label(13100, '辰巳', 28, 2);
    label(15430, '有明', 7, 14);
    name('東京灣', X(310), Y(730), '#7db4dc');
    name('彩虹大橋', X(-1420), Y(1750), '#a8e9ff');
  }
  for (let s = 0; s < L; s += L / 7) {
    const p = point(s);
    c.save();
    c.translate(X(p.x), Y(p.z));
    c.rotate(Math.atan2(p.fz, p.fx));
    c.scale(S, S);
    c.fillStyle = '#fff';
    c.strokeStyle = '#cd471e';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(4, 0);
    c.lineTo(-3, -3);
    c.lineTo(-1.9, 0);
    c.lineTo(-3, 3);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  for (let z of v.open ? [0, L] : [0]) {
    const q = point(z),
      x = X(q.x),
      y = Y(q.z);
    c.fillStyle = '#ff6939';
    c.beginPath();
    c.arc(x, y, 6 * S, 0, tau);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, y, 4.4 * S, 0, tau);
    c.fill();
    if (!v.open || z === L)
      for (let i = -2; i < 2; i++)
        for (let j = -2; j < 2; j++)
          if ((i + j) % 2 === 0) {
            c.fillStyle = '#020819';
            c.fillRect(x + S * i * 1.5, y + S * j * 1.5, 1.5 * S, 1.5 * S);
          }
  }
  if (v.kansai || v.expedition)
    spots.onchange = () => {
      if (spots.value === '') return;
      selectedPin = +spots.value;
      mark(selectedPin);
    };
  function mark(m) {
    if (v.kansai || v.data.links?.length > 1) {
      const k = v.expedition
        ? Math.max(0, v.data.sections.filter((s) => s <= m).length - 1)
        : v.id === 'osaka'
          ? m < 33393
            ? 0
            : m < 58636
              ? 1
              : 2
          : m < 12634
            ? 0
            : m < 32261
              ? 1
              : 2;
      const a = document.getElementById('mapsLink');
      a.href = v.data.links[k];
      a.textContent = '地圖 ' + String.fromCodePoint(9312 + k) + ' ↗';
    }
    if (v.hkNew) {
      const b = document.getElementById('practice');
      b.hidden = false;
      b.dataset.s = String(m);
      b.textContent = '由 ' + (m / 1000).toFixed(1) + ' km 試跑';
    }
    const q = point(m),
      link = document.getElementById('streetLink'),
      el = document.getElementById('pin'),
      lat = a.origin[1] + q.z / a.scale[1],
      lon = a.origin[0] + q.x / a.scale[0];
    el.hidden = false;
    el.style.left = (X(q.x) / W) * 100 + '%';
    el.style.top = (Y(q.z) / H) * 100 + '%';
    link.textContent =
      (v.expedition && spots.value !== ''
        ? v.data.spots.find(([s]) => s === m)?.[1] || street(m)[1]
        : street(m)[1]) + '街景 ↗';
    link.href =
      'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' +
      lat.toFixed(6) +
      '%2C' +
      lon.toFixed(6) +
      '&heading=' +
      Math.round((360 + (Math.atan2(q.fx, -q.fz) * 180) / Math.PI) % 360);
  }
  if (selectedPin !== null) mark(selectedPin);
  canvas.onclick = (e) => {
    const b = canvas.getBoundingClientRect(),
      x = ((e.clientX - b.x) * W) / b.width,
      z = ((e.clientY - b.y) * H) / b.height;
    let min = Infinity;
    for (let m = 0; m < L; m += 4) {
      const q = point(m),
        dist = (X(q.x) - x) ** 2 + (Y(q.z) - z) ** 2;
      if (dist < min) {
        min = dist;
        selectedPin = m;
      }
    }
    if (v.kansai || v.expedition) spots.selectedIndex = 0;
    mark(selectedPin);
  };
}
export function miniMap(canvas, race) {
  if (venue.id === 'hk') {
    if (canvas.width !== 520 || canvas.height !== 174) {
      canvas.width = 520;
      canvas.height = 174;
    }
    return hkMini(canvas, race);
  }
  const c = canvas.getContext('2d');
  if (!miniBG || miniBG.id !== venue.id) {
    const w = (canvas.width = 360),
      h = (canvas.height = 160),
      img = document.createElement('canvas');
    img.width = w;
    img.height = h;
    const g = img.getContext('2d'),
      p = venue.data.center,
      f = bounds(p);
    const X = (x) => 16 + ((x - f.l) / (f.r - f.l)) * (w - 32),
      Y = (z) => 14 + ((z - f.t) / (f.b - f.t)) * (h - 28);
    g.lineJoin = 'round';
    g.beginPath();
    for (const [x, z] of p) g.lineTo(X(x), Y(z));
    if (!venue.open) g.closePath();
    g.strokeStyle = '#000b1e';
    g.lineWidth = 10;
    g.stroke();
    g.strokeStyle = '#c6deed';
    g.lineWidth = 5;
    g.stroke();
    const end = point(L);
    g.fillStyle = '#ffe5ac';
    g.fillRect(X(end.x) - 5, Y(end.z) - 6, 10, 12);
    miniBG = { id: venue.id, img, X, Y };
  }
  const { img, X, Y } = miniBG;
  c.clearRect(0, 0, 360, 160);
  c.drawImage(img, 0, 0);
  for (const a of race.all) {
    const p = point(a.s),
      me = a === race.player;
    c.fillStyle = me ? '#fb561d' : '#75e9ff';
    c.strokeStyle = me ? 'white' : '#021027';
    c.lineWidth = me ? 3 : 1.5;
    c.beginPath();
    c.arc(X(p.x), Y(p.z), me ? 9 : 5.2, 0, tau);
    c.fill();
    c.stroke();
  }
}
