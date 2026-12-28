// A slam running along touching stone: the light that cracks from stone to stone, the count that grows with it, tired stones, and the preview before you confirm. Drawing only: the rule is "runOn" in core.js.
(function (root) {
const INK = '#1c1430', TIERS = ['#ffe27a', '#ffb03b', '#ff7d4a', '#ff5fa2'], TAU = Math.PI * 2, HOLD = .55; let links = [], hits = [], count = null, calm = false;
const tier = n => TIERS[Math.min(3, Math.floor((n - 1) / 2))];
// The same two stones always crack along the same line, so nothing jitters from picture to picture.
const rough = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v) - .5; };
function path(o, upTo) { const n = 6, dx = o.b[0] - o.a[0], dy = o.b[1] - o.a[1], d = Math.hypot(dx, dy) || 1, pts = []; for (let i = 0; i <= n; i++) { const f = Math.min(i / n, upTo), off = i && i < n ? rough(o.a[0] + i, o.b[1] - i) * 22 : 0; pts.push([o.a[0] + dx * f - dy / d * off, o.a[1] + dy * f + dx / d * off]); if (i / n >= upTo) break; } return pts; }
function trace(x, pts) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); }
function web(x, X, Y, reach) { x.beginPath(); for (let i = 0; i < 5; i++) { let a = i * TAU / 5 + rough(X, i) * .9, P = X, Q = Y; x.moveTo(P, Q); for (let j = 0; j < 3; j++) { a += rough(Y + j, i) * 1.5; P = Math.max(X - 28, Math.min(X + 28, P + Math.cos(a) * reach / 3)); Q = Math.max(Y - 18, Math.min(Y + 17, Q + Math.sin(a) * reach / 3)); x.lineTo(P, Q); } } }
root.Chain = {
  set calm(v) { calm = v; }, get busy() { return links.length + hits.length > 0 || !!count; }, get count() { return count && count.n; },
  clear() { links = []; hits = []; count = null; },
  // "list" is what core.js worked out: each stone, how many steps away it is, and which stone passed the slam on to it. "at" turns a ledge into a spot on the wall.
  run(list, step, at) { for (const o of list) links.push({ a: at(...o.from), b: at(o.c, o.r), t: -(o.n - 1) * step, T: step, n: o.n }); },
  answer(e, at) { const [X, Y] = at(e.c, e.r); hits.push({ X, Y, n: e.far, t: 0 }); if (hits.length > 24) hits.shift(); count = { X, Y, n: e.n, t: 0 }; },
  step(dt) { for (const o of links) o.t += dt; for (const o of hits) o.t += dt; if (count) count.t += dt; links = links.filter(o => o.t < o.T + HOLD); hits = hits.filter(o => o.t < .6); if (count && count.t > 1.1) count = null; },
  // The light itself: a dark edge so it reads on snow, a warm line, and a white heart.
  draw(x) {
    x.save(); x.lineCap = x.lineJoin = 'round';
    for (const o of links) { if (o.t < 0) continue; const f = calm ? 1 : Math.min(1, o.t / o.T), fade = Math.max(0, Math.min(1, 1 - (o.t - o.T) / HOLD)), pts = path(o, f), w = Math.min(4, 1 + o.n * .5); for (const [c, k] of [[INK, 9 + w], [tier(o.n), 5 + w], ['#fffbe8', 2 + w * .4]]) { x.globalAlpha = fade * (calm ? .7 : 1); x.strokeStyle = c; x.lineWidth = k * (.45 + fade * .55); trace(x, pts); x.stroke(); } if (f < 1) { const p = pts[pts.length - 1]; Fx.light(x, p[0], p[1], 34 + o.n * 3, tier(o.n), 1); } }
    for (const o of hits) { const u = o.t / .6; x.globalAlpha = (1 - u) * (calm ? .6 : 1); x.strokeStyle = INK; x.lineWidth = 7; web(x, o.X, o.Y, 34); x.stroke(); x.strokeStyle = u < .3 ? '#fffbe8' : tier(o.n); x.lineWidth = 3.4; x.stroke(); if (!calm) { x.lineWidth = 6 * (1 - u) + 1; x.beginPath(); x.arc(o.X, o.Y, 26 + u * (50 + Math.min(6, o.n) * 6), 0, TAU); x.stroke(); } }
    x.restore();
  },
  // One count for the whole run, kept above the tumble banner when both are up. It hops to the newest stone, grows, and ends by saying how many answered.
  words(x, other) {
    if (!count) return; const { n, t } = count, done = !links.some(o => o.t < o.T), text = n < 2 ? '' : done ? `${n} stones!` : `${n}`; if (!text) return; const pop = calm ? 1 : t < .12 ? 1.35 - t * 2.9 : 1, z = (26 + Math.min(8, n) * 2.4) * pop;
    x.save(); x.textAlign = 'center'; x.lineJoin = 'round'; x.globalAlpha = Math.min(1, (1.1 - t) * 4); x.font = `800 ${z}px Grandstander, "Trebuchet MS", sans-serif`; const half = x.measureText(text).width / 2 + 8, X = Math.max(half, Math.min(400 - half, count.X)), free = count.Y - 30 - (calm ? 0 : t * 14), Y = other && Math.abs(free - other.y - 14) < 62 ? Math.max(-500, other.y - 48) : free; x.strokeStyle = INK; x.lineWidth = 8; x.strokeText(text, X, Y); x.fillStyle = tier(n); x.fillText(text, X, Y); x.restore();
  },
  // A stone that has just slammed is dark and cracked, and brightens as it recovers. "left" runs from 1 to 0.
  tired(x, X, Y, left) {
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = .28 + .3 * left; x.fillStyle = '#120c20'; x.beginPath(); x.roundRect(X - 29, Y - 20, 58, 40, 7); x.fill();
    const f = .35 + .65 * left; for (const [c, w, d] of [['#d9c7a0', 1.5, 1.4], ['#0d0816', 3, 0]]) { x.globalAlpha = Math.min(1, .35 + left); x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (const [a, b, p, q, m, n] of [[-14, -8, -21, -12, -28, -19], [14, -7, 20, -4, 28, -11], [-13, 9, -20, 7, -28, 15], [13, 10, 18, 16, 27, 18], [3, -15, 7, -20, 5, -25]]) { x.moveTo(X + a + d, Y + b + d); x.lineTo(X + a + (p - a) * f + d, Y + b + (q - b) * f + d); x.lineTo(X + a + (m - a) * f + d, Y + b + (n - b) * f + d); } x.stroke(); } x.restore();
  },
  // Which stones would answer. "sure" is the panel with the button; otherwise a mate is only being held over a ledge.
  preview(x, list, at, sure, now) {
    x.save(); x.lineCap = x.lineJoin = 'round'; for (const o of list) { const pts = path({ a: at(...o.from), b: at(o.c, o.r) }, 1); x.setLineDash(sure ? [] : [3, 8]); for (const [c, w] of [[INK, sure ? 8 : 6], ['#ffb03b', sure ? 4 : 3]]) { x.strokeStyle = c; x.lineWidth = w; trace(x, pts); x.stroke(); } }
    x.setLineDash([]); if (sure) for (const o of list) { const [X, Y] = at(o.c, o.r), lit = calm ? .9 : .55 + .45 * Math.max(0, Math.sin(now / 160 - o.n * .9)); x.globalAlpha = lit; for (const [c, w] of [[INK, 7], ['#ffb03b', 3.5]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.roundRect(X - 32, Y - 22, 64, 43, 9); x.stroke(); } } x.restore();
  }
};
})(globalThis);
