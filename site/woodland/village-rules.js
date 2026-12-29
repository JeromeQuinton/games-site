// Village rules. No drawing and no storage. Works on the shared save; its own things live in save.village.
(function (root) {
const D = root.VillageData;
const by = (list, id) => list.find(x => x.id === id);
function own(save) {
  const v = save.village || (save.village = {});
  for (const [k, d] of Object.entries({ beds: [], bag: {}, fish: {}, dishes: {}, errands: {}, met: {}, traded: {}, together: {}, look: {}, upgrades: {}, shown: null, back: 0, follower: '', caravan: null }))
    if (v[k] === undefined) v[k] = d;
  if (!v.cast) v.cast = { at: save.outings || 0, used: 0 };
  return v;
}
// Progress is counted from finished quests, so the names of the quests do not matter here.
function progress(save, quests) {
  const main = quests.filter(q => !q.optional), done = q => !!(save.flags || {})['quest-' + q.id];
  const n = quests.filter(done).length; let ch = 0;
  for (let c = 1; c <= 4; c++) { const qs = main.filter(q => q.chapter === c); if (qs.length && qs.every(done)) ch = c; else break; }
  return { n, ch };
}
const wetFish = v => Object.keys(v.fish).length;
function met(save, p, when) {
  const v = own(save);
  return Object.entries(when).every(([k, x]) => ({
    n: () => p.n >= x, ch: () => p.ch >= x, trophy: () => (save.trophies || []).includes(x), fish: () => !!v.fish[x], memories: () => (save.memories || []).length >= x,
    dishes: () => Object.keys(v.dishes).length >= x, errands: () => Object.keys(v.errands).length >= x, hero: () => (save.heroes || []).includes(x), met: () => Object.keys(v.met).length >= x })[k]());
}
// 'plot' = overgrown, 'ruined' = there but cold, 'active', 'personal' = improved by the player.
function lot(save, p, id) {
  const v = own(save), h = save.heroes || [], pr = save.projects || [], fl = save.flags || {};
  const up = u => v.upgrades[u];
  if (id === 'inn') return p.n < 1 ? 'ruined' : v.look.paint || up('big-basket') ? 'personal' : 'active';
  if (id === 'board') return 'active';
  if (id === 'forge') return !forgeLit(save) ? 'ruined' : h.includes('brass') ? 'personal' : 'active';
  if (id === 'garden') return !h.includes('moss') ? 'plot' : up('big-can') ? 'personal' : 'active';
  if (id === 'pool') return p.n < 2 ? 'plot' : up('good-rod') ? 'personal' : 'active';
  if (id === 'mill') return pr.includes('bathhouse') || pr.includes('rescue-school') ? 'active' : 'plot';
  if (id === 'sanctuary') return p.ch >= 1 || pr.includes('sanctuary') ? Object.keys(v.met).length >= 3 ? 'personal' : 'active' : 'plot';
  if (id === 'archive') return pr.includes('bell-archive') || h.includes('nim') ? 'active' : 'plot';
  if (id === 'kiln') return pr.includes('kiln-hall') || p.ch >= 3 ? 'active' : 'plot';
  if (id === 'market') return pr.includes('ferry-market') || p.ch >= 2 ? 'active' : 'plot';
  return 'plot';
}
// The last warm spark goes to the owl or the forge. The other one follows after the next outing.
const sparkDone = (save, who) => { const w = (save.flags || {}).warm, v = own(save); if (!w) return false; if (v.warmAt === undefined) v.warmAt = save.outings || 0; return w === who || (save.outings || 0) > v.warmAt; };
const forgeLit = save => sparkDone(save, 'forge') || (save.heroes || []).includes('brass');
const owlHome = save => sparkDone(save, 'owl');
const open = (save, p, id) => !['plot', 'ruined'].includes(lot(save, p, id));
const millKind = save => (save.projects || []).includes('rescue-school') ? 'school' : 'bathhouse';
// The Hearthstone counts first times only.
function warmth(save, p) {
  const v = own(save), size = o => Object.keys(o).length;
  const count = p.n + (save.memories || []).length + (save.projects || []).length + (save.trophies || []).length + size(v.dishes) + wetFish(v) + size(v.errands) + size(v.met) + D.UPGRADES.filter(u => v.upgrades[u.id]).length + legends(save, p).filter(l => l.done).length;
  const next = D.WARMTH.find(w => w.at > count), prev = D.WARMTH.filter(w => w.at <= count);
  return { count, next, reached: prev, from: prev.length ? prev[prev.length - 1].at : 0 };
}
const has = (save, p, id) => warmth(save, p).reached.some(w => w.id === id);

// ---- garden
const beds = (save, p) => 1 + ((save.flags || {}).pouch === 'garden' ? 1 : 0) + (has(save, p, 'bed2') ? 1 : 0) + (has(save, p, 'bed3') ? 1 : 0) + (own(save).upgrades.greenhouse ? 1 : 0);
const seeds = (save, p) => D.SEEDS.filter(s => (save.seeds || {})[s.id] || met(save, p, s.n !== undefined ? { n: s.n } : { ch: s.ch })).map(s => s.id);
const ripe = (save, i) => { const b = own(save).beds[i]; return !!b && (save.outings || 0) > b.at; };
function sow(save, p, i, seed) { const v = own(save); if (i >= beds(save, p) || v.beds[i] || !seeds(save, p).includes(seed)) return false; v.beds[i] = { seed, at: save.outings || 0 }; return true; }
function add(save, bag) { const b = own(save).bag; for (const k in bag) b[k] = (b[k] || 0) + bag[k]; }
const holds = (save, need) => Object.entries(need).every(([k, n]) => (own(save).bag[k] || 0) >= n);
function take(save, need) { if (!holds(save, need)) return false; const b = own(save).bag; for (const k in need) if (!(b[k] -= need[k])) delete b[k]; return true; }
function pick(save, i) { if (!ripe(save, i)) return null; const v = own(save), seed = v.beds[i].seed, d = by(D.SEEDS, seed) || {}, as = d.as || seed, n = 2 + (d.more || 0) + (v.upgrades['big-can'] ? 1 : 0); v.beds[i] = null; add(save, { [as]: n }); return { seed: as, n }; }

// ---- pool: three spots, each with rings that say what is under them. The order is fixed by outing and cast, never by luck in the moment.
const castsAll = (save, p) => 2 + (has(save, p, 'cast') ? 1 : 0) + (own(save).upgrades['good-rod'] ? 2 : 0);
function casts(save, p) { const c = own(save).cast; if (c.at !== (save.outings || 0)) { c.at = save.outings || 0; c.used = 0; } return Math.max(0, castsAll(save, p) - c.used); }
function spots(save, p) {
  const c = own(save).cast, k = c.at * 3 + c.used, sets = [['minnow', 'trout', 'minnow'], ['trout', 'boot', 'minnow'], ['minnow', 'trout', p.ch >= 1 ? 'eel' : 'minnow'], ['trout', 'minnow', p.ch >= 1 ? 'eel' : 'boot']];
  const s = sets[k % sets.length], r = k % 3; return [s[r], s[(r + 1) % 3], s[(r + 2) % 3]];
}
function cast(save, p, spot, good) {
  if (casts(save, p) < 1) return null;
  const id = spots(save, p)[spot], v = own(save); v.cast.used++;
  if (!good) return { id: null };
  const first = !v.fish[id]; v.fish[id] = (v.fish[id] || 0) + 1; return { id, first };
}
const keep = (save, id) => id !== 'boot' && add(save, { [id]: own(save).upgrades.jetty ? 2 : 1 });
// Letting one go makes the next cast free. Two casts for one fish.
const letGo = save => { const c = own(save).cast; if (c.freed === c.at) return false; c.freed = c.at; c.used = Math.max(0, c.used - 1); return true; };

// ---- kitchen
const dishFor = (a, b) => { const k = [a, b].sort().join(); return D.DISHES.find(d => d.of.slice().sort().join() === k) || null; };
// A pair that made brown stew is remembered, so nothing is wasted on it twice.
const flopped = (save, a, b) => !!(own(save).flops || {})[pairKey(a, b)];
function cook(save, a, b) {
  const need = a === b ? { [a]: 2 } : { [a]: 1, [b]: 1 }; if (flopped(save, a, b) || !take(save, need)) return null;
  const dish = dishFor(a, b), v = own(save); if (!dish) { (v.flops = v.flops || {})[pairKey(a, b)] = true; return { dish: null }; }
  const first = !v.dishes[dish.id]; v.dishes[dish.id] = (v.dishes[dish.id] || 0) + 1;
  const meal = (save.heroes || []).includes(dish.fav), k = v.upgrades['long-table'] ? 1.25 : 1; save.meal = { dish: dish.id, hero: dish.fav, boost: Object.fromEntries(Object.entries(dish.boost).map(([s, n]) => [s, +(n * k).toFixed(3)])) };
  return { dish, first, meal, full: first && D.DISHES.every(d => v.dishes[d.id]) ? turnedUp(save, 'supper-table', .4) : '' };
}
// ---- notice board jobs, three pinned up at a time
const jobs = (save, p) => D.ERRANDS.filter(e => !own(save).errands[e.id] && (!e.at || open(save, p, e.at)) && met(save, p, e.ch !== undefined ? { ch: e.ch } : { n: e.n })).slice(0, 3);
const jobReady = (save, e) => e.dish ? !!own(save).dishes[e.dish] : holds(save, e.need);
function finishJob(save, e) { const v = own(save); if (v.errands[e.id] || !jobReady(save, e) || e.need && !take(save, e.need)) return false; v.errands[e.id] = true; return true; }

// ---- creatures and legends
const creatures = (save, p) => D.CREATURES.map(c => ({ ...c, seen: met(save, p, c.when), home: !!own(save).met[c.id] }));
function welcome(save, p, id) { const c = by(creatures(save, p), id); if (!c || !c.seen || c.home || !take(save, c.need)) return false; own(save).met[id] = true; return true; }
// Where a missing piece of a torn page is to be found.
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six'], seek = when => { const [k, x] = Object.entries(when)[0]; return { n: 'go on ' + (COUNT[x] || x) + (x === 1 ? ' outing' : ' outings'), ch: 'finish chapter ' + (COUNT[x] || x), trophy: 'help the stag at Nettlecombe', fish: 'fish in the mill pool', memories: 'learn ' + (COUNT[x] || x) + ' duo moves', dishes: 'cook ' + (COUNT[x] || x) + ' different dishes', errands: 'do ' + (COUNT[x] || x) + ' jobs from the notice board', hero: 'look around the Ferry Queue', met: 'bring ' + (COUNT[x] || x) + ' creatures to the sanctuary' }[k]; };
const legends = (save, p) => D.LEGENDS.map(l => { const bits = l.bits.map(([name, when]) => ({ name, got: met(save, p, when), seek: seek(when) })); return { ...l, bits, done: bits.every(b => b.got) }; });

// ---- market
function trade(save, id) { const t = by(D.TRADES, id), v = own(save); if (!t || t.get.seed && v.traded[id] || !take(save, t.give)) return false; v.traded[id] = (v.traded[id] || 0) + 1; if (t.get.bag) add(save, t.get.bag); if (t.get.seed) (save.seeds || (save.seeds = {}))[t.get.seed] = true; return true; }
function sendCaravan(save, route, item) { const v = own(save); if (v.caravan || !take(save, { [item]: 1 })) return false; v.caravan = { route, at: save.outings || 0 }; return true; }
const caravanBack = save => { const c = own(save).caravan; return !!c && (save.outings || 0) > c.at; };
function unload(save, i) { if (!caravanBack(save)) return null; const v = own(save), o = by(D.ROUTES, v.caravan.route).options[i]; add(save, v.upgrades.crates ? Object.fromEntries(Object.entries(o.bag).map(([k, n]) => [k, n + 1])) : o.bag); v.caravan = null; return o; }

// ---- making buildings better, and what stands on the green
const steps = (save, at) => D.UPGRADES.filter(u => u.at === at && own(save).upgrades[u.id]).length;
// What is offered at a building now: everything done, and the next step only.
// Somebody with nothing left to learn is not sold a lamp for learning faster.
const offered = (save, at) => { const done = own(save).upgrades, idle = u => u.id === 'reading-lamp' && !done[u.id] && !!root.Loot && (save.level || 1) >= root.Loot.MAX; return D.UPGRADES.filter(u => u.at === at).sort((a, b) => a.step - b.step).filter((u, i, all) => !idle(u) && (done[u.id] || i === 0 || done[all[i - 1].id] || idle(all[i - 1]))); };
const worded = (save, x) => typeof x === 'string' ? x : x[millKind(save)];
function build(save, id) { const u = by(D.UPGRADES, id), v = own(save); if (!u || v.upgrades[id] || !offered(save, u.at).includes(u) || (u.need && !take(save, u.need))) return false; v.upgrades[id] = true; if (id === 'second-stall' && root.Loot && root.Loot.moreStock) root.Loot.moreStock(save); return true; }
// Handed back: the things that went into it come home too. The last step goes first.
const canUndo = (save, u) => !D.UPGRADES.some(x => x.at === u.at && x.step > u.step && own(save).upgrades[x.id]);
function unbuild(save, id) { const u = by(D.UPGRADES, id), v = own(save); if (!u || !v.upgrades[id] || !canUndo(save, u)) return false; delete v.upgrades[id]; if (u.need) add(save, u.need); return true; }
const forgePrice = (save, n) => { const u = own(save).upgrades; return Math.max(1, Math.round(n * (u.anvil && own(save).struck !== (save.outings || 0) ? .5 : u.bellows ? 5 / 6 : 1))); };
const count = { errands: save => Object.keys(own(save).errands).length, dishes: save => Object.keys(own(save).dishes).length, met: save => Object.keys(own(save).met).length, deep: save => { const b = (save.best || {}).deep; return +(typeof b === 'number' ? b : b && (b.depth || b.n)) || 0; }, wanted: save => Object.values(save.wanted || {}).filter(n => n > 0).length, road: save => root.Road && root.Road.met ? root.Road.met(save).length : 0, newYear: save => own(save).newYear ? 1 : 0 };
// New Year's Eve from five in the evening, and all of New Year's Day, by the phone's own clock. It is only ever asked, never written down, so a wrong clock changes nothing but the view.
const newYear = (d = new Date()) => d.getMonth() === 11 && d.getDate() === 31 && d.getHours() >= 17 ? 'eve' : d.getMonth() === 0 && d.getDate() === 1 ? 'day' : '';
// The first firework leaves a spark in a jar. It goes straight on to the green if there is room, and is marked as told, so no homecoming stops to announce it.
const turnedUp = (save, id, x) => { const v = own(save); if (v.shown && v.shown.orns && !v.shown.orns.includes(id)) v.shown.orns.push(id); const full = standing(save).map(o => o.id), at = D.GREEN.filter(g => !full.includes(g.id)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; return at && stand(save, at.id, id) ? at.id : 'kept'; };
function spark(save) { const v = own(save); if (v.newYear) return ''; v.newYear = true; return turnedUp(save, 'spark-jar', .62); }
// The cookbook: every meal, how often it has been cooked, and whether anything in it can't have turned up yet. Counts were always kept, so an old save has its book already.
const turned = (save, p, k) => { const v = own(save), g = D.SEEDS.find(x => x.id === k); return !!(v.bag[k] > 0 || (D.FISH[k] ? v.fish[k] : g ? p.n >= (g.n || 0) && p.ch >= (g.ch || 0) : true)); };
const cookbook = (save, p) => { const v = own(save); return D.DISHES.map(d => ({ dish: d, n: v.dishes[d.id] || 0, met: (save.heroes || []).includes(d.fav), best: !!D.COOKBOOK[d.id].best, hint: D.COOKBOOK[d.id].hint, later: d.of.some(k => !turned(save, p, k)) })); };
// What whoever loves it says: their favourite gets a second line, every other time.
const relish = (save, d) => D.COOKBOOK[d.id].best && (own(save).dishes[d.id] || 0) % 2 === 0 ? D.COOKBOOK[d.id].best : d.say;
// Every ornament with where it stands with the player: mine, or how far along. Ones that need the Wanted board wait until there is one with enough faces on it.
function ornaments(save) {
  const v = own(save), faces = root.Content && root.Content.wanted, many = faces ? Object.keys(faces).length : 0;
  return D.ORNAMENTS.filter(o => !(o.by && o.by.wanted > many)).map(o => { if (!o.by) return { ...o, mine: !!v.look['own-' + o.id] }; const [k, need] = Object.entries(o.by)[0], have = Math.min(need, count[k](save)); return { ...o, have, need, mine: have >= need }; });
}
const green = save => { const v = own(save), g = v.green && typeof v.green === 'object' ? v.green : (v.green = {}); return g; };
// One of each. Standing it somewhere new moves it.
function stand(save, spot, id) { const g = green(save); if (!by(D.GREEN, spot)) return false; if (id && !ornaments(save).some(o => o.id === id && o.mine)) return false; for (const k in g) if (g[k] === id) delete g[k]; if (id) g[spot] = id; else delete g[spot]; return true; }
const standing = save => { const mine = ornaments(save).filter(o => o.mine).map(o => o.id), g = green(save); return D.GREEN.filter(s => mine.includes(g[s.id])).map(s => ({ ...s, is: g[s.id] })); };
const coat = (save, id) => D.COATS[((own(save).coats || {})[id] || 0) % D.COATS.length], recoat = (save, id) => { const v = own(save), c = v.coats || (v.coats = {}); c[id] = ((c[id] || 0) + 1) % D.COATS.length; return c[id]; };

// ---- forge: a worn piece you can afford to improve, the weakest first
function improvable(save) { const L = root.Loot; if (!L) return null; L.ready(save); return L.party(save).flatMap(hero => Object.values(L.worn(save, hero)).filter(Boolean).map(it => ({ hero, it, cost: forgePrice(save, L.upCost(it)) }))).filter(x => (x.it.up || 0) < 5).sort((x, y) => x.cost - y.cost)[0] || null; }
const better = save => { const L = root.Loot; return L && L.ready(save) && (save.bag.find(it => { const h = L.best(save, it).hero; return L.party(save).includes(h) && L.gain(save, h, it) > L.score(L.kit(save, h)) * .02; }) || null); };

// ---- camp. One fresh conversation each time you come home.
const pairKey = (a, b) => [a, b].sort().join('+');
function talks(save) { const v = own(save), h = save.heroes || []; return D.TALKS.filter(t => !(save.seen || {})[t.id] && t.pair.split('+').every(x => h.includes(x)) && (v.together[t.pair] || 0) >= t.need); }
const talkNow = save => own(save).talked === (save.outings || 0) ? null : talks(save)[0] || null;
// Two who have more to say to each other, once they have been out together a little more.
const quiet = save => { const v = own(save), h = save.heroes || [], t = D.TALKS.filter(t => !(save.seen || {})[t.id] && t.pair.split('+').every(x => h.includes(x)) && (v.together[t.pair] || 0) < t.need).sort((a, b) => (a.need - (v.together[a.pair] || 0)) - (b.need - (v.together[b.pair] || 0)))[0]; return t ? t.pair.split('+') : null; };
const talked = save => { own(save).talked = save.outings || 0; };

// ---- coming home. Safe to call twice for the same outing.
function came(save, result) {
  const v = own(save), at = save.outings || 0;
  if (!result || !result.won || v.back >= at) return null;
  v.back = at;
  const party = (save.party && save.party.length ? save.party : save.heroes || []).slice(0, 3);
  for (let i = 0; i < party.length; i++) for (let j = i + 1; j < party.length; j++) { const k = pairKey(party[i], party[j]); v.together[k] = (v.together[k] || 0) + 1; }
  // Going again brings no basket and leaves supper warm, but an outing together is still an outing together.
  if (result.rehearsal) return null; save.meal = null;
  const wild = ['mushroom', 'honey', 'acorn'], n = 2 + (v.upgrades['big-basket'] ? 1 : 0), found = {};
  for (let i = 0; i < n; i++) { const k = wild[(at + i) % 3]; found[k] = (found[k] || 0) + 1; }
  if (v.upgrades['stepping-stones']) found.minnow = (found.minnow || 0) + 1;
  add(save, found); v.found = found; return found;
}
// What has changed since the player last looked at the village. Worked out from the save, so nothing is lost if the game closes.
const marks = save => D.MARKS.filter(m => (save.flags || {})[m.flag] === m.is);
// Who is at the door today: only when the outing is open, isn't begun or done, and hasn't been called about before.
const call = save => { const v = own(save), f = save.flags || {}, had = Array.isArray(v.called) ? v.called : []; return D.CALLS.find(c => { const q = (root.Content.quests || {})[c.quest]; return q && !had.includes(c.quest) && !f['quest-' + c.quest] && root.Content.has(f, q.needs) && !(save.quest && save.quest.id === c.quest) && !(save.halfway || {})[c.quest]; }) || null; };
const called = (save, id) => { const v = own(save); if (!Array.isArray(v.called)) v.called = []; if (!v.called.includes(id)) v.called.push(id); };
// Houses on the hill come from finished quests, and a lantern goes up for every three depths of the Deep Wood. There is always room for another.
// save.stays: a house that already stood when its story moved later. It is never taken away again.
const homes = save => D.HOMES.filter(x => (save.flags || {})['quest-' + x.after] || x.id === save.stays).map(x => x.unit === 'faceless' && save.flags['quest-hundred-year-table'] ? { ...x, unit: 'passenger' } : x);
const lanterns = save => Math.floor(((save.best || {}).deep || 0) / 3);
// The evening still to be held: the newest guardian. Anyone who calmed several before evenings existed gets one, not five.
function evening(save, p) { const v = own(save), due = D.CALMED.filter(c => calmed(save, p, c.id) && !(v.evenings || []).includes(c.id)); return due.length ? due[due.length - 1].id : ''; }
const held = (save, p) => { own(save).evenings = D.CALMED.filter(c => calmed(save, p, c.id)).map(c => c.id); };
// ---- dares. One small one is offered for a trip: somebody in the party's own, or one for anyone, and not one already done while others are left. It stays the same until the next outing.
const dareList = () => (root.Content.dares || []).filter(d => d && d.id && d.name && !(root.World && Array.isArray(root.World.DARES) && !root.World.DARES.includes(d.id)));
function dare(save, party) {
  const v = own(save), all = dareList(), fits = d => !d.hero || party.includes(d.hero), done = save.dares || {}, at = save.outings || 0; if (!all.length || !at) return null;
  const was = v.dare && v.dare.at === at && all.find(d => d.id === v.dare.id); if (was && fits(was)) return was;
  const can = all.filter(fits), fresh = can.filter(d => !done[d.id]), theirs = fresh.filter(d => d.hero), from = at % 3 && theirs.length ? theirs : fresh.length ? fresh : can; if (!from.length) return null;
  const d = from[(at * 7 + 3 + Math.floor(at / 3)) % from.length]; v.dare = { at, id: d.id }; return d;
}
// Written down as the party leaves. Turned off stays off until it is turned on again.
const takeDare = (save, party) => { const d = dare(save, party); save.dare = d && !own(save).noDare ? d.id : null; return save.dare; };

// ---- the festival. A game counts once it has a score: points for skittles and buns, and seconds for the cheese, where less is better.
const FAIR = ['skittles', 'buns', 'cheese'], fair = save => { const f = (save.best || {}).fair || {}; return Object.fromEntries(FAIR.map(k => [k, f[k] != null && isFinite(f[k]) ? k === 'cheese' ? Math.round(f[k] * 10) / 10 : Math.round(+f[k]) : null])); }, faired = save => Object.values(fair(save)).every(x => x != null);
// Ducklings brought home from the road live on the mill pool, up to twelve of them.
const POND = 12, ducks = (save, p) => open(save, p, 'pool') ? Math.max(0, Math.min(POND, Math.floor(+(save.best || {}).ducks) || 0)) : 0, knighted = save => (+(save.rival || {}).won || 0) >= D.KNIGHT.after;
// Guardians for the inn wall: every one calmed, with the best time from fighting it again, in seconds.
const guardians = (save, p) => [...new Set([...(save.trophies || []), ...D.CALMED.filter(c => calmed(save, p, c.id)).map(c => c.id)])].map(id => { const n = +(((save.best || {}).remember || {})[id]); return { id, best: n > 0 && isFinite(n) ? n : 0 }; });
const clock = n => { const s = Math.max(1, Math.round(n)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function snapshot(save, p) {
  const s = { lots: {}, warm: warmth(save, p).reached.map(w => w.id), trophies: (save.trophies || []).slice(), pages: [], heroes: (save.heroes || []).slice(), mems: (save.memories || []).slice(), chance: (save.flags || {}).warm || '', owl: owlHome(save), marks: marks(save).map(m => m.id), homes: homes(save).map(x => x.id), lanterns: lanterns(save), heirs: Object.keys((save.loot || {}).heirs || {}), ducks: ducks(save, p), knight: knighted(save), fair: faired(save), dares: Object.keys(save.dares || {}).filter(k => save.dares[k]), orns: ornaments(save).filter(o => o.by && o.mine).map(o => o.id), ch: p.ch };
  for (const l of D.LOTS) s.lots[l.id] = open(save, p, l.id) ? (l.id === 'mill' ? millKind(save) : 'open') : '';
  for (const l of legends(save, p)) l.bits.forEach((b, i) => b.got && s.pages.push(l.id + i));
  return s;
}
// The first two homecomings are kept short. Whatever is not useful yet waits, undrawn, and is told on the third, or the fourth.
const young = (save, n = 3) => (save.outings || 0) > 0 && save.outings < n && (save.heroes || []).length < 5;
// village.tabs: { at: the outing a tab last arrived on, got: tabs that have arrived, seen: tabs opened }. A game that was past the first homecomings before this existed is marked all, and keeps every tab for good.
function arrive(save, ready) {
  const v = own(save), n = save.outings || 0, few = young(save, 4); if (!v.tabs) { if (!n) return; v.tabs = few ? { at: n, got: [], seen: [] } : { all: true }; }
  const t = v.tabs; if (t.all || few || n <= t.at) return; const owed = n - Math.max(t.at, 3); t.at = n; for (const k in D.TABS) t.got.push(...D.TABS[k].filter(x => !t.got.includes(x) && (ready[k] || []).includes(x)).slice(0, owed));
}
const hasTab = (save, id) => { const t = own(save).tabs; return !t || !!t.all || t.got.includes(id) || !Object.values(D.TABS).flat().includes(id); };
const newTab = (save, id) => { const t = own(save).tabs; return !!t && !t.all && !t.seen.includes(id) && id in D.TAB_SAYS; };
// Opened: it has arrived, whichever way the player came. Gives the line to show, the first time only.
function openTab(save, id) { if (!newTab(save, id)) return ''; const t = own(save).tabs; t.seen.push(id); if (!t.got.includes(id)) t.got.push(id); return D.TAB_SAYS[id]; }
const WAITS = { homes: 3, marks: 3, orns: 3, dares: 3, pages: 4, warm: 4 };
const before = (save, p) => own(save).shown || { ...snapshot(save, p), lots: { inn: 'open', board: 'open' }, homes: [] };
// What is there already but has not been told yet: ids of buildings and keepsakes, and of houses with home- in front.
function waiting(save, p) {
  if (!young(save)) return []; const now = snapshot(save, p), old = before(save, p), fresh = k => now[k].filter(x => !(old[k] || []).includes(x));
  return [...(now.lots.pool && !(old.lots || {}).pool ? ['pool'] : []), ...fresh('marks'), ...fresh('homes').map(x => 'home-' + x)];
}
function settle(save, p, now) { if (!young(save, 4)) return now; const old = before(save, p), s = { ...now, lots: { ...now.lots } }; if (young(save)) s.lots.pool = (old.lots || {}).pool || ''; for (const k in WAITS) if (young(save, WAITS[k])) s[k] = (old[k] || []).slice(); return s; }
function news(save, p) {
  const v = own(save), now = settle(save, p, snapshot(save, p)), out = [];
  // The very first homecoming tells what opened; older saves that never looked are not told everything at once.
  if (!v.shown && (save.outings || 0) !== 1) { v.shown = now; return out; }
  const old = v.shown || { ...now, lots: { inn: 'open', board: 'open' }, homes: [] };
  const fresh = (a, b) => a.filter(x => !(b || []).includes(x));
  const heirs = fresh(now.heirs, old.heirs); if (heirs.length) out.push({ kind: 'heir', heroes: heirs });
  if (now.owl && !old.owl) out.push({ kind: 'owl' });
  for (const l of D.LOTS) if (now.lots[l.id] && now.lots[l.id] !== (old.lots || {})[l.id]) out.push({ kind: 'lot', id: l.id, as: now.lots[l.id] });
  for (const id of fresh(now.marks, old.marks)) out.push({ kind: 'mark', id });
  if (old.homes) for (const id of fresh(now.homes, old.homes)) out.push({ kind: 'home', id }); else if (now.homes.length) out.push({ kind: 'homes', n: now.homes.length });
  if (now.lanterns > (old.lanterns || 0)) out.push({ kind: 'lantern', n: now.lanterns, more: now.lanterns - (old.lanterns || 0) });
  if (now.ducks && (!old.ducks || (now.ducks === POND && old.ducks < POND))) out.push({ kind: 'ducks', n: now.ducks, full: now.ducks === POND });
  if (now.knight && !old.knight) out.push({ kind: 'knight' });
  const did = fresh(now.dares, old.dares); if (did.length) out.push({ kind: 'dare', id: did[did.length - 1], n: did.length, was: (old.dares || []).length, now: now.dares.length });
  const won = fresh(now.orns, old.orns); if (won.length) out.push({ kind: 'ornament', id: won[0], ids: won });
  if (now.fair && !old.fair) out.push({ kind: 'fair' });
  if (now.ch > (old.ch || 0)) out.push({ kind: 'name', id: D.NAMES[now.ch - 1] });
  for (const id of fresh(now.trophies, old.trophies)) out.push({ kind: 'trophy', id });
  for (const id of fresh(now.warm, old.warm)) if (!by(D.WARMTH, id).where || now.lots[by(D.WARMTH, id).where]) out.push({ kind: 'warmth', id });
  const pages = fresh(now.pages, old.pages); if (pages.length && Math.floor(now.pages.length / 3) > Math.floor((old.pages || []).length / 3)) out.push({ kind: 'page', id: pages[0].slice(0, -1), n: pages.length });
  if (v.found) out.push({ kind: 'basket', found: v.found });
  return out;
}
const seenNews = (save, p) => { const v = own(save); v.shown = settle(save, p, snapshot(save, p)); v.found = null; };

// The one thing most worth doing next, always with somewhere to tap.
const bare = save => { const L = root.Loot; return L && L.ready(save) && [...new Set([...L.party(save), ...(save.heroes || [])])].find(x => !Object.values((save.worn || {})[x] || {}).some(Boolean) && L.plan(save, x).gain > 0) || ''; };
function aims(save, p) {
  const v = own(save), out = [], b = save.buttons || 0, push = (go, text, have, need, ready) => out.push({ go, text, have, need, ready });
  { const n = root.Loot ? root.Loot.sold(save).length : 0; if (n) push('bag', 'Your bag was full: ' + n + ' sold', 1, 1, true); }
  if (open(save, p, 'garden')) { for (let i = 0; i < beds(save, p); i++) { if (ripe(save, i)) { push('garden', 'The garden is ready to pick', 1, 1, true); break; } if (!v.beds[i] && !ended(save)) { push('garden', 'Sow something before you go', 0, 1, true); break; } } }
  { const who = bare(save); if (who) out.unshift({ go: 'bag', who, text: who[0].toUpperCase() + who.slice(1) + ' needs something to wear', have: 1, need: 1, ready: true }); }
  if (talkNow(save)) push('camp', 'Someone wants a word by the fire', 1, 1, true);
  if (better(save)) push('bag', 'Something better in the bag', 1, 1, true);
  if (open(save, p, 'market') && caravanBack(save)) push('market', 'The caravan is back', 1, 1, true);
  for (const e of jobs(save, p)) if (jobReady(save, e)) push('board', 'Hand in a job for ' + e.pay + ' buttons', 1, 1, true);
  for (const c of creatures(save, p)) if (open(save, p, 'sanctuary') && c.seen && !c.home && holds(save, c.need)) push('sanctuary', c.name + ' can come home', 1, 1, true);
  { const next = D.LOTS.filter(l => open(save, p, l.id)).map(l => offered(save, l.id).find(u => !v.upgrades[u.id])).filter(Boolean).sort((x, y) => x.cost - y.cost), can = next.find(u => b >= u.cost && (!u.need || holds(save, u.need))), u = can || next[0]; if (u) push(u.at, worded(save, u.name), Math.min(b, u.cost), u.cost, !!can); }
  const im = forgeLit(save) && improvable(save); if (im) push('forge', 'Improve ' + im.it.name, Math.min(b, im.cost), im.cost, b >= im.cost);
  const w = warmth(save, p); if (w.next) push('camp', w.next.name, w.count - w.from, w.next.at - w.from, false);
  return out;
}
// ---- memories of what really happened. The road writes save.tales; the words are in Content.tales. One new one a homecoming, newest first, each told once.
const taleKey = t => [t.id, t.by || '', t.who || ''].join(':');
function wordsFor(t, all) { const set = all && all[t.id]; if (!set) return null; const pair = [t.by, t.who].filter(Boolean), from = t.any ? set.any : set[pair.join('+')] || set[pair.slice().sort().join('+')] || set[t.by] || set.any; if (!from || !from.length) return null; const ok = from.map((x, i) => i).filter(i => { const w = JSON.stringify(from[i]); return !(w.includes('{who}') && !t.who) && !(w.includes('{by}') && !t.by) && !(w.includes('{area}') && !t.area); }); return ok.length ? { from, ok } : null; }
// The same words are never told twice: lines already heard are passed over, then the ones anybody could say are tried.
const wordsAt = (t, all) => { const w = wordsFor(t, all); return w && w.from[t.say] ? JSON.stringify(w.from[t.say]) : ''; };
function nextTale(save, all) {
  const v = own(save); v.told = v.told || {}; v.tales = v.tales || []; if (v.tale) return v.tale; const list = (save.tales || []).slice().reverse(), heard = v.tales.map(x => wordsAt(x, all));
  for (const t of list) { const k = taleKey(t); if (v.told[k]) continue; let tale = null; for (const any of [false, true]) { const w = tale ? null : wordsFor({ ...t, any }, all); if (!w) continue; const used = v.tales.filter(x => x.id === t.id).length, turn = w.ok.map((_, i) => w.ok[(used + i) % w.ok.length]), say = turn.find(i => !heard.includes(JSON.stringify(w.from[i]))); if (say !== undefined) tale = { id: t.id, by: t.by, who: t.who, area: t.area, say, ...(any ? { any } : {}) }; } if (!tale) continue; v.told[k] = true; v.tale = tale; v.tales.unshift(v.tale); v.tales = v.tales.slice(0, 40); return v.tale; }
  return null;
}
// The lines of a told tale, with the names put in.
function taleLines(t, all, nameOf, areaOf) { const w = wordsFor(t, all); if (!w) return []; const fill = x => typeof x === 'string' ? x.replace(/\{by\}/g, nameOf(t.by)).replace(/([a-z,] )\{who\}/gi, (m, a) => a + nameOf(t.who).replace(/^The /, 'the ')).replace(/\{who\}/g, nameOf(t.who)).replace(/\{area\}/g, areaOf(t.area)) : x; return (w.from[t.say] || w.from[w.ok[0]]).map(([who, text, mood]) => [who === '{by}' ? t.by : who === '{who}' ? t.who : who, fill(text), mood]); }

// ---- letters home. village.letters: { at: the outing the last one came on, look: the outing last asked about, met: when each could first have been written, got: what has come, with the choice it followed }.
// The first is never before the fifth homecoming, then never sooner than three apart. A letter waits for a quiet homecoming, so it is never on top of a new building, a guardian or the end of a chapter.
const AFTER = 5, APART = 3, QUIET = ['basket', 'home', 'lantern', 'warmth', 'mark', 'page'];
const written = (save, x) => { const f = save.flags || {}; return Object.entries(x.needs).every(([k, is]) => is === true ? !!f[k] : f[k] === is) && (!x.beat || (((save.areas || {})[x.beat[0]] || {}).opened || []).some(k => String(k).startsWith(x.beat[1] + ':'))) && (!x.by || typeof x.text[f[x.by]] === 'string'); };
const plain = o => !!o && typeof o === 'object' && !Array.isArray(o);
// The record, made whole if a save brings a damaged one. Letters from a later version are kept.
function mail(save) { const v = own(save), l = v.letters, n = save.outings || 0; if (!plain(l)) return null; if (!plain(l.met)) l.met = {}; l.got = Array.isArray(l.got) ? l.got.filter(g => g && g.id) : []; if (!(l.at <= n)) l.at = n; return l; }
const sameTale = (a, b) => taleKey(a) === taleKey(b), today = save => { const l = mail(save); return !!l && !!l.got.length && l.at === (save.outings || 0); };
function post(save, p, list) {
  const n = save.outings || 0; if (!n) return null; const l = mail(save) || (own(save).letters = { at: n - 1, look: n, met: {}, got: [] });
  for (const x of D.LETTERS) if (l.met[x.id] === undefined && written(save, x)) l.met[x.id] = n;
  if (l.look === n) return null; l.look = n;
  if (n < AFTER || n - l.at < APART || save.paid || evening(save, p) || list.some(q => !QUIET.includes(q.kind))) return null;
  const x = D.LETTERS.find(x => l.met[x.id] < n - 1 && !l.got.some(g => g.id === x.id) && written(save, x)); return x ? { id: x.id, is: x.by ? save.flags[x.by] : '' } : null;
}
// It has been put in the player's hands. Only then does it count as come.
function posted(save, id, is) { const l = mail(save); if (!l || l.got.some(g => g.id === id)) return; l.at = save.outings || 0; l.got.push({ id, is }); }
const letter = (id, is) => { const x = by(D.LETTERS, id); if (!x) return null; const text = x.by ? x.text[is] : x.text; return text ? { ...x, text } : null; };
// Newest first, in the words it came in.
const letters = save => ((mail(save) || {}).got || []).map(g => letter(g.id, g.is)).filter(Boolean).reverse();

// ---- what neighbours are talking about. done: finished quests, oldest first. Whatever is new since last time is the talk of the village until the next one.
function lately(save, done) { const v = own(save), l = v.life || (v.life = { done: null, last: '', at: -1, heard: [] }), fresh = done.filter(id => !(l.done || []).includes(id)); if (fresh.length) { l.recent = [...(l.recent || [l.last]), ...fresh].filter(Boolean).slice(-2); l.last = fresh[fresh.length - 1]; } l.done = done.slice(); if (l.at !== (save.outings || 0)) { l.at = save.outings || 0; l.heard = []; } return l; }
// here: who is about today. Newest things first, then ordinary talk; each once until the next outing.
const calmed = (save, p, id) => (save.trophies || []).includes(id) || (id === 'stag' && p.ch >= 1) || (id === 'starter' && !!(save.flags || {})['quest-millrace']);
const cut = new Set; // homecomings in which two friends were interrupted: they leave it for another day
function chats(save, p, here, set) {
  const l = own(save).life || { heard: [] }, t = (save.tales || [])[(save.tales || []).length - 1], out = [];
  const true_ = { quest: x => l.last === x || (l.recent || []).includes(x) || (l.done || []).includes('hundred-year-table') && l.done.includes(x), tale: x => !!t && t.id === x, calm: x => calmed(save, p, x), home: x => x === 'owl' ? owlHome(save) : open(save, p, x), flag: x => { const [f, is] = x.split('='); return (save.flags || {})[f] === is; }, deep: () => !!(save.best || {}).deep, nook: x => !!(((save.nooks || {}).seen || {})[x]), ribbons: x => !!root.Trials && root.Trials.hung(save).length >= +x, dish: x => !!(own(save).dishes || {})[x], set: () => !!set };
  for (const c of D.CHATS) { if (l.heard.includes(c.id)) continue; const [k, both = ''] = c.on.split(':'), [x, need] = both.split('&'); if (k && !true_[k](x) || need && !true_.flag(need)) continue; let who = c.say.map(s => s[0]); if (k === 'tale') { const other = here.find(h => h !== t.by && (save.heroes || []).includes(h)); who = who.map(w => w === '{by}' ? t.by : w === '{who}' ? t.who : other); } if (who[0] === who[1] || !who.every(w => here.includes(w))) continue; out.push({ id: c.id, rank: k === 'quest' ? (x === l.last ? 0 : (l.recent || []).includes(x) ? .5 : 2) : k === 'tale' ? 1 : k ? 2 : 3, say: c.say.map((s, i) => [who[i], s[1]]) }); }
  const two = root.Pairs && !cut.has(save.outings || 0) && root.Pairs.next(save, here.filter(h => (save.heroes || []).includes(h)), 'home', () => 0); if (two) out.push({ id: 'pair:' + two.pair, pair: two, rank: .4, say: two.lines });
  // Nothing is said a second time while anything is still unsaid. After that, whatever was said longest ago comes round first.
  const said = l.said || [], fresh = out.filter(c => !said.includes(c.id));
  return fresh.length ? fresh.sort((a, b) => a.rank - b.rank) : out.sort((a, b) => said.indexOf(a.id) - said.indexOf(b.id)).slice(0, 6).map(c => ({ ...c, rank: 3 }));
}
const heard = (save, id) => { if (String(id).startsWith('pair:')) { cut.add(save.outings || 0); return; } const l = own(save).life; if (!l) return; if (!l.heard.includes(id)) l.heard.push(id); l.said = [...(l.said || []).filter(x => x !== id), id]; };
// The way from one spot to another, along the paths.
const JOINS = {}; for (const w of D.WAYS) for (const [a, b] of [[w[0], w[1]], [w[1], w[0]]]) (JOINS[a] = JOINS[a] || []).push(b);
function way(from, to) { const back = { [from]: '' }, line = [from]; while (line.length) { const n = line.shift(); if (n === to) { const out = []; for (let x = n; x !== from; x = back[x]) out.unshift(x); return out; } for (const m of JOINS[n] || []) if (back[m] === undefined) { back[m] = n; line.push(m); } } return []; }

// ---- "Where were we?" Only ever reads the save. save.last is { at: when the game was last saved, k: what you were doing, id, area, again, end, n }.
// A save without a date, and a clock that has gone backwards, show nothing.
const AWAY = 3 * 864e5, away = (last, now = Date.now()) => !!last && Number.isFinite(last.at) && last.at > 0 && now - last.at >= AWAY;
// { text: [last, next], place: a picture, where: its name, go: a story, 'deep' or 'village', on: already begun }, or null. list is Game.quests().
function backCard(save, list) {
  const C = root.Content, B = D.BACK, l = save.last || {}, f = save.flags || {}, own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k) ? o[k] : null, quest = id => own(B.told, id) && own(C.quests, id), real = s => s.area && C.has(f, s.if), when = id => own(B.at, id), name = id => (own(C.areas, id) || {}).name || '';
  const goal = (q, s) => { const a = (save.areas || {})[s.area] || {}, n = (a.by || {})[q.id] || 0, g = n > 0 && (s.goals || (own(C.areas, s.area) || {}).goals || [])[n]; const t = g && (g.then && g.then.text && C.has(f, g.then.if) ? g.then.text : g.text); return t ? 'Still to do: ' + (B.todo[t] || t).replace(/([^.!?])$/, '$1.') : ''; };
  // One story, from the step it had reached if it was left open.
  const story = (q, i) => { const s = q.steps[i || 0] || {}, first = q.steps.findIndex(real), begun = i != null && first >= 0 && i > first; if (begun && !s.area) return { go: q.id, on: true, text: q.steps.slice(i).some(real) ? 'There’s a bit more to come.' : 'There’s only the last bit left.' }; const g = goal(q, s.area ? s : q.steps[first] || {}); return { go: q.id, on: i != null || !!g, text: g || B.told[q.id][1] }; };
  const open = save.quest && quest(save.quest.id) && !f['quest-' + save.quest.id] ? quest(save.quest.id) : null, waiting = list.filter(x => x.state === 'open' && quest(x.quest.id)), lq = l.k === 'quest' ? quest(l.id) : null, run = save.deep && !save.deep.over ? save.deep : null;
  const left = lq && !l.again && !f['quest-' + lq.id] && waiting.some(x => x.quest === lq) ? lq : null, x = waiting.find(x => !x.quest.optional) || waiting[0];
  let next = open ? story(open, +save.quest.step || 0) : left ? story(left) : x ? story(x.quest) : { go: 'deep', on: !!run, text: run ? 'Nothing else is waiting. The Deep Wood’s kept our place.' : 'Nothing’s waiting but the Deep Wood. It never ends.' }, said = '', at = l.area || '';
  if (l.k === 'deep') { at = 'deep'; const n = run ? run.depth : l.n; said = run && run.rest ? `We’d stopped at the tall lamp, at depth ${run.rest}.` : n > 0 ? `We’d got to depth ${n} in the Deep Wood.` : 'We’d been in the Deep Wood.'; if (run) next = { go: 'deep', on: true, text: (run.gifts || []).length ? 'It’s kept our place, and our gifts.' : 'It’s kept our place.' }; }
  else if (own(B.did, l.k)) { said = B.did[l.k]; at = l.k; }
  else if (l.k === 'walk') said = when(at) ? `We’d been for a walk ${when(at)}.` : '';
  else if (lq && l.again) said = when(at) ? `We’d gone back for another look ${when(at)}.` : '';
  else if (lq && f['quest-' + lq.id]) { said = B.told[lq.id][0]; at = at || (lq.steps.filter(real).pop() || {}).area || ''; }
  else if (lq && open === lq) { const i = +save.quest.step || 0, s = lq.steps[i] || {}, back = lq.steps.slice(0, i).filter(real).pop(); if (s.area) said = when(at) ? `We left off ${when(at)}.` : 'We’d only just set off.'; else if (back) { at = back.area; said = when(at) ? `We’d just finished ${when(at)}.` : ''; } else said = 'Somebody was in the middle of telling us something.'; }
  else if (lq && l.end === 'left') said = when(at) ? `We came home early. We’d been ${when(at)}.` : '';
  if (!said) { const d = list.filter(x => x.state === 'done' && !x.quest.optional && quest(x.quest.id)).pop(); if (!d) return null; said = B.told[d.quest.id][0]; at = (d.quest.steps.filter(real).pop() || {}).area || ''; }
  // The first two times home show somebody round, so they aren't walked past.
  if (young(save) && !open && !next.on && next.go !== 'deep') next.go = 'village';
  const theme = (own(C.areas, at) || {}).theme, place = { millrace: 'mill', 'glass-kiln': 'kiln', deep: 'underbough', remembered: 'camp' }[at] || (when(at) && theme) || 'village';
  return { text: [said, next.text], place, where: name(at) || { deep: 'The Deep Wood', daily: 'The Deep Wood', remembered: 'A fire in the woods' }[at] || 'The village', go: next.go, on: !!next.on };
}

// ---- After the ending: one small invitation an evening. village.tonight: { at: the outing it belongs to, id, what, done, had: { id: outing last offered }, n: { id: times offered } }.
// open: what the game itself can offer just now, { yard, fair, guardian, photo, tale: [which old stories] }. Nothing is lost by leaving it, and nothing is won by taking it.
const ended = save => !!(save.flags || {})['quest-hundred-year-table'];
function offers(save, p, open_) {
  const v = own(save), at = save.heroes || [], calm = D.CALMED.filter(c => calmed(save, p, c.id)).map(c => c.id), here = l => l.filter(x => at.includes(x) || x === 'baker' && open(save, p, 'mill'));
  return { visitor: homes(save).map(x => x.id).filter(id => D.CALLERS[id]), supper: calm.filter(id => (v.evenings || []).includes(id) && here(D.BACKAGAIN[id].map(l => l[0])).length === D.BACKAGAIN[id].length), tale: open_.tale || [], yard: open_.yard && at.includes('brass') ? ['yard'] : [], fireworks: at.includes('kit') && !newYear() ? ['fireworks'] : [], letter: letters(save).map(m => m.id).reverse(),
    treat: save.meal ? [] : D.DISHES.filter(d => v.dishes[d.id] && at.includes(d.fav)).map(d => d.id), fish: at.includes('moss') && open(save, p, 'pool') && casts(save, p) > 0 ? ['fish'] : [], guardian: open_.guardian ? calm : [], photo: open_.photo && at.includes('nim') ? ['photo'] : [], fair: open_.fair ? ['fair'] : [] };
}
function tonight(save, p, open_ = {}) {
  if (!ended(save)) return null; const v = own(save), n = save.outings || 0, all = offers(save, p, open_); let t = v.tonight; if (!plain(t)) t = v.tonight = { at: -1, had: {}, n: {} }; for (const k of ['had', 'n']) if (!plain(t[k])) t[k] = {};
  if (t.at === n && Array.isArray(all[t.id]) && (t.done || all[t.id].includes(t.what))) return t; if (t.at === n) t.had[t.id] = -1;
  const ids = Object.keys(D.TONIGHT).filter(id => all[id].length); if (!ids.length) return null; const last = id => Number.isFinite(t.had[id]) ? t.had[id] : -1, id = ids.reduce((a, b) => last(b) < last(a) ? b : a), turn = Number.isFinite(t.n[id]) ? t.n[id] : 0;
  Object.assign(t, { at: n, id, what: all[id][turn % all[id].length], done: false }); t.had[id] = n; t.n[id] = turn + 1; return t;
}
// Home again without a new outing, from the yard or the festival: once tonight's has been taken, there's room for another.
const another = save => { const t = own(save).tonight; if (plain(t) && t.done) t.at = -1; };
// Somebody else has cooked. The same supper it always is, from nobody's basket.
function treat(save, id) { const d = by(D.DISHES, id), v = own(save); if (!d || save.meal) return null; v.dishes[id] = (v.dishes[id] || 0) + 1; save.meal = { dish: id, hero: d.fav, boost: Object.fromEntries(Object.entries(d.boost).map(([s, n]) => [s, +(n * (v.upgrades['long-table'] ? 1.25 : 1)).toFixed(3)])) }; return { dish: d, first: false, meal: true }; }

// ---- what buttons are for. now: what can be had this minute; next: what's being saved for, the nearest first. Only the next step of each building counts, as on its own page.
function wants(save, p) {
  const v = own(save), b = save.buttons || 0, lacks = n => Object.entries(n || {}).reduce((a, [k, x]) => a + Math.max(0, x - (v.bag[k] || 0)), 0);
  const all = D.LOTS.filter(l => open(save, p, l.id)).map(l => offered(save, l.id).find(u => !v.upgrades[u.id])).filter(Boolean).map(u => ({ u, short: Math.max(0, u.cost - b), lacks: lacks(u.need) })).sort((x, y) => x.short - y.short || x.lacks - y.lacks || x.u.cost - y.u.cost);
  return { now: all.filter(x => !x.short && !x.lacks).sort((x, y) => x.u.cost - y.u.cost), next: all.filter(x => x.short || x.lacks) };
}
// Something can be had that couldn't when the purse was last opened. Never on the first visits home.
const richer = (save, p) => { const seen = own(save).eyed; return (save.outings || 0) > 2 && wants(save, p).now.some(x => !(Array.isArray(seen) && seen.includes(x.u.id))); };
const eyed = (save, p) => { own(save).eyed = wants(save, p).now.map(x => x.u.id); };

root.VillageRules = { wants, richer, eyed, ended, offers, tonight, another, treat, away, backCard, call, called, cookbook, relish, newYear, spark, post, posted, today, sameTale, letter, letters, arrive, hasTab, newTab, openTab, quiet, young, waiting, flopped, steps, offered, worded, build, unbuild, canUndo, forgePrice, ornaments, stand, standing, coat, recoat, dare, takeDare, fair, faired, ducks, knighted, guardians, clock, homes, lanterns, evening, held, lately, chats, calmed, heard, way, JOINS, own, nextTale, taleLines, marks, forgeLit, owlHome, progress, met, lot, open, millKind, warmth, has, beds, seeds, ripe, sow, pick, add, holds, take, casts, castsAll, spots, cast, keep, letGo, dishFor, cook, jobs, jobReady, finishJob, creatures, welcome, legends, trade, sendCaravan, caravanBack, unload, improvable, better, pairKey, talks, talkNow, talked, came, news, seenNews, aims, by };
})(globalThis);
