// Small life in the scenery behind the climb: smoke, birds, swaying trees, lamps in far windows. Drawing only: it reads the run and never changes it.
// It lives in two places the tower leaves open: the strip of sky over the battlements, and the arched windows. Each land is a file of its own (life-*.js) that fills Life.LANDS.
//
// Rules that keep it from being taken for something that matters:
// - Nothing here has a dark outline, a face, or a bright round shape on the wall. Critters, boulders, lanterns and marks have those.
// - Everything is far away: hazy colours from the land's own sky, and never more than a quarter of a critter's size.
// - It goes quiet with a boss up, in a crowd, in a gust, or with an open column marked. On a calm screen or a slow phone it is one still picture.
(function (root) {
const S = root.Scene, C = root.Carved, { W, H } = S, { mix } = C, ROOF = -6 * H - 49, DEEP = 90, WIDE = 80;   // the top edge of the wall, how far a hill runs down beside a tower narrower than the screen
const CROWD = 5, FADE = .7, STEPS = 8, PATIENCE = 9;   // climbers it goes quiet at, seconds to fade, how finely the evening colours change, and how long a cheer waits for a clear wall
const LANDS = {}, FAR = 99;
const L = { t: 0, on: 0, u: 0, lit: 0, startle: FAR, from: 200, cheer: FAR, won: FAR, wind: 0, p: null, stage: -1, still: false };
let run = null, slow = false, boss = false, due = 0, where = [], sets = {};   // two sets of pictures: one with the moving parts left out, one with them painted in at rest
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
const forget = () => { sets = {}; };
if (root.document) document.addEventListener('repaint', forget);
// The land's colours at this point of the evening.
function palette(i, u) { const a = root.Valley.AIR[i], b = { ...a, ...root.Sky.LATE[i] }, p = { u }; for (const k of ['lit', 'mid', 'dim', 'far', 'cliff', 'grass', 'glow', 'deep', 'tree', 'shelf']) if (a[k]) p[k] = mix(a[k], b[k], u); p.sky = a.sky.map((k, j) => mix(k, b.sky[j], u)); return p; }
const holes = i => root.Rules.MAPS[root.Rules.STAGES[i].map].ledges.flatMap((row, r) => [...row].flatMap((ch, c) => ch === '#' ? [] : [{ x: 20 + c * W + 36, y: -r * H + 1, c, r }])).map((o, n) => ({ ...o, n }));
const arch = c => { c.beginPath(); c.moveTo(-22, 0); c.lineTo(-22, -49); c.arc(0, -49, 22, Math.PI, 0); c.lineTo(22, 0); c.closePath(); };
// Everything that stands still. With "rest" the parts that sway are painted into it too, standing upright.
function paint(land, z, view, rest) {
  const high = land.high || 36, sill = land.sill || 34, side = Math.min(WIDE, Math.max(0, view.ox / view.s)), strip = canvas((400 + side * 2) * z, (high + DEEP) * z); strip.high = high; strip.side = side; const c = strip.getContext('2d'); c.scale(z, z); c.translate(side, high); land.far(c, L); if (rest && land.stir) land.stir(c, L);
  c.clearRect(3, .5, 394, DEEP + 2); c.globalCompositeOperation = 'destination-out'; const G = c.createLinearGradient(0, 0, 0, DEEP); G.addColorStop(0, '#0000'); G.addColorStop(1, '#000'); c.fillStyle = G; c.fillRect(-side - 1, 0, 402 + side * 2, DEEP + 2);   // the tower stands in front, and beside it the hills sink into haze
  if (side === WIDE) for (const d of [-1, 1]) { const X = 200 + d * (200 + side), E = c.createLinearGradient(X, 0, X - d * 40, 0); E.addColorStop(0, '#000'); E.addColorStop(1, '#0000'); c.fillStyle = E; c.fillRect(Math.min(X, X - d * 40), -high, 40, high + DEEP + 2); }   // on a wide screen the hills end in haze too
  const panes = where.map(o => { const e = canvas(46 * z, (sill + 1) * z), q = e.getContext('2d'); e.sill = sill; q.scale(z, z); q.translate(23, sill); arch(q); q.clip(); land.pane(q, L, o); if (rest && land.peek) land.peek(q, L, o); return e; }); return { strip, panes };
}
// Put a painted picture down dot for dot when the tower stands still, which is far cheaper than stretching it. (px, py, pw, ph) is a part of it.
function lay(x, m, z, pic, X, Y, px = 0, py = 0, pw = pic.width, ph = pic.height) { if (pw < 1 || ph < 1) return; if (Math.abs(m.a - z) < 1e-6) x.drawImage(pic, px, py, pw, ph, Math.round(m.e + X * z) + px, Math.round(m.f + Y * z) + py, pw, ph); else x.drawImage(pic, px, py, pw, ph, m.e + (X + px / z) * m.a, m.f + (Y + py / z) * m.d, pw / z * m.a, ph / z * m.d); }
root.Life = {
  LANDS, L, ROOF, get quiet() { return L.on === 0; }, get slow() { return slow; },
  // What just happened in the run.
  hear(e) { if (e.t === 'slam' && L.startle > 1.2) { L.startle = 0; L.from = 20 + (e.c + .5) * W; } else if (e.t === 'gust') L.wind = e.dir; },
  // Once a picture. "marked" says a warning is showing somewhere on the wall.
  step(g, dt, i, calm, marked) {
    if (run !== g) { run = g; slow = boss = false; due = 0; Object.assign(L, { t: 0, on: 0, startle: FAR, cheer: FAR, won: FAR, wind: 0 }); }
    if (!g || !LANDS[i] || g.lesson) return; if (L.stage !== i) { L.stage = i; where = holes(i); forget(); }
    if (root.Smooth.sharp < 2) slow = true;   // the first thing a slow phone gives up, for the rest of the run
    L.still = calm || slow; const up = g.critters.filter(k => !k.fall), had = boss; boss = up.some(k => k.boss);
    if (had && !boss && !g.over) due = PATIENCE; if (g.over === 'won' && L.won === FAR) { L.won = L.cheer = 0; due = 0; }
    const busy = !g.over && (boss || up.length > CROWD || !!g.dark || !!g.wind.dir || marked) || g.over === 'lost';
    if (due > 0) { due -= dt; if (!busy) { L.cheer = 0; due = 0; } }
    L.on = L.still ? 0 : Math.max(0, Math.min(1, L.on + (busy ? -dt : dt) / FADE)); L.t += dt; for (const k of ['startle', 'cheer', 'won']) if (L[k] < FAR) L[k] = Math.min(FAR, L[k] + dt); if (L.startle > 6) L.wind *= Math.max(0, 1 - dt * .3);
    L.lit = Math.min(1, (g.over === 'won' ? 99 : g.endless ? 0 : g.paid || 0) / root.Rules.plan(g).waves.length);
  },
  // Straight after the backdrop, in the tower's own measure.
  draw(x, g, view, i) {
    const land = LANDS[i]; if (!land || run !== g || g.lesson || L.stage !== i) return; const z = view.d * view.s, u = Math.round(root.Sky.shown[0] * STEPS) / STEPS, k = [z.toFixed(3), view.w, i, u, Math.round(L.lit * 10)].join(), rest = L.still || !L.on; let set = sets[rest];
    // painted at rest, nothing is caught mid-sway
    if (!set || set.key !== k) { L.u = u; L.p = palette(i, u); const { t, startle, on } = L; if (rest) L.t = L.on = 0, L.startle = FAR; set = sets[rest] = { key: k, ...paint(land, z, view, rest) }; Object.assign(L, { t, startle, on }); }
    const { strip, panes } = set;
    const m = x.getTransform(), top = Math.ceil((strip.high + 1) * z), edge = Math.ceil((strip.side + 2) * z), at = ROOF - strip.high; x.setTransform(1, 0, 0, 1, 0, 0); lay(x, m, z, strip, -strip.side, at, 0, 0, strip.width, top); if (strip.side > 1) { const deep = strip.height - top; lay(x, m, z, strip, -strip.side, at, 0, top, edge, deep); lay(x, m, z, strip, -strip.side, at, strip.width - edge, top, edge, deep); }
    where.forEach((o, n) => lay(x, m, z, panes[n], o.x - 23, o.y - panes[n].sill)); x.setTransform(m);
    if (rest) return;
    x.save(); x.translate(0, ROOF); if (land.stir) land.stir(x, L); if (land.fly) { x.globalAlpha = L.on; land.fly(x, L); } x.restore();
    if (land.peek) for (const o of where) { x.save(); x.translate(o.x, o.y); land.peek(x, L, o); x.restore(); }
  }
};
// ---------- shared brushes ----------
const TAU = Math.PI * 2, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), dice = n => { const f = Math.sin(n * 127.1 + 3.7) * 43758.5; return f - Math.floor(f); };
Object.assign(root.Life, { ease, dice, TAU,
  // A far hill whose top follows f(x).
  ridge(c, f, col) { c.fillStyle = col; c.beginPath(); c.moveTo(-WIDE, DEEP); for (let X = -WIDE; X <= 400 + WIDE; X += 8) c.lineTo(X, f(X)); c.lineTo(400 + WIDE, DEEP); c.fill(); },
  // Smoke from (x, y): "tall" units high, leaning by "lean". Soft rounds in one colour, painted together.
  smoke(c, L, x, y, tall, col, lean = 0, seed = 0, strong = .3) { const was = c.globalAlpha; c.fillStyle = col; for (let i = 0; i < 6; i++) { const v = (L.t * .11 + i / 6 + seed) % 1; c.globalAlpha = was * strong * Math.min(1, v * 5) * (1 - v); c.beginPath(); c.arc(x + Math.sin(v * 5 + i + seed * 9) * 2.4 * v + lean * tall * v * v, y - v * tall, 1 + v * 4.2, 0, TAU); c.fill(); } c.globalAlpha = was; },
  // A far bird: two strokes of a wing. "flap" is -1 to 1.
  bird(c, x, y, z, flap) { c.moveTo(x - z, y - flap * z * .7); c.quadraticCurveTo(x - z * .4, y - z * .35, x, y); c.quadraticCurveTo(x + z * .4, y - z * .35, x + z, y - flap * z * .7); },
  // A loose flock that wheels about a wandering middle. A slam sends it up and away, and it drifts back. "o" has n, y, z (size), r (width), beat, seed.
  flock(c, L, o) { const s = L.startle, out = s < 5 ? ease(s * 2.4) * (1 - ease((s - 1.6) / 3.4)) : 0, e = o.seed || 0, cx = 200 + Math.sin(L.t * .13 + e) * 130, cy = o.y + Math.sin(L.t * .21 + e) * 5, side = Math.sign(cx - L.from) || 1; c.beginPath(); for (let i = 0; i < o.n; i++) { const q = L.t * (.5 + dice(i + e) * .16) + i * .75, r = o.r * (1 + dice(i + 9) * .6), x = cx + Math.cos(q) * r * 1.5 + out * (side * 90 + (dice(i + 20) - .5) * 150), y = cy + Math.sin(q) * r * .28 - out * (8 + dice(i + 30) * 14); root.Life.bird(c, x, y, o.z, Math.sin(L.t * o.beat * (out > .05 ? 2.4 : 1) + i * 2)); } c.stroke(); },
  // What a slam does to something that stands at x: a shiver that starts under the slam and dies away.
  shiver(L, x, big = .16) { const s = L.startle - Math.abs(x - L.from) / 500; return s > 0 && s < 1.6 ? Math.sin(s * 13) * big * (1 - s / 1.6) * L.on : 0; },
  // Two hills in a window, the near one with its top at -9 to -12.
  vale(c, o, back, near) { c.fillStyle = back; c.beginPath(); c.moveTo(-23, 0); c.lineTo(-23, -15 - o.n % 2 * 5); c.quadraticCurveTo(-4, -27 - o.n % 3 * 2, 23, -14 - o.n % 3 * 2); c.lineTo(23, 0); c.fill(); c.fillStyle = near; c.beginPath(); c.moveTo(-23, 0); c.lineTo(-23, -9); c.quadraticCurveTo(2, -15, 23, -9); c.lineTo(23, 0); c.fill(); },
  // How far something that turns has gone, by quarter turns, so that it comes to rest where the still picture has it.
  turn(L, a, part) { const q = Math.round(a / part) * part; return (a - q) * L.on; },
  // Tiny people on a far hill, waving. Only while something is worth cheering.
  folk(c, L, spots, col, lamp) { const T = L.cheer; if (T > 5) return; const a = Math.min(1, T * 2, (5 - T) * 1.5), was = c.globalAlpha; c.globalAlpha = was * a; for (const [n, [x, y]] of spots.entries()) { const hop = Math.abs(Math.sin(T * 6 + n * 1.3)) * 1.8, wave = Math.sin(T * 9 + n * 2) * .5, Y = y - hop; c.fillStyle = c.strokeStyle = col; c.lineWidth = .9; c.beginPath(); c.moveTo(x - 1.3, Y); c.lineTo(x + 1.3, Y); c.lineTo(x + .7, Y - 4); c.lineTo(x - .7, Y - 4); c.fill(); c.beginPath(); c.arc(x, Y - 5, 1.2, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x, Y - 3.6); c.lineTo(x + 2.4 + wave, Y - 7); c.moveTo(x, Y - 3.6); c.lineTo(x - 2.4 + wave, Y - 6.6); c.stroke(); if (lamp) { c.fillStyle = lamp; c.fillRect(x + 1.8 + wave, Y - 8.4, 1.5, 1.8); } } c.globalAlpha = was; }
});
})(globalThis);
