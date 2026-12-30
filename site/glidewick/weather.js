// Weather and light. In Wander the player picks the weather and the hour; the daily course has one weather for its date. Every other ride is left alone.
// Looks only: this file reads the courier and never writes to it, so no rule, time or recorded run can change.
(function (root) {
const A = root.Art, F = root.Feel, Core = root.Core, { mix, disc, poly, halo, canvas, rnd, LIGHT, CREAM, INK } = A, TAU = Math.PI * 2, clamp = Core.clamp, surf = Core.surf;
const Tp = root.Tempest, SKIES = ['clear', 'rain', 'snow', 'petals', 'mist', 'stars', 'storm'], HOURS = ['own', 'dawn', 'day', 'dusk', 'night'];
const NAMES = { clear: 'Clear', rain: 'Soft rain', snow: 'Snow', petals: ['Petals', 'Petals', 'Leaves', 'Seeds'], mist: 'Mist', stars: 'Starfall', storm: 'Storm', own: 'Its own', dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };
const LINE = { clear: 'Clear skies today.', rain: 'Soft rain today.', snow: 'Snow today.', petals: 'Something is drifting on the wind today.', mist: 'Mist on the road today.', stars: 'Stars are falling today.' };
const nameOf = (id, zone) => Array.isArray(NAMES[id]) ? NAMES[id][zone] || NAMES[id][0] : NAMES[id];
// What is saved is two words, such as "snow dusk". Anything else is clear weather at the course's own hour.
function read(v) { const q = typeof v === 'string' ? v.split(' ') : []; return [SKIES.includes(q[0]) ? q[0] : 'clear', HOURS.includes(q[1]) ? q[1] : 'own']; }
// The weather for a date: all six in every six days, in a new order each time, and never the same two days running.
function week(b) { const r = rnd(((b * 7919) % 100003 + 100003) % 100003 + 17), q = SKIES.slice(0, 6); r(); r(); for (let i = 5; i > 0; i--) { const j = r() * (i + 1) | 0, a = q[i]; q[i] = q[j]; q[j] = a; } return q; }
function day(n) { n = Math.floor(n) || 0; const b = Math.floor(n / 6), i = n - b * 6, q = week(b); if (q[0] === week(b - 1)[5]) { const a = q[0]; q[0] = q[1]; q[1] = a; } return q[i] + ' own'; }

// ---- the hour: a new set of colours made from the course's own, so every place still looks like itself
const PAL = {
  dawn: { sky: ['#4560b4', '#a88fd6', '#ffb2a6', '#ffe9bd'], own: .24, sun: [.5, 66, '#fff4d2'], far: ['#e0a9bc', '#a57fb8', '#665aa2'], mist: '#ffdccb', tone: '#ffbfa4', k: .1, late: ['#5b93e2', '#ffc6b4', '#fff2c6'] },
  day: { sky: ['#1f78e0', '#58b0f7', '#b4e4ff', '#f5fdff'], own: .16, sun: [.17, 54, '#fffdf0'], far: ['#c4e4fb', '#8dc0ec', '#5c96d6'], mist: '#f4fcff', tone: '#ffffff', k: .05, late: ['#2c84e8', '#92d2ff', '#fff8e0'] },
  dusk: { sky: ['#261f66', '#86409a', '#f06f64', '#ffc873'], own: .22, sun: [.54, 84, '#ffe4a4'], far: ['#b9527f', '#763275', '#401b58'], mist: '#ffb08a', tone: '#5a2068', k: .16, late: ['#1a1552', '#5f2f94', '#ff8e60'] },
  night: { sky: ['#060b2e', '#10225a', '#264684', '#5279ad'], own: .16, sun: [.2, 20, '#eef6ff'], far: ['#35558c', '#223d72', '#142750'], mist: '#7f9aca', tone: '#0d1440', k: .36, late: ['#081040', '#184070', '#5aa2b4'] }
};
const lum = c => (parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5, 7), 16) * .11) / 255;
// Every weather has its own light too. `veil` is laid over the sky (top, middle, low, how much) and `far` over the distant islands.
const AIR = {
  rain: { veil: ['#3c5478', '#7d99b8', '#cfe0e6'], a: .66, far: [.5, .34, .16], mist: ['#b9cbd8', .55] },
  snow: { veil: ['#6d8ac6', '#aec6ea', '#f3f8ff'], a: .6, far: [.42, .26, .1], mist: ['#eef5ff', .6] },
  petals: { veil: null, a: 0, far: [0, 0, 0], mist: ['#ffffff', 0] },
  mist: { veil: ['#8fa3c0', '#c6d3e0', '#f2f4f0'], a: .7, far: [.8, .6, .36], mist: ['#eaf0f2', .5] },
  stars: { veil: ['#0a0c3c', '#2a2a80', '#7a5ac0'], a: .72, far: [.24, .16, .1], mist: ['#a99be8', .3] },
  clear: { veil: null, a: 0, far: [0, 0, 0], mist: ['#ffffff', 0] }
};
const DIM = { own: null, dawn: ['#ffb8ae', .24], day: null, dusk: ['#6c3a7c', .42], night: ['#0c1644', .68] };
let tint = '#ffffff', sky = 'clear', wet = false, hour = 'own', on = false, calm = false, theme = 0, zone = 0, t = null, ink = {}, C = null, cold = false, black = false;
const dim = c => { const d = DIM[hour] || (t && (t.stars || lum(t.sky[2]) < .3) ? [t.sky[1], .42] : null); return d ? mix(c, d[0], d[1]) : c; };

function palette(base) {
  if (sky === 'storm') { const V = Tp.LOOK[base / 6 | 0]; AIR.storm = { veil: V.veil, a: .92, far: [.46, .28, .08], mist: [V.veil[1], .5] }; } const o = A.th(black ? base + 100 : base), n = Object.assign({}, o), P = PAL[hour];
  if (P) {
    const g = (c, k = P.k) => mix(c, P.tone, k); n.sky = P.sky.map((c, i) => mix(c, o.sky[i], P.own)); n.sun = [o.sun[0], P.sun[0], P.sun[1], P.sun[2]]; n.far = P.far.map((c, i) => mix(c, o.far[i], .3)); n.mist = mix(P.mist, o.mist, .15);
    n.grass = g(o.grass, P.k * .8); n.lip = g(o.lip, hour === 'night' ? .12 : .02); n.soil = g(o.soil); n.deep = g(o.deep); n.leaf = o.leaf.map(c => g(c)); n.stars = hour === 'night' ? 1 : 0; n.pale = hour === 'day' ? 1 : 0; if (hour === 'night') n.night = 1; if (hour === 'dawn' || hour === 'day') delete n.aurora;
  }
  t = n; const W = AIR[sky]; if (W.mist[1]) n.mist = mix(n.mist, dim(W.mist[0]), W.mist[1]);
  if (sky === 'storm') n.storm = 1; if (wet) { n.soil = mix(n.soil, '#16233f', .16); n.deep = mix(n.deep, '#101a34', .16); n.leaf = n.leaf.map(c => mix(c, '#2c5a78', .14)); }
  if (sky === 'snow') { n.leaf = n.leaf.map(c => mix(c, dim('#dcebff'), .2)); n.grass = mix(n.grass, dim('#dcebff'), .3); }
  if (sky === 'stars') n.stars = 1;
  if (W.a && sky !== 'stars' && sky !== 'storm' && hour !== 'dusk' && hour !== 'night' && lum(n.sky[2]) > .45) n.pale = 1; // sparks turn orange, so they stand out on a pale sky
  return n;
}
// A course wearing other colours. The road, its things and its rules are the very same objects.
function begin(course, choice, save) {
  [sky, hour] = read(choice); wet = sky === 'rain' || sky === 'storm'; if (Tp) Tp.stop(); on = !!choice && !(sky === 'clear' && hour === 'own'); if (choice && course.show) course = Object.assign({}, course, { show: null }); C = course; if (!on) return course; calm = !!(save && save.calm);
  const base = course.theme % 100; zone = base / 6 | 0; black = hour === 'own' && course.theme >= 100; theme = (black ? 11000 : 1000) + SKIES.indexOf(sky) * 1000 + HOURS.indexOf(hour) * 100 + base; if (!A.special[theme]) A.special[theme] = palette(base); t = A.special[theme]; C = Object.assign({}, course, { theme }); if (sky === 'storm') Tp.begin(zone, dim, hour === 'night' || black);
  cold = sky === 'snow' || sky === 'mist' || hour === 'dawn' || hour === 'night'; colours(); far3(); reset(); lay(); return C;
}

