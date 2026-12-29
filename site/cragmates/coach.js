// Help that waits for the right moment: trying each new mate, and rules that make most sense when they are about to matter. No drawing here.
// The save remembers it in "hints": try4 is 1 once Toll has been offered and 2 once it has been placed.
(function (root) {
const R = root.Rules, cells = g => g.cells.flat().filter(Boolean), mates = g => cells(g).filter(q => q.mate), at = (g, c, r) => (g.cells[r] || [])[c];
// "say" is shown while the ledge glows. "sees" is the event that shows the mate at work, and "then" says what just happened.
const TRY = {
  4: { say: 'Try Toll! It rings critters back down, so put it where they climb past.', sees: 'ring', then: 'Toll knocks everything nearby back down. That gives Tuff and Pebble more time.' },
  5: { say: 'Try Cinder! It burns critters close by and keeps the mates around it from freezing.', sees: 'burn', then: 'Cinder only burns what comes close, so keep it near a busy column.' },
  6: { say: 'Try Twine! It pulls critters into its own column. Put it under Tuff.', sees: 'pull', then: 'Twine pulled one into its own column. Now Tuff’s boulders can hit it.' },
  7: { say: 'Try Thrum! It drums to make the mates around it faster, so put it in the middle of them.', sees: 'thrum', then: 'Every mate and stone inside Thrum’s ring is acting faster.' },
  8: { say: 'Try Lob! It boots critters off the wall, so put it beside a busy column.', sees: 'kick', then: 'Lob boots one at a time. In a crowd, it can knock others down too.' },
  9: { say: 'Try Marl! Its rocks roll along the ledge and drop down the first gap.', sees: 'roll', then: 'Marl’s rock hits everything on its row, then falls down the gap.' },
  10: { say: 'Try Glimmer! It lights up the toughest critter, and everything hurts that one more.', sees: 'beam', then: 'That critter is lit. It takes more damage from everyone until the light fades.' } };
// Someone whose save started empty has "ease" in it, and meets the extras a few at a time. Older saves don't, so nothing they had goes away.
// "may" opens something after that many towers won, or three fights for each, so losing never shuts it for good. "held" keeps a line back until its fight. Those in TAUGHT wait only for people who played the lesson.
// There are two paces. "ease" is 1 in saves that started before version 55, and 2 in those that start now, which meet things further apart: PACE[2] is theirs.
const wins = save => Object.values(save.best || {}).filter(n => n === 10).length, fights = save => save.runs - (save.gift ? 1 : 0), slow = save => save.ease === 2;
const PACE = { 1: { open: { carve: 1, crown: 2, special: 2, endless: 3, teams: 3, more: 4 }, from: { drive: 2, low: 4, thin: 4, chain: 4, dodge: 4 }, taught: { tumble: 4, stone2: 4, cs: 99, cn: 99 } },   // "from" and "taught" give the first fight each may be said in. The lesson has already shown Nibs and Skitters, and the Book still explains them
  2: { open: { carve: 2, crown: 3, special: 3, endless: 4, teams: 5, more: 5, robes: 2, ranks: 2, loom: 5 }, from: { drive: 3, early: 4, chain: 5, dodge: 5, low: 6, thin: 6, cx: 99, dangle: 99 }, taught: { stone2: 4, tumble: 99, slam: 99, cs: 99, cn: 99 } } };
const pace = save => PACE[slow(save) ? 2 : 1];
const may = (save, id) => { const n = pace(save).open[id]; return !save.ease || n === undefined || wins(save) >= n || fights(save) > n * 3; }, held = (save, id) => !!save.ease && fights(save) < (pace(save).from[id] || save.gift && pace(save).taught[id] || 0);
// Lines that can wait: at the newer pace, each is left for later unless nothing has been said for GAP seconds.
const GAP = 15, CALM = new Set(['carve', 'early', 'crown', 'chain', 'low', 'thin', 'stone2', 'caught', 'crash', 'tired', 'fallen']), crowds = (save, id, since) => slow(save) && CALM.has(id) && since < GAP;
// In a newcomer's first fights, lines that teach something keep at least SPACE seconds of quiet between them, the most useful first. Anything about this very moment (a glowing mate, a Goldbug, a boss, a light nearly lost, a tap that did nothing) is said at once.
const SPACE = 10, ORDER = ['red', 'tap', 'pack', 'quake', 'c', 'pair'], early = save => slow(save) && fights(save) < 4, place = id => ORDER.findIndex(o => o === id || o === 'quake' && /^quake/.test(id) || o === 'c' && /^c[a-z]$/.test(id));   // bosses have capital letters
const waits = (save, id) => early(save) && !!id && place(id) >= 0, resting = (save, quiet) => early(save) && quiet < SPACE;
// Which waiting line to say now, or -1. "ids" are the lines in the order they came, and "quiet" is the seconds since anything was said.
function next(save, ids, quiet) { const now = ids.findIndex(id => !waits(save, id)); if (now >= 0 || !ids.length) return now; return resting(save, quiet) ? -1 : ids.reduce((b, id, i) => place(id) < place(ids[b]) ? i : b, 0); }
const SECS = 16;   // how long the offer stays up
let rich = 0, told = -99;   // how long far more coins than anything costs have lain unspent, and when a line last said what to buy
let now = null, wait = 0, due = [], rest = 0, second = false;   // someone still waiting gets a turn from wave 5, once the first newcomer is placed

// How good a ledge is for a newcomer, from what already stands around it. Bigger is better.
function worth(g, k, q) {
  const all = mates(g), heat = c => g.critters.filter(o => !o.fall && Math.abs(o.x - c) < .6).length, around = all.filter(o => Math.abs(o.c - q.c) < 2 && Math.abs(o.r - q.r) < 2).reduce((n, o) => n + (k !== 7 || R.MATES[o.mate.kind].fights ? 1 : .3), 0), tuff = c => all.some(o => o.mate.kind === 0 && o.c === c && o.r > q.r), near = Math.max(heat(q.c - 1), heat(q.c + 1));
  let v = -Math.abs(q.r - 2) - Math.abs(q.c - 2) * .3 - (q.stone ? .5 : 0);   // the middle, a little below half way, where most things pass
  if (k === 4) v += heat(q.c) + near * .5; if (k === 5) v += heat(q.c) + near * .5 + around * .6; if (k === 6) v += tuff(q.c) ? 6 : 0; if (k === 7) v += around * 3; if (k === 8) v += near + heat(q.c) * .5; if (k === 10) v += q.r === 3 ? 2 : 0;
  if (k === 9) for (const d of [-1, 1]) for (let c = q.c + d, n = 1; c >= 0 && c < R.COLS; c += d, n++) if (!at(g, c, q.r)) { v += 3 + n * .3; break; }
  return v;
}
const ledge = (g, k) => { const free = cells(g).filter(q => !q.mate).map(q => [worth(g, k, q), q]).sort((a, b) => b[0] - a[0])[0]; return free ? [free[1].c, free[1].r] : null; };

// Coins piling up: what to buy, which is whatever wears the mark from spare.js, and why it matters.
const PILE = 400, IDLE = 15, ahead = g => g.endless || /[BYZW]/.test(R.plan(g).waves.slice(g.wave).join('')) ? 'the boss' : 'the last waves';
function buy(g, o) { const name = R.MATES[o.kind].name, foe = ahead(g), what = `Coins to spare? ${o.fresh ? o.more ? 'Place another' : 'Place' : 'Upgrade'} ${name}, marked with an arrow.`; return `${what} ${o.fresh && o.kind === 3 ? `It earns more coins for ${foe}.` : `You need a strong team for ${foe}.`}`; }
const allowed = g => !g.lesson && !g.trial && !g.special && !g.over;
// Who gets a turn next: whoever has waited longest, and anyone already offered goes to the back. Cinder goes first where mates freeze.
function turn(g, H) { const left = g.team.filter(k => TRY[k] && R.has(g, k) && (H['try' + k] || 0) < 2), fresh = left.filter(k => !H['try' + k]); return R.STAGES[g.stage].wind && left.includes(5) ? 5 : fresh.length ? fresh[0] : left[0]; }
// Who to suggest leaving behind when a newcomer finds the team full: someone the player has already tried, if there is one. Never the first four.
const room = (team, H) => { const others = team.filter(k => k > 3); return others.length ? others.find(k => H['try' + k] === 2) || others[0] : team[3]; };
// Call when a run starts.
function begin(g, save) { due = []; wait = rest = rich = 0; told = -99; second = false; const k = allowed(g) && g.team ? turn(g, save.hints) : undefined; now = k === undefined ? null : { k, left: SECS, open: false, gift: !save.hints['try' + k], from: slow(save) && ['web', 'steam'].some(o => R.STAGES[g.stage][o] && !save.hints[o]) ? 3 : 1 }; }
// Call once a frame with the seconds passed. "quiet" means nothing else is being said. Returns something to say: { note, id, text } stops the game, { id, text } doesn't.
function tick(g, save, dt, quiet) {
  if (!allowed(g) || g.hold) return null;
  const line = due.findIndex(o => g.time >= o.at); if (line >= 0) return due.splice(line, 1)[0];
  if (now && now.open) { now.left -= dt; if (g.show && !g.show.left || now.left <= 0 || g.critters.some(k => k.boss && !k.fall)) now = null; else if (!now.cell || (at(g, ...now.cell) || {}).mate) { now.cell = ledge(g, now.k); if (!now.cell) now = null; } return null; }
  if (second && !now && g.wave > 4) { second = false; const k = g.team ? turn(g, save.hints) : undefined; if (k !== undefined && !save.hints['try' + k]) now = { k, left: SECS, open: false, gift: true, from: 1 }; }
  rest -= dt; const climbing = g.critters.filter(k => !k.fall && !k.rush), H = save.hints, boss = climbing.some(k => k.boss);
  if (!H.drive && !held(save, 'drive') && rest <= 0 && R.canDrive(g) && climbing.length > 3 && !boss) return { note: true, id: 'drive', text: `It’s getting busy! Tap Fast Beat, below ${R.POWERS.find(p => p.id === g.bring).name}, and every mate and stone speeds up for a few seconds. It costs coins, and more each time.` };
  const spend = root.Spare && !root.Spare.quiet && root.Spare.marks[0]; rich = g.coins < PILE + (spend ? spend.cost : 0) ? 0 : rich + dt;
  if (!quiet) { wait = 1.5; return null; } if ((wait -= dt) > 0) return null;
  if (now && g.wave > now.from && !boss && !(g.show && !g.show.left)) { now.cell = ledge(g, now.k); if (now.cell) { now.open = true; H['try' + now.k] = Math.max(1, H['try' + now.k] || 0); if (now.gift) g.coins += R.MATES[now.k].cost; return { open: true, k: now.k, gift: now.gift ? R.MATES[now.k].cost : 0 }; } }
  if (!H.slam && !held(save, 'slam') && g.wave > 0 && climbing.length) { const q = mates(g).find(q => q.mate.level === 1 && !q.stone && q.r > 0 && climbing.filter(k => Math.hypot(k.x - q.c, k.y - q.r - .3) < R.SLAM).length > 2), name = q && R.MATES[q.mate.kind].name; if (q && save.gift) return { id: 'slam', text: `${name} is surrounded! Turn it to stone to slam them, and the rest have to climb round it.` }; if (!save.gift && (q && g.wave > 1 || g.wave > 3)) return { note: true, id: 'slam', text: `${q ? `${name} is surrounded! Tap it` : 'Tap a mate'} and turn it to stone. It slams every critter near it, the rest have to climb round it, and you can build on top.` }; }
  if (spend && g.wave > 4 && rich > IDLE && told < 0 && !boss && (H.buy || 0) < 2) { told = g.time; return { twice: 'buy', text: buy(g, spend) }; }
  if (!H.carve && may(save, 'carve') && g.time > told + 40 && g.wave > 4 && g.coins > 150 && cells(g).some(q => q.stone && q.stone.level < 3)) return { id: 'carve', text: 'Spare coins? Tap a stone to carve it stronger.' };
  if (!H.early && save.runs > 2 && !held(save, 'early') && g.wave > 1 && R.canSend(g) && !climbing.length && g.gap > 1.5) return { id: 'early', text: 'All clear? Tap Send next wave to bring it early for extra coins.' };
  return null;
}
// Call for every game event. Returns a line to say the first time a newcomer does its job.
function see(e, save) {
  if (e.t === 'place' || e.t === 'upgrade' || e.t === 'carve') rich = 0;   // somebody who is spending needs no telling
  if (e.t === 'place' && TRY[e.kind] && (save.hints['try' + e.kind] || 0) < 2) { save.hints['try' + e.kind] = 2; if (now && now.k === e.kind) { now = null; second = true; } }
  const k = Object.keys(TRY).find(k => TRY[k].sees === e.t); return k && save.hints['try' + k] === 2 && !save.hints['did' + k] ? { id: 'did' + k, text: TRY[k].then } : null;
}
// The card and ledge to point at, for the page to draw.
const sayOf = (g, k) => k === 5 && g && !R.STAGES[g.stage].wind ? 'Try Cinder! It burns critters close by.' : TRY[k].say;   // warmth only matters where gusts freeze mates
const tip = (pick, g) => now && now.open ? { text: pick === now.k ? 'Tap the glowing ledge, or any other.' : sayOf(g, now.k), card: pick === now.k ? undefined : now.k, cell: pick === now.k ? now.cell : null } : null;
const later = (at, o) => { due.push({ at, ...o }); };
// Call when a note closes, so that the next one doesn't follow straight on.
const breathe = () => { rest = 10; };
// After a loss: the one thing most likely to help next time, chosen from what the player owns and can afford. A mate that suits the critters that got through and wasn't used comes first, then a workshop upgrade. "last" is the advice given before, so that ignored advice changes.
const FOR = { boss: ['boulder', 'quake', 'mason'], air: ['paws', 'quake', 'purse'], open: ['purse', 'boulder', 'friends'], rest: ['boulder', 'paws', 'stone', 'purse'] };
function advise(g, save, last, asked) {   // "asked": a newcomer is already asking for a place, so don't suggest another mate
  if (g.over !== 'lost' || g.lesson || g.trial || g.endless || g.special || !g.leaks.length) return null;
  const n = {}; for (const l of g.leaks) n[l.type] = (n[l.type] || 0) + 1; const boss = g.leaks.filter(l => !l.small).map(l => l.type).find(t => R.CRITTERS[t].boss), worst = boss || Object.keys(n).sort((a, b) => n[b] - n[a])[0], open = g.leaks.filter(l => l.open).length * 2 >= g.leaks.length;
  const used = new Set([...cells(g).flatMap(q => [q.mate && q.mate.kind, q.stone && q.stone.look]), ...Object.keys(g.tally.placed || {}).map(Number)]), owned = k => !R.MATES[k].key || !!save.up[R.MATES[k].key], likes = [...((R.BADGES[worst] || {}).best || []), ...(boss ? [10] : [])], out = [];
  const k = likes.find(k => owned(k) && !used.has(k)); if (k !== undefined && !asked) out.push({ kind: 'mate', id: k, name: (save.team || []).includes(k) || !R.MATES[k].key ? `Try ${R.MATES[k].name} next time` : `Bring ${R.MATES[k].name} next time`, tell: R.MATES[k].tell });
  const cost = u => u.cost[save.up[u.id] || 0], no = { boulder: !used.has(0) || worst === 'm', paws: !used.has(2) || 'ho'.includes(worst), roots: !used.has(3), mason: !g.tally.chosen, stone: !g.tally.stones, drum: !g.tally.drives }, fits = u => u && cost(u) <= save.amber && !no[u.id] && !(g.dares || []).includes('bare');
  const u = FOR[boss ? 'boss' : worst === 'm' ? 'air' : open ? 'open' : 'rest'].map(id => R.SHOP.find(u => u.id === id)).find(fits) || R.SHOP.filter(u => u.id !== 'keeper' && fits(u)).sort((a, b) => cost(a) - cost(b))[0]; if (u) out.push({ kind: 'shop', id: u.id, name: `Get ${u.name} for ${cost(u)} amber`, tell: u.tell });
  return out.find(o => o.id !== last) || out[0] || null;
}
root.Coach = { waits, resting, next, SPACE, may, held, slow, crowds, PACE, wins, fights, advise, room, breathe, TRY, SECS, begin, tick, see, tip, later, ledge, worth };
if (typeof module !== 'undefined') module.exports = root.Coach;
})(globalThis);
