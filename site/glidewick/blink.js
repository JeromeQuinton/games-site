// Bridges of light that come and go in a steady rhythm. A reusable piece for any road.
// Write one: Blink.span(w, length, start), where start is how far into the rhythm it begins, in beats. Stone on both sides of it. Then Blink.on(C) in the road's shape.
// The rhythm runs on the ride's own clock, S.t, so the same presses always give the same ride. Nothing is kept outside S.
(function (root) {
const { clamp } = root.Core, BEAT = 60 / 132, TAU = Math.PI * 2;
// There for three beats, warning for two, gone for three. The warning is longer than it takes to cross, so whoever steps on to a steady bridge always gets over.
const R = { there: BEAT * 3, warn: BEAT * 2, gone: BEAT * 3, back: .4, most: 9 }; R.all = R.there + R.warn + R.gone;
function span(w, len, from = 0) { if (len > R.most) throw Error('A coming-and-going bridge is at most ' + R.most + ' long'); return w.gap(0, 0, [], { look: 'blink', frail: .001, blink: 1 + from * BEAT }).g(len, 0, 0, [['row', 1.6, Math.floor((len - 2) / 1.7)]]).gap(0, 0); }
// What a bridge is doing: how far into its rhythm, and which part. After two falls in one place it stays, so nobody is stuck.
function now(p, S) { if (S.tries >= 2) return { k: 'there', u: .9, left: 9 }; const u = ((S.t + p.blink - 1) % R.all + R.all) % R.all; return u < R.there ? { k: 'there', u, left: R.there + R.warn - u } : u < R.there + R.warn ? { k: 'warn', u: u - R.there, left: R.there + R.warn - u } : { k: 'gone', u: u - R.there - R.warn, left: R.all - u }; }
function on(C) {
  const list = C.blinks = C.pieces.filter(p => p.blink), at = list.map(p => C.pieces.indexOf(p)), before = C.tick;
  C.tick = (S, C) => { if (before) before(S, C); let told = false;
    list.forEach((p, i) => { const q = now(p, S); S.broke[at[i]] = q.k === 'gone' ? S.t - 1 : S.t + 1;
      // Only the nearest one ahead is heard.
      if (told || S.x > p.x1 || S.x < p.x0 - 34 || S.mode !== 'run') return; told = true; if (S.tries >= 2) return; const D = root.Core.DT; if (q.u < D - 1e-7) S.ev.push([q.k === 'there' ? 'bridgeback' : q.k === 'warn' ? 'bridgewarn' : 'bridgeout', p.x0]); }); };
}
root.Blink = { R, span, now, on };
if (!root.document) return;
const A = root.Art, INK = A.INK, CREAM = A.CREAM, LIGHT = A.LIGHT, HOT = '#ff5a7a', TEAL = '#5ff0d8';
A.PIECE.blink = { draw(g, p, t, time, S) {
  const q = now(p, S), y = p.ys[0], x0 = p.x0, L = p.x1 - x0, n = Math.round(L / 1.5), w = L / n, warn = q.k === 'warn', gone = q.k === 'gone', beat = warn ? .5 + .5 * Math.cos(q.u / BEAT * TAU) : 0;
  const a = gone ? 0 : warn ? .42 + .58 * beat : clamp(q.u / .12, 0, 1), col = warn ? HOT : TEAL, coming = gone ? clamp(1 - q.left / R.back, 0, 1) : 0;
  // Where it is, always: a dashed outline, so an empty stretch still reads as a bridge that will be back.
  g.lineCap = 'butt'; for (const [c, lw] of [[INK, .62], [gone ? CREAM : col, .3]]) { g.strokeStyle = c; g.lineWidth = lw; g.globalAlpha = gone ? .75 + .25 * coming : .9; g.setLineDash([.9, .6]); g.beginPath(); g.moveTo(x0 + .2, y + .12); g.lineTo(p.x1 - .2, y + .12); g.moveTo(x0 + .2, y + 1.15); g.lineTo(p.x1 - .2, y + 1.15); g.stroke(); } g.setLineDash([]);
  if (a > 0 || coming > 0) for (let i = 0; i < n; i++) { const X = x0 + i * w, z = gone ? coming * .8 : 1; if (z <= .05) continue; const h = 1.25 * z, wd = (w - .16) * z, cx = X + w / 2; g.globalAlpha = gone ? coming * .6 : a; g.fillStyle = INK; g.fillRect(cx - wd / 2 - .1, y - .12, wd + .2, h + .24); g.fillStyle = warn ? '#ff8fa3' : '#2fc9b8'; g.fillRect(cx - wd / 2, y, wd, h); g.fillStyle = warn ? '#ffe0e4' : '#d8fff6'; g.fillRect(cx - wd / 2, y, wd, .36); if (warn) { g.strokeStyle = INK; g.lineWidth = .2; g.beginPath(); g.moveTo(cx + .18, y - .1); g.lineTo(cx - .2, y + .45); g.lineTo(cx + .2, y + .75); g.lineTo(cx - .1, y + 1.3); g.stroke(); } }
  // A lamp on each side: two lights go out one after the other, then the bridge goes.
  for (const [X, s] of [[x0 - .5, -1], [p.x1 + .5, 1]]) { g.globalAlpha = 1; g.strokeStyle = INK; g.lineWidth = .55; g.beginPath(); g.moveTo(X, y + .4); g.lineTo(X, y - 4.1); g.stroke(); for (let i = 0; i < 2; i++) { const lit = q.k === 'there' || warn && q.u < BEAT * (i + 1) - .02, Y = y - 4.3 + i * 1.25; A.disc(g, X, Y, .72, INK); A.disc(g, X, Y, .52, lit ? warn ? HOT : LIGHT : '#4a3a78'); } }
  g.globalAlpha = 1;
} };
})(globalThis);