// ---- painted once: the sheets far away, the plants, the sky
const paint = (c, f) => { const g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); f(g); g.restore(); };
// Snow lies on whatever faces up: a shape, less the same shape moved down.
function frost(c, deep, col) { const q = canvas(c.width, c.height); paint(q, g => { g.drawImage(c, 0, 0); g.globalCompositeOperation = 'destination-out'; for (const k of [.4, .7, 1]) g.drawImage(c, 0, deep * k); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); }); paint(c, g => { g.globalAlpha = .95; g.drawImage(q, 0, 0); }); q.width = 1; }
function far3() {
  const W = AIR[sky]; for (let n = 0; n < 3; n++) { const L = A.layer(theme, n); if (L.worn) continue; L.worn = 1; if (sky === 'snow') frost(L, [5, 8, 12][n], mix(dim('#ffffff'), t.mist, .3 - n * .12));
    if (W.far[n]) paint(L, g => { const q = g.createLinearGradient(0, 0, 0, L.height), c = mix(t.mist, dim(W.veil[1]), sky === 'stars' ? .8 : .35); q.addColorStop(0, c + hex(W.far[n] * .7)); q.addColorStop(.75, c + hex(W.far[n])); q.addColorStop(1, c + hex(Math.min(1, W.far[n] * 1.2))); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, L.width, L.height); }); }
  if (sky === 'snow') for (let k = 0; k < 5; k++) { const P = A.plant(theme, k); if (!P.worn) { P.worn = 1; frost(P, 13, dim('#ffffff')); } }
}
const hex = a => Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');
// Clouds, stars and beams that belong to the sky itself.
const veils = {}; function veil(W, H) {
  const key = theme + ':' + W + 'x' + H; if (veils.key === key) return veils.c; const c = veils.c && veils.c.width === Math.round(W) && veils.c.height === Math.round(H) ? veils.c : canvas(W, H), V = AIR[sky], r = rnd(theme % 997 + 5), u = H / 390;
  paint(c, g => { g.clearRect(0, 0, W, H);
    if (V.veil) { const q = g.createLinearGradient(0, 0, 0, H), T = V.veil.map(dim); q.addColorStop(0, T[0] + hex(V.a)); q.addColorStop(.42, T[1] + hex(V.a * (sky === 'stars' ? .7 : .95))); q.addColorStop(.85, T[2] + hex(V.a * (sky === 'stars' ? .12 : .7))); g.fillStyle = q; g.fillRect(0, 0, W, H); }
    // Soft clouds: a pale top and a darker belly, thinner as they come down the sky.
    if (sky === 'rain' || sky === 'snow') for (let k = 0; k < 3; k++) { const pale = soft(mix(dim(V.veil[1]), dim('#ffffff'), .35 + k * .1), 64, .3), belly = soft(mix(dim(V.veil[0]), dim('#ffffff'), sky === 'snow' ? .3 : .02), 64, .2), n = 7 - k; for (let i = 0; i <= n; i++) { const x = (i + r() * .8 - .4) / n * W, y = H * (.02 + k * .1 + r() * .05), w = (95 + r() * 80) * u * (1 - k * .16); g.globalAlpha = .6 - k * .12; g.drawImage(belly, x - w, y - w * .36, w * 2, w * .8); g.globalAlpha = .5 - k * .1; for (const [a, b, q] of [[-.4, -.1, .5], [.12, -.2, .62], [.55, -.06, .42]]) g.drawImage(pale, x + a * w - q * w, y + b * w - q * w * .42, q * w * 2, q * w * .84); } }
    if (sky === 'stars') { for (let i = 0; i < 130; i++) { const y = Math.pow(r(), 1.5) * H * .72; g.globalAlpha = (.35 + r() * .65) * (1 - y / H); disc(g, r() * W, y, (.5 + r() * 1.1) * u, i % 5 ? '#ffffff' : '#cfe0ff'); } g.globalAlpha = .1; for (let i = 0; i < 26; i++) { const x = i / 25 * W; halo(g, x, H * (.34 - x / W * .22) + (r() - .5) * 40 * u, (60 + r() * 50) * u, '#b9a8ff', 1); } }
    if (sky === 'clear' && (hour === 'dawn' || hour === 'dusk')) { const X = t.sun[0] * W, Y = H * (hour === 'dawn' ? .56 : .48); g.fillStyle = hour === 'dawn' ? '#fff3cf' : '#ffd9a0'; for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + .5) / 9 * Math.PI, w = .05 + r() * .05; g.globalAlpha = .05 + r() * .05; poly(g, [[X, Y], [X + Math.cos(a - w) * W, Y + Math.sin(a - w) * W], [X + Math.cos(a + w) * W, Y + Math.sin(a + w) * W]]); } }
    if (sky === 'storm') Tp.still(g, W, H);
    // The sun or moon still shows, soft, through whatever is in the way.
    if (V.veil && sky !== 'stars') halo(g, t.sun[0] * W, Math.min(.6, t.sun[1]) * H, 120 * u, t.sun[3], .5);
  }); veils.key = key; return veils.c = c;
}
// The two places art.js asks for the sky. Without weather they answer exactly as before.
const LOW = new Set([0, 5, 6, 9, 11, 17]), dome0 = F.dome, haze0 = F.haze, curtains0 = F.curtains, now = {};
F.dome = (W, H, prog) => {
  if (!on) return dome0(W, H, prog); const at = Math.round(prog * 110) / 110, key = theme + ':' + W + 'x' + H; if (now.key === key && now.at === at) return now.c; if (!now.c || now.c.width !== Math.round(W) || now.c.height !== Math.round(H)) now.c = canvas(W, H); now.key = key; now.at = at;
  paint(now.c, g => { const P = PAL[hour] || (black ? { late: ['#04123c', '#0c4a5c', '#49c79f'] } : null);
    if (!P) g.drawImage(dome0(W, H, at), 0, 0); else { const T = H * 1.2, y0 = Math.round(-.2 * H * (hour === 'dusk' ? 1 - at : hour === 'day' ? .5 : at)), a = clamp((at - .08) * 1.1, 0, 1) * .6; g.drawImage(A.sky(theme, W, Math.round(T)), 0, y0); if (a > .01) { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, P.late[0]); q.addColorStop(.42, P.late[1]); q.addColorStop(.85, P.late[2]); g.globalAlpha = a; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalAlpha = 1; const [sx, sy, sr, sc] = t.sun, R = Math.min(sr * W / 390, T * .14); halo(g, sx * W, sy * T + y0, R * 2.6, sc, a * .8); disc(g, sx * W, sy * T + y0, R, sc); } }
    g.drawImage(veil(W, H), 0, 0); const e = { rain: .22, storm: .1, snow: .4, mist: .45, stars: .85 }[sky]; if (e) { const [sx, sy, sr, sc] = t.sun, T = H * 1.2, R = Math.min(sr * W / 390, T * .14), y = sy * T + (P ? Math.round(-.2 * H * (hour === 'dusk' ? 1 - at : hour === 'day' ? .5 : at)) : -.2 * H * (LOW.has(theme % 100) ? at : 1 - at)); g.globalAlpha = e; disc(g, sx * W, y, R, sc); } }); return now.c;
};
F.haze = (L, n, prog) => on && (hour !== 'own' || black) ? L : haze0(L, n, prog);
F.curtains = (g, W, H, time, cols, more) => { if (on && sky === 'stars') meteors(g, W, H, time); if (on && sky === 'storm') Tp.sky(g, W, H, t.style === 'trunks'); else curtains0(g, W, H, time, cols, more); };

