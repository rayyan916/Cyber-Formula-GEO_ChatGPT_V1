import * as T from 'three';
import { Batch, canvasTex } from './world.js';
import { venue, point, L, wrap, mix, clamp } from './race.js';
import { frame as F, box, airliner } from './hk-landmarks.js';
import { strip } from './japan.js';
import { basic } from './kansai-paint.js';
const place = (lon, lat, y, fx = 0, fz = -1) => {
  const { origin: o, scale: k } = venue.data;
  return { x: (lon - o[0]) * k[0], z: (lat - o[1]) * k[1], y, fx, fz };
};
const slide = (p, u = 0, h = 0, v = 0, rot = 0) => {
  const [x, y, z] = F(p, u, h, v),
    a = Math.atan2(p.fz, p.fx) + rot;
  return { x, y, z, fx: Math.cos(a), fz: Math.sin(a) };
};
function plate(scene, p, w, h, tex, col = 0xffffff) {
  let b = new Batch();
  b.quad(F(p, -w / 2), F(p, w / 2), F(p, w / 2, h), F(p, -w / 2, h), col);
  b.draw(scene, basic(tex, { alphaTest: 0.25 }));
}
const ash = 0x34313a,
  gold = 0xe2aa52,
  ivory = 0xffd6a8,
  rust = 0xb03a23;
