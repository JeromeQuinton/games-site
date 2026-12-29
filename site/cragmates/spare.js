// Spare coins: finds the best thing to spend them on and marks it with a small coin and arrow, on a card for a new mate or on the tower for an upgrade.
// It reads the run and never changes it. The rules and prices are in core.js, and coach.js says one line about it. Measured by test/spare-runs.js.
(function (root) {
const R = root.Rules || require('./core.js');
// A team that spends well fills its ledges first. Upgrades bought before that lose more towers than they save, because a run then has no coins left to replace lost mates or slam a boss.
const ORDER = [[3, 2], [0, 3], [2, 1], [0, 5], [2, 2], [4, 1], [5, 1], [8, 1], [9, 1], [10, 1], [7, 1], [6, 1], [2, 3]];   // which mate, and how many of it before moving on
const GAIN = [1, 0, 1, 0, .8, 1, .5, .5, .9, 1, .5];   // how much an upgrade helps each mate stop a boss. Fern and Pip don't
const FROM = 3, EASY = 30, KEEP = 300, MOST = 2;   // first wave, coins left over after a new mate, coins left over after an upgrade, and marks at once
const LOOK = .25, SETTLE = 1.2, FADE = .3;         // seconds between looks, before a mark appears, and to fade in
const cells = g => g.cells.flat().filter(Boolean);
// The new mate this team needs most, or null.
function lack(g) {
  const all = cells(g), free = all.filter(q => !q.mate), n = k => all.filter(q => q.mate && q.mate.kind === k).length; if (!free.length) return null;
  const bare = free.some(q => !all.some(o => o.c === q.c && o.mate && o.mate.kind === 0)), o = ORDER.find(([k, most]) => n(k) < most && R.has(g, k) && (k !== 0 || bare) && (k !== 3 || !R.pipFull(g) && g.wave < R.lastWave(g)));
  return o ? { kind: o[0], fresh: true, more: n(o[0]) > 0, cost: R.price(g, o[0]) } : null;
}
// Mates worth upgrading, best value for the price first. The same tower always gives the same answer.
const list = g => cells(g).filter(q => q.mate && q.mate.level < 3 && GAIN[q.mate.kind] && !(q.mate.ice > 0)).map(q => { const m = q.mate, cost = R.upCost(m, g); return { kind: m.kind, c: q.c, r: q.r, level: m.level, born: m.born, cost, value: GAIN[m.kind] * (R.LEVEL[m.level + 1] - R.LEVEL[m.level]) * (q.stone ? 1 + .4 * q.stone.level : 1) / cost }; }).sort((a, b) => b.value - a.value || a.r - b.r || a.c - b.c);
const same = (a, b) => !!a && !!b && a.kind === b.kind && a.c === b.c && a.r === b.r && a.level === b.level && a.born === b.born, stare = g => g.critters.some(k => k.boss && R.foretell(g, k) != null);
let run = null, marks = [], next = null, held = 0, t = 0, hush = true, veil = 0;
const reset = g => { run = g; marks = []; next = null; held = t = veil = 0; hush = true; };
// What is worth buying, a few times a second. A mark needs coins to spare for a while before it appears, and has to fall well below that to go, so coins that hover around a price don't make it flicker.
function look(g, busy) {
  hush = busy || g.hold || stare(g); const w = lack(g), all = w ? [w] : list(g), keep = w ? EASY : KEEP; let sum = 0;
  marks = marks.map(m => { const o = all.find(o => same(o, m)); return o && { ...o, age: m.age }; }).filter(m => m && g.coins >= (sum += m.cost) + (w ? 0 : keep / 2)); sum = marks.reduce((n, m) => n + m.cost, 0);
  const o = marks.length < MOST && all.find(o => !marks.some(m => same(o, m)) && g.coins >= sum + o.cost + keep); if (!o) { next = null; held = 0; return; }
  held = same(o, next) ? held + LOOK : 0; next = o; if (held >= SETTLE) { marks.push({ ...o, age: 0 }); next = null; held = 0; }
}
// Not in score runs or on Heroic 2 and 3, where choosing well is the test. Call once a picture. "busy" means the player is in the middle of something else.
function step(g, dt, busy) {
  if (g !== run) reset(g); if (g.lesson || g.special || g.trial || R.rankOf(g) > 1 || g.over || g.wave < FROM) { marks = []; return; }
  if ((t += dt) >= LOOK) { t = 0; look(g, busy); } veil = Math.max(0, Math.min(1, veil + (hush ? -dt : dt) / FADE)); for (const m of marks) m.age += dt;
}
const C = root.Carved, W = 34, SIGN = C && C.part('spare-sign', [-W / 2, -W / 2, W, W], () => { const { solid, egg, hew } = C, face = { edge: .8, cracks: 0 }; solid(egg(0, 1.5, 12, 12), '#ffcf33', 'leaf', { ...face, ink: 3.2 }); solid(hew([[0, -13.5], [10, -1.8], [4.2, -1.8], [4.2, 9], [-4.2, 9], [-4.2, -1.8], [-10, -1.8]], 1.2), '#ffffff', 'leaf', { ...face, ink: 2.8 }); });
// On the shoulder away from the boss warnings, behind the climbers.
function draw(x, o) { if (!veil || run.over || !marks.length || marks[0].fresh) return; C.scale(x); for (const m of marks) { const q = run.cells[m.r][m.c]; if (!q || !q.mate || q.mate.born !== m.born) continue; x.globalAlpha = o.calm ? veil < 1 ? 0 : 1 : veil * Math.min(1, m.age / FADE); C.set(x, SIGN, o.px(m.c) - 22, -o.feet(m.r) - 44 - (q.stone ? 39 : 0)); } x.globalAlpha = 1; }
root.Spare = { lack, list, step, draw, FROM, EASY, KEEP, MOST, SETTLE,
  get marks() { return marks; }, get quiet() { return hush; }, get gone() { return !marks.length || hush && !veil; },
  card: () => !hush && marks.length && marks[0].fresh ? marks[0].kind : -1,
  warm: x => { C.scale(x); C.set(x, SIGN); },
  picture: () => C.picture(SIGN, 4).c.toDataURL() };   // for the cards, which are part of the page
if (typeof module !== 'undefined') module.exports = root.Spare;
})(globalThis);
