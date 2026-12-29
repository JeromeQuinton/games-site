// How the moving islands, the water, the plank bridges and the undersides are drawn. Shapes only. Off-screen parts are never drawn.
(function (root) {
if (!root.Art) return; const A = root.Art, D = root.Drift, { disc, poly, mix, leaf, halo, plant, yAt, CREAM, INK, LIGHT } = A, { ceil, isUnder, HEAD, clamp = (v, a, b) => v < a ? a : v > b ? b : v } = D, TAU = 6.2832;
const W1 = '#e9fdff', W2 = '#8fe6f5', W3 = '#38b4d8';
const water = t => t.night || t.stars ? ['#dff3ff', '#8fb8ff', '#5a5fe0'] : [W1, W2, W3];

// ---- a sheet of moving water between two heights. way: 1 falls down, -1 falls up.
function sheet(g, x, w, y0, y1, way, time, cols, a = 1) {
  const [c1, c2, c3] = cols, h = y1 - y0; g.save(); g.globalAlpha = .62 * a; g.fillStyle = c3; g.fillRect(x, y0, w, h); g.globalAlpha = .75 * a; g.fillStyle = c2; g.fillRect(x + w * .14, y0, w * .72, h);
  g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const u = (i + .5) / 7, X = x + u * w, sp = 15 + i * 5 % 9, L = 2.2 + i % 3 * 1.4, P = 7.5; g.strokeStyle = i % 2 ? '#ffffff' : c1; g.lineWidth = i % 2 ? .16 : .3; g.globalAlpha = (i % 2 ? .95 : .7) * a; g.beginPath(); for (let y = y0 - P + (((way * time * sp + i * 2.9) % P) + P) % P; y < y1; y += P) { const b = Math.max(y0, y), e = Math.min(y1, y + L); if (e > b) { g.moveTo(X, b); g.lineTo(X, e); } } g.stroke(); }
  g.globalAlpha = .9 * a; g.strokeStyle = c1; g.lineWidth = .22; g.beginPath(); for (const X of [x, x + w]) { g.moveTo(X, y0); g.lineTo(X, y1); } g.stroke(); g.restore();
}
const foam = (g, x, w, y, up, time, c) => { for (let i = 0; i < 6; i++) { const u = (time * 1.6 + i * .37) % 1; g.globalAlpha = 1 - u; disc(g, x + w * (i + .5) / 6 + Math.sin(i * 9 + time) * .3, y - up * u * 2.2, .3 + u * .5, c); } g.globalAlpha = 1; for (let i = 0; i < 5; i++) disc(g, x + w * i / 4, y + Math.sin(time * 5 + i * 2) * .1, .55, c); };
// Chevrons say which way the water goes, before you are in it.
const arrows = (g, x, y0, y1, way, time, col) => { g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = .42; const P = 4.2, s = ((way * time * 5) % P + P) % P; for (let y = y0 + s; y < y1; y += P) { const e = Math.min(1, (y - y0) / 2, (y1 - y) / 2); if (e <= 0) continue; g.globalAlpha = e; g.beginPath(); g.moveTo(x - .85, y - way * .45); g.lineTo(x, y + way * .45); g.lineTo(x + .85, y - way * .45); g.stroke(); } g.globalAlpha = 1; };

// ---- things
A.DRAW.up = (g, o, S, t, time, got) => { const c = water(t), y1 = o.y + 1, y0 = o.y - o.h; halo(g, o.x, o.y - 3, 7, c[1], .7); sheet(g, o.x - 1.9, 3.8, y0, y1, -1, time, c); arrows(g, o.x, y0 + 1, y1 - 1, -1, time, INK); foam(g, o.x - 1.9, 3.8, y1 - .7, 1, time, c[0]); foam(g, o.x - 1.9, 3.8, y0, -1, time + 3, c[0]); };
A.DRAW.down = (g, o, S, t, time, got) => { const c = water(t), y0 = o.y - o.h + .5, y1 = o.y + 1; halo(g, o.x, y0 + 4, 7, c[1], .7); sheet(g, o.x - 1.9, 3.8, y0, y1, 1, time, c); arrows(g, o.x, y0 + 1, y1 - 1, 1, time, INK); foam(g, o.x - 1.9, 3.8, y0 + .4, -1, time, c[0]); foam(g, o.x - 1.9, 3.8, y1 - .7, 1, time + 3, c[0]); };
A.DRAW.veil = () => {}; // in front of the runner: see front()
A.DRAW.spur = (g, o, S, t, time, got) => { g.save(); g.translate(o.x, o.y); g.scale(1, -1); if (got && S.x < o.x + 4) g.globalAlpha = .5; const w = o.w / 2 + .25; for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + .5) * Math.PI / 9, q = o.h * (i % 2 ? 1.05 : 1.4); poly(g, [[Math.cos(a - .2) * w * .7, Math.sin(a - .2) * o.h * .55], [Math.cos(a) * w * 1.25, Math.sin(a) * q], [Math.cos(a + .2) * w * .7, Math.sin(a + .2) * o.h * .55]], CREAM); } for (const [c, x, rx, ry] of [['#e8304a', 0, w, o.h * .92], ['#8f1238', .1, w * .72, o.h * .6]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 0, rx, ry, 0, Math.PI, 0); g.fill(); } disc(g, -.3, -.42, .13, CREAM); disc(g, .32, -.42, .13, CREAM); g.restore(); };
// An island seen from below: its garden hangs from it, and a small ordinary one grows on top.
A.DRAW.under = (g, o, S, t, time, got, C, low) => { for (const p of o.segs) island(g, p, S, t, time, C); };
function shape(p, t, theme) {
  const n = p.ys.length, top = new Path2D(), body = new Path2D(), grass = new Path2D(), r = A.rnd(p.x0 * 7 | 0), len = p.x1 - p.x0, X = j => p.x0 + j * .5, crown = x => -(2.6 + Math.min(x - p.x0, p.x1 - x, 9) * .55);
  for (let j = 0; j < n; j++) j ? top.lineTo(X(j), p.ys[j]) : top.moveTo(X(j), p.ys[j]);
  body.addPath(top); body.quadraticCurveTo(p.x1 + .8, p.ys[n - 1] - 1.4, p.x1 - .4, p.ys[n - 1] - 2.7); const steps = Math.max(3, Math.round(len / 5)); p.hills = [];
  for (let j = steps - 1; j > 0; j--) { const x = p.x0 + len * j / steps, y = yAt(p, x) + crown(x) - (j % 2 ? 1.1 : 0) - r() * .8; body.quadraticCurveTo(x + len / steps * .45, y - .7, x, y); p.hills.push([x, y]); } body.quadraticCurveTo(p.x0 + 1.5, p.ys[0] - 3.6, p.x0 + .3, p.ys[0] - 2.7); body.quadraticCurveTo(p.x0 - .8, p.ys[0] - 1.4, p.x0, p.ys[0]); body.closePath();
  for (let j = 0; j < n * 1.3; j++) { const x = p.x0 + r() * len, y = yAt(p, x), h = .2 + r() * .5; grass.moveTo(x - .13, y - .12); grass.lineTo(x + .1 + r() * .2, y + h); grass.lineTo(x + .16, y - .12); }
  p.spots = []; for (let x = p.x0 + 2; x < p.x1 - 1.5; x += 3 + r() * 4.5) p.spots.push({ x, k: [2, 3, 2, 3, 0, 4][r() * 6 | 0], s: .55 + r() * .4, f: r() < .5 ? -1 : 1 });
  p.vines = []; for (let x = p.x0 + 3; x < p.x1 - 2; x += 5 + r() * 6) p.vines.push([x, 2.5 + r() * 3.5]);
  p.gems = []; for (let x = p.x0 + 3; x < p.x1 - 3; x += 3 + r() * 4) p.gems.push([x, -2.2 - r() * 2, .2 + r() * .45]); p.path = { top, body, grass };
}
function island(g, p, S, t, time, C) {
  const T = g.getTransform(), s = Math.hypot(T.a, T.b), x0 = (0 - T.e) / s - 4, x1 = x0 + g.canvas.width / s + 8; if (p.x1 < x0 - 8 || p.x0 > x1 + 8) return; if (!p.path) shape(p, t, C.theme); g.save(); if (p.lift) g.translate(0, p.lift(S.x));
  const seen = q => q.x > x0 - 5 && q.x < x1 + 5; for (const [x, y] of p.hills) if (x > x0 - 5 && x < x1 + 5 && (x * 3 | 0) % 3) { const im = plant(C.theme, (x | 0) % 5), k = .42; g.drawImage(im, x - 5 * k, y + .3 - 11.6 * k, 10 * k, 12 * k); }
  g.fillStyle = t.deep; g.fill(p.path.body); g.save(); g.clip(p.path.body); g.lineJoin = 'round'; g.strokeStyle = t.soil; g.lineWidth = 3.6; g.translate(0, -1.7); g.stroke(p.path.top); g.translate(0, 1.7);
  for (const [x, d, q] of p.gems) if (x > x0 && x < x1) disc(g, x, yAt(p, x) + d, q, mix(t.soil, t.grass, .28)); g.translate(0, -.42); g.strokeStyle = t.grass; g.lineWidth = 1.15; g.stroke(p.path.top); g.restore();
  g.fillStyle = t.lip; g.fill(p.path.grass); g.strokeStyle = t.lip; g.lineWidth = .26; g.lineCap = 'round'; g.stroke(p.path.top);
  g.strokeStyle = t.leaf[2]; g.lineWidth = .16; for (const [x, L] of p.vines) { if (x < x0 || x > x1) continue; const y = yAt(p, x), w = Math.sin(time * 1.2 + x) * .5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .3, y + L * .6, x + w, y + L); g.stroke(); }
  for (const q of p.spots) if (seen(q)) { const im = plant(C.theme, q.k), k = q.s * .62; g.save(); g.translate(q.x, yAt(p, q.x) - .1); g.transform(q.f, 0, Math.sin(time * 1.4 + q.x) * .05, -1, 0, 0); g.drawImage(im, -5 * k, -11.6 * k, 10 * k, 12 * k); g.restore(); }
  for (const [x, L] of p.vines) { if (x < x0 || x > x1) continue; const y = yAt(p, x) + L, w = Math.sin(time * 1.2 + x) * .5; halo(g, x + w, y, 1.5, LIGHT, .8); disc(g, x + w, y, .3, LIGHT); disc(g, x + w, y, .15, CREAM); }
  g.restore();
}

