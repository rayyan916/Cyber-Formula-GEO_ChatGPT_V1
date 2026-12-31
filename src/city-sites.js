// Landmarks are metric, hand-built scene geometry. Observation cameras use
// the local road basis, so they work even when entering via a practice point.
import { point, venue, wrap, L } from './race.js';
import { bank, kit, local, plant, P, beam, tint } from './travel-kit.js';
import { seed, glow } from './city-art.js';
const pi = Math.PI,
  sides = [-1, 1],
  white = 0xf4f7f5,
  steel = 0x899bb4,
  gold = 0xffcc76;
function elliptical(k, x, z, rx, rz, levels, panels = 56) {
  for (let j = 1; j < levels.length; j++) {
    const [y, r] = levels[j - 1],
      [Y, R, col] = levels[j];
    const u = (i, r, h) =>
      k.f(x + rx * r * Math.cos((2 * pi * i) / panels), h, z + rz * r * Math.sin((2 * pi * i) / panels));
    for (let i = 0; i < panels; i++)
      k.b.quad(
        u(i, r, y),
        u(i + 1, r, y),
        u(i + 1, R, Y),
        u(i, R, Y),
        tint(col, 0.83 + 0.16 * Math.cos((2 * pi * i) / panels + 0.5) + (i % 3 ? 0 : 0.055)),
      );
  }
}
function school(m, k, id, i, label, view) {
  const { box, pole, line, sign, f } = k,
    cc = id === 'chc',
    text = cc ? 'CHOI HUNG ESTATE CATHOLIC SECONDARY SCHOOL' : 'HKWMA CHU SHEK LUN SECONDARY SCHOOL',
    turn = (-i * pi) / 2;
  const col = cc ? 0xeee2c2 : 0xe5eef1,
    accent = cc ? 0x915341 : 0x267682;
  box(23 * i, -1.85, 1, 30, 1.95, 59, 0x83968c);
  box(27 * i, 0, 0, 12, 24, 57, col);
  for (let n = 0; n < 6; n++) {
    box(20.86 * i, 1.65 + n * 3.75, 0, 0.31, 2.24, 55, 0x465d70);
    box(20.35 * i, 1.44 + n * 3.75, 0, 1.38, 0.44, 56, col);
    box(20.49 * i, 2.62 + n * 3.75, 0, 0.34, 0.09, 55, 0xb0c4d0);
    for (let z = -27; z <= 27; z += 1.5) box(20.55 * i, 1.81 + n * 3.75, z, 0.19, 2.34, 0.1, 0xaeb8c4);
  }
  for (let z = -28; z <= 28; z += 7) box(20.2 * i, 0, z, 0.95, 24.5, 0.55, cc ? col : 0xc0d9df);
  box(25 * i, 24, 0, 14, 1, 58, col);
  box(26 * i, 25, -18, 10, 2.83, 10, 0xb3b1a5);
  box(20 * i, 0, 19, 4.8, 27, 6.3, accent);
  if (cc) {
    box(17.52 * i, 18, 19, 0.2, 6.5, 0.56, white);
    box(17.52 * i, 22.2, 19, 0.2, 0.56, 3.8, white);
  } else for (let q = 0; q < 6; q++) box(17.5 * i, 1.62 + q * 3.78, 19, 0.2, 2.5, 3.4, 0xd4eef3);
  box(19.4 * i, 17, -5, 1.2, 4.9, 28, 0xf6ede1);
  sign(18.72 * i, 17.23, -5, 27, 4.45, label, text, '#ffffff', 'road', turn);
  for (let j of sides) {
    box(9 * i, 0, j * 9, 1.7, 4.6, 1.55, col);
    box(9 * i, 0.03, j * 19, 0.55, 1.13, 18, col);
    for (let z = 11; z < 28; z += 0.55) box(9 * i, 1.1, z * j, 0.085, 1.15, 0.08, 0x44556a);
  }
  box(9 * i, 4.26, 0, 2.6, 0.58, 20.6, accent);
  sign(7.57 * i, 3.87, 0, 19.4, 2.46, label, text, cc ? '#264d50' : '#106483', 'road', turn);
  for (let a of [-5, 5]) {
    pole(15 * i, 0.02, a, 0.065, 8, steel);
    box(15 * i, 6.57, a + 0.8, 0.04, 1.15, 1.6, 0xd62c21);
  }
  view([-i * 6, 13, -4], [i * 19, 15, -1], label, 195);
  view([-i * 3.6, 2.75, -1], [i * 9, 4.83, 0], cc ? '紫葳路・校門' : '啟樂街・校門', 195);
}
function mall(m, k, i, label, en, id, view) {
  const { box, pole, sign } = k,
    turn = (-i * pi) / 2,
    x = id === 'central' ? 39 : 26,
    theme = id === 'metro' ? '#194d71' : '#455665';
  box(i * x, -5, 0, 24, 21, 68, 0xe7edf1, m.wall[0], 1, 0.71);
  for (let y of [1, 5, 10, 15]) box(i * x, y, 0, 26, 1.13, 69, 0xe1ded3);
  for (let z = -32; z <= 32; z += 8) box(i * (x - 12), 0.12, z, 1.78, 16, 0.62, 0xd2cfca);
  for (let z of [-18, 18]) {
    box(i * (x + 1), 16, z, 18, 87, 24, 0xf4edf0, m.wall[2], 0.8, 4.4);
    box(i * (x + 1), 103, z, 14, 5, 18, 0xb7c7c9);
    for (let a of [-8, 8]) box(i * (x - 8), 16, z + a, 1.4, 88, 2, 0x9cb7ba);
  }
  sign(i * (x - 13.7), 8, -3, 25, 5.3, label, en, theme, 'road', turn);
  if (id !== 'central') {
    box(0, 6.2, 23, 34, 1, 5, 0xa5b8c1);
    box(0, 7.2, 23, 34, 3.3, 4.6, 0xc0e0ea, m.wall[0], 1.8, 0.16);
    box(0, 10.5, 23, 35, 0.47, 5.2, white);
    box(-i * 11, 0, 23, 1.87, 6.28, 3.45, 0x8e9297);
  }
  view([0, 6, -12], [i * (x - 12), 9, 0], label);
}
function bay(store, m, k, s, view, near) {
  const body = k.b,
    pt = (z, i, h, o = 0) => P(s + z, i * (9.5 + o), h);
  for (let i of sides) {
    let prev, prev2;
    for (let z = -102; z <= 102; z += 3) {
      let r = z / 102,
        y = 1 + 35 * (1 - r * r),
        a = pt(z, i, y, 2.1 * (1 - r * r)),
        b = pt(z, i, y - 0.42, 3 + 2.1 * (1 - r * r));
      if (prev) {
        beam(body, prev, a, 1.48, white, 2.13);
        beam(body, prev2, b, 0.71, 0xb4c5d1, 1.17);
        if (z % 6 === 0) {
          beam(body, a, b, 0.4, white);
          beam(body, a, pt(z - 2, i, 0.2), 0.118, 0xeefbff);
          beam(body, a, pt(z + 2, i, 0.2), 0.083, 0xb6c6d2);
        }
      }
      prev = a;
      prev2 = b;
    }
    for (let z = -105; z < 105; z += 7) {
      beam(body, pt(z, i, -0.6, -1.45), pt(z + 7, i, -0.6, -1.45), 3.2, white, 1.42);
    }
    for (let z of [-103, 103]) {
      k.box(i * 9, -23, z, 4.2, 23.7, 8.2, 0xc0cbd1);
      k.box(i * 9, -2, z, 5.22, 2.67, 11.2, white);
    }
  }
  // Water-level promenades on either shore and the far residential skyline.
  for (let i of sides) k.box(i * 716, -31, 0, 322, 11.42, 1229, 0x666c61);
  for (let z = -580; z <= 590; z += 41)
    for (let i of sides) {
      let h = 40 + seed(z * i) * 147,
        x = i * (580 + seed(z + 170 * i) * 267);
      let a = k.f(x, -17, z);
      if (near(a[0], a[2], a[1], 42)) continue;
      k.box(x, -22, z, 32, h, 31, 0xecf7ff, m.wall[0], 1.4, h / 31);
      k.box(x, -22, z, 55, 5, 49, 0xb6b9b2);
    }
  view([0, 5, -158], [0, 17, 0], '跨灣連接路・雙拱', 445);
  view([177, 35, -112], [0, 13, 0], '將軍澳灣・海面', 445);
}
function hongKong(scene, m, views, near) {
  const kln = venue.id === 'kowloon';
  for (let [id, [s, i, label]] of Object.entries(venue.data.sites)) {
    const store = bank(),
      k = kit(store, m, s),
      { box, pole, line, roof, sign, f } = k,
      turn = (-i * pi) / 2;
    let found = false;
    const view = (eye, target, title = label, r = 182) => {
      views.push({ s, r, eye: f(...eye), target: f(...target), label: title });
      found = true;
    };
    switch (id) {
      case 'clock': {
        const x = 35;
        box(x, -5, 3, 25, 5.3, 25, 0xc2bbb0);
        box(x, 0, 3, 10, 4, 10, 0xe8d9be);
        box(x, 4, 3, 7.3, 31, 7.3, 0xd95b3d, m.masonry, 1, 4);
        for (let j of sides)
          for (let v of sides) box(x + j * 3.4, 3, 3 + v * 3.4, 1.1, 32, 1.1, 0xf1e6cf);
        for (let h of [6, 8, 12, 16, 20, 24, 26, 34]) box(x, h, 3, 8, h === 26 ? 1 : 0.38, 8, 0xf4d5b6);
        for (let q = 0; q < 4; q++) {
          let a = (pi * q) / 2;
          sign(
            x + 3.85 * Math.sin(a),
            27.71,
            3 - 3.85 * Math.cos(a),
            5.31,
            5.31,
            'II',
            '',
            '#ffffff',
            'clock',
            a,
          );
          for (let j of sides)
            box(
              x + j * 1.14 * Math.cos(a) + 3.68 * Math.sin(a),
              18,
              3 + j * 1.14 * Math.sin(a) - 3.68 * Math.cos(a),
              q % 2 ? 0.15 : 0.87,
              5,
              q % 2 ? 0.87 : 0.15,
              0x3c4142,
            );
        }
        pole(x, 34.45, 3, 4.8, 1.52, 0xf6eedf, 4.8, 8);
        pole(x, 35.97, 3, 3.78, 5.1, 0x454c51, 3.78, 8);
        for (let a = 0; a < 2 * pi; a += pi / 4)
          pole(x + 3.91 * Math.cos(a), 35.8, 3 + 3.91 * Math.sin(a), 0.41, 5.37, 0xffecd6);
        pole(x, 41, 3, 4.59, 2.5, 0xa48068, 1.16, 8);
        pole(x, 43, 3, 0.19, 7, 0xf8eee2);
        for (let z = -1770; z < 1720; z += 39) {
          let h = 52 + seed(z) * 156,
            t = 1360 + seed(z + 2) * 320;
          box(t, -6, z, 47, h, 38, 0xd9e6ff, m.wall[0], 2, h / 31);
        }
        view([0, 7, -39], [x, 21, 3], '鐘樓・尖沙咀海旁', 290);
        view([15, 45, 74], [x + 74, 9, 3], '維多利亞港', 290);
        break;
      }
      case 'chc':
      case 'chu':
        school(m, k, id, i, label, view);
        break;
      case 'wts':
        for (let z of [-29, 0, 29]) {
          box(-34, 0, z, 21, 10, 22, 0xc43a26);
          for (let v = -9; v <= 9; v += 3) pole(-22, 0, z + v, 0.53, 10, 0xad3121);
          for (let y of [9, 13]) {
            box(-34, y, z, 24, 0.8, 26, 0x137069);
            roof(-34, y + 0.7, z, 26, 5, 28, 0xffaa36);
          }
        }
        sign(-21, 6.7, 0, 11, 2.83, '黃大仙', '', '#941414', 'road', pi / 2);
        view([0, 4, -9], [-26, 8, 0]);
        break;
      case 'rainbow':
        for (let [x, z] of [
          [-25, -13],
          [-57, -17],
        ]) {
          box(x, -4, z, 13, 32.8, 54, 0xfff8f4, m.wall[5], 0.76, 1);
          for (let a = -24; a <= 24; a += 6) box(x + 6.63, -0.5, z + a, 0.47, 29.42, 0.5, 0xfcf2db);
          box(x, 28.68, z, 14, 0.72, 55, 0xf6f6ed);
        }
        sign(-17.77, 3.42, -12, 13, 3.5, '彩虹邨', 'CHOI HUNG ESTATE', '#277765', 'road', pi / 2);
        view([3, 9, 11], [-22, 13, -15]);
        break;
      case 'stadium':
      case 'cycle': {
        let vel = id === 'cycle',
          x = vel ? 81 : 112,
          rx = vel ? 55 : 90,
          rz = vel ? 74 : 106;
        elliptical(
          k,
          x,
          0,
          rx,
          rz,
          vel
            ? [
                [-4, 0.82],
                [4, 0.91, 0x526b7c],
                [10, 1, white],
                [12, 1, 0x3e5c65],
                [17, 0.97, 0xdbdcd5],
                [21, 0.89, white],
                [23, 0.63, 0xd2d6d4],
                [24, 0, 0xadb7b6],
              ]
            : [
                [-11, 0.78],
                [4, 0.82, 0x516a82],
                [11, 0.89, 0x85b6c9],
                [26, 1, 0x547391],
                [39, 0.96, 0xa0a4c6],
                [45, 0.84, 0xb8c6e0],
                [46, 0.34, 0xb1bfd1],
                [38, 0.34, 0x102334],
              ],
          72,
        );
        for (let j = 0; j < 72; j++) {
          let p = (a) => [x + rx * Math.cos(a) * 0.993, vel ? 10 : 26, rz * Math.sin(a) * 0.993],
            t = (j * pi) / 36,
            o = p(t);
          for (let a of [-0.042, 0.042])
            line(
              o,
              [
                x + rx * (vel ? 0.931 : 0.955) * Math.cos(t + a),
                vel ? 19 : 39,
                rz * (vel ? 0.931 : 0.955) * Math.sin(t + a),
              ],
              vel ? 0.28 : 0.66,
              j % 2 ? 0x9db8c5 : 0xe5e6ed,
            );
        }
        sign(
          x - rx - 1,
          6,
          0,
          vel ? 25 : 34,
          5.65,
          vel ? '香港單車館' : '啟德體育園',
          vel ? 'HONG KONG VELODROME' : 'KAI TAK SPORTS PARK',
          '#274565',
          'road',
          -pi / 2,
        );
        for (let zz = -88; zz <= 88; zz += 12) if (Math.abs(zz) > 15) plant(store, m, f(13, -1, zz), 9);
        view([-6, 20, -38], [x - rx, 11, 0]);
        view([-10, 76, -63], [x, 10, 0], vel ? '單車館公園' : '啟德主場館');
        break;
      }
      case 'metro':
      case 'plaza':
      case 'central':
        mall(
          m,
          k,
          i,
          id === 'plaza' ? '將軍澳廣場' : id === 'metro' ? '新都城二期' : label,
          id === 'metro'
            ? 'METRO CITY PLAZA II'
            : id === 'plaza'
              ? 'TSEUNG KWAN O PLAZA'
              : 'PARK CENTRAL',
          id,
          view,
        );
        break;
      case 'lohas':
        for (let j = -2; j <= 2; j++) {
          let z = j * 23,
            h = 143 + seed(z) * 66,
            x = -34 + 3 * Math.sin(j);
          let a = f(x, 0, z);
          if (near(a[0], a[2], a[1], 18)) continue;
          box(x, 0, z, 24, h, 20, white, m.wall[0], 1, h / 31);
          for (let v of sides) box(x + 12, 1, z + 7 * v, 3, h, 3, 0xddebf0);
          box(x, h, z, 21, 4, 17, 0xe6eff4);
        }
        sign(-17, 6, 0, 26, 5.6, '日出康城', 'LOHAS PARK', '#1d384a', 'road', pi / 2);
        view([1, 11, -36], [-25, 36, 0]);
        break;
      case 'bay':
        bay(store, m, k, s, view, near);
        break;
      case 'park':
        box(26, -5, 0, 38, 4.95, 184, 0x75a451);
        for (let z = -81; z <= 81; z += 12) plant(store, m, f(18, 0, z), 6 + seed(z) * 4);
        box(35, 0, 0, 3, 0.18, 180, 0xb79a7a);
        box(32, 0, 0, 1.82, 0.19, 180, 0xb64a43);
        for (let j = -8; j <= 8; j++) {
          let z = j * 5;
          pole(42, 0, z, 0.07, 1.2, white);
          if (j < 8) line([42, 1.2, z], [42, 1.2, z + 5], 0.073, white);
        }
        for (let j of sides) {
          for (let z = -44; z < 44; z += 4) {
            let ht = (t) => 3 + 9 * (1 - (t / 44) ** 2);
            line([58 + j * 2.7, ht(z), z], [58 + j * 2.7, ht(z + 4), z + 4], 0.51, white);
            line([58 + j * 2.7, ht(z), z], [58 + j * 2.7, 2, z], 0.12, white);
          }
        }
        box(58, 1.39, 0, 6.2, 0.74, 94, white);
        view([22, 5, -62], [53, 5, 0]);
        break;
    }
    if (!found) {
      if (id === 'lung') {
        views.push({ s, r: 370, eye: f(0, 48, 0), target: [695, 388, -2970], label: '獅子山山脊' });
      } else view([0, 5, -8], [0, 4, 33], label, id === 'bypass' ? 258 : 148);
    }
    store.emit(scene);
  }
}
export function sites(scene, m, views, near) {
  if (!venue.wet) hongKong(scene, m, views, near);
  else londonSites(scene, m, views, near);
}
function greatBridge(m, k, store, view, s) {
  const { box, roof, arch, line, pole, f, b } = k;
  const stone = 0xfce3c4,
    slate = 0x27355a,
    blue = 0x439efd;
  for (let r of sides) {
    let z = r * 43;
    box(0, -13, z, 44, 10.8, 22, 0x796f61, m.masonry, 4, 2);
    for (let i of sides) {
      let x = 12.8 * i;
      box(x, -3, z, 11, 40, 13, stone, m.masonry, 1.35, 3.6);
      box(x, 13, z, 11.22, 17.9, 13.28, 0xffdfae, m.wall[2], 0.66, 0.94);
      for (let h of [2, 9, 13, 30, 36]) box(x, h, z, 12.23, 1, 14.3, 0xffdb9c);
      for (let j of sides)
        for (let v of sides) {
          let u = x + 5.29 * j,
            g = z + v * 6.25;
          pole(u, -1, g, 1.36, 41, 0xe4ccab, 1.22, 8);
          pole(u, 39.4, g, 1.81, 1.23, gold);
          pole(u, 40.3, g, 1.87, 8.9, slate, 0, 6);
          line([u, 4, g + v * 1.33], [u, 38, g + v * 1.33], 0.23, 0xffedc9);
          glow(store, m, f(u, 40.5, g), 2.1, gold);
        }
      roof(x, 37, z, 12.5, 13, 14, slate);
      for (let j of sides) {
        for (let a of [-2, 0, 2]) box(x + a, 31.2, z + j * 6.62, 0.95, 3.62, 0.24, 0x16243b);
        box(x, 36.2, z + j * 7.26, 11.7, 0.34, 0.18, 0xffe6aa);
      }
      box(x, 49, z, 0.11, 5, 0.12, 0xffeeaf);
      box(x + i, 51.4, z, 2, 0.99, 0.03, 0xcd3545);
    }
    for (let v of sides) arch(0, 7.6, z + v * 5.4, 7.45, 5.08, 1.2, 0x7fc8ff, 1.67);
    box(0, 12.52, z, 15.87, 3.17, 11.2, 0x5488b4);
    box(0, 12.33, z, 15.8, 0.34, 11.46, 0xe3edff);
    for (let j = -6; j < 7; j += 2)
      for (let v of sides) box(j, 12.9, z + 5.63 * v, 1.12, 2.35, 0.11, 0x183056);
  }
  for (let i of sides) {
    let x = i * 7.65;
    box(x, 33.8, 0, 2.36, 3.8, 86, 0x5681b3);
    for (let h of [33.8, 37.4]) box(x, h, 0, 2.66, 0.45, 86, 0xb8e4ff);
    for (let z = -41; z < 40; z += 4) {
      for (let j of sides) line([x + j * 1.32, 34, z], [x + j * 1.32, 37.64, z + 3.78], 0.22, 0xe1efff);
    }
    for (let j of sides) {
      let p = (d, dy = 0) => [x, 1.9 + dy + 32 * ((146 - d) / 102) ** 2, j * d];
      for (let d = 44; d < 146; d += 3) {
        line(p(d), p(d + 3), 1.18, blue, 1.8);
        line(p(d, 1.05), p(d + 3, 1.05), 0.34, 0xe8fdff);
        line([x, 0.14, j * d], p(d), 0.21, 0xc9eaff);
        if (d % 2 === 0) glow(store, m, f(...p(d, 1)), 1.96, 0x78ceff);
      }
    }
    for (let z = -147; z < 147; z += 7) {
      line([x, 1.05, z], [x, 1.05, z + 7], 0.36, 0x8beaff);
      glow(store, m, f(x, 1.13, z), 1.34, 0x61dfff);
    }
  }
  view([0, 4, -142], [0, 17, -35], '倫敦塔橋・北塔', 420);
  view([170, 17, -98], [0, 15, 0], '泰晤士河・藍白吊橋', 420);
}
function londonEye(m, store, s, views) {
  let [x, y, z] = m.eye,
    u = (d, h, o = 0) => [x + 0.155 * d + 0.988 * o, y + h, z - 0.988 * d + 0.155 * o],
    b = store.use(m.plain);
  for (let r of [-1, 1]) {
    beam(b, u(-16, -65, r * 15), u(0, 0, 0), 1.6, 0xf9b0d7);
    beam(b, u(16, -65, r * 15), u(0, 0, 0), 1.6, 0xa49bc9);
  }
  b.block(u(0, -66, 0), 34, 5, 46, 0x8c766d);
  for (let n = 0; n < 128; n++) {
    const p = (a, r = 60, o = 0) => u(r * Math.cos((a * pi) / 64), r * Math.sin((a * pi) / 64), o);
    for (let j of sides) {
      beam(b, p(n, 60, j * 1.87), p(n + 1, 60, j * 1.87), 0.95, 0xff59c4);
      beam(b, p(n, 60, j * 1.87), p(n + 0.5, 57), 0.22, 0xcf528d);
    }
    beam(b, p(n, 57), p(n + 1, 57), 0.37, 0xffc9df);
    if (n % 4 === 0) {
      beam(b, u(0, 0), p(n, 58), 0.14, 0xf4aac7);
      b.block(p(n, 62), 3.9, 2.66, 4.12, 0xbae4ff);
      glow(store, m, p(n), 6, 0xff44ad);
    }
  }
  views.push({ s, r: 730, eye: u(-39, -49, -192), target: u(0, -9), label: '倫敦眼・泰晤士河倒影' });
}
function palace(k, m, store, id, i, view) {
  const { box, pole, line, roof, f, sign } = k,
    turn = (-i * pi) / 2,
    brick = ['hampton', 'kens'].includes(id),
    castle = ['tower', 'windsor'].includes(id),
    church = id === 'paul',
    col = brick ? 0xd37653 : 0xffdfae,
    shade = brick ? 0xa43932 : 0xefcbaf;
  const x = 41 * i,
    front = 28 * i;
  box(x, -7, 0, 26, 29, 87, brick ? 0xffe5cb : 0xffeac4, m.wall[brick ? 1 : 2], 1.3, 1.18);
  for (let h of [3, 19, 22]) box(x, h, 0, 27.7, 0.66, 89, col);
  if (castle) {
    box(x + 4 * i, 17, 0, 26, 16, 32, shade, m.masonry, 2, 2);
    for (let n of [-37, -12, 12, 37]) {
      let h = (Math.abs(n) === 12 ? 36 : 29) + (id === 'tower' ? 1 : 0);
      pole(front, 0, n, 6.7, h, shade, 6.7, 14);
      pole(front, h - 2, n, 7.1, 2, 0xffe9c7, 7.4, 14);
      for (let y of [7, 18, 24]) box(front - i * 6.61, y, n, 0.3, 3.23, 1.1, 0x352638);
      for (let t = 0; t < 16; t++)
        box(
          front + 6.7 * Math.cos((t * pi) / 8),
          h,
          n + 6.7 * Math.sin((t * pi) / 8),
          1.32,
          1.7,
          1.32,
          0xffddaf,
        );
      if (id === 'tower') pole(front, h, n, 6.5, 8, 0x273659, 0.74, 10);
      glow(store, m, f(front - i * 7, 4, n), 5, gold);
    }
    for (let z = -42; z < 44; z += 3) box(front, 22.5, z, 1.75, 1.65, 1.66, col);
    if (id === 'windsor') {
      pole(x + i * 12, 18, 0, 16, 27, 0xdab89a, 15, 30);
      pole(x + i * 12, 45, 0, 15.5, 2.4, col, 16.5, 30);
      for (let a = 0; a < 36; a++)
        box(
          x + i * 12 + 16 * Math.cos((a * pi) / 18),
          47.3,
          16 * Math.sin((a * pi) / 18),
          1.65,
          1.3,
          1.5,
          col,
        );
      pole(x + i * 12, 47.3, 0, 0.19, 14, steel);
      box(x + i * 12, 57, 2, 0.2, 3, 5, 0xb32d32);
    }
  } else if (brick) {
    roof(x, 22.5, 0, 28, 6, 87, 0x312c41);
    for (let z = -39; z <= 39; z += 6)
      for (let a of [-0.73, 0.73]) {
        pole(front + 4 * i, 21, z + a, 0.67, 9, col, 0.56, 8);
        pole(front + 4 * i, 30, z + a, 0.84, 1, 0xffac79);
      }
    if (id === 'hampton') {
      for (let z of [-11, 11]) {
        pole(front, 0, z, 4.65, 29, 0xc35943, 4.6, 8);
        pole(front, 29, z, 5.2, 2, 0xeb9857, 5.65, 8);
        for (let n = 0; n < 8; n++)
          box(
            front + 5 * Math.cos((pi * n) / 4),
            31,
            z + 5 * Math.sin((pi * n) / 4),
            1.8,
            1.87,
            1.82,
            col,
          );
      }
      sign(front - 0.2 * i, 13, 0, 6.71, 6.71, 'IX', '', '#ffffff', 'clock', turn);
    }
  } else {
    const u = front - i * 6;
    box(u + 3 * i, -1, 0, 10, 3.25, 47, 0xffe1af);
    for (let t = -19; t <= 19; t += 3.8) {
      pole(u, 2, t, 0.88, 15, 0xffe7b7, 0.74, 12);
      box(u, 16.78, t, 2.46, 0.96, 2.46, 0xfff2d3);
      pole(u, 2, t, 1.19, 1, 0xeabe93);
      glow(store, m, f(u - 1.21 * i, 3, t), 2.5, 0xffc268);
    }
    box(u + 3 * i, 17.7, 0, 9, 3, 45, 0xeac598);
    k.b.quad(
      f(u - i * 1.61, 20.6, -22.5),
      f(u - i * 1.61, 20.6, 22.5),
      f(u - i * 1.61, 27, 0),
      f(u - i * 1.61, 27, 0),
      0xffdb9c,
    );
    for (let z of sides) line([u - i * 1.68, 20.5, z * 23], [u - i * 1.68, 27, 0], 0.9, 0xfff5c4);
    if (church) {
      pole(x, 20, 0, 19, 18, 0xc5a888, 19, 42);
      for (let j = 0; j < 32; j++)
        pole(x + 19 * Math.cos((pi * j) / 16), 28, 19 * Math.sin((pi * j) / 16), 0.69, 19, 0xffdfa9);
      pole(x, 38, 0, 17.8, 10, 0x917052, 18, 40);
      elliptical(k, x, 0, 20, 20, [
        [46, 1],
        [48, 1, 0xffdb94],
        [50, 0.96, 0xb7afb1],
        [57, 0.91, 0xa29dab],
        [64, 0.76, 0x8c8b9b],
        [71, 0.46, 0xbcb0ac],
        [74, 0.19, 0xd7c3af],
        [75, 0, 0xffe7cf],
      ]);
      pole(x, 74, 0, 4, 8, 0xffda9d, 3, 12);
      pole(x, 82, 0, 3, 4, 0x717185, 0.48, 12);
      pole(x, 86, 0, 0.37, 4, gold);
      box(x, 88, 0, 3, 0.46, 3, gold);
      for (let z of [-26, 26]) {
        box(front, 21, z, 7, 17, 7, 0xd9c19e);
        pole(front, 38, z, 5.6, 10, 0xffd596, 0.6, 8);
      }
    } else if (id === 'museum') {
      sign(u - i * 1.64, 18.1, 0, 28, 2.41, 'THE BRITISH MUSEUM', '', '#ffffff', 'ink', turn);
    } else {
      for (let z of [-34, 34]) {
        box(front, 0, z, 13, 23, 17, 0xfaddaa, m.wall[2], 0.67, 1.25);
        box(front, 23, z, 14, 1.2, 18, 0xf6d395);
      }
      pole(x, 22, 0, 0.18, 12, 0xeeeecc);
      box(x, 31, 2, 0.13, 2.4, 4, 0xc5354e);
    }
  }
  view(church ? [-3, 18, -98] : [-3 * i, 8, -32], [x, church ? 40 : 13, 0], undefined, 228);
}
function londonSites(scene, m, views, near) {
  for (let [id, [s, i, label]] of Object.entries(venue.data.sites)) {
    let store = bank(),
      k = kit(store, m, s),
      { box, line, sign, arch, pole, f } = k,
      turn = (-i * pi) / 2;
    let count = views.length,
      view = (eye, target, title = label, r = 186) =>
        views.push({ s, r, eye: f(...eye), target: f(...target), label: title });
    switch (id) {
      case 'airport':
        box(68, -4, 0, 117, 4, 164, 0x2a2c3b);
        box(38, 0, 3, 27, 12, 94, 0xe8f5ff, m.wall[0], 1.5, 0.47);
        box(38, 12, 3, 31, 1.49, 97, 0x94b1cd);
        sign(23.2, 6, 2, 32, 4, 'LONDON CITY AIRPORT', 'ROYAL DOCKS   /   LCY', '#0f3248', 'road', turn);
        pole(59, 0, 12, 3, 28, 0x6586a1);
        pole(59, 27, 12, 4, 4, 0xe8e5d0, 6);
        pole(59, 31, 12, 6.66, 4, 0x729ec2, 8);
        pole(59, 35, 12, 8, 1, white);
        pole(59, 36, 12, 0.24, 9, 0xdee7ee);
        glow(store, m, f(59, 45, 12), 2, 0xff3030);
        box(123, -1.23, 0, 44, 1.1, 1030, 0x1b2030);
        for (let z = -508; z < 510; z += 14)
          for (let x of [102, 123, 144]) {
            box(x, 0, z, 0.5, 0.25, 0.66, x === 123 ? white : 0x46b6ff);
            glow(store, m, f(x, 0.25, z), 3, x === 123 ? white : 0x30a8ff);
          }
        view([12, 15, -46], [44, 13, 12]);
        view([130, 4, -143], [121, 3, 212], '跑道燈帶');
        break;
      case 'kings': {
        box(34, -1, 0, 30, 19, 57, 0xe4af8a, m.masonry, 2, 1);
        for (let z = -28; z < 29; z += 4.2) {
          box(18.83, 0.25, z, 0.43, 14, 3.12, 0x242638);
          box(18.51, 2, z, 0.25, 11.7, 2.78, 0xe1af70);
        }
        for (let n = -8; n <= 8; n++) {
          let a = (n * pi) / 16;
          for (let j = 0; j < 7; j++) {
            let u = (t, v) => [
              19 - 9.1 * Math.sin((v * pi) / 14),
              11 + v * 1.39,
              24 * Math.cos(((v - 1) * pi) / 14) * Math.sin(t),
            ];
            line(u(a, j), u(a + pi / 16, j + 1), 0.24, 0xf5d9af);
            line(u(a, j), u(a - pi / 16, j + 1), 0.19, 0xffeae0);
          }
        }
        box(15.5, 0, 0, 7, 0.14, 35, 0x928a99);
        box(17.91, 0, 0, 0.59, 7, 15, 0xc57647, m.masonry, 0.14, 1.42);
        sign(17.47, 3.07, 0, 6.5, 1.68, 'PLATFORM  9¾', '', '#20141b', 'road', turn);
        sign(17.42, 8.1, 0, 24, 2.65, 'KING’S CROSS', '', '#1e2331', 'road', turn);
        // The forward end of the trolley is occluded by the station wall.
        for (let side of sides) {
          line([15.18, 1.52, 0.6 * side], [15.77, 0.38, 0.6 * side], 0.09, 0xbfb2a0);
          line([15.77, 0.38, 0.6 * side], [18.2, 0.38, 0.6 * side], 0.09, 0xd0c3a8);
          pole(15.82, 0.14, 0.59 * side, 0.19, 0.31, 0x25212b);
          for (let j = 0; j < 5; j++)
            line(
              [15.52 + 0.48 * j, 0.4, 0.64 * side],
              [15.52 + 0.48 * j, 1.09, 0.64 * side],
              0.032,
              0xece9db,
            );
        }
        for (let y of [0.47, 0.75, 1.04])
          for (let side of sides) line([15.45, y, 0.64 * side], [18, y, 0.64 * side], 0.05, 0xeee5d2);
        line([15.2, 1.51, -0.66], [15.2, 1.51, 0.66], 0.12, 0x783b2a);
        box(17, 0.48, 0, 1.75, 0.72, 1.16, 0x74292a);
        box(17, 1.2, 0, 1.45, 0.61, 0.95, 0xab7546);
        for (let j of [-0.33, 0.33]) {
          box(17, 0.42, j, 1.83, 0.82, 0.06, 0x391c19);
          box(17, 1.17, j, 1.53, 0.67, 0.06, 0xffcc77);
        }
        view([11.04, 1.99, -2.34], [17.55, 2.33, 0], '9¾ 月台・半截行李推車');
        view([0, 5, -4], [15.2, 8.86, 0], '國王十字車站');
        break;
      }
      case 'baker':
        box(-21, 0, 0, 14, 17, 27, 0xffefe3, m.wall[1], 0.72, 1.04);
        box(-13.85, 0, 0, 0.59, 6.71, 7, 0x2b2a23);
        box(-13.46, 0.16, 0, 0.31, 4.89, 2.7, 0x10121a);
        for (let a of [-1, 1]) {
          pole(-13.1, 0.05, a * 1.68, 0.23, 4.86, 0xf9d8a7);
          box(-13.22, 1.14, a * 0.63, 0.21, 1.51, 0.93, 0x34312d);
        }
        sign(-13.13, 3.1, 0, 2.47, 1.24, '221B', '', '#20170d', 'road', pi / 2);
        sign(-13.34, 5.05, 0, 6.94, 1.4, 'SHERLOCK HOLMES', 'BAKER STREET', '#102921', 'road', pi / 2);
        box(-13.11, 1.97, 0, 0.28, 0.21, 1.05, gold);
        glow(store, m, f(-12.43, 4.24, 2.42), 1.27, gold);
        view([-4.45, 2.31, -2.1], [-13.46, 3.39, 0]);
        break;
      case 'museum':
      case 'kens':
      case 'windsor':
      case 'hampton':
      case 'buck':
      case 'tower':
      case 'paul':
        palace(k, m, store, id, i, view);
        break;
      case 'ben': {
        const x = 24;
        box(x, -7, 0, 12.48, 75, 12.48, 0xf6b35e, m.masonry, 1.22, 7.5);
        box(x + 25, -5, -32, 31, 36, 109, 0xf3b769, m.wall[2], 1.36, 1.98);
        for (let z = -82; z < 24; z += 6) {
          box(x + 9, 0, z, 1.7, 32, 1.52, 0xe0b378);
          pole(x + 9, 32, z, 1.38, 7, 0xffce79, 0.18, 6);
        }
        for (let a of [-5, -3, -1, 1, 3, 5]) {
          box(x + a, 8, -6.33, 1.47, 44, 0.31, 0x754425);
          box(x - 6.33, 8, a, 0.31, 44, 1.47, 0x754425);
        }
        for (let h of [6, 19, 39, 52, 54, 66, 68, 73]) box(x, h, 0, 13.88, 0.99, 13.88, gold);
        for (let j of sides)
          for (let u of sides) {
            box(x + j * 6, 0, u * 6, 1.27, 71, 1.27, 0xffde94);
            pole(x + j * 6, 69, u * 6, 0.95, 9, 0xffd996, 0.12, 6);
            glow(store, m, f(x + j * 7, 58, u * 7), 6.2, 0xf69a26);
          }
        for (let n = 0; n < 4; n++) {
          let a = (pi * n) / 2;
          sign(
            x + 6.51 * Math.sin(a),
            55.4,
            -6.51 * Math.cos(a),
            10.43,
            10.43,
            'IX',
            '',
            '#ffffff',
            'clock',
            a,
          );
        }
        pole(x, 69, 0, 9.78, 12, 0x38516a, 4.22, 8);
        pole(x, 81, 0, 4.55, 5, 0xffd994, 4.55, 8);
        pole(x, 86, 0, 5.18, 11, 0x314152, 0.28, 8);
        view([-1, 10, -103], [24, 42, 0], '大笨鐘・西敏宮', 245);
        view([-27, 53, -11], [24, 60, 0], '伊利沙伯塔・晚上九時', 245);
        break;
      }
      case 'eye':
        londonEye(m, store, s, views);
        break;
      case 'market':
        box(-29, 0, 0, 29, 0.25, 29, 0x544839);
        for (let n = -2; n <= 2; n++) {
          let z = 6 * n;
          for (let j of sides) pole(-29 + j * 12, 0, z, 0.34, 6, 0x206157);
          arch(-29, 6, z, 12, 5, 0.57, 0x3e7961, 0.57);
          for (let a = -11; a <= 11; a += 2) {
            box(-29 + a, 7 + a * a * 0.021, z, 0.33, 0.31, 0.28, 0xffcf66);
            glow(store, m, f(-29 + a, 7 + a * a * 0.021, z), 1.7, 0xffb548);
          }
        }
        for (let z of [-11, -5, 1, 7]) {
          box(-18, 0, z, 4.5, 3, 4.6, 0xb57333);
          k.roof(-18, 3.1, z, 5, 1.32, 5, 0xab3747);
        }
        sign(-15.3, 5, 0, 20.3, 2.7, 'BOROUGH MARKET', '', '#0e392d', 'road', pi / 2);
        view([-2, 4.6, -12], [-22, 5, 0]);
        break;
      case 'bridge':
        greatBridge(m, k, store, view, s);
        break;
      case 'wharf':
        for (let v of sides)
          for (let j = 0; j < 10; j++) {
            let x = v * (83 + seed(j) * 65),
              z = j * 58 - 261,
              h = 68 + seed(j + 98 * v) * 132;
            let a = f(x, 0, z);
            if (near(a[0], a[2], a[1], 24)) continue;
            box(x, -13, z, 39, h + 13, 42, 0xe6f1ff, m.wall[0], 1.44, h / 26);
            box(x, h, z, 40, 1.6, 43, 0x79ceff);
            if (j % 4 === 0) pole(x, h, z, 27, 24, 0x517a9c, 0, 4);
            for (let u of sides) glow(store, m, f(x + 18 * u, h, z), 3.5, 0xff2625);
          }
        view([0, 37, -95], [68, 61, 13]);
        break;
      case 'westminster':
      case 'london':
        for (let z = -98; z <= 98; z += 24)
          for (let j of sides) {
            let x = j * (point(s + z).w + 0.71);
            pole(x, 0, z, 0.14, 5.8, 0x4c4c46);
            for (let u of [-1, 0, 1]) {
              pole(x + u * 0.58, 5.8, z, 0.28, 0.81, 0xffedbd, 0.36, 6);
              glow(store, m, f(x + u * 0.58, 6.18, z), 1.7, 0xffcc83);
            }
          }
        break;
    }
    if (views.length === count) view([0, 3.25, -9], [0, 3.33, 26], label, id === 'm4' || id === 'heathrow' ? 260 : 186);
    store.emit(scene);
  }
}
