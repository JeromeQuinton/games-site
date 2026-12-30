// The look of Hollow Mountain: a hall inside the giant, a pool of coloured light for every lantern, mate and stone, eyes for whoever is still in the dark, and the slow gold glow of its heart on the walls. The heart itself is never shown. Drawing only; the rules are in hollow.js. Loads after scene.js, valley.js and sky.js.
(function (root) {
const NIGHT = '#05040d', GOLD = '#ffb347', HERE = 10, HUES = ['#9be36a', '#7fe0a8', '#6fd0ff', '#ff9ad0', '#ffc25a', '#ff8a3a', '#8fe6cf', '#ff7a6a', '#c9a0ff', '#ffb3d0', '#fff08a'], TAU = Math.PI * 2;
// How each kind's eyes look: [colour, half the gap between them, width, height, lean]. No two are alike in both colour and shape.
const EYES = { n: ['#ffb45e', 7, 5, 5.5, 0], l: ['#fff0b8', 6, 5, 5, 0], u: ['#ffb07a', 8, 5, 4, .3], s: ['#d6ff5e', 6, 4, 4, 0], h: ['#8fb4ff', 9, 7, 3.6, .35], r: ['#ff5a6a', 9, 6.5, 4, .5], j: ['#ff9ac8', 5, 4, 7.5, 0], m: ['#d49bff', 5, 6, 3.4, -.4], d: ['#6ff5cf', 7, 5, 5, -.3], q: ['#5cf0e4', 7, 6, 6, 0], p: ['#e8f6ff', 6, 4.4, 4.4, 0], i: ['#8fd8ff', 8, 4, 6.5, .3], x: ['#bff2ff', 5, 3.4, 5, .3], f: ['#ff7ab8', 6, 4.6, 4.6, 0], o: ['#ff8a4e', 8, 6, 3.6, .55], t: ['#6fe0f5', 6, 5, 6.4, 0], c: ['#ffd89a', 7, 5.4, 3.6, -.3], B: ['#c8ff7a', 10, 8, 6.4, .3], Y: ['#b8a8ff', 11, 7.4, 6, -.25], Z: ['#ffb46a', 11, 8, 5, .4], W: ['#ff8a98', 8, 6, 8, 0] };
const page = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), sprites = {};
const pool = c => sprites[c] || (sprites[c] = (() => { const e = page(128, 128), q = e.getContext('2d'), G = q.createRadialGradient(64, 64, 0, 64, 64, 64); if (c === 'cut') { G.addColorStop(0, '#000'); G.addColorStop(.72, '#000e'); G.addColorStop(1, '#0000'); } else { G.addColorStop(0, c + '88'); G.addColorStop(.6, c + '30'); G.addColorStop(1, c + '00'); } q.fillStyle = G; q.fillRect(0, 0, 128, 128); return e; })());
// The dark and the coloured light are two soft pictures, painted small and only when a light changes, so a full tower costs two pictures a frame however many lights it has.
const FINE = .4, THICK = .93; let sheet = null, tone = null, was = '', glow = 0, lift = 0, run = null, last = 0;
if (root.document) document.addEventListener('repaint', () => { was = ''; for (const k in sprites) delete sprites[k]; });
function draw(x, g, R, e) {
  const { W, H, px, now, calm, view } = e, X0 = -view.ox / view.s - 20, Y0 = -view.base / view.s - 20, wide = view.w / view.s + 40, high = view.h / view.s + 40, w = Math.ceil(wide * FINE), h = Math.ceil(high * FINE);
  if (run !== g) { run = g; was = ''; glow = lift = 0; last = now; } const dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now;
  lift = Math.max(0, Math.min(1, lift + (g.over === 'won' ? dt / 1.6 : -dt))); if (lift === 1) return;
  const on = R.hollow.bright(g); glow += ((on ? 1 : 0) - glow) * Math.min(1, dt * (calm ? 4 : 8)); if (glow < .004 && !on) glow = 0;
  const soon = g.heart && g.heart.soon && !on, beat = calm ? .5 : Math.max(0, Math.sin(now / 1000 * Math.PI) ** 12 + .7 * Math.sin((now - 280) / 1000 * Math.PI) ** 12) * .6, swell = Math.max(glow, soon ? .16 + beat * .3 : beat * .1);
  const list = R.hollow.lights(g), loose = g.critters.filter(k => k.fall || k.burn > 0 || k.mark > 0 || k.rush), at = ([a, b, r], z = 1) => [(px(a) - r * W * z - X0) * FINE, (-b * H - r * H * z - Y0) * FINE, r * W * 2 * z * FINE, r * H * 2 * z * FINE];
  const key = [w, h, X0.toFixed(1), Y0.toFixed(1), ...list.map(l => l[0] + ',' + l[1] + ',' + l[2].toFixed(2) + (l[3] === 'stone' ? 's' + l[4].stone?.look : l[3])), ...loose.map(k => k.x.toFixed(2) + ',' + k.y.toFixed(2))].join(';');
  if (key !== was) {
    was = key; if (!sheet) { sheet = page(w, h); tone = page(w, h); } for (const c of [sheet, tone]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    let q = sheet.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w, h); q.fillStyle = NIGHT; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out'; for (const l of list) q.drawImage(pool('cut'), ...at(l, 1.12)); for (const k of loose) q.drawImage(pool('cut'), (px(k.x) - 48 - X0) * FINE, (-k.y * H - 48 - Y0) * FINE, 96 * FINE, 96 * FINE);
    q = tone.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w, h); q.globalCompositeOperation = 'lighter'; for (const l of list) { const s = l[4]; q.globalAlpha = l[3] === 'stone' ? .8 : .34; q.drawImage(pool(l[3] === 'lamp' ? GOLD : HUES[l[3] === 'stone' ? s.stone?.look : s.mate?.kind] || GOLD), ...at(l)); }
  }
  x.globalAlpha = (THICK - glow * .62) * (1 - lift); x.drawImage(sheet, X0, Y0, w / FINE, h / FINE); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = (calm ? .92 : .9 + Math.sin(now / 170) * .05 + Math.sin(now / 97) * .03) * (1 - lift); x.drawImage(tone, X0, Y0, w / FINE, h / FINE);
  if (swell > .02) { x.globalAlpha = Math.min(.8, swell * .8) * (1 - lift); x.drawImage(pool(GOLD), -260, -7.5 * H, 920, 8 * H + 260); } x.restore();
  // The edge of every ledge, so the way up can always be made out.
  x.globalAlpha = 1 - lift; x.strokeStyle = '#a9b9e04a'; x.lineWidth = 2; x.beginPath(); for (const o of g.cells.flat()) if (o) { const X = px(o.c), Y = -e.feet(o.r); x.moveTo(X - 31, Y + 1); x.lineTo(X + 31, Y + 1); } x.stroke(); x.globalAlpha = 1;
  for (const k of g.critters) if (!k.fall && !(k.y < -.6) && !R.hollow.seen(g, k) && (calm || (now / 1000 + k.id * .7) % 3 > .14)) eyes(x, k.type, px(k.x), -k.y * H - 11, k.giant ? 1.7 : k.small ? .8 : k.boss ? 1.35 : 1.12);
}
function eyes(x, type, X, Y, z) {
  const [c, gap, a, b, lean] = EYES[type] || ['#ffffff', 7, 5, 5, 0]; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5; x.drawImage(pool(c), X - 26 * z, Y - 20 * z, 52 * z, 40 * z); x.restore();
  for (const d of [-1, 1]) { x.fillStyle = c; x.beginPath(); x.ellipse(X + d * gap * z, Y, a * z, b * z, d * lean, 0, 7); x.fill(); x.fillStyle = '#150b20'; x.beginPath(); x.ellipse(X + d * gap * z, Y, 1.7 * z, b * .75 * z, 0, 0, 7); x.fill(); }
}
// How far a mate's light would reach as stone, while its panel is open.
function reach(x, q, R, e) { const r = R.GLOW.stone; x.save(); for (const [c, w] of [['#1c1430', 6], ['#ffd98a', 3]]) { x.strokeStyle = c; x.lineWidth = w; x.setLineDash([10, 9]); x.beginPath(); x.ellipse(e.px(q.c), -(q.r + .3) * e.H, r * e.W, r * e.H, 0, 0, 7); x.stroke(); } x.restore(); }

