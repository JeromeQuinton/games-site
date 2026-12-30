// Falling ledges on the page: the finger that cuts a rope, what is said, and the show when a shelf comes down. The rules and the drawing are in shelves.js. game.js hands it what it needs once ("join"). Loads just before game.js.
(function (root) {
const S = root.Shelves, R = root.Rules, WAIT = 3;   // how long a first tap on a knot waits for the second, in seconds
let kit = null, finger = null, armed = null, hung = {}, told = null;
const run = () => kit.run(), live = () => !!run() && !!run().shelves && kit.live(), mid = s => 20 + (s.a + s.b + 1) / 2 * kit.W;
const waiting = () => armed && kit.now() - armed.at < WAIT * 1000 && S.ready(run(), run().shelves[armed.id]) ? armed.id : null;
function cut(id) { armed = null; if (!R.cutRope(run(), id)) return false; kit.close(); return true; }
const EVENTS = {
  roped(e) { const X = mid(e), Y = -S.foot(e.r); kit.word(X, Y + 44, 'On ropes!', '#ffd23f', 24, 1.6); kit.rings({ x: X, y: Y - 40, r: 12, max: 130, c: '#ffd23f' }); play('hung'); kit.once('shelf2', 'More shelves hang on ropes now. Build on them and you lose those mates for a while.', 5); },
  cut(e) {
    const save = kit.save(); save.hints.cut = (save.hints.cut || 0) + 1; kit.keep(); const s = run().shelves[e.id], Y = -S.foot(e.r) - S.KNOT;
    for (const X of [S.left(s), S.right(s)]) { root.Fx.star(X, Y, 40, '#fff6d8'); root.Fx.chunks(X, Y, 7, ['#d9ab63', '#8a5a2a', '#fff0c0'], 230, 120); } kit.rattle(5); kit.buzz(20); play('cut', e.stone);
    if (e.held) kit.once('dangle', 'Mates hold on to the ropes. They fight again once the shelf is back.', 5);
  },
  crushed(e) {
    const X = kit.px(e.x), Y = kit.py(e.y), n = e.n; root.Fx.star(X, Y, 42 + n * 4, '#fff6d8'); root.Fx.chunks(X, Y, n > 8 ? 2 : 4, ['#b07a45', '#e9bd70', '#dcc8a4'], 320, 150); if (n < 6) root.Fx.glow(X, Y, 80 + n * 10, '#ffb03b', .35, .7);
    if (n < 4) kit.hold(.03); if (n === 5) { kit.slow(.3); kit.zoom(X, Y, .08); } kit.rattle(4 + Math.min(10, n)); kit.buzz(12 + n * 4); play('crushed', n);
  },
  landed(e) {
    const X = mid(e), wide = (e.b - e.a + 1) * kit.W; root.Fx.chunks(X - wide / 3, 0, 9, ['#b07a45', '#8a5a2a', '#dcc8a4'], 380, 220); root.Fx.chunks(X + wide / 3, 0, 9, ['#b07a45', '#6d7590', '#dcc8a4'], 380, 220); for (let i = -2; i < 3; i++) kit.burst(X + i * wide / 5, 4, 5, ['#e8dcc0', '#cbb68e'], 170, 6); kit.rings({ x: X, y: 0, r: 20, max: 210, c: '#ffe9b8', v: 520 });
    kit.rattle(9 + Math.min(9, e.n)); kit.buzz(50); play('landed', e.n); if (e.n > 4) root.Fx.wash('#ffb03b', .2);
    kit.word(X, -kit.H * 1.5, e.name || (e.n ? `${e.n} hit` : 'Missed!'), e.name ? '#ffd23f' : e.n ? '#fff' : '#ffd0a0', e.name ? 36 : 24, 1.4); if (!e.n) kit.once('miss', 'The more a shelf hits, the sooner it comes back. Wait for a crowd.', 5);
  },
  winch() { play('winch'); },
  hung(e) { hung[e.id] = kit.now(); const X = mid(e), Y = -S.foot(e.r); root.Fx.chunks(X, Y, 8, ['#b07a45', '#dcc8a4'], 150, 70); kit.rattle(4); play('hung'); }
};
const play = (name, a) => root.Sound.play({ cut: 'shelfcut', crushed: 'shelfhit', landed: 'shelfland', winch: 'winch', hung: 'shelfhung' }[name], a);
// The shelf a finger is close to cutting, for the preview.
function eye() { const g = run(); if (!live()) return null; if (finger) { const s = S.near(g, finger.X, finger.Y); if (s) return s.id; } return waiting(); }
// Until a shelf has been cut twice, the first one with a crowd below it shows how.
function teach() { const g = run(); if ((kit.save().hints.cut || 0) > 1 || !g.wave || !live() || !kit.quiet()) return null; const s = g.shelves.find(s => S.ready(g, s) && S.caught(g, s).filter(k => !k.rush).length > 2); if (s && told !== g) { told = g; kit.first('Swipe across a rope to drop the shelf on them!', 'swipe'); } return s ? s.id : null; }
let shown = null;
root.Hanging = {
  join(DO, k) { kit = k; Object.assign(DO, EVENTS); },
  // Tapping a knot once shows who is below, and tapping it again cuts it, for anyone who can't swipe. True if the touch belongs to a knot.
  down(e) { finger = null; if (!live()) return false; const [X, Y] = kit.spot(e), s = S.knot(run(), X, Y); finger = { id: e.pointerId, X, Y, X0: X, Y0: Y, knot: s ? s.id : null }; return !!s; },
  move(e) {
    if (!finger || finger.id !== e.pointerId || finger.done) return; if (!live() || kit.busy()) { finger = null; return; } const [X, Y] = kit.spot(e), f = finger, g = run(), far = Math.hypot(X - f.X0, Y - f.Y0);
    const s = far > 18 && g.shelves.find(s => S.ready(g, s) && (S.crosses(s, f.X, f.Y, X, Y) || f.over === s.id || f.knot === s.id && Math.abs(X - f.X0) > 16)); if (s) { f.done = true; cut(s.id); return; }
    const slight = g.shelves.find(s => S.crosses(s, f.X, f.Y, X, Y)); if (slight) f.over = slight.id; f.X = X; f.Y = Y;
  },
  // True if this touch was for a rope, so it does nothing else.
  up(e) { const f = finger; if (!f || f.id !== e.pointerId) return false; this.move(e); finger = null; if (f.done) return true; if (f.knot === null || !live()) return false; if (waiting() === f.knot) { cut(f.knot); return true; } armed = { id: f.knot, at: kit.now() }; kit.hint('Tap the knot again to cut it, or just swipe across the rope.', 2.5); root.Sound.play('tick'); return true; },
  stop() { finger = null; },
  // For a keyboard: C cuts the shelf with the most below it.
  key() { const g = run(); if (!live()) return; const s = g.shelves.filter(s => S.ready(g, s)).sort((a, b) => S.caught(g, b).length - S.caught(g, a).length)[0]; if (s) cut(s.id); },
  under(x) { const g = run(); shown = eye(); S.under(x, g, { now: kit.now(), calm: kit.calm(), mate: kit.mate, eye: shown, hung }); },
  over(x) { S.over(x, run(), { now: kit.now(), calm: kit.calm(), eye: shown, teach: shown === null ? teach() : null }); },

};
})(globalThis);