// ---- small pictures, made once and stamped many times
const PET = [[['#ffc4d8', '#ffe6ee'], ['#ffffff', '#ffd6e4'], ['#f39ac0', '#ffd0e2'], ['#a8d86a', '#dcf5a4']], [['#d6f6ff', '#ffffff'], ['#ffd0ea', '#ffffff'], ['#a9d8ff', '#eafaff'], ['#e2d4ff', '#ffffff']], [['#e08a4a', '#ffc890'], ['#c96a3a', '#f0a878'], ['#e8c070', '#fff0c0'], ['#7fc9b4', '#c8f2e4']], [['#e8fff0', '#ffffff'], ['#c8f4ff', '#ffffff'], ['#ffd8f0', '#ffffff'], ['#d8d0ff', '#ffffff']], [['#5fae3c', '#b8e86a'], ['#e8a83a', '#ffe08a'], ['#2f8f5a', '#8fd67a'], ['#d8663a', '#ffb070']]];
const pics = {}, PX = 48;
// Eight turns of a petal in four colours, like frames of a film. Seeds float under a tuft instead.
function petalSheet(z, soft) {
  const key = 'petal' + z + soft; if (pics[key]) return pics[key]; const c = canvas(PX * 8, PX * 4); paint(c, g => { for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, [m, l] = PET[z][j]; g.save(); g.translate((i + .5) * PX, (j + .5) * PX); if (soft) g.filter = 'blur(3px)';
    if (z === 3) { g.rotate(Math.sin(a) * .5); g.strokeStyle = m; g.lineWidth = 1.7; g.lineCap = 'round'; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(0, 2); g.lineTo(k * 4.2, -14 + Math.abs(k) * 2.2); g.stroke(); disc(g, k * 4.2, -14 + Math.abs(k) * 2.2, 1.7, l); } g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 13); g.stroke(); disc(g, 0, 14, 2.6, l); }
    else { g.rotate(a * .5 + j); g.scale(1, .28 + .72 * Math.abs(Math.cos(a))); const L = z === 2 ? 17 : 15, w = z === 1 ? 9 : 12; g.fillStyle = m; g.beginPath(); g.moveTo(-L, 0); if (z === 1) { g.lineTo(-2, -w); g.lineTo(L, -2); g.lineTo(3, w * .8); } else { g.bezierCurveTo(-L * .5, -w * 1.3, L * .7, -w * 1.2, L, 0); g.bezierCurveTo(L * .7, w * 1.1, -L * .5, w, -L, 0); } g.fill(); g.fillStyle = l; g.beginPath(); g.moveTo(-L, 0); if (z === 1) { g.lineTo(-2, -w); g.lineTo(3, w * .1); } else { g.bezierCurveTo(-L * .5, -w * 1.3, L * .7, -w * 1.2, L, 0); g.quadraticCurveTo(0, -w * .3, -L, 0); } g.fill(); if (z === 2) { g.strokeStyle = m; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L * .8, -1); g.stroke(); } }
    g.restore(); } }); return pics[key] = c;
}
function soft(col, r, core) { const key = 'soft' + col + r + core; if (pics[key]) return pics[key]; const c = canvas(r * 2, r * 2); paint(c, g => { const q = g.createRadialGradient(r, r, 0, r, r, r); q.addColorStop(0, col + 'ff'); q.addColorStop(core, col + 'e0'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); }); return pics[key] = c; }
function glint(col) { const key = 'glint' + col; if (pics[key]) return pics[key]; const c = canvas(40, 40); paint(c, g => { g.translate(20, 20); g.drawImage(soft(col, 16, .1), -13, -13, 26, 26); g.fillStyle = '#ffffff'; for (const [a, b] of [[19, 1.5], [1.5, 19]]) { g.beginPath(); g.moveTo(-a, 0); g.quadraticCurveTo(0, 0, 0, -b); g.quadraticCurveTo(0, 0, a, 0); g.quadraticCurveTo(0, 0, 0, b); g.quadraticCurveTo(0, 0, -a, 0); g.fill(); } disc(g, 0, 0, 2.6, '#ffffff'); }); return pics[key] = c; }
function tail() { if (pics.tail) return pics.tail; const c = canvas(256, 20); paint(c, g => { const q = g.createLinearGradient(0, 0, 250, 0); q.addColorStop(0, '#bcd0ff00'); q.addColorStop(.6, '#cfdcff66'); q.addColorStop(1, '#ffffffff'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 10); g.lineTo(244, 7.6); g.arc(246, 10, 2.8, -1.5, 1.5); g.lineTo(0, 10); g.fill(); g.drawImage(soft('#dfe8ff', 10, .2), 236, 0); }); return pics.tail = c; }
function fogSheet(W, H, col) { const key = W + 'x' + H + col; if (pics.fogKey === key) return pics.fog; const c = canvas(W, H), r = rnd(31), puff = soft(col, 64, .05); paint(c, g => { for (let i = 0; i < 40; i++) { const x = (i + r()) / 40 * W, w = H * (.9 + r() * 1.6), h = H * (.26 + r() * .18), y = H * (.5 + (r() - .5) * .1); g.globalAlpha = .3 + r() * .25; for (const o of [-W, 0, W]) if (x + o > -w && x + o < W + w) g.drawImage(puff, x + o - w, y - h, w * 2, h * 2); } }); pics.fogKey = key; return pics.fog = c; }

function colours() {
  if (sky === 'storm') tint = mix(Tp.look.drop, dim(Tp.look.drop), .3); blown = gale = 0;
  const dark = lum(t.sky[2]) < .42; ink = { drop: dim('#f2faff'), fly: dark ? '#cfe6ff' : '#ffffff', snow: mix('#ffffff', dim('#ffffff'), .55), cap: mix('#ffffff', dim('#ffffff'), hour === 'night' ? .46 : .38), shade: mix(dim('#a8c0e8'), t.sky[1], .22), print: mix(dim('#7f9cd4'), t.sky[0], .25), water: mix(mix(t.sky[1], '#8fc8ee', .4), dim('#ffffff'), hour === 'night' ? .1 : .3), wet: mix(t.deep, t.sky[1], .3), puff: mix('#ffffff', t.mist, .3), fog: mix(t.mist, '#ffffff', hour === 'night' ? .05 : .4), glow: hour === 'night' || hour === 'dusk' ? '#ffe9a0' : '#ffffff' };
}

