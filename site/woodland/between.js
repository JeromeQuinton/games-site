// Between the fights in the Deep Wood: the road to the next tall lamp, and the page at the end of a run. Rules and words only, no strength, odds or prizes; loads in Node after deep.js.
// Kept in the run, so it goes when the run does: run.tally = { foes, buttons, finds, best: { name, rarity }, lamps: [5], part }. part: the run began before this was counted.
(function (root) {
'use strict';
const { floor, min, max } = Math, num = v => typeof v === 'number' && isFinite(v) ? max(0, floor(v)) : 0, esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const every = () => root.Deep.EVERY, name = id => ((root.Content.foes || {})[id] || {}).name || 'The guardian', low = n => n.replace(/^The /, 'the ');
const guardian = (run, depth) => { const id = run.big || root.Deep.family({ ...run, depth }).big; return { depth, id, name: name(id) }; };
const past = run => !!run.done && run.done.depth === run.depth; // this depth was won, even if everybody fell looking about afterwards
const beaten = run => { const l = []; for (let d = num(run.from) + every(); d < run.depth + past(run); d += every()) l.push(guardian(run, d)); return l; };
function tally(run) { const t = run.tally && typeof run.tally === 'object' ? run.tally : run.tally = run.depth > 1 || run.done ? { part: true } : {}; for (const k of ['foes', 'buttons', 'finds']) t[k] = num(t[k]); if ('now' in t) t.now = num(t.now); t.lamps = Array.isArray(t.lamps) ? t.lamps.filter(d => num(d) === d && d) : []; if (!t.best || typeof t.best.name !== 'string') t.best = null; return t; }
// Opening the wood again: what was seen off before the game was closed part way through a depth.
function carried(run) { const t = tally(run); if (t.now && !run.done && !run.over) t.foes += t.now; delete t.now; }
function took(run, d) { const t = tally(run), it = d.item || (d.slot ? d : null); if (d.kind === 'buttons') t.buttons += num(d.n); else if (it) { t.finds++; if (!t.best || num(it.rarity) > t.best.rarity) t.best = { name: it.name, rarity: num(it.rarity) }; } }
const lit = (run, d) => { const t = tally(run); if (!t.lamps.includes(d)) t.lamps.push(d); };

// The five depths up to the next lamp. best: the deepest reached before this run, marked if it is among them.
function road(depth, best = 0) { const n = every(), from = floor((depth - 1) / n) * n + 1; return Array.from({ length: n }, (_, i) => { const d = from + i; return { d, was: d < depth, now: d === depth, lamp: d % n === 0, best: d === best }; }); }
const roadHtml = (depth, best) => `${best > depth && road(depth, best).some(q => q.best) ? `<small class="best">Your deepest: ${best}</small>` : ''}<div class="road" role="img" aria-label="${esc(root.Deep.ahead(depth))}${best > depth ? `. Your deepest is ${best}` : ''}">${road(depth, best).map(q => `<i class="${[q.was && 'was', q.now && 'now', q.lamp && 'lamp', q.best && 'best'].filter(Boolean).join(' ')}">${q.was ? '✓' : q.d}</i>`).join('')}</div>`;

// What is nearest from where the run ended. at: the depth that has to be reached, or for a lamp got past. Nearest first.
function next(run, o) { const d = run.depth, best = num(o.best), before = num(o.before), n = every(), l = [], more = k => k === 1 ? 'One more depth' : `${k} more depths`;
  const close = o.save ? 3 : 0;
  if (o.lamps) { let L = Math.ceil(d / n) * n; while (o.lamps.includes(L)) L += n; const g = guardian(run, L); l.push({ at: L + .5, of: L, text: d === L ? past(run) ? 'The way to the tall lamp here was open.' : `Only ${low(g.name)} stood between you and the tall lamp here.` : `The tall lamp at depth ${L} has never been lit.`, go: `The tall lamp at depth ${L} has never been lit.` }); }
  if (d < before) l.push({ at: before, of: before, text: `${more(before - d)} and you’d have matched your deepest, ${before}.`, go: before - d > 3 ? '' : `You were ${['', 'one', 'two', 'three'][before - d]} short of your deepest last time.` });
  for (const w of o.wants || []) if (w.at > max(best, d)) l.push({ at: w.at, of: w.at, text: `${more(w.at - d)} ${w.text}.`, go: w.go });
  if (close && d === before) l.push({ at: d + 1, of: d + 1, text: 'One more depth and it would have been your deepest yet.' });
  l.sort((a, b) => a.at - b.at); if (!close || l.length && l[0].at - d <= close) return l;
  // Everything that lasts is a long way off, so name something small that is not: the next surprise, or a gift not carried this time.
  const s = root.Below && root.Deep.BELOW ? surprise(d) : 0, g = s && s - d <= close ? null : spare(run, o.save); return [s && s - d <= close ? { at: s, of: s, text: `${more(s - d)} and you’d have met ${s > 20 ? 'two surprises at once' : 'one of the wood’s surprises'}.`, go: `There’s a surprise waiting at depth ${s}.` } : g && { of: 0, text: `Still in the wood, and not tried this time: ${g.name}.` }, ...l].filter(Boolean); }
// The next depth with a rule of its own (below.js), and one of the gifts that change how you fight that this run went without.
const surprise = d => { const f = root.Below.FIRST.find(x => x > d); if (f || d < 20) return f || 21; let n = d + 1; while (n % 5 === 0 || n % 5 === 2) n++; return n; };
const spare = (run, save) => { const l = root.Deep.GIFTS.filter(g => g.way && !(run.gifts || []).includes(g.id) && (g.id !== 'chairs' || (save.party || []).length > 1)); return l[(num(run.seed) + run.depth) % l.length]; };
// What the save already holds that a depth brings: the lights and the ornaments of the village.
const wants = (save, R) => R ? [{ at: 3 * R.lanterns(save) + 3, text: 'and the village hangs up another light', go: `Depth ${3 * R.lanterns(save) + 3} hangs another light in the village.` }, ...R.ornaments(save).filter(o => o.by && o.by.deep && !o.mine).map(o => { const n = o.name[0].toLowerCase() + o.name.slice(1); return { at: o.need, text: `and the village can have ${n}`, go: `Depth ${o.need} brings the village ${n}.` }; })] : [];
const lampsOf = save => Object.keys(save.lamps || {}).map(Number);
// The same near thing, said on the way back in: from where the last run got to, or from the deepest if the last outing was something else.
function aim(save, R) { const best = num((save.best || {}).deep), last = save.last || {}, d = last.k === 'deep' && num(last.n) ? min(num(last.n), best) : best; if (!d) return ''; const x = next({ depth: d, seed: 1, lands: 2, gifts: [] }, { best, before: best, lamps: lampsOf(save), wants: wants(save, R), save }).find(x => x.go); return x ? x.go : ''; }
const verdict = (d, before) => !before && d < 3 ? 'Your first time down' : d > before ? 'Your deepest yet' : d === before ? 'As deep as you’ve ever been' : `Your deepest is ${before}`;
const many = (n, one, lots = one + 's') => `${n} ${n === 1 ? one : lots}`;
// Everything the last page says, as plain text; game.js draws it.
function end(run, o) { const t = tally({ ...run, tally: run.tally && { ...run.tally } }), g = beaten(run); return { depth: run.depth, verdict: o.verdict || verdict(run.depth, num(o.before)), record: o.record ?? run.depth > num(o.before), part: !!t.part && o.foes == null, foes: num(o.foes ?? t.foes), guardians: g, lamps: t.lamps, buttons: o.buttons ?? t.buttons, finds: t.finds, best: t.best, carried: (run.gifts || []).filter(root.Deep.gift).length, gifts: [...new Set((run.gifts || []).filter(root.Deep.gift))], next: next(run, o).slice(0, 2) }; }
root.Between = { wants, lampsOf, aim, guardian, beaten, tally, carried, took, lit, road, roadHtml, next, verdict, many, end, low };
if (typeof module !== 'undefined') module.exports = root.Between;
})(typeof window === 'undefined' ? globalThis : window);
