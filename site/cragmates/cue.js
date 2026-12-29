// Shows the moment to turn a mate to stone: its ledge glows and the reach of its slam appears, when the slam would hit a crowd or the mate is about to be beaten anyway.
// It reads the run and never changes it. It fades as the player makes good slams, and goes for good after ENOUGH of them. The count is save.hints.slams. Measured by test/cue-runs.js.
(function (root) {
const R = root.Rules || require('./core.js');
const CROWD = 3, DOOM = 3, ENOUGH = 10, HURT = .6;               // critters in reach, seconds left for a mate that is being beaten, and good slams before the glow has gone for good
const LOOK = .2, SETTLE = .4, STAY = 3, REST = 8, RING = 1.4;     // seconds between looks, before it shows, that it stays, and from one glow to the next, and that the ring stays. Each glow in a row that nobody acts on makes the next wait longer
const cells = g => g.cells.flat().filter(Boolean), reach = g => R.SLAM + .3 * ((g.keep || {}).slam || 0);
const hit = (g, q) => g.critters.filter(k => !k.fall && !k.rush && Math.hypot(k.x - q.c, k.y - q.r - .3) < reach(g));
// Seconds until the critters biting a mate beat it. Stone under it is bitten first.
function left(g, q) { if (q.stone) return Infinity; const bite = g.critters.filter(k => k.biting && k.at === q && !k.fall).reduce((n, k) => n + R.CRITTERS[k.type].bite * (k.giant === true ? R.GIANT.bite : 1), 0) * (1 + (g.endless ? .06 * g.wave : .25 * Math.min(5, g.stage))); return bite ? q.mate.hp / bite : Infinity; }
// How good a slam here is, or 0 if it isn't worth showing. Only a Fern, a level 1 fighter that is badly hurt, or a mate that is already lost is ever suggested: turning a healthy fighter costs more than the slam gives.
function worth(g, q) {
  const m = q.mate; if (!m || m.champ || m.ice > 0 || q.r < 1) return 0; const n = hit(g, q).length; if (!n) return 0;
  if (left(g, q) < DOOM) return n + 1; return n >= CROWD && m.level === 1 && (m.kind === 1 || m.kind !== 3 && m.hp < m.max * HURT) ? n : 0;
}
const best = g => cells(g).map(q => [worth(g, q), q]).filter(o => o[0]).sort((a, b) => b[0] - a[0])[0];
// Somebody has more urgent news: a boss is about to strike, a gust is coming, or a boss is arriving.
const alarm = g => !!g.wind.dir || g.critters.some(k => k.boss && !k.fall && R.foretell(g, k) != null);
const off = (g, made) => !!(g.lesson || g.trial || g.special || g.over) || made >= ENOUGH;
let run = null, now = null, t = 0, rest = 0, held = 0, next = null, age = 0, last = null, missed = 0;
const reset = g => { run = g; now = next = last = null; t = rest = held = age = missed = 0; };
// Call once a picture. "made" is how many good slams the player has made, "busy" means something else has their attention, and "open" is the ledge whose panel is open. The "first" glow ever stays twice as long, because a line explains it.
function step(g, dt, made, busy, open, first) {
  if (g !== run) reset(g); if (off(g, made)) { now = null; return; } if (g.hold) return; rest -= dt; if (now) last.end = g.time; if (!now || open !== now.q) age += dt; if ((t += dt) < LOOK) return; t = 0;
  const quiet = busy || alarm(g) || !!(open && now && open !== now.q);
  if (now) { if (quiet || age > STAY * (first ? 2 : 1) || now.q.mate !== now.mate || !worth(g, now.q)) now = null; return; }
  const o = !quiet && !open && rest <= 0 && best(g); if (!o) { held = 0; next = null; return; } held = next === o[1].mate ? held + LOOK : 0; next = o[1].mate;
  if (held >= SETTLE || left(g, o[1]) < 1.5) { now = { q: o[1], mate: o[1].mate }; last = { c: o[1].c, r: o[1].r, end: g.time }; age = held = 0; rest = REST * (1 + Math.min(3, missed++ / 2)); }
}
// Was a slam the player chose a good one? It hit a crowd, or it was the one being shown. Call for each slam event.
function made(g, e) { if (e.why) return false; const shown = g === run && !!last && last.c === e.c && last.r === e.r && g.time - last.end < .5, yes = e.n >= CROWD || shown; if (yes) missed = 0; return yes; }
// Drawn behind the climbers: a light on the ledge while it lasts, and the reach of the slam, opening once and fading. Fainter after half of ENOUGH.
function draw(x, o) {
  if (!now || run.over) return; const X = o.px(now.q.c), Y = -o.feet(now.q.r) - (now.q.stone ? 39 : 0), a = Math.min(1, age / .2) * Math.min(1, (ENOUGH + 1 - o.made) / (ENOUGH / 2)), pulse = o.calm ? 1 : .8 + .2 * Math.sin(age * 7);
  x.save(); root.Fx.light(x, X, Y - 24, 62, '#fff0b8', .75 * a * pulse); x.globalAlpha = a * pulse; for (const [c, w] of [['#3a2a10', 7], ['#fff3c4', 3.5]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.roundRect(X - 32, Y - 60, 64, 62, 13); x.stroke(); }
  const u = Math.min(1, age / .35), z = reach(run) * (o.calm ? 1 : 1 - (1 - u) ** 3), f = Math.max(0, Math.min(1, (RING - age) / .5)); if (f) { x.globalAlpha = a * f * .85; x.beginPath(); x.ellipse(X, o.py(now.q.r + .3), o.W * z, o.H * z, 0, 0, 7); x.fillStyle = '#fff3c41c'; x.fill(); for (const [c, w] of [['#3a2a10', 6], ['#fff3c4', 3]]) { x.strokeStyle = c; x.lineWidth = w; x.stroke(); } }
  x.restore();
}
// The power button's glow: a boss is about to break a stone, and the power is ready. Beside a boss, the power is the one answer that keeps lanterns lit. Measured by test/drop-runs.js.
const SOON = 3, LOW = 1.5, LAST = 2.5, AGAIN = 12, LEARNT = 5;   // seconds before the stone goes, how high the boss has to be (lower down, the power is better saved), seconds that it stays, and from one glow to the next, and drops before it has gone for good
let fall = { run: null };
const threat = g => R.canUnleash(g) && !g.critters.some(k => k.rush && !k.fall) && R.failing(g, SOON).some(o => g.critters.some(k => k.boss && !k.fall && k.biting && k.at === o.q && k.y >= LOW));
// Call once a picture, after step. "made" is how many times the player has acted on it, "busy" means something else is asking for attention, and "clear" is false until the coin marks have gone: they give way to it.
function drop(g, dt, made, busy, clear = true) {
  if (fall.run !== g) fall = { run: g, want: false, on: false, t: 0, age: 0, rest: 0, end: -9 }; const d = fall; if (off(g, 0) || made >= LEARNT) { d.want = d.on = false; return; } if (g.hold) return; d.rest -= dt; d.age += dt; if (d.on) d.end = g.time;
  if (busy || now || alarm(g) || !R.canUnleash(g)) { d.want = d.on = false; return; } if ((d.t += dt) >= LOOK) { d.t = 0; if (!d.on) d.want = d.rest <= 0 && threat(g); else if (d.age > LAST && !threat(g)) d.want = d.on = false; }
  if (d.want && !d.on && clear) { d.on = true; d.age = 0; d.rest = AGAIN; }
}
const dropped = g => fall.run === g && g.time - fall.end < .5;   // was this drop the one being shown?
root.Cue = { drop, dropped, threat, LEARNT, LOW, AGAIN, get dropping() { return !!fall.on; }, get wanted() { return !!fall.want; }, step, draw, made, worth, best, left, off, CROWD, DOOM, ENOUGH, REST, STAY, get now() { return now; } };
if (typeof module !== 'undefined') module.exports = root.Cue;
})(globalThis);