// ---- roads
const trace = p => { p.path = { top: new Path2D() }; p.ys.forEach((y, j) => j ? p.path.top.lineTo(p.x0 + j * .5, y) : p.path.top.moveTo(p.x0, y)); };
// A slide of water, held up by nothing, spraying at its lip.
A.PIECE.cascade = { build(p) { trace(p); const b = p.path.body = new Path2D(); p.ys.forEach((y, j) => j ? b.lineTo(p.x0 + j * .5, y) : b.moveTo(p.x0, y)); for (let j = p.ys.length - 1; j >= 0; j -= 3) b.lineTo(p.x0 + j * .5, p.ys[j] + 2.1 + Math.sin(j * .7) * .5); b.closePath(); },
  draw(g, p, t, time, S, x0, x1) { const [c1, c2, c3] = water(t), Y = x => yAt(p, x); g.lineCap = g.lineJoin = 'round';
    for (let x = Math.max(p.x0 + 3, Math.ceil(x0 / 9) * 9); x < Math.min(p.x1, x1); x += 9) sheet(g, x, 1.3, Y(x) + 1.6, Y(x) + 26, 1, time + x, [c1, c2, c3], .45);
    g.fillStyle = t.deep; g.save(); g.translate(0, .8); g.fill(p.path.body); g.restore(); g.fillStyle = c3; g.fill(p.path.body); g.save(); g.clip(p.path.body); g.translate(0, .7); g.strokeStyle = c2; g.lineWidth = 1.2; g.stroke(p.path.top); g.restore(); g.strokeStyle = '#ffffff'; g.lineWidth = .36; g.stroke(p.path.top);
    const a = Math.max(p.x0, x0), b = Math.min(p.x1, x1), P = 3.4, s = (time * 19) % P; for (let k = 0; k < 3; k++) { g.lineWidth = [.22, .16, .13][k]; g.globalAlpha = [.95, .8, .6][k]; g.beginPath(); for (let x = p.x0 + (s + k * 1.3) % P + Math.floor((a - p.x0) / P) * P; x < b - 1.6; x += P) { if (x < p.x0) continue; g.moveTo(x, Y(x) + .5 + k * .5); g.lineTo(x + 1.6 - k * .3, Y(x + 1.6 - k * .3) + .5 + k * .5); } g.stroke(); } g.globalAlpha = 1;
    for (let i = 0; i < 7; i++) { const u = (time * 1.3 + i * .29) % 1; g.globalAlpha = 1 - u; disc(g, p.x1 + u * 3.5 + i * .1, p.ys[p.ys.length - 1] - 1.2 * Math.sin(u * 3) + u * u * 5, .2 + u * .35, c1); } g.globalAlpha = 1; } };