// ---- where everything is. Falling things have no memory: a place in the air is worked out from a seed, the time and how far the view has moved.
const N = 160, rx = new Float32Array(N), ry = new Float32Array(N), rz = new Float32Array(N), rp = new Float32Array(N); { const r = rnd(77); for (let i = 0; i < N; i++) { rx[i] = r(); ry[i] = r(); rz[i] = r(); rp[i] = r() * TAU; } }
const M = 56, bx = new Float32Array(M), by = new Float32Array(M), bu = new Float32Array(M), bv = new Float32Array(M), bt = new Float32Array(M).fill(9), bf = new Float32Array(M), bk = new Uint8Array(M); let bn = 0; // drops, flakes and sparks thrown up by the courier
const K = 26, sx = new Float32Array(K), sy = new Float32Array(K), st = new Float32Array(K).fill(9); let sn = 0; // splashes
const Q = 44, fx = new Float32Array(Q), fp = new Int16Array(Q).fill(-1), ft = new Float32Array(Q); let fn = 0; // footprints
const B = 7, px = new Float32Array(B), py = new Float32Array(B), pv = new Float32Array(B), pt = new Float32Array(B).fill(9); let pn = 0; // breath
const G = 256, gone = new Float32Array(G); // petals lifted off the road as you pass
let blown = 0, gale = 0; // how far, and how hard, the gusts of a storm have pushed the rain
let pool = new Float32Array(0), poolP = new Int16Array(0), caps = [], solid = [], lastT = 0, dt = 0, gx = 0, gy = 0, camX = 0, camY = 0, speed = 0, stepX = 0, dripT = 0, breathT = 1, splashT = 0, lastX = 0, foot = 0, inPool = -1, x0 = 0, y0 = 0, x1 = 0, y1 = 0, near = 1;
function reset() { bt.fill(9); st.fill(9); fp.fill(-1); pt.fill(9); gone.fill(0); lastT = -1; gx = gy = 0; camX = 1e9; speed = 0; breathT = .6; inPool = -1; lastX = stepX = 1e9; }
const throwUp = (x, y, u, v, k, floor) => { bf[bn] = floor; bx[bn] = x; by[bn] = y; bu[bn] = u; bv[bn] = v; bt[bn] = 0; bk[bn] = k; bn = (bn + 1) % M; };
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// Snow on the road and puddles, worked out once a ride. Roads that come and go, crack or carry you are left bare, so they never look like something else.
function lay() {
  caps = []; const P = [], I = []; solid = C.pieces.map(p => !p.ink && !p.need && !p.rung && !p.hand && !p.arm && !p.stag && !(p.look && p.look !== 'ray' && p.look !== 'bough') && !p.bend && !!p.ys && p.x1 - p.x0 > 1.5);
  C.pieces.forEach((p, i) => { if (!solid[i]) return;
    if (sky === 'snow') { const q = new Path2D(), n = p.ys.length, e = j => Math.min(1, Math.min(j, n - 1 - j) / 3), thin = p.look === 'bough' ? .5 : 1; q.moveTo(p.x0 - .1, p.ys[0] + .1); for (let j = 0; j < n; j++) q.lineTo(p.x0 + j * .5, p.ys[j] - (.04 + (.09 + .09 * Math.sin(j * .83 + i) * Math.sin(j * .31)) * e(j)) * thin); q.lineTo(p.x1 + .1, p.ys[n - 1] + .1); for (let j = n - 1; j > 0; j -= 3) { const k = Math.max(0, j - 3), m = Math.max(0, j - 1.5), d = (.34 + hash(i * 31 + j) * .5) * thin; q.quadraticCurveTo(p.x0 + m * .5, p.ys[m | 0] + d * 1.5, p.x0 + k * .5, p.ys[k] + .16 * thin); } q.closePath(); caps[i] = q; }
    if (wet && p.main && !p.lift && !p.frail && !p.look) for (let x = p.x0 + 4; x < p.x1 - 4; x += 6 + hash(x) * 8) { let flat = Math.abs(p.ys[Math.min(p.ys.length - 1, (x - p.x0 + 1.6) * 2 | 0)] - p.ys[Math.max(0, (x - p.x0 - 1.6) * 2 | 0)]) < .3; if (flat) for (const o of C.items) if (o.x > x - 3.4 && o.x < x + 3.4 && o.t !== 'mote' && o.t !== 'light' && o.t !== 'calm') { flat = false; break; } if (flat) { P.push(x); I.push(i); } }
  }); pool = Float32Array.from(P); poolP = Int16Array.from(I);
}
// The road under a point: the highest one there, or -1.
let hitY = 0; function under(S, x) { let best = -1; hitY = 1e9; for (let i = 0; i < solid.length; i++) { const p = C.pieces[i]; if (!solid[i] || p.x0 > x || p.x1 < x || S.broke[i]) continue; const y = surf(p, x, S.x); if (y < hitY) { hitY = y; best = i; } } return best; }

