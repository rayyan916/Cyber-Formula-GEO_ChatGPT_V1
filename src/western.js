// Hong Kong. All distances refer to the rounded game line in metres.
// Offsets in a local frame are (right, height, forward).
import * as T from 'three';
import { Batch, canvasTex, textureBank } from './world.js';
import { strip } from './japan.js';
import { point, venue, L, wrap, clamp, mix } from './race.js';
import { sunlight } from './hk-light.js';
import { landmarks, gantries, frame, box } from './hk-landmarks.js';
let seed;
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const within = (s, a, b) => s >= a && s < b;
const paint = (o = {}) =>
  new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false, ...o });
function shade(s, i = 2) {
  const a = venue.data.shade;
  let p = wrap(s) / (venue.sea ? 4 : 1),
    j = Math.floor(p);
  const light = (k) => (parseInt(a[k % a.length], 32) & (1 << i) ? 0.09 : 0.98);
  return mix(light(j), light(j + 1), p - j);
}
// The terrain samples are elevations of the ground. Remove the ground along
// cuts and leave a free corridor for flyover decks and vertical road changes.
function relief(scene, mat) {
  const sea = venue.sea,
    [x, z, n, m, dx, heights] = venue.data.terrain;
  const h = heights.map((y) => (y < 1 ? -3 : y - 1.9));
  const nodes = [];
  for (let s = 0; s < L; s += sea ? 22 : 8) {
    const p = point(s);
    if (sea && s > 30504 && s < 35981) continue;
    let col = Math.floor((p.x - x) / dx),
      row = Math.floor((p.z - z) / dx);
    for (let j = row - 1; j <= row + 2; j++)
      for (let i = col - 1; i <= col + 2; i++) {
        const d = Math.hypot(i * dx + x - p.x, j * dx + z - p.z),
          k = j * n + i;
        if (d < dx * 1.46 + 10) h[k] = Math.min(h[k], p.y - 2.2);
      }
  }
  const color = (y, t) => {
    if (y <= 1) return sea ? 0x625760 : 0x70777a;
    if (y < 13) return sea ? 0x81656a : 0x8e9493;
    const l = clamp(0.59 + 0.28 * t + 0.07 * random(), 0.32, 1.14);
    return new T.Color(sea ? 0x695a5f : 0x4b784b).multiplyScalar(l).getHex();
  };
  for (let row = 0; row < m - 1; row += 25)
    for (let col = 0; col < n - 1; col += 25) {
      let b = new Batch();
      const vert = (k) => [x + (k % n) * dx, h[k], z + Math.floor(k / n) * dx];
      for (let j = row; j < Math.min(row + 25, m - 1); j++)
        for (let i = col; i < Math.min(col + 25, n - 1); i++) {
          let k = j * n + i;
          if (Math.max(h[k], h[k + 1], h[k + n], h[k + n + 1]) < -0.7) continue;
          const t = (h[k + 1] - h[k]) / dx;
          b.quad(
            vert(k),
            vert(k + 1),
            vert(k + n + 1),
            vert(k + n),
            color(h[k], t),
            1,
            1,
            0,
            0,
            color(h[k + n], t),
          );
        }
      const o = b.draw(scene, mat);
      if (o) nodes.push(o);
    }
  const coast = new Batch();
  for (const row of venue.data.water)
    for (let i = 2; i < row.length; i += 2) {
      let x = row[i - 2],
        z = row[i - 1],
        X = row[i],
        Z = row[i + 1];
      coast.wall(
        x,
        z,
        X,
        Z,
        -0.75,
        1.12,
        sea ? 0x362c45 : 0x384a5a,
        1,
        1,
        sea ? 0xcd916a : 0xc5bbb0,
      );
    }
  let o = coast.draw(scene, mat);
  if (o) nodes.push(o);
  return nodes;
}
// Curtain-wall glass at the commercial centre, and airside glazing.
function glazing(warm) {
  return canvasTex(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, h, 80, 0);
    for (const [x, c] of warm
      ? [
          [0, '#49364f'],
          [0.46, '#9f7272'],
          [0.7, '#e29d73'],
          [1, '#646785'],
        ]
      : [
          [0, '#273543'],
          [0.57, '#87a4b8'],
          [1, '#6286a4'],
        ])
      g.addColorStop(x, c);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const step = warm ? 64 : 32;
    for (let y = 0; y < h; y += 64)
      for (let x = 0; x < w; x += step) {
        ctx.fillStyle = 'rgba(6,19,33,' + (((x * 7 + y * 3) % 101) / 101) * 0.18 + ')';
        ctx.fillRect(x, y, step, 64);
        ctx.fillStyle = '#0e172d';
        ctx.fillRect(x, y, 1.5, 64);
        ctx.fillRect(x, y + 58, step, 6);
        ctx.fillStyle = warm ? '#ffd8b58e' : '#dfefff94';
        ctx.fillRect(x + 2, y, 1.75, 64);
        ctx.fillRect(x, y + 56, step, 2.3);
        if (warm && (x + y) % 192 !== 0) {
          ctx.fillStyle = '#ffddaa';
          ctx.fillRect(x + 5, y + 11, step - 11, 2);
        }
      }
  });
}
function districts(scene, mt) {
  const sea = venue.sea,
    cells = new Map();
  const curtain = paint({ map: glazing(sea) });
  mt.walls.push(curtain);
  const hub = point(sea ? 26430 : 0);
  for (const [y, H, ...coords] of venue.data.buildings) {
    const cx = coords[0] - hub.x,
      cz = coords[1] - hub.z;
    const terminal = sea && Math.abs(cx) < 870 && Math.abs(cz) < 1190;
    const cbd = !sea && Math.abs(cx) < 590 && Math.abs(cz) < 495;
    const h = terminal ? Math.min(H, 21 + (Math.abs(coords[0]) % 9)) : H;
    // Leave room for the custom historic buildings in the Central district.
    if (
      !sea &&
      coords.some(
        (x, i) =>
          i % 2 === 0 &&
          ((Math.abs(x + 847) < 36 && Math.abs(coords[i + 1] + 19) < 28) ||
            (Math.abs(x - 1480) < 34 && Math.abs(coords[i + 1] - 343) < 30)),
      )
    )
      continue;
    const key = Math.floor(coords[0] / 420) + '/' + Math.floor(coords[1] / 420);
    if (!cells.has(key))
      cells.set(key, {
        edges: new Batch(),
        ads: new Batch(),
        facades: Array.from({ length: 9 }, () => new Batch()),
      });
    const { edges, ads, facades } = cells.get(key);
    const k =
      terminal || (cbd && h > 36 && random() < 0.65)
        ? 8
        : (h > 86 || random() < 0.17 ? 4 : 0) + Math.floor(random() * 4);
    const glass = facades[k],
      type = k > 3;
    const v = [];
    for (let i = 0; i < coords.length; i += 2) v.push(new T.Vector2(coords[i], coords[i + 1]));
    const side = T.ShapeUtils.isClockWise(v) ? 1 : -1;
    const end = y + h;
    for (let i = 0; i < v.length; i++) {
      const a = v[i],
        b = v[(i + 1) % v.length],
        x = a.x,
        z = a.y,
        X = b.x,
        Z = b.y;
      const len = a.distanceTo(b);
      if (len < 0.1) continue;
      let w = Math.max(1, Math.round(len / (type ? 22 : 14)));
      const orient = (side * ((Z - z) * 1 + (X - x) * 0.45)) / len,
        bright = orient > 0.15;
      const color = sea ? (bright ? 0xffb679 : 0x8d80a2) : bright ? 0xfff4ec : 0xbccae2;
      let base = sea ? (bright ? 0xb76b5a : 0x5d5575) : bright ? 0xd2cab8 : 0x899db7;
      glass.wall(x, z, X, Z, y + 4, end, base, w, Math.max(0.13, (h - 4) / 25), color);
      glass.wall(x, z, X, Z, y - 12, y + 4, 0x272a38, w, 0.8, base);
      if (h > 8 && len > 4.5 && !type && random() > 0.4) {
        const uv = Math.floor(random() * 8) / 8;
        ads.quad(
          [x, y + 2.38, z],
          [X, y + 2.38, Z],
          [X, y + 4, Z],
          [x, y + 4, z],
          0xfff7f2,
          side * w,
          0.123,
          0,
          uv,
        );
      }
      if (len > 10 && h > 8) {
        edges.wall(x, z, X, Z, end, end + 0.68, sea ? 0x9d7b77 : 0xdad7cd);
        edges.wall(x, z, X, Z, y + 4, y + 4.17, 0x49475a);
      }
    }
    const roof = (i) => [v[i].x, end, v[i].y];
    if (v.length < 14)
      for (const [a, b, c] of T.ShapeUtils.triangulateShape(v, [])) {
        edges.quad(roof(a), roof(b), roof(c), roof(a), sea ? 0xc09380 : 0xbebbb5);
      }
  }
  for (const { edges, ads, facades } of cells.values()) {
    edges.draw(scene, mt.post);
    ads.draw(scene, mt.shop);
    facades.forEach((b, i) => b.draw(scene, mt.walls[i]));
  }
}
function blocks() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#44474a';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 8; i++) {
        let x = i * 64 + (j % 2) * 32,
          y = j * 32,
          l = 81 + random() * 36;
        c.fillStyle = 'rgb(' + l + ',' + l * 0.98 + ',' + l * 0.9 + ')';
        c.fillRect(x + 1, y + 1, 62, 30);
        c.fillStyle = '#c5c0ab';
        c.fillRect(x + 2, y + 2, 60, 1.6);
        for (let r = 0; r < 52; r++) {
          c.fillStyle = r % 3 ? '#2324172b' : '#fffada19';
          c.fillRect(x + random() * 60, y + random() * 31, 4, 0.9);
        }
      }
  });
}
function tunnelTiles() {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#adb4b4';
    c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, h, 0, 0);
    for (const [n, t] of [
      [0, '#495667'],
      [0.3, '#b1aea4'],
      [0.65, '#e4e1d5'],
      [1, '#72788b'],
    ])
      g.addColorStop(n, t);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 8; j++) {
        c.fillStyle = 'rgba(60,65,85,' + random() * 0.145 + ')';
        c.fillRect(i * 32, j * 32, 32, 32);
        c.strokeStyle = '#41445340';
        c.lineWidth = 1.4;
        c.strokeRect(i * 32, j * 32, 32, 32);
      }
    c.fillStyle = '#087880';
    c.fillRect(0, 47, w, 23);
    c.fillStyle = '#a6fbe7';
    c.fillRect(0, 48, w, 3);
    c.fillStyle = '#142439';
    c.fillRect(0, 220, w, 36);
  });
}
function tree(b, p, u, base, height, sunset) {
  const x = frame(p, u, base),
    r = height * 0.46;
  for (let [dx, dz] of [
    [r * 0.74, r * 0.68],
    [-r * 0.68, r * 0.74],
  ]) {
    const at = (i, y) => [x[0] + dx * i, x[1] + y, x[2] + dz * i];
    b.quad(
      at(1, 0),
      at(-1, 0),
      at(-1, height),
      at(1, height),
      sunset ? 0x756580 : 0xcad8cb,
      1,
      1,
      0,
      0,
      sunset ? 0xffb684 : 0xffffed,
    );
  }
}
function courseMesh(scene, mt, light) {
  const sea = !!venue.sea;
  const stone = paint({ map: blocks() }),
    tiles = paint({ map: tunnelTiles() });
  const endBore = 35980,
    inside = (s) => sea && within(s, 30505, endBore);
  const grid = new Set([0, L, ...(sea ? [30505, endBore] : [])]);
  for (let s = 0; s < L;) {
    grid.add(s);
    let step = sea
      ? s < 900 || s > 57400 || within(s, 39950, 41650)
        ? 2
        : within(s, 30505, endBore) || s > 41200
          ? 5
          : 8
      : 2;
    if (Math.abs(point(s).k) > 0.028) step = Math.min(step, 1.45);
    s += step;
  }
  const meters = [...grid].sort((a, b) => a - b);
  let i = 0,
    nextLight = 7,
    nextSupport = 30,
    nextTree = 15,
    nextPost = 0;
  while (i < meters.length - 1) {
    let start = meters[i];
    const flat = new Batch(),
      road = new Batch(),
      trees = new Batch(),
      brick = new Batch(),
      kt = new Batch(),
      ads = new Batch(),
      fence = new Batch();
    for (; i < meters.length - 1 && meters[i] - start < (sea ? 460 : 242); i++) {
      const s = meters[i],
        e = meters[i + 1],
        p = point(s),
        q = point(e),
        d = e - s,
        bore = inside(s);
      const bridge = sea ? within(s, 6892, 10203) : false;
      const elevated = sea
        ? within(s, 940, 3925) ||
          within(s, 5650, 11000) ||
          within(s, 24230, 25500) ||
          within(s, 25830, 27210) ||
          within(s, 36730, 38540) ||
          within(s, 39600, 39900) ||
          within(s, 40212, 40468) ||
          within(s, 56060, 57190)
        : within(s, 5818, 6537);
      const coast = sea ? within(s, 41450, 56120) : within(s, 6950, 7955);
      const town = sea ? s < 940 || s > 57170 || within(s, 38540, 41460) : !elevated && !coast;
      const startV = frame.bind(null, p),
        endV = frame.bind(null, q);
      const slab = (set, a, b, h, t, col, uv = 0, other = col, wide = 1) => {
        const V = (v, x, y, pt) => v(x * pt.w, y);
        set.quad(
          V(startV, a, h, p),
          V(startV, b, t, p),
          V(endV, b, t, q),
          V(endV, a, h, q),
          col,
          wide,
          uv ? d / uv : 1,
          0,
          uv ? s / uv : 0,
          other,
        );
      };
      const w = p.w;
      const wallTex = (set, k, x0, x1, lo, hi, length, color) => {
        const u = d / length;
        if (k < 0)
          set.quad(
            startV(x0 * k * w, lo),
            endV(x0 * k * q.w, lo),
            endV(x1 * k * q.w, hi),
            startV(x1 * k * w, hi),
            color,
            u,
            1,
            s / length,
            0,
          );
        else
          set.quad(
            endV(x0 * k * q.w, lo),
            startV(x0 * k * w, lo),
            startV(x1 * k * w, hi),
            endV(x1 * k * q.w, hi),
            color,
            u,
            1,
            -e / length,
            0,
          );
      };
      // Four bands of irradiance computed against the projected building footprints.
      for (let j = 0; j < 4; j++) {
        const a = j * 0.5 - 1,
          u = a + 0.5;
        const ch = (m, k) => (bore ? 0x00ff00 : Math.round(255 * Math.sqrt(shade(m, k))) << 16);
        road.quad(
          startV(a * w, 0),
          startV(u * w, 0),
          endV(u * q.w, 0),
          endV(a * q.w, 0),
          ch(s, j),
          0.25,
          d / 16,
          j / 4,
          s / 16,
          ch(e, j),
        );
        const n = road.c.length;
        road.c[n - 9] = bore ? 0 : shade(s, j + 1);
        road.c[n - 6] = bore ? 0 : shade(e, j + 1);
      }
      const lane = sea && !bore && w > 7.5 ? 3 : 2;
      // Clip lane dashes to the current segment rather than the tessellation rate.
      for (let j = 1; j < lane; j++) {
        const u = (j / lane - 0.5) * 2,
          cycle = town ? 9 : 18;
        for (let f = Math.floor(s / cycle) * cycle; f < e; f += cycle) {
          const l = Math.max(f, s),
            r = Math.min(f + cycle * 0.41, e);
          if (l >= r) continue;
          const a = point(l),
            b = point(r);
          flat.quad(
            frame(a, u * a.w - 0.076, 0.027),
            frame(a, u * a.w + 0.076, 0.027),
            frame(b, u * b.w + 0.076, 0.027),
            frame(b, u * b.w - 0.076, 0.027),
            bore ? 0xd3d9e6 : 0xeee7d7,
          );
        }
      }
      if (bore) {
        slab(flat, -1, 1, 7.25, 7.25, 0x161d2b);
        for (const k of [-1, 1]) {
          slab(kt, k * 1.015, k * 1.015, 0.32, 4.9, 0xfff2e4, 9);
          slab(flat, k * 1.015, k * 0.78, 4.9, 7.25, 0x505557, 0, 0x38384a);
          slab(flat, k * 0.64, k * 0.71, 7.23, 7.23, 0x283243);
          slab(flat, k * 0.98, k * 0.974, 1.1, 1.19, 0xf6ae44);
          slab(flat, k * 0.98, k * 0.98, 0.05, 0.35, 0x343c4b);
          slab(flat, k * 0.98, k * 1.04, 0.35, 0.35, 0x808a95);
        }
        if (s >= nextLight) {
          for (const k of [-1, 1]) {
            box(flat, p, k * w * 0.82, 6.53, 0, 0.44, 0.2, 6.7, 0xffedcd, 0xfffccb);
            box(flat, p, k * w * 0.995, 0.41, 0, 0.25, 0.16, 1, 0xf5ca64);
          }
          if (s % 128 < 16) {
            box(flat, p, -w - 0.06, 0.33, 0, 0.54, 3.5, 1.98, 0x006866);
            box(flat, p, -w - 0.06, 3.83, 0, 0.54, 0.34, 2.1, 0x92ffdd);
          }
          nextLight = s + 15.6;
        }
      }
      for (const k of [-1, 1]) {
        const wall =
          (!sea && k < 0 && (within(s, 1720, 2620) || within(s, 5120, 5730))) ||
          (sea && k < 0 && ((coast && s % 1200 < 680) || within(s, 12100, 16500)));
        slab(flat, k * 0.893, k * (town ? 0.912 : 0.917), 0.032, 0.032, town ? 0xffc03f : 0xf2eee6);
        if (town) slab(flat, k * 0.934, k * 0.955, 0.032, 0.032, 0xffc03f);
        if (bore) continue;
        // Deck soffit, footway and shoulders. No solid fill below grade-separated roads.
        let apron = town ? 1.88 : elevated ? 1.085 : coast ? 1.19 : 1.44;
        if (!sea && (within(s, 3360, 3620) || within(s, 603, 762) || within(s, 2695, 2790)))
          apron = 1.14;
        if (sea && (s < 910 || s > 57530)) apron = 1.07;
        slab(
          flat,
          k,
          k * apron,
          0.055,
          0.055,
          town ? 0x98928b : elevated ? 0x64646e : sea ? 0x7b6562 : 0x9b9c93,
        );
        if (!elevated) {
          if (!coast || k === (sea ? -1 : 1)) {
            const land = town ? (sea ? 0x655666 : 0x868783) : sea ? 0x605647 : 0x688055;
            const width = town ? 4.6 : 6.8;
            if (!(
              (sea && (s < 950 || s > 57500 || within(s, 39970, 40520))) ||
              (!sea && (within(s, 3350, 3650) || within(s, 602, 760) || within(s, 2695, 2790)))
            ))
              slab(flat, k * apron, k * width, 0.035, -3.24, land, 0, land);
          }
          slab(flat, k * apron, k * apron, 0.055, -11, sea ? 0x54495b : 0x7f8485);
        } else slab(flat, k * apron, k * apron, 0.055, -1.4, 0x454956);
        const rail = !town || elevated;
        const low = rail ? 0.38 : 0.73;
        slab(flat, k, k, 0, low, sea ? 0x5c5261 : 0x6e7887);
        slab(flat, k, k * 1.04, low, low, sea ? 0xedc3a2 : 0xd9dee0);
        if (rail) {
          slab(
            flat,
            k * 1.009,
            k * 1.009,
            0.54,
            0.85,
            sea ? (k > 0 ? 0x928495 : 0xce9c8b) : 0x939fac,
          );
          slab(flat, k * 0.989, k * 1.009, 0.85, 0.86, sea ? 0xffcf9d : 0xe4e6ec);
          slab(flat, k * 1.004, k * 1.009, 0.64, 0.73, 0x444655);
          if (s >= nextPost && !(sea && within(s, 252, 302))) {
            strip(flat, startV(w * k * 1.024, 0), startV(w * k * 1.024, 0.98), 0.146, 0x505262);
            strip(
              flat,
              startV(w * k * 0.997, 0.52),
              startV(w * k * 0.997, 0.81),
              0.105,
              k === 1 ? 0xffc152 : 0xff6551,
            );
          }
        } else {
          if (i % 4 < 2)
            slab(flat, k * 0.996, k * 0.996, 0.11, 0.68, i % 8 < 4 ? 0xcf3633 : 0xd7dae1);
          if (s % 117 < 37) wallTex(ads, k, 0.993, 0.993, 0.07, 0.68, 5.5, 0xffffff);
          if (s % 197 > 125 && Math.abs(p.k) < 0.02)
            slab(fence, k * 1.04, k * 1.04, 0.7, 2.52, 0xffffff, 4.2);
        }
        if (wall) {
          const cliff = sea ? 4.9 : 5.75;
          wallTex(brick, k, 1.37, 1.39, 0.06, cliff, 8.1, sea ? 0xa8959a : 0xc8c7bd);
          slab(flat, k * 1.39, k * 1.45, cliff, cliff + 0.27, 0x716b66);
          if (!sea && s >= nextTree) {
            tree(trees, p, k * w * 1.46, cliff - 0.6, 10 + random() * 6, sea);
            for (let j = 0; j < 9; j++) {
              let r = random() * 2 - 1;
              strip(
                flat,
                startV(k * w * 1.37, cliff + 0.14),
                startV(k * w * 1.301, 2.89, r * 1.74),
                0.16,
                0x574435,
              );
              strip(
                flat,
                startV(k * w * 1.301, 2.89, r * 1.74),
                startV(k * w * 1.31, 0.14, r * 3.09),
                0.129,
                0x503f2e,
              );
            }
          }
        }
        let clear = sea
          ? s < 926 || s > L - 885 || within(s, 25260, 27310) || within(s, 39990, 40630)
          : s < 180 || s > L - 90 || within(s, 460, 1200) || within(s, 2990, 3660);
        if (
          !clear &&
          s >= nextTree &&
          !elevated &&
          !wall &&
          (!coast || k === (sea ? -1 : 1) || random() < 0.082) &&
          Math.abs(p.k) < 0.03
        ) {
          let near = k * (w + 5.68 + random() * 2.56),
            h = 6 + random() * 8;
          tree(trees, p, near, -1.5, h, sea);
          if (!town && random() < 0.75) tree(trees, p, near + k * 10, -3, 16 + random() * 4, sea);
        }
      }
      if (
        !bore &&
        s >= nextLight &&
        !(
          (!sea && within(s, 3310, 3620)) ||
          (sea && (s < 380 || s > 57450 || within(s, 39990, 40600)))
        )
      ) {
        let h = town ? 7.5 : 10.7;
        for (let k of [-1, 1]) {
          const u = k * (w + 0.48);
          strip(flat, startV(u, 0.15), startV(u, h), 0.155, sea ? 0x383446 : 0x556276);
          strip(
            flat,
            startV(u, h),
            startV(u - k * 2.75, h + 0.76),
            0.12,
            sea ? 0x473e4a : 0x596177,
          );
          box(flat, p, u - k * 2.82, h + 0.49, 0, 1.46, 0.23, 0.56, sea ? 0xffe6b2 : 0x80838c);
          if (sea)
            strip(
              flat,
              startV(u - k * 3.37, h + 0.47),
              startV(u - k * 2.32, h + 0.47),
              0.163,
              0xffffee,
            );
        }
        nextLight = s + (town ? 31 : bridge ? 48 : 53);
      }
      if (elevated) {
        slab(flat, -1.07, 1.07, -1.39, -1.39, 0x48404a);
        if (s >= nextSupport && !bridge) {
          // Two supports flank the surface alignment below Hill Road.
          if (!sea && s < 6180) {
            const span = within(s, 5900, 5928) ? 19 : 13;
            box(flat, p, 0, -2.9, 0, 2 * span + 3, 1.5, 2.7, 0x8e9094);
            for (let j of [-1, 1]) box(flat, p, span * j, -33, 0, 1.7, 30.3, 2.32, 0x898889);
          } else if (!sea || !within(s, 40198, 40460))
            box(flat, p, 0, -Math.max(p.y, 20), 0, 2.9, Math.max(p.y, 20) - 0.72, 2.75, 0x746775);
          nextSupport = s + 48;
        }
      }
      if (s >= nextTree) nextTree = s + (town ? 18 : sea ? 24 : 12) + random() * 9;
      if (s >= nextPost) nextPost = s + 5.5;
    }
    flat.draw(scene, mt.post);
    road.draw(scene, light.pavement);
    trees.draw(scene, mt.tree);
    brick.draw(scene, stone);
    kt.draw(scene, tiles);
    ads.draw(scene, mt.barrier);
    fence.draw(scene, mt.fence);
  }
}
export function western(textures, env) {
  const scene = new T.Scene(),
    sea = !!venue.sea;
  seed = sea ? 1441 : 226;
  const light = sunlight(scene, sea, env),
    mt = textureBank(textures.faces);
  const ground = relief(scene, paint());
  districts(scene, mt);
  courseMesh(scene, mt, light);
  gantries(scene, mt);
  const fly = landmarks(scene, mt);
  return {
    scene,
    id: venue.id,
    sky: light.sky,
    mirror: light.mirror,
    water(t, s, cam) {
      const inside = sea && s > 30549 && s < 35952;
      light.tick(t, s, cam, inside, shade(s));
      for (const o of ground) o.material.visible = !inside;
      fly(t, s);
    },
  };
}
