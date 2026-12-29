// Night: one small dark picture laid over the wood, with holes cut in it for lanterns, fires and every red mark, so a mark looks just as it does by day. Foes in the dark show their eyes.
(function (root) {
'use strict';
const Q = 5, make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let shade, soft, warm;
const blob = (stops, n = 96) => { const c = make(n, n), x = c.getContext('2d'), G = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [k, col] of stops) G.addColorStop(k, col); x.fillStyle = G; x.fillRect(0, 0, n, n); return c; };
const HIGH = { moth: 46, 'night-moth': 44, finch: 46 };
const DARK = '#070b24', DEEP = .84, PLAIN = .66; // PLAIN is for "stronger colours"
// o: { X, Y, PW, PH, x, y, w, h, z, time, lead, heroes, risks, contrast, calm }. The canvas is already moved by the camera; x, y, w, h is what it shows.
function draw(g, W, o) {
  soft = soft || blob([[0, 'rgba(0,0,0,1)'], [.5, 'rgba(0,0,0,.92)'], [.78, 'rgba(0,0,0,.42)'], [1, 'rgba(0,0,0,0)']]); warm = warm || blob([[0, 'rgba(255,190,98,.3)'], [.5, 'rgba(255,170,80,.12)'], [1, 'rgba(255,150,60,0)']]);
  const { X, Y, PW, PH, risks } = o, k = o.z / Q, w = Math.ceil(o.w * k), h = Math.ceil(o.h * k); if (!shade || shade.width !== w || shade.height !== h) shade = make(w, h); const s = shade.getContext('2d');
  s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1; s.clearRect(0, 0, w, h); s.globalAlpha = o.contrast ? PLAIN : DEEP; s.fillStyle = DARK; s.fillRect(0, 0, w, h); s.globalCompositeOperation = 'destination-out'; s.setTransform(k, 0, 0, k, -o.x * k, -o.y * k);
  const lights = [], flick = o.calm ? 1 : 1 + Math.sin(o.time * 7) * .012 + Math.sin(o.time * 11.3) * .01, light = (x, y, r, a = 1, hot) => { const px = X(x), py = Y(y), R = r * PW; if (px + R < o.x || px - R > o.x + o.w || py + R < o.y || py - R > o.y + o.h) return; if (a > .8) lights.push([x, y, r]); s.globalAlpha = a; s.drawImage(soft, px - R, py - R * .86, R * 2, R * 1.72); if (hot) warms.push([px, py, R]); }, warms = [];
  for (const u of o.heroes) light(u.x, u.y - .4, (u === o.lead ? o.glow || 4.9 : o.glow ? 1.9 : 2.7) * flick, 1, u === o.lead); for (const [x, y, r] of o.extra || []) light(x, y, r);
  for (const t of W.things) if (t.kind === 'lantern' && t.lit) light(t.x, t.y - .6, 7.5 * flick, 1, true); else if (t.kind === 'chest' && !t.open && !t.gone) light(t.x, t.y - .3, 1.1, .45);
  for (const p of W.pools) if (p.kind === 'fire') light(p.x, p.y, 2.6 * flick, 1, true); for (const d of W.drops) light(d.x, d.y - .2, .8, .6);
  for (const f of W.foes) if (!f.dead) { if (f.foe === 'spore') light(f.x, f.y - .4, 1.3, .75); else if (f.plan && !f.plan.done) light(f.x, f.y - .5, 1.3 * Math.max(1, f.scale), .95); }
  for (const p of W.shots) light(p.x, p.y, .9, .95);
  // Red marks: the same shapes as the marks themselves, a little larger, cut right through.
  s.globalAlpha = 1; s.fillStyle = '#000'; s.strokeStyle = '#000'; s.lineWidth = 14; s.lineJoin = 'round';
  for (const d of risks) { const c = Math.cos(d.dir || 0), n = Math.sin(d.dir || 0); s.beginPath(); if (d.shape === 'circle') s.ellipse(X(d.x), Y(d.y), d.r * PW, d.r * PH, 0, 0, 7); else if (d.shape === 'cone') { const a = d.arc || .75; s.moveTo(X(d.x), Y(d.y)); for (let i = -8; i <= 8; i++) { const t = d.dir + a * i / 8; s.lineTo(X(d.x + Math.cos(t) * d.r), Y(d.y + Math.sin(t) * d.r)); } s.closePath(); }
    else { const b = (d.width || .5) / 2, l = d.length || 1; s.moveTo(X(d.x - n * b), Y(d.y + c * b)); s.lineTo(X(d.x - n * b + c * l), Y(d.y + c * b + n * l)); s.lineTo(X(d.x + n * b + c * l), Y(d.y - c * b + n * l)); s.lineTo(X(d.x + n * b), Y(d.y - c * b)); s.closePath(); } s.fill(); s.stroke(); }
  g.save(); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.drawImage(shade, o.x, o.y, w / k, h / k); g.globalCompositeOperation = 'lighter'; for (const [x, y, R] of o.glow ? warms.filter((a, i) => !warms.some((b, j) => j < i && Math.hypot(a[0] - b[0], a[1] - b[1]) < b[2] * .6)) : warms) g.drawImage(warm, x - R, y - R * .86, R * 2, R * 1.72); g.globalCompositeOperation = 'source-over';
  // Eyes. Pale green when it hasn't noticed you, bright yellow when it has.
  for (const f of W.foes) { if (f.dead || f.under > .5 || f.plan && !f.plan.done) continue; let dim = 1; for (const [x, y, r] of lights) dim = Math.min(dim, Math.max(0, Math.min(1, (Math.hypot(f.x - x, (f.y - y) * 1.1) / r - .55) / .3))); if (dim < .05) continue; const x = X(f.x) + (f.face < 0 ? -3 : 3) * f.scale, y = Y(f.y) - (HIGH[f.foe] || 25) * f.scale; if (x < o.x || x > o.x + o.w || y < o.y || y > o.y + o.h) continue;
    const blink = !o.calm && Math.sin(o.time * .9 + (f.wob || f.id || 0) * 5) > .985 ? .15 : 1, e = 2.7 * Math.min(1.7, f.scale), gap = 5 * f.scale; g.fillStyle = f.awake ? '#ffe37a' : '#a9e6cf'; for (const [a, b] of [[.28, 2], [1, 1]]) { g.globalAlpha = a * dim * (f.awake ? 1 : .8); g.beginPath(); g.ellipse(x - gap, y, e * b, e * 1.25 * b * blink, 0, 0, 7); g.ellipse(x + gap, y, e * b, e * 1.25 * b * blink, 0, 0, 7); g.fill(); } }
  g.restore();
}
root.ArtDark = { draw };
})(window);