// ---- each frame, behind the road
const wrap = (v, w) => ((v % w) + w) % w, few = n => F.lite ? Math.ceil(n * .34) : n;
function streaks(g, a, b, W, H, time, fall, par, len, lean, clear) {
  g.beginPath(); for (let i = a; i < b; i++) { const L = len * (.7 + rz[i] * .6), x = wrap(rx[i] * (W + 160) - gx * par + time * lean * Math.abs(fall) - blown * par, W + 160) - 80, y = wrap(ry[i] * (H + 120) + time * fall * (.85 + rz[i] * .3) - gy * par, H + 120) - 60; if (clear && x > x0 - 20 && x < x1 + L * .7 + speed * L * .05 * par && y > y0 - L - 4 && y < y1 + 4) continue; const k = lean - speed * .035 * par - gale; if (calm) { g.moveTo(x, y); g.lineTo(x, y + 3.4); } else { g.moveTo(x, y); g.lineTo(x + k * L, y + L); } } g.stroke();
}
// How much a thing in front of the road may show: nothing across the next stretch of road.
function edge(x, y) { const d = Math.max(x0 - x, x - x1, y0 - y, y - y1); return d <= 0 ? 0 : d > 70 ? 1 : d / 70; }
function far(g, W, H, cam, s, time, S) {
  if (!on) return; dt = lastT < 0 ? 0 : clamp(time - lastT, 0, .05); lastT = time; const X = cam.x * s, dx = (cam.x - camX) * s, dy = (cam.y - camY) * s; if (Math.abs(cam.x - camX) < 6) { gx += dx; gy += clamp(dy, -40, 40); } camX = cam.x; camY = cam.y; speed += ((S.mode === 'run' ? clamp(S.vx, 0, 22) * (dx ? 1 : 0) : 0) - speed) * Math.min(1, dt * 3);
  // The stretch of screen where the next second and a bit of road is.
  x0 = (S.x - 2.5 - cam.x) * s; x1 = (S.x + 15 - cam.x) * s; y0 = H * .56 + (S.y - 8 - cam.y) * s; y1 = H * .56 + (S.y + 7 - cam.y) * s;
  const u = H / 390, slow = calm ? .4 : 1; g.lineCap = 'round';
  if (sky === 'storm') { const R = Tp.look; Tp.among(g, W, H); g.lineCap = 'round'; Tp.pass(dt, calm); gale = Tp.blow * (calm ? .3 : 1.5); blown += Tp.blow * 1500 * u * dt; g.strokeStyle = tint; g.globalAlpha = .5; g.lineWidth = 1.2 * u * R.thick; streaks(g, 0, few(48), W, H, time, 380 * u * slow * R.fall, .18, 15 * u * R.len, R.lean); g.globalAlpha = .72; g.lineWidth = 1.8 * u * R.thick; streaks(g, 70, 70 + few(28), W, H, time, 620 * u * slow * R.fall, .5, 27 * u * R.len, R.lean - .03);
    if (R.leaves && !F.lite) drift(g, petalSheet(4, ''), 110, 119, W, H, time + blown / 260, .5, 11 * u, 150, .95, slow); if (R.embers && !F.lite) { const im = soft('#ffb45a', 16, .2); for (let i = 122; i < 132; i++) { const x = wrap(rx[i] * (W + 40) - gx * .4 - time * 40 * slow - blown * .4, W + 40) - 20, y = wrap(ry[i] * (H + 40) - time * (50 + rz[i] * 60) * u * slow - gy * .4, H + 40) - 20, r = (2.5 + rz[i] * 3) * u; g.globalAlpha = .4 + .5 * Math.abs(Math.sin(time * 3 + rp[i])); g.drawImage(im, x - r, y - r, r * 2, r * 2); } } }
  else if (sky === 'rain') { g.strokeStyle = ink.fly; g.globalAlpha = .46; g.lineWidth = 1.1 * u; streaks(g, 0, few(78), W, H, time, 330 * u * slow, .18, 15 * u, -.14); g.globalAlpha = .62; g.lineWidth = 1.6 * u; streaks(g, 78, 78 + few(56), W, H, time, 520 * u * slow, .5, 25 * u, -.16); }
  else if (sky === 'snow') { g.fillStyle = ink.snow; g.globalAlpha = .75; for (let i = 0, n = few(90); i < n; i++) { const v = 26 + rz[i] * 22, x = wrap(rx[i] * (W + 40) - gx * .16 - time * 9 * slow + Math.sin(time * .7 * slow + rp[i]) * 9 * u, W + 40) - 20, y = wrap(ry[i] * (H + 30) + time * v * u * slow - gy * .16, H + 30) - 15, r = (1.1 + rz[i] * 1.3) * u; g.fillRect(x, y, r, r); } const im = soft('#ffffff', 16, .45); for (let i = 90, n = 90 + few(52); i < n; i++) { const x = wrap(rx[i] * (W + 60) - gx * .5 - time * 20 * slow + Math.sin(time * 1.1 * slow + rp[i]) * 16 * u, W + 60) - 30, y = wrap(ry[i] * (H + 40) + time * (52 + rz[i] * 34) * u * slow - gy * .5, H + 40) - 20, r = (2.4 + rz[i] * 3) * u; g.globalAlpha = .6 + rz[i] * .4; g.drawImage(im, x - r, y - r, r * 2, r * 2); } }
  else if (sky === 'petals') { const im = petalSheet(zone, ''); drift(g, im, 0, few(40), W, H, time, .16, 8.5 * u, 26, .62, slow); drift(g, im, 40, 40 + few(34), W, H, time, .48, 14.5 * u, 44, .92, slow); }
  else if (sky === 'mist') { fog(g, W, H, .38, .1, 6 * slow, time, .75); if (!F.lite) fog(g, W, H, .6, .26, 11 * slow, time, .85); dust(g, W, H, time, 14, .55, slow); }
  else if (sky === 'stars') { dust(g, W, H, time, few(34), 1, slow); }
  else if (hour === 'dusk' || hour === 'night') fireflies(g, W, H, time, few(13), u, slow); else dust(g, W, H, time, few(16), .7, slow);
  g.globalAlpha = 1;
}
function drift(g, im, a, b, W, H, time, par, size, v, alpha, slow, clear) {
  for (let i = a; i < b; i++) { const k = time * slow, x = wrap(rx[i] * (W + 80) - gx * par - k * v * (.9 + rz[i] * .5) + Math.sin(k * (.8 + rz[i] * .5) + rp[i]) * size * 2.6, W + 80) - 40, y = wrap(ry[i] * (H + 60) + k * v * (.55 + rz[i] * .35) + Math.sin(k * 1.7 + rp[i] * 2) * size * .8 - gy * par, H + 60) - 30, e = clear ? edge(x, y) : 1; if (e < .03) continue; const f = (k * (zone === 3 ? 2 : 5 + rz[i] * 4) + rp[i] * 8 | 0) & 7, r = size * (.7 + rz[i] * .6); g.globalAlpha = alpha * e; g.drawImage(im, f * PX, (i & 3) * PX, PX, PX, x - r, y - r, r * 2, r * 2); }
}
function fog(g, W, H, at, par, v, time, a) { const px = g.canvas.width / W, h = Math.round(H * .3 * px), w = Math.round(W * 1.25 * px), im = fogSheet(w, h, ink.fog), k = 1 / px; g.globalAlpha = a; for (let x = -Math.round(wrap((gx * par + time * v) * px + at * 900, w)); x < W * px; x += w) g.drawImage(im, x * k, Math.round((H * at - gy * par * .2) * px) * k, w * k, h * k); }
function dust(g, W, H, time, n, a, slow) { const im = glint(sky === 'stars' ? '#cdbcff' : '#ffffff'), u = H / 390, v = sky === 'stars' ? 30 : -7; for (let i = 0; i < n; i++) { const par = .14 + (i % 3) * .16, x = wrap(rx[i] * (W + 40) - gx * par - time * 8 * slow + Math.sin(time * .6 * slow + rp[i]) * 14, W + 40) - 20, y = wrap(ry[i] * (H + 40) + time * v * (.6 + rz[i]) * u * slow - gy * par, H + 40) - 20, tw = .5 + .5 * Math.sin(time * (1.2 + rz[i] * 1.6) + rp[i]), r = (3 + (i % 3) * 2.4) * u * (.75 + tw * .4); g.globalAlpha = a * (.2 + tw * .75); g.drawImage(im, x - r, y - r, r * 2, r * 2); } }
function fireflies(g, W, H, time, n, u, slow) { const im = soft('#e8ff9a', 16, .12); for (let i = 0; i < n; i++) { const par = .14 + (i % 3) * .14, x = wrap(rx[i] * (W + 60) - gx * par + Math.sin(time * .5 * slow + rp[i]) * 30, W + 60) - 30, y = H * (.3 + ry[i] * .55) + Math.sin(time * .8 * slow + rp[i] * 3) * 16 * u - wrap(gy * par, 1), tw = Math.max(0, Math.sin(time * (1 + rz[i]) + rp[i])), r = (6 + (i % 3) * 3) * u; g.globalAlpha = .15 + tw * .8; g.drawImage(im, x - r, y - r, r * 2, r * 2); } }
// Falling stars, high up behind every island. In calm motion they only twinkle.
function meteors(g, W, H, time) {
  const u = H / 390, im = glint('#cfd8ff'); for (let i = 0; i < few(12); i++) { const tw = .5 + .5 * Math.sin(time * (.9 + rz[i]) + rp[i]), r = (4 + rz[i] * 5) * u * (.7 + tw * .5); g.globalAlpha = .3 + tw * .7; g.drawImage(im, rx[i] * W - r, ry[i] * H * .42 - r, r * 2, r * 2); }
  if (!calm) for (let i = 0; i < (F.lite ? 1 : 4); i++) { const T = 3.1 + i * 1.1, q = time / T + i * .31, n = Math.floor(q), k = (q - n) * T / 1.15; if (k > 1) continue; const a = .42 + hash(n * 3 + i) * .22, X = W * (.25 + hash(n * 7 + i * 13) * .95) - Math.cos(a) * k * W * .42, Y = H * (-.05 + hash(n * 5 + i * 17) * .3) + Math.sin(a) * k * W * .42, L = (90 + 90 * rz[i]) * u * Math.min(1, k * 3); g.globalAlpha = Math.sin(Math.min(1, k * 1.02) * Math.PI) * .95; g.save(); g.translate(X, Y); g.rotate(Math.PI - a); g.drawImage(tail(), -L, -5 * u, L + 4 * u, 10 * u); g.restore(); }
  g.globalAlpha = 1;
}

