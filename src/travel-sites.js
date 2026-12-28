import { bank, local, kit, beam, PI, P, plant, tint } from './travel-kit.js';
import { point, venue, L } from './race.js';
import { random } from './travel-art.js';

export function sites(scene, m, views) {
  const { id } = venue,
    rand = random(1089);
  const place = (s, x, title, range, eye, aim, build) => {
    const st = bank(),
      K = kit(st, m, s, x);
    build(K, st);
    st.emit(scene);
    if (title) views.push({ s, r: range, label: title, eye: K.f(...eye), target: K.f(...aim) });
  };
  function gantry(s, t, u, col = '#006344', dy = 6) {
    const w = point(s).w + 0.6;
    place(s, 0, '', 0, [], [], ({ box, sign, pole, line }) => {
      for (const j of [-w, w]) {
        pole(j, -1, 0, 0.2, dy + 3.45, 0x59636a);
        box(j, 0, 0, 0.55, 1, 0.6, 0xcacccd);
      }
      for (let i = 0; i < 2; i++) box(0, dy + i * 1.72, 0.15, 2 * w, 0.22, 0.33, 0x526372);
      for (let i = -5; i < 5; i++)
        line(
          [(i * w) / 5, dy + (i % 2 ? 0 : 1.72), 0.16],
          [((i + 1) * w) / 5, dy + (i % 2 ? 1.72 : 0), 0.16],
          0.11,
          0x657580,
        );
      sign(0, dy - 0.42, -0.19, 7.95, 2.88, t, u, col);
    });
  }
  if (id === 'seto') {
    for (const [s, t, u] of [
      [1032, '立花海岸　↑', 'Tachibana Beach'],
      [11104, '↑　今治　因島', 'E76    Imabari    Innoshima'],
      [12565, '因島大橋', 'Innoshima Bridge'],
      [21002 - 370, '大山神社　↑', 'Oyama Shrine'],
      [26967, '生口橋', 'Ikuchi Bridge'],
      [34445, '↑　瀬戸田　耕三寺', 'Setoda    Kosanji Temple'],
      [44796, '多々羅大橋', 'Tatara Bridge'],
      [47920, '多々羅しまなみ公園', 'Tatara Shimanami Park'],
      [53713, '大三島橋', 'Omishima Bridge'],
      [57205, '伯方・大島大橋', 'Hakata - Oshima Bridge'],
      [63651, '↑　今治　317', 'Imabari'],
      [69088, '来島海峡大橋', 'Kurushima Kaikyo Bridge'],
      [76654, '今治市街　↑', 'Imabari City'],
    ])
      gantry(s, t, u);
    place(4690, -20, '立花海岸', 365, [56, 20, -42], [-14, -3, 6], ({ box, pole, sign }, st) => {
      for (let j = -13; j <= 13; j++) {
        const s = 4690 + j * 9;
        plant(st, m, P(s, -10, -1), 11 + rand() * 5, 1);
        if (!(j % 4)) plant(st, m, P(s, -14, -2), 10 + rand() * 3, 1);
      }
      for (let x of [6, 10]) pole(x, 0, 0, 0.12, 3, 0x7d5633);
      sign(8, 1, 0, 5.6, 2.2, '立花臨海公園', 'TACHIBANA', '#16677c', 'shop');
      for (let i = 0; i < 4; i++) {
        const f = kit(st, m, 4620 + 34 * i, -17);
        f.pole(0, -2, 0, 0.15, 4.6, 0x6a4830);
        f.pole(0, 2.4, 0, 2.6, 0.9, i % 2 ? 0xffefe0 : 0xe98d51, 0, 8);
      }
    });
    const shrine = (s, x, title, tiers) => {
      place(s, x, title, 640, [14, 11, -42], [0, 9, 0], ({ pole, box, arch, sign, roof, line }, st) => {
        const red = 0xcc301a,
          roofC = 0x304855;
        for (let j = 0; j < 9; j++) box(0, -5, -11 + j * 0.7, 13, 5 + j * 0.32, 1, 0xbbaea2);
        box(0, -10, 5, 27, 13, 23, 0xa59c82, m.faces[2], 4, 2);
        for (let i of [-1, 1]) {
          pole(i * 3, -1, -10, 0.41, 8.5, red, 0.35, 12);
          pole(i * 3, -1, -10, 0.52, 2, 0x31343a);
          for (let q = 0; q < 5; q++)
            plant(st, m, P(s - 4 + q * 7, x + i * (12 + rand() * 8), -1), 9 + rand() * 11);
        }
        box(0, 5.32, -10, 9, 0.48, 0.5, red);
        box(0, 7, -10, 10, 0.63, 0.94, red);
        box(0, 7.57, -10, 11, 0.4, 1.3, 0x242935);
        box(0, 5.8, -10, 0.52, 1.7, 0.4, 0xb52219);
        sign(0, 5.45, -10.65, 2.56, 1.55, tiers > 1 ? '耕三寺' : '大山神社', '', '#402923', 'shop');
        for (let i = 0; i < tiers; i++) {
          let w = (tiers === 1 ? 17 : 12) - i * 1.23,
            h = i * 5.7 + 3;
          box(0, h, 4, w, 4.23, w * 0.88, tiers > 1 ? 0xf9dfaa : 0x71412c);
          for (let j = -2; j < 3; j++) {
            box((j * w) / 5, h + 0.3, 3.8 - 0.44 * w, 1.6, 3, 0.18, 0x37232a);
            box(((j + 0.5) * w) / 5, h, 3.6 - 0.44 * w, 0.44, 4.2, 0.56, red);
          }
          box(0, h + 0.3, 4, w + 2, 0.36, w + 2, red);
          box(0, h + 3.7, 4, w + 3, 0.6, w + 2, red);
          box(0, h + 4.2, 4, w + 4, 0.22, w + 3, 0xffbb39);
          roof(0, h + 4.4, 4, w + 5, 3.1, w + 5, roofC);
          for (let j of [-1, 1])
            line(
              [j * (w / 2), h + 4.7, 2 - w * 0.5],
              [j * (w * 0.5 + 3), h + 5.4, 2 - w * 0.5],
              0.35,
              roofC,
            );
        }
        if (tiers > 1) {
          pole(0, 4 + tiers * 5.7, 4, 0.78, 9, 0xe7ac4b, 0.08);
          for (let i = 0; i < 6; i++) pole(0, 34 + i * 0.96, 4, 1.3 - i * 0.14, 0.22, 0xe29d3c);
        }
      });
    };
    shrine(22998, -24, '大山神社', 1);
    shrine(35427, -26, '耕三寺', 5);
    place(35542, -30, '未來心之丘', 650, [25, 19, -37], [1, 8, 2], ({ pole, line, box }) => {
      for (let i = 0; i < 6; i++) pole(0, -8 + i * 3, 0, 23 - i * 2.7, 7, 0xf6f1e5, 22 - i * 2.7, 16);
      for (let i = -3; i <= 3; i++)
        line([i, 12, 0], [i * 2.1, 24 - Math.abs(i) * 2, rand() * 3], 2.55, 0xfffdfa, 2.24);
      for (let j = 0; j < 26; j++)
        box(rand() * 34 - 17, 0, rand() * 20 - 10, 2 + rand() * 4, rand() * 10 + 3, 4, 0xfefbff);
    });
    place(
      48536,
      19,
      '多多羅島波公園',
      575,
      [-14, 14, -40],
      [0, 3, 0],
      ({ pole, line, sign, box, roof }, st) => {
        box(0, -9, 0, 21, 9, 26, 0xccbd93);
        for (let i of [-1, 1]) {
          line([i * 3, 0, 0], [0, 12, 0], 0.49, 0x323d49);
          for (let j = 1; j <= 7; j++) line([i * 3, 0, 0], [0, 2 + j * 1.36, 0], 0.084, 0xd1d7dc);
        }
        box(0, 0, 0, 8, 1.46, 4, 0x837a6c);
        sign(0, 1.47, -2, 6, 2, '多々羅しまなみ公園', 'SHIMANAMI KAIDO', '#005976');
        box(0, 0, 22, 17, 5, 12, 0xf3f1e9, m.faces[3], 2, 1);
        roof(0, 5, 22, 18, 3, 13, 0x435d71);
      },
    );
  } else if (id === 'falls') {
    for (let [s, t, l] of [
      [510, 'Livingstone Way', 'Victoria Falls   ↑'],
      [1659, 'Victoria Falls', 'Rainforest   •   National Park'],
      [3041, 'Victoria Falls Bridge', 'ZAMBEZI  RIVER'],
      [5141, 'Mosi-oa-Tunya Rd', 'Livingstone   ↑    T1'],
      [10965, 'Livingstone', 'CITY CENTRE   ↑'],
    ])
      gantry(s, t, l, '#095c41');
    for (let [s, title, border] of [
      [2312, '津巴布韋邊境', 'ZIMBABWE'],
      [3977, '贊比亞邊境', 'ZAMBIA'],
    ]) {
      const w = point(s).w;
      place(s, 0, title, 410, [-3, 5, -29], [0, 3, 0], ({ box, pole, line, sign, roof }) => {
        box(0, 5.55, 0, w * 2 + 10, 0.71, 16, 0xdad7be);
        roof(0, 6.17, 0, w * 2 + 11, 1.7, 16.9, 0x5e786e);
        sign(0, 5, -8.6, 10.4, 2.9, border, 'BORDER POST   •   CUSTOMS', '#1c593b');
        for (let j of [-1, 1]) {
          for (let z of [-7, 6]) box(j * (w + 1), -2, z, 0.54, 7.7, 0.54, 0xebe8c2);
          box(j * (w + 2.22), -1, 0, 3.96, 4.22, 5.2, 0xe7c292);
          box(j * (w + 2.22), 1.46, 0, 4, 1.36, 5.33, 0x31535f);
          for (let q of [-1, 0, 1])
            box(j * (w + 2.22) + q * 1.86, 1.46, -2.69, 0.13, 1.36, 0.18, 0xcfcabe);
          box(j * (w + 2.22), 3.22, 0, 4.55, 0.47, 5.9, 0x4c6168);
          pole(j * (w + 0.72), -0.9, -12, 0.22, 2.16, 0xe95a25);
          for (let k = 0; k < 8; k++)
            box(j * (w + 0.72), 1.25 + k * 0.45, -12, 0.18, 0.45, 0.2, k % 2 ? 0xc22122 : 0xeeeeee);
          box(j * 3.1, 4.7, -6, 1.04, 0.84, 0.21, 0x133436);
          sign(j * 3.1, 4.76, -6.14, 0.91, 0.7, '↓', '', '#008a52');
          box(j * (w + 16), -3, 0, 15, 7.5, 31, 0xeee7d6, m.faces[4], 2, 1);
          roof(j * (w + 16), 4.5, 0, 16, 3, 32, 0x8c4f34);
        }
      });
    }
    place(2022, -14, '瀑布國家公園', 361, [10, 6, -25], [0, 3, 1], ({ box, pole, sign, roof }) => {
      box(0, -4, 4, 12, 8, 9, 0xe6ca96, m.faces[4]);
      roof(0, 4, 4, 15, 4, 11, 0x6b4525);
      for (let x of [-3, 3]) pole(x, -2, -3, 0.29, 6, 0x443329);
      sign(0, 1, -3.3, 8.3, 3, 'Victoria Falls', 'NATIONAL PARK   •   ENTRANCE', '#4f3627', 'shop');
    });
  } else yorkSites(place, m);
}