function plank(g, x, y, r, w = 1.16) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = INK; g.beginPath(); g.roundRect(-w / 2 - .09, -.09, w + .18, .78, .14); g.fill(); g.fillStyle = '#c98a4a'; g.beginPath(); g.roundRect(-w / 2, 0, w, .6, .1); g.fill(); g.fillStyle = '#f2c27a'; g.fillRect(-w / 2, 0, w, .2); disc(g, -w / 2 + .22, .4, .07, INK); disc(g, w / 2 - .22, .4, .07, INK); g.restore(); }
const drop = d => d * d * .1;
A.PIECE.planks = { build: trace, draw(g, p, t, time, S, x0, x1) { const px = S.mode === 'back' ? S.bx : S.x, y = x => yAt(p, x); rope(g, p.x0, p.x1, p.ys[0], px, t, time);
    for (let x = p.x0 + .62, i = 0; x < p.x1; x += 1.25, i++) { if (x < x0 - 2 || x > x1 + 2) continue; const d = px - x - 2.2 - i % 3 * .7, f = Math.max(0, d); if (f > 17) continue; plank(g, x, y(x) + drop(f), f * (i % 2 ? .15 : -.12)); }
    for (const x of [p.x0 + .1, p.x1 - .1]) post(g, x, y(x), t); } };
