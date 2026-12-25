// Local canvas atlases. The road markings, timber fronts and signs stay sharp
// when the game is opened offline. No photograph is used as the driving view.
import * as T from 'three';
import { canvasTex } from './world.js';
import { venue } from './race.js';
export const basic = (map, opts = {}) =>
  new T.MeshBasicMaterial({
    side: T.DoubleSide,
    toneMapped: false,
    vertexColors: true,
    map: map || null,
    ...opts,
  });
const gradient = (c, h, ...colors) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  colors.forEach((f, i) => g.addColorStop(i / (colors.length - 1), f));
  return g;
};
function print(c, t, x, y, size, col, w, font = 'Han') {
  c.fillStyle = col;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'bold ' + size + 'px ' + font + ', sans-serif';
  c.fillText(t, x, y, w);
}
function halo(c, x, y, s) {
  let g = c.createRadialGradient(x, y, 0, x, y, s);
  ['#fffff1', '#ffcb75aa', '#ff855235', '#ff6b1100'].forEach((f, j) =>
    g.addColorStop([0, 0.19, 0.48, 1][j], f),
  );
  c.fillStyle = g;
  c.fillRect(x - s, y - s, 2 * s, 2 * s);
}
export function paints(os, rand) {
  const txt = (w, h, f, cut = false) => basic(canvasTex(w, h, f), cut ? { alphaTest: 0.37 } : {});
  const windows = txt(512, 512, (c, w, h) => {
    c.fillStyle = '#d8cacc';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < 512; y += 64)
      for (let x = 0; x < 512; x += 64) {
        c.fillStyle = '#757682';
        c.fillRect(x, y + 2, 64, 44);
        c.fillStyle = '#281e35';
        c.fillRect(x + 2, y + 4, 61, 38);
        const light = rand() > 0.69;
        const g = gradient(
          c,
          38,
          ...(light ? ['#fffbe3', '#ffe2ae', '#aa8272'] : ['#c7c2d7', '#9090a6', '#4a4e68']),
        );
        c.save();
        c.translate(x + 4, y + 6);
        c.fillStyle = g;
        c.fillRect(0, 0, 56, 33);
        c.fillStyle = light ? '#a36f4a' : '#4a5164';
        c.fillRect(27, 0, 2, 34);
        if (rand() < 0.3) {
          c.fillStyle = '#ede5d35b';
          c.fillRect(1, 0, 26, rand() * 32);
        }
        c.fillStyle = '#615763';
        c.fillRect(-4, 36, 64, 6);
        c.fillStyle = '#ffffff';
        c.fillRect(-4, 49, 64, 2);
        if (rand() < 0.12) {
          c.fillStyle = '#373742';
          c.fillRect(7, 36, 21, 14);
          c.fillStyle = '#c5bfb4';
          c.fillRect(6, 35, 21, 11);
          c.fillStyle = '#585963';
          c.fillRect(9, 37, 10, 7);
        }
        c.restore();
      }
  });
  const names = ['御茶屋', '京料理', '清水焼', '八ツ橋', '祇園', '京菓子', '錦市場', '西陣織'];
  const wood = txt(1024, 1024, (c, w, h) => {
    for (let i = 0; i < 8; i++) {
      c.save();
      c.translate((i % 4) * 256, i > 3 ? 512 : 0);
      const f = (x, y, w, h, m) => {
        c.fillStyle = m;
        c.fillRect(x, y, w, h);
      };
      f(0, 0, 256, 512, '#4f352e');
      f(7, 8, 241, 164, ['#d1af88', '#cca282', '#9b7a68', '#e1c89f'][i % 4]);
      f(17, 46, 220, 112, '#251a20');
      f(22, 55, 209, 90, gradient(c, 150, '#96705b', '#ffcf86'));
      for (let x = 22; x < 236; x += 8) {
        f(x, 44, 4, 113, '#432623');
        f(x, 48, 1, 110, '#855b48');
      }
      f(0, 166, 256, 32, '#2e1c1e');
      f(0, 200, 256, 8, '#af7051');
      f(4, 228, 249, 255, '#251a1b');
      f(17, 255, 220, 219, gradient(c, 473, '#6f4a2f', '#ffcc87', '#945c35'));
      for (let x = 17; x < 240; x += 11) {
        f(x, 242, 4, 240, '#4c281d');
        f(x, 243, 1, 238, '#925c40');
      }
      for (let y = 270; y < 480; y += 49) f(17, y, 220, 4, '#41231e');
      f(7, 224, 10, 258, '#84533c');
      f(162, 224, 8, 258, '#46271a');
      f(234, 219, 9, 265, '#8c5839');
      f(0, 480, 256, 32, '#655256');
      f(0, 479, 256, 4, '#c9ad93');
      for (let j = 0; j < 4; j++)
        f(27 + j * 33, 245, 31, 78, ['#b1342d', '#284261', '#933d36', '#efe1bd'][i % 4]);
      print(c, '京　都', 92, 287, 24, i % 4 === 3 ? '#272038' : '#ffdfb4', 115);
      f(180, 240, 45, 153, '#291a1a');
      f(182, 242, 41, 148, '#bc8c55');
      [...names[i]].forEach((a, j) => print(c, a, 202, 267 + 43 * j, 27, '#291a1c', 35));
      halo(c, 33, 233, 58);
      c.restore();
    }
  });
  const boards = [
    '道頓堀',
    'かに道楽',
    'たこ焼',
    '串かつ',
    'なんば',
    '新世界',
    '大阪名物',
    '心斎橋',
    '阪堺電車',
    '戎橋',
    '餃子',
    'らーめん',
    'くいだおれ',
    '浪花',
    '大衆酒場',
    '通天閣',
  ];
  const neon = txt(1024, 1024, (c, w, h) => {
    for (let i = 0; i < 16; i++) {
      c.save();
      c.translate((i % 8) * 128, i < 8 ? 0 : 512);
      c.fillStyle = ['#8d1038', '#142554', '#d13323', '#902241', '#004452', '#4d1865'][i % 6];
      c.fillRect(0, 0, 128, 512);
      const col = ['#ffc865', '#68eaff', '#ff96b9', '#fff6bd'][i % 4];
      c.strokeStyle = col;
      c.lineWidth = 4;
      c.shadowBlur = 14;
      c.shadowColor = col;
      c.strokeRect(8, 8, 112, 496);
      for (let j = 0; j < 2; j++)
        [...boards[i]].forEach((a, k) =>
          print(
            c,
            a,
            64,
            48 + (418 / boards[i].length) * (k + 0.5),
            Math.min(84, 382 / boards[i].length),
            j ? '#fffbdf' : col,
            93,
          ),
        );
      c.restore();
    }
  });
  // Three different types of branching silhouettes in one alpha atlas.
  const trees = txt(
    1536,
    512,
    (c, w, h) => {
      for (let n = 0; n < 3; n++) {
        c.save();
        c.translate(n * 512 + 256, 512);
        c.lineCap = 'round';
        const bamboo = n === 1,
          willow = n === 2;
        for (let j = 0; j < (bamboo ? 15 : 1); j++) {
          let x = bamboo ? rand() * 338 - 169 : 0,
            dx = bamboo ? (rand() - 0.5) * 93 : 0;
          c.strokeStyle = bamboo ? '#738043' : '#412f30';
          c.lineWidth = bamboo ? 6 : 24;
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x + dx, bamboo ? -472 : -305);
          c.stroke();
          const leaf = (a, b, r, color) => {
            c.fillStyle = color;
            c.beginPath();
            c.ellipse(a, b, r, bamboo ? r * 0.19 : r * 0.61, rand() * 3, 0, 6.29);
            c.fill();
          };
          for (let k = 0; k < (bamboo ? 17 : 62); k++) {
            let a = (rand() - 0.5) * 2,
              y = bamboo ? -142 - k * 19 : -270 + rand() * 90,
              b = x + dx * (-y / 490),
              r = bamboo ? 34 : 165,
              xx = b + a * r,
              yy = bamboo ? y - 34 : -235 - 167 * rand() * Math.sqrt(1 - a * a);
            if (bamboo) {
              c.fillStyle = '#a0a866';
              c.fillRect(b - 4, y, 8, 1.7);
            }
            c.strokeStyle = bamboo ? '#616c38' : '#4e3c32';
            c.lineWidth = bamboo ? 1.4 : 6;
            c.beginPath();
            c.moveTo(b, y);
            c.quadraticCurveTo(xx, y - 15, xx, yy - 31);
            c.stroke();
            const palette = bamboo
              ? ['#33452b', '#4b6731', '#84924c', '#98a856', '#f7d775']
              : ['#253227', '#445031', '#546439', '#727940', '#c3a145'];
            if (willow)
              for (let i = 0; i < 3; i++) {
                let tx = xx + rand() * 59 - 30,
                  base = yy,
                  dy = rand() * 180 + 54;
                c.strokeStyle = '#7a713b';
                c.lineWidth = 1.6;
                c.beginPath();
                c.moveTo(tx, yy);
                c.lineTo(tx - 8, yy + dy);
                c.stroke();
                for (let m = 0; m < dy; m += 6)
                  leaf(
                    tx + rand() * 12 - 7 - m * 0.04,
                    base + m,
                    5,
                    palette[Math.floor(rand() * 4)],
                  );
              }
            for (let i = 0; i < (bamboo ? 28 : 160); i++) {
              let f = rand() * 6.28,
                R = Math.sqrt(rand()),
                u = R * Math.cos(f),
                v = R * Math.sin(f);
              leaf(
                xx + (bamboo ? 29 : 65) * u,
                yy - 29 + (bamboo ? 18 : 54) * v,
                bamboo ? 13 : 3 + rand() * 11,
                palette[Math.floor(Math.max(0, Math.min(4, rand() * 3.4 - u - v)))],
              );
            }
          }
        }
        c.restore();
      }
    },
    true,
  );
  const stone = txt(512, 512, (c, w, h) => {
    c.fillStyle = '#483e44';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32)
      for (let x = -60; x < w; x += 60) {
        c.fillStyle = ['#8e7a73', '#99857b', '#aea294', '#766568', '#63545b'][
          Math.floor(rand() * 5)
        ];
        c.fillRect(x + (y % 64), y + 1, 58, 30);
        c.fillStyle = '#eedcb779';
        c.fillRect(x + (y % 64), y + 1, 58, 2);
      }
  });
  const lantern = txt(
    128,
    192,
    (c, w, h) => {
      halo(c, 64, 96, 62);
      let g = c.createRadialGradient(60, 100, 6, 64, 96, 74);
      g.addColorStop(0, '#fff6c0');
      g.addColorStop(0.64, '#ff7431');
      g.addColorStop(1, '#781117');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(64, 96, 49, 76, 0, 0, 6.29);
      c.fill();
      c.fillStyle = '#2b1e23';
      for (let j of [12, 165]) c.fillRect(39, j, 50, 14);
      c.fillStyle = '#8c312057';
      for (let j = 42; j <= 150; j += 9) c.fillRect(21, j, 86, 1.8);
      print(c, '京', 64, 98, 44, '#802515', 60);
    },
    true,
  );
  const glow = txt(128, 128, (c) => halo(c, 64, 64, 64));
  glow.transparent = true;
  glow.depthWrite = false;
  glow.blending = T.AdditiveBlending;
  const markings = txt(
    1024,
    512,
    (c, w, h) => {
      for (let i = 0; i < 8; i++) {
        c.save();
        c.translate(i * 128 + 64, 0);
        if (!i) {
          c.fillStyle = 'white';
          c.beginPath();
          c.moveTo(0, 13);
          c.lineTo(50, 196);
          c.lineTo(13, 148);
          c.lineTo(13, 493);
          c.lineTo(-13, 493);
          c.lineTo(-13, 148);
          c.lineTo(-50, 196);
          c.fill();
        } else {
          let t = ['', '減速', '合流', '環状', '本線', '出口', '左折', '注意'][i];
          c.scale(1, 2.1);
          [...t].forEach((a, j) => print(c, a, 0, 61 + j * 118, 104, 'white', 110));
        }
        c.restore();
      }
    },
    true,
  );
  const signList = os
    ? [
        [410, '大阪空港', 'Osaka Airport', 11],
        [1700, '池田線　大阪市内', 'Osaka', 11],
        [6400, '梅田　環状線', 'Umeda  Loop', 11],
        [11300, '塚本　梅田', 'Tsukamoto  Umeda', 11],
        [14350, '環状線', 'Loop', 1],
        [15950, '本町出口', 'Hommachi', 1],
        [17530, '大阪城　大手前', 'Osaka Castle', 0],
        [19770, '森ノ宮', 'Morinomiya', 0],
        [24480, '御堂筋　心斎橋', 'Midosuji  Shinsaibashi', 0],
        [25237, '道頓堀　難波', 'Dotonbori  Namba', 0],
        [26800, '新世界', 'Shinsekai', 0],
        [28670, '住吉　堺', 'Sumiyoshi  Sakai', 26],
        [32800, '住吉大社', 'Sumiyoshi Taisha', 0],
        [35900, '南港', 'Nanko', 0],
        [39280, '湾岸線　天保山', 'Bayshore  Tempozan', 4],
        [42010, '天保山', 'Tempozan', 4],
        [43710, '天保山大橋　神戸', 'Tempozan Bridge  Kobe', 5],
        [46980, '中島出口', 'Nakajima', 5],
        [50900, '大阪市内', 'Osaka', 0],
        [52100, '此花', 'Konohana', 43],
        [55660, 'ユニバーサルシティ', 'Universal City', 0],
        [59360, '舞洲', 'Maishima', 0],
        [62790, '淀川左岸線', 'Yodogawa Sagan Line', 2],
        [63650, '正蓮寺川', 'Shorenjigawa', 2],
        [68340, '神戸線', 'Kobe Line', 3],
        [70210, '梅田', 'Umeda', 0],
        [74700, '大阪空港　池田', 'Osaka Airport  Ikeda', 11],
        [79700, '大阪空港', 'Osaka Airport', 11],
        [85400, '大阪空港出口', 'Osaka Airport', 11],
      ]
    : [
        [244, '東大路通　東福寺', 'Higashioji  Tofukuji', 0],
        [2100, '九条通', 'Kujo-dori', 0],
        [4930, '伏見稲荷大社', 'Fushimi Inari', 0],
        [7030, '京都駅', 'Kyoto Station', 0],
        [8680, '五条大橋', 'Gojo Bridge', 0],
        [9830, '四条河原町', 'Shijo Kawaramachi', 0],
        [11030, '堀川通', 'Horikawa-dori', 0],
        [12080, '二条城', 'Nijo Castle', 0],
        [15200, '三条通　嵐山', 'Sanjo  Arashiyama', 0],
        [19890, '松尾橋', 'Matsuo Bridge', 0],
        [22870, '渡月橋　嵐山', 'Togetsukyo  Arashiyama', 0],
        [23980, '丸太町通', 'Marutamachi-dori', 0],
        [28630, '京都御苑', 'Kyoto Gyoen', 0],
        [31720, '烏丸通　今出川', 'Karasuma  Imadegawa', 0],
        [34500, '白川通', 'Shirakawa-dori', 0],
        [36730, '哲学の道', 'Philosopher’s Path', 0],
        [39170, '祇園', 'Gion', 0],
        [40480, '清水寺', 'Kiyomizu-dera', 0],
      ];
  const signs = txt(2048, 2048, (c, w, h) => {
    signList.forEach(([s, t, e, num], i) => {
      c.save();
      c.translate((i % 4) * 512, Math.floor(i / 4) * 256);
      c.fillStyle = num && num < 20 ? '#00684c' : '#154886';
      c.fillRect(0, 0, 512, 256);
      c.strokeStyle = '#f5fbef';
      c.lineWidth = 5;
      c.strokeRect(7, 7, 498, 242);
      c.fillStyle = 'white';
      c.beginPath();
      c.moveTo(65, 42);
      c.lineTo(105, 103);
      c.lineTo(75, 92);
      c.lineTo(75, num ? 131 : 192);
      c.lineTo(55, num ? 131 : 192);
      c.lineTo(55, 92);
      c.lineTo(25, 103);
      c.fill();
      if (num) {
        c.strokeRect(32, 145, 64, 62);
        print(c, String(num), 64, 176, 42, 'white', 60, 'Barlow');
      }
      print(c, t, 300, 95, 62, 'white', 365);
      print(c, e, 300, 173, 33, '#f1ffea', 370, 'Barlow');
      c.restore();
    });
  });
  return {
    solid: basic(),
    windows,
    stone,
    wood,
    neon,
    trees,
    glow,
    markings,
    lantern,
    signList,
    signs,
    print,
  };
}
