// The four depth bands are angular terrain profiles from the pier, including
// the curvature of the Earth on the sightline to the summit.
import { venue } from './race.js';
export function lakePanorama(canvas) {
  const c = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height,
    m = h * 0.66,
    profiles = venue.data.profile;
  if (!profiles) return;
  let seed = 20;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const degree = Math.min(w / 21, h / 11),
    X = (az) => w / 2 + (az - 302.75) * degree,
    Y = (a) => m - degree * a;
  function grad(a, b, ...colors) {
    let g = c.createLinearGradient(0, a, 0, b);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  c.fillStyle = grad(0, m, '#5484b4', '#aacde1', '#ffe6c5');
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i++) {
    c.fillStyle = 'rgba(255,239,209,' + rnd() * 0.16 + ')';
    c.beginPath();
    c.ellipse(rnd() * w, rnd() * m, w * (0.01 + rnd() * 0.16), h * 0.004 * rnd(), -0.02, 0, 7);
    c.fill();
  }
  const colors = [
    ['#152f38', '#3e665e'],
    ['#275361', '#759488'],
    ['#547192', '#98b7c4'],
    ['#846787', '#adb1d3'],
  ];
  for (let k = 3; k >= 0; k--) {
    let a = profiles[k];
    const base = m + (k === 0 ? 0.043 : k === 1 ? 0.011 : 0) * h;
    c.save();
    c.beginPath();
    c.moveTo(-w, base);
    for (let i = 0; i < a.length; i++) {
      const x = X(268 + i * 0.125);
      if (x < -w * 0.5 || x > w * 1.5) continue;
      const y = Math.min(base, Y(a[i]));
      c.lineTo(x, y);
      if (k < 2 && a[i] > 0.02)
        for (let j = 0; j < 5; j++)
          c.lineTo(x + degree * 0.025 * j, y - rnd() * degree * (k === 0 ? 0.16 : 0.07));
    }
    c.lineTo(w * 1.5, base);
    c.closePath();
    c.clip();
    c.fillStyle = grad(Y(6), base, ...colors[k]);
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 565; i++) {
      const x = w * rnd(),
        y = base - rnd() * h * 0.78;
      c.fillStyle = k === 3 ? '#182c5318' : i % 2 ? '#0b2d300a' : '#dec78609';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (x - w / 2) * 0.2, base);
      c.lineTo(x + (x - w / 2) * 0.2 + w * 0.046 * rnd(), base);
      c.fill();
    }
    if (k === 3) {
      c.fillStyle = grad(Y(5.4), Y(3.86), '#fff5e5', '#ffd7bd', '#9e95b5');
      c.beginPath();
      c.moveTo(X(294), Y(7));
      for (let i = -110; i < 111; i++) {
        let u = i / 26;
        c.lineTo(X(302.75 + u), Y(4.39 - 0.12 * Math.abs(u) - 0.46 * rnd() ** 2));
      }
      c.lineTo(X(311), Y(7));
      c.closePath();
      c.fill();
    }
    c.fillStyle = grad(Y(3), m, '#dbe9f200', '#deecff33');
    c.fillRect(0, 0, w, h);
    c.restore();
  }
  c.fillStyle = grad(m, h, '#a4c2d0', '#4d829e', '#184563');
  c.fillRect(0, m, w, h - m);
  const tx = X(297.2),
    sz = degree * 0.126,
    ty = m + h * 0.019;
  if (tx >= -sz * 5 && tx <= w + sz * 5) {
    c.save();
    c.translate(tx, ty);
    c.scale(sz, sz);
    c.fillStyle = '#ae3526';
    for (let sign of [-1, 1]) {
      c.save();
      c.translate(4.3 * sign, 0);
      c.rotate(-sign * 0.053);
      c.fillRect(-0.59, -11.5, 1.18, 11.5);
      c.fillStyle = '#2f2e32';
      c.fillRect(-0.75, -1.5, 1.5, 1.55);
      c.restore();
    }
    c.fillRect(-6.7, -9.2, 13.4, 0.75);
    c.fillRect(-0.38, -11, 0.76, 2);
    c.fillRect(-7.4, -11.37, 14.8, 0.89);
    c.fillStyle = '#2b2730';
    c.beginPath();
    c.moveTo(-8, -12.45);
    c.quadraticCurveTo(0, -11.38, 8, -12.45);
    c.lineTo(7.45, -11.41);
    c.quadraticCurveTo(0, -10.5, -7.45, -11.41);
    c.fill();
    c.restore();
  }
  const reflection = document.createElement('canvas');
  reflection.width = w;
  reflection.height = Math.ceil(m + 1);
  reflection.getContext('2d').drawImage(canvas, 0, 0);
  for (let i = 2; i < h - m; i++) {
    c.globalAlpha = 0.27 * (1 - i / (h - m)) + 0.12;
    c.drawImage(reflection, 0, m - i, w, 1, (rnd() - 0.5) * i * 0.15, m + i, w, 1);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 3400; i++) {
    let t = rnd();
    c.fillStyle = i % 2 ? '#e1f3ff33' : '#031f3528';
    c.fillRect(
      rnd() * w,
      m + t * (h - m),
      rnd() * w * (0.003 + 0.04 * t),
      Math.max(0.55, rnd() * h * 0.003),
    );
  }
}