// ---------- the hall ----------
// The inside of the giant where the sky would be: ribs of stone, hanging rock and gold veins, with the heart's glow on them from somewhere out of sight below. "warm" is how far the glow has come up by the end of the run.
const hall = warm => c => {
  const t = c.getTransform(), w = c.canvas.width / t.a, h = c.canvas.height / t.d, rnd = (s => () => (s = s * 48271 % 2147483647) / 2147483647)(77);
  const G = c.createRadialGradient(w * .5, h * 1.02, 0, w * .5, h * 1.02, h * .95); G.addColorStop(0, warm ? '#ffb34799' : '#ff9a4a55'); G.addColorStop(.5, warm ? '#c8703a44' : '#a0563a22'); G.addColorStop(1, '#a0563a00'); c.fillStyle = G; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const X = rnd() * w, Y = rnd() * h * .9, z = 14 + rnd() * 46; c.fillStyle = i % 2 ? '#ffffff08' : '#00000028'; c.beginPath(); for (let j = 0; j < 7; j++) { const a = j * .9 + rnd() * .5, r = z * (.6 + rnd() * .5); c.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r * .7); } c.fill(); }
  c.lineCap = 'round'; for (let i = 3; i >= 0; i--) { const u = 1 - i * .2, y = h * (.03 + i * .055), half = w * (.62 * u + .05), wd = w * .075 * u; for (const [k, dw, dx] of [['#0c0912', 1.3, 2], [['#3f3647', '#352d3e', '#2c2535', '#241f2d'][i], 1, 0], ['#ffcf9a14', .3, -wd * .28]]) { c.strokeStyle = k; c.lineWidth = wd * dw; c.beginPath(); c.moveTo(w * .5 - half + dx, h * 1.05); c.bezierCurveTo(w * .5 - half * 1.08 + dx, h * .38, w * .5 - half * .7, y, w * .5, y); c.bezierCurveTo(w * .5 + half * .7, y, w * .5 + half * 1.08 + dx, h * .38, w * .5 + half + dx, h * 1.05); c.stroke(); } }
  for (const [col, tall, n] of [['#2b2534', .115, 9], ['#17131f', .08, 13]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= n; i++) { const X = i / n * w, Y = h * tall * (.35 + rnd() * .65); c.lineTo(X - w / n * .3, h * .025); c.lineTo(X, Y); c.lineTo(X + w / n * .28, h * .03); } c.lineTo(w, 0); c.fill(); }
  for (let i = 0; i < 8; i++) { const P = [[rnd() * w, rnd() * h * .16 + (i > 4 ? h * .3 * rnd() : 0)]]; for (let j = 0; j < 5; j++) P.push([P[j][0] + (rnd() - .5) * 34, P[j][1] + rnd() * 15]); for (const [k, l] of [[warm ? '#ffb34744' : '#ffb34726', 6], [warm ? '#ffd98a' : '#ffb347aa', 1.6]]) { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); P.forEach(p => c.lineTo(...p)); c.stroke(); } }
};
const off = [[-3, -3, 1]];
root.Valley.AIR[HERE] = { hall: true, sky: ['#1b1723', '#2a2431', '#2e2735', '#1d1824'], stops: [0, .3, .62, .92], draw: hall(false), clouds: off, lit: '#6a5a62', mid: '#3a3140', dim: '#1c1722', far: '#241f2b', cliff: '#3a3340', grass: '#5f7a4e', wall: '#5a5560', wall2: '#4b4652', glow: '#ffb347', deep: '#0c0910', shelf: '#968c98', wood: '#2a2430' };
root.Scene.SKIES[HERE] = { sky: ['#1b1723', '#2a2431', '#3a2a30', '#6a4530'], sun: '#ffcf8a', far: '#2a2431', near: '#1d1824', wall: '#3f3a48', wall2: '#35303e', joint: '#231f2b', ledge: '#a79ca8', ledge2: '#5f5668', moss: '#8fae6a', moss2: '#5a7548', bloom: '#ffcf8a', ui: '#ff6b4a', deep: '#0c0910' };
root.Sky.LATE[HERE] = { sky: ['#2a1f24', '#4a3230', '#6a4630', '#8a5a34'], stops: [0, .3, .62, .92], draw: hall(true), lit: '#c89a6a', mid: '#6a4a40', dim: '#2c2028', far: '#3a2a2c', cliff: '#544248', grass: '#86a05a', wall: '#6e625e', wall2: '#5c5250', glow: '#ffc46a', shelf: '#b4a294', clouds: off, light: { x: .5, y: 16, col: '#ffb84a', last: .5 } };
root.Dark = { draw, eyes, reach, EYES, HUES };
})(globalThis);