// ---- on the road, before the thorns and bells are drawn, so nothing here can cover them
function road(g, S, vx0, vx1, time) {
  if (!on || sky === 'clear') return; const lite = F.lite, D = C.pieces;
  if (sky === 'snow') { for (let i = 0; i < D.length; i++) { const p = D[i]; if (!caps[i] || S.broke[i] || p.x1 < vx0 || p.x0 > vx1) continue; const y = p.lift ? p.lift(S.x) : 0; g.translate(0, y + .13); g.fillStyle = ink.shade; g.fill(caps[i]); g.translate(0, -.13); g.fillStyle = ink.cap; g.fill(caps[i]); g.translate(0, -y); }
    g.fillStyle = ink.print; g.globalAlpha = .8; g.beginPath(); for (let i = 0; i < Q; i++) if (fp[i] >= 0 && fx[i] > vx0) { const y = surf(D[fp[i]], fx[i], S.x) + .02; g.moveTo(fx[i] + .3, y); g.ellipse(fx[i], y, .3, .1, Math.atan(Core.slope(D[fp[i]], fx[i])), 0, TAU); } g.fill(); if (!lite) sparkle(g, S, vx0, vx1, time, 3.1, .3, '#ffffff', .8); }
  else if (wet) { const bright = sky === 'storm' ? Tp.flash : 0;
    for (let i = 0; i < pool.length; i++) { if (pool[i] < vx0 - 2 || pool[i] > vx1 + 2) continue; const p = D[poolP[i]], x = pool[i], y = surf(p, x, S.x), w = 1.15 + hash(i) * .6; g.fillStyle = ink.wet; g.globalAlpha = .55; g.beginPath(); g.ellipse(x, y + .13, w, .2, Core.slope(p, x), 0, TAU); g.fill(); g.fillStyle = ink.water; g.globalAlpha = .85; g.beginPath(); g.ellipse(x, y + .1, w * .92, .13, Core.slope(p, x), 0, TAU); g.fill(); }
    // The wet lip catches the light as you move.
    g.lineCap = 'round'; g.strokeStyle = bright > .1 ? Tp.look.bolt : '#ffffff'; for (let b = 0; b < 2; b++) { g.globalAlpha = Math.min(1, (b ? .9 : .42) + bright * .5); g.lineWidth = (b ? .1 : .17) + bright * .1; g.beginPath(); for (let i = 0; i < D.length; i++) { const p = D[i]; if (!solid[i] || S.broke[i] || p.x1 < vx0 || p.x0 > vx1) continue; for (let x = Math.max(p.x0 + .6, Math.ceil(vx0 / 1.3) * 1.3); x < Math.min(p.x1 - 1, vx1); x += 1.3) { const k = Math.sin(x * 2.3 + camX * .5 + time * .5); if (b ? k < .82 : k < .1 - bright * 1.1) continue; const w = .3 + Math.max(0, k) * .4 + bright * .3; g.moveTo(x - w, surf(p, Math.max(p.x0, x - w), S.x) + .04); g.lineTo(x, surf(p, x, S.x) + .04); g.lineTo(x + w, surf(p, Math.min(p.x1, x + w), S.x) + .04); } } g.stroke(); }
    splashes(g, S, vx0, vx1, lite); if (!lite) shine(g, S, vx0, vx1); }
  else if (sky === 'petals') { const im = petalSheet(zone, ''); for (let k = Math.ceil(vx0 / .72), e = vx1 / .72; k < e; k += lite ? 3 : 1) { if (hash(k) > .5) continue; const x = k * .72 + hash(k + .5) * .6, q = k & 255, u = gone[q] ? time - gone[q] : 0; if (gone[q] && u > 1.5) continue; const i = under(S, x); if (i < 0) continue; const r = .3 + hash(k + .3) * .16, j = (k & 3) * PX; if (u <= 0) { g.globalAlpha = .95; g.drawImage(im, (hash(k + .7) * 8 | 0) * PX, j, PX, PX, x - r, hitY - r * .72, r * 2, r * 1.5); } else { const a = u * 5 + k; g.globalAlpha = Math.min(1, (1.5 - u) * 1.4); g.drawImage(im, (u * 14 + k & 7) * PX, j, PX, PX, x + u * (4 + hash(k + .2) * 5) + Math.cos(a) * u * .7 - r, hitY - Math.sin(Math.min(1, u) * 1.6) * (1.4 + hash(k + .9) * 2) + Math.sin(a) * u * .4 - r, r * 2, r * 2); } } }
  else if (sky === 'mist') { const im = soft(ink.fog, 48, .1); if (!lite) for (let k = Math.floor(vx0 / 5.5) - 1; k * 5.5 < vx1 + 5; k++) { const x = k * 5.5 + hash(k) * 3 + Math.sin(time * .25 + k) * 1.4, i = under(S, x); if (i < 0) continue; const away = clamp((x - S.x) / 7 + .1, 0, 1), behind = x < S.x ? clamp((S.x - x) / 9 - .2, 0, 1) : away, w = 3 + hash(k + .4) * 1.8; g.globalAlpha = .42 * behind; g.drawImage(im, x - w, hitY - 1 - (1 - behind) * .9, w * 2, 1.7); }
    for (const o of C.items) if (o.t === 'beacon' && S.got[o.id] && o.x > vx0 - 3 && o.x < vx1) halo(g, o.x + .95, o.y - 2.8, 5.5, LIGHT, .4); }
  else if (sky === 'stars') { sparkle(g, S, vx0, vx1, time, lite ? 4 : 1.5, .42, '#cdbcff', .95); g.globalAlpha = 1; const im = soft('#b9c8ff', 16, .3); for (let i = 0; i < Q; i++) { const a = 1 - (time - ft[i]) / 2.6; if (fp[i] < 0 || a <= 0 || fx[i] < vx0) continue; g.globalAlpha = a * .9; g.drawImage(im, fx[i] - .62, surf(D[fp[i]], fx[i], S.x) - .24, 1.24, .5); } }
  g.globalAlpha = 1;
}
function sparkle(g, S, vx0, vx1, time, every, size, col, a) { const im = glint(col); for (let k = Math.ceil(vx0 / every); k * every < vx1; k++) { const tw = Math.sin(time * (1 + hash(k)) + k * 2.1); if (tw < .15) continue; const x = k * every + hash(k + .1) * every, i = under(S, x); if (i < 0) continue; const r = size * (.5 + tw * .6); g.globalAlpha = tw * a; g.drawImage(im, x - r, hitY - .06 - r, r * 2, r * 2); } }
function splashes(g, S, vx0, vx1, lite) {
  splashT += dt * (lite ? 9 : 30); while (splashT > 1) { splashT -= 1; const x = vx0 + Math.random() * (vx1 - vx0); if (under(S, x) >= 0) { sx[sn] = x; sy[sn] = hitY; st[sn] = 0; sn = (sn + 1) % K; } }
  const how = sky === 'storm' ? Tp.look.land : 'splash'; if (how !== 'splash') return bits3(g, how); g.strokeStyle = ink.drop; g.lineWidth = .075; g.globalAlpha = .8; g.beginPath(); for (let i = 0; i < K; i++) { const k = (st[i] += dt) / .34; if (k >= 1) continue; const w = .12 + k * .42, h = Math.sin(k * Math.PI) * .42, x = sx[i], y = sy[i]; g.moveTo(x - w * .7, y - h * .5); g.lineTo(x - w, y - h * 1.1); g.moveTo(x + w * .7, y - h * .5); g.lineTo(x + w, y - h * 1.1); g.moveTo(x, y - h * .8); g.lineTo(x, y - h * 1.3); if (k > .3) { g.moveTo(x + w, y); g.ellipse(x, y, w, w * .2, 0, 0, TAU); } } g.stroke();
}
// The other three ways a storm meets the road: hail that hops twice, copper drops that spit sparks, and rings the quiet rain leaves as it lifts off.
function bits3(g, how) {
  g.globalAlpha = .9; g.lineCap = 'round'; g.beginPath(); const T = how === 'hail' ? .62 : how === 'spark' ? .3 : .8; for (let i = 0; i < K; i++) { const k = (st[i] += dt) / T; if (k >= 1) continue; const x = sx[i], y = sy[i], s = i % 2 ? 1 : -.6;
    if (how === 'hail') { const h = k < .6 ? Math.sin(k / .6 * Math.PI) * .85 : Math.sin((k - .6) / .4 * Math.PI) * .25, r = .13 * (1 - k * .4), X = x + s * k * 1.1; g.moveTo(X + r, y - h - r); g.arc(X, y - h - r, r, 0, TAU); }
    else if (how === 'spark') for (const q of [-.9, .1, 1]) { const a = q * .9 + s * .2, r0 = .1 + k * .8, r1 = r0 + .3 * (1 - k); g.moveTo(x + Math.sin(a) * r0, y - Math.cos(a) * r0 * .8 + k * k * .5); g.lineTo(x + Math.sin(a) * r1, y - Math.cos(a) * r1 * .8 + k * k * .5); }
    else { const w = .15 + k * .75; g.moveTo(x + w, y); g.ellipse(x, y, w, w * .22, 0, 0, TAU); } }
  if (how === 'hail') { g.fillStyle = tint; g.fill(); } else { g.strokeStyle = how === 'spark' ? '#ffc46a' : tint; g.lineWidth = how === 'spark' ? .09 : .06; g.stroke(); } g.globalAlpha = 1;
}
// Lamps, and your own scarf, mirrored in the wet road.
let scarf = '#ff5a4f'; function shine(g, S, vx0, vx1) { for (const o of C.items) if (o.t === 'beacon' && S.got[o.id] && o.x > vx0 && o.x < vx1) smear(g, o.x + .9, o.y + .5, 1.5, LIGHT, .8); if (S.on >= 0 && S.mode === 'run') { smear(g, S.x, S.y + .42, 1.15, scarf, .75); if (S.lights) smear(g, S.x - 2.4, surf(C.pieces[S.on], Math.max(C.pieces[S.on].x0, S.x - 2.4), S.x) + .42, 1.6, LIGHT, .5); } }
function smear(g, x, y, w, col, a) { g.globalAlpha = a; g.drawImage(A.glow(col), x - w, y - .5, w * 2, 1); }

