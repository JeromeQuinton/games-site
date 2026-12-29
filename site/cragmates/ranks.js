// Mates that grow from run to run. A finished run gives everyone on the team a point, and a win gives two. Ten ranks, each about an eighth stronger than the last.
// Also how much harder the game gets to match: five storm levels above Heroic 3, and tougher ordinary towers. No drawing here, and it must load before core.js.
(function (root) {
const TOP = 10, GAIN = .12, DRUM = .06, GLOW = .05;   // Thrum's beat and Glimmer's light grow more slowly, because they strengthen everybody else. Pip only gains health: more coins would undo Heroic
const FREE = 4, STEP = 2, HERO = 3;   // ranks 1 to 4 can be earned anywhere, and each new storm level won opens two more. Points earned meanwhile are kept
const need = n => n * (n + 1);   // points in all for rank n
const STORMS = [1.45, 1.8, 2.25, 2.8, 3.5];   // how much tighter critters hold on than on Heroic 3
const EACH = [1.2, 1.2, 1, 1.3, 1, .95, 1.4, .95, .7, .77, .74];   // and each tower's own share of it, in STAGES order
const FIRM = [1, 1.1, 1.2, 1.05, 1.15, 1.2, 1.35, 1.25, 1.2, 1.3, 1.2];   // ordinary towers, for anyone whose save doesn't keep that one as it was
const STORM_PAY = [32, 40, 48, 56, 64];
const storm = r => Math.max(0, r - HERO), most = HERO + STORMS.length;
// The levels a player can choose are one row of numbers: 1 to 3 are Heroic and 4 to 8 are Storm 1 to 5.
const level = n => n > HERO ? `Storm ${n - HERO}` : `Heroic${n > 1 ? ' ' + n : ''}`;
const whole = v => Number.isInteger(v) && v >= 0, plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const strength = r => (1 + GAIN) ** (r || 0);
// A tower that a save keeps as it was still rises with Tuff's and Pebble's ranks, or won towers would soon be no fight at all. It takes back a share of what those two gained, so it is never harder than it was before ranks.
const KEEP = .8, keptUp = (ranks, i) => Math.min(FIRM[i], strength((((ranks || {})[0] || 0) + ((ranks || {})[2] || 0)) / 2) ** KEEP);
const cap = save => Math.min(TOP, FREE + STEP * storm(Math.max(0, ...Object.values(save.hero || {}).map(Number).filter(Number.isFinite))));
const reach = p => { let n = 0; while (n < TOP && p >= need(n + 1)) n++; return n; };
const points = (save, k) => (save.xp || {})[k] || 0, of = (save, k) => Math.min(cap(save), reach(points(save, k)));
const all = save => { const o = {}; for (const k in save.xp || {}) { const n = of(save, k); if (n) o[k] = n; } return o; };
// How far along the way to the next rank, from 0 to 1. "held" means the points are there and a storm level has to be won first.
const toNext = (save, k) => { const n = of(save, k), p = points(save, k); return n >= TOP ? { n, part: 1, top: true } : { n, part: Math.min(1, (p - need(n)) / (need(n + 1) - need(n))), held: n >= cap(save) }; };
// A save from before ranks starts with two points for each win the outfits have counted, three wins at most. It keeps every tower as it was, until the next tower won for the first time. Won towers stay kept, and only follow the ranks (keptUp).
function start(save) {
  if (plain(save.xp)) return save; save.xp = {}; for (const [k, n] of Object.entries(save.along || {})) if (n > 0) save.xp[k] = 2 * Math.min(3, n);
  if (save.runs || Object.keys(save.best || {}).length) save.mild = Object.fromEntries(FIRM.slice(0, 10).map((f, i) => [i, 1])); return save;
}
function mend(o, kinds) { for (const k in o.xp || {}) if (!whole(+k) || +k >= kinds || !whole(o.xp[k])) delete o.xp[k]; for (const k in o.mild || {}) if (!whole(+k) || +k >= FIRM.length || o.mild[k] !== 1) delete o.mild[k]; for (const k in o.hero || {}) if (!whole(+o.hero[k]) || +o.hero[k] > most) o.hero[k] = Math.max(0, Math.min(most, Math.floor(+o.hero[k]) || 0)); return o; }
const firm = (save, i) => !(save.mild || {})[i];
const settle = (save, i, won) => { if (save.mild) for (const k in save.mild) if (+k !== i && !won(+k)) delete save.mild[k]; };   // call when tower i is won for the first time
// Points for a finished run. Whoever is two ranks or more behind the best of the team learns twice as fast. Returns what changed.
function award(save, g, win) {
  if (g.lesson || g.trial || g.wave < 3) return []; const team = g.team || save.team || [], was = team.map(k => of(save, k)), best = Math.max(0, ...was); save.xp = save.xp || {};
  team.forEach((k, i) => { save.xp[k] = points(save, k) + ((win || g.endless && g.wave >= 10 ? 2 : 1) + (win && g.long && g.wave >= 15 ? 1 : 0)) * (was[i] <= best - 2 ? 2 : 1); }); return team.map((k, i) => ({ k, was: was[i] }));
}
root.Ranks = { TOP, GAIN, DRUM, GLOW, FREE, STEP, HERO, STORMS, EACH, FIRM, STORM_PAY, need, storm, most, level, strength, cap, reach, points, of, all, toNext, start, mend, firm, keptUp, settle, award };
if (typeof module !== 'undefined') module.exports = root.Ranks;
})(globalThis);
