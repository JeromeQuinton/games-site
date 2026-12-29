// How the Moonglass and the Juggler look and sound. Load after arms-art.js, arms-sound.js and glass.js.
(function (root) {
if (!root.document || !root.Art) return; const A = root.Arms, { G, balls, coming } = A.Glass, { disc, poly, halo, CREAM, INK, LIGHT } = root.Art, { KIND, FOE, ground, clamp } = A, TAU = Math.PI * 2, DARK = '#1b1234', RIM = '#7d5cff', PINK = '#ff8ccc', PALE = '#dff4ff';
const calm = () => !!(root.Feel && root.Feel.calm);
let flash = -9;
// A round mirror with a crescent moon in it, on a short handle.
function mirror(g, time, lit = 0) {
  g.lineCap = 'round'; for (const [w, c] of [[.62, INK], [.34, '#ffcf5a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, .8); g.lineTo(0, 1.5); g.stroke(); }
  disc(g, 0, -.15, 1.16, INK); disc(g, 0, -.15, 1, '#ffcf5a'); disc(g, 0, -.15, .8, lit ? '#ffffff' : '#7fb8ea'); g.save(); g.beginPath(); g.arc(0, -.15, .8, 0, TAU); g.clip();
  if (!lit) { g.fillStyle = '#ffffff66'; g.save(); g.rotate(-.7); g.fillRect(-1, -.62, 2, .24); g.fillRect(-1, -.24, 2, .1); g.restore(); } g.restore();
  g.fillStyle = lit ? '#7fb8ea' : '#ffffff'; g.beginPath(); g.arc(.02, -.15, .56, .6, TAU - .6); g.quadraticCurveTo(-.3, -.15, .02 + .56 * Math.cos(.6), -.15 + .56 * Math.sin(.6)); g.fill();
}
KIND[4].paint = (g, time) => mirror(g, time);
const spiky = (g, r, c, n = 7, turn = 0) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i * TAU / (n * 2) + turn, q = i % 2 ? r * .69 : r; p.push([Math.cos(a) * q, Math.sin(a) * q]); } poly(g, p, c); };
// A shadow in a two-horned cap with bells, tossing the dark from hand to hand. tell: how near it is to throwing.
A.LOOK.juggler = (g, r, time, o, S, tell) => {
  const k = calm() ? .5 : 1, bob = Math.sin(time * 3 * k) * .1, path = f => { g.beginPath(); f(); g.closePath(); }, inked = (w = .4) => { g.lineJoin = 'round'; g.strokeStyle = CREAM; g.lineWidth = w; g.stroke(); g.fillStyle = DARK; g.fill(); g.strokeStyle = RIM; g.lineWidth = .15; g.stroke(); };
  g.save(); g.translate(0, bob);
  // The three it keeps in the air. One leaves the ring as it is thrown.
  for (let i = 0; i < 3; i++) { if (i === 0 && tell > 0) continue; const a = time * 2.6 * k + i * TAU / 3; g.save(); g.translate(Math.cos(a) * 2.5, -1.1 + Math.sin(a) * 1.9); spiky(g, .5, PINK, 6, a * 2); disc(g, 0, 0, .3, DARK); g.restore(); }
  // Tail of smoke, body, ragged collar.
  path(() => { g.moveTo(-.8, -.2); g.quadraticCurveTo(-1.15, 1, -.5, 1.7); g.quadraticCurveTo(.3, 2.2 + Math.sin(time * 5 * k) * .2, 1.6 + Math.sin(time * 4 * k) * .3, 2.5); g.quadraticCurveTo(.9, 1.5, .85, -.2); }); inked();
  const up = tell > 0 ? tell : 0; for (const [side, lift] of [[-1, .3 + up * 1.5], [1, .5]]) { g.lineCap = 'round'; for (const [w, c] of [[.62, CREAM], [.36, DARK]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(side * .7, .25); g.quadraticCurveTo(side * 1.6, .6 - lift * .3, side * 1.9, .2 - lift); g.stroke(); } }
  path(() => { for (let i = 0; i <= 5; i++) { const x = -1.25 + i * .5; i ? g.lineTo(x, i % 2 ? .75 : .05) : g.moveTo(x, .05); } g.lineTo(.8, -.4); g.lineTo(-.8, -.4); }); g.strokeStyle = CREAM; g.lineWidth = .3; g.stroke(); g.fillStyle = '#5a45a8'; g.fill();
  // Head, cap and bells.
  path(() => g.arc(0, -1.05, .98, 0, TAU)); inked(); for (const s of [-1, 1]) { const w = Math.sin(time * 4 * k + s) * .14; path(() => { g.moveTo(0, -1.75); g.quadraticCurveTo(s * .9, -3.1, s * 2 + w, -2.2 + w); g.quadraticCurveTo(s * 1.35, -2, s * .98, -1.2); g.quadraticCurveTo(s * .5, -1.6, 0, -1.45); }); g.strokeStyle = CREAM; g.lineWidth = .36; g.stroke(); g.fillStyle = s < 0 ? '#5a45a8' : DARK; g.fill(); halo(g, s * 2 + w, -2.05 + w, .9, '#ffcf5a', .9); disc(g, s * 2 + w, -2.05 + w, .3, INK); disc(g, s * 2 + w, -2.05 + w, .22, '#ffcf5a'); }
  for (const s of [-1, 1]) { g.fillStyle = CREAM; g.beginPath(); g.ellipse(-.2 + s * .36, -1.05, .23, .3, 0, 0, TAU); g.fill(); disc(g, -.3 + s * .36, -1, .13, DARK); } g.strokeStyle = CREAM; g.lineWidth = .14; g.beginPath(); g.arc(-.2, -.75, .42, .25, Math.PI - .25); g.stroke();
  if (up) { g.save(); g.translate(-1.95, -.35 - up * 1.5); halo(g, 0, 0, 1.3 + up, '#ff5db1', .9); spiky(g, .35 + up * .5, PINK, 7, -time * 9); disc(g, 0, 0, .2 + up * .3, DARK); g.restore(); } g.restore();
};
const draw = A.draw; A.draw = (g, S, C, x0, x1, time) => {
  if (C.glass) for (const i of C.foes) { const o = C.items[i]; if (o.k !== 'juggler' || S.got[i] === 1) continue; o.tell = 0; for (const b of balls(S, C, o, i)) if (!b.live) o.tell = Math.max(o.tell, 1 - (b.d - b.from) / 6); }
  draw(g, S, C, x0, x1, time); if (!C.glass) return;
  for (const i of C.foes) { const o = C.items[i]; if (o.k !== 'juggler' || S.got[i]) continue; const p = A.at(S, C, o, i); if (!p) continue; if (!p.out) A.marks(g, p.x, p.y - 4.1, A.val(S, 'h' + i, o.hp), o.hp); for (const b of balls(S, C, o, i)) if (b.live) A.ball(g, b.x, b.y, time); }
  // With the glass in hand each ball wears a ring that closes on it. Closed, and gold: now.
  if (S.arm === 4) for (const b of coming(S, C)) if (!b.high || S.on < 0) { const u = clamp((b.left - G.window) / .5, 0, 1), now = b.left < G.window && b.d > G.late; g.lineWidth = now ? .42 : .2; g.strokeStyle = INK; g.beginPath(); g.arc(b.x, b.y, 1.35 + u * 2.2, 0, TAU); g.stroke(); g.lineWidth = now ? .26 : .12; g.strokeStyle = now ? '#ffe14a' : '#ffffff'; g.stroke(); }
  for (const s of S.turned || []) { const L = s.sweet ? 6 : 4, a = Math.atan2(s.y - s.y0 - .01, 14); g.save(); g.translate(s.x, s.y); g.rotate(a); halo(g, 0, 0, s.sweet ? 3.4 : 2.4, KIND[4].col, .9); const f = g.createLinearGradient(-L, 0, 0, 0); f.addColorStop(0, '#dff4ff00'); f.addColorStop(1, '#dff4ffee'); g.fillStyle = f; g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, -.8); g.lineTo(0, .8); g.fill(); disc(g, 0, 0, s.sweet ? 1.15 : .9, INK); disc(g, 0, 0, s.sweet ? .98 : .74, '#ffffff'); disc(g, .22, -.12, s.sweet ? .6 : .44, '#9fd0f5'); g.restore(); }
};
const held = A.held; A.held = (g, S, C, x, y, time, taught, top) => {
  held(g, S, C, x, y, time, taught, top); if (S.arm !== 4 || S.mode !== 'run') return; const since = time - flash, hot = since >= 0 && since < .16; g.save(); g.translate(x + 1.35 + (hot ? .5 : 0), y - 1.45); const rest = S.missT != null && S.t - S.missT < (S.missJ ? G.restJump : G.rest); g.rotate(hot ? .5 : rest ? 1.5 : .12); g.scale(rest ? .66 : .82, .82); if (rest) g.globalAlpha = .7; mirror(g, time, hot); g.restore();
  if (hot) { g.save(); g.translate(x + .4, y - 1.3); g.lineCap = 'round'; for (const [w, c] of [[.7, INK], [.42, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 2.6, -.95, .95); g.stroke(); } g.restore(); }
  const b = coming(S, C).find(b => !b.high); if (!b || (taught.glass || 0) >= 5 || S.on < 0) return; const now = b.left < G.window && b.d > G.late, word = now ? 'Tap!' : 'Wait'; if (!now && b.left > .75) return;
  g.save(); g.translate(x + 3.4, Math.max(y - 5.4, top + 4)); g.font = '800 1.35px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(word).width / 2 + .65; g.fillStyle = now ? '#ffd84f' : '#2a2150'; g.strokeStyle = CREAM; g.lineWidth = .16; g.beginPath(); g.roundRect(-w, -.95, w * 2, 1.9, .7); g.fill(); g.stroke(); g.fillStyle = now ? INK : CREAM; g.fillText(word, 0, .06); g.restore();
};
const on = A.on; A.on = (e, S, C, t) => {
  const [k, i, p] = e, now = t.time();
  if (k === 'turned') { flash = now; t.taught.glass = (t.taught.glass || 0) + 1; t.play(p.sweet ? 'sweet' : 'turn'); t.puff(p.x + .5, p.y, p.sweet ? 20 : 10, p.sweet ? '#ffffff' : PALE, p.sweet ? 10 : 6, 1, .28); t.ring(p.x, p.y, p.sweet ? 7 : 4, KIND[4].col); if (p.sweet) { t.note('Perfect!', '#ffffff'); t.shake(.14); t.punch(.4); } t.buzz(p.sweet ? 24 : 12); return; }
  if (k === 'swept') { t.puff(p.x, p.y, 14, PALE, 8, 1, .3); t.ring(p.x, p.y, 4, KIND[4].col); t.play('turn'); return; }
  if (k === 'soon') { if ((t.taught.glass || 0) < 12) t.note('Too soon', CREAM); return; }
  if (k === 'thrown') { t.play(p.high ? 'tossup' : 'toss'); return; }
  if (k === 'freed' && C.items[i].k === 'juggler') { A.gone({ x: p.x, y: p.y, r: 2.2, t: now }); t.ring(p.x, p.y, 11, LIGHT); t.ring(p.x, p.y, 6, '#ffffff'); t.puff(p.x, p.y, 40, LIGHT, 12, 2, .42); t.shake(.45); t.punch(1); t.buzz([30, 30, 50]); t.play('lamp', 1); t.note('Set free!', LIGHT); return; }
  if (k === 'arm') t.taught.glassN = 1; on(e, S, C, t);
};
const K = root.Sound && root.Sound.armsKit; if (!K) return; const { FX, LEVEL, chime, note, glide, rush, rise } = K; Object.assign(LEVEL, { take4: .36, turn: .4, sweet: .3, toss: .34, tossup: .3 });
FX.take4 = t => { rise(t, 4); chime(note(6, t), t + .24, .9, .2); };
FX.turn = t => { chime(note(4, t), t, .4, .3); rush(t, .16, .3, .002, [2600, 5200], 1); };
FX.sweet = t => { chime(note(4, t), t, .6, .3); chime(note(7, t), t + .04, .7, .26); rush(t, .3, .34, .002, [2200, 7200], .8); glide('sine', 180, 70, t, .18, .4, .002, .12); };
// The hand that throws can be heard: a low swing for one along the road, a rising one for one overhead.
FX.toss = t => { glide('triangle', 330, 150, t, .2, .3, .02, .18); rush(t, .2, .2, .05, [500, 1300], .9); }; FX.tossup = t => { glide('triangle', 260, 620, t, .22, .24, .02, .2); rush(t, .2, .16, .05, [900, 2600], .9); };
})(globalThis);
