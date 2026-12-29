// The lantern in somebody's hands: its light in the dark, the swings of fire, and the lantern itself, whose glass shows how much light is left.
(function (root) {
'use strict';
const TAU = Math.PI * 2, { sin, cos, min, max, PI } = Math, INK = '#1d2430', ease = k => 1 - (1 - k) * (1 - k);
const place = f => { const k = min(1, f.t / f.T); return { x: f.x + (f.to.x - f.x) * k, y: f.y + (f.to.y - f.y) * k - sin(k * PI) * 1.1 }; };
// What the dark should leave open, besides the hero's own circle: [x, y, r]
function lights(W, o) { const l = []; for (const f of W.flame.fx) { const k = f.t / f.T; if (f.k === 'throw') { const p = place(f); l.push([p.x, p.y, 3.2]); } else if (k < 1) l.push([f.x, f.y, f.r * (1.5 - k * .5)]); } for (const s of W.shots) if (s.ember) l.push([s.x, s.y, 2.2]); for (const f of W.foes) if (!f.dead && f.st.fire > 0) l.push([f.x, f.y - .4, 1.7]); return l; }
function crescent(g, x, y, r, a, b, wide, squash) { g.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; g.lineTo(x + cos(q) * r, y + sin(q) * r * squash); } for (let i = n; i >= 0; i--) { const q = a + (b - a) * i / n, w = r - wide * sin(i / n * PI); g.lineTo(x + cos(q) * w, y + sin(q) * w * squash); } g.closePath(); g.fill(); }
function lamp(g, x, y, s, v, t, tilt, calm) {
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s); g.lineJoin = 'round'; const flick = calm ? 0 : sin(t * 13) * .6 + sin(t * 7.3) * .5;
  g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.arc(0, -15, 5, PI, 0); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.roundRect(-9.5, -14, 19, 27, 4); g.fill(); g.fillStyle = '#c98a3c'; g.beginPath(); g.roundRect(-7.5, -12.5, 15, 4, 1.5); g.roundRect(-7.5, 8, 15, 3.6, 1.5); g.fill();
  g.fillStyle = '#26314a'; g.fillRect(-6, -7.5, 12, 14.5); const h = 14.5 * max(.08, v); g.fillStyle = v < .13 ? '#c8553a' : '#ffb648'; g.fillRect(-6, 7 - h, 12, h);
  if (v > .02) { const f = 2.6 + 3.4 * v; g.fillStyle = '#fff6d8'; g.beginPath(); g.moveTo(0, 5 - f * 1.9 - flick); g.quadraticCurveTo(f * .95, 3 - f * .3, 0, 5.5); g.quadraticCurveTo(-f * .95, 3 - f * .3, 0, 5 - f * 1.9 - flick); g.fill(); }
  g.restore();
}
// Laid over the dark. o: { X, Y, PW, PH, time, lead, calm }
function draw(g, W, o) {
  const F = W.flame, { X, Y, PW, PH, lead: l, time: t } = o; if (!F || !l) return; const sq = PH / PW; let swing = null, fly = null; g.save();
  for (const f of F.fx) { const k = min(1, f.t / f.T), x = X(f.x), y = Y(f.y) - (f.on ? 16 : 6), r = f.r * PW; if (f.k === 'throw') { fly = f; continue; }
    g.globalCompositeOperation = 'lighter';
    if (f.k === 'arc') { swing = f; const q = ease(min(1, k * 1.9)), a0 = f.dir - f.arc * f.way, tip = a0 + 2 * f.arc * f.way * q, tail = a0 + 2 * f.arc * f.way * max(0, q - .75), fade = min(1, (1 - k) * 2.6); for (const [w, c, m] of [[.62, '#e2551c', .75], [.4, '#ff9a2e', .9], [.18, '#fff0b8', 1]]) { g.globalCompositeOperation = w < .3 ? 'lighter' : 'source-over'; g.globalAlpha = fade * m; g.fillStyle = c; crescent(g, x, y, r * (1 - (1 - w) * .04), tail, tip, r * w * .62, sq); }
      g.fillStyle = '#ffd27a'; for (let i = 0; i < 7; i++) { const e = tail + (tip - tail) * (i + .5) / 7, d = r * (1 + k * .22 * (1 + i % 3)); g.globalAlpha = fade * .9; g.beginPath(); g.arc(x + cos(e) * d, y + sin(e) * d * sq - k * 12, 3.4 * (1 - k) + .8, 0, TAU); g.fill(); } }
    else { const q = ease(min(1, k * 1.6)), fade = min(1, (1 - k) * 2); for (const [w, c, m] of [[16, '#e2551c', .7], [9, '#ff9a2e', .9], [3.5, '#fff0b8', 1]]) { g.globalCompositeOperation = w < 5 ? 'lighter' : 'source-over'; g.globalAlpha = fade * m; g.strokeStyle = c; g.lineWidth = w * (1 - k * .5); g.beginPath(); g.ellipse(x, y, max(1, r * q), max(1, r * q * sq), 0, 0, TAU); g.stroke(); } g.globalAlpha = fade * .16; g.fillStyle = '#ff8a2a'; g.beginPath(); g.ellipse(x, y, r * q, r * q * sq, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd27a'; for (let i = 0; i < 12; i++) { const e = i * TAU / 12 + k, d = r * q * (.92 + .1 * (i % 3)); g.globalAlpha = fade; g.beginPath(); g.arc(x + cos(e) * d, y + sin(e) * d * sq - k * 14, 3.6 * (1 - k) + 1, 0, TAU); g.fill(); } } }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  for (const s of W.shots) if (s.ember) { const x = X(s.x), y = Y(s.y) - 18; g.globalCompositeOperation = 'lighter'; for (const [r, c, a] of [[15, '#e2551c', .5], [9, '#ff9a2e', .9], [4.5, '#fff0b8', 1]]) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (fly) { const p = place(fly), x = X(p.x), y = Y(p.y) - 24; if (fly.fire) { g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, c, a] of [[16, '#e2551c', .55], [8, '#ff9a2e', .85], [3, '#fff0b8', 1]]) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X(fly.x), Y(fly.y) - 20); g.quadraticCurveTo((X(fly.x) + x) / 2, min(Y(fly.y), y) - 34, x, y); g.stroke(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } lamp(g, x, y, 1, F.v, t, o.calm ? 0 : fly.t * 18, o.calm); }
  else if (!l.down) { let x = X(l.x) - (l.face < 0 ? -1 : 1) * 25, y = Y(l.y) - 25 + (o.calm ? 0 : sin(t * 3) * 1.2), tilt = o.calm ? 0 : sin(t * 2.4) * .07 - (l.vx || 0) * .03; if (swing && swing.t < swing.T * .8) { const q = ease(min(1, swing.t / swing.T * 1.9)), a = swing.dir - swing.arc * swing.way + 2 * swing.arc * swing.way * q; x = X(l.x) + cos(a) * PW * 1.05; y = Y(l.y) - 18 + sin(a) * PH * 1.05; tilt = cos(a) * .7; }
    lamp(g, x, y, 1, F.v, t, tilt, o.calm); }
  g.restore();
}
root.ArtErrand = { draw, lights, lamp };
})(window);
