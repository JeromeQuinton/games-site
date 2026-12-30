// How a run feels: skies that change, colour that builds with flow, a world that wakes as you pass, and the arrival.
// Nothing here touches the rules. Every function only reads the courier, so courses, rivals and flames stay valid.
(function (root) {
const A = root.Art, Core = root.Core, TAU = Math.PI * 2, clamp = Core.clamp, KIND = ['leaf', 'glass', 'spark'];
// The sky each course ends under: top, middle, low. Courses that end in sunrise lift the sun; the rest lower it.
const LATE = [['#2f7fe0', '#86c8ff', '#ffe6a0'], ['#1a5fc0', '#4fc4b0', '#ffd98a'], ['#143a6a', '#3f8f5a', '#ffb347'], ['#07103f', '#2a2a9a', '#ff6fc0'], ['#4038b8', '#e07fc0', '#ffb066'], ['#1f3f9c', '#a45fc0', '#ffd68a'],
  ['#1f4fae', '#d884c0', '#ffd890'], ['#5a35b8', '#c98ae6', '#ffcba8'], ['#17306e', '#4aa0c0', '#ffc98a'], ['#0c3a70', '#3a86c0', '#9af0e0'], ['#241058', '#7a35a8', '#ff96cf'], ['#1c56a8', '#ff9f74', '#fff0b0'],
  ['#3a1f7a', '#e0608a', '#ffd070'], ['#160a4a', '#5a2f9c', '#ff9a8a'], ['#2a3f9a', '#8f7fd0', '#ffd0a0'], ['#0a2a6a', '#5a4fd0', '#8ff0ff'], ['#3a1070', '#a03fc0', '#ffb0a0'], ['#1a4f9a', '#4fc0b0', '#ffe9a0'],
  ['#1f4f9c', '#4fb8b0', '#ffd0a0'], ['#4a2a9a', '#e07fb8', '#ffe0a8'], ['#0f5a6a', '#8fd06a', '#ffd23f'], ['#6a86e0', '#ffc0dc', '#ffe9b0'], ['#2a0f6a', '#a8309a', '#ff8a6a'], ['#2f6fd0', '#ffb07a', '#fff0b0']];
const RISE = new Set([0, 5, 6, 9, 11, 17]), DARK = ['#04123c', '#0c4a5c', '#49c79f'];
let C = null, theme = 0, heat = 0, tier = 0, camv = 0, lastX = 0, wash = null, glowed = [], rings = [], flocks = [], folk = [], rockets = [], paper = [], specks = [], endT = 0, beat = 0, flash = 0, lite = false, lit = new Map();
const night = () => theme >= 100 && theme < 200, isMain = p => p.main && !p.look && !p.frail && !p.lift && !p.bend;

function start(course, plain) {
  C = course; theme = C.theme; heat = tier = flash = 0; lastX = -99; wash = null; glowed = []; rings = []; rockets = []; paper = []; endT = 0; flocks = []; folk = []; lit = new Map(); fresh(); const r = A.rnd((C.end | 0) * 7 + 3);
  for (const p of C.pieces) if (p.spots) for (const s of p.spots) s.hit = 0;
  let bx = 40 + r() * 20, fx = 70 + r() * 30; const busy = (a, b) => C.items.some(o => (o.x1 != null ? o.x1 : o.x + (o.w || 0)) > a && (o.x0 != null ? o.x0 : o.x) < b && !['mote', 'tap', 'hold', 'light'].includes(o.t)), quiet = x => !C.hush || x < C.hush.from - 10 || x > C.hush.to + 10;
  for (const p of C.pieces) if (isMain(p)) for (let x = p.x0 + 5; x < Math.min(p.x1, C.end - 8) - 5; x += 3) {
    if (x > bx) { flocks.push({ p, x, n: 3 + r() * 3 | 0, t: 0, seed: r() * 9 }); bx = x + 55 + r() * 40; }
    else if (!plain && x > fx && quiet(x) && !busy(x - 3.5, x + 3.5)) { folk.push({ p, x, k: r() * 5 | 0, t: 0 }); fx = x + 75 + r() * 45; }
  }
}
// ---- called as things happen
function wake(x, power, time, far = 13) { for (const p of C.pieces) if (p.spots && p.x1 > x - far && p.x0 < x + far) for (const s of p.spots) { const d = Math.abs(s.x - x); if (d < far && !(s.hit && time - s.hit < .25 && s.pow > power)) { s.hit = time + d / 42; s.pow = power * (1 - d / far); } } }
function ring(x, y, r, col, time, flat = .3) { rings.push({ x, y, r, col, t: time, flat }); if (rings.length > 8) rings.shift(); }
function land(S, power, time) { const t = A.th(theme); touch(S, power, time); wake(S.x, clamp(power * .05, .15, .75), time); ring(S.x, S.y, 2 + power * .2, t.lip, time); }
function rise(S, time, cols) { ring(S.x, S.y - 1, 13, cols[1], time, 1); flash = 1; }

// ---- each frame of play
function pass(S, dt, time, calm) {
  if (!C || !dt) return; const lv = Core.flowLevel(S.flow); heat += ((S.mode === 'back' ? 0 : lv / 3) - heat) * Math.min(1, dt * (lv / 3 > heat ? 2.2 : 3.5)); tier = lv; camv = S.s || 0; flash = calm ? 0 : Math.max(0, flash - dt * 1.8); beat = !calm && root.Sound && Sound.pulse ? Sound.pulse() : 0;
  if (S.mode === 'back') { lastX = S.x; return; } const a = lastX, b = S.x; lastX = b; if (b < a || b - a > 4) return;
  const p = C.pieces[S.on]; if (p && p.spots) for (const s of p.spots) if (s.x > a && s.x <= b) { s.hit = time; s.pow = .34 + camv * .018; }
  if (p && p.path && p.path.top && !p.bend) { if (!glowed[0] || glowed[0].p !== p) { glowed.unshift({ p, x: b, from: b, t: time }); glowed.length = Math.min(glowed.length, 3); } glowed[0].x = b; glowed[0].t = time; }
  for (const f of flocks) if (!f.t && f.x < b + 7) f.t = f.x < b - 4 ? -1 : time; for (const f of folk) if (!f.t && f.x < b + 1.5) f.t = time;
}
// Seen by art.js for every plant: how far it leans and how much it has sprung.
function bend(s, time) { const u = time - s.hit; if (!s.hit || u < 0 || u > 1.7) return 0; return -s.pow * Math.exp(-2.9 * u) * Math.cos(u * 12.5) * Math.min(1, u * 16); }

// ---- the sky
function strip() { if (wash) return wash; const c = A.canvas(2, 128), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 128), L = night() ? DARK : theme === 210 ? ['#0b0a3a', '#4a2aa8', '#ff7fae'] : theme === 211 ? ['#1c1160', '#8a2f9c', '#ff9a6a'] : A.T[theme] && A.T[theme].late || LATE[theme % 100] || LATE[0]; q.addColorStop(0, L[0]); q.addColorStop(.42, L[1]); q.addColorStop(.8, L[2]); g.fillStyle = q; g.fillRect(0, 0, 2, 128); return wash = c; }
const TALL = 1.2, slide = prog => RISE.has(theme % 100) ? -.2 * prog : -.2 * (1 - prog);
// The two farthest sheets of islands take on the late sky too, in small steps, so no frame pays for a full-screen wash.
// One sheet a picture: they are made ready early in the ride, one after the other, and when both are due for the next small step the second waits a picture.
let busy = false; const tints = [{}, {}]; function haze(L, n, prog) { const q = tints[n], a = Math.round(clamp((prog - .12) * 1.15, 0, 1) * 14) / 14 * (night() ? .24 : .4) * (n ? .8 : 1); const ready = q.c && q.c.width === L.width; if (a < .01 && (ready || busy)) return L; if (q.L === L && (q.a === a || busy && Math.abs(q.a - a) < .04)) return q.c; busy = true; if (!ready) q.c = A.canvas(L.width, L.height); const g = q.c.getContext('2d'); g.globalCompositeOperation = 'copy'; g.globalAlpha = 1; g.drawImage(L, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.drawImage(strip(), 0, 0, L.width, L.height); q.L = L; q.a = a; return a < .01 ? L : q.c; }
// The sky with its late colours mixed in, repainted only when the courier has moved on a little, so each frame costs one plain copy.
const now = {}; function dome(W, H, prog) {
  busy = false;   const key = theme + ':' + W + 'x' + H; if (now.key === key && Math.abs(now.at - prog) < .007) return now.c; if (!now.c || now.c.width !== W || now.c.height !== Math.round(H)) now.c = A.canvas(W, H); now.key = key; now.at = prog;
  const g = now.c.getContext('2d'), t = A.th(theme), y0 = Math.round(H * slide(prog)), a = clamp((prog - .1) * 1.15, 0, 1) * (night() ? .5 : theme === 17 ? .5 : .78); g.globalAlpha = 1; g.drawImage(A.sky(theme, W, Math.round(H * TALL)), 0, y0); if (a > .01) { g.globalAlpha = a; g.drawImage(strip(), 0, 0, W, H); g.globalAlpha = 1; if (theme % 100 === 17) { if (root.Shine && root.Shine.dome) root.Shine.dome(g, theme, W, H, prog); return now.c; } const [sx, sy, sr, sc] = t.sun, X = sx * W, Y = sy * H * TALL + y0, R = Math.min(sr * W / 390, H * TALL * .14); A.halo(g, X, Y, R * 2.6, sc, a * .7); A.disc(g, X, Y, R, sc); } if (root.Shine && root.Shine.dome) root.Shine.dome(g, theme, W, H, prog); return now.c;
}
// Ribbons of light that open across the sky as flow builds and breathe with the music.
function curtains(g, W, H, t, cols, more = 0) { const h = Math.max(heat, more); if (h < .04 || lite) return; const K = [A.th(theme).bloom, cols[0], cols[1]]; for (let k = 0; k < 3; k++) { const a = clamp(h * 3 - k * .8, 0, 1); if (a < .02) continue; for (const [o, w] of [[0, 1], [.012, .42]]) { const Y = x => H * (.13 + k * .07 + o + Math.sin(x * 4.2 + t * (.6 + k * .2) + k * 2.1) * .034 + Math.sin(x * 9 - t * .9 + k) * .01), T = x => H * w * a * (.028 + .02 * Math.sin(x * 5 - t * .7 + k * 1.7) + beat * .012); g.globalAlpha = a * (o ? .5 : .3) + flash * .12; g.fillStyle = K[k]; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(i / 24 * W, Y(i / 24)); for (let i = 24; i >= 0; i--) g.lineTo(i / 24 * W, Y(i / 24) + T(i / 24)); g.fill(); } } g.globalAlpha = 1; }
// Windows on the far islands light up as the lights go by.
function windows(g, L, x, y, w, h, prog, t, W, n) { const all = L.lights; if (!all || lite) return; const kx = w / L.width, ky = h / L.height, low = g.canvas.height / g.getTransform().d; for (let i = 0; i < all.length; i++) { const q = all[i], X = x + q[0] * kx, Y = y + q[1] * ky; if (X < -12 || X > W + 12) continue; const on = clamp((prog * 1.25 + .04 - q[2]) * 14, 0, 1), key = n * 100 + i; if (!on) continue; const was = lit.get(key); if (was == null) lit.set(key, t); const u = t - (was == null ? t : was), pop = u < .7 ? 1 - u / .7 : 0, r = (6 + n * 3.4) * (1 + pop * 1.6); if (Y - r * 1.6 > low || Y + r * 1.6 < 0) continue; A.halo(g, X, Y, r * 1.6, A.LIGHT, on * (.5 + pop * .5 + .12 * Math.sin(t * 2 + i))); g.globalAlpha = on; A.disc(g, X, Y, 1.1 + n * .6, A.CREAM); g.globalAlpha = 1; } }

// ---- in the world
function behind(g, S, x, y, cols, calm) { const a = heat * (.34 + beat * .3) + flash * .4; if (a > .02) { A.halo(g, x, y - 1, 3.6 + heat * 2.8 + beat * heat * 1.2 + flash * 3, cols[0], a); A.halo(g, x, y - 1, 2 + heat * 1.6, cols[1], a * .9); } }
function road(g, S, time, cols) {
  g.lineCap = 'round'; for (const q of glowed) { const u = time - q.t, fade = 1 - u / .9; if (fade <= 0) continue; const len = 5 + heat * 17, x0 = Math.max(q.p.x0, q.from - .5, q.x - len), a = fade * (.55 + heat * .45); if (q.x - x0 < .4) continue;
    const m = g.createLinearGradient(q.x - len, 0, q.x + .2, 0), c = heat > .3 ? cols[1] : A.LIGHT; m.addColorStop(0, c + '00'); m.addColorStop(.75, c + 'cc'); m.addColorStop(1, '#ffffff'); m.addColorStop(1, c + '00');
    const ys = q.p.ys, i0 = Math.max(0, Math.floor((x0 - q.p.x0) * 2)), i1 = Math.min(ys.length - 1, Math.floor((q.x - q.p.x0) * 2)); g.save(); if (q.p.lift) g.translate(q.p.slide ? q.p.slide(S.x) : 0, q.p.lift(S.x)); g.globalAlpha = a; g.strokeStyle = m; g.beginPath(); g.moveTo(x0, A.yAt(q.p, x0)); for (let i = i0 + 1; i <= i1; i++) g.lineTo(q.p.x0 + i * .5, ys[i]); g.lineTo(q.x, A.yAt(q.p, q.x)); g.lineWidth = .3 + heat * .2; g.stroke(); g.restore(); }
  for (const q of rings) { const u = (time - q.t) / .5; if (u < 0 || u >= 1) continue; const r = q.r * (1 - (1 - u) * (1 - u)); g.globalAlpha = (1 - u) * .75; g.strokeStyle = q.col; g.lineWidth = .34 * (1 - u) + .04; g.beginPath(); g.ellipse(q.x, q.y, r, r * q.flat, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
}
function bird(g, x, y, s, flap, col, up) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, .62, .3, up ? -.35 : 0, 0, TAU); g.fill(); A.disc(g, .55, up ? -.32 : -.2, .24, col); A.poly(g, [[.74, up ? -.4 : -.28], [1.08, up ? -.34 : -.18], [.74, up ? -.2 : -.08]], '#ffb52e'); A.poly(g, [[-.5, 0], [-1.15, .22], [-.55, .24]], col); if (up) { A.poly(g, [[-.32, -.08], [.3, -.1], [-.35, -1.25 * flap]], col); } g.restore(); }
function life(g, S, x0, x1, time, dt, cols) { let roof = null;
  const t = A.th(theme), col = night() ? '#cfe0ff' : A.mix(t.lip, '#ffffff', .55);
  for (const f of flocks) { if (f.t < 0 || f.x > x1 + 8 || (f.t && time - f.t > 3.4)) continue; for (let i = 0; i < f.n; i++) { const x = f.x + i * .85 - (i % 2) * .2, u = f.t ? time - f.t - i * .07 : 0; if (u <= 0) { const h = Math.max(0, Math.sin(time * 5 + i * 2 + f.seed) - .8) * .8; bird(g, x, A.yAt(f.p, x) - .34 - h, .62, 0, col); } else { const X = x + u * (9 + i * 1.3) + u * u * 1.6, Y = A.yAt(f.p, x) - .34 - u * (6.5 + (i * 37 % 5) * .7) - u * u * .9; if (roof == null) roof = root.GiantChase ? root.GiantChase.sight(g)[2] : -1e9; g.globalAlpha = clamp(3.4 - u, 0, 1); if (Y < roof - 2 || X > x1 + 6) continue; bird(g, X, Y, .62, Math.sin(time * 26 + i), col, 1); } } } g.globalAlpha = 1;
  // At full flow, birds keep you company.
  const e = clamp(heat * 3 - 1.7, 0, 1); if (e > 0 && S.mode === 'run') for (let i = 0; i < 4; i++) { const k = e * e * (3 - 2 * e), X = S.x - 1.5 - i * 1.5 - (1 - k) * 9 + Math.sin(time * 1.3 + i) * .5, Y = S.y - 4.6 - (i % 2) * 1.3 - Math.sin(time * 1.9 + i * 1.7) * .5; g.globalAlpha = k * .95; bird(g, X, Y, .6, Math.sin(time * 17 + i * 1.4), i % 2 ? cols[1] : col, 1); } g.globalAlpha = 1;
}
function crowd(g, x0, x1, time) { for (const f of folk) { if (f.x < x0 - 4 || f.x > x1 + 4) continue; const y = A.yAt(f.p, f.x) + .1, on = f.t > 0, u = on ? time - f.t : 0, X = f.x + 1.35; g.strokeStyle = A.INK; g.lineWidth = .13; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, y); g.lineTo(X, y - 2.5); g.lineTo(X + .5, y - 2.7); g.stroke(); if (on) A.halo(g, X + .5, y - 2.25, 2.1 + Math.max(0, .5 - u) * 5, A.LIGHT, .85); A.disc(g, X + .5, y - 2.25, .27, on ? A.CREAM : '#6d6a94'); g.save(); g.translate(f.x, y); g.scale(.72, .72); A.folk(g, 0, 0, f.k, time, on ? 1 : 0); g.restore(); } }

// ---- close to the eye: leaves and cloud that rush past faster than the ground
const near = {}; function hedge(th) {
  if (near.key === th) return near.c; const t = A.th(th), W = 1500, H = 230, c = A.canvas(W, H), o = c.getContext('2d'), r = A.rnd(th * 13 + 5), z = A.regOf(th), col = A.mix(t.deep, '#0a0820', .3), rim = A.mix(t.deep, t.leaf[0], .32);
  for (const X of [140, 580, 850, 1290]) {
    o.fillStyle = col; o.beginPath(); o.ellipse(X, H + 26, 118 + r() * 40, 62 + r() * 22, 0, 0, TAU); o.fill(); const n = 7;
    if (z === 0) for (let i = 0; i < n; i++) { const k = i - 3; A.leaf(o, X + k * 13, H - 8, 172 - Math.abs(k) * 22 + r() * 26, 21, -Math.PI / 2 + k * .3 + .1, i % 2 ? rim : col, i % 2 ? col : rim); }
    else if (z === 1) for (let i = 0; i < n; i++) { const k = i - 3, x = X + k * 24, h = 168 - Math.abs(k) * 34 + r() * 24, q = x + k * 15; A.poly(o, [[x - 20, H], [q - 7, H - h * .8], [q, H - h], [q + 9, H - h * .74], [x + 21, H]], col); A.poly(o, [[x - 20, H], [q - 7, H - h * .8], [q, H - h], [x - 2, H]], rim); }
    else if (z === 3) for (const [dx, h, R] of [[-62, 78, 44], [12, 128, 66], [82, 58, 34]]) { const x = X + dx, y = H - h; A.poly(o, [[x - R * .16, y], [x + R * .16, y], [x + R * .26, H], [x - R * .26, H]], col); o.fillStyle = col; o.beginPath(); o.moveTo(x - R, y + 5); o.bezierCurveTo(x - R, y - R * 1.15, x + R, y - R * 1.15, x + R, y + 5); o.quadraticCurveTo(x, y + R * .34, x - R, y + 5); o.fill(); for (const [a, b, q] of [[-.45, -.28, .13], [.06, -.55, .16], [.5, -.24, .1]]) A.disc(o, x + a * R, y + b * R, q * R, rim); }
    else { for (const [dx, h, R] of [[-52, 72, 38], [20, 104, 54], [84, 58, 30]]) { const x = X + dx, y = H - h; o.fillStyle = col; o.fillRect(x - 7, y, 14, h); o.beginPath(); for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, q = k % 5 < 2 ? R * 1.24 : R; o.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } o.fill(); A.disc(o, x, y, R * .62, rim); A.disc(o, x, y, R * .26, col); } }
  }
  near.key = th; return near.c = c;
}
function front(g, W, H, cam, s, prog, time, dt, S, calm, cols) {
  const z = A.regOf(theme), t = A.th(theme), fast = clamp((camv - 8) / 8, 0, 1);
  { const im = hedge(theme), k = clamp(H / 390, .8, 1.8) * .5, w = Math.round(im.width * k), h = im.height * k, y = H - h * .8 + clamp(cam.lift * 9 + Math.max(0, (cam.h || 18) - 20) * 9, 0, h); if (y < H - 4) { let x = -Math.round(((cam.x * s * (calm ? 1 : 1.45)) % w + w) % w); const d = g.canvas.width / W, a = Math.ceil(w * d), b = Math.ceil(h * d); if (near.from !== im || near.a !== a) { if (!near.fit) near.fit = A.canvas(1, 1); near.fit.width = a; near.fit.height = b; near.fit.getContext('2d').drawImage(im, 0, 0, a, b); near.from = im; near.a = a; } const Y = Math.round(y * d) / d; for (; x < W; x += w) g.drawImage(near.fit, x, Y, w, b / d); } }
  if (calm || !dt && !specks.length) return;
  // Leaves, glass dust or sparks, by region, that stretch as you speed up.
  while (specks.length < 16) specks.push({ x: Math.random() * W, y: Math.random() * H, z: .9 + Math.random() * 1.5, p: Math.random() * 6 }); const v = camv * s, n = Math.round(6 + heat * 10); g.lineCap = 'round'; const C3 = z === 0 ? [t.leaf[0], t.lip, t.bloom] : z === 1 ? ['#ffffff', t.lip, t.bloom] : z === 3 ? ['#fff3a8', t.leaf[0], t.bloom] : [A.LIGHT, '#ff9a3d', t.bloom];
  for (let i = 0; i < specks.length; i++) { const q = specks[i]; q.x -= v * q.z * dt * 1.15; q.y += (Math.sin(time * 2 + q.p) * 22 + (z === 2 ? -26 : 16)) * dt; if (q.x < -120) { q.x = W + Math.random() * 140; q.y = Math.random() * H * .94; } if (i >= n || q.x > W + 4) continue; const mid = Math.abs(q.y / H - .5), L = v * .05 * q.z * (.35 + fast * .65 + heat * .7); if (q.x + L < -4) continue; g.globalAlpha = clamp(.12 + mid * 1.2, 0, .75); g.strokeStyle = heat > .6 && i % 4 === 0 ? cols[i % 8 ? 0 : 1] : C3[i % 3]; g.lineWidth = 1.2 + q.z * 1.3; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + L, q.y); g.stroke(); } g.globalAlpha = 1;
}

