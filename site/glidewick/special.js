// Special postcards: one for each storm, each ride with the shadows and each story chapter. A small page of its own in the album, with its own two prizes.
// They stand apart from the other postcards on purpose: the album's count, its eight prizes and the courier's badges are worked out without them.
// Whether a card is yours is read from what you have done (storms won, rides finished, chapters heard), so nothing done before this page came is missed.
// Kept in save.finds, for looks only: how you were on the day you won a card. Never rename an id.
(function (root) {
const obj = v => !!v && typeof v === 'object' && !Array.isArray(v), int = (v, top) => typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(top, Math.round(v))) : 0;
const best = (s, id) => obj(s.best) && obj(s.best[id]) ? s.best[id] : {}, won = (s, k) => obj(s.storm) && obj(s.storm.won) && Object.values(s.storm.won).some(v => v >> k & 1), opens = (s, id) => Array.isArray(s.opens) && s.opens.includes(id);
const heard = (s, k) => !!root.Scenes && !!root.Scenes.BOOKS[k] && Array.isArray(s.scenes) && root.Scenes.BOOKS[k].pages.every(id => s.scenes.includes(id)), done = s => root.Courses.list.filter(c => best(s, c.id).time).length;
const where = () => { const ids = Object.keys(root.Storm.ROADS); return ids.length > 1 ? ', on any road that has storms' : ' on ' + root.Courses.list.find(c => c.id === ids[0]).name; };
const gale = (s, text) => (text += where() + '.', opens(s, 'storm')) ? text : 'Storm Mail opens after 5 deliveries. ' + text, shade = (n, text) => s => n && !best(s, ['a-first', 'a-gather', 'a-eater', 'a-glass'][n - 1]).time ? `Finish ${root.Arms.LIST[n - 1].name} first. ${text}` : done(s) < root.Arms.LIST[n].need ? `${n ? root.Arms.LIST[n].name + ' opens' : 'The Shadows open'} after ${root.Arms.LIST[n].need} deliveries. ${text}` : text;
const chapter = (k, how) => s => { const S = root.Scenes, T = S.BOOKS[k].title, L = S.CHAPTERS.map(q => q[0]), was = L[L.indexOf(k) - 1]; return S.chapter(s) === k ? `Hear the story ${T}. It is in your satchel, under The story so far.` : was && !heard(s, was) ? `Hear the story ${S.BOOKS[was].title} first, then ${T}.` : `${typeof how === 'number' ? 'Deliver every road in ' + root.Courses.regions[how].name : how}, then hear the story ${T}.`; };
// id, name, the line under the picture, what is true of a save that has it, how to win it, and what else is written on it. pic: its painting in special-art.js.
const made = q => { const is = q.has; return Object.assign(q, { kind: 'special', r: -2, has: s => !!(s.finds && s.finds[q.id]) || !!is(s) }); }, LIST = [
  { id: 'sp-squall', pic: 'squall', name: 'The Squall', line: 'One light gone on the wind', has: s => won(s, 0), clue: s => gale(s, 'Win the Squall'), about: 'Storm Mail' },
  { id: 'sp-gale', pic: 'gale', name: 'The Gale', line: 'The whole wood leaning over', has: s => won(s, 1), clue: s => gale(s, won(s, 0) ? 'Win the Gale' : 'Win the Squall, then the Gale,'), about: 'Storm Mail' },
  { id: 'sp-tempest', pic: 'tempest', name: 'The Tempest', line: 'One light, held close', has: s => won(s, 2), clue: s => gale(s, won(s, 1) ? 'Win the Tempest' : 'Win the Gale, then the Tempest,'), about: 'Storm Mail' },
  { id: 'sp-first', pic: 'first', name: 'First Shadows', line: 'One arrow, right through', has: s => !!best(s, 'a-first').time, clue: shade(0, 'Finish First Shadows, in More rides.'), about: 'Riding with the Moonbow' },
  { id: 'sp-gather', pic: 'gather', name: 'The Gathering Dark', line: 'The bell comes down', has: s => !!best(s, 'a-gather').time, clue: shade(1, 'Finish The Gathering Dark, in Shadows.'), about: 'Riding with the Thunderbell' },
  { id: 'sp-eater', pic: 'eater', name: 'The Lampeater', line: 'Three lights, burning again', has: s => !!best(s, 'a-eater').time && best(s, 'a-eater').beats >= 3, clue: shade(2, 'Save all three of the Lampeater’s lights in one ride.'), about: 'What it had swallowed' },
  { id: 'sp-lamp', pic: 'lamp', name: 'The First Lamp', line: 'Before there were couriers', has: s => heard(s, 'first'), clue: chapter('first', 0), about: 'A story from Sunleaf' },
  { id: 'sp-far', pic: 'far', name: 'The Far Side', line: 'So that is where the teacup went', has: s => heard(s, 'far'), clue: chapter('far', 1), about: 'A story from Glasswind Pass' },
  { id: 'sp-moon', pic: 'moon', name: 'The Night Jugglers', line: 'Thrown at you, and thrown back', has: s => !!best(s, 'a-glass').time, clue: shade(3, 'Finish The Night Jugglers, in Shadows.'), about: 'Riding with the Moonglass' },
  { id: 'sp-orchard', pic: 'orchard', name: 'The Pale Orchard', line: 'Every tree, right on the beat', has: s => !!best(s, 'symphony').time, clue: s => (done(s) < 7 ? 'The Pale Orchard opens after 7 deliveries. ' : '') + 'Ride The Pale Orchard, in More rides.', about: 'A ride built to its tune' },
  { id: 'sp-half', pic: 'half', name: 'Half the Bag', line: 'Supper, with a lid on it', has: s => heard(s, 'half'), clue: chapter('half', 2), about: 'A story from Thunderworks' },
  { id: 'sp-sat', pic: 'sat', name: 'The Quiet Sat Down', line: 'Good morning, said Maren', has: s => heard(s, 'sat'), clue: chapter('sat', 3), about: 'A story from Silent Reach' },
  { id: 'sp-next', pic: 'next', name: 'Whoever Comes Next', line: 'As if it had held its breath', has: s => heard(s, 'next'), clue: chapter('next', 'Find Maren’s last letter'), about: 'A story from the old road' },
  { id: 'sp-king', pic: 'small', name: 'The Hollow King', line: 'He was only ever small', has: s => !!best(s, 'a-king').time, clue: shade(4, 'Finish The Hollow King, in Shadows.'), about: 'Every lamp lit again' }
].map(made);
// A later ride or chapter can bring a card: the same words as above, and pic may be a painting of its own, (g, W, H, o) => {}. Add it at the end, so nothing moves.
const add = q => { if (!LIST.some(o => o.id === q.id)) LIST.push(made(q)); };
const PRIZES = [{ n: 3, key: 'sx3', kind: 'frame', id: 'storm', name: 'Storm border' }, { n: 6, key: 'sx6', kind: 'lamp', id: 'swallowed', name: 'Rescued light lantern' }];

const fresh = () => ({ finds: {} });
// [day, tenths of a second, lights, clean, scarf, lantern, rank]
const TOP = [1e5, 36000, 6, 1, 99, 99, 9], line = a => Array.isArray(a) && a.length === TOP.length && a.every((v, i) => Number.isInteger(v) && v >= 0 && v <= TOP[i]), okId = id => /^[a-z][\w-]{0,24}$/.test(id);
function mend(s) { const q = obj(s.finds) ? s.finds : {}, out = {}; for (const id of Object.keys(q).filter(id => okId(id) && line(q[id])).slice(0, 60)) out[id] = q[id]; s.finds = out; if (obj(s.taught) && s.taught.sx6 && Array.isArray(s.pods) && !s.pods.includes('swallowed')) s.pods.push('swallowed'); if (best(s, 'a-king').time && Array.isArray(s.pods) && !s.pods.includes('king')) s.pods.push('king'); return s; }
// Two phones' progress joined: both keep every card, and of two for the same card the earlier one stays.
function join(a, b) { mend(a); const q = mend({ finds: obj(b.finds) ? JSON.parse(JSON.stringify(b.finds)) : {} }).finds; for (const id in q) if (!a.finds[id] || q[id][0] < a.finds[id][0]) a.finds[id] = q[id]; return a; }
const got = s => LIST.filter(p => p.has(s)), count = s => got(s).length, next = n => PRIZES.find(p => p.n > n) || null;
const frames = s => PRIZES.filter(p => p.kind === 'frame' && s.taught && s.taught[p.key]).map(p => p.id);
// Cards nobody has been told about yet. told() says that they now have been.
const unseen = s => got(s).filter(p => !s.taught[p.id]), told = (s, list) => { for (const p of list) s.taught[p.id] = 1; };
function give(s) { const n = count(s), out = []; for (const p of PRIZES) { if (p.n > n) continue; if (p.kind === 'lamp' && !s.pods.includes(p.id)) { s.pods.push(p.id); if (!s.taught[p.key]) s.prize = p.id; } if (!s.taught[p.key]) out.push(p); s.taught[p.key] = 1; } return out; }

// After a ride that shows a card: what is new, and what it won.
function after(s) { const list = unseen(s), prizes = give(s); told(s, list); root.Album.x.store(); return { news: list.map(p => p.id), prizes, n: count(s), total: LIST.length }; }

// ---- the cards. r: the result of a ride. Which card it shows, or null for a ride that shows none.
const of = r => !r ? null : r.sym ? LIST.find(p => p.id === 'sp-orchard') || null : r.storm ? r.won && LIST[r.k] || null : r.shade ? r.n === 2 && r.got < 3 ? null : LIST.find(p => p.id === ['sp-first', 'sp-gather', 'sp-eater', 'sp-moon', 'sp-king'][r.n]) || null : null;
const wear = (a, s) => { const X = root.Album.x, T = root.Trails, look = a ? [a[4], (T.LAMPS[a[5]] || T.LAMPS[0]).id, a[6]] : [s.scarf, s.pod, s.storm ? s.storm.rank : 0]; return { cols: (X.scarves[look[0]] || X.scarves[0]).slice(1, 3), pod: look[1], coat: root.Storm ? root.Storm.look(Math.min(root.Storm.RANKS.length - 1, look[2])) : {} }; };
const paint = (p, o) => (g, W, H) => { const f = typeof p.pic === 'function' ? p.pic : root.SpecialArt[p.pic]; f(g, W, H, o); };
const facts = (p, time, more) => [p.about].concat(time ? [time.toFixed(1) + ' seconds'] : [], more || []);
const card = (r, s) => { const p = of(r); return p && { k: 'art', n: 0, x: 0, score: 0, special: p, art: paint(p, wear(null, s)), name: p.name, text: p.line, facts: facts(p, r.time) }; };
// After a ride: how it was, if that ride won the card. had: the cards that were there before it.
function keep(r, s, had) { const p = of(r), T = root.Trails; if (!p || s.finds[p.id] || had && had.has(p.id)) return; const a = [int(Math.floor(Date.now() / 864e5), TOP[0]), int(r.time * 10, TOP[1]), r.sym ? 0 : int(r.lights, 6), r.clean ? 1 : 0, int(s.scarf, 99), int(Math.max(0, T.LAMPS.findIndex(q => q.id === s.pod)), 99), int(s.storm && s.storm.rank, 9)]; s.finds[p.id] = a; }
// A card from the album, for postcard.js: the picture, and the numbers its stamps are made from.
function kept(p, s) { const a = s.finds[p.id], o = wear(a, s), r = a ? { time: a[1] / 10, lights: a[2], clean: !!a[3], now: [] } : { time: 0, lights: 0, now: [] }; return { r, day: a ? a[0] : 0, cols: o.cols, m: { k: 'art', art: paint(p, o), name: p.name, text: p.line, facts: facts(p, r.time) } }; }
const nearest = s => { const left = LIST.filter(p => !p.has(s)); return left.find(p => !/opens? after|^(Deliver|Find|Bring) | first[.,]/.test(p.clue(s))) || left[0]; };
const low = t => /^(The|Storm)/.test(t) ? t : t[0].toLowerCase() + t.slice(1);
const say = s => { const n = count(s), q = next(n), p = nearest(s); return `<b>${n} of ${LIST.length} special postcards.</b> ${q ? `${q.n - n} more to win the ${q.name}.` : p ? 'You have both prizes.' : 'You have them all, and both prizes.'}${p ? ' Next: ' + low(p.clue(s)) : ''}`; };
root.Special = { LIST, PRIZES, add, fresh, mend, join, got, count, next, frames, unseen, told, give, after, of, card, keep, kept, say };
})(typeof window === 'undefined' ? globalThis : window);
