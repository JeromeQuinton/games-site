// Starting a Deep Wood run from a tall lamp already lit: which lamps can be started from, and what comes with them. Rules only; loads in Node after deep.js and between.js.
// Nothing new is kept for good. The run carries from: 10 (the lamp it began at) and pick: 4 (gifts still to choose before setting off), and save.last.from is where the last run began.
(function (root) {
'use strict';
const GIFTS = 2; // to choose for every lamp passed. With two, a run begun at lamp 10 gets past the next guardian about as often as one that walked there (6 in 32 against 6 in 32)
const E = () => root.Deep.EVERY, whole = v => Number.isInteger(v) && v > 0 ? v : 0;
// Lit, a real lamp, and no deeper than somebody has truly been.
const lit = save => Object.keys(save.lamps || {}).map(Number).filter(d => whole(d) && d % E() === 0 && d <= whole((save.best || {}).deep)).sort((a, b) => a - b);
const from = (save, d) => lit(save).includes(d) ? d : 0;
const last = save => from(save, (save.last || {}).from);
// Sets a new run off from the lamp at depth d: the help each lamp gives, and the gifts still to be chosen.
function begin(run, d) { if (!d) return run; Object.assign(run, { depth: d + 1, from: d, pick: d / E() * GIFTS, gifts: [], rests: [], tally: {} }); for (let l = E(); l <= d; l += E()) run.rests.push(root.Deep.choices(l)[0].id); return run; }
const left = run => whole(run.pick), of = run => whole(run.from) / E() * GIFTS;
// The other place to begin from, named on the last page: the deepest lamp, or the top for somebody who has just come from it.
function other(save, run) { const l = lit(save).pop() || 0, f = whole(run.from); return l && l !== f ? l : f ? 0 : null; }
const name = d => d ? `Lamp ${d}` : 'The top';
root.LampStart = { GIFTS, lit, from, last, begin, left, of, other, name };
if (typeof module !== 'undefined') module.exports = root.LampStart;
})(typeof window === 'undefined' ? globalThis : window);
