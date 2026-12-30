// Prizes: what a finished run pays, and the words on the map that promise it before Play. No drawing, sound or storage. Loads after coach.js and before game.js.
// "arrive" and "settle" are the real payout: results() in game.js calls them. "promise" plays the same two on a copy of the save with a made-up finished run, so the map can't promise anything else.
// Tests: node --test test/prize.test.js, and test/prize.js <folder> <width> <height> on the page.
(function (root) {
const R = root.Rules || require('./core.js'), Ranks = root.Ranks || require('./ranks.js'), Gear = root.Gear || require('./gear.js'), Encores = root.Encores || require('./encores.js'), Climb = root.Climb || require('./climb.js'), Thirds = root.Thirds || require('./thirds.js'), Builders = root.Builders || require('./builders.js'), Coach = root.Coach || (require('./coach.js'), root.Coach);
const FIRST = 5, num = n => n.toLocaleString('en-GB');   // amber, once, for the first win of a special battle. The harder and third ones pay Encores.PRIZE

// ---------- what the save holds ----------
const paid = (save, i) => (save.medal || {})[i] || 0, top = (save, i) => Math.max((save.score || {})[i] || 0, (save.dared || {})[i] || 0), medals = (save, i) => Math.max(paid(save, i), R.medal(i, top(save, i)));
const stars = (save, i) => Math.min(Ranks.most, +(save.hero || {})[i] || 0), which = s => s === Thirds.ID ? s : s === 2, book = two => two === Thirds.ID ? 'third' : two ? 'encore' : 'special', beaten = (save, i, two) => (save[book(two)] || {})[i];   // "two" is true for the harder battle and Thirds.ID for the third

// ---------- the payout ----------
// Who or what joins after this run. "meet" hands it over. Returns the one kept back for the next run, if any.
function arrive(save, g, meet) {
  const win = g.over === 'won', i = g.stage; let behind = null;
  if (g.wave >= 3) { save.steps += win || g.endless && g.wave >= 10 ? 2 : 1; const u = R.UNLOCKS.find(u => u.at <= save.steps && !save.up[u.id]); if (u && !save.hints.late && Coach.slow(save) && win && (i === 1 && !save.up.marl || i === 9 && !save.up.glimmer)) { save.hints.late = 1; behind = u.id; } else if (u) { delete save.hints.late; meet(u.id); } }
  if (win && i === 1 && !save.up.marl) meet('marl'); if (win && i === 9 && !save.up.glimmer) meet('glimmer'); return behind;
}
// Pays the run's own amber, then goals, medals and first wins, and keeps the wins that a tower's finish is read from. "fresh" lists what was paid once.
function settle(save, g) {
  const win = g.over === 'won', i = g.stage, two = which(g.special), plain = !g.special && !g.endless && !g.trial, firstWin = !!g.special && g.special !== Climb.ID && win && !beaten(save, i, two); save.amber += g.amber;
  if (win && g.lights === g.full && g.full > 1 && plain) save.lit = { ...save.lit, [i]: 1 }; if (win && g.heroic && !g.trial) save.hero = { ...save.hero, [i]: Math.max(stars(save, i), g.rank) };
  const fresh = g.trial ? [] : R.GOALS.filter(o => !save.done[o.id] && (!o.need || save.up[o.need]) && o.test(g)); for (const o of fresh) { save.done[o.id] = 1; save.amber += o.amber; }
  if (g.trial) { const had = paid(save, i); save.score = { ...save.score, [i]: Math.max(top(save, i), g.score) }; for (let k = had; k < medals(save, i); k++) { fresh.push({ tell: `${R.TRIAL.names[k]} medal on ${R.STAGES[i].name}`, amber: R.TRIAL.amber[k] }); save.amber += R.TRIAL.amber[k]; } save.medal = { ...save.medal, [i]: medals(save, i) }; }
  if (g.special && g.special !== Climb.ID && win) { save[book(two)] = { ...save[book(two)], [i]: Math.max(beaten(save, i, two) || 0, g.lights) }; if (firstWin) { const amber = two ? Encores.PRIZE : FIRST; fresh.push({ tell: `Won ${R.plan(g).name}`, amber }); save.amber += amber; } }
  return { fresh, firstWin, climb: g.special === Climb.ID && Climb.keep(save, g) };
}

// ---------- the promise ----------
// "c" is what is chosen on the map: { stage, trial, endless, special, rank, dares }.
const begun = (save, c) => R.start(c.stage, save.up, 1, c.trial || c.endless || c.special ? [] : c.dares || [], c.trial ? { trial: true } : c.special ? { special: c.special } : { endless: !!c.endless, heroic: c.endless ? 0 : c.rank || 0 });
// A finished run with nothing in it that can't be counted on: no stones, no tumbles, and no points, so only what the ending itself brings.
function ended(save, c, lights, wave) { const g = begun(save, c); for (const q of g.cells.flat()) if (q) q.mate = q.stone = null; g.wave = wave || R.lastWave(g); g.lights = lights || g.full; R.finish(g, c.endless ? 'lost' : 'won'); g.score = 0; return g; }
function pay(save, g) {
  const s = JSON.parse(JSON.stringify({ hints: {}, done: {}, up: {}, steps: 0, ...save, amber: 0 })), came = []; arrive(s, g, id => { s.up[id] = 1; came.push(id); }); const { fresh } = settle(s, g), grade = Builders.step(s, g.stage);
  return { amber: g.amber, once: s.amber - g.amber, came: came.map(id => R.MATES.some(m => m.key === id) ? 'mate' : 'power'), star: stars(s, g.stage) > stars(save, g.stage) ? g.rank : 0, finish: grade > Builders.step(save, g.stage) ? grade : 0, gear: Gear.owned(s).length - Gear.owned(save).length, opens: Ranks.cap(s) > Ranks.cap(save) ? Ranks.cap(s) : 0, fresh };
}
// low: a win with one lantern left. high: with all of them. "had" is amber this challenge pays once and has already paid; it is said when nothing new is left.
function promise(save, c) {
  if (c.endless) return null; const last = ended(save, c, 1), low = pay(save, last), high = pay(save, ended(save, c)), usual = ended(save, { stage: c.stage }, 1);
  const had = c.trial || c.special === Climb.ID ? 0 : R.GOALS.filter(o => (save.done || {})[o.id] && o.test(last) && !o.test(usual)).reduce((n, o) => n + o.amber, 0) + (c.special && beaten(save, c.stage, which(c.special)) ? which(c.special) ? Encores.PRIZE : FIRST : 0);
  return { ...low, high: high.amber, had, lit: { once: high.once - low.once, finish: high.finish > low.finish ? high.finish : 0 } };
}
// Endless has no win, so it promises the next wave that pays something once, or the next bonus wave when there is none left. "from" is where a waiting run stands.
function reach(save, c, from = 0) {
  const at = w => ({ wave: w, ...pay(save, ended(save, c, 1, w)) }), first = at(Math.max(1, from)).fresh.length;
  for (let w = from + 1; w < from + 25; w++) { const o = at(w); if (o.fresh.length > (from ? first : 0)) return o; } return { ...at((Math.floor(from / 10) + 1) * 10), none: true };
}

// ---------- the words ----------
const list = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, ROOM = 92, NTH = ['', 'a star', 'a second star', 'a third star', ...Ranks.STORMS.map((s, i) => `the ${Ranks.level(Ranks.HERO + i + 1)} mark`)];
const thing = p => [p.star && NTH[p.star], p.gear > 0 && 'new gear', p.finish && Builders.NAMES[p.finish], p.came.length > 1 && p.came.every(k => k === 'mate') ? 'two new mates' : list(p.came.map(k => `a new ${k}`))].filter(Boolean);
const wage = (p, high = p.amber) => p.amber || high ? `${p.amber === high ? p.amber : `${p.amber} to ${high}`} amber${p.once ? `, plus ${p.once} once` : ''}` : p.once ? `${p.once} amber once` : '', joined = (first, more) => list([first, ...more].filter(Boolean));
function words(save, c, from) {
  if (c.endless) { const p = reach(save, c, from); return `Reach wave ${p.wave} for ${joined(wage(p), thing(p))}.${p.none && !from ? ' Its one-off prizes are won.' : ''}`; }
  const p = promise(save, c);
  if (c.trial) {
    const i = c.stage, k = medals(save, i), owed = R.TRIAL.amber.slice(paid(save, i), k).reduce((a, b) => a + b, 0), more = thing(p).length ? ` and brings ${list(thing(p))}` : '';
    return `${k < 3 ? `${R.TRIAL.names[k]} is ${num(R.TRIAL.marks[i][k])}.` : 'You have the gold medal.'} ${owed ? `This run pays ${owed} amber you’re owed, and a` : k < 3 ? `It pays ${R.TRIAL.amber[k]} amber once, and a` : 'A'} win pays ${p.amber}${owed || k < 3 ? '' : ' amber'}${more}.`;
  }
  const gets = joined(wage(p, p.high), thing(p)); let say = gets ? `${c.special === Climb.ID ? Climb.PAYS : 'Win'} ${gets}.` : '';
  if (p.opens) say += ` It opens ranks ${p.opens - 1} and ${p.opens}.`; if (c.rank && !p.star) say += ` You already have its ${c.rank > Ranks.HERO ? 'mark' : 'star'}${Builders.step(save, c.stage) === 3 ? ` and ${Builders.NAMES[3]}` : ''}.`; else if (p.had && !p.once && !thing(p).length) say += gets ? ` You’ve already had its extra ${p.had} amber.` : `You’ve already had its ${p.had} amber, and it pays no more.`;
  const lit = list([p.lit.finish && Builders.NAMES[p.lit.finish], p.lit.once && `${p.lit.once} more amber once`].filter(Boolean)), more = lit && ` Every lantern lit gives ${lit}.`; return (say + (!c.special && (say + more).length <= ROOM ? more : '')).trim();
}
root.Prize = { FIRST, arrive, settle, promise, reach, words, pay, begun, top, paid, medals, stars, beaten };
if (typeof module !== 'undefined') module.exports = root.Prize;
})(globalThis);