function yorkSites(place, m) {
  const ochre = 0xf5c992,
    stone = 0xe7c79e,
    dark = 0x403240,
    slate = 0x473b42;
  place(
    41,
    -19,
    '約克火車站',
    162,
    [22, 8, -37],
    [0, 6, -1],
    ({ pole, arch, box, line, sign, roof }) => {
      box(-7, -8, 0, 13, 22, 107, 0xffe6cc, m.faces[0], 1.3, 1.9);
      for (let z = -49; z < 52; z += 7) {
        box(4, -3, z, 1.2, 10.4, 1.2, stone);
        for (let a of [0, 6.62]) box(4, 5.62 + a * 0.12, z, 1.46, 0.65, 1.53, 0x9d6943);
        let v;
        for (let i = 0; i <= 12; i++) {
          let p = [4, 5.64 + 2.9 * Math.sin((i * PI) / 12), z + 3.5 + 3.5 * Math.cos((i * PI) / 12)];
          if (v) line(v, p, 0.69, stone, 0.68);
          v = p;
        }
        if (z % 14 === 0) arch(-9, 12, z, 12, 7, 0.38, slate, 0.75);
      }
      box(2, 8.84, 0, 6, 0.86, 108, 0xa0573b);
      box(2, 9.7, 0, 6.3, 0.24, 109, stone);
      box(1, 10, 0, 6.8, 4.83, 107, 0xfff3e5, m.faces[0], 0.7, 0.48);
      box(1, 14.84, 0, 7.4, 0.4, 107, stone);
      roof(1, 15.2, 0, 8, 3, 108, slate);
      sign(4.79, 4, -21, 6.7, 2.14, 'YORK', 'RAILWAY STATION', '#752722', 'shop', PI / 2);
      sign(2.2, 5, -34, 5.56, 2, 'YORK', 'STATION', '#6a2325', 'shop');
    },
  );
  const gateway = (s, x, title, wide) => {
    place(s, x, title, 150, [1, 5.5, -24], [0, 7, 0], ({ pole, box, arch, sign, line }) => {
      const r = wide ? 6.92 : 4;
      for (let j of [-1, 1]) {
        box((r + 10) * j, -7, 0, 20, 15, 2.2, 0xffedce, m.faces[2], 2, 1.7);
        box((r + 2.2) * j, -3, 0, 4.1, 14, 4.53, 0xffefd7, m.faces[2], 0.55, 1.8);
        for (let i = 0; i < 12; i++) box(j * (r + 4 + i * 1.7), 8, 0, 0.97, 1.2, 1.33, stone);
        for (let i = 0; i < 4; i++) box(j * (r + 0.63 + i * 1.1), 11, -1.7, 0.6, 1.06, 1.18, stone);
        if (!wide) {
          pole((r + 1) * j, 0, -1, 2.3, 19, stone, 2.3, 8);
          pole((r + 1) * j, 19, -1, 2.5, 5, slate, 0, 8);
        }
      }
      arch(0, 2.7, 0, r + 0.12, 5.6, 1.13, stone, 3.1);
      box(0, 8.48, 0, 2 * r + 1, wide ? 1.2 : 9, 2.99, 0xffefd5, m.faces[2], 1.4, 1);
      for (let i = -6; i <= 6; i++)
        box((i * r) / 6, wide ? 9.68 : 17.48, -0.98, 0.61, 1.06, 0.88, stone);
      if (!wide)
        for (let i = -2; i <= 2; i++) {
          box(i * 1.55, 12, -1.53, 0.61, 2.1, 0.15, dark);
        }
    });
  };
  gateway(207, 0, '城牆拱門', true);
  gateway(2674, 22, '米克爾蓋特城門', false);
  place(
    782,
    -36,
    '約克大教堂',
    180,
    [34, 17, -101],
    [1, 25, 0],
    ({ b, f, pole, arch, box, line, roof }, st) => {
      const glass = 0x443849,
        rand = random(21063);
      function lancet(x, y, z, r, h) {
        box(x, y, z, r * 2, h, 0.28, glass);
        for (let j of [-1, 1]) {
          b.quad(
            f(x + j * r, y + h, z - 0.13),
            f(x, y + h + 1.83 * r, z - 0.13),
            f(x, y + h, z - 0.13),
            f(x + j * r, y + h, z - 0.13),
            glass,
          );
          line([x + j * r, y + h, z - 0.19], [x, y + h + 1.83 * r, z - 0.19], 0.22, ochre);
          box(x + j * r, y, z - 0.19, 0.28, h, 0.4, stone);
          box(x + j * r * 0.37, y, z - 0.22, 0.13, h + r, 0.25, ochre);
        }
        for (let i = 0; i < 3; i++) box(x, y + (h * i) / 3, z - 0.23, 2 * r, 0.13, 0.28, ochre);
      }
      function tower(x, z, sz, h) {
        box(x, -7, z, sz, h + 7, sz, 0xfff3e3, m.faces[2], 1.5, h / 9);
        for (let a of [-1, 1])
          for (let q of [-1, 1]) {
            const X = x + (a * sz) / 2,
              Z = z + (q * sz) / 2;
            pole(X, 0, Z, 1.33, h + 2, stone, 1.08, 8);
            pole(X, h + 2, Z, 1.21, 6.7, ochre, 0.07, 8);
            for (let j = 1; j <= 4; j++) pole(X, (h * j) / 4, Z, 1.51, 0.56, 0xf8dba4);
          }
        for (let i = 1; i < 5; i++) box(x, (i * h) / 4, z, sz + 1.25, 0.78, sz + 1.25, stone);
        for (let q of [-1, 1])
          for (let i = -3; i <= 3; i++) {
            box(x + (i * sz) / 7, h + 0.4, z + (q * sz) / 2, 0.87, 1.74, 1, stone);
            box(x + (q * sz) / 2, h + 0.4, z + (i * sz) / 7, 1, 1.74, 0.87, stone);
          }
        for (let k of [-1, 0, 1])
          for (let j of [9, h * 0.53, h * 0.8])
            lancet(x + (k * sz) / 4, j, z - sz / 2 - 0.16, sz * 0.092, h * 0.13);
        for (let k = -2; k < 3; k++)
          for (let j of [7, h * 0.52, h * 0.78])
            box(x + sz / 2 + 0.03, j, z + (k * sz) / 6, 0.27, h * 0.17, 1.3, dark);
      }
      box(0, -6, 25, 32, 35, 78, 0xfff6df, m.faces[2], 3, 4);
      roof(0, 29, 25, 29, 12, 77, 0x566064);
      tower(0, 34, 21, 56);
      box(0, 0, -15, 23, 32, 8, 0xffffee, m.faces[2], 2, 4);
      for (let j = -3; j <= 3; j++) lancet(j * 2.52, 12, -19.09, 1.15, 12 + (3 - Math.abs(j)) * 1.36);
      for (let j of [-1, 1]) {
        tower(16 * j, -13, 12.6, 48);
        line([j * 9, 32, -19], [0, 42, -19], 1.12, stone);
      }
      for (let i = 0; i < 10; i++) {
        let z = 1 + 6 * i;
        box(16, 6, z, 1, 16, 3, dark);
        line([21, 8, z + 2], [16, 23, z + 2], 1.39, stone);
        pole(21, 0, z + 2, 1.18, 17, stone, 1);
        pole(21, 17, z + 2, 1.1, 4, stone, 0);
      }
      // West window, tracery, mouldings, buttresses and recessed doorways.
      b.quad(
        f(-9.2, 31.8, -19.04),
        f(9.2, 31.8, -19.04),
        f(0, 42, -19.04),
        f(-9.2, 31.8, -19.04),
        stone,
      );
      for (const z of [-19.58, -19.87]) {
        arch(0, 20, z, 9.3, 12.4, 0.41, ochre, 0.36);
        for (let j of [-1, 1]) line([9.3 * j, 11, z], [9.3 * j, 20, z], 0.41, ochre);
      }
      for (const dir of [-1, 1]) {
        line([dir * 9, 31.75, -19.35], [0, 42.15, -19.35], 0.8, ochre);
        for (let j = 0; j < 4; j++) lancet(dir * (1 + 1.79 * j), 32, -19.33, 0.53, 5.87 - 1.72 * j);
        for (const x of [dir * 9.75, dir * 22.2]) {
          for (let i = 0; i < 4; i++) {
            box(x, i * 12, -20, 1.9 - i * 0.24, 11.9, 3.7 - i * 0.78, stone);
            box(x, i * 12 + 10.98, -20, 2.1 - i * 0.24, 0.54, 4.1 - i * 0.78, 0xf5dfb2);
          }
        }
        for (let j = 0; j < 3; j++) box(dir * 5.7, 10.38 + j * 0.37, -19.68, 10.5, 0.23, 1.26, 0xffd9a6);
      }
      for (const x of [-16, 0, 16]) {
        const z = x ? -19.69 : -19.4,
          r = x ? 2.36 : 3.55;
        lancet(x, 0, z, r, 4.2);
        for (let j = 0; j < 3; j++) {
          let t = r + 0.34 + j * 0.37;
          arch(x, 3, z - 0.41 - j * 0.21, t, t * 1.72, 0.38, ochre, 0.37);
          for (const dir of [-1, 1]) pole(x + t * dir, -0.22, z - 0.41 - j * 0.21, 0.19, 3.3, ochre);
        }
        for (const dir of [-1, 1])
          box(x + dir * r * 0.45, -0.3, z - 0.42, r * 0.84, 4.89, 0.15, 0x603622);
        box(x, 0, z - 0.58, 0.27, 6, 0.35, stone);
        for (let j = 1; j <= 4; j++) box(x, j * 1.02, z - 0.56, 1.7 * r, 0.12, 0.17, dark);
      }
      box(0, -5, -26, 49, 5.05, 9, 0xc0ad98, m.faces[2], 8, 1.2);
      for (let i = 0; i < 19; i++) {
        box(0, -7, -31 - i * 0.59, 48 + i * 0.34, 6.8 - 0.26 * i, 0.66, i % 2 ? 0xc2a689 : 0xd9ba93);
      }
      for (const i of [-44, -58, -77]) {
        for (let j = -5; j <= 6; j++)
          plant(st, m, f(i + rand() * 5, -1, j * 11 + rand() * 6), 9 + rand() * 8, 0, 0xcacd86);
      }
      for (let j = 0; j < 7; j++) {
        const k = -57 - j * 11;
        box(k, -9, 41, 11, 16 + rand() * 7, 19, 0xeccbb8, m.faces[1], 1.3, 2);
      }
    },
  );
  place(1366, -13, '約維克北歐海盜中心', 120, [15, 5, -25], [0, 3, 0], ({ box, sign, roof, line }) => {
    box(0, -4, 0, 9, 15, 24, 0xffe0c3, m.faces[0], 1, 1.32);
    roof(0, 11, 0, 9, 4, 25, slate);
    box(4.5, 0, 0, 0.3, 5.2, 16, 0x3c3136);
    sign(4.7, 2, 0, 7.8, 2.7, 'JORVIK', 'VIKING CENTRE', '#422324', 'shop', PI / 2);
    sign(5.42, 3.32, -9, 2.8, 1.42, 'JORVIK', 'VIKING CENTRE', '#57252a', 'shop');
  });
  place(1652, -39, '克利福德塔', 127, [34, 13, -41], [0, 14, 0], ({ box, pole, arch, line }) => {
    pole(0, -9, 0, 38, 21, 0x75823b, 15, 32);
    for (let i = 0; i < 4; i++) {
      const x = Math.cos((i * PI) / 2) * 6,
        z = Math.sin((i * PI) / 2) * 6;
      pole(x, 11.8, z, 8.15, 13, 0xd4a573, 7.76, 18);
      for (let j = 0; j < 6; j++) {
        let a = (i * PI) / 2 - 1.09 + j * 0.44,
          X = x + 7.86 * Math.cos(a),
          Z = z + 7.86 * Math.sin(a);
        box(X, 18, Z, 0.56, 2.4, 0.5, 0x3e302a);
        pole(X, 24.55, Z, 0.76, 1.13, stone, 0.63, 7);
      }
    }
    box(11, 12, -3, 5, 10, 7, stone);
    box(13.55, 12, -3, 0.33, 5, 2.61, dark);
    for (let i = 0; i < 36; i++) box(29 - i * 0.44, i * 0.34, -3, 0.59, 0.39, 3, 0xdbbc91);
  });
}
