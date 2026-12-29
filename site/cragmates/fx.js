// Light and debris: glows, impact stars, broken stone, cracks in the wall and beams. Drawing only; game.js decides when.
(function (root) {
const TAU = Math.PI * 2, sprites = {}; let glows = [], stars = [], chunks = [], cracks = [], beams = [], wash = null, calm = false;
// A soft round light, painted once for each colour and then stamped.
if (root.document) document.addEventListener('repaint', () => { for (const k in sprites) delete sprites[k]; });
function sprite(c) { let s = sprites[c]; if (!s) { s = sprites[c] = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), G = q.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, c + 'ff'); G.addColorStop(.35, c + '77'); G.addColorStop(1, c + '00'); q.fillStyle = G; q.fillRect(0, 0, 128, 128); } return s; }
const lamp = (x, X, Y, r, c, a) => { x.globalAlpha = Math.max(0, Math.min(1, a)); x.drawImage(sprite(c), X - r, Y - r, r * 2, r * 2); };
// The lanterns light the wall all night, and their lights lie over one another. So the row is painted as one picture for each step of its flicker, and only that is blended on to the wall.
const STEPS = 16, DOTS = .5, WIDE = 124; let row = { key: '', pics: [] };
if (root.document) document.addEventListener('repaint', () => { row = { key: '', pics: [] }; });
function lit(xs, c, n) {
  const key = c + xs.join(); if (row.key !== key) row = { key, pics: [] }; if (row.pics[n]) return row.pics[n];
  const left = Math.min(...xs) - WIDE, s = document.createElement('canvas'); s.width = Math.ceil((Math.max(...xs) + WIDE - left) * DOTS); s.height = WIDE * 2 * DOTS; const q = s.getContext('2d'); q.scale(DOTS, DOTS); q.translate(-left, WIDE); q.globalCompositeOperation = 'lighter';
  xs.forEach((X, i) => lamp(q, X, 0, 118 + Math.sin(n / STEPS * TAU + i * 2) * 6, c, .27)); return row.pics[n] = { s, left, w: s.width / DOTS, h: WIDE * 2 };
}
// Glows lie over one another when a crowd falls or a slam runs along, and blending large lights is the dearest thing in a picture. So when they overlap they are gathered in one small picture, and only that is blended on to the fight.
const SMALL = .4; let pool = null;
function shine(x) {
  const l = []; let sum = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const o of glows) { const u = o.t / o.T, r = o.r * (.6 + u * .5), a = o.a * (1 - u) * (1 - u), L = Math.max(-30, o.X - r), T = Math.max(-640, o.Y - r), R = Math.min(430, o.X + r), B = Math.min(140, o.Y + r); if (a < .012 || R <= L || B <= T) continue; l.push([o.X, o.Y, r, o.c, a]); sum += (R - L) * (B - T); x0 = Math.min(x0, L); y0 = Math.min(y0, T); x1 = Math.max(x1, R); y1 = Math.max(y1, B); }
  if (!l.length) return; x.globalCompositeOperation = 'lighter';
  if (l.length < 3 || sum < (x1 - x0) * (y1 - y0) * 1.1) for (const o of l) lamp(x, ...o);
  else {
    if (!pool) { pool = document.createElement('canvas'); pool.width = 460 * SMALL; pool.height = 780 * SMALL; } const q = pool.getContext('2d'), w = Math.ceil((x1 - x0) * SMALL), h = Math.ceil((y1 - y0) * SMALL);
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w + 1, h + 1); q.setTransform(SMALL, 0, 0, SMALL, -x0 * SMALL, -y0 * SMALL); q.globalCompositeOperation = 'lighter'; for (const o of l) lamp(q, ...o);
    x.globalAlpha = 1; x.drawImage(pool, 0, 0, w, h, x0, y0, w / SMALL, h / SMALL);
  }
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
}
root.Fx = {
  lanterns(x, xs, Y, now, c) { if (!xs.length) return; const p = lit(xs, c, Math.floor(now / 230 / TAU * STEPS) % STEPS); x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; x.drawImage(p.s, p.left, Y - WIDE, p.w, p.h); x.globalCompositeOperation = 'source-over'; },
  set calm(v) { calm = v; },
  clear() { glows = []; stars = []; chunks = []; cracks = []; beams = []; wash = null; },
  glow(X, Y, r, c, T = .35, a = .9) { if (glows.length < 26) glows.push({ X, Y, r, c, t: 0, T, a: calm ? a * .4 : a }); },
  star(X, Y, r, c = '#ffffff') { if (stars.length < 16) stars.push({ X, Y, r, c, t: 0, spin: Math.random() * 3 }); },
  chunks(X, Y, n, cols, v = 260, up = 140) { if (calm) n = Math.ceil(n / 3); for (let i = 0; i < n && chunks.length < 120; i++) { const a = Math.random() * TAU, q = v * (.35 + Math.random() * .8); chunks.push({ X, Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - up, a, w: (Math.random() - .5) * 16, r: 4 + Math.random() * 7, c: cols[i % cols.length], t: 0, T: .9 + Math.random() * .5 }); } },
  crack(X, Y, r) { const arms = []; const many = 3 + Math.floor(Math.random() * 2), a0 = Math.random() * TAU; for (let i = 0; i < many; i++) { let a = a0 + i * TAU / many + Math.random() * .8, x = 0, y = 0; const p = [[0, 0]]; const reach = r * (.45 + Math.random() * .55); for (let j = 0; j < 4; j++) { a += (Math.random() - .5) * 1.5; x += Math.cos(a) * reach / 4; y += Math.sin(a) * reach / 4; p.push([x, y]); } arms.push(p); } cracks.push({ X, Y, arms, t: 0 }); if (cracks.length > 8) cracks.shift(); },
  beam(X, Y, w, c, T = .4) { if (beams.length < 2) beams.push({ X, Y, w, c, t: 0, T }); },
  wash(c, a) { if (!wash || wash.a < a) wash = { c, a: calm ? a * .35 : a }; },
  step(dt) {
    for (const l of [glows, stars, chunks, cracks, beams]) for (const o of l) o.t += dt;
    for (const o of chunks) { o.X += o.vx * dt; o.Y += o.vy * dt; o.vy += 900 * dt; o.a += o.w * dt; }
    glows = glows.filter(o => o.t < o.T); stars = stars.filter(o => o.t < .16); chunks = chunks.filter(o => o.t < o.T); cracks = cracks.filter(o => o.t < 5); beams = beams.filter(o => o.t < o.T); if (wash && (wash.a -= dt * 1.5) <= 0) wash = null;
  },
  under(x) { // on the wall, behind everything
    x.lineJoin = 'round'; for (const o of cracks) { const k = Math.min(1, o.t / .08); x.globalAlpha = Math.min(1, (5 - o.t) / 3) * .6; for (const [c, d, w] of [['#ffffff28', 1.2, 1.6], ['#0a0f1c', 0, 1.9]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (const p of o.arms) { x.moveTo(o.X + d, o.Y + d); for (const [a, b] of p) x.lineTo(o.X + a * k + d, o.Y + b * k + d); } x.stroke(); } }
    x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; if (wash) { x.globalAlpha = wash.a; x.fillStyle = wash.c; x.fillRect(6, -540, 388, 580); }
    for (const o of beams) { const u = 1 - o.t / o.T, w = o.w * (.4 + u * .6), G = x.createLinearGradient(0, o.Y, 0, o.Y - 420); G.addColorStop(0, o.c); G.addColorStop(1, o.c.slice(0, 7) + '00'); x.globalAlpha = u * (calm ? .25 : .5); x.fillStyle = G; x.fillRect(o.X - w / 2, o.Y - 420, w, 420); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  },
  over(x) {
    for (const o of chunks) { x.save(); x.globalAlpha = Math.min(1, (o.T - o.t) * 4); x.translate(o.X, o.Y); x.rotate(o.a); x.beginPath(); x.moveTo(-o.r, -o.r * .5); x.lineTo(o.r * .3, -o.r); x.lineTo(o.r, o.r * .2); x.lineTo(-o.r * .2, o.r * .8); x.closePath(); x.lineWidth = 3; x.strokeStyle = '#14202a'; x.stroke(); x.fillStyle = o.c; x.fill(); x.restore(); }
    shine(x);
    for (const o of stars) { const u = o.t / .16, r = o.r * (.55 + u * .6); x.save(); x.translate(o.X, o.Y); x.rotate(o.spin); x.fillStyle = o.c; x.beginPath(); for (let i = 0; i < 16; i++) { const q = i % 2 ? r * (.2 + .2 * (1 - u)) : r * (i % 4 ? .7 : 1); x.lineTo(Math.cos(i * TAU / 16) * q, Math.sin(i * TAU / 16) * q); } x.closePath(); x.fill(); x.restore(); }
  },
  light(x, X, Y, r, c, a) { x.globalCompositeOperation = 'lighter'; lamp(x, X, Y, r, c, a); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
};
})(globalThis);
