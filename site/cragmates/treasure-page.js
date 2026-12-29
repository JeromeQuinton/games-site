// Treasure rush on the screen: the thieves and their gold, the lights, the taps and the tune. The rules are in treasure.js, and nothing here runs unless Treasure.on is true.
(function (root) {
const T = root.Treasure, S = root.Scene, C = root.Carved, { solid, hew, egg, slab, part, set, shine } = C, FONT = 'Grandstander, "Trebuchet MS", sans-serif', PARTY = ['#ff5fa2', '#ffb03b', '#ffe45c', '#4fe0b0', '#6fc8ff', '#b98cff'];
let U = null, hops = [], shout = 0, bump = 0, shown = 0, down = new Map(), smack = 0;

// ---------- the loot ----------
const GOLD = '#ffc81e', ink = { ink: 2.4 };
const CUP = part('treasure-cup', [-14, -26, 28, 30], () => { const t = C.t; shine(0, -13, 17, '#ffd23f', '66'); t.strokeStyle = C.INK; t.lineWidth = 6; for (const d of [-1, 1]) { t.beginPath(); t.arc(d * 7.5, -16, 4, 0, C.TAU); t.stroke(); } t.strokeStyle = GOLD; t.lineWidth = 3; for (const d of [-1, 1]) { t.beginPath(); t.arc(d * 7.5, -16, 4, 0, C.TAU); t.stroke(); } solid(slab(-2.4, -9, 4.8, 7), GOLD, 'metal', ink); solid(hew([[-8, -23], [8, -23], [5, -9], [-5, -9]], 3), GOLD, 'metal', ink); solid(slab(-6.5, -4, 13, 4.4, 1.4), GOLD, 'metal', ink); solid(egg(0, -16, 2.6, 3), '#e0335a', 'metal', { ink: 1.4 }); });
const CROWN = part('treasure-crown', [-15, -20, 30, 24], () => { shine(0, -8, 17, '#ffd23f', '66'); solid(hew([[-11, 0], [-13, -13], [-6, -7], [0, -17], [6, -7], [13, -13], [11, 0]], 1.2), GOLD, 'metal', ink); for (const [x, c] of [[-6, '#4fe0b0'], [0, '#e0335a'], [6, '#5ab4ff']]) solid(egg(x, -3.4, 1.9, 1.9), c, 'metal', { ink: 1.1 }); });
const RING = part('treasure-bar', [-15, -16, 30, 20], () => { shine(0, -6, 17, '#ffd23f', '66'); for (const [x, y] of [[-6.4, 0], [6.4, 0], [0, -6.4]]) solid(hew([[x - 5, y - 6], [x + 5, y - 6], [x + 7, y], [x - 7, y]], 1), GOLD, 'metal', { ink: 2 }); });
const chest = (name, open) => part(name, [-26, -34, 52, 40], () => {
  shine(0, -16, 28, '#ffd23f', '77'); if (open) for (const [x, y, r] of [[-12, -17, 5], [-4, -20, 5.6], [5, -19, 5.4], [13, -17, 5], [0, -24, 4.8], [8, -24, 4]]) { solid(egg(x, y, r, r), GOLD, 'metal', { ink: 1.8 }); }
  solid(slab(-20, -15, 40, 17, 2.6), '#9a4f24', 'clay', { ink: 2.8 }); if (!open) solid(hew([[-20, -14], [-18, -25], [-9, -30], [9, -30], [18, -25], [20, -14]], 4), '#b9622c', 'clay', { ink: 2.8 }); for (const x of [-14, 11]) solid(slab(x, open ? -15 : -28, 4, open ? 17 : 30, 1), GOLD, 'metal', { ink: 1.4 }); solid(slab(-4.5, -16, 9, 9, 1.6), GOLD, 'metal', { ink: 2 });
});
const SHUT = chest('treasure-shut', false), OPEN = chest('treasure-open', true), LOOT = { n: CUP, s: CROWN, j: RING };

// ---------- drawing ----------
// Party lights behind the mates: every column takes a turn on the beat of the rush's own tune.
function under(x) {
  const { W, H } = U, now = U.now(), n = U.calm() ? 0 : Math.floor(now / 1000 / BEAT); x.fillStyle = '#ffce3b24'; x.fillRect(4, -6 * H, 392, 6 * H);
  for (let i = 0; i < 5; i++) { const on = U.calm() ? .5 : 1 - (now / 1000 / BEAT) % 1 * .55; x.globalAlpha = (U.calm() ? .14 : (i + n) % 2 ? .46 : .2) * on; x.fillStyle = PARTY[(i + n) % 6]; x.fillRect(20 + i * W + 3, -6 * H, W - 6, 6 * H); } x.globalAlpha = 1;
}
function draw(x) {
  const g = U.run(), o = g.treasure, { px, py, H } = U, now = U.now(), calm = U.calm(); if (!o) return;
  for (const k of [...o.folk].sort((a, b) => !!a.big - !!b.big || !!b.fall - !!a.fall)) {
    const X = px(k.x), Y = py(k.y), z = k.big ? 2.15 : 1.1;
    if (!calm && !k.fall && !k.big) for (let i = 1; i < 5; i++) { x.globalAlpha = .42 - i * .08; x.fillStyle = PARTY[(k.id + i) % 6]; x.beginPath(); x.ellipse(X - Math.sin((k.age - i * .05) * 4 + k.id) * 2, Y + 6 + i * 11 * k.v / 1.5, 14 - i * 2.2, 11, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
    x.save(); x.translate(X, Y); if (k.fall) x.rotate(calm ? .6 : k.fall.dx * 5 * (4 - k.fall.v) * .3); else x.rotate(calm ? 0 : Math.sin(now / 70 + k.id) * .1); const pop = k.hit < .12 ? 1.18 : 1; x.scale(z * pop, z / pop);
    if (k.type === 'c' && root.Pinch) root.Pinch.full = 1; S.critter(x, k.type, k.fall ? now / 25 : k.y * 17 + k.id); C.scale(x);
    const loot = k.big ? SHUT : LOOT[k.type]; if (loot && !k.fall) set(x, loot, 0, k.type === 'j' ? -20 : -19, calm ? 0 : Math.sin(now / 60 + k.id) * .12, 0, 0, k.big ? .8 : 1, k.big ? .8 : 1); if (k.fall && k.fall.v > -9 && !k.big) { x.lineWidth = 2.6; x.strokeStyle = '#1c1430'; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(d * 6, -8, 4.6, 5.6, 0, 0, 7); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.beginPath(); x.arc(d * 6, -8, 1.6, 0, 7); x.fillStyle = '#1c1430'; x.fill(); } } x.restore();
    if (k.big && !k.fall) for (let i = 0; i < T.taps; i++) { const a = X + (i - (T.taps - 1) / 2) * 12, b = Y + 50; x.fillStyle = '#5a3300'; x.beginPath(); x.arc(a, b, 5.4, 0, 7); x.fill(); x.fillStyle = i < k.left ? '#ffd23f' : '#8a7a5a'; x.beginPath(); x.arc(a, b, 3.7, 0, 7); x.fill(); }
  }
  for (const h of hops) { const u = h.t / .9, X = px(h.x) + h.side * u * 190, Y = -6 * H + 10 - Math.sin(u * 3.14) * 30 + u * u * 160; x.save(); x.globalAlpha = Math.min(1, (1 - u) * 3); x.translate(X, Y); x.rotate(calm ? 0 : h.side * Math.sin(u * 12) * .25); x.scale(h.big ? 1.7 : .95, h.big ? 1.7 : .95); if (h.type === 'c' && root.Pinch) root.Pinch.full = 1; S.critter(x, h.type, now / 40); x.restore(); }
  // The chest where the mates' cards usually are, filling up as the thieves lose their gold.
  const z = 1.45 * (1 + (calm ? 0 : bump * .22)); shown += (o.haul - shown) * .25; if (Math.abs(o.haul - shown) < .6) shown = o.haul;
  x.fillStyle = '#1c1430d0'; x.beginPath(); x.roundRect(46, 28, 308, 82, 16); x.fill(); x.strokeStyle = '#ffd23f'; x.lineWidth = 3; x.stroke(); x.save(); x.translate(104, 98); x.scale(z, z); C.scale(x); set(x, OPEN, 0, 0); x.restore();
  x.textAlign = 'left'; x.fillStyle = '#ffd23f'; x.font = `800 34px ${FONT}`; x.fillText(`+${Math.round(shown)}`, 160, 68); x.fillStyle = '#fff'; x.font = `800 17px ${FONT}`; x.fillText(`${o.got} of ${o.many} knocked off`, 160, 94); x.textAlign = 'center';
}

// ---------- the tune ----------
// A galop in F, much faster than the battle music, that jumps up a tone halfway. Written in quavers; "." holds or rests.
const LOUD = .4, BPM = 172, BEAT = 60 / BPM, Q = BEAT / 2, LEAD = ['c5 f5 a5 f5 c6 a5 f5 a5', 'bb5 a5 bb5 d6 c6 . a5 .', 'g5 a5 bb5 g5 e5 g5 c5 e5', 'f5 a5 c6 a5 f5 . c5 .', 'a5 . f5 a5 c6 . a5 c6', 'd6 c6 bb5 a5 bb5 . d6 .', 'c6 bb5 g5 e5 g5 c6 bb5 g5', 'f5 . a5 . f5 f5 f5 .'].flatMap(b => b.split(' ')), CHORDS = [[41, 0], [46, 0], [48, 1], [41, 0], [41, 0], [46, 0], [48, 1], [41, 0]], STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const pitch = w => w === '.' ? null : STEP[w[0]] + (w[1] === 'b' && w.length > 2 ? -1 : 0) + 12 * (+w.at(-1) + 1);
let beat = -1, next = 0, stage = null, ready = [];
function eighth(i, t) { // one quaver of the band
  const { note } = Sound._, bar = Math.floor(i / 8) % 8, up = i >= 64 ? 2 : 0, [root, seven] = CHORDS[bar], m = pitch(LEAD[i % 64]), on = i % 2 === 0, n = (k, p, v, len) => note(k, p, t, v * LOUD, len);
  if (m !== null) { n('xylo', m + up + (m + up < 80 ? 12 : 0), .5); n('marimba', m + up, .75); if (i >= 32) n('flute', m + up, .3, Q * .9); }
  if (on) n('bass', (i % 4 ? root + 7 : root) + up, .8); else for (const d of [12, 16, seven ? 22 : 19]) n(i % 64 < 32 ? 'pluck' : 'squeeze', root + d + up + 12, .3, Q * .6);
  if (i % 8 === 0 || i % 8 === 4) n('stomp', 60, .8); if (i % 4 === 2) n('snap', 60, .5); n('shake', 60, on ? .25 : .45); if (i % 32 > 27) n('skin', 58 + i % 4 * 3, .6);
}
function hold(v) { if (stage !== v) { stage = v; Sound.aside(v); } }
function pulse() {
  if (!U) return; const g = U.run(), o = g && !g.over && g.treasure, here = !!o && !document.getElementById('hud').hidden; document.body.classList.toggle('treasure', !!o); document.getElementById('dock').inert = !!o;
  const ac = root.Sound && Sound._.ac; if (!ac) return;
  if (!o && g && g.wave && !g.tally.rushed && ac.state === 'running') { if (!ready.length && !ready.done) { ready.done = true; for (const k of ['xylo', 'marimba', 'flute', 'pluck', 'squeeze']) for (let m = 60; m <= 88; m += 4) ready.push([k, m]); for (let m = 40; m <= 56; m += 4) ready.push(['bass', m]); for (const d of ['stomp', 'snap', 'shake', 'skin']) ready.push([d, 60]); } if (ready.length) Sound._.buffer(...ready.pop()); }   // carved a piece at a time, so the tune starts cleanly
  if (!here || o.end) { if (stage) hold(false); beat = -1; return; } hold(true); if (ac.state !== 'running') return;
  if (beat < 0) { beat = 0; next = ac.currentTime + .08; } if (next < ac.currentTime) next = ac.currentTime + .02;
  while (next < ac.currentTime + .18) { try { eighth(beat, next); } catch (e) { console.error(e); } beat++; next += Q * (beat > 104 ? .93 : 1); }
}

// ---------- events and taps ----------
const OUCH = ['Oi!', 'My gold!', 'Whoops!', 'Bonk!', 'Hey!', 'Yoink!', 'Eek!', 'Not fair!'], CHEEK = ['Too slow!', 'Tee hee!', 'Bye!', 'Mine!'];
const DOES = {
  treasure() { U.clear(); hops = []; shown = 0; bump = 0; shout = 0; const { H } = U; U.word(200, -H * 3.6, 'Treasure rush!', '#ffd23f', 46, 1.8); U.word(200, -H * 3, 'Tap them all off!', '#fff', 28, 1.8); if (!U.save().hints.thieves) U.hint('Tap the thieves to win back the gold. They can’t hurt your lanterns.', 4, 'thieves'); Sound.play('rush'); Fx.wash('#ffd23f', .3); U.burst(200, -H * 3, 36, PARTY, 380, 6); U.rattle(6); },
  thief(e) {
    const X = U.px(e.x), Y = U.py(e.y), { H } = U; bump = 1; Sound.off(Math.min(6, e.n), e.type, e.big); Fx.star(X, Y, e.big ? 90 : 34, '#fff6d8'); Fx.glow(X, Y, e.big ? 200 : 76, e.big ? '#ffd23f' : PARTY[e.id % 6], .5); U.burst(X, Y, e.big ? 50 : 11, ['#ffd23f', '#fff', PARTY[e.id % 6]], e.big ? 420 : 260, e.big ? 7 : 5); U.coins(X, Y, e.big ? 7 : 2); U.rattle(e.big ? 14 : 3); U.buzz(e.big ? 50 : 12);
    if (e.big) { U.word(200, -H * 3.4, 'Jackpot!', '#ffd23f', 52, 1.5); Sound.play('meet'); Fx.wash('#ffd23f', .35); } else if (e.n > 2) U.word(200, Math.max(-H * 5, Math.min(-H * 1.5, Y)), `${e.n} in one!`, '#ff9bd0', 30 + Math.min(5, e.n) * 3, 1); else U.word(X, Y - 16, shout++ % 3 ? `+${e.pay}` : OUCH[Math.floor(shout / 3) % OUCH.length], shout % 3 === 1 ? '#fff' : '#ffd23f', 21, .7);
  },
  spill(e) { const X = U.px(e.x), Y = U.py(e.y); bump = .7; Fx.star(X, Y - 20, 40, '#fff6d8'); U.burst(X, Y - 30, 9, ['#ffd23f', '#fff'], 300, 5); U.coins(X, Y - 30, 1); U.rattle(4); U.buzz(12); Sound.play('tap', T.taps - e.left); },
  bigthief() { U.word(200, -U.H * 4.2, 'The big one! Tap, tap, tap!', '#ffd23f', 27, 1.7); Sound.play('bug'); },
  gotaway(e) { hops.push({ x: e.x, type: e.type, big: e.big, side: e.x < 2 ? -1 : 1, t: 0 }); if (hops.length < 3) U.word(U.px(e.x), -5.6 * U.H, CHEEK[Math.floor(Math.random() * CHEEK.length)], '#ff9d7a', 21, .9); Sound.play('fled'); },
  haul(e) { const { H } = U, part = e.got / e.many, all = e.got === e.many; bump = 1; U.word(200, -H * 3.7, all ? 'You got them all!' : part > .7 ? 'What a haul!' : part > .35 ? 'Nice catch!' : 'Butterfingers!', '#ffd23f', all ? 40 : 46, 2.3); U.word(200, -H * 3.05, `+${e.haul} coins`, '#fff', 34, 2.3); Sound.play('sack'); Sound.play('clear'); for (let i = 0; i < 4; i++) U.burst(70 + i * 87, -H * (2 + i % 2 * 2), 16, PARTY, 320, 6); U.coins(200, -H * 2.4, 7); },
  treasureover() { hops = []; }
};
const hit = (x, y) => Rules.tapThief(U.run(), x, y);
// Taps on the tower belong to the rush while it lasts. Every finger counts, and one held down can brush thieves off as it moves, but no faster than quick tapping would.
function touch(e) {
  const g = U && U.run(); if (!T.on || !g || !g.treasure || g.over || e.target.id !== 'c' || !U.ready()) return;
  const [x, y] = U.at(e); if (e.type === 'pointerdown') { Sound.wake(); down.set(e.pointerId, 1); if (!hit(x, y) && !g.treasure.end) { const X = 20 + (x + .5) * U.W, Y = -y * U.H; Fx.star(X, Y, 13, '#ffffff'); } smack = performance.now(); }
  else if (e.type === 'pointermove') { if (!down.has(e.pointerId) || performance.now() - smack < 170) return; if (hit(x, y)) smack = performance.now(); } else down.delete(e.pointerId);
  e.preventDefault(); e.stopImmediatePropagation();
}
// It never comes in somebody's first fight, or while anything else is being explained: it waits for a later wave. The first one ever also needs some quiet before it, so that it is the only new thing.
function may() { const s = U.save(); return !U.busy() && (!!s.hints.thieves || Coach.fights(s) > 1 && U.quiet() >= Coach.SPACE); }
root.Hoard = {
  // The Book's own line, once one has come.
  line: s => (s.hints || {}).thieves ? '<h2>Treasure rush</h2><p>Once in most runs, thieves race up with gold. Only your taps knock them off, and they can’t hurt your lanterns. The big one takes ' + T.taps + ' taps.</p>' : '',
  join(DO, tools) {
    U = tools; if (!T.on) return; T.ready = may; Object.assign(DO, DOES); for (const n of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) root.addEventListener(n, touch, { capture: true, passive: false }); setInterval(pulse, 40);
  },
  under, draw(x) { bump = Math.max(0, bump - .06); for (const h of hops) h.t += 1 / 60; hops = hops.filter(h => h.t < .9); draw(x); }
};
})(globalThis);