// ---- the courier: drops off the scarf, breath in the cold, prints behind, petals lifted by the wind of passing
function body(g, S, x, y, trail, time, cols) {
  if (!on || S.mode === 'back') { lastX = 1e9; return; } scarf = cols[0]; const going = S.mode === 'run' && Math.abs(x - lastX) < 3 && x > lastX, ground = S.on >= 0 && solid[S.on];
  if (going && ground && sky !== 'clear') {
    if (Math.abs(x - stepX) > 4) stepX = x; if (x - stepX > 1.05) { stepX = x; foot ^= 1; fx[fn] = x - .1; fp[fn] = S.on; ft[fn] = time; fn = (fn + 1) % Q; if (wet) for (let i = 0; i < 2; i++) throwUp(x - .3, y - .1, S.vx * .5 - 2 - Math.random() * 3, -2 - Math.random() * 3, 0, y + .15); if (sky === 'snow') for (let i = 0; i < 2; i++) throwUp(x - .3, y - .1, S.vx * .55 - 2 - Math.random() * 2, -1.5 - Math.random() * 2.5, 1, y + .15); if (sky === 'stars') throwUp(x - .2, y - .2, S.vx * .4, -2 - Math.random() * 2, 2, y + .15); }
    if (wet) for (let i = 0; i < pool.length; i++) if (pool[i] > lastX && pool[i] <= x) for (let n = 0; n < (calm ? 3 : 11); n++) throwUp(x + .2, y - .1, S.vx * (.5 + Math.random() * .75) - 3, -3.5 - Math.random() * 5, 0, y + .15);
  }
  if (going && sky === 'petals' && S.on >= 0) for (let k = Math.ceil(lastX / .72 - .9); k * .72 < x + .2; k++) { const q = k & 255; if (!gone[q] || time - gone[q] > 4) gone[q] = time + .001; gone[q + 128 & 255] = 0; }
  if (going && sky !== 'mist' && sky !== 'clear' && sky !== 'petals') { dripT += dt; if (dripT > (F.lite ? .3 : wet ? .075 : .13) * (calm ? 2 : 1)) { dripT = 0; const p = trail[6 + (Math.random() * 5 | 0)]; if (p) { const a = under(S, p[0]) >= 0 ? hitY + .1 : 1e9; throwUp(p[0], p[1], S.vx * .45, wet ? .5 : -.4, wet ? 0 : sky === 'snow' ? 1 : 2, a); } } }
  lastX = x;
  // A petal that has caught on the scarf, and flakes along it.
  if (trail.length > 8 && !(S.on < 0 && S.down)) { if (sky === 'petals') { g.globalAlpha = 1; g.drawImage(petalSheet(zone, ''), 0, 0, PX, PX, trail[5][0] - .42, trail[5][1] - .5, .84, .84); } if (sky === 'snow') { g.fillStyle = '#ffffff'; g.globalAlpha = .95; for (let i = 2; i < 10; i += 2) g.fillRect(trail[i][0] - .09, trail[i][1] - .16, .19, .17); } }
  // Snow on the hood, thrown bits, breath.
  const im2 = sky === 'stars' ? glint('#cdbcff') : soft('#ffffff', 16, .45); g.beginPath(); for (let i = 0; i < M; i++) { if (bt[i] > .75) continue; const k = bk[i]; bt[i] += dt; bx[i] += bu[i] * dt; by[i] += bv[i] * dt; bv[i] += (k === 0 ? 19 : k === 1 ? 9 : 5) * dt; if (by[i] > bf[i] && bv[i] > 0) { bt[i] = 9; continue; } if (k) { const r = k === 2 ? .34 : .17; g.globalAlpha = clamp((.75 - bt[i]) * 4, 0, 1) * .95; g.drawImage(im2, bx[i] - r, by[i] - r, r * 2, r * 2); } else { g.moveTo(bx[i], by[i]); g.lineTo(bx[i] - (bu[i] - S.vx) * .012, by[i] - bv[i] * .022 - .05); } } if (wet) { g.globalAlpha = .9; g.lineCap = 'round'; g.lineWidth = .13; g.strokeStyle = ink.drop; g.stroke(); }
  if (cold && !F.lite) { breathT -= dt; if (breathT < 0 && S.mode !== 'done') { breathT = 1.25; px[pn] = x + .75; py[pn] = y - 2.1; pv[pn] = S.vx * .82; pt[pn] = 0; pn = (pn + 1) % B; } const im = soft('#ffffff', 48, .1); for (let i = 0; i < B; i++) { if (pt[i] > 1.15) continue; const k = (pt[i] += dt) / 1.15; px[i] += (pv[i] *= 1 - 1.9 * dt) * dt; py[i] -= .55 * dt; const r = .3 + k * .85; g.globalAlpha = (1 - k) * .62; g.drawImage(im, px[i] - r, py[i] - r * .75, r * 2, r * 1.5); } }
  g.globalAlpha = 1;
}

