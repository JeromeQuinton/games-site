// The grander look of the towers: alcoves behind the ledges, thick ivy, carvings inlaid with gold, pennants and shafts of light.
// Everything on the wall is painted once into the backdrop (valley.js calls it), so it costs nothing in a fight. Only the soft shadows and the lanes at the end are drawn live.
//
// Rules that keep the fight readable:
// - Mates and critters are the brightest, sharpest things on the wall. An alcove is dark behind them, and nothing painted here has a face, a dark outline on a pale shape, or a round glow.
// - No ivy over a window, and none where critters climb: only the edges, the parapet and the ledges' fronts.
// - Hollow Mountain's hall ("hall") has its own dark, so it only gets the alcoves and the carving.
(function (root) {
const S = root.Scene, C = root.Carved, { W, H } = S, { mix, dice, INK, TAU } = C;
const TOP = -6 * H, ledge = r => -r * H - 11;
// Each land's own trim: the cloth of its pennants, and the metal inlaid in its stone.
const TRIM = [['#1f7f7a', '#e9b64c'], ['#8c2f5e', '#f0b45a'], ['#1d4f86', '#e6c877'], ['#2a63b0', '#f2d58c'], ['#2b6d78', '#dfe7d2'], ['#5a3aa4', '#f0cf8a'], ['#1c8f8a', '#ffc065'], ['#a3301f', '#ffbe55'], ['#7a1f62', '#ff9f5a'], ['#7a3f9a', '#ffe08a'], ['#4a3a5e', '#ffb84f']];
const trim = i => TRIM[i] || TRIM[0];
const arch = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w * .42); c.bezierCurveTo(x - w / 2, y - h + w * .1, x - w * .24, y - h, x, y - h); c.bezierCurveTo(x + w * .24, y - h, x + w / 2, y - h + w * .1, x + w / 2, y - h + w * .42); c.lineTo(x + w / 2, y); c.closePath(); };
// The builders' mark: a bud between two curling leaves, over a small bar. A dark line, and a lit one just below it, make it look cut into the stone.
const MARK = (c, x, y, z) => { const at = (u, v) => [x + u * z, y + v * z]; c.beginPath(); c.moveTo(...at(0, -1)); c.quadraticCurveTo(...at(.42, -.45), ...at(0, .16)); c.quadraticCurveTo(...at(-.42, -.45), ...at(0, -1)); for (const d of [-1, 1]) { c.moveTo(...at(d * .1, .3)); c.bezierCurveTo(...at(d * .3, -.1), ...at(d * .42, -.5), ...at(d * .92, -.56)); c.bezierCurveTo(...at(d * .74, -.36), ...at(d * 1.02, .22), ...at(d * .1, .3)); } c.rect(x - z * .34, y + z * .46, z * .68, z * .17); };
const inlay = (c, x, y, z, gold, a = 1) => { c.save(); c.globalAlpha = a; c.translate(-.5, -.7); MARK(c, x, y, z); c.fillStyle = '#120c14'; c.fill(); c.translate(.9, 1.3); MARK(c, x, y, z); c.fillStyle = '#fff3cf66'; c.fill(); c.translate(-.4, -.6); MARK(c, x, y, z); const G = c.createLinearGradient(x - z, y - z, x + z, y + z * .5); G.addColorStop(0, mix(gold, '#ffffff', .55)); G.addColorStop(.45, gold); G.addColorStop(1, mix(gold, '#5a2a10', .5)); c.fillStyle = G; c.fill(); c.restore(); };
// ---------- ivy ----------
// A spray of pointed leaves along a line: dark ones underneath, then the land's own green, then a few the sun has caught.
function ivy(c, pts, tones, r, size = 5, thick = 1) {
  const all = []; for (let i = 1; i < pts.length; i++) { const [a, b, u = 1] = pts[i - 1], [d, e, v = 1] = pts[i], n = Math.max(2, Math.round(Math.hypot(d - a, e - b) / (size * .62) * thick)); for (let j = 0; j < n; j++) { const k = j / n, w = (u + (v - u) * k) * size; all.push([a + (d - a) * k + (r() - .5) * w * 2.4, b + (e - b) * k + (r() - .5) * w * 1.3, w * (.75 + r() * .5), .5 + r() * 2.1]); } }
  const leaf = ([x, y, s, q], k = 1) => { const a = Math.cos(q), b = Math.sin(q), at = (u, v) => [x + (a * u - b * v) * s * k, y + (b * u + a * v) * s * k]; c.moveTo(...at(-.55, 0)); c.quadraticCurveTo(...at(-.35, -.72), ...at(.15, -.5)); c.quadraticCurveTo(...at(.5, -.35), ...at(.95, 0)); c.quadraticCurveTo(...at(.5, .35), ...at(.15, .5)); c.quadraticCurveTo(...at(-.35, .72), ...at(-.55, 0)); };
  c.save(); c.lineJoin = 'round'; c.fillStyle = '#0a0c1a55'; c.beginPath(); c.translate(2.2, 3); for (const o of all) leaf(o, 1.15); c.fill(); c.translate(-2.2, -3);
  c.fillStyle = c.strokeStyle = INK; c.lineWidth = 1.7; c.beginPath(); for (const o of all) leaf(o, 1.05); c.stroke(); c.fill();
  all.forEach((o, i) => { c.fillStyle = tones[i % 5 === 0 ? 0 : i % 5 < 3 ? 1 : 2]; c.beginPath(); leaf(o); c.fill(); });
  c.strokeStyle = tones[3] + '99'; c.lineWidth = .7; c.beginPath(); for (const [x, y, s, q] of all) { c.moveTo(x - Math.cos(q) * s * .4, y - Math.sin(q) * s * .4); c.lineTo(x + Math.cos(q) * s * .7, y + Math.sin(q) * s * .7); } c.stroke();
  c.fillStyle = tones[3]; c.beginPath(); all.forEach((o, i) => { if (i % 6 === 2) leaf([o[0] - 1, o[1] - 1.2, o[2] * .62, o[3]]); }); c.fill(); c.restore();
}
const PETAL = { 0: '#ff8fbe', 1: '#ffd27a', 2: '#a8ecff', 9: '#fff08a' };
// ---------- on the wall, before the windows and ledges ----------
function* wall(c, p, i, map) {
  const r = dice(300 + i), gold = trim(i)[1];
  // light from the upper left falls across a round wall
  c.save(); c.beginPath(); c.rect(2, TOP - 26, 396, 6 * H + 90); c.clip(); let G = c.createLinearGradient(0, 0, 400, 0); G.addColorStop(0, p.deep + '00'); G.addColorStop(.16, p.lit + '2a'); G.addColorStop(.32, p.lit + '30'); G.addColorStop(.55, p.lit + '08'); G.addColorStop(.8, p.deep + '30'); G.addColorStop(1, p.deep + '70'); c.fillStyle = G; c.fillRect(2, TOP - 26, 396, 6 * H + 90);
  c.restore(); yield;
  // an alcove behind every ledge
  for (const [row, line] of map.entries()) { for (const [k, ch] of [...line].entries()) if (ch === '#') {
    const x = 20 + k * W + 36, y = ledge(row) + 4, w = 59, h = 66; c.save(); arch(c, x, y, w + 5, h + 3); c.fillStyle = mix(p.wall, p.shelf, .3) + '90'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#0a0c1a70'; c.stroke();   // its dressed edge
    arch(c, x, y, w, h); c.clip(); G = c.createLinearGradient(x - w / 2, y - h, x + w / 2, y); G.addColorStop(0, mix(p.deep, p.wall2, .22)); G.addColorStop(.6, mix(p.deep, p.wall2, .52)); G.addColorStop(1, mix(p.deep, p.wall, .78)); c.fillStyle = G; c.fillRect(x - w, y - h - 2, w * 2, h + 4);
    c.strokeStyle = '#04050c44'; c.lineWidth = 1.2; c.beginPath(); for (let j = 0; j < 5; j++) { const Y = y - 6 - j * 13; c.moveTo(x - w / 2, Y); c.lineTo(x + w / 2, Y); for (const d of [-16, 4, 22]) { c.moveTo(x + d + (j % 2) * 9, Y); c.lineTo(x + d + (j % 2) * 9, Y - 13); } } c.stroke();   // courses at the back
    MARK(c, x, y - h * .5, 13); c.fillStyle = '#04050c38'; c.fill(); c.translate(.8, 1); MARK(c, x, y - h * .5, 13); c.strokeStyle = p.lit + '1c'; c.lineWidth = .8; c.stroke(); c.translate(-.8, -1);
    c.strokeStyle = '#03040a5c'; c.lineWidth = 8; c.save(); c.translate(2.5, 3.5); arch(c, x, y, w, h); c.stroke(); c.restore();   // the depth of its near side
    G = c.createLinearGradient(x + w * .12, 0, x + w / 2, 0); G.addColorStop(0, p.glow + '00'); G.addColorStop(1, p.glow + '58'); c.fillStyle = G; c.fillRect(x, y - h, w / 2, h);   // light on its far side
    c.restore(); c.save(); arch(c, x, y, w, h); c.strokeStyle = p.lit + '58'; c.lineWidth = 1; c.translate(.7, .9); c.stroke(); c.restore();
  } yield; }
  if (p.lava) for (let k = 1; k < 5; k++) for (const y of [-60, -190, -330, -455]) { if (r() < .35) continue; let X = 20 + k * W, Y = y - r() * 40; const pts = [[X, Y]]; for (let j = 0; j < 5; j++) pts.push([20 + k * W + (r() - .5) * 7, Y += 8]); C.on(c, 5, () => C.rune(p.lava, 1.4, pts)); }   // fire in the joints between the columns
  c.save(); c.beginPath(); c.rect(2, TOP - 26, 396, 6 * H + 90); c.clip();
  if (!p.hall) { c.globalCompositeOperation = 'lighter'; for (const [x, w, a] of [[-30, 74, '30'], [90, 46, '26'], [178, 96, '2c'], [330, 40, '20']]) { G = c.createLinearGradient(x, TOP, x + 150, 0); G.addColorStop(0, p.glow + a); G.addColorStop(.75, p.glow + '0a'); G.addColorStop(1, p.glow + '00'); c.fillStyle = G; c.beginPath(); c.moveTo(x, TOP + 14); c.lineTo(x + w, TOP + 14); c.lineTo(x + w + 190, 40); c.lineTo(x + 150, 40); c.fill(); } }
  c.restore(); yield;
  // moss in the joints, thicker near the ground
  if (p.kind !== 'snow') { const t = root.Valley.tuft(p); for (let n = 0; n < 70; n++) { const row = Math.floor(r() * r() * 17), y = 36 - row * 31 + 28, x = 8 + r() * 380, w = 8 + r() * 26; if (blocked(map, x, y) || blocked(map, x + w, y)) continue; c.fillStyle = t[0] + '90'; c.beginPath(); c.ellipse(x + w / 2, y, w / 2, 1.8, 0, 0, TAU); c.fill(); c.fillStyle = t[2] + '80'; for (let j = 0; j < w / 3; j++) c.fillRect(x + r() * w, y - 1.4 - r() * 1.4, 1.6, 1.2); } }
  yield;
}
// Is this spot in a window or an alcove?
const blocked = (map, x, y) => { const k = Math.floor((x - 20) / W), row = Math.floor((-y + 3) / H); return row >= 0 && (map[row] || '')[k] !== undefined && Math.abs(x - 56 - k * W) < 33 && y > -row * H - 80; };
// ---------- on the ledges ----------
function* ledges(c, p, i, map) {
  const gold = trim(i)[1];
  for (const [row, line] of map.entries()) { for (const [k, ch] of [...line].entries()) if (ch === '#') {
    const x = 20 + k * W, y = ledge(row); inlay(c, x + 36, y + 11, 5.4, gold, .95); c.strokeStyle = mix(gold, '#3a1c10', .25) + 'b0'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 9, y + 10.6); c.lineTo(x + 27, y + 10.6); c.moveTo(x + 45, y + 10.6); c.lineTo(x + W - 9, y + 10.6); c.stroke(); c.strokeStyle = '#fff3cf40'; c.beginPath(); c.moveTo(x + 9, y + 11.6); c.lineTo(x + 27, y + 11.6); c.moveTo(x + 45, y + 11.6); c.lineTo(x + W - 9, y + 11.6); c.stroke();
    const G = c.createLinearGradient(x, 0, x + W, 0); G.addColorStop(0, p.lit + 'd0'); G.addColorStop(.5, p.lit + '50'); G.addColorStop(1, p.lit + '00'); c.strokeStyle = G; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + 2.6, y + 9); c.lineTo(x + 2.6, y + 1); c.stroke();   // the sun on its near corner
  } yield; }
}
// ---------- the crown of the tower, and its ivy ----------
function* crown(c, p, i) {
  const r = dice(500 + i), [cloth, gold] = trim(i), t = root.Valley.tuft(p), snow = p.kind === 'snow';
  for (let k = 0; k < 7; k++) inlay(c, 26.5 + k * 58, TOP - 6.4, 7, gold);
  yield;
  // pennants between the corbels
  // (none on a tower that wears banners of its own, decorlook.js)
  if (!(root.DecorLook && root.DecorLook.at(i)[1])) for (let k = 0; k < 8; k++) { const x = 44 + k * 43 + 0.5, y = TOP + 1, h = k % 2 ? 24 : 30, w = 7.5, path = q => { c.beginPath(); c.moveTo(x - w + q, y); c.lineTo(x + w - q, y); c.lineTo(x + w - q, y + h - q * 1.6); c.lineTo(x, y + h - 7 - q * .4); c.lineTo(x - w + q, y + h - q * 1.6); c.closePath(); };
    c.save(); c.translate(2.4, 3); path(0); c.fillStyle = '#05081466'; c.fill(); c.restore(); path(0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.fillStyle = gold; c.fill(); path(1.5); let G = c.createLinearGradient(x - w, y, x + w, y); const col = k % 2 ? mix(cloth, '#ffffff', .12) : cloth; G.addColorStop(0, mix(col, '#ffffff', .3)); G.addColorStop(.35, col); G.addColorStop(.6, mix(col, '#0a0614', .3)); G.addColorStop(1, col); c.fillStyle = G; c.fill(); MARK(c, x, y + h * .44, 4.6); c.fillStyle = mix(gold, '#ffffff', .25); c.fill(); G = c.createLinearGradient(0, y, 0, y + 10); G.addColorStop(0, '#05081499'); G.addColorStop(1, '#05081400'); path(0); c.fillStyle = G; c.fill(); }
  yield; if (p.hall) return;
  // ivy down both edges, and spilling over the parapet
  const z = snow ? 3.4 : 5, T = snow ? [mix(p.tree || p.cliff, '#0a1430', .35), p.tree || p.cliff, mix(p.tree || p.cliff, '#ffffff', .22), '#ffffff'] : t;
  const runs = snow ? [[[4, TOP + 8, 1.3], [7, TOP + 70, .6]], [[396, TOP + 6, 1.3], [392, TOP + 96, .6]], [[2, -160, 1], [8, -96, 1.2], [3, -40, 1]], [[398, -120, 1], [392, -60, 1.2], [398, 0, 1]]]
    : [[[3, TOP - 6, 1.5], [9, TOP + 50, 1.2], [5, TOP + 120, .8], [9, TOP + 172, .5]], [[397, TOP - 8, 1.6], [390, TOP + 60, 1.2], [395, TOP + 140, .9], [391, TOP + 214, .5]], [[1, -196, .8], [8, -130, 1.2], [3, -66, 1.5], [6, 10, 1.7]], [[399, -170, .8], [391, -110, 1.2], [397, -52, 1.4], [393, 12, 1.7]]];
  for (const o of runs) { ivy(c, o, T, r, z); yield; }
  const over = snow ? [] : [[[74, TOP - 17, 1], [112, TOP - 16, 1.2], [122, TOP - 4, .7]], [[262, TOP - 17, 1], [300, TOP - 16, 1.2], [344, TOP - 17, .8]]]; for (const o of over) ivy(c, o, T, r, 4.2, .8);
  if (!snow) for (const [x, y, s] of [[8, TOP + 40, 4], [391, TOP + 84, 4.4], [6, -72, 4.6], [393, -46, 4.6], [10, -20, 4]]) C.on(c, Math.round(x + y), () => C.flower(x, y, s, PETAL[i] || '#ffc27a'));
  if (snow) { c.fillStyle = '#ffffff'; for (const o of runs) for (const [x, y, s] of o) { c.beginPath(); c.ellipse(x, y, 7 * s, 2.6 * s, 0, 0, TAU); c.fill(); } }
  yield;
}
// ---------- drawn live, from small pictures painted once ----------
let kept = new Map(); if (root.document) document.addEventListener('repaint', () => { kept = new Map(); });
const pic = (key, w, h, f) => { let e = kept.get(key); if (!e) { if (kept.size > 160) kept = new Map(); e = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(e.getContext('2d')); kept.set(key, e); } return e; };
// A shadow, painted once at the size it is shown and put down dot for dot, which costs a fraction of a stretched one.
const lay = (x, X, Y, w, h) => { const m = x.getTransform(), W = Math.max(1, Math.round(w * m.a / 2) * 2), T = Math.max(1, Math.round(h * m.a / 2) * 2); if (m.b || W > 400) return x.drawImage(shadow(), X, Y, w, h); const e = pic('lay' + W + '.' + T, W, T, q => q.drawImage(shadow(), 0, 0, W, T)); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(e, Math.round(m.e + X * m.a), Math.round(m.f + Y * m.d)); x.setTransform(m); };
const HEX = new Map(), hex = c => { let k = HEX.get(c); if (k === undefined) { k = /^#[0-9a-f]{3}$/i.test(c) ? '#' + [...c.slice(1)].map(q => q + q).join('') : /^#[0-9a-f]{6}$/i.test(c) ? c : null; HEX.set(c, k); } return k; };
const shadow = () => pic('shadow', 64, 64, q => { const G = q.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, '#05060ec8'); G.addColorStop(.5, '#05060e80'); G.addColorStop(1, '#05060e00'); q.fillStyle = G; q.fillRect(0, 0, 64, 64); });
// Broken stone and bursts are drawn as shapes: a picture turned and stretched each time cost a quarter more in a heavy blow. In a crowd they lose their finer faces.
const CHIP = [[[-1, -.4], [-.2, -1], [.8, -.7], [1, .3], [.1, 1], [-.8, .6]], [[-.9, -.7], [.4, -1], [1, -.1], [.5, .9], [-.6, .8], [-1, .1]], [[-.7, -.9], [.7, -.8], [1, .4], [-.1, .9], [-1, .3]]], MID = [.1, -.1], RAYS = [1, .62, .84, .56, .72];
const TONES = new Map(), tone = (a, b, k) => { const n = a + b + k; let c = TONES.get(n); if (!c) TONES.set(n, c = mix(a, b, k)); return c; };
const live = {
  // What stands on a ledge touches it: a flat soft shadow under its feet.
  ground(x, X, Y, w = 27) { if (!root.Clear.on) lay(x, X - w, Y - 5, w * 2, 11); },
  // A climber's shadow falls on the wall behind it, down and to the right. Left out in a crowd, where clear.js puts a light there.
  cast(x, X, Y, r) { lay(x, X - r + 4, Y - r + 7, r * 2, r * 2); },
  // A lane of light up one column, soft at its sides. Flat strips side by side: a blend over the whole height made a crowded fight half as slow again. In a crowd it is one strip.
  lane(x, X, half, top, foot, col, a) { x.fillStyle = col.slice(0, 7); const was = x.globalAlpha, h = foot - top, n = half * .09; x.globalAlpha = was * a; if (root.Clear.on) { x.fillRect(X - half + n, top, (half - n) * 2, h); x.globalAlpha = was; return; } x.fillRect(X - half + n * 3, top, (half - n * 3) * 2, h); for (let i = 0; i < 3; i++) { x.globalAlpha = was * a * (i + 1) / 4; x.fillRect(X - half + n * i, top, n, h); x.fillRect(X + half - n * (i + 1), top, n, h); } x.globalAlpha = was; },
  // A spark: a bright core in a small star of its own colour. False if the colour can't be used, and the caller draws a plain dot.
  spark(x, col, X, Y, r) { const c = !root.Clear.on && hex(col); if (!c) return false; const e = pic('spark' + c, 40, 40, q => { const G = q.createRadialGradient(20, 20, 0, 20, 20, 19); G.addColorStop(0, c + 'aa'); G.addColorStop(.45, c + '44'); G.addColorStop(1, c + '00'); q.fillStyle = G; q.fillRect(0, 0, 40, 40); q.translate(20, 20); for (const [k, z] of [[mix(c, '#2a1010', .3), 13], [c, 11.4], ['#ffffff', 6]]) { q.fillStyle = k; q.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = i % 2 ? z * .5 : z; q.lineTo(Math.cos(a) * R, Math.sin(a) * R); } q.fill(); } }); const z = r * 2.1; x.drawImage(e, X - z, Y - z, z * 2, z * 2); return true; },
  // A piece of broken stone with three faces, lit from the upper left. "n" picks its shape.
  rubble(x, col, n, X, Y, a, r) { const c = hex(col) || '#b9b4a4', P = CHIP[n % 3], C = Math.cos(a) * r, D = Math.sin(a) * r, at = p => x.lineTo(X + p[0] * C - p[1] * D, Y + p[0] * D + p[1] * C), go = l => { x.beginPath(); l.forEach(at); x.closePath(); }; go(P); x.strokeStyle = INK; x.lineWidth = 3; x.lineJoin = 'round'; x.stroke(); x.fillStyle = c; x.fill(); if (root.Clear.on) return; go([P[0], P[1], P[2], MID]); x.fillStyle = tone(c, '#ffffff', .5); x.fill(); go([MID, P[2], P[3], P[4]]); x.fillStyle = tone(c, '#1c1030', .42); x.fill(); },
  // The burst of a blow: long and short points, white-hot in the middle, gold at the tips.
  burst(x, col, X, Y, a, r) { const c = hex(col) || '#ffffff', go = (z, k, f) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 20; i++) { const b = a + i * TAU / 20, R = i % 2 ? z * k : z * RAYS[i / 2 % 5]; x.lineTo(X + Math.cos(b) * R, Y + Math.sin(b) * R); } x.closePath(); x.fill(); }; go(r * .96, .34, '#ff9a2e'); if (!root.Clear.on) go(r * .82, .32, tone('#ffd76a', c, .35)); go(r * .62, .34, tone(c, '#ffffff', .6)); },
  // A ring of force: a wide soft edge and a thin bright one, thinner as it spreads.
  ring(x, o) { const u = Math.max(0, 1 - o.r / o.max); if (o.r < 0 || !u) return; x.strokeStyle = o.c; x.globalAlpha = u * .45; x.lineWidth = 5 + u * 9; x.beginPath(); x.arc(o.x, o.y, o.r, 0, TAU); x.stroke(); x.strokeStyle = '#fffbe8'; x.globalAlpha = u; x.lineWidth = 1 + u * 2.6; x.beginPath(); x.arc(o.x, o.y, o.r + 1.5, 0, TAU); x.stroke(); }
};
root.Grand = { inlay, wall, ledges, crown, trim, ...live };
})(globalThis);
