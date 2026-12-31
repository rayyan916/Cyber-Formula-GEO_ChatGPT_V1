import * as T from 'three';
import { point, venue, L, wrap, gap, clamp, street } from './race.js';
import { bank, kit, bridge, tube, local, between, P, plant, beam, tint } from './travel-kit.js';
import { glow, seed } from './city-art.js';
const sides = [-1, 1],
  pi = Math.PI;
const shops = [
  ['樂園茶餐廳', 'LOK YUEN CAFE'],
  ['中西藥房', 'PHARMACY'],
  ['金華珠寶', 'KAM WAH'],
  ['文記電器', 'ELECTRIC'],
  ['美都冰室', 'MIDO CAFE'],
  ['萬通找換', 'EXCHANGE'],
  ['東方酒家', 'RESTAURANT'],
  ['星光戲院', 'CINEMA'],
];
const theatre = [
  'NIGHT • CLUB',
  'ROYAL THEATRE',
  'SOHO',
  'JAZZ',
  'WEST END',
  'CABARET',
  'ARCADE',
  'THE STAR',
];
const london = ['THE CROWN', 'BOOKS', 'PHARMACY', 'THE LION', 'TICKETS', 'RECORDS', 'TAILORS', 'BISTRO'];
const signs = ['#d44122', '#197859', '#953162', '#2048a3', '#801817', '#007b89', '#c34925'];
const neon = ['#ff1765', '#fc9752', '#00f9ff', '#ff376a', '#fea1eb'];
const special = new Set(
  'clock chc chu wts rainbow stadium metro lohas park cycle plaza central airport kings museum baker kens windsor hampton buck ben eye market paul tower bridge'.split(
    ' ',
  ),
);
function trees(s) {
  return venue.wet
    ? between(s, 31400, 35000) ||
        between(s, 117060, 118105) ||
        between(s, 49210, 74130) ||
        between(s, 76410, 98110)
    : venue.id === 'kowloon'
      ? between(s, 6980, 12540) || between(s, 39600, 40789)
      : between(s, 1560, 5350) || between(s, 16930, 18370) || between(s, 19960, 20560);
}
function coast(s) {
  return venue.id === 'tko'
    ? between(s, 12550, 14535) || between(s, 17010, 18130)
    : venue.id === 'kowloon'
      ? between(s, 31770, 34450) || s > L - 1010 || s < 380
      : between(s, 114010, 115010) || between(s, 119260, 119780);
}
function detail(s) {
  return Object.entries(venue.data.sites).find(
    ([k, v]) =>
      special.has(k) &&
      Math.abs(gap(s - v[0])) <
        (k === 'bridge' ? 160 : k === 'cycle' || k === 'stadium' ? 93 : k === 'park' ? 120 : 62),
  );
}
function buildings(store, m, lots) {
  const night = venue.wet,
    plain = store.use(m.plain);
  for (let a of lots) {
    const [s, H, ...v] = a,
      b = bridge(s),
      p = point(s),
      y = tube(s) ? 2 : p.y - (b ? 14 : 2),
      h = y + H;
    let dx = v[0] - p.x,
      dz = v[1] - p.z,
      focus = detail(s);
    if (focus && Math.hypot(dx, dz) < 100 && (-dx * p.fz + dz * p.fx) * focus[1][1] > -4) continue;
    let seed0 = seed(v[0] + s),
      glass = night
        ? H > 30
        : venue.id === 'tko'
          ? seed0 < 0.51
          : seed0 < 0.25 || between(s, 17270, 19350),
      ind = !night && venue.id === 'kowloon' && (between(s, 5200, 7000) || between(s, 24610, 27100));
    const mat = store.use(m.wall[glass ? 0 : ind ? 4 : seed0 > 0.56 ? 1 : 2]);
    let shade = night
        ? glass
          ? 0xc5d0ff
          : 0xe0c7bf
        : [0xfff8e4, 0xe5f1ff, 0xfff5ee, 0xd5e5ed][Math.floor(4 * seed0)],
      xx = 0,
      zz = 0;
    for (let n = 0; n < v.length; n += 2) {
      xx += v[n];
      zz += v[n + 1];
    }
    let mid = [(xx * 2) / v.length, h, (zz * 2) / v.length];
    for (let n = 0; n < v.length; n += 2) {
      let x = v[n],
        z = v[n + 1],
        X = v[(n + 2) % v.length],
        Z = v[(n + 3) % v.length],
        len = Math.hypot(x - X, z - Z) || 1,
        u = Math.max(0.17, len / 20),
        vrep = Math.max(0.25, H / (glass ? 31 : 18));
      let light = night
        ? 0.74 + 0.14 * ((x - X) / len)
        : 0.83 + (0.24 * ((x - X) * 0.71 + (z - Z) * 0.66)) / len;
      mat.wall(x, z, X, Z, y, h, tint(shade, light * 0.76), u, vrep, tint(shade, light));
      if (y > -12) plain.wall(x, z, X, Z, -12, y, night ? 0x221f2d : 0x8e8b82);
      plain.quad([x, h, z], [X, h, Z], mid, mid, night ? 0x303346 : 0xa09f96);
      if (len > 11 && H > 10 && Math.hypot(dx, dz) < 42 && !b) {
        store.use(m.wall[3]).wall(x, z, X, Z, y - 0.1, y + 6.2, night ? 0xefd1b2 : 0xc5c5cf, u * 1.4, 1);
      }
    }
    if (H > 38) plain.block(mid, 5, 2.6, 6, night ? 0x38485e : 0xadb7b8);
  }
}
function crossing(store, m, s, abbey = false) {
  const { w } = point(s),
    f = local(s),
    b = store.use(m.plain);
  for (let x = -w + 0.55; x < w - 0.46; x += 0.94)
    b.quad(
      f(x, 0.037, -1.7),
      f(x + 0.5, 0.037, -1.7),
      f(x + 0.5, 0.037, 1.7),
      f(x, 0.037, 1.7),
      0xe2dfd7,
    );
  if (venue.wet) {
    store
      .use(m.sign('LOOK RIGHT  →', '', '#fff', 'ink'))
      .quad(
        f(-w + 0.28, 0.041, -3),
        f(-0.27, 0.041, -3),
        f(-0.27, 0.041, -2),
        f(-w + 0.28, 0.041, -2),
        0xffffff,
      );
    if (abbey)
      for (let i of sides) {
        let k = kit(store, m, s);
        for (let j = 0; j < 8; j++) k.pole(i * w, j * 0.39, 0, 0.095, 0.39, j % 2 ? 0x0b121b : 0xfaf7eb);
        k.pole(i * w, 3.1, 0, 0.25, 0.49, 0xffb74e);
        glow(store, m, f(i * w, 3.4, 0), 1.7, 0xffad52);
      }
  }
}
function furniture(store, m, s, j, near) {
  const p = point(s),
    w = p.w,
    k = kit(store, m, s),
    { box, pole, sign, f, line } = k,
    night = venue.wet,
    kln = venue.id === 'kowloon',
    b = bridge(s),
    tm = venue.id === 'tko',
    out = coast(s),
    park = trees(s),
    fast = night && between(s, 44500, 72230),
    lit = night && (between(s, 14070, 14630) || between(s, 21900, 24000)),
    isMtr = kln && between(s, 24830, 26992);
  if (tube(s)) return;
  const focus = detail(s);
  for (let i of sides) {
    let u = w + 0.55,
      x = u * i;
    let e = point(s, (w + 0.74) * i);
    if (!b && near(e.x, e.z, e.y, -0.4)) continue;
    if (
      !(focus && i === focus[1][1]) &&
      (j % 4 === 0 || (night && j % 4 === 2 && i === -1)) &&
      !(focus && ['bridge', 'bay'].includes(focus[0]))
    ) {
      let h = night && !b && !fast ? 5.8 : 9.1;
      pole(x, 0, 0, 0.101, h, night ? 0x151628 : 0x8c9aa5, 0.064, 6);
      if (night && h < 6) {
        pole(x, 0, 0, 0.21, 0.7, 0x1b1421, 0.15, 7);
        pole(x, h, 0, 0.2, 0.66, 0xffdb9a, 0.33, 5);
        pole(x, h + 0.66, 0, 0.44, 0.35, 0x17132a, 0.04, 5);
        glow(store, m, f(x, h + 0.34, 0), 2.72, 0xffba76);
      } else {
        line([x, h - 1, 0], [x - i * 2, h, 0], 0.12, 0xbec4c7);
        box(x - i * 2, h, 0, 1.3, 0.2, 0.38, night ? 0xffca94 : 0xfafbf4);
        if (night) glow(store, m, f(x - i * 2, h, 0), 3.3, 0xffc385);
      }
    }
    if (isMtr && i === 1 && j % 2 === 0) {
      box(x + 2, -7, 0, 1.72, 15.6, 2.1, 0xb7b2aa);
      box(x + 2, 7, 0, 5, 1.5, 1.4, 0x8a949a);
      pole(x + 4.6, 9.4, 0, 0.098, 5, 0x9ba4aa);
      line([x + 4.6, 14, 0], [x + 0.8, 14, 0], 0.12, 0x777c82);
    }
    if (b || (isMtr && i > 0) || (focus && focus[1][1] === i)) continue;
    if ((park || out || tm || j % 4 === 2) && !lit) {
      let a = f(i * (u + 2.65 + seed(s + i)), 0, 0);
      if (!near(...[a[0], a[2], p.y, 1.4]))
        plant(store, m, a, 7 + seed(s + 14 * i) * 9, 0, night ? 0x394963 : 0xfffbe6);
      if (park) {
        for (let t = 0; t < 4; t++) {
          let l = f(i * (u + 9 + seed(s + t) * 23), -2, seed(s + t * 5) * 10);
          if (!near(l[0], l[2], l[1], 3))
            plant(store, m, l, 10 + 12 * seed(s + t), 0, night ? 0x2b3548 : 0xd5e3ce);
        }
      }
      continue;
    }
    if (park || fast || out) continue;
    let a = f(i * (u + 5), 0, 0);
    if (near(a[0], a[2], p.y, 3)) continue;
    if (night && j % 17 === 4 && i < 0) {
      box(x - 1.5, 0.11, 0, 1.35, 2.82, 1.38, 0xe2242e);
      k.roof(x - 1.5, 2.93, 0, 1.54, 0.22, 1.62, 0xcd2027);
      for (let n = 0; n < 5; n++)
        for (let v = -1; v <= 1; v++) {
          box(x - 1.5 + v * 0.34, 0.42 + n * 0.395, -0.705, 0.28, 0.33, 0.04, 0xffd58b);
          box(x - 0.804, 0.42 + n * 0.395, v * 0.34, 0.035, 0.33, 0.28, 0xf19773);
        }
      sign(x - 1.5, 2.46, -0.716, 1.16, 0.34, 'TELEPHONE', '', '#ffffff');
      continue;
    }
    if (lit || (kln && s < 6550) || (j % 3 === 1 && !tm)) {
      let l = i * (u + 3.65),
        z = Math.floor(seed(5 * j + i) * 8),
        turn = (-i * pi) / 2;
      box(l + i * 2.5, -2, 0, 5, 7.3, 11.8, night ? 0xc9a1b3 : 0xd9d2c6, m.wall[3]);
      box(l, 0.2, -5.3, 0.45, 5, 0.61, night ? 0x271d2d : 0xd6c4ad);
      let brick = night && between(s, 14070, 14650),
        name = night ? [brick ? 'BRICK LANE' : (lit ? theatre : london)[z], ''] : shops[z];
      sign(
        l - i * 0.13,
        3.12,
        0,
        10.92,
        1.92,
        ...name,
        night ? neon[z % 5] : signs[z % 7],
        brick ? 'mural' : night ? 'neon' : 'road',
        turn,
      );
      if (j % 3 === 1 || lit) {
        box(l - i, 5.7, 0, 2, 0.15, 0.15, 0x546261);
        sign(
          l - i * 1.25,
          5.68,
          0,
          3.6,
          2.22,
          ...name,
          night ? neon[z % 5] : signs[z % 7],
          night ? 'neon' : 'road',
        );
      }
      if (lit) glow(store, m, f(l - i * 0.7, 4, 0), 3.6, z % 2 ? 0xff1764 : 0x47ddff);
    }
  }
  if (!night && !b && !out && j % 32 === 15 && Math.abs(p.k) < 0.01 && !focus) {
    box(0, 5.9, 0, 2 * w + 8, 0.7, 4, 0xb2b8be);
    box(0, 6.6, 0, 2 * w + 8, 1.24, 3.8, 0x768e9e);
    box(0, 9.27, 0, 2 * w + 9, 0.47, 4.6, tm ? 0x599fa6 : 0x537484);
    for (let u = -w - 3; u <= w + 3; u += 3.1) box(u, 7.8, -1.74, 0.16, 1.5, 0.14, 0x8094a0);
    for (let i of sides) box((w + 2) * i, -1, 0, 1.3, 7, 2.1, 0x97a1a5);
  }
  if (!night && tm && j % 21 === 12 && !b) {
    pole(w + 1.3, 0.02, 0, 0.057, 2.72, 0x919ba4);
    sign(w + 1.3, 1.96, 0, 2.35, 1.1, '單車徑', 'Cycle Track', '#08609c');
  }
  if (b && j % 3 === 0 && !night && !between(s, 13355, 13650)) {
    box(0, -35, 0, 2.7, 33, 3.9, 0xa0a4a2);
    box(0, -3.25, 0, w * 1.6, 2, 2.9, 0x969e9f);
  }
  if (!b && !park && j % 29 === 9 && Math.abs(p.k) < 0.004) crossing(store, m, s);
}
const labels = {
  clock: 'Tsim Sha Tsui',
  nathan: 'Nathan Road',
  ymt: 'Yau Ma Tei',
  mong: 'Mong Kok',
  prince: 'Prince Edward',
  ssp: 'Cheung Sha Wan Road',
  csw: 'Cheung Sha Wan',
  lck: 'Lai Chi Kok',
  ching: 'Ching Cheung Road',
  lung: 'Lung Cheung Road',
  wts: 'Wong Tai Sin',
  rainbow: 'Choi Hung Estate',
  chc: 'Tse Wai Avenue',
  kai: 'Kai Cheung Road',
  wang: 'Wang Kwong Road',
  chu: 'Kai Lok Street',
  ngau: 'Ngau Tau Kok',
  kt: 'Kwun Tong',
  lt: 'Lei Yue Mun Road',
  ltj: 'Lam Tin',
  bypass: 'Kwun Tong Bypass',
  ktn: 'Kai Tak',
  stadium: 'Kai Tak Sports Park',
  mtc: 'Ma Tau Chung Road',
  mtw: 'Ma Tau Wai Road',
  fok: 'Fat Kwong Street',
  princess: 'Princess Margaret Road',
  chat: 'Chatham Road South',
  sal: 'Salisbury Road',
  metro: 'Po Lam',
  north: 'Po Lam Road North',
  tsui: 'Tsui Lam Road',
  king: 'King Lam Estate',
  po: 'Po Ning Road',
  pui: 'Pui Shing Road',
  chiu: 'Chiu Shun Road',
  env: 'Wan Po Road',
  lohas: 'LOHAS Park',
  bay: 'Cross Bay Link',
  tiu: 'Tiu Keng Leng',
  ridge: 'Chui Ling Road',
  park: 'Waterfront Park',
  chi: 'Chi Shin Street',
  central: 'Park Central',
  plaza: 'Tseung Kwan O Plaza',
  chun: 'Tong Chun Street',
  sheung: 'Sheung Tak',
  cycle: 'HK Velodrome',
  airport: 'London City Airport',
  royal: 'Royal Albert Way',
  brick: 'Brick Lane',
  kings: 'King’s Cross',
  museum: 'British Museum',
  soho: 'Soho',
  oxford: 'Oxford Street',
  baker: 'Baker Street',
  abbey: 'Abbey Road',
  kens: 'Kensington Palace',
  hyde: 'Hyde Park',
  m4: 'M4  •  The WEST',
  heathrow: 'M4  •  Heathrow',
  windsor: 'Windsor Castle',
  a308: 'A308  •  Old Windsor',
  hampton: 'Hampton Court',
  chelsea: 'Chelsea Embankment',
  buck: 'Buckingham Palace',
  mall: 'The Mall',
  ben: 'Westminster',
  westminster: 'Westminster Bridge',
  eye: 'London Eye',
  market: 'Borough Market',
  london: 'London Bridge',
  paul: 'St Paul’s Cathedral',
  tower: 'Tower of London',
  bridge: 'Tower Bridge',
  rother: 'Rotherhithe Tunnel',
  lime: 'Limehouse Link',
  wharf: 'Canary Wharf',
};
function gantry(store, m, s, id, name) {
  let night = venue.wet,
    k = kit(store, m, s),
    w = point(s).w,
    motor = id === 'm4' || id === 'heathrow',
    major =
      motor ||
      [
        'ching',
        'lung',
        'bypass',
        'ltj',
        'bay',
        'env',
        'royal',
        'wharf',
        'a308',
        'rother',
        'lime',
        'london',
      ].includes(id) ||
      !!bridge(s);
  let col = motor ? '#0046a0' : major ? '#026046' : '#ffffff';
  let label =
    { chc: '紫葳路', chu: '啟樂街', cycle: '香港單車館', tsui: '翠琳路' }[id] || name.split('・')[0];
  let width = Math.min(w * 2, major ? 9.4 : 7.3);
  for (let i of sides) k.pole(i * (w + 0.31), 0, 0, 0.13, 6.75, 0x8492a0);
  k.box(0, 6.12, 0, 2 * w + 1, 0.5, 0.34, 0x7b8d96);
  k.sign(
    0,
    5.79,
    -0.25,
    width,
    major ? 2.72 : 2.16,
    '↑  ' + (night ? labels[id] : label),
    night ? '' : labels[id],
    col,
  );
}
export function streetSection(m, start, end, lots, near) {
  let store = bank(),
    group = new T.Group(),
    night = venue.wet,
    tm = venue.id === 'tko',
    kln = venue.id === 'kowloon',
    plain = store.use(m.plain),
    road = store.use(m.road);
  buildings(store, m, lots);
  for (let s = start; s < end; s += 3) {
    const t = Math.min(end, s + 3),
      a = point(s),
      b = point(t),
      inside = tube(s),
      br = bridge(s),
      i = Math.round(s / 3),
      coastal = coast(s),
      wood = trees(s),
      bay = tm && between(s, 12677, 14343),
      arch = bay && Math.abs(s - 13487) < 102;
    const shade =
      !inside && !br && !coastal && !wood && Math.sin(s * 0.068) + 0.65 * Math.cos(s * 0.231) > 0.47;
    // Use identical boundary vertices for adjacent chunks, including the lap seam.
    const band = (x, y, X, Y, col, mat = plain, u = 1, r = 1) =>
      mat.quad(
        P(s, a.w * x, y),
        P(s, a.w * X, Y),
        P(t, b.w * X, Y),
        P(t, b.w * x, y),
        col,
        u,
        ((t - s) / 12) * r,
        0,
        (s * r) / 12,
      );
    band(-1, 0, 1, 0, night ? 0xffffff : inside ? 0x11ff00 : shade ? 0x640000 : 0xff0000, road);
    if (!inside && !br) {
      band(-1, -0.1, 1, -0.1, night ? 0x101729 : 0x4a5057);
      if (night && (between(s, 14380, 14531) || between(s, 121820, 121950)))
        band(-0.94, 0.009, 0.94, 0.009, 0x54505c, store.use(m.cobble), 3, 3);
    }
    if (arch && i % 3 === 1) {
      let f = local(s),
        a0 = point(s).w;
      store
        .use(m.black)
        .quad(f(-a0, 0.012, 0), f(a0, 0.012, 2.3), f(a0, 0.012, 3.35), f(-a0, 0.012, 1.15), 0x151e2b);
    }
    for (let j of sides) {
      let w = a.w * j,
        F = (x, y) => P(s, j * (a.w + x), y),
        G = (x, y) => P(t, j * (b.w + x), y);
      const edge = (x, y, X, Y, col, mat = plain) =>
        mat.quad(F(x, y), F(X, Y), G(X, Y), G(x, y), col, 1, (t - s) / 6, 0, s / 6);
      edge(
        -0.4,
        0.023,
        -0.28,
        0.023,
        night ? 0xddc794 : br || inside ? 0xf4f4ea : shade ? 0xbe9952 : 0xffcf39,
      );
      if (!inside && !br) edge(-0.63, 0.022, -0.54, 0.022, night ? 0xd7b15c : 0xffc658);
      let post = F(0.14, 0.02),
        probe = F(1.76, 0);
      let narrow = !inside && !br && near(probe[0], probe[2], probe[1], -0.2);
      if (inside) {
        edge(0, 0, 0, 6.9, night ? 0x60555c : 0x797d74, store.use(m.masonry));
        edge(-0.01, 0.64, -0.01, 0.85, 0xffb951);
        edge(-0.02, 1.1, -0.02, 1.3, 0x302536);
        edge(0, 0, -0.21, 0.38, 0x9c9ca1);
        if (i % 4 !== 2) edge(-0.35, 6.42, -0.72, 6.42, 0xfff0c8);
        if (i % 4 === 0) glow(store, m, F(-0.48, 6.29), 2.6, 0xffa959);
      } else if (br || (wood && !coastal && kln)) {
        edge(0, -1.8, 0.15, 0.66, night ? 0x585665 : 0xacb5bc);
        edge(0.15, 0.66, 0.65, 0.67, night ? 0x958883 : 0xebeee6);
        edge(0.24, 0.87, 0.24, 1, night ? 0x9f9db6 : 0xdce1e5);
        edge(0.25, 0.62, 0.25, 0.7, 0x697480);
        edge(0.65, 0.67, 0.65, -1.55, night ? 0x5a5365 : 0x8d979d);
        if (i % 2 === 0) plain.block(post, 0.14, 1, 0.15, night ? 0x343247 : 0xc0cccc);
        if (i % 4 === 0) plain.block(F(0.01, 0.43), 0.14, 0.13, 0.26, night ? 0xffb556 : 0xff8629);
      } else {
        if (!narrow) {
          edge(0, -1.1, 0, 0.18, night ? 0x604d4e : 0xadb0a8);
          edge(0, 0.18, 3.1, 0.18, night ? 0x4e4c58 : shade ? 0x828797 : 0xdbd4c7, store.use(m.cobble));
          edge(3.1, 0.18, 3.1, -1.9, night ? 0x272034 : 0x9a9894);
          edge(
            2.9,
            -0.54,
            coastal ? 9 : wood ? 19 : 13,
            -1.18,
            night ? 0x282336 : wood || coastal ? 0x699056 : 0xbab8ab,
            store.use(m.ground),
          );
          if (tm && coastal) edge(0.3, 0.198, 1.5, 0.198, 0xb85f57);
          if (!wood) {
            if (i % 5 !== 0) {
              edge(0.28, 0.95, 0.28, 1.02, night ? 0x74768b : 0xa6b1ba);
              edge(0.28, 0.52, 0.28, 0.56, night ? 0x696478 : 0x8e959a);
            }
            plain.block(post, 0.068, 1, 0.068, night ? 0x49454e : 0x888d94);
          }
        } else if (!near(post[0], post[2], post[1], -0.55)) {
          edge(0.02, -0.91, 0.02, 0.42, night ? 0x644e46 : 0xafafaa);
          edge(0.02, 0.42, 0.28, 0.42, night ? 0xffaf73 : 0xece5d8);
        }
      }
      if (a.w > 5.5 && i % 3 === 0)
        band(0.49 * j, 0.024, 0.512 * j, 0.024, night ? 0xf5e8c9 : shade ? 0xc9d1db : 0xf9f9ef);
      if (
        !narrow &&
        !near(post[0], post[2], post[1], -0.35) &&
        !(kln && (Math.abs(s - 15182) < 27 || Math.abs(s - 19382) < 25)) &&
        Math.abs(a.k) > 0.012 &&
        j === -Math.sign(a.k) &&
        i % 4 === 1 &&
        !inside
      ) {
        const k = kit(store, m, s),
          ox = w + 0.45 * j;
        k.box(ox, 0.92, 0, 1.5, 1.24, 0.14, 0x132032);
        k.line([ox + j * 0.36, 1.05, -0.1], [ox - j * 0.36, 1.57, -0.1], 0.21, 0xffef9d);
        k.line([ox - j * 0.36, 1.57, -0.1], [ox + j * 0.36, 2.06, -0.1], 0.21, 0xffef9d);
      }
    }
    if (i % 3 === 0 || inside)
      band(-0.012, 0.021, 0.012, 0.021, night ? 0xe4ddd6 : shade ? 0xc9d1db : 0xf8f9ef);
    if (inside) band(-1, 6.75, 1, 6.75, 0x2a2531);
    if (br) band(-1, -1.43, 1, -1.43, night ? 0x4e5065 : 0x86949d);
    if (kln && between(s, 24830, 26992)) {
      band(1.05, 8, 1.95, 8, 0x657281);
      band(1.05, 9.45, 1.95, 9.45, 0x818995);
      for (let x of [1.05, 1.95]) {
        band(x, 8, x, 9.75, 0xa1acb6);
        band(x - 0.02, 9.32, x - 0.02, 9.48, 0xdee2da);
      }
      if (between(s, 25115, 25241) || between(s, 26610, 26739)) {
        band(1.17, 9.6, 1.17, 12.9, 0xe8e8de);
        band(1.16, 10.86, 1.16, 12.36, 0x273143);
        band(1.15, 10.45, 1.15, 10.77, 0xba2935);
        band(1.17, 12.9, 1.78, 12.9, 0x919194);
        plain.block(P(s, a.w * 1.14, 10.8), 0.19, 1.6, 0.23, 0xced5dc);
      }
    }
    if (i % 4 === 0) furniture(store, m, s, i / 4, near);
  }
  for (let [id, [at, , title]] of Object.entries(venue.data.sites)) {
    const s = wrap(at - (id === 'bay' || id === 'bridge' ? 210 : 107));
    if (s >= start && s < end && !tube(s)) gantry(store, m, s, id, title);
    if (at >= start && at < end && id === 'abbey') crossing(store, m, at, true);
  }
  if (night)
    for (let s = 45200; s < 71500; s += 2700) if (s >= start && s < end) gantry(store, m, s, 'm4', 'M4');
  if (!start) {
    let w = point(0).w,
      f = local(0);
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 3; j++) {
        let x = -w + (i * w) / 12,
          X = x + w / 12,
          y = 0.035,
          z = j * 0.52;
        plain.quad(
          f(x, y, z),
          f(X, y, z),
          f(X, y, z + 0.52),
          f(x, y, z + 0.52),
          (i + j) % 2 ? 0xfaf9ec : 0x1b212b,
        );
      }
    let k = kit(store, m, 0);
    for (let i of sides) k.box(i * (w + 0.37), 0, 0, 0.54, 7.6, 0.64, 0x122541);
    k.box(0, 5.83, 0, 2 * w + 1, 2, 0.48, 0x0e253f);
    k.sign(
      0,
      5.98,
      -0.26,
      2 * w,
      1.68,
      'FORMULA  /  GEO   •   ' + (night ? 'LONDON' : tm ? 'TSEUNG KWAN O' : 'KOWLOON'),
      '',
      '#122035',
    );
  }
  store.emit(group);
  return group;
}