// ---- how the courier moves. Only pictures: the rules never read any of this.
// quick: 0 at an easy jog, 1 at a flat-out run. lean: the upper body, forwards is more. air: -1 rising fast, 1 falling fast. flash: 1 the moment something is dodged by a whisker.
// Everyone runs in a way of their own. turn: steps to the road, more is quicker feet. lean: how far the body tips. reach and lift: the stride. bob: bounce. arms: pumping, swept back, held out or kept still. dive and rise: how far they tip in the air. hop: how high each step springs. tail: the scarf's length in points, its swing and its beat.
const WAYS = {
  vesper: { turn: .86, lean: .44, reach: 1.16, lift: .8, bob: .2, arms: 'back', dive: .3, tail: [15, .22, 6] },
  brisk: { turn: 1.55, lean: -.1, reach: .72, lift: 1.75, bob: 1.5, arms: 'pump', dive: -.12, tail: [6, .4, 21] },
  mallow: { turn: .8, lean: -.04, reach: .85, lift: 1.25, bob: 2.6, hop: .42, arms: 'out', dive: -.2, sway: .15, tail: [9, .62, 8] },
  wren: { turn: 1.9, lean: .02, reach: .42, lift: .5, bob: 0, arms: 'still', dive: .72, rise: -.3 }
};
const body = { quick: 0, lean: 0, air: 0, flash: 0, way: null, crouch: 0, duck: 0, brace: 0, roll: 0, tuck: 0, tipx: 0, tipy: 0, hem: 0, hemy: 0 }, still = { quick: .35, lean: .1, air: 0, flash: 0, way: null }, haste = v => clamp((v - 9) / 6, 0, 1.25); let was = 0, foot = 0, miss = null, fell = null, tumble = null; const lag = [0, 0, 0, 0];
function fresh() { body.quick = body.lean = body.air = body.flash = was = foot = 0; miss = fell = tumble = null; lag.fill(0); body.crouch = body.duck = body.brace = body.roll = body.tuck = body.tipx = body.tipy = body.hem = body.hemy = 0; }
// How far the legs turn for each step forward: fewer, longer strides as you speed up.
const stride = (v, id) => (1.55 - .27 * haste(v)) * (WAYS[id] ? WAYS[id].turn : 1), tip = (w, vy, turn) => { const m = clamp(Math.abs(vy) / 11, 0, 1); return w.lean * (1 - m) + (vy < 0 && w.rise ? w.rise : w.dive) * m + (w.sway || 0) * Math.sin(turn) * (1 - m); };
// A landing: knees bend for a moment, more after a long fall. A long fall taken at speed ends in a roll, which stops the moment the courier leaves the ground, so a jump is never late to show.
const ROLL = .44; function touch(S, power, time) { fell = { t: time, k: clamp((power - 5) / 13, 0, 1) }; if (power > 16 && (S.s || 0) > 9 && !Feel.calm && !lite) tumble = { t: time }; }
// A thing on a spring: k pulls it to where it should be, c stops it swinging for ever.
const spring = (i, to, dt, k, c) => { lag[i + 1] += ((to - lag[i]) * k - lag[i + 1] * c) * dt; return lag[i] += lag[i + 1] * dt; }; const hang = [0, 0, 0, 0, 0, 0, 0, 0], tug = (i, to, dt, k, c) => { hang[i + 1] += ((to - hang[i]) * k - hang[i + 1] * c) * dt; return hang[i] = clamp(hang[i] + hang[i + 1] * dt, -.6, .6); };
function react(S, dt, time, o) {
  const run = S.on >= 0, v = Math.abs(run ? S.s || 0 : S.vx || 0), vy = run ? 0 : S.vy || 0, h = Math.min(dt, .034), still = o.quiet && !S.rope;
  { const u = fell ? (time - fell.t) / .26 : 1; body.crouch = run && u >= 0 && u < 1 ? fell.k * Math.sin(Math.min(1, u * 1.35 + .28) * Math.PI) : 0; if (u >= 1) fell = null; }
  { const u = tumble ? (time - tumble.t) / ROLL : 1; if (u >= 1 || u < 0 || !run || o.quiet) { tumble = null; body.roll = body.tuck = 0; } else { const e = u * u * (3 - 2 * u); body.roll = e * TAU; body.tuck = Math.sin(Math.min(1, u * 1.12) * Math.PI); body.crouch = 0; } }
  { const u = miss ? (time - miss.t) / .42 : 1; body.duck = u >= 0 && u < 1 && !o.quiet ? miss.k * Math.sin(Math.pow(1 - u, 1.6) * Math.PI) * (Feel.calm ? .4 : 1) : 0; }
  { const T = root.Tempest, w = T && T.on && !o.quiet ? T.blow : 0; if (dt) body.brace += (w - body.brace) * Math.min(1, dt * 8); if (T && T.flash > .55) body.flash = Math.max(body.flash, (T.flash - .55) * 1.3); }
  if (h) for (let n = 0; n < 2; n++) { const q = h / 2, W = body.brace; body.tipx = tug(0, -clamp(v / 15, 0, 1.2) * .16 - W * .22, q, 190, 11); body.tipy = tug(2, clamp(vy / 15, -1, 1) * -.3 + Math.sin(time * (13 + v)) * (.02 + W * .07), q, 210, 10); body.hem = tug(4, -clamp(v / 15, 0, 1.2) * .22 - W * .2, q, 150, 11); body.hemy = tug(6, clamp(vy / 14, -1, 1) * -.32 - (run ? clamp(v / 15, 0, 1) * .07 : 0) + Math.sin(time * (11 + v * .8)) * (.025 + W * .06), q, 170, 10); }
}
function pose(S, dt, time, o) {
  const run = S.on >= 0, v = S.s || 0, q = o.quiet ? 0 : run ? haste(v) : Math.max(body.quick - dt * .5, haste(Math.abs(S.vx || v)) * .7), pull = dt && run ? clamp((v - was) / dt / 14, -1, 1) : 0; was = v;
  const lean = o.quiet || o.glide ? 0 : run ? .03 + q * .25 + (pull < 0 ? pull * .22 : pull * .08) + (o.slope < 0 ? -o.slope * .25 : -Math.min(.6, o.slope || 0) * .4) : S.vy < 0 ? .16 : .16 - clamp(S.vy / 16, 0, 1) * .34;
  if (dt) { body.quick += (q - body.quick) * Math.min(1, dt * 7); body.lean += (lean - body.lean) * Math.min(1, dt * 11); body.air += (clamp((S.vy || 0) / 13, -1, 1) - body.air) * Math.min(1, dt * 16); }
  if (body.way = WAYS[o.way] || null) { const k = S.ride || S.swing || o.glide || o.quiet ? 0 : 1; body.lean += (tip(body.way, S.on < 0 ? S.vy : 0, o.turn || 0) * k - body.lean) * Math.min(1, dt * 9); } body.flash = miss ? Math.max(0, 1 - (time - miss.t) / .16) * miss.k : 0; react(S, dt, time, o); return body;
}
// The scarf: a line of points dragged through the air. It streams out at speed, floats up when you drop, lags when you climb and goes where the wind goes.
const drift = []; function scarf(trail, nx, ny, S, dt, time, calm) {
  const n = 11, len = .32, v = Math.hypot(S.on >= 0 ? S.s || 0 : S.vx || 0, S.on >= 0 ? 0 : S.vy || 0), q = clamp(v / 15, 0, 1.2); let wx = -5 - q * 5, wy = 0;
  if (!trail.length) { for (let i = 0; i < n; i++) { trail.push([nx - i * len, ny]); drift[i] = [0, 0]; } } while (drift.length < trail.length) drift.push([0, 0]);
  const B = C && C.bucket && C.bucket[clamp(Math.floor(S.x / 8), 0, C.bucket.length - 1)]; for (const i of B ? B.winds.concat(B.drafts) : []) { const o = C.items[i]; if (S.x < o.x || S.x > o.x + o.w || S.y > o.y || S.y < o.y - o.h) continue; if (o.t === 'draft') { wx = 0; wy = -17; } else if (o.d > 0) wx = 15; else { wx = -17; wy = -7; } }
  if (body.brace > .02) { wx -= body.brace * 15; wy -= body.brace * 3; } const P = C && C.pieces[S.on >= 0 ? S.on : S.was], floor = P && P.ys && !P.bend ? P : null;
  const h = Math.min(dt, .034), amp = (calm ? .5 : 1) * (7 + q * 5), beat = 9 + q * 15; trail[0][0] = nx; trail[0][1] = ny;
  for (let i = 1; i < trail.length; i++) { const p = trail[i], a = trail[i - 1], d = drift[i], ox = p[0], oy = p[1], w = i / trail.length;
    if (h) { const k = Math.min(1, h * 9); d[0] += (wx - d[0]) * k; d[1] += (wy + Math.sin(time * beat - i * .72) * amp * (.2 + w) - d[1]) * k + 8 * h; p[0] += d[0] * h; p[1] += d[1] * h; }
    const dx = p[0] - a[0], dy = p[1] - a[1], L = Math.hypot(dx, dy) || 1; p[0] = a[0] + dx / L * len; p[1] = a[1] + dy / L * len; if (floor && p[0] > floor.x0 && p[0] < floor.x1) { const y = Core.surf(floor, p[0], S.x) - .16; const up = y - a[1]; if (p[1] > y && p[1] < y + 1.6 && Math.abs(up) < len) { p[1] = y; p[0] = a[0] + (dx < 0 ? -1 : 1) * Math.sqrt(len * len - up * up); } } if (h) { d[0] += (clamp((p[0] - ox) / h, -30, 30) - d[0]) * .2; d[1] += (clamp((p[1] - oy) / h, -30, 30) - d[1]) * .2; } }
}
// The scarf as cloth. It turns over as it ripples: narrow where it is edge on, and there the lining shows. The end is cut in a swallow's tail. Three fills, the same as the flat ribbon it replaces.
const X1 = new Float32Array(24), Y1 = new Float32Array(24), X2 = new Float32Array(24), Y2 = new Float32Array(24), TW = new Float32Array(24);
function cloth(g, pts, cols, time) {
  const n = Math.min(24, pts.length); if (n < 3) return; const q = body.quick, beat = 7 + q * 7;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = i / (n - 1), tw = Math.cos(time * beat - i * .62) * k + (1 - k), w = (.17 + .3 * Math.sin(Math.min(1, k * 1.25) * 1.7)) * (.42 + .58 * Math.abs(tw)), nx = -(b[1] - a[1]) / L * w, ny = (b[0] - a[0]) / L * w; TW[i] = tw; X1[i] = pts[i][0] + nx; Y1[i] = pts[i][1] + ny; X2[i] = pts[i][0] - nx; Y2[i] = pts[i][1] - ny; }
  const e = n - 1, c = pts[e], d = pts[e - 1], tx = c[0] - d[0], ty = c[1] - d[1], out = () => { g.beginPath(); g.moveTo(X1[0], Y1[0]); for (let i = 1; i < n; i++) g.lineTo(X1[i], Y1[i]); g.lineTo(X1[e] + tx * 1.5, Y1[e] + ty * 1.5); g.lineTo(c[0] + tx * .2, c[1] + ty * .2); g.lineTo(X2[e] + tx * 1.5, Y2[e] + ty * 1.5); for (let i = e; i >= 0; i--) g.lineTo(X2[i], Y2[i]); g.closePath(); };
  g.lineJoin = 'round'; out(); g.strokeStyle = A.CREAM; g.lineWidth = .24; g.stroke(); g.fillStyle = cols[0]; g.fill();
  // The lining, wherever the cloth has turned, and a stripe down the side that faces you.
  g.fillStyle = cols[1]; g.beginPath(); for (let i = 0; i < e; i++) { const f = (TW[i] + TW[i + 1]) / 2, s = f < -.12 ? 0 : .33; if (f > -.12 && f < .12) continue; const m = (A1, A2, j, u) => A1[j] + (A2[j] - A1[j]) * u; g.moveTo(m(X1, X2, i, s), m(Y1, Y2, i, s)); g.lineTo(m(X1, X2, i + 1, s), m(Y1, Y2, i + 1, s)); g.lineTo(m(X1, X2, i + 1, 1 - s), m(Y1, Y2, i + 1, 1 - s)); g.lineTo(m(X1, X2, i, 1 - s), m(Y1, Y2, i, 1 - s)); g.closePath(); } g.fill();
}
// Dust from each footfall, and at a sprint a little thrown up behind. `turn` is how far round the legs are; returns how many specks to add, none between footfalls.
function step(S, turn) { const n = Math.floor(turn / Math.PI + .5); if (n === foot) return 0; foot = n; return S.on >= 0 && S.s > 9.5 && S.mode === 'run' ? body.quick > .75 ? 2 : 1 : 0; }
// Lines of wind that hug the courier at a sprint: one stroke for all of them.
function gusts(g, x, y, time) {
  const a = clamp((body.quick - .72) * 3.2, 0, 1); if (a < .05 || lite) return; g.lineCap = 'round'; g.strokeStyle = '#ffffff'; g.lineWidth = .09; g.globalAlpha = a * .62; g.beginPath();
  for (let i = 0; i < 4; i++) { const u = (time * (2.1 + i * .23) + i * .37) % 1, X = x + 1.5 - u * 5.6, Y = y - .55 - i * .74, L = 1.5 * Math.sin(u * Math.PI) * (.7 + body.quick * .5); if (L < .15) continue; const lift = Math.sin(Math.min(1, u * 1.5) * Math.PI) * (i > 1 ? -.34 : .1); g.moveTo(X + L, Y + lift * .5); g.quadraticCurveTo(X + L * .5, Y + lift, X, Y + lift * .7); } g.stroke(); g.globalAlpha = 1;
}
// A near miss: a bright sliver between you and the thing you slipped past, on the side it was. k is how close it was, 1 for a thorn.
const SHARP = { bramble: 1, bell: 1, burr: 1, rocket: 1, rod: 1 }; function whisker(S, time, k = 1) { let best = null, near = 7; for (const o of C ? C.items : []) { if (!SHARP[o.t] || o.x < S.x - 7 || o.x > S.x + 3) continue; const oy = o.t === 'bramble' ? o.y - o.h * .7 : o.y, d = Math.hypot(o.x - S.x, oy - S.y + 1.2); if (d < near) { near = d; best = oy; } } miss = { t: time, k, up: best != null && best < S.y - 1.2 ? -1 : 1 }; }
function sliver(g, x, y, time, calm) {
  if (!miss) return; const u = (time - miss.t) / .42; if (u >= 1 || u < 0) { miss = null; return; } const e = 1 - (1 - u) * (1 - u), a = (1 - u) * miss.k, s = miss.up, cy = y - 1.3, R = 2.05 + e * .75; g.lineCap = 'round';
  // The sliver is a crescent: thick in the middle, nothing at its ends, sliding back along the body.
  const m = s * Math.PI / 2 + s * (.12 + e * .5), w = 1 - e * .2, T = .95 * (1 - u), P = (q, r) => [x + Math.cos(q) * r, cy + Math.sin(q) * r]; g.globalAlpha = Math.min(1, a * 1.6); for (const [c, o, i] of [['#ff6fae', 1, .1], ['#ffffff', .72, .34]]) { const p = P(m - w, R), n = P(m + w, R), far = R / Math.cos(w * .62); g.fillStyle = c; g.beginPath(); g.moveTo(...p); g.quadraticCurveTo(...P(m, far + T * o), ...n); g.quadraticCurveTo(...P(m, far - T * (1 - i)), ...p); g.fill(); }
  if (!calm && !lite) { g.strokeStyle = '#ffd3e6'; g.lineWidth = .13 * (1 - u) + .03; g.globalAlpha = a; g.beginPath(); for (let i = 0; i < 5; i++) { const q = m + (i - 2) * .36, r0 = R + .25 + e * 1.1, r1 = r0 + .85 * (1 - u); g.moveTo(x + Math.cos(q) * r0 - e * .8, cy + Math.sin(q) * r0); g.lineTo(x + Math.cos(q) * r1 - e * .8, cy + Math.sin(q) * r1); } g.stroke(); } g.globalAlpha = 1;
}
// Someone else on the road, a rival or your own best ride: only how fast they go, up or down and along, is known.
function other(v, vy, id, turn = 0) { const w = still.way = WAYS[id] || null; still.quick = haste(v); still.air = clamp(vy / 13, -1, 1); still.lean = w ? tip(w, vy, turn) : vy ? .05 : .03 + still.quick * .25; return still; }
// Their scarves, worked out afresh each picture from how they move.
const tail = []; function sash(g, x, y, v, vy, id, time, cols) { const w = WAYS[id]; if (!w || !w.tail || lite) return; const [n, swing, beat] = w.tail, d = Math.hypot(v, vy) || 1, ux = v > 1 ? -v / d : -.5, uy = v > 1 ? -vy / d : .85; tail.length = n; const nx = x - .15 + w.lean * .85, ny = y - 1.72; for (let i = 0; i < n; i++) { const k = i / n, q = Math.sin(time * beat - i * .75) * swing * k * 1.3, r = i * .33; tail[i] = [nx + ux * r - uy * q, ny + uy * r + ux * q + k * k * .35]; } A.ribbon(g, tail, cols); }

