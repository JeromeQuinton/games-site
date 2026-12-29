// The travelling cottage: how it is earned, who rides in it, and the ride itself. Rules only; loads in Node. Words come from cottage-words.js, pictures from art-cottage.js, the page and the noises from cottage-page.js.
(function (root) {
'use strict';
const C = root.Content, { min, max, hypot, floor, PI } = Math, QUEST = 'quest-the-empty-house';
const words = () => C.cottage || {}, people = () => words().people || [], person = id => people().find(p => p.id === id);
const REGION = { butterbank: { n: 1, level: 7, needs: {} }, reedwater: { n: 2, level: 12, needs: { 'quest-ferry-queue': true } }, orchard: { n: 3, level: 17, needs: { 'quest-ash-nursery': true } }, underbough: { n: 4, level: 22, needs: { 'quest-root-archive': true } } };
const ROOFS = ['straw', 'moss', 'rust', 'slate', 'plum', 'snow'], DOORS = ['plum', 'teal', 'red', 'gold', 'green', 'white'];
const OWN = ['putting-back', 'last-round', 'jar-of-pond', 'stand-back', 'one-leg-short', 'errors-omissions']; // each hero's own story hangs a picture on the wall

// ---- what is kept: save.cottage = { off: [passengers seen off, in order], rides, best, roof, door, told }. All of it may be missing.
const has = (save, c) => C.has(save.flags || {}, c), list = v => Array.isArray(v) ? v : [];
const whole = n => Number.isInteger(n) && n > 0 ? n : 0, kept = save => { const c = save.cottage; return c && typeof c === 'object' && !Array.isArray(c) ? { ...c, rides: whole(c.rides), best: whole(c.best) } : {}; };
const own = save => save.cottage = Object.assign(kept(save), { off: list(kept(save).off) });
const ready = save => !!(save.flags || {})[QUEST], gone = save => list(kept(save).off).filter(person);
const waiting = save => ready(save) ? people().filter(p => !gone(save).includes(p.id) && has(save, p.needs)) : [];
const places = save => Object.keys(REGION).filter(id => has(save, REGION[id].needs));
const title = save => { const n = list(words().names), id = (save.flags || {}).cottage; return (n.find(x => x.id === id) || n[0] || { name: 'The cottage' }).name; };
const paints = save => ({ roofs: ROOFS.slice(0, 2 + floor(gone(save).length / 2)), doors: DOORS.slice(0, 2 + floor((gone(save).length + 1) / 2)) });
const look = save => { const c = kept(save), p = paints(save); return { name: title(save), keeps: gone(save), roof: p.roofs.includes(c.roof) ? c.roof : ROOFS[0], door: p.doors.includes(c.door) ? c.door : DOORS[0], walls: OWN.filter(q => (save.flags || {})['quest-' + q]).length, true: gone(save).includes('alder') }; };
function paint(save, part, id) { if (paints(save)[part + 's'].includes(id)) own(save)[part] = id; }
function seenOff(save, who) { const c = own(save); if (!person(who) || c.off.includes(who)) return false; c.off.push(who); return true; }
function rode(save, over) { const c = own(save), best = over > (c.best || 0); c.rides = (c.rides || 0) + 1; if (best) c.best = over; return { over, best, was: c.best || 0 }; }
// A trip somebody can really take: whoever is waiting, or an old friend going round again, with one more for company.
function plan(save, t = {}) {
  const w = waiting(save), g = gone(save), p = w.find(q => q.id === t.who) || (g.includes(t.who) && person(t.who)) || w[0] || person(g[g.length - 1]); if (!p) return null;
  const fresh = !g.includes(p.id), open = places(save), to = fresh && open.includes(p.to) ? p.to : open.includes(t.to) ? t.to : open.includes(p.to) ? p.to : open[0], along = g.filter(q => q !== p.id);
  return { who: p.id, fresh, to, with: along.includes(t.with) ? t.with : t.with === '' ? '' : along.length ? along[(kept(save).rides || 0) % along.length] : '' };
}

// ---- the ride's own place: a room, a porch with nothing round it, and a stop that slides in at the end ----
const ROOM = { x0: 4, x1: 12, y0: 4, y1: 9 }, DECK = { x0: 13, x1: 24, y0: 3, y1: 10 }, STOP = { x0: 28, x1: 33, y0: 3, y1: 10 }, PLANK = [6, 7], WIDE = 34, TALL = 15;
const speech = (save, l) => list(l).filter(q => has(save, q[3])).map(q => q.slice(0, 3)), pick = (save, l, n) => { const a = speech(save, l); return a.length ? [a[n % a.length]] : []; }, mid = name => name.replace(/^The /, 'the '), pair = (a, b) => (words().pairs || {})[[a, b].sort().join('+')];
function build(save, trip) {
  const t = plan(save, trip) || { who: '', with: '', to: 'butterbank' }, p = person(t.who) || { id: '', name: '', look: 'passenger', ride: [] }, q = person(t.with), stop = (words().stops || {})[t.to] || { name: t.to }, n = kept(save).rides || 0, name = title(save);
  const M = Array.from({ length: TALL }, () => Array(WIDE).fill('W')), put = (b, c) => { for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) M[y][x] = c; };
  put({ x0: 0, x1: 13, y0: 0, y1: TALL - 1 }, 'x'); put(ROOM, '.'); put(DECK, '.'); for (let y = 3; y <= 10; y++) if (y < 6 || y > 8) M[y][13] = 'x'; put({ x0: 28, x1: WIDE - 1, y0: 0, y1: TALL - 1 }, 'x');
  const marks = { '@': { start: true }, b: { prop: 'fair-bell', name: '', use: 'Ring the bell', solid: true }, d: { door: 'village', name: 'Back to the village' }, S: { prop: 'way-out', name: '', far: true }, h: { enter: 1.4, then: [] } };
  const aboard = t.fresh ? speech(save, p.aboard) : pick(save, p.again, n), both = q && pair(p.id, q.id);
  M[7][8] = '@'; M[8][4] = 'd'; M[5][11] = 'b'; M[5][32] = 'S';
  if (p.id) { M[5][8] = 'P'; marks.P = { friend: figure(p), name: p.name, say: aboard, rider: p.id }; }
  if (q) { M[5][6] = 'Q'; marks.Q = { friend: figure(q), name: q.name, say: both ? [] : pick(save, q.again, n + 1), rider: q.id }; }
  if (t.fresh) { M[8][30] = 'c'; marks.c = { chest: 'big', far: true }; }
  // something to notice about the house itself, for whoever looks round the room: a different one each time
  const notes = list(gone(save).includes('alder') ? words().houseAfter : words().house).filter(l => has(save, l[1])).map(l => l[0]); if (notes.length) marks.h.then = [{ do: 'say', lines: [['', notes[n % notes.length]]] }], M[5][4] = 'h';
  const theirs = mid(p.name || 'your friend'), ride = { region: t.to, at: 'parked', go: 0, v: 0, stop: 99, lane: null, look: look(save), trip: t, t: 0, over: 0, wave: 0, first: !n };
  return { id: 'cottage', name, wide: true, ride, theme: t.to, level: max(REGION[t.to].level, save.level || 1), music: t.to === 'orchard' || t.to === 'underbough' || t.to === 'reedwater' ? t.to : 'butterbank', road: false, seed: 9, map: M.map(r => r.join('')), marks,
    goals: [{ do: 'use', at: 'b', text: 'Ring the bell to set off' }, { do: 'ride', text: `Keep them off the porch` }, { do: 'escort', at: 'P', to: 'S', text: `Walk ${theirs} to the signpost` }],
    events: [{ on: 'goal:2', then: [{ do: 'say', lines: t.fresh ? speech(save, p.arrive) : pick(save, p.again, n + 3) }] }], done: [stop.name || name, ''], stopLine: stop.line || '' };
}
const figure = p => { const all = root.Art && root.Art.units ? root.Art.units() : null; return !all || all.includes(p.look) ? p.look : all.includes(p.id) ? p.id : 'passenger'; };
let trip = null;
Object.defineProperty(C.areas, 'cottage', { get: () => build(root.Game ? root.Game.save : { flags: {}, level: 7 }, trip || undefined), enumerable: false, configurable: true });

// ---- who leaps aboard, wave by wave. Light ones first, because they fly furthest. ----
const CREW = {
  butterbank: [['mite', 'mite', 'mite', 'husk'], ['husk', 'husk', 'mite', 'mite'], ['spitter', 'husk', 'husk', 'mite', 'mite'], ['husk', 'mite', 'mite', 'mite']],
  reedwater: [['eel', 'eel', 'eel'], ['spitter', 'eel', 'eel', 'husk'], ['jumper', 'eel', 'eel', 'mite', 'mite'], ['eel', 'eel', 'husk', 'husk']],
  orchard: [['finch', 'finch', 'clinker'], ['clinker', 'clinker', 'moth', 'moth'], ['finch', 'wasp', 'moth', 'moth', 'clinker'], ['clinker', 'finch', 'finch', 'moth']],
  underbough: [['blank', 'blank', 'spore'], ['clerk', 'clerk', 'blank', 'blank'], ['clerk', 'spore', 'spore', 'blank', 'blank'], ['blank', 'blank', 'clerk', 'clerk']],
}, BOSS = { butterbank: 'husk', reedwater: 'eel', orchard: 'finch', underbough: 'blank' };
const SPEED = 8, LANE = { warn: 1.25, sweep: .75, h: 2 };
function leap(W, H, type, boss, wait) {
  const L = H.lead(W); let x = 19, y = 6.5; for (let i = 0; i < 14; i++) { x = DECK.x0 + 2.2 + W.rng() * (DECK.x1 - DECK.x0 - 2.6); y = DECK.y0 + .9 + W.rng() * (DECK.y1 - DECK.y0 - .9); if (hypot(x - L.x, y - L.y) > 2.2) break; }
  const side = W.rng(), from = side < .4 ? { x: x + 3, y: DECK.y0 - 3 } : side < .8 ? { x: x + 3, y: DECK.y1 + 4 } : { x: DECK.x1 + 5, y };
  H.later(W, wait, () => { W.things.push({ kind: 'road', look: 'aboard', type, boss, from, to: { x, y }, x: from.x, y: from.y, z: 0, T: .75, t: 0, m: {}, hit: 0, r: 0 }); H.say(W, 'cottage', { do: 'leap', x, y }); });
  W.ride.coming++;
}
function land(W, H, t) { t.gone = true; W.things = W.things.filter(q => q !== t); W.ride.coming--; const f = H.foe(W, t.type, t.to.x, t.to.y); f.awake = true; f.rest = .45; if (t.boss) H.elite(W, f, t.boss); H.say(W, 'cottage', { do: 'land', x: f.x, y: f.y, big: !!t.boss }); }
function wave(W, H) { const R = W.ride, l = CREW[R.region][R.wave], last = R.wave === R.waves - 1; R.wave++; R.waveT = 0; l.forEach((type, i) => leap(W, H, type, null, i * .35)); if (last && !R.first) leap(W, H, BOSS[R.region], ['quick', 'frosted', 'burning', 'magnetic'][floor(W.rng() * 4)], l.length * .35 + .3); H.say(W, 'cottage', { do: 'wave', n: R.wave, of: R.waves, last: last && !R.first }); }
// Something low sweeps the porch along the row you stand in, after a red band has shown where. Anything light goes over the side.
function lane(W, H, dt) {
  const R = W.ride, l = R.lane; if (!l) { if (R.at !== 'riding' || R.wave < 2 || W.over || (R.laneT -= dt) > 0) return; const L = H.lead(W); if (L.x < DECK.x0) { R.laneT = 1; return; } R.lane = { y: min(DECK.y1 - .1, max(DECK.y0 + 1.1, L.y)), h: LANE.h, k: 0, live: false, x: DECK.x1 + 3, t: 0, hit: new Set }; H.say(W, 'cottage', { do: 'lane', x: DECK.x1, y: R.lane.y }); return; }
  l.t += dt; l.k = min(1, l.t / LANE.warn); if (l.t < LANE.warn) return; if (!l.live) { l.live = true; H.say(W, 'cottage', { do: 'sweep', x: DECK.x1, y: l.y }); }
  const was = l.x; l.x = DECK.x1 + 1.5 - (l.t - LANE.warn) / LANE.sweep * (DECK.x1 - DECK.x0 + 2); if (l.x < DECK.x0 - .5) { R.lane = null; R.laneT = 6.5 + W.rng() * 4; return; }
  for (const u of [...W.units]) if (!u.dead && !u.down && !l.hit.has(u) && u.x >= DECK.x0 && u.x <= was + .3 && u.x >= l.x - .3 && Math.abs(u.y - l.y) < l.h / 2 + u.r * .5) { l.hit.add(u);
    if (u.side === 'hero') { if (u.dash > 0) { H.say(W, 'missed', { u, x: u.x, y: u.y }); continue; } if (H.hurt(W, u, 6 * W.scale * W.mods.dmg * (u.id === W.lead ? 1 : .5), null, {}) !== false) u.kx -= 7; }
    else { H.hurt(W, u, u.max * (u.elite ? .12 : .35), H.lead(W), { heavy: true, full: true }); if (!u.dead) { H.shove(W, u, u.y < (DECK.y0 + DECK.y1 + 1) / 2 ? -PI / 2 - .3 : PI / 2 + .3, 15, H.lead(W)); H.stun(W, u, .6); } } }
}
const TALK = 7.5;
function talk(W, H, dt) { // passengers and friends talk while it goes, one at a time
  const R = W.ride; if ((R.talkT -= dt) > 0 || W.over) return; R.talkT = TALK; const p = person(R.trip.who), q = person(R.trip.with), at = c => W.things.find(t => t.c === c), n = R.said = (R.said || 0) + 1; let who = '', text = '', u = null;
  const both = p && q && pair(p.id, q.id); if (both && R.line < both.length) { const [w, s] = both[R.line++]; who = w; text = s; u = at(w === p.id ? 'P' : 'Q') || W.units.find(h => h.id === w); R.talkT = 3.4; }
  else if (n % 3 === 0) { const h = H.standing(W).filter(h => h.id !== W.lead), l = h.length && (words().heroes || {})[h[n % h.length].id]; if (l && l.length) { u = h[n % h.length]; who = u.id; text = l[floor(W.rng() * l.length)]; } }
  if (!text && p && p.ride && p.ride.length) { u = at('P'); who = p.id; const l = p.ride; let i = floor(W.rng() * l.length); if (i === R.lastLine) i = (i + 1) % l.length; R.lastLine = i; text = l[i]; }
  if (u && text) H.say(W, 'roadsay', { u, who, text });
}
function begin(W) { return W.ride = Object.assign(W.area.ride, { coming: 0, waves: W.area.ride.first ? 3 : 4, waveT: 0, laneT: 3, talkT: 5, line: 0, strideT: 0 }); }
const nextGoal = (W, H) => { const i = W.goal++; H.say(W, 'goaldone', { g: W.goals[i], next: W.goals[W.goal] }); };
function step(W, H, dt) {
  const R = W.ride || begin(W), door = W.things.find(t => t.kind === 'door'); R.t += dt;
  if (R.at === 'parked') { if (W.goal > 0) { R.at = 'riding'; R.t = 0; if (door) door.gone = true; H.say(W, 'cottage', { do: 'go' }); } return; }
  if (R.at === 'arrived') { if (W.done && !R.off) { R.off = true; for (const t of W.things) if (t.kind === 'friend') t.walk = false; H.say(W, 'cottage', { do: 'off', who: R.trip.who, over: R.over }); } return; }
  // moving
  const to = R.at === 'slowing' ? min(1, max(.14, R.stop / 7)) : 1; R.v += (to - R.v) * min(1, dt * (R.at === 'slowing' ? 5 : 1.3)); R.go += R.v * SPEED * dt; R.strideT -= dt * R.v; if (R.strideT <= 0) { R.strideT = .34; H.say(W, 'cottage', { do: 'stride', v: R.v, n: R.stride = (R.stride || 0) + 1 }); }
  for (const t of W.things.filter(t => t.look === 'aboard')) { t.t = max(t.t, 0); const k = min(1, t.t / t.T); t.x = t.from.x + (t.to.x - t.from.x) * k; t.y = t.from.y + (t.to.y - t.from.y) * k; t.z = Math.sin(k * PI) * 2.6; if (k >= 1) land(W, H, t); }
  // Boots on a moving porch: anything light that is knocked towards an edge goes further than it would on grass.
  for (const f of W.foes) { const k = hypot(f.kx, f.ky); if (k > 2.4 && !f.heavy && !(f.thrown > W.t)) { f.thrown = W.t + .45; const m = f.elite ? 1.25 : 1.9; f.kx *= m; f.ky *= m; } }
  lane(W, H, dt);
  if (R.at === 'riding') { talk(W, H, dt); if (W.over) return; R.waveT += dt; const left = W.foes.length + R.coming;
    if (!R.wave) { if (R.t > 2.2) wave(W, H); } else if (R.wave < R.waves) { if (left < 2 && R.waveT > 2.5 || R.waveT > 17) wave(W, H); }
    else { if (R.waveT > 45) for (const f of [...W.foes]) { f.dead = true; f.gone = .4; H.say(W, 'washed', { x: f.x, y: f.y }); } if (R.waveT > 45) W.foes = []; if (!W.foes.length && !R.coming && !R.lane) { R.at = 'slowing'; R.stop = 13; H.say(W, 'cottage', { do: 'near', line: W.area.stopLine }); } }
    W.task = R.wave && R.wave <= R.waves ? `Keep them off the porch. Wave ${R.wave} of ${R.waves}` : ''; if (R.task !== W.task) { R.task = W.task; H.say(W, 'task', {}); } return; }
  R.stop = max(0, R.stop - R.v * SPEED * dt); if (R.stop > 0) return;
  R.at = 'arrived'; R.v = 0; W.task = ''; for (const y of PLANK) for (let x = DECK.x1 + 1; x < STOP.x0; x++) W.map[y][x] = '.'; for (let y = STOP.y0; y <= STOP.y1; y++) for (let x = STOP.x0; x <= STOP.x1 - 0; x++) W.map[y][x] = '.';
  for (const t of W.things) if (t.kind === 'friend' && t.c === 'P') t.said = true; const L = W.things.find(t => t.kind === 'door'); if (L) L.gone = true; W.back = { x: 23, y: 6.5 }; H.say(W, 'cottage', { do: 'arrive' }); nextGoal(W, H);
}
// Over the edge: counted for the best ride.
function over(W) { if (W.ride) return ++W.ride.over; return 0; }

// ---- earning it: a clearing, a door banging, and something small that would like not to be pulled about ----
function clearing() {
  const save = root.Game ? root.Game.save : { flags: {} }, w = 44, h = 15, M = Array.from({ length: h }, () => Array(w).fill('T')), road = x => 7 + Math.round(1.6 * Math.sin(x / 5));
  for (let x = 2; x < w - 2; x++) { const y = road(x), r = x > 8 && x < 19 ? 5 : x > 25 && x < 33 ? 4 : 3; for (let j = max(1, y - r); j <= min(h - 2, y + r); j++) M[j][x] = '.'; for (const j of [y, y + 1]) M[j][x] = 'p'; }
  const marks = { '@': { start: true }, H: { friend: 'little-house', name: 'The little house', say: [] }, m: { pack: ['mite', 'mite'] }, k: { pack: ['husk', 'mite'] }, j: { pack: ['spitter', 'husk'] }, a: { enter: 2.6, from: 1, then: [{ do: 'spawn', at: 'A', pack: ['husk', 'mite', 'mite'] }, { do: 'say', lines: [['', 'Something has hold of the doorknob again.']] }] }, A: {}, e: { enter: 2.6, from: 1, then: [{ do: 'spawn', at: 'E', pack: [], elite: 'crust', trait: 'quick' }, { do: 'spawn', at: 'E', pack: ['husk', 'mite', 'mite'] }, { do: 'say', lines: [['', 'Somebody bigger wants the doorknob.']] }] }, E: {}, Z: { prop: 'way-out', name: '' }, w: { crate: 'water-barrel' }, o: { crate: 'oil-barrel' }, l: { lantern: 'empty-house-1', name: 'Clearing lamp' }, L: { lantern: 'empty-house-2', name: 'Lane lamp' }, c: { chest: 'small' } }, put = (c, x, y) => { M[y][x] = c; };
  put('@', 3, road(3)); put('H', 14, road(14)); put('m', 12, road(12) - 2); put('k', 16, road(16) + 2); put('m', 17, road(17) - 2); put('j', 20, road(20) + 1); put('k', 13, road(13) + 3); put('w', 11, road(11) + 3); put('o', 18, road(18) + 3); put('l', 9, road(9) - 2); put('a', 24, road(24)); put('A', 28, road(28)); put('L', 27, road(27) - 3); put('c', 30, road(30) + 3); put('e', 34, road(34)); put('E', 38, road(38)); put('Z', 41, road(41));
  return { id: 'empty-house', name: 'The Empty House', wide: true, theme: 'butterbank', level: 7, music: 'butterbank', road: false, seed: 23, map: M.map(r => r.join('')), marks, house: look(save),
    goals: [{ do: 'beat', count: 10, text: 'See off whatever is pulling at the little house' }, { do: 'escort', at: 'H', to: 'Z', text: 'Lead the little house down the lane' }],
    events: [{ on: 'goal:0', then: [{ do: 'say', lines: [['', 'The door opens a crack. There’s nobody in.'], ['', 'It would like to come with you, if that’s all right.']] }] }, { on: 'goal:1', then: [{ do: 'say', lines: [['', 'It wipes its step, and waits to be asked.']] }] }] };
}
Object.defineProperty(C.areas, 'empty-house', { get: clearing, enumerable: false, configurable: true });
C.quest({ id: 'the-empty-house', chapter: 1, order: 5.5, optional: true, own: 'the-cottage', name: 'The Empty House', prize: 'A cottage that walks', blurb: 'A door is banging in the woods, and nobody is at home to shut it.', map: { x: .58, y: .8 }, needs: { 'quest-millrace': true }, steps: [{ scene: 'empty-house-found' }, { area: 'empty-house' }, { scene: 'empty-house-name' }] });

root.Cottage = Object.assign(root.Cottage || {}, { QUEST, REGION, ROOFS, DOORS, DECK, ROOM, STOP, CREW, ready, waiting, gone, places, paints, paint, look, title, person, plan, seenOff, rode, build, step, over, kept });
Object.defineProperty(root.Cottage, 'trip', { get: () => trip, set: t => { trip = t; }, configurable: true }); // on its own: Object.assign copies what a getter gives and drops the setter, and then every choice of passenger is ignored
if (typeof module !== 'undefined') module.exports = root.Cottage;
})(typeof window === 'undefined' ? globalThis : window);