const post = (g, x, y, t) => { g.fillStyle = INK; g.beginPath(); g.roundRect(x - .32, y - 2.9, .64, 5.1, .2); g.fill(); g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(x - .2, y - 2.78, .4, 4.85, .12); g.fill(); halo(g, x, y - 3.1, 1.5, LIGHT, .7); disc(g, x, y - 3.1, .36, LIGHT); };
const rope = (g, a, b, y, px, t, time) => { g.lineCap = 'round'; for (const [w, c] of [[.3, INK], [.14, '#ffe2a8']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a, y - 2.4); g.quadraticCurveTo((a + b) / 2, y - 1.2 + Math.sin(time * 2 + a) * .12, b, y - 2.4); g.stroke(); } };
// The part of a bridge that opens ahead of you. It trembles first, so the hole is never a surprise.
function holes(g, S, C, time, x0, x1) { const px = S.mode === 'back' ? S.bx : S.x; for (const [a, b, y] of C.holes) { if (b < x0 || a > x1) continue; for (let x = a + .62, i = 0; x < b; x += 1.25, i++) { const d = px - (a - D.OPEN) - i * .45, f = Math.max(0, d), sh = d > -11 && d < 0 ? Math.sin(time * 60 + i * 2) * .1 * (1 + d / 11) : 0; if (f > 17) continue; if (d > -11 && d < 0) g.globalAlpha = 1; plank(g, x, y + sh + drop(f), sh * .5 + f * (i % 2 ? .16 : -.13)); } } }

// ---- in front of and behind the runner
function behind(g, S, C, time, x0, x1) { holes(g, S, C, time, x0, x1);
  for (const p of C.pieces) { // spray and pebbles under islands on the move
    if (!p.drift || p.drift === 'ray' || p.x1 < x0 || p.x0 > x1 + 30) continue; const v = (p.lift(S.x + .3) - p.lift(S.x - .3)) / .6 + (p.slide ? (p.slide(S.x + .3) - p.slide(S.x - .3)) / .6 : 0), a = Math.min(1, Math.abs(v)); if (a < .05 || S.mode !== 'run') continue; const lx = p.slide ? p.slide(S.x) : 0, ly = p.lift(S.x), t = A.th(C.theme);
    for (let i = 0; i < 9; i++) { const u = (time * .9 + i * .23) % 1, x = p.x0 + lx + (p.x1 - p.x0) * ((i * .37 + .1) % 1), y = yAt(p, clamp(x - lx, p.x0, p.x1)) + ly + 6 + u * 9; g.globalAlpha = a * (1 - u); disc(g, x, y, .5 - u * .3, i % 2 ? t.soil : t.lip); }
    g.strokeStyle = CREAM; g.lineCap = 'round'; g.lineWidth = .2; for (let i = 0; i < 4; i++) { const u = (time * 1.1 + i / 4) % 1; g.globalAlpha = a * .7 * Math.sin(u * 3.14); if (p.slide) { const y = yAt(p, p.x0 + 2) + 2 + i * 1.8, x = (p.slide(S.x) > 0 ? p.x1 : p.x0) + lx, k = p.slide(S.x) > 0 ? 1 : -1; g.beginPath(); g.moveTo(x + k * (1 + u * 2), y); g.lineTo(x + k * (3.5 + u * 4), y); g.stroke(); } else { const x = p.x0 + (p.x1 - p.x0) * (i + .5) / 4, k = v > 0 ? -1 : 1, y = yAt(p, x) + ly + (k > 0 ? 9 : -2.5); g.beginPath(); g.moveTo(x, y + k * u * 3); g.lineTo(x, y + k * (2.5 + u * 4)); g.stroke(); } } g.globalAlpha = 1; } }
