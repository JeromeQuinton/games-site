// The Deep Wood: a run that is laid out afresh at every depth and never ends. Rules and maps only; loads in Node.
// Deep.area(run) -> an area for world.js. run: { depth, start (level), seed, gifts:[id], big } . Deep.mods(run), Deep.kit(kit, run), Deep.offer(run, rng).
(function (root) {
'use strict';
const C = root.Content, { floor, min, max, round, hypot, abs } = Math;
const make = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// the ones that ask a new question turn up from the third depth
const ODD = ['drummer', 'magpie', 'mole', 'looking-glass', 'twins', 'snail'];
// theme, music, crowd (many and light), hard (few and tough), what the ground does
const LANDS = [
  { theme: 'canopy', music: 'canopy', crowd: ['husk', 'mite', 'spitter', 'husk'], hard: ['beetle', 'spore'], floor: '~', barrel: 'water-barrel', elite: ['husk', 'spitter'] },
  { theme: 'butterbank', music: 'butterbank', crowd: ['mite', 'mite', 'husk', 'spitter'], hard: ['beetle', 'mite'], floor: 'o', barrel: 'oil-barrel', elite: ['mite', 'husk'] },
  { theme: 'reedwater', music: 'reedwater', crowd: ['eel', 'eel', 'spitter'], hard: ['porter', 'geyser'], floor: '~', barrel: 'water-barrel', elite: ['eel', 'spitter'] },
  { theme: 'orchard', music: 'orchard', crowd: ['clinker', 'moth', 'finch', 'clinker'], hard: ['beetle', 'finch'], floor: 'o', barrel: 'oil-barrel', elite: ['clinker', 'finch'] },
  { theme: 'moor', music: 'moor', crowd: ['moth', 'moth', 'clinker'], hard: ['beetle', 'spore'], floor: 'i', barrel: 'water-barrel', elite: ['moth', 'clinker'] },
  { theme: 'underbough', music: 'underbough', crowd: ['blank', 'blank', 'moth'], hard: ['clerk', 'porter'], floor: 'm', barrel: 'oil-barrel', elite: ['blank', 'clerk'] },
];
// Every five depths belong to one family: who you meet, how they fight as a crowd, and whose guardian waits at the end.
// need: how many lands the story has opened. A family is never met before its foes have been.
const FAMILIES = [
  { id: 'briar', need: 1, lands: [0], big: 'stag', name: 'Briars and Brambles', line: 'You know this lot. They remember you, too.', crowd: ['husk', 'husk', 'spitter', 'mite'], hard: ['spore', 'beetle'], elite: ['husk', 'spitter'], mods: {} },
  { id: 'crust', need: 2, lands: [1, 0], big: 'starter', crowd: ['mite', 'mite', 'mite', 'spitter'], hard: ['beetle', 'mite'], elite: ['mite', 'beetle'], floor: 'o', barrel: 'oil-barrel', mods: { more: 2, hp: .85 } },
  { id: 'wet', need: 3, lands: [2, 0], big: 'bell', crowd: ['eel', 'eel', 'spitter'], hard: ['geyser', 'porter'], elite: ['eel', 'spitter'], floor: '~', barrel: 'water-barrel', odd: ['snail'], mods: {} },
  { id: 'feather', need: 5, lands: [4, 3, 0], big: 'stag', crowd: ['finch', 'moth', 'moth', 'finch'], hard: ['finch', 'spore'], elite: ['moth', 'finch'], odd: ['magpie', 'drummer'], mods: { speed: 1.08, hp: .9 } },
  { id: 'brass', need: 5, lands: [3, 1], big: 'engine', crowd: ['clinker', 'clinker', 'mite'], hard: ['beetle', 'porter'], elite: ['clinker', 'beetle'], floor: 'o', barrel: 'oil-barrel', odd: ['drummer', 'mole'], mods: { hp: 1.12, speed: .94 } },
  { id: 'paper', need: 6, lands: [5, 4], big: 'root', crowd: ['blank', 'blank', 'moth'], hard: ['clerk', 'porter'], elite: ['blank', 'clerk'], odd: ['looking-glass', 'twins'], mods: {} },
];
function family(run) { const n = run.lands || LANDS.length, l = FAMILIES.filter(f => f.need <= n), k = floor((run.depth - 1) / 5), f = l[(floor(run.seed) + k) % l.length]; return { ...f, ...((C.deepFamilies || {})[f.id] || {}) }; }
const TITLES = ['Where the Path Bends', 'Somebody’s Old Garden', 'The Wrong Lane', 'Nobody’s Orchard', 'The Long Way Down', 'Lost Property', 'A Street with No Houses', 'The Damp Bit', 'Almost Home', 'Further Than That'];
// Every gift gives something good and takes something. Taking the same one again makes both stronger.
const GIFTS = [
  { id: 'picnic', icon: 'heart', name: 'An Enormous Picnic', good: '40% more health.', bad: 'Foes smell it. Packs are bigger.', kit: { hp: 1.4 }, mods: { more: 2 } },
  { id: 'hammer', icon: 'strike', name: 'Somebody’s Hammer', good: 'Hit 35% harder.', bad: 'Foes hit 15% harder.', kit: { power: 1.35 }, mods: { dmg: 1.15 } },
  { id: 'kettle', icon: 'bolt', name: 'Three Cups of Tea', good: 'Strike 25% faster.', bad: 'Foes are 12% faster too.', kit: { haste: 1.25 }, mods: { speed: 1.12 } },
  { id: 'clock', icon: 'star', name: 'A Fast Clock', good: 'Skills come back 30% sooner.', bad: 'You have 15% less health.', kit: { cool: .7, hp: .85 }, mods: {} },
  { id: 'lucky', icon: 'button', name: 'A Suspicious Clover', good: 'Far more loot falls.', bad: 'One more elite at every depth.', mods: { luck: 1.8, elites: 1 } },
  { id: 'cat', icon: 'goal', name: 'A Black Cat’s Blessing', good: 'Many more lucky hits.', bad: 'Hearts heal half as much.', kit: { crit: .2 }, mods: { hearts: .5 } },
  { id: 'coat', icon: 'shield', name: 'A Coat Made of Doors', good: 'Take 20% less from every hit.', bad: 'You walk 8% slower.', kit: { armour: .2, speed: .92 }, mods: {} },
  { id: 'storm', icon: 'spark', name: 'Weather in a Jar', good: 'Every fourth hit jumps to more foes.', bad: 'Foes have 12% more health.', knack: 'sparkHit', mods: { hp: 1.12 } },
  { id: 'chilli', icon: 'spark', name: 'The Hot Jam', good: 'Hits set foes alight.', bad: 'Foes hit 12% harder.', knack: 'burnHit', mods: { dmg: 1.12 } },
  { id: 'bun', icon: 'heart', name: 'A Bun That Bites Back', good: 'Your hits heal you a little.', bad: 'Lanterns no longer heal you.', knack: 'leech', mods: { lamps: 0 } },
  { id: 'pepper', icon: 'star', name: 'Too Much Pepper', good: 'Beaten foes burst and hurt the rest.', bad: 'Packs are bigger.', knack: 'popKill', mods: { more: 2 } },
  { id: 'echo', icon: 'strike', name: 'An Echo', good: 'Some hits land twice.', bad: 'Foes have 15% more health.', knack: 'doubleShot', mods: { hp: 1.15 } },
  { id: 'friends', icon: 'party', name: 'A Stern Letter to Your Friends', good: 'Companions fight 60% harder.', bad: 'You hit 10% softer.', mods: { friend: 1.6, mine: .9 } },
  { id: 'spare', icon: 'heart', name: 'A Spare Life, Nearly New', good: 'Get back up once at every depth.', bad: 'Foes hit 10% harder.', knack: 'secondWind', mods: { dmg: 1.1 } },
];
const gift = id => GIFTS.find(g => g.id === id);
function mods(run) { const m = { hp: 1, dmg: 1, speed: 1, more: 0, elites: 0, luck: 1, hearts: 1, lamps: 1, friend: 1, mine: 1 }, q = (run.depth || 1) - 1, F = family({ ...run, depth: run.depth || 1 }).mods; for (const k in F) if (k === 'more') m.more += F.more; else m[k] *= F[k]; m.hp *= 1.06 ** q; m.dmg *= 1.08 ** q; for (const id of run.gifts || []) { const g = gift(id); if (g) for (const k in g.mods) if (k === 'more' || k === 'elites') m[k] += g.mods[k]; else m[k] *= g.mods[k]; } return m; }
function kit(k, run) { const o = { ...k, knacks: [...(k.knacks || [])] }; for (const id of run.gifts || []) { const g = gift(id); if (!g) continue; for (const x in g.kit || {}) if (x === 'crit' || x === 'armour') o[x] = min(x === 'armour' ? .6 : .8, (o[x] || 0) + g.kit[x]); else o[x] = (o[x] ?? 1) * g.kit[x]; if (g.knack) { const i = o.knacks.findIndex(n => n.id === g.knack); if (i < 0) o.knacks.push({ id: g.knack, n: 1 }); else o.knacks[i] = { id: g.knack, n: (o.knacks[i].n || 1) + .7 }; } } return o; }
function offer(run, rng = Math.random) { const held = id => (run.gifts || []).filter(g => g === id).length, pool = GIFTS.filter(g => held(g.id) < (['bun', 'spare'].includes(g.id) ? 1 : 3)), out = []; while (out.length < 3 && pool.length) out.push(pool.splice(floor(rng() * pool.length), 1)[0]); return out; }
const level = run => max(1, round(run.start + (run.depth - 1) * 1.5));

function area(run) {
  const d = run.depth, R = make(run.seed * 7919 + d * 104729), pickOf = l => l[floor(R() * l.length)], m = mods(run), F = family(run), boss = d % 5 === 0, L = { ...LANDS[F.lands[(d - 1) % F.lands.length]], crowd: F.crowd, hard: F.hard, elite: F.elite }; if (F.floor) L.floor = F.floor; if (F.barrel) L.barrel = F.barrel; const odds = F.odd || ODD;
  const w = 34, h = boss ? 44 : 50 + min(12, d * 2), M = Array.from({ length: h }, () => Array(w).fill('T')), inside = (x, y) => x > 2 && y > 2 && x < w - 3 && y < h - 3;
  const dig = (x, y, r, c = '.') => { for (let j = floor(y - r); j <= y + r; j++) for (let i = floor(x - r); i <= x + r; i++) if (inside(i, j) && hypot(i - x, j - y) < r + (R() - .5) * .7) M[j][i] = c; };
  const road = (a, b, r = 1.7) => { const n = Math.ceil(hypot(b.x - a.x, b.y - a.y) * 2), bend = (R() - .5) * 7; for (let i = 0; i <= n; i++) { const k = i / n, x = a.x + (b.x - a.x) * k + Math.sin(k * Math.PI) * bend, y = a.y + (b.y - a.y) * k; dig(max(5, min(w - 6, x)), y, r); } for (let i = 0; i <= n; i++) { const k = i / n, x = floor(max(5, min(w - 6, a.x + (b.x - a.x) * k + Math.sin(k * Math.PI) * bend))), y = floor(a.y + (b.y - a.y) * k); for (const q of [0, 1]) if (inside(x + q, y)) M[y][x + q] = 'p'; } };
  // the way through: clearings from the foot of the map to the top
  const n = boss ? 4 : 5 + (d > 3 ? 1 : 0), stops = []; for (let i = 0; i <= n; i++) stops.push({ x: i === 0 ? w / 2 : 8 + R() * (w - 16), y: h - 6 - (h - 13) * i / n, r: i === 0 ? 2.6 : i === n ? (boss ? 7 : 3.6) : 3.2 + R() * 1.6 });
  if (boss) { stops[n].x = w / 2; stops[n].y = 11; }
  for (const s of stops) dig(s.x, s.y, s.r); for (let i = 0; i < n; i++) road(stops[i], stops[i + 1]);
  const marks = {}, letters = [...'ABCDEFGHIJKLMNOPQRSUVXYZ0123456789']; let used = 0; const at = {}, free = c => '.p'.includes(c);
  const put = (mark, x, y, spread = 0, same) => { for (let k = 0; k < 40; k++) { const i = floor(x + (R() - .5) * 2 * spread * (k > 20 ? 1.6 : 1)), j = floor(y + (R() - .5) * 2 * spread * (k > 20 ? 1.6 : 1)); if (!inside(i, j) || !free(M[j][i]) || at[i + ',' + j]) continue; let c = same && Object.keys(marks).find(q => marks[q] === mark); if (!c) { c = letters[used++]; if (!c) return null; marks[c] = mark; } at[i + ',' + j] = c; return c; } return null; };
  // side clearings: always a chest, usually with somebody sitting on it
  const sides = []; for (let i = 1; i < n && sides.length < (boss ? 1 : 2); i++) { const s = stops[i], x = s.x < w / 2 ? w - 7 : 6, t = { x, y: max(8, s.y + (R() - .5) * 4), r: 2.8 }; if (abs(x - s.x) < 8) continue; dig(t.x, t.y, t.r); road(s, t, 1.4); sides.push(t); }
  // a river to cross now and then
  if (!boss && R() < .55) { const i = 1 + floor(R() * (n - 1)), y = floor((stops[i].y + stops[i + 1].y) / 2); for (let j = y; j < y + 3; j++) for (let x = 0; x < w; x++) if (M[j][x] === '.') M[j][x] = 'W'; else if (M[j][x] === 'p') { for (const q of [-1, 0, 1]) if (inside(x + q, j)) M[j][x + q] = '='; } for (let j = y; j < y + 3; j++) for (let x = 1; x < w - 1; x++) if (M[j][x] === 'W' && (M[j][x - 1] === '=' && M[j][x + 1] === '=')) M[j][x] = '='; }
  for (const s of [...stops.slice(1, n), ...sides]) if (R() < .5) for (let k = 0; k < 9; k++) { const x = floor(s.x + (R() - .5) * 5), y = floor(s.y + (R() - .5) * 5); if (inside(x, y) && M[y][x] === '.') M[y][x] = L.floor; }
  const start = stops[0]; marks['@'] = { start: true }; at[floor(start.x) + ',' + floor(start.y)] = '@';
  const lamps = [start, stops[max(1, n >> 1)], ...(boss ? [] : [stops[n - 1]])]; lamps.forEach((s, i) => put({ lantern: 'deep-' + i, name: ['First lamp', 'Halfway lamp', 'Far lamp'][i] }, s.x + (i ? 0 : 1), s.y - 1, i ? 1.6 : .9));
  const crowd = () => { const k = min(12, 4 + floor(d / 3) + floor(R() * 4) + m.more), a = pickOf(L.crowd), b = pickOf(L.crowd); return Array.from({ length: k }, () => R() < .65 ? a : b); }, tough = () => [pickOf(L.hard), ...(d > 4 ? [pickOf(L.hard)] : []), ...Array.from({ length: 2 + floor(m.more / 2) + floor(R() * 2) }, () => pickOf(L.crowd))];
  let elites = 1 + m.elites + (d > 6 ? 1 : 0), foes = 0; const pack = (s, spread, hard, el) => { const p = { pack: hard ? tough() : crowd() }; if (d > 2 && R() < min(.6, .2 + d * .03)) { const o = pickOf(R() < .75 ? odds : ODD); p.pack.push(...(o === 'twins' ? [o, o] : [o])); if (p.pack.length > 7) p.pack.splice(1, 2); } if (el && elites > 0) { elites--; p.elite = pickOf(L.elite); } if (put(p, s.x, s.y, spread)) foes += p.pack.length + (p.elite ? 1 : 0); };
  stops.slice(1, boss ? n - 1 : n + 1).forEach((s, i) => { pack(s, 1.2, i % 3 === 2, i === n - 2 || i === 2 && d > 6); if (R() < .35 + d * .03) pack({ x: s.x, y: s.y + 4 }, 1.4, false); });
  sides.forEach((s, i) => { put({ chest: i === 0 && d % 2 === 0 ? 'big' : 'small' }, s.x, s.y - 1, .8); if (R() < .8) pack(s, 1, true, i === 0); }); while (elites > 0) { const b = elites; pack(stops[1 + floor(R() * max(1, n - 2))], 2, true, true); if (elites === b) break; }
  const pot = { crate: 'pot' }, box = { crate: 'crate' }, barrel = { crate: L.barrel }; for (const s of [...stops.slice(1), ...sides]) for (let k = 0; k < 3; k++) put(R() < .4 ? pot : R() < .5 ? box : barrel, s.x + (R() < .5 ? -1 : 1) * s.r * .7, s.y, 1.2, true);
  let goals; const top = stops[n]; if (boss) { const id = run.big || F.big, src = Object.values(C.areas).flatMap(a => Object.values(a.marks)).find(q => q.guardian === id) || { guardian: id, name: C.foes[id].name }; const c = put({ guardian: id, name: src.name, arena: 8, music: src.music || id, then: [] }, top.x, top.y, .4); if (!c) return area({ ...run, seed: run.seed + 1 }); goals = [{ do: 'beat', foe: id, text: 'Calm ' + src.name.replace(/^The/, 'the') }]; }
  else { const c = put({ prop: 'chime', name: '' }, top.x, top.y - 1, 1); marks[c].use = 'Ring the chime'; const kind = floor(R() * 3), ring = { do: 'use', at: c, text: 'Ring the chime at the far end' }; goals = kind === 0 ? [{ do: 'light', count: lamps.length, text: 'Light all three lanterns' }, ring] : kind === 1 ? [{ do: 'beat', foe: 'any', count: max(12, round(foes * .7)), text: 'See off the night crowd' }, ring] : [{ do: 'beat', foe: 'any', count: max(8, round(foes * .4)), text: 'Clear a way through' }, ring]; }
  const map = M.map((r, y) => r.map((c, x) => at[x + ',' + y] || c).join(''));
  return C.turn({ id: 'deep', name: boss ? 'Depth ' + d : TITLES[floor(R() * TITLES.length)], deep: d, theme: L.theme, music: L.music, level: level(run), map, marks, goals, events: [], family: { id: F.id, name: F.name, line: F.line, fresh: d % 5 === 1 }, seed: floor(R() * 999) + 1 });
}
root.Deep = { area, mods, kit, offer, gift, level, GIFTS, LANDS, FAMILIES, family };
})(typeof window === 'undefined' ? globalThis : window);
