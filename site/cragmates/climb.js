// The Boss Climb: all four bosses, one after another, in one short run on the Forgotten Temple. Rules and numbers only: what the page shows is in ascent.js. Loads before core.js.
// Each boss sends a short wave of its own critters ahead of it. When it falls the tower rests, and the player picks one keepsake, as in Endless. The last two come in their second forms.
// How well a run went is how many bosses fell, then how soon the last of them did. Only the better of two runs is kept.
(function (root) {
const ID = 3, STAGE = 0, SLOT = 'climb', ORDER = ['B', 'Y', 'Z', 'W'];   // what "special" holds during a climb, the tower it is on, and where a run put away is kept
// "rests" is how many waves each boss has. "bosses" multiplies the grip, the pace and the bite each would have anyway, "near" is how close together critters set off, "second" lists the ones in their second form, and "call" the one that shouts for help. "purse" is added to the starting coins.
const PLAN = { id: 'climb', name: 'The Boss Climb', lead: 'Four bosses in one go, with a keepsake after each.', hint: 'Stonegaze comes first. Keep your power for the bosses.',
  rests: 2, purse: 30, second: 'ZW', call: 'W', bosses: { B: [.7, 1, 1], Y: [.85, 1.4, 2], Z: [1.4, 2, 4], W: [2.25, 2.45, 6] }, near: .75, tough: .79, grow: 1.1,
  waves: ['nn ss nnn', 'nn B ss nnn', 'pp nn ii', 'pp Y ii ppp', 'ff oo nfn', 'ff Z oo fnf ss', 'tt rr ttt', 'tt W rr ttt hh N'] };
// A full workshop is worth over three times the strength of an empty one, so one set of numbers can't be a fight for both. Critters here also hold on tighter for each level of the five upgrades that help most, by these shares.
// Deep roots and Stronger stone take time to tell, so their shares only start after Stonegaze and are whole from wave RIPE.
// No share is more than that level is worth in this battle, as near as can be measured, so buying one doesn't make it harder to win. The other upgrades add nothing. "node test/climb.js steps" measures it.
const LOAD = { roots: [.11, .23, .09], stone: [.08, .08, .14], boulder: [.03, .03, .03], paws: [.025, .025, .025], mason: [.01, .01, .01] }, SLOW = ['roots', 'stone'], RIPE = 5;
const fit = (up, wave) => { let n = 0; const late = Math.min(1, Math.max(0, (wave - PLAN.rests) / (RIPE - PLAN.rests))); for (const k in LOAD) for (const part of LOAD[k].slice(0, (up || {})[k] || 0)) n += part * (SLOW.includes(k) ? late : 1); return Math.exp(n); };
const AMBER = { each: 2, all: 4 };   // for every boss, and for all four
const PAYS = `Each boss pays ${AMBER.each} amber, and all four pay`;   // how the map's promise begins (prize.js)
const rung = wave => Math.min(ORDER.length - 1, Math.max(0, Math.ceil(wave / PLAN.rests) - 1));   // which boss a wave belongs to, from 0
const down = g => { const l = g.tally && g.tally.down; return Array.isArray(l) ? l.filter(o => o && ORDER.includes(o.type) && Number.isFinite(o.t)) : []; };
const facing = g => Math.min(ORDER.length - 1, Math.max(rung(g.wave), down(g).length));   // the boss a climb is up to, which is the next one as soon as a boss falls
const amber = g => g.over === 'won' ? ORDER.length * AMBER.each + AMBER.all : down(g).length * AMBER.each;
const score = g => { const d = down(g); return { n: d.length, t: d.length ? Math.round(d[d.length - 1].t * 10) / 10 : 0 }; };
const better = (a, b) => !!a && a.n > 0 && (!b || a.n > b.n || a.n === b.n && a.t < b.t);
const pick = (a, b) => better(a, b) ? a : b || a;
const mend = o => o && typeof o === 'object' && Number.isInteger(o.n) && o.n > 0 && o.n <= ORDER.length && Number.isFinite(o.t) && o.t > 0 ? { n: o.n, t: o.t } : undefined;   // a damaged best is forgotten
// The better climb goes into the save. Says what the best was before, and whether this one beat it.
const keep = (save, g) => { const was = mend(save.climb), now = score(g), record = better(now, was); if (record) save.climb = now; return { was, record }; };
const tidy = save => { save.climb = mend(save.climb); if (!save.climb) delete save.climb; return save; };
const clock = t => { const s = Math.max(0, Math.floor(t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
root.Climb = { ID, STAGE, SLOT, ORDER, PLAN, LOAD, fit, AMBER, rung, facing, down, amber, score, better, pick, mend, keep, tidy, PAYS, clock };
if (typeof module !== 'undefined') module.exports = root.Climb;
})(globalThis);