// ---- the arrival. `hit` is how many seconds until the music lands, so the fireworks land with it.
function arrive(hit, lights, cols, clean) { endT = 0; const n = 3 + lights + (clean ? 2 : 0), K = [cols[0], A.LIGHT, cols[1], '#5ff0d8', '#ff6fae', '#ffffff']; rockets = []; for (let i = 0; i < n; i++) rockets.push({ at: hit + (i < 3 ? i * .07 : .28 + (i - 3) * .24), x: [.5, .24, .78, .38, .66, .16, .86, .52, .3, .7, .46][i % 11], y: [.2, .3, .27, .13, .36, .17, .15, .33, .24, .2, .1][i % 11], c: K[i % 6], d: K[(i + 2) % 6], n: i < 3 ? 30 : 22, r: i ? .17 + (i * 37 % 7) * .012 : .27 }); paper = Array.from({ length: 44 }, (_, i) => ({ x: Math.random(), y: -Math.random() * .7 - .05, v: .22 + Math.random() * .2, c: K[i % 6], p: Math.random() * 6 })); return hit; }
function fireworks(g, W, H, dt, time, calm) {
  if (!rockets.length) return; endT += dt; const hit = rockets[0].at, R = Math.min(W, H * .75);
  for (const q of rockets) { const u = endT - q.at, X = q.x * W, Y = q.y * H; if (u < 0) { if (u > -.55) { const k = 1 + u / .55, y = H * .44 + (Y - H * .44) * (1 - (1 - k) * (1 - k)); g.strokeStyle = q.c; g.globalAlpha = .9; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, y); g.lineTo(X, y + 26 * (1 - k) + 6); g.stroke(); } continue; } if (u > 1.5) continue; const e = 1 - Math.pow(1 - Math.min(1, u / 1.1), 3), a = clamp(1.5 - u, 0, 1); if (u < .3) A.halo(g, X, Y, R * q.r * 1.7, q.c, (1 - u / .3) * (calm ? .3 : .8)); for (const [c, o, k] of [[q.c, 1, 0], [q.d, .6, .5]]) { g.strokeStyle = c; g.lineWidth = 1 + 2.4 * a; g.lineCap = 'round'; g.globalAlpha = a; g.beginPath(); for (let i = 0; i < q.n; i++) { const w = (i + k) / q.n * TAU, r1 = R * q.r * o * e, r0 = r1 * (.55 + .4 * Math.min(1, u)), dy = u * u * H * .035; g.moveTo(X + Math.cos(w) * r0, Y + Math.sin(w) * r0 + dy * .7); g.lineTo(X + Math.cos(w) * r1, Y + Math.sin(w) * r1 + dy); } g.stroke(); } }
  if (endT > hit) for (const q of paper) { const y = q.y + (endT - hit) * q.v * 1.8, w = Math.sin(time * 7 + q.p); if (y > 1.05 || y < -.05) continue; g.globalAlpha = .95; g.fillStyle = q.c; g.fillRect((q.x + Math.sin(time * 1.6 + q.p) * .03) * W, y * H, 7 * Math.abs(w) + 1.5, 9); }
  g.globalAlpha = 1;
}
const Feel = root.Feel = { calm: false, cloth, start, wake, land, ring, rise, pass, bend, haze, dome, curtains, windows, behind, road, life, crowd, front, arrive, fireworks, pose, stride, scarf, step, gusts, whisker, sliver, other, sash, WAYS, set lite(v) { lite = v; }, get lite() { return lite; }, get heat() { return heat; }, set heat(v) { heat = v; }, get ended() { return endT; }, count: () => ({ flocks: flocks.length, folk: folk.length }) };
})(globalThis);