// ---- nearer than the road: very little, and never across the next stretch of it
function front(g, W, H, time) {
  if (!on || F.lite || calm || sky === 'clear' || sky === 'mist') return; const u = H / 390;
  if (wet) { const R = sky === 'storm' ? Tp.look : { fall: 1, len: 1, thick: 1, lean: -.17 }; g.lineCap = 'round'; g.strokeStyle = sky === 'storm' ? tint : '#ffffff'; g.lineWidth = 2.4 * u * R.thick; g.globalAlpha = .26; streaks(g, 110, 126, W, H, time, 900 * u * R.fall, 1.25, 52 * u * R.len, R.lean, 1); }
  else if (sky === 'snow') { const im = soft('#ffffff', 32, .25); for (let i = 110; i < 122; i++) { const x = wrap(rx[i] * (W + 120) - gx * 1.25 - time * 34, W + 120) - 60, y = wrap(ry[i] * (H + 80) + time * (96 + rz[i] * 40) * u - gy * 1.25, H + 80) - 40, e = edge(x, y), r = (6 + rz[i] * 7) * u; if (e < .03) continue; g.globalAlpha = .6 * e; g.drawImage(im, x - r, y - r, r * 2, r * 2); } }
  else if (sky === 'petals') drift(g, petalSheet(zone, 1), 110, 118, W, H, time, 1.3, 25 * u, 92, .8, 1, 1);
  else { const im = glint('#cdbcff'); for (let i = 110; i < 118; i++) { const x = wrap(rx[i] * (W + 80) - gx * 1.2 - time * 12, W + 80) - 40, y = wrap(ry[i] * (H + 60) + time * 60 * u - gy * 1.2, H + 60) - 30, e = edge(x, y), r = 9 * u; if (e < .03) continue; g.globalAlpha = .7 * e * (.6 + .4 * Math.sin(time * 3 + rp[i])); g.drawImage(im, x - r, y - r, r * 2, r * 2); } }
  g.globalAlpha = 1;
}

// ---- choosing. The course itself stands beside the choices, in whatever weather is picked.
const FACE = { clear: ['#2f86e8', '#a9dcff', '#f7fdff'], rain: ['#3f5a84', '#7f9dbd', '#c3d6e0'], snow: ['#6f90cf', '#b4cbee', '#ffffff'], petals: ['#7a5cc8', '#ff9fc0', '#ffe0c8'], mist: ['#7f95b4', '#b9c8d8', '#eef2ee'], storm: ['#141c44', '#3f4f86', '#a8b4d8'], stars: ['#0b0d40', '#322f8c', '#8f6bd0'] };
function icon(k, id, z) {
  const w = k.width, h = k.height, g = k.getContext('2d'), u = h / 60, r = rnd(9), P = PAL[id] && PAL[id].sky, s = FACE[id] || (P ? [P[0], P[1], P[3]] : null), q = g.createLinearGradient(0, 0, 0, h); if (s) s.forEach((c, i) => q.addColorStop(i / 2, c)); else { const T = A.th(z); T.sky.forEach((c, i) => q.addColorStop(i / 3, c)); } g.fillStyle = q; g.fillRect(0, 0, w, h);
  const hill = (c, y) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, y * h); g.bezierCurveTo(w * .3, (y - .14) * h, w * .6, (y + .16) * h, w, (y - .04) * h); g.lineTo(w, h); g.fill(); };
  if (id === 'clear' || id === 'day') { halo(g, w * .72, h * .28, 30 * u, '#fffdf0', .9); disc(g, w * .72, h * .28, 10 * u, '#fffdf0'); } if (id === 'dawn') { halo(g, w * .5, h * .6, 34 * u, '#fff4d2', 1); disc(g, w * .5, h * .6, 12 * u, '#fff4d2'); } if (id === 'dusk') { halo(g, w * .5, h * .62, 38 * u, '#ffe4a4', 1); disc(g, w * .5, h * .62, 13 * u, '#ffe4a4'); } if (id === 'night') { for (let i = 0; i < 12; i++) disc(g, r() * w, r() * h * .6, .9 * u, '#ffffff'); halo(g, w * .7, h * .28, 22 * u, '#eef6ff', .8); disc(g, w * .7, h * .28, 8 * u, '#eef6ff'); }
  if (id === 'storm') { g.lineJoin = 'round'; for (const [c, k] of [['#ffe267', 5], ['#ffffff', 2]]) { g.strokeStyle = c; g.lineWidth = k * u; g.beginPath(); g.moveTo(w * .66, 0); g.lineTo(w * .6, h * .2); g.lineTo(w * .7, h * .26); g.lineTo(w * .62, h * .56); g.stroke(); } } if (id === 'rain' || id === 'storm') { g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = 1.7 * u; g.globalAlpha = .8; g.beginPath(); for (let i = 0; i < 17; i++) { const x = (i + r()) / 17 * w, y = r() * h * .6; g.moveTo(x, y); g.lineTo(x - 3 * u, y + 11 * u); } g.stroke(); } if (id === 'snow') { g.globalAlpha = .95; for (let i = 0; i < 24; i++) disc(g, r() * w, r() * h * .72, (1 + r() * 1.8) * u, '#ffffff'); }
  if (id === 'petals') { const im = petalSheet(z / 6 | 0, ''); for (let i = 0; i < 10; i++) { const e = (12 + r() * 7) * u; g.drawImage(im, (r() * 8 | 0) * PX, (i & 3) * PX, PX, PX, (i + r()) / 10 * w - e / 2, r() * h * .55, e, e); } } if (id === 'stars') { for (let i = 0; i < 12; i++) disc(g, r() * w, r() * h * .6, .8 * u, '#ffffff'); for (const [x, y] of [[.42, .3], [.86, .44]]) { g.save(); g.translate(x * w, y * h); g.rotate(Math.PI - .5); g.drawImage(tail(), -30 * u, -3 * u, 33 * u, 6 * u); g.restore(); } }
  g.globalAlpha = 1; const G = FACE[id] || id === 'own' ? A.th(z) : A.th(z), n = id === 'night' ? .55 : id === 'dusk' ? .3 : 0; hill(mix(G.soil, '#0d1440', n), .72); g.save(); g.translate(0, -4 * u); g.restore(); if (id === 'snow') { g.save(); g.globalCompositeOperation = 'source-atop'; hill('#ffffff', .7); hill(G.soil, .84); g.restore(); } else { hill(mix(G.grass, '#0d1440', n), .7); hill(mix(G.soil, '#0d1440', n), .82); }
  if (id === 'mist') { g.globalAlpha = .95; const im = soft('#f4f7f4', 48, .1); for (const [x, y, e] of [[.25, .62, 1], [.75, .7, 1.15], [.5, .44, .9]]) g.drawImage(im, x * w - 40 * u * e, y * h - 11 * u, 80 * u * e, 22 * u); g.globalAlpha = 1; }
}
// o: save, store, card(html), show() to set the course beside the card, go() and back().
function choose(o) {
  const $ = id => document.getElementById(id), z = o.theme, tile = (id, k) => `<button data-${k}="${id}"><canvas width="${k === 'sky' ? 224 : 136}" height="${k === 'sky' ? 104 : 92}"></canvas><span>${nameOf(id, z / 6 | 0)}</span></button>`; o.show();
  o.card(`<h2>Wander</h2><p>No Hush, no hurts. Pick a sky and an hour.</p><div class="skies" role="group" aria-label="Weather">${SKIES.map(id => tile(id, 'sky')).join('')}</div><div class="skies hours" role="group" aria-label="Hour">${HOURS.map(id => tile(id, 'hour')).join('')}</div><div class="pair"><button id="v">Back</button><button class="go" id="a">Set off</button></div>`);
  const all = [...$('card').querySelectorAll('.skies button')], mark = () => { const q = read(o.save.air); all.forEach(b => b.setAttribute('aria-pressed', (b.dataset.sky || b.dataset.hour) === q[b.dataset.sky ? 0 : 1])); }; all.forEach(b => icon(b.firstChild, b.dataset.sky || b.dataset.hour, z)); mark();
  all.forEach(b => b.onclick = () => { const q = read(o.save.air); if (b.dataset.sky) q[0] = b.dataset.sky; else q[1] = b.dataset.hour; o.save.air = q.join(' '); o.store(); o.show(); $('over').hidden = false; mark(); }); $('a').onclick = o.go; $('v').onclick = o.back;
}
root.Weather = { SKIES, HOURS, read, day, line: n => LINE[read(day(n))[0]], begin, far, road, body, front, choose, get on() { return on; }, get now() { return [sky, hour]; }, set calm(v) { calm = v; }, zone: () => [x0, y0, x1, y1] };
})(globalThis);
