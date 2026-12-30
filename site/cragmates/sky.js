// An ordinary run travels through time: each tower starts with its own look and drifts, a little after every wave, to a second one painted ahead of time.
// Drawing only. Special battles, score runs, Endless and the first lesson keep their one sky. A new tower needs an entry in LATE, in STAGES order.
(function (root) {
const V = root.Valley, S = root.Scene, { AIR, soft, tuft } = V, { W, H } = S, TAU = Math.PI * 2;
const SLOW = 5, WIN = 1.6;   // seconds for the light to change after a wave, and when the tower is saved
const LAST = 10, CROWD = 5;
// ---------- what the second looks add to the sky ----------
// Only the strip above the battlements, the windows and the edges can be seen, so everything here is placed from the top of the tower ("top", in screen pixels).
const roof = o => o.base - (6 * H + 40) * o.s;
const sprinkle = (c, o, n, col, deep = 1.2) => { const y = roof(o) * deep; for (let i = 0; i < n; i++) { const X = (i * 137.5 + 31) % o.w, Y = (i * 53.7 + 9) % y, z = i % 9 === 0 ? 1.5 : i % 3 ? .6 : 1; c.globalAlpha = (1 - .55 * Y / y) * (i % 3 ? .65 : 1); c.fillStyle = col; c.beginPath(); c.arc(X, Y, z, 0, TAU); c.fill(); if (z > 1.2) { c.globalAlpha *= .3; c.fillRect(X - 4, Y - .4, 8, .8); c.fillRect(X - .4, Y - 4, .8, 8); } } c.globalAlpha = 1; };
const rays = (c, x, y, r, col, a, from, to, n) => { for (let i = 0; i < n; i++) { const q = from + (to - from) * (i + .5) / n + Math.sin(i * 2.3) * .05, w = .035 + .03 * Math.abs(Math.sin(i * 1.7)), R = r * (.75 + .25 * Math.abs(Math.cos(i * 1.1))), G = c.createRadialGradient(x, y, 0, x, y, R); G.addColorStop(0, col + a); G.addColorStop(1, col + '00'); c.fillStyle = G; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q - w) * R, y + Math.sin(q - w) * R); c.lineTo(x + Math.cos(q + w) * R, y + Math.sin(q + w) * R); c.fill(); } };
const halo = (c, x, y, r, col, a) => { const G = c.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, col + a); G.addColorStop(.35, col + Math.round(parseInt(a, 16) * .5).toString(16).padStart(2, '0')); G.addColorStop(1, col + '00'); c.fillStyle = G; c.fillRect(x - r, y - r, r * 2, r * 2); };
const orb = (c, x, y, r, col, glow) => { halo(c, x, y, r * 4.5, glow, 'aa'); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const moon = (c, x, y, r) => { halo(c, x, y, r * 5, '#d8d0ff', '66'); c.save(); c.translate(x, y); c.rotate(.6); c.fillStyle = '#fbf6ff'; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(r * .95, 0, 0, -r); c.fill(); c.restore(); };
const curtain = (c, o, col, at, tall, wave, a) => { for (let X = -6; X < o.w + 6; X += 4) { const y = at + Math.sin(X * .017 + wave) * tall * .22 + Math.sin(X * .043 + wave * 2) * tall * .07, l = tall * (.72 + .28 * Math.sin(X * .061 + wave)), G = c.createLinearGradient(0, y - l, 0, y); G.addColorStop(0, col + '00'); G.addColorStop(.8, col + (Math.sin(X * .11 + wave * 3) > -.2 ? a : '58')); G.addColorStop(1, col + '00'); c.fillStyle = G; c.fillRect(X, y - l, 4.4, l); } };
// ---------- the second looks ----------
// Colours not named are the tower's own. "clouds" are x, y and size, as shares of the screen. "light" is the closing beat: where it stands, its colour, and how strong it is in the last wave. "disc" keeps it off the sun or moon itself.
const LATE = [
  { sky: ['#1f7fc4', '#7cc4d4', '#ffc45a', '#ffa648'], stops: [0, .06, .14, .7], lit: '#ffeeb8', mid: '#ffb878', dim: '#d9806a', far: '#d8a860', wall: '#8b7f62', wall2: '#766c54', glow: '#ffcf5e', deep: '#2a2418', shelf: '#c4b48c', clouds: [[.08, .1, 50], [.93, .085, 56], [.3, .3, 60], [.02, .42, 92], [.98, .44, 88], [.36, .55, 70], [.72, .6, 84]], draw: (c, o) => orb(c, o.w * .41, roof(o) - 21 * o.s, 19 * o.s, '#fffbe0', '#ffd060'), light: { x: .41, y: -21, disc: 19, col: '#ffdf80', last: .3 } },
  { sky: ['#0e0a34', '#2f1c70', '#7a3590', '#e8688a'], stops: [0, .05, .14, .6], lit: '#c79aea', mid: '#74509f', dim: '#2f1f5c', far: '#4a2c74', cliff: '#4c3a68', grass: '#a8683e', wall: '#5e5478', wall2: '#4d4566', glow: '#ffb27a', deep: '#140b32', shelf: '#b094a8', clouds: [[.02, .135, 46], [1, .12, 52], [.5, .3, 60], [.02, .42, 92], [.98, .44, 88], [.36, .55, 70], [.72, .6, 84]], draw: (c, o) => { sprinkle(c, o, 60, '#ffffff'); moon(c, o.w * .59, roof(o) - 30 * o.s, 15 * o.s); }, light: { x: .59, y: -30, disc: 15, col: '#d9b8ff', last: .25 } },
  { sky: ['#14296a', '#5a55a8', '#ff9f92', '#ffdca0'], stops: [0, .05, .14, .6], stars: false, lit: '#ffd9c4', mid: '#c088ac', dim: '#4a4684', far: '#6a6a98', wall: '#586480', wall2: '#4a556e', glow: '#ffc09a', deep: '#0d1530', shelf: '#a8a8b8', clouds: [[.1, .125, 48], [.9, .1, 54], [.5, .3, 60], [.02, .42, 92], [.98, .44, 88], [.36, .55, 70], [.72, .6, 84]], draw: (c, o) => { sprinkle(c, o, 26, '#ffffff', .7); halo(c, o.w * .5, roof(o) + 14 * o.s, 150 * o.s, '#ffd9a0', 'cc'); }, light: { x: .5, col: '#fff0b8', last: .3 } },
  { sky: ['#33409e', '#b26cb8', '#ff9f86', '#ffe2b0'], stops: [0, .055, .14, .6], lit: '#fff0dc', mid: '#ffb4a8', dim: '#9a78c0', cliff: '#a88aa4', grass: '#fdeef2', wall: '#7a7b98', wall2: '#686985', glow: '#ffbf8a', deep: '#221d4c', shelf: '#c6c2d4', clouds: [[.03, .13, 48], [.97, .1, 58], [.5, .3, 60], [.02, .42, 92], [.98, .44, 88], [.36, .55, 70], [.72, .6, 84]], draw: (c, o) => orb(c, o.w * .41, roof(o) - 20 * o.s, 18 * o.s, '#fff6dc', '#ffd9a0'), light: { x: .41, y: -20, disc: 18, col: '#ffdca8', last: .3 } },
  { sky: ['#06276a', '#1668bc', '#6cc4f0', '#e4f8ff'], stops: [0, .05, .15, .6], lit: '#ffffff', mid: '#cfe8fa', dim: '#78aee0', cliff: '#6c94bc', grass: '#eefaff', wall: '#5e7c9e', wall2: '#4f6b8b', glow: '#dff2ff', deep: '#08224a', shelf: '#b0cade', clouds: [[.0, .145, 34], [1.02, .14, 38], [.5, .36, 40], [.02, .5, 60], [.98, .52, 60]], draw: (c, o) => { const x = o.w * .59, y = roof(o) - 24 * o.s, r = 62 * o.s; c.lineWidth = 5 * o.s; c.strokeStyle = '#ffffff3a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.lineWidth = 1.6 * o.s; c.strokeStyle = '#fff3d066'; c.beginPath(); c.arc(x, y, r - 3 * o.s, 0, TAU); c.stroke(); for (const d of [-1, 1]) halo(c, x + d * r, y, 17 * o.s, '#ffffff', 'cc'); orb(c, x, y, 13 * o.s, '#ffffff', '#e8f8ff'); }, storm: ['#a9bcc4', '#8ea6b2'], light: { x: .59, y: -24, disc: 13, col: '#ffffff', last: .25 } },
  { sky: ['#030a26', '#06283e', '#0b5a5c', '#2ab89a'], stops: [0, .06, .16, .7], lit: '#9fe8d8', mid: '#3f8a94', dim: '#123a54', cliff: '#33587c', grass: '#c8f0f4', wall: '#456080', wall2: '#39516e', deep: '#04162a', shelf: '#8fb0c0', tree: '#174450', clouds: [[.02, .16, 30], [1, .155, 34], [.5, .36, 50], [.02, .5, 70], [.98, .5, 70]], aurora: false, draw: (c, o) => { sprinkle(c, o, 60, '#ffffff'); const y = roof(o); curtain(c, o, '#b06aff', y * .72, y * .7, 2.1, '66'); curtain(c, o, '#4dffb8', y * 1.08, y * .85, .4, 'a8'); }, light: { x: .5, y: -30, col: '#7dffd0', last: .45, veil: true } },
  { sky: ['#2b2a70', '#a8437c', '#ff7a40', '#ffc850'], stops: [0, .055, .14, .6], lit: '#ffd9a8', mid: '#f0846a', dim: '#6a3466', cliff: '#80444c', wall: '#85574f', wall2: '#704741', glow: '#ffa050', deep: '#2c0f26', shelf: '#c8967c', lava: '#ffb03a', clouds: [[.06, .12, 46], [.95, .1, 54], [.5, .3, 60], [.02, .42, 92], [.98, .44, 88], [.36, .55, 70], [.72, .6, 84]], draw: (c, o) => orb(c, o.w * .59, roof(o) - 18 * o.s, 19 * o.s, '#fff0b0', '#ffb050'), light: { x: .59, y: -18, disc: 19, col: '#ffc878', last: .3 } },
  { sky: ['#0a0407', '#2a0a10', '#c4400f', '#ffb030'], stops: [0, .075, .165, .6], lit: '#e8752e', mid: '#5c2018', dim: '#19080c', cliff: '#4e2426', wall: '#664640', wall2: '#553834', glow: '#ff9a34', deep: '#1c0708', shelf: '#b08066', lava: '#ffd040', clouds: [[.05, .1, 56], [.95, .1, 62], [.5, .3, 60], [.02, .42, 92], [.98, .44, 88], [.36, .55, 70], [.72, .6, 84]], draw: (c, o) => halo(c, o.w * .5, roof(o) + 14 * o.s, 105 * o.s, '#ffb030', 'cc'), light: { x: .5, y: 20, col: '#ffc850', last: .4 } },
  { sky: ['#1c0210', '#7a0a1e', '#ee3a18', '#ffa028'], stops: [0, .05, .15, .6], stars: false, lit: '#ff9a6a', mid: '#b82432', dim: '#3a0818', cliff: '#5c2430', grass: '#e8506a', wall: '#66424e', wall2: '#553642', glow: '#ff8a48', deep: '#200610', shelf: '#b48a90', lava: '#ffb030', clouds: [[.02, .11, 50], [.98, .1, 58], [.5, .3, 60], [.02, .42, 92], [.98, .44, 88], [.36, .55, 70], [.72, .6, 84]], draw: (c, o) => halo(c, o.w * .34, roof(o) + 16 * o.s, 170 * o.s, '#ff8a30', 'ee'), light: { x: .34, y: 14, col: '#ffb060', last: .6 } },
  { sky: ['#0d1344', '#372c80', '#8a68cc', '#f0c0f0'], stops: [0, .05, .2, .8], lit: '#e8dcff', mid: '#9a86d0', dim: '#3c3478', cliff: '#4c4a70', wall: '#5e5e74', wall2: '#4e4e64', glow: '#ffe0b0', deep: '#100f30', shelf: '#b4a8bc', tree: '#2b2a62', clouds: [[.12, .16, 44], [.86, .15, 48], [.5, .3, 60], [.02, .42, 92], [.98, .44, 88]], draw: (c, o) => { sprinkle(c, o, 40, '#ffffff'); orb(c, o.w * .41, roof(o) - 24 * o.s, 15 * o.s, '#fffaf0', '#d8c8ff'); }, over: (c, o) => { for (let i = 0; i < 16; i++) { const X = (i * 97.3 + 20) % o.w, Y = roof(o) * (.45 + (i * .37) % .6); halo(c, X, Y, (5 + i % 3 * 2) * o.s, '#fff08a', 'cc'); c.fillStyle = '#fffbd0'; c.beginPath(); c.arc(X, Y, 1.3 * o.s, 0, TAU); c.fill(); } }, light: { x: .41, y: -24, disc: 15, col: '#efe0ff', last: .3 } }];
const look = i => ({ ...AIR[i], ...LATE[i] });
// ---------- the pictures ----------
let key = '', late = null, glint = null, haze = null, steps = null, baked = null, sum = '', run = null, fade = null, held = false, shown = [0, 0, 0];
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
const forget = () => { key = sum = ''; late = glint = haze = steps = baked = null; };
if (root.document) document.addEventListener('repaint', forget);
const name = (o, i) => [o.w, o.h, Math.min(2, devicePixelRatio || 1), i, root.DecorLook ? root.DecorLook.key(i) : ''].join();
function* paint(o, i) {
  const d = Math.min(2, devicePixelRatio || 1), pic = canvas(0, 0); pic.width = o.w * d; pic.height = o.h * d; const c = pic.getContext('2d', { alpha: false }); c.scale(d, d); yield* S.backdropSteps(c, o, i, { ...look(i), o }); yield;
  glint = beam(o, i); if (LATE[i].storm) haze = storm(o, LATE[i].storm); yield; late = pic;
}
// The closing light: small and soft, so a quarter of the dots is plenty. It blooms over the battlements and falls from the windows.
function beam(o, i) {
  const e = canvas(o.w / 2, o.h / 2), c = e.getContext('2d'), l = LATE[i].light, x = o.w * l.x, y = roof(o) + (l.y || 0) * o.s; c.scale(.5, .5);
  if (l.veil) { curtain(c, o, l.col, roof(o) * 1.1, roof(o) * 1.05, 1.4, '88'); curtain(c, o, '#ff8ae0', roof(o) * .6, roof(o) * .6, 3, '55'); } else { halo(c, x, y, 190 * o.s, l.col, 'c0'); rays(c, x, y, 330 * o.s, l.col, '60', -Math.PI, 0, 11); if (l.disc) { const R = l.disc * o.s * 1.25, up = Math.min(R * 2, roof(o) - 4 * o.s - y + R), G = c.createRadialGradient(x, y, 0, x, y, R); G.addColorStop(0, '#000'); G.addColorStop(.75, '#000'); G.addColorStop(1, '#0000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = G; c.fillRect(x - R, y - R, R * 2, up); c.globalCompositeOperation = 'source-over'; } }
  c.save(); c.translate(o.ox, o.base); c.scale(o.s, o.s); c.beginPath(); c.rect(6, -6 * H, 388, 6 * H); c.clip();
  root.Rules.MAPS[root.Rules.STAGES[i].map].ledges.forEach((row, r) => [...row].forEach((ch, k) => { if (ch === '#') return; const X = 20 + k * W + 36, Y = -r * H, s = X < o.w * l.x / o.s ? -1 : 1, G = c.createLinearGradient(0, Y - 60, 0, Y + 110); G.addColorStop(0, l.col + '66'); G.addColorStop(1, l.col + '00'); c.fillStyle = G; c.beginPath(); c.moveTo(X - 20, Y - 58); c.lineTo(X + 20, Y - 58); c.lineTo(X + 34 + s * 62, Y + 110); c.lineTo(X - 34 + s * 62, Y + 110); c.fill(); }));
  c.restore(); return e;
}
// Thick weather, mostly in the sky and only a breath of it on the wall.
function storm(o, [a, b]) { const e = canvas(o.w / 4, o.h / 4), c = e.getContext('2d'); c.scale(.25, .25); const y = roof(o), G = c.createLinearGradient(0, 0, 0, o.h); G.addColorStop(0, b + 'ff'); G.addColorStop(y / o.h, a + 'f0'); G.addColorStop(Math.min(1, (y + 70 * o.s) / o.h), a + '40'); G.addColorStop(1, a + '20'); c.fillStyle = G; c.fillRect(0, 0, o.w, o.h); for (let i = 0; i < 9; i++) soft(c, (i * 83 + 20) % o.w, y * (.45 + i * .37 % .6), 46 * o.s, i % 2 ? '#dfe9ec' : '#7f96a4', '50'); return e; }
function want(o, i) { const k = name(o, i); if (k !== key) { forget(); key = k; steps = paint(o, i); } }
function work() { if (steps && steps.next().done) steps = null; }
// ---------- when ----------
const plain = g => !!g && !g.endless && !g.trial && !g.special && !g.lesson;
// How far the light has come: the second look, thick weather, and the closing light. It comes from the run alone, so a run picked up again is right at once.
function aim(g, i) {
  const l = LATE[i], won = g.over === 'won', n = won ? LAST : Math.min(LAST - 1, Math.max(g.paid || 0, g.wave - 2)); let u = n / LAST; u = u * u * (1.6 - .6 * u); if (n === LAST - 1 || won) u = won ? 1 : .88;
  if (l.storm) return [won ? 1 : n < 7 ? 0 : [.35, .7, .9][n - 7], n < 7 ? Math.min(.85, n * .15) : won ? 0 : [.4, .15, 0][n - 7], won ? .8 : 0];
  return [u, 0, won ? .85 : g.wave >= LAST ? l.light.last : 0];
}
const smooth = u => u * u * (3 - 2 * u);
function compose(c, back, w, h, [a, b, z]) { c.drawImage(back, 0, 0); if (a) { c.globalAlpha = a; c.drawImage(late, 0, 0, w, h); } if (b) { c.globalAlpha = b; c.drawImage(haze, 0, 0, w, h); } if (z) { c.globalAlpha = z; c.drawImage(glint, 0, 0, w, h); } c.globalAlpha = 1; }
root.Sky = {
  LATE, aim, get shown() { return shown; }, get ready() { return !!late; }, get busy() { return !!fade; },
  // While the map is up and everything else is painted: one step of the second look in each picture.
  ahead(o, i) { want(o, i); work(); },
  // Once a picture during a run, with how many critters are climbing. Painting waits for an empty tower, and a change of light waits half done while the tower is crowded.
  step(g, dt, o, i, idle, climbing = 0) {
    if (!plain(g)) { if (key) forget(); run = null; return; } want(o, i);
    if (run !== g) { run = g; fade = null; held = false; shown = g.paid ? aim(g, i) : [0, 0, 0]; }
    if (!late) { if (idle) work(); return; }
    if (fade && !(held = climbing > CROWD)) { fade.t += dt; const u = Math.min(1, fade.t / fade.full), e = smooth(u); shown = fade.from.map((v, k) => v + (fade.to[k] - v) * e); if (u === 1) { shown = fade.to; fade = null; } }
    const to = aim(g, i); if (g.over === 'won' ? !fade || fade.full !== WIN : !fade) if (to.some((v, k) => v !== shown[k])) fade = { from: shown, to, t: 0, full: g.over === 'won' ? WIN : SLOW };
  },
  // The picture behind everything. Between changes it is one ready picture, as it always was.
  draw(c, back, g, o, i) {
    if (!plain(g) || run !== g || !shown.some(v => v)) return c.drawImage(back, 0, 0); want(o, i); while (steps) work();   // a turned phone or a run picked up again
    if (fade && !held) return compose(c, back, back.width, back.height, shown);
    const k = [key, back.width, back.height, shown].join(); if (k !== sum) { if (!baked || baked.width !== back.width || baked.height !== back.height) { baked = canvas(back.width, back.height); } compose(baked.getContext('2d', { alpha: false }), back, back.width, back.height, shown); sum = k; } c.drawImage(baked, 0, 0);
  },
  // Snowflakes: more as the storm thickens, few once it has gone.
  flakes(n) { return run && shown[1] + shown[0] && LATE[run.stage].storm ? Math.round(n * (1 + shown[1] * .8) * (1 - .7 * shown[0])) : n; }
};
if (typeof module !== 'undefined') module.exports = root.Sky;
})(globalThis);