function canopy(b, p, y, r, d, h, c = 0x3f4245) {
  // A curved hip roof with flared eaves and highlighted ridge tiles.
  for (let k = 0; k < 4; k++) {
    const q = slide(p, 0, y, 0, k * Math.PI * 0.5);
    const w = k % 2 ? d : r,
      z = k % 2 ? r : d;
    function tile(t, u) {
      const i = mix(w, k % 2 ? 0.06 : r * 0.45, u);
      return F(
        q,
        t * i,
        h * (u * u * 0.68 + u * 0.32 + 0.2 * (1 - u) * Math.pow(t, 6)),
        -z * (1 - u) + u * (k % 2 ? -r * 0.45 : 0),
      );
    }
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 4; j++) {
        let a = i / 8 - 1,
          v = j / 4,
          t = a + 0.125;
        b.quad(
          tile(a, v),
          tile(t, v),
          tile(t, v + 0.25),
          tile(a, v + 0.25),
          k === 3 ? 0x716059 : c,
        );
        if (j === 0) {
          strip(b, tile(a, 0), tile(t, 0), 0.21, ivory);
          strip(
            b,
            tile(a, 0).map((v, i) => (i === 1 ? v - 0.21 : v)),
            tile(t, 0).map((v, i) => (i === 1 ? v - 0.21 : v)),
            0.29,
            0x261d27,
          );
        }
        strip(
          b,
          tile(a, v),
          tile(a, v + 0.25),
          i === 0 ? 0.24 : 0.056,
          i === 0 ? 0xb59e7d : 0x554c4d,
        );
      }
  }
  box(b, p, 0, y + h - 0.15, 0, 0.94 * r, 0.4, 0.51, ash);
}
function hall(b, p, y, w, d, h, c = 0xf4d3a5, timber = 0x5a271b, roof) {
  box(b, p, 0, y, 0, w, h, d, c, 0xb58769);
  for (let k = 0; k < 4; k++) {
    let q = slide(p, 0, 0, 0, (k * Math.PI) / 2),
      a = k % 2 ? d : w,
      z = -(k % 2 ? w : d) * 0.5;
    const count = Math.ceil(a / 3);
    for (let i = 0; i <= count; i++) {
      const x = a * (i / count - 0.5);
      box(b, q, x, y, z, 0.28, h + 0.3, 0.31, timber);
      if (i < count)
        box(
          b,
          q,
          x + (a / count) * 0.5,
          y + h * 0.3,
          z,
          (a / count) * 0.41,
          h * 0.51,
          0.09,
          0x312329,
        );
    }
    for (let j of [0.15, 0.88]) box(b, q, 0, y + h * j, z, a, 0.26, 0.26, timber);
  }
  canopy(b, p, y + h, w * 0.65, d * 0.69, h * 0.82, roof);
}
function shrine(scene, p, mt, rand, tree, os) {
  const r = new Batch(),
    leaves = new Batch();
  const gates = os ? 3 : 19;
  for (let i = 0; i < gates; i++) {
    const q = slide(p, 0, 0, i < 2 ? i * 14 : 24 + (i - 2) * 3.5),
      h = i < 2 ? 10 : 5;
    for (let j of [-1, 1]) {
      strip(r, F(q, j * 0.52 * h, 0), F(q, j * 0.45 * h, h), 0.09 * h, 0xcf381a);
      box(r, q, j * 0.514 * h, -0.1, 0, 0.122 * h, h * 0.16, 0.124 * h, ash);
      strip(r, F(q, j * 0.42 * h, h), F(q, j * 0.78 * h, h * 1.055), 0.074 * h, 0x39272b);
    }
    box(r, q, 0, h * 0.734, 0, h * 1.29, h * 0.076, h * 0.073, 0xe4421b, rust);
    box(r, q, 0, h * 0.912, 0, h * 1.43, h * 0.087, h * 0.093, 0xf04b28, rust);
    box(r, q, 0, h * 0.99, 0, h * 0.99, 0.066 * h, 0.113 * h, ash);
    box(r, q, 0, h * 0.742, -0.047 * h, 0.145 * h, 0.223 * h, 0.06, 0x2b2828);
    if (i === 0) {
      plate(
        scene,
        slide(q, 0, 0.741 * h, -0.055 * h),
        0.136 * h,
        0.218 * h,
        canvasTex(128, 256, (c, w, h) => {
          c.fillStyle = '#2a1d20';
          c.fillRect(0, 0, w, h);
          c.strokeStyle = '#f7c873';
          c.lineWidth = 6;
          c.strokeRect(4, 4, 120, 248);
          [...(os ? '住吉大社' : '稲荷大社')].forEach((a, j) =>
            mt.print(c, a, 64, j * 56 + 42, 48, '#ffd981', 110),
          );
        }),
      );
    }
  }
  box(r, p, 0, -1.4, 35, 46, 1.4, 110, 0x746457);
  const way = new Batch();
  way.quad(
    F(p, -5.8, 0.03, -19),
    F(p, 5.8, 0.03, -19),
    F(p, 5.8, 0.03, 90),
    F(p, -5.8, 0.03, 90),
    0xe7d0be,
    2,
    19,
  );
  way.draw(scene, mt.stone);
  for (let j of [-1, 1])
    for (let i = -1; i < 8; i++) {
      box(r, p, j * 6.4, 0, i * 6, 1.07, 0.25, 1.07, 0x5d4d42);
      box(r, p, j * 6.4, 0.25, i * 6, 0.37, 1.33, 0.37, 0xb7371b);
      box(r, p, j * 6.4, 1.58, i * 6, 0.75, 0.79, 0.75, 0xffc066, 0xff9744);
      box(r, p, j * 6.4, 2.36, i * 6, 1.06, 0.2, 1.06, ash);
      box(r, p, j * 6.4, 2.56, i * 6, 0.66, 0.16, 0.66, ash);
      tree(leaves, p, j * (11 + Math.sin(i)), i * 6, 14, 0);
    }
  hall(r, (p = slide(p, 0, 0, os ? 40 : 93)), 0, 19, 13, 6, ivory, 0xce3819);
  for (let i = 0; i < 168; i++)
    tree(leaves, p, (i % 2 ? 1 : -1) * (9 + rand() * 48), rand() * 70 - 39, 11 + rand() * 10, 0);
  r.draw(scene, mt.solid);
  leaves.draw(scene, mt.trees);
}
function frameBoard(scene, p, w, h, mt, txt1, txt2, color) {
  plate(
    scene,
    p,
    w,
    h,
    canvasTex(1024, 256, (c, w, h) => {
      c.fillStyle = color;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#efd39f';
      c.lineWidth = 6;
      c.strokeRect(6, 6, w - 12, h - 12);
      mt.print(c, txt1, 512, 95, 105, '#fffced', 962);
      mt.print(c, txt2, 512, 198, 50, '#ffcf90', 945, 'Barlow');
    }),
  );
}
export function landmarks(scene, mt, os, rand, light, tree) {
  const views = [],
    moving = [];
  const view = (s, label, p, u, h, v, H, r = 850) =>
    views.push({ s, label, eye: F(p, u, h, v), target: F(p, 0, H, 0), r });
  const patch = (p, width, length) => {
    const geometry = new T.PlaneGeometry(width, length).rotateX(-Math.PI / 2);
    const a = new T.Mesh(geometry, light.sea.material);
    a.rotation.y = Math.atan2(-p.fx, -p.fz);
    a.position.set(p.x, p.y, p.z);
    scene.add(a);
  };
  // Finish gantry above the car. Camera vantage points have no effect on physics.
  const b = new Batch(),
    p = point(0);
  for (let j of [-1, 1]) box(b, p, j * (p.w + 0.26), 0, 0, 0.54, 7.6, 0.67, ash);
  box(b, p, 0, 5.42, 0, 2 * p.w + 1.4, 2.36, 1, ash);
  b.draw(scene, mt.solid);
  frameBoard(
    scene,
    slide(p, 0, 5.45, -0.53),
    2 * p.w + 1,
    2.27,
    mt,
    os ? '大阪城市高速賽' : '京都傳統高速賽',
    os ? 'OSAKA  /  ITAMI    •    FORMULA GEO' : 'KYOTO  /  KIYOMIZU    •    FORMULA GEO',
    '#16223a',
  );
  if (os) {
    const a = new Batch(),
      glass = new Batch();
    // Itami arrivals concourse on the airfield side of the terminal road.
    const port = slide(p, -55, -1.1, 15, -Math.PI * 0.5);
    box(a, port, 0, -2, 0, 470, 18, 47, 0x615a61, 0x403444);
    for (let i = -229; i < 230; i += 8) {
      box(a, port, i, 0, -32, 0.59, 13, 0.73, 0xc79f84);
      glass.quad(
        F(port, i, 2, -23.7),
        F(port, i + 8, 2, -23.7),
        F(port, i + 8, 15.5, -23.7),
        F(port, i, 15.5, -23.7),
        0x9c9caa,
        0.53,
        0.47,
      );
      strip(a, F(port, i, 13, -24), F(port, i, 17.2, -35), 0.19, 0x713e32);
    }
    for (let y of [6.1, 13.8, 16.4])
      box(a, port, 0, y, -22, 471, 0.66, 24, 0xffdead, 0x4f4959, 0x8b7072);
    box(a, port, 0, 1, -28, 460, 4, 12, 0x4b464f);
    frameBoard(
      scene,
      slide(port, 0, 16.84, -25),
      46,
      7.2,
      mt,
      '大阪国際空港',
      'OSAKA INTERNATIONAL AIRPORT   /   ITAMI',
      '#172e55',
    );
    box(a, port, 48, 0, 84, 7, 44, 7, 0x94827f);
    box(a, port, 48, 41, 84, 15, 5, 15, 0x394357);
    box(a, port, 48, 46, 84, 16, 1, 16, ivory);
    const runway = place(135.44419, 34.78247, 13.7, -0.706, -0.708);
    box(a, runway, 0, -2, 850, 362, 2, 2100, 0x67664b);
    box(a, runway, 0, 0, 850, 52, 0.16, 1870, 0x554a53);
    box(a, runway, 148, 0, 850, 27, 0.19, 1970, 0x71616a);
    for (let v = 0; v < 1810; v += 24)
      for (let dir of [-1, 1]) box(a, runway, dir * 25, 0.17, v, 0.87, 0.34, 0.87, 0xffef96);
    for (let k = -2; k < 3; k++) {
      box(a, port, k * 82, 0, 44, 10, 6, 45, 0x9a8e88);
      box(a, port, k * 82, 0, 74, 35, 8, 15, 0xa0948f, 0x8a7e7e, 0xffcf80);
    }

    for (let v = 0; v < 1800; v += 36) box(a, runway, 0, 0.17, v, 1.23, 0.1, 17, 0xeadbb5);
    a.draw(scene, mt.solid);
    glass.draw(scene, mt.windows);
    const aircraft = airliner(scene, { post: mt.solid });
    aircraft.rotation.y = Math.atan2(runway.fx, runway.fz);
    aircraft.scale.setScalar(1);
    aircraft.rotation.order = 'YXZ';
    view(0, '大阪國際空港', port, 64, 82, -189, 17, 1210);
    const planeView = {
      s: 0,
      label: '伊丹・客機',
      eye: F(runway, 77, 64, 658),
      target: F(runway, 0, 32, 711),
      r: 1210,
    };
    views.push(planeView);
    moving.push((t, s) => {
      let n = (((t + 3) % 38) - 3) * 76 + 711;
      aircraft.visible = s < 2200 || s > L - 2150;
      aircraft.position.set(
        ...F(runway, 0, 5.7 + Math.max(0, 1060 - n) * 0.075 + Math.max(0, n - 1330) * 0.12, n),
      );
      aircraft.rotation.x = n > 1330 ? -0.085 : 0.045;
      planeView.eye = F(runway, 91, aircraft.position.y + 28, n - 64);
      planeView.target = aircraft.position.toArray();
    });

    const castle = place(135.52582, 34.68731, 30.3, -0.45, 0.893);
    let stone = new Batch(),
      keep = new Batch(),
      fol = new Batch();
    patch(slide(castle, 0, -18, 0), 480, 454);
    for (let z of [-134, 0, 134])
      for (let k of [-1, 1]) {
        box(keep, castle, k * 103, -22, z, 177, 20, 116, 0x54533b);
      }
    for (let k = 0; k < 4; k++) {
      const q = slide(castle, 0, 0, 0, k * Math.PI * 0.5);
      stone.quad(
        F(q, -202, -21, -202),
        F(q, 202, -21, -202),
        F(q, 186, 0, -186),
        F(q, -186, 0, -186),
        0xc4aca2,
        54,
        4,
      );
      stone.quad(
        F(q, -38, -3, -38),
        F(q, 38, -3, -38),
        F(q, 26, 12, -26),
        F(q, -26, 12, -26),
        0xe6d0bb,
        8,
        2,
      );
      for (let i = 0; i < 155; i++) {
        const x = rand() * 324 - 162,
          z = -61 - rand() * 120;
        if (Math.abs(x) > 7) tree(fol, q, x, z, 8 + rand() * 15, 0, -0.15);
      }
      box(keep, q, 0, 0, -107, 11, 0.095, 155, 0xbca182);
      for (let j of [-1, 1]) {
        box(keep, q, j * 67, 0.03, -48, 123, 0.063, 7.6, 0xbca182);
        for (let z of [-112, -83, -50]) tree(fol, q, j * 53, z, 14, 0);
      }
    }
    box(keep, castle, 0, -5, 0, 372, 5, 372, 0x777454);
    box(keep, castle, 0, 0, 0, 52, 12, 52, 0x736357);
    for (let i = 0; i < 5; i++) {
      const w = 38 - i * 4.96,
        y = 12 + i * 7.65;
      hall(
        keep,
        castle,
        y,
        w,
        w * 0.84,
        6.7,
        i === 4 ? 0x473537 : 0xffedd5,
        i >= 4 ? gold : 0x87765e,
        0x38625b,
      );
      for (let j of [-1, 1]) {
        strip(keep, F(castle, w * 0.61 * j, y + 8), F(castle, w * 0.62 * j, y + 9.4), 0.92, gold);
        if (i < 4) {
          keep.quad(
            F(castle, -w * 0.21, y + 5, j * w * 0.45),
            F(castle, w * 0.21, y + 5, j * w * 0.45),
            F(castle, 0, y + 12, j * w * 0.45),
            F(castle, 0, y + 12, j * w * 0.45),
            ivory,
          );
          for (let l of [-1, 1])
            strip(
              keep,
              F(castle, l * w * 0.27, y + 5, j * w * 0.46),
              F(castle, 0, y + 12.6, j * w * 0.46),
              1.08,
              0x174939,
            );
        }
      }
    }
    keep.draw(scene, mt.solid);
    stone.draw(scene, mt.stone);
    fol.draw(scene, mt.trees);
    view(18631, '大阪城天守閣', castle, 64, 45, -99, 28, 1750);
    // Broad arcade and the two banks of the canal seen from Dotonbori Bridge.
    let canal = point(25441),
      walls = new Batch(),
      posters = new Batch(),
      glow = new Batch();
    patch(slide(canal, 0, -3.3, 0), 590, 42);
    for (let j of [-1, 1])
      for (let i = -10; i < 11; i++) {
        if (!i) continue;
        const x = i * 12 + Math.sign(i) * 6,
          H = 12 + rand() * 26;
        box(walls, canal, x, -4, j * 29, 12, H + 4, 15, 0x483648, 0x453039, 0x5b4a50);
        box(walls, canal, x, -3.9, j * 20, 12, 2, 3.3, 0x7d5c54);
        if (j === 1 && i === -8) continue;
        for (let l = 0; l < 3; l++) {
          const r = x + (l - 1) * 3.76,
            k = Math.floor(rand() * 16);
          posters.quad(
            F(canal, r - 1.76, 2, j * 21),
            F(canal, r + 1.76, 2, j * 21),
            F(canal, r + 1.76, H - 1, j * 21),
            F(canal, r - 1.76, H - 1, j * 21),
            0xffffff,
            0.121,
            0.494,
            (k % 8) / 8 + 0.002,
            k < 8 ? 0.502 : 0.002,
          );
          glow.quad(
            F(canal, r - 7, -1, j * 20),
            F(canal, r + 7, -1, j * 20),
            F(canal, r + 7, 19, j * 20),
            F(canal, r - 7, 19, j * 20),
            0x98274e,
          );
        }
      }
    const girl = slide(canal, -102, 2, 20.7);
    plate(
      scene,
      girl,
      12,
      20,
      canvasTex(384, 640, (c, w, h) => {
        c.fillStyle = '#133fac';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#6de5ff';
        c.lineWidth = 7;
        for (let j = 0; j < 4; j++) c.strokeRect(4 + j * 6, 5 + j * 7, 376 - j * 12, 630 - j * 14);
        c.beginPath();
        c.arc(192, 296, 148, 0, Math.PI * 2);
        c.fillStyle = '#fa2633';
        c.fill();
        for (let i = 0; i < 9; i++) {
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(192, 385);
          c.lineTo(35 + i * 40, 604);
          c.stroke();
        }
        c.strokeStyle = '#fff8db';
        c.lineCap = 'round';
        c.lineWidth = 33;
        for (let line of [
          [
            [57, 66],
            [106, 192],
            [192, 260],
            [278, 192],
            [327, 66],
          ],
          [
            [164, 346],
            [124, 405],
            [234, 412],
          ],
          [
            [212, 345],
            [245, 463],
            [196, 559],
            [211, 573],
          ],
        ]) {
          c.beginPath();
          for (let a of line) c.lineTo(...a);
          c.stroke();
        }
        c.fillStyle = 'white';
        c.fillRect(142, 223, 100, 129);
        c.beginPath();
        c.ellipse(192, 163, 28, 43, 0, 0, 6.29);
        c.fill();
        mt.print(c, 'グリコ', 192, 273, 34, '#f02a35', 96);
      }),
    );
    walls.draw(scene, mt.solid);
    posters.draw(scene, mt.neon);
    glow.draw(scene, mt.glow);
    view(25441, '道頓堀川', slide(girl, 0, 0, 0), 35, 7, -29, 8, 710);
    let tower = place(135.50629, 34.65256, 4),
      a2 = new Batch();
    for (let k = 0; k < 4; k++) {
      let p = slide(tower, 0, 0, 0, (k * Math.PI) / 2),
        w = (y) => (y < 30 ? 14 - y * 0.27 : 6);
      for (let n = 0; n < 12; n++) {
        let y = n * 6,
          z = y + 6,
          A = F(p, -w(y), y, -w(y)),
          B = F(p, w(y), y, -w(y)),
          C = F(p, w(z), z, -w(z)),
          D = F(p, -w(z), z, -w(z));
        strip(a2, A, B, 0.6, 0x717180);
        strip(a2, A, D, 1.4, 0xf6c896);
        strip(a2, A, C, 0.46, 0xb5acaa);
        strip(a2, B, D, 0.46, 0xbdb4a9);
      }
      for (let j of [69, 76, 79, 85, 88]) box(a2, p, 0, j, 0, 17.6, 0.59, 17.6, 0xffc869);
    }
    box(a2, tower, 0, 69, 0, 16.46, 19, 16.46, 0x513c4d);
    box(a2, tower, 0, 89, 0, 4, 13, 4, 0xf1bc92);
    box(a2, tower, 0, 102, 0, 0.71, 6, 0.71, 0xff4a43);
    const kanji = canvasTex(110, 512, (c, w, h) => {
      c.fillStyle = '#211b38';
      c.fillRect(0, 0, w, h);
      [...'通天閣'].forEach((n, j) => mt.print(c, n, 55, 83 + j * 168, 87, '#ffdd86', 100));
    });
    for (let k = 0; k < 4; k++)
      plate(scene, slide(slide(tower, 0, 0, 0, (k * Math.PI) / 2), 0, 29, -6.89), 8, 37, kanji);
    a2.draw(scene, mt.solid);
    view(27475, '新世界・通天閣', tower, -58, 79, -94, 60, 840);
    const gate = place(135.49155, 34.61245, 5.56, 1, 0);
    shrine(scene, gate, mt, rand, tree, true);
    view(33393, '住吉大社', gate, 5, 4, -13, 5);
    // Minato through-truss and the fan of stays at the Tempozan crossing.
    const bridge = new Batch();
    for (let d of [-1, 1]) {
      const at = (s, y) => F(point(s), d * 9.6, y);
      for (let s = 41943; s < 42743; s += 16) {
        let h = (s) =>
          12 + 43 * Math.pow(clamp(1 - Math.abs(Math.abs(s - 42343) - 253) / 202, 0, 1), 1.4);
        const A = at(s, -1),
          B = at(s + 16, -1),
          C = at(s + 16, h(s + 16)),
          D = at(s, h(s));
        for (let [x, y, w] of [
          [A, B, 1.3],
          [A, D, 1.02],
          [A, C, 0.73],
          [B, D, 0.69],
          [D, C, 1.62],
        ])
          strip(bridge, x, y, w, 0xb13e24);
        if (d > 0) {
          strip(bridge, D, F(point(s), -9.6, h(s)), 1.3, 0xc7512c);
          strip(bridge, C, F(point(s), -9.6, h(s)), 0.52, 0x852f24);
        }
      }
      for (let s of [44441, 44791]) {
        const p = point(s);
        box(bridge, p, d * 10, -55, 0, 3.5, 151, 5.3, 0xffdeb5, 0xc48677, ivory);
        box(bridge, p, d * 10, 96, 0, 0.92, 1.18, 0.95, 0xff3e35);
        if (d === 1)
          for (let h of [11, 75]) box(bridge, p, 0, h, 0, 20, 3.44, 5.1, ivory, 0xca9280);
        for (let j of [-1, 1])
          for (let i = 0; i < 20; i++) {
            const u = s + j * (28 + 7.14 * i);
            strip(
              bridge,
              F(p, d * 9.1, 43 + 2.52 * i),
              F(point(u), d * 7.17, 0.53),
              0.195,
              0xffdfab,
            );
          }
      }
    }
    bridge.draw(scene, mt.solid);
    let banks = new Batch(),
      bankTrees = new Batch();
    const river = point(23374);
    river.y = 35.38;
    for (let j of [-1, 1])
      for (let i = -62; i <= 62; i++) {
        const x = i * 6;
        if (Math.abs(x) < 24) continue;
        box(banks, river, x, -3, j * 97, 6.04, 6.5, 21, 0x59473b, 0x876a51, 0x645d43);
        for (let k = 0; k < 3; k++) {
          let z = j * (92 + rand() * 26);
          tree(bankTrees, river, x + rand() * 3, z, 7 + rand() * 11, 0, 3.32);
        }
      }
    banks.draw(scene, mt.solid);
    bankTrees.draw(scene, mt.trees);

    view(42343, '港大橋', point(42343), 98, 46, -184, 14, 812);
    view(44616, '天保山大橋', point(44441), 60, 67, -177, 26, 1250);
    const bay = new Batch();
    for (let s of [60202, 60502]) {
      let q = point(s);
      box(bay, q, -9, -41, 0, 2.9, 94, 3.4, 0xdbc1ae, 0x967678);
      for (let j of [-1, 1])
        for (let i = 0; i < 16; i++) {
          const x = s + j * (13 + i * 8.1);
          strip(bay, F(q, -9, 51), F(point(x), -8.86, 1.19), 0.16, 0xffc593);
        }
    }
    bay.draw(scene, mt.solid);
    view(60350, '此花大橋', point(60202), 39, 26, -120, 12, 1150);
    const park = place(135.43375, 34.66741, 3.1, 0, -1),
      rails = new Batch();
    const globe = new T.Mesh(
      new T.SphereGeometry(4.8, 54, 36),
      new T.MeshStandardMaterial({ metalness: 0.35, roughness: 0.32, color: 0x345592 }),
    );
    globe.position.set(...F(park, 0, 6));
    scene.add(globe);
    const map = new Batch(),
      polar = (lon, lat) => {
        let u = (lon * Math.PI) / 180,
          v = (lat * Math.PI) / 180;
        return [
          4.92 * Math.cos(v) * Math.sin(u),
          4.92 * Math.sin(v),
          4.92 * Math.cos(v) * Math.cos(u),
        ];
      };
    const continents = [
      [
        -8, 51, 24, 57, 56, 62, 95, 70, 165, 65, 126, 34, 101, 8, 87, 20, 73, 9, 54, 31, 31, 42, 4,
        36,
      ],
      [-15, 35, 31, 32, 48, 8, 34, -33, 18, -33, 6, -5, -18, 15],
      [112, -23, 148, -12, 154, -33, 134, -40, 116, -36],
      [-156, 70, -52, 61, -78, 33, -82, 8, -106, 22, -128, 48],
      [-80, 9, -55, 6, -36, -9, -65, -55, -77, -20],
    ];
    for (let i = -178; i < 180; i += 4)
      for (let j = -70; j < 76; j += 4) {
        let yes = continents.some((a) => {
          let b = false;
          for (let t = 0; t < a.length; t += 2) {
            let k = (t + 2) % a.length;
            if (
              a[t + 1] > j !== a[k + 1] > j &&
              i < ((a[k] - a[t]) * (j - a[t + 1])) / (a[k + 1] - a[t + 1]) + a[t]
            )
              b = !b;
          }
          return b;
        });
        if (yes)
          map.quad(polar(i, j), polar(i + 4, j), polar(i + 4, j + 4), polar(i, j + 4), 0xe9be73);
      }
    map.draw(globe, mt.solid);
    moving.push((t) => (globe.rotation.y = t * 0.164));
    box(rails, park, 0, -3, 0, 85, 3.5, 64, 0x82716f);
    box(rails, park, 0, 0.5, 0, 11, 1, 11, 0x423641);
    plate(
      scene,
      slide(park, 0, 5, -5.05),
      14,
      2.34,
      canvasTex(768, 128, (c, w, h) => {
        mt.print(c, 'UNIVERSAL', 384, 64, 95, '#ffecbc', 752, 'Barlow');
      }),
    );
    const loop = (t, d) =>
      F(
        park,
        72 * Math.cos(t) + d,
        22 + 14 * Math.sin(3 * t) + 8 * Math.cos(2 * t),
        54 + 24 * Math.sin(t) + d,
      );
    for (let j = 0; j < 184; j++) {
      let a = (j * Math.PI) / 92,
        t = ((j + 1) * Math.PI) / 92;
      for (let d of [-0.76, 0.76]) strip(rails, loop(a, d), loop(t, d), 0.34, 0x463147);
      strip(rails, loop(a, -0.8), loop(a, 0.8), 0.28, 0x73637b);
      if (j % 5 === 0) {
        let u = loop(a, 0);
        strip(rails, u, [u[0] + 2, 1, u[2]], 0.75, 0x624d5d);
      }
    }
    rails.draw(scene, mt.solid);
    view(57578, '環球影城外圍', park, -9, 6.4, -17, 6.2, 980);
  } else {
    // Higashiyama, the exposed wooden stage and the three-storey pagoda.
    const stage = place(135.785, 34.9948, 116, 0.88, -0.475),
      pagoda = place(135.78382, 34.99508, 108, 0.75, -0.661);
    const temple = new Batch(),
      grove = new Batch();
    for (let i = -5; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        let z = -16 + j * 4.3;
        box(temple, stage, i * 3.53, -25, z, 0.81, 25, 0.89, 0x673823, 0x341b1a);
        for (let h of [-11, -7, -3]) box(temple, stage, i * 3.53, h, -9, 0.56, 0.47, 16, ash);
      }
    for (let h of [-11, -7, -3, 1.23])
      for (let j = 0; j < 4; j++) box(temple, stage, 0, h, -16 + j * 4.3, 38, 0.35, 0.43, 0x522e21);
    box(temple, stage, 0, -0.72, -7, 39, 0.75, 20, 0x885233);
    for (let i = -20; i <= 20; i++)
      box(temple, stage, i * 0.94, 0.03, -16, 0.14, 1.37, 0.17, 0x874636);
    box(temple, stage, 0, 0.54, -16, 38, 0.13, 0.18, 0x673526);
    for (let i = 0; i < 359; i++) {
      let t = rand() * 6.284,
        rad = 21 + rand() * 83;
      let x = rad * Math.cos(t),
        z = rad * Math.sin(t);
      if (z < -5 && Math.abs(x + 0.62 * z) < 8) continue;
      tree(grove, stage, x, z, 12 + rand() * 19, 0, -21);
    }
    hall(temple, slide(stage, 0, 0, 6), 0, 38, 20, 12, 0x663d2a, 0x372422);
    for (let i = 0; i < 3; i++)
      hall(temple, pagoda, i * 8.4, 13 - i * 1.7, 13 - i * 1.7, 6.55, ivory, 0xd13a1e);
    box(temple, pagoda, 0, 26, 0, 0.38, 8, 0.38, gold);
    for (let i = 0; i < 8; i++)
      box(temple, pagoda, 0, 26 + i * 0.78, 0, 1.55 - i * 0.12, 0.22, 1.55 - i * 0.12, ash);
    for (let i = 0; i < 460; i++) {
      const q = i % 2 ? stage : pagoda,
        r = 25 + rand() * 164,
        t = rand() * 6.284;
      tree(
        grove,
        q,
        r * Math.cos(t),
        r * Math.sin(t),
        13 + rand() * 19,
        0,
        -23 + Math.sin(t) * 15 - 5 * rand(),
      );
    }
    temple.draw(scene, mt.solid);
    grove.draw(scene, mt.trees);
    view(0, '清水寺・舞台', stage, 38, 12, -61, 2, 920);
    view(40490, '清水寺・三重塔', pagoda, -29, 15, -40, 14, 590);
    const gate = place(135.7727, 34.96715, 35.3, 0.984, 0.178);
    shrine(scene, gate, mt, rand, tree, false);
    view(5580, '伏見稻荷大社', gate, -4, 3.3, -14, 4.4, 878);
    view(10400, '錦市場外圍', point(10400), -0.6, 2.6, -18, 2.9, 720);
    const castle = point(12634, -57),
      stone = new Batch(),
      nijo = new Batch(),
      trees = new Batch();
    patch(slide(castle, 18, -1.8, 0), 46, 510);
    for (let k of [-1, 1]) {
      let q = slide(castle, 0, 0, k * 127);
      stone.quad(
        F(q, 1, -2, -124),
        F(q, 1, -2, 124),
        F(q, -2, 4.45, 124),
        F(q, -2, 4.45, -124),
        0xffccaa,
        63,
        2,
      );
      box(nijo, q, -4, 4.4, 0, 3, 2.29, 245, ivory, ivory);
      box(nijo, q, -4, 6.66, 0, 4.9, 0.44, 246, ash);
      for (let i = 0; i < 130; i++)
        tree(trees, q, -9 - rand() * 44, rand() * 230 - 115, 10 + rand() * 9, 0, 3.85);
    }
    let entry = slide(castle, 0, 0, 0, -Math.PI * 0.5);
    box(nijo, entry, 0, -2, -22, 14, 2.25, 51, 0x9e8b77);
    stone.quad(
      F(entry, -7, 0.27, -45),
      F(entry, 7, 0.27, -45),
      F(entry, 7, 0.27, 1),
      F(entry, -7, 0.27, 1),
      0xeed6b6,
      3,
      9,
    );
    for (let j of [-1, 1]) {
      for (let z = 0; z > -44; z -= 3) box(nijo, entry, 6.7 * j, 0.2, z, 0.22, 1.25, 0.22, ash);
      box(nijo, entry, j * 6.7, 1.24, -21, 0.18, 0.21, 42, ash);
    }
    hall(nijo, entry, 0, 23, 11, 5, 0x724733, ash);
    hall(nijo, entry, 6.48, 21, 10, 5);
    for (let j of [-1, 1]) hall(nijo, slide(castle, 0, 4, j * 241), 0, 13, 13, 6);
    stone.draw(scene, mt.stone);
    nijo.draw(scene, mt.solid);
    trees.draw(scene, mt.trees);
    view(12634, '二條城・東大手門', entry, 19, 5, -41, 5, 668);
    const bridge = new Batch();
    for (let [s, y, d, w] of [
      [8968, 32, 600, 145],
      [21348, 29, 1066, 270],
      [23374, 35.38, 1030, 172],
      [34485, 52, 655, 157],
    ]) {
      const q = point(s);
      q.y = y;
      patch(q, d, w);
    }
    for (let s = 23296; s < 23461; s += 10.5) {
      let p = point(s);
      box(bridge, p, 0, -6, 0, 10, 0.7, 1.34, 0x776352);
      for (let k of [-1, 1]) {
        box(bridge, p, 4.76 * k, -6.6, 0, 1.04, 5.56, 1.06, 0x886b5e);
        strip(bridge, F(p, k * 4.7, -3.5, 0), F(p, k * 4.7, -1.1, 4.4), 0.54, 0x644832);
        strip(bridge, F(p, k * 4.7, -3.5, 0), F(p, k * 4.7, -1.1, -4.4), 0.54, 0x694733);
      }
    }
    bridge.draw(scene, mt.solid);
    let banks = new Batch(),
      bankTrees = new Batch();
    const river = point(23374);
    river.y = 35.38;
    for (let j of [-1, 1])
      for (let i = -62; i <= 62; i++) {
        const x = i * 6;
        if (Math.abs(x) < 24) continue;
        box(banks, river, x, -3, j * 97, 6.04, 6.5, 21, 0x59473b, 0x876a51, 0x645d43);
        for (let k = 0; k < 3; k++) {
          let z = j * (92 + rand() * 26);
          tree(bankTrees, river, x + rand() * 3, z, 7 + rand() * 11, 0, 3.32);
        }
      }
    banks.draw(scene, mt.solid);
    bankTrees.draw(scene, mt.trees);

    view(23374, '桂川・渡月橋', point(23374), -84, 5, -57, -0.7, 469);
    view(23916, '嵐山竹林周邊', point(23916), 1, 2.6, -6, 3.7, 395);
    const wall = new Batch(),
      pines = new Batch(),
      garden = new Batch();
    for (let s = 31996; s < 34343; s += 6) {
      let p = point(s),
        q = point(s + 6);
      if (s < 33214 || s > 33243) {
        for (let [a, h, z, H, col] of [
          [12, -0.2, 12, 0.72, 0x75645c],
          [12, 0.72, 12, 3.63, 0xffdeaa],
          [11.5, 3.55, 12.64, 4.17, 0x534849],
          [11.43, 3.46, 11.5, 3.59, 0x272332],
        ]) {
          wall.quad(F(p, a, h), F(q, a, h), F(q, z, H), F(p, z, H), col);
        }
        if (rand() < 0.71) {
          tree(pines, p, 16 + rand() * 11, 0, 11 + rand() * 10, 0);
          tree(pines, p, 31 + rand() * 18, 0, 16 + rand() * 7, 0);
        }
      }
    }
    hall(wall, slide(point(32816, 13), 0, 0, 0, Math.PI * 0.5), 0, 18, 11, 6, 0x735034, ash);
    wall.draw(scene, mt.solid);
    pines.draw(scene, mt.trees);
    view(32820, '京都御苑・烏丸通', point(32816, 12), -16, 3.1, -11, 3.7, 1200);
    const canal = place(135.7946, 35.019, 70.7, 0.112, 0.994);
    const willows = new Batch();
    patch(slide(canal, 0, -0.87, 0), 6.6, 231);
    for (let k of [-1, 1]) {
      box(garden, canal, k * 14, -4, 0, 13, 4.35, 224, 0x5d503e);
      box(garden, canal, k * 5.6, -3, 0, 5.07, 3.56, 221, 0x736258, 0x7e6e63, 0xc49b76);
      for (let i = -10; i <= 10; i++) tree(willows, canal, k * 4.8, i * 10, 8 + rand() * 5, 2);
    }
    for (let z of [-48, 0, 60]) {
      for (let i = -8; i < 8; i++) {
        let a = i * 0.45,
          d = a + 0.46,
          h = (x) => 1.29 - 0.048 * x * x;
        garden.quad(
          F(canal, a, h(a), z - 1.59),
          F(canal, d, h(d), z - 1.59),
          F(canal, d, h(d), z + 1.59),
          F(canal, a, h(a), z + 1.59),
          0xb7a99a,
        );
        for (let j of [-1, 1]) {
          let pos = z + j * 1.56;
          garden.quad(
            F(canal, a, h(a), pos),
            F(canal, d, h(d), pos),
            F(canal, d, h(d) - 0.52, pos),
            F(canal, a, h(a) - 0.52, pos),
            0x83736a,
          );
          strip(
            garden,
            F(canal, a, h(a) + 0.8, pos),
            F(canal, d, h(d) + 0.8, pos),
            0.134,
            0x665954,
          );
          if (i % 2 === 0) box(garden, canal, a, h(a), pos, 0.21, 0.95, 0.21, 0x736359);
        }
      }
    }
    garden.draw(scene, mt.solid);
    willows.draw(scene, mt.trees);
    view(37239, '哲學之路・疏水道', canal, 1, 2.83, -11, 1.55, 661);
    view(39977, '祇園町家', point(39977), 2, 2.63, -10, 2.1, 625);
  }
  return {
    views,
    tick(t, s) {
      for (let fn of moving) fn(t, s);
    },
  };
}