function front(g, S, C, time, x0, x1, top, bottom) { const c = water(A.th(C.theme)); for (const o of C.items) { if (o.t !== 'veil' || o.x + o.w + 4 < x0 || o.x - 3 > x1) continue; const d = S.x - o.x - o.w / 2, open = Math.max(0, 1 - Math.abs(d) / 6), y0 = Math.max(top - 2, o.y - o.h - 12), y1 = o.y + .3, h = S.y - 4.2;
    // It parts over your head as you go through, so you are never hidden for long.
    if (open > 0) { sheet(g, o.x, o.w, y0, Math.min(y1, h + (1 - open) * (y1 - h)), 1, time, c, .95); } else sheet(g, o.x, o.w, y0, y1, 1, time, c, .95); if (open < .2) foam(g, o.x, o.w, y1 - .3, 1, time, c[0]); else foam(g, o.x, o.w, h, -1, time, c[0]); } }

// ---- the sky turns over: the same far scenery, upside down, spreading from the runner in a circle.
let mix0 = 0; const reset = () => { mix0 = 0; };
function turn(g, W, H, S, dt, calm, sx, sy, paint) {
  const to = isUnder(S) ? 1 : 0; mix0 = clamp(mix0 + (to ? 1 : -1) * dt * (calm ? 1.4 : 1.9), 0, 1); if (mix0 === 0) return paint(false); if (mix0 === 1) return paint(true);
  const R = Math.hypot(Math.max(sx, W - sx), Math.max(sy, H - sy)) * 1.05 * D.ease(to ? mix0 : 1 - mix0); paint(!to); g.save(); g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.clip(); paint(!!to); g.restore(); g.save(); g.strokeStyle = '#ffffff'; g.globalAlpha = .8 * (1 - R / Math.hypot(W, H)); g.lineWidth = 5; g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.stroke(); g.restore();
}
Object.assign(D, { behind, front, turn, reset, sheet });

// ---- what the game says and plays
const TELL = { drift: { rise: 1 } };
// What trails behind the runner goes up and down with the island under it.
let held = null, was = 0;
function ride(p, x, fx) { const y = p ? p.lift(x) : 0; if (p && p === held && y !== was) for (const list of fx.wake()) for (const q of list) if (q[0] >= p.x0) q[1] += y - was; held = p; was = y; }
D.start = C => { D.at = 0; reset(); };
D.watch = (S, C, fx) => { if (S.mode !== 'run') { D.at = 0; while (D.at < C.cues.length && C.cues[D.at][0] < S.bx) D.at++; return; } while (D.at < C.cues.length && S.x >= C.cues[D.at][0]) { const k = C.cues[D.at++][1]; if (!k) continue; fx.play(k); if (k === 'islerise') fx.shake(.12); if (k === 'bridgefall') { fx.shake(.16); fx.buzz(18); } }
  const p = S.on >= 0 ? C.pieces[S.on] : null, u = isUnder(S) && S.carry.on >= 0 ? C.items[S.carry.i].segs[S.carry.on] : p; ride(u && u.lift ? u : null, S.x, fx); let v = p && p.look === 'cascade' ? 1 : 0; for (const o of C.items) if ((o.t === 'up' || o.t === 'down' || o.t === 'veil') && Math.abs(o.x - S.x) < 16) v = Math.max(v, .6 * (1 - Math.abs(o.x - S.x) / 16)); fx.flow(v); fx.over(isUnder(S)); };
D.on = (e, S, C, fx) => { const [k, a] = e, t = A.th(C.theme); if (k === 'turn') { fx.play('turn'); fx.puff(S.x, S.y - 1, 26, W1, 8, 3, .4); fx.ring(S.x, S.y - 1.2, 10, W2); fx.buzz(20); fx.note('Over you go', W1); } if (k === 'turnback') { fx.play('turnback'); fx.puff(S.x, S.y - 1, 26, W1, 8, -1, .4); fx.ring(S.x, S.y - 1.2, 10, W2); fx.buzz(14); } if (k === 'splash') { fx.play('splash'); fx.puff(S.x + .5, S.y - 1.4, 34, W1, 9, 3, .4); fx.buzz(16); } };
})(globalThis);
