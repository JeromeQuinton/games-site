// Two more tabs for the village: the wanted posters on the notice board, and the field guide at the inn.
// The rules at the top load in Node. Nothing here gives anything away: catching, counting and prizes are done elsewhere.
(function (root) {
'use strict';
const C = () => root.Content || {}, obj = x => x && typeof x === 'object' ? x : {}, count = x => { const n = Math.floor(+x); return n > 0 && isFinite(n) ? n : 0; };
const flag = (save, id) => !!obj(save.flags)['quest-' + id], has = (save, cond) => !cond || !C().has || C().has(obj(save.flags), cond);
const PASSING = ['deep', 'remembered', 'fair', 'epilogue', 'yard', 'trial']; // areas made up as they are needed, which are nobody's home
const quests = () => Object.values(obj(C().quests)).sort((a, b) => a.chapter - b.chapter || a.order - b.order);

// ---- where the player has been: anywhere the game has kept something about, and every place a finished (or half-finished) quest went through.
function visited(save) {
  const been = new Set(Object.keys(obj(save.areas))), now = obj(save.quest);
  for (const q of quests()) (q.steps || []).forEach((st, i) => { if (st.area && has(save, st.if) && (flag(save, q.id) || (now.id === q.id && i <= count(now.step)))) been.add(st.area); });
  return been;
}
const areaName = id => (obj(C().areas)[id] || {}).name || '';

// ---- wanted
function posters() {
  const w = C().wanted; if (!w || typeof w !== 'object') return [];
  return (Array.isArray(w) ? w : Object.entries(w).map(([id, x]) => ({ id, ...obj(x) }))).filter(x => x && x.id).map(x => ({ ...x, areas: [].concat(x.areas || []) }));
}
const known = (save, been = visited(save)) => posters().filter(w => w.areas.some(a => been.has(a)));
const caught = (save, id) => count(obj(save.wanted)[id]);
const unseen = save => { const l = obj(save.village).seenWanted, old = Array.isArray(l) ? l : []; return known(save).map(w => w.id).filter(id => !old.includes(id)); };
const sawWanted = save => { const now = unseen(save); if (!now.length) return now; if (!save.village || typeof save.village !== 'object') save.village = {}; const v = save.village; v.seenWanted = [...(Array.isArray(v.seenWanted) ? v.seenWanted : []), ...now]; return now; };
// Every third first catch gives an ornament. at: how many towards the next. more: whether there are enough left to reach it.
const EACH = 3;
const LAST = 9; // the green has three ornaments for this, at three, six and nine
// The rules know a twist by one word; anything longer is already a sentence.
const TWIST = { quick: 'Much faster than it looks.', burning: 'Whoever it hits catches fire.', frosted: 'Whoever it hits gets very cold.', splitting: 'Comes apart, and the bits carry on.', shielded: 'Only feels half of every hit.', magnetic: 'Pulls you in from a long way off.' }, twist = q => TWIST[q] || (/ /.test(q || '') ? q : ''), notice = t => (t || '').replace(/^Wanted: (.)/i, (_, c) => c.toUpperCase());
function ornament(save) { const all = posters(), n = all.filter(w => caught(save, w.id)).length, at = n % EACH; return { caught: n, all: all.length, at, of: EACH, more: all.length - n >= EACH - at && n < LAST }; }
const ornamentLine = o => o.all && o.caught >= o.all ? 'Every one of them caught.' : o.more ? (o.at || !o.caught ? '' : o.caught + ' caught. ') + o.at + ' of ' + o.of + ' to the next ornament' : 'Every ornament is on the green.';
function haunts(save, w) { const been = visited(save), here = w.areas.filter(a => been.has(a)).map(areaName).filter(Boolean).map(n => n.replace(/^The /, '')), on = w.areas.some(a => !been.has(a)); return here.length ? here.join(', ') + (on ? ', and further on' : '') : 'Further along the road'; }
// The poster names places; the board lists outings. So the line beside it says which outing to go on.
function trips(save, w) { const been = visited(save), all = quests().filter(q => (q.steps || []).some(st => st.area && w.areas.includes(st.area) && been.has(st.area))), main = all.filter(q => !q.optional); return (main.length ? main : all).slice(0, 2).map(q => q.name).join(' or '); }
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';

// ---- the field guide. A page for everything that lives somewhere on the road, in the order you would come across it.
const KINDS = ['pack', 'elite', 'champion', 'guardian'], ENOUGH = 10, FEW = 3;
function roster() {
  const foes = obj(C().foes), areas = obj(C().areas), order = [], chapter = {}, out = new Map();
  for (const q of quests()) for (const st of q.steps || []) if (st.area && !order.includes(st.area)) { order.push(st.area); chapter[st.area] = q.chapter; }
  for (const a of Object.keys(areas)) if (!order.includes(a)) order.push(a);
  for (const a of order) if (!PASSING.includes(a)) for (const m of Object.values(obj((areas[a] || {}).marks))) for (const k of KINDS) for (const id of [].concat((m && m[k]) || [])) {
    if (!foes[id]) continue; if (!out.has(id)) out.set(id, { id, foe: foes[id], areas: [], chapter: chapter[a] || 0 });
    const f = out.get(id); if (!f.areas.includes(a)) f.areas.push(a); if (k === 'guardian') f.guardian = true; if (k !== 'champion') f.common = true;
  }
  return [...out.values()].sort((a, b) => (a.chapter || 99) - (b.chapter || 99));
}
function calmedGuard(save, id) {
  const R = root.VillageRules; if ((Array.isArray(save.trophies) ? save.trophies : []).includes(id)) return true;
  if (R && R.guardians) try { return R.guardians(save, R.progress(save, quests())).some(g => g.id === id); } catch (e) { /* an odd save */ } return false;
}
// What the guide knows about one foe. trick is only there once it has been earned.
function page(save, f) {
  const done = !!f.guardian && calmedGuard(save, f.id), calmed = Math.max(count(obj(save.met)[f.id]), done ? 1 : 0), g = obj(obj(C().guide)[f.id]), enough = f.common ? ENOUGH : FEW, open = f.guardian ? calmed > 0 : calmed >= enough;
  return { id: f.id, met: calmed > 0 || !!obj(save.seen)['foe-' + f.id], calmed, name: f.foe.name || f.id, blurb: f.foe.blurb || '', habit: g.habit || '', trick: open ? g.trick || '' : '', wait: open || !g.trick ? '' : f.guardian ? 'Its trick: calm it first' : 'Its trick: ' + calmed + ' of ' + enough + ' calmed' };
}
function lives(save, f) { const been = visited(save), at = f.areas.find(a => been.has(a) && areaName(a)); return at ? 'One lives near ' + areaName(at).replace(/^The /, 'the ') + '.' : 'Further along the road.'; }
// In groups by chapter. Roads nobody has walked yet share one heading, so no names are given away.
function guide(save) {
  const been = visited(save), all = roster().map(f => ({ ...f, ...page(save, f) })), groups = [];
  for (const f of all) { const walked = f.met || all.some(x => x.chapter === f.chapter && (x.met || x.areas.some(a => been.has(a)))), name = (walked && (obj(C().chapters)[f.chapter] || {}).name) || 'Further along the road', g = groups.find(x => x.name === name); if (g) g.list.push(f); else groups.push({ name, list: [f] }); }
  return { all, groups, met: all.filter(f => f.met).length };
}
// ---- the other page of the guide: the surprises on the road. A picture and a line for each one met, a question mark and where to look for the rest.
const surprises = save => { const R = root.Road, words = obj(C().surprises), l = R && R.met ? R.met(save) : []; return (R && R.met ? R.KINDS : []).filter(k => words[k]).map(k => ({ id: 'road:' + k, met: l.includes(k), ...words[k] })); };
root.VillageFinds = { surprises, visited, posters, known, caught, unseen, sawWanted, ornament, ornamentLine, haunts, times, roster, page, lives, guide };

// ---- pictures. Each foe is drawn once, trimmed and kept, then stamped wherever it is needed.
const SIZE = 260, kept = {};
const prop = (name, o, s = 1, x = .5, y = .8) => (g, S) => root.Art.prop(g, name, S * x, S * y, S * .34 * s, { t: .4, ...o }), actor = (name, o, x = .5, y = .8, s = 1) => (g, S) => root.Art.actor(g, name, S * x, S * y, S * .36 * s, { t: .4, act: 'idle', face: 1, p: 0, ...o }), several = (...l) => (g, S) => l.forEach(f => f(g, S));
const SCENE = { cart: prop('pie-cart'), ducks: several(actor('duckling', {}, .36, .7), actor('duckling', { t: 1 }, .62, .71), actor('duckling', { t: 2 }, .48, .83)), hat: prop('hat'), knight: actor('knight'), star: prop('star', { k: 1 }), wash: several(prop('washing', { i: 0 }, 1, .34, .62), prop('washing', { i: 2 }, 1, .52, .76), prop('washing', { i: 3 }, 1, .7, .6)), toll: actor('toller'), race: actor('racer'), hiccups: prop('hiccup-house', { calm: true }, .8), gnome: prop('gnome', { look: 1, pose: 1, calm: true }), cloud: prop('fallen-cloud', { calm: true }), wool: prop('undone-sheep', { k: .55, calm: true }) };
const scene = id => /^road:/.test(id) && SCENE[id.slice(5)];
const figure = id => { if (scene(id)) return root.Art && root.Art.prop && root.Art.actor ? id : ''; const art = root.Art, all = art && art.units ? art.units() : [], f = obj(C().foes)[id] || {}; return [id, f.art].find(x => all.includes(x)) || ''; };
function still(id, dark) {
  const type = figure(id), key = type + (dark ? ':dark' : ''); if (kept[key] !== undefined) return kept[key]; if (!type) return kept[key] = null;
  if (dark) { const src = still(id); if (!src) return kept[key] = null; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = src.width; c.height = src.height; g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0B1E20'; g.fillRect(0, 0, c.width, c.height); return kept[key] = c; }
  try {
    const big = document.createElement('canvas'), g = big.getContext('2d', { willReadFrequently: true }), S = 480; big.width = big.height = S; if (scene(id)) scene(id)(g, S); else root.Art.unit(g, type, S / 2, S * .8, S * .42, { t: 0, pose: 'idle', mood: 'calm' });
    const I = g.getImageData(0, 0, S, S), d = I.data; if (scene(id)) { for (let i = 3; i < d.length; i += 4) if (d[i] < 131) d[i] = 0; g.putImageData(I, 0, 0); /* a glow or a shadow would show where it was cut off */ } let x0 = S, y0 = S, x1 = 0, y1 = 0; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 130) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0) return kept[key] = null; const w = x1 - x0 + 5, h = y1 - y0 + 5, z = Math.min(1, SIZE / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.ceil(w * z); c.height = Math.ceil(h * z); c.getContext('2d').drawImage(big, x0 - 2, y0 - 2, w, h, 0, 0, c.width, c.height); return kept[key] = c;
  } catch (e) { console.error(e); return kept[key] = null; }
}
function likeness(kit, id, size, dark) {
  return kit.pic(size, (g, s) => { const p = id && still(id, dark); if (p) { const z = s / Math.max(p.width, p.height); g.imageSmoothingQuality = 'high'; g.drawImage(p, (s - p.width * z) / 2, (s - p.height * z) / 2, p.width * z, p.height * z); }
    if (!p || dark) { g.fillStyle = dark ? '#D9D2BA' : '#8A6A48'; g.font = '700 ' + Math.round(s * (p ? .4 : .7)) + 'px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', s / 2, s * .54); } });
}
// A page full of new pictures would hold up the tap that asked for it, so they arrive two a frame.
const due = [], arrive = () => { for (let n = 0; n < 2 && due.length; ) { const [c, f] = due.shift(); if (c.isConnected) { f(); n++; } } if (due.length) requestAnimationFrame(arrive); };
function soon(kit, id, size, dark) {
  const type = figure(id); if (!type || kept[type + (dark ? ':dark' : '')] !== undefined) return likeness(kit, id, size, dark);
  let f, idle = !due.length; const c = kit.pic(size, (g, s) => { f = () => likeness({ pic: (z, draw) => draw(g, s) }, id, size, dark); }); due.push([c, f]); if (idle) requestAnimationFrame(arrive); return c;
}
// The left page never spills: if the words are long it drops to smaller text, then lets go of what matters least.
function fitted(el) { const fit = () => { for (const k of ['tight', 'tighter', 'tightest']) if (el.isConnected && el.scrollHeight > el.clientHeight + 1) el.classList.add(k); }; requestAnimationFrame(fit); return el; }

// ---- the tabs
let shown = '', fresh = [], read = '', leaf = '', looked = '';
const wanted = {
  id: 'wanted', name: 'Wanted', show: k => posters().length > 0 && known(k.S()).length > 0, dot: k => unseen(k.S()).length > 0,
  fill(k) {
    const { h, btn } = k, s = k.S(), news = sawWanted(s); if (news.length) fresh = news; const all = posters(), here = known(s).map(w => w.id), now = all.find(w => w.id === shown) || all.find(w => fresh.includes(w.id)) || all.find(w => here.includes(w.id) && !caught(s, w.id)) || all.find(w => here.includes(w.id)), on = here.includes(now.id), n = on ? caught(s, now.id) : 0, o = ornament(s), foe = obj(C().foes)[now.foe] || {};
    const paper = h('div', { cls: 'vf-paper' + (on ? '' : ' blank') }, h('b', { cls: 'vf-head' }, on ? 'WANTED' : 'NOT YET'), h('div', { cls: 'vf-pic' }, on ? likeness(k, now.foe, k.low ? 66 : k.H < 380 ? 84 : 100) : h('i', { cls: 'vf-none' }), n ? h('b', { cls: 'vf-stamp' }, 'Caught') : null), h('div', { cls: 'vf-words' }, h('h3', {}, on ? now.name || foe.name || 'Somebody' : 'Not from round here'), on && now.poster ? h('p', { cls: n ? 'vf-spare' : '' }, notice(now.poster)) : !on ? h('p', {}, 'Nobody has put a face to it.') : null, n ? h('p', { cls: 'vf-times' }, 'Caught ' + times(n) + '.') : null), n && now.beaten ? h('p', { cls: 'vf-said' }, now.beaten) : null);
    const left = fitted(h('div', { cls: 'vf-page' }, paper, on && twist(now.quirk) ? h('p', { cls: 'vl-told' }, twist(now.quirk)) : null, on && now.poster && !n ? null : h('p', { cls: 'vl-told soft' }, on ? 'Seen: ' + haunts(s, now) : 'Further along the road.')));
    const pips = h('span', { cls: 'vf-pips', 'aria-hidden': 'true' }, Array.from({ length: o.of }, (_, i) => h('i', { cls: i < o.at || o.caught >= o.all ? 'on' : '' })));
    return k.two([left], [h('div', { cls: 'vf-prize' }, h('p', {}, on && !n && trips(s, now) ? `Go back to ${trips(s, now)} to look. A first catch drops something rare.` : 'Go back to a finished outing to look. A first catch drops something rare.'), h('p', { cls: 'vf-count' }, pips, ornamentLine(o))),
      h('div', { cls: 'vl-hung vf-posters' }, all.map(w => { const ok = here.includes(w.id), c = ok && caught(s, w.id), isNew = fresh.includes(w.id) && !c; return btn('', [ok ? likeness(k, w.foe, 48) : null, c ? h('em', {}, '✓') : isNew ? h('em', { cls: 'new' }, '!') : null], () => { shown = w.id; fresh = fresh.filter(x => x !== w.id); k.board('wanted'); }, { cls: ok ? '' : 'blank', 'aria-label': ok ? (w.name || (obj(C().foes)[w.foe] || {}).name || 'Somebody') + (c ? ', caught' : isNew ? ', new' : '') : 'Not from round here', 'aria-pressed': String(w === now) }); }))]);
  }
};
const book = {
  id: 'guide', name: 'Guide', show: k => { const g = C().guide; return !!g && typeof g === 'object' && guide(k.S()).met > 0; },
  fill(k) {
    const { h, btn } = k, s = k.S(), odd = surprises(s), found = odd.filter(x => x.met).length, turn = odd.length && (found || s.outings > 0) ? h('div', { cls: 'vf-leaves' }, [['', 'Creatures'], ['road', 'Surprises ' + found + '/' + odd.length]].map(([id, name]) => btn('', name, () => { leaf = id; k.inn('guide'); }, { 'aria-pressed': String(leaf === id), 'aria-label': id ? 'Surprises, ' + found + ' of ' + odd.length + ' met' : name }))) : null;
    if (leaf && turn) return this.road(k, odd, found, turn);
    const g = guide(s), spots = C().clearings ? C().clearings(s) : [], rest = root.Nooks ? root.Nooks.found(s) : { list: [], of: 0 }, sat = rest.list.find(n => 'nook-' + n.id === read), unsat = read === 'nook-' && rest.list.length > 0 && rest.list.length < rest.of, spot = spots.find(p => p.id === read), now = g.all.find(f => f.id === read) || g.all.find(f => f.met) || g.all[0], z = k.low ? 62 : 92;
    const left = sat ? fitted(h('div', { cls: 'vf-page' }, h('div', { cls: 'vf-who' }, h('div', { cls: 'vl-frame' }, k.pic(z, (c, q) => root.ArtNooks.small(c, q, sat.id))), h('div', {}, h('h3', { cls: 'vl-named' }, sat.name), h('p', { cls: 'vl-told soft' }, 'By a tall lamp in the Deep Wood'))), h('p', { cls: 'vl-told' }, sat.note), h('p', { cls: 'vl-told' }, sat.times === 1 ? 'You’ve rested here once.' : 'You’ve rested here ' + sat.times + ' times.'))) : unsat ? fitted(h('div', { cls: 'vf-page' }, h('h3', { cls: 'vl-named' }, 'Not found yet'), h('p', { cls: 'vl-told' }, 'There’s a place to rest by every tall lamp in the Deep Wood.'), rest.low && h('p', { cls: 'vl-told' }, 'Some are only found past depth ' + root.Nooks.DEEP + '.'))) : spot ? fitted(h('div', { cls: 'vf-page' }, h('div', { cls: 'vf-who' }, h('div', { cls: 'vl-frame' }, k.pic(z, (c, q) => C().clearingPic(c, q, spot.secret))), h('div', {}, h('h3', { cls: 'vl-named' }, spot.name), h('p', { cls: 'vl-told soft' }, spot.area))), ...spot.say.map(([who, text]) => h('p', { cls: 'vl-told' }, who ? h('b', {}, (obj(obj(C().heroes)[who]).name || who) + ' ') : null, text)))) : fitted(h('div', { cls: 'vf-page' }, h('div', { cls: 'vf-who' }, h('div', { cls: 'vl-frame' + (now.met ? '' : ' vf-dim') }, likeness(k, now.id, z, !now.met)), h('div', {}, h('h3', { cls: 'vl-named' }, now.met ? now.name : 'Not met yet'), h('p', { cls: 'vl-told soft' }, now.met ? 'Calmed: ' + now.calmed : lives(s, now)))),
      ...(now.met ? [now.blurb && h('p', { cls: 'vl-told vf-blurb' }, now.blurb), now.habit && h('p', { cls: 'vl-told' }, now.habit), now.trick ? h('p', { cls: 'vf-trick' }, h('b', {}, 'Its trick '), now.trick) : now.wait && h('p', { cls: 'vf-trick wait' }, now.wait)].filter(Boolean) : [])));
    return k.two([left], [turn, h('p', { cls: 'vf-tally' }, g.met + ' of ' + g.all.length + ' met'), ...g.groups.flatMap(x => [k.label(x.name), h('div', { cls: 'vf-book' }, x.list.map(f => btn('', soon(k, f.id, 46, !f.met), () => { read = f.id; k.inn('guide'); }, { cls: f.met ? '' : 'dark', 'aria-label': f.met ? f.name : 'Not met yet', 'aria-pressed': String(f === now && !spot && !sat && !unsat) })))]), ...(spots.length ? [k.label('Hidden clearings found'), h('div', { cls: 'vf-book' }, spots.map(p => btn('', k.pic(46, (c, q) => C().clearingPic(c, q, p.secret)), () => { read = p.id; k.inn('guide'); }, { 'aria-label': p.name, 'aria-pressed': String(p === spot) })))] : []), ...(rest.list.length ? [k.label('Places to rest ' + rest.list.length + '/' + rest.of), h('div', { cls: 'vf-book' }, rest.list.map(n => btn('', k.pic(46, (c, q) => root.ArtNooks.small(c, q, n.id)), () => { read = 'nook-' + n.id; k.inn('guide'); }, { 'aria-label': n.name, 'aria-pressed': String(n === sat) })), rest.list.length < rest.of ? btn('', likeness(k, '', 46, true), () => { read = 'nook-'; k.inn('guide'); }, { cls: 'dark', 'aria-label': 'Places not found yet', 'aria-pressed': String(unsat) }) : null)] : [])].filter(Boolean));
  },
  road(k, odd, found, turn) {
    const { h, btn } = k, now = odd.find(x => x.id === looked) || odd.find(x => x.met) || odd[0], all = found === odd.length, z = k.low ? 62 : 92, V = root.VillageExtras, last = obj(root.VillageData).ORNAMENTS, gift = (Array.isArray(last) ? last : []).find(o => o.by && o.by.road);
    const left = fitted(h('div', { cls: 'vf-page' }, h('div', { cls: 'vf-who' }, h('div', { cls: 'vl-frame' + (now.met ? '' : ' vf-dim') }, likeness(k, now.met ? now.id : '', z, !now.met)), h('div', {}, h('h3', { cls: 'vl-named' }, now.met ? now.name : 'Not met yet'))), h('p', { cls: 'vl-told' }, now.met ? now.line : now.hint)));
    return k.two([left], [turn, h('div', { cls: 'vf-book' }, odd.map(x => btn('', x.met ? soon(k, x.id, 46) : likeness(k, '', 46, true), () => { looked = x.id; k.inn('guide'); }, { cls: x.met ? '' : 'dark', 'aria-label': x.met ? x.name : 'Not met yet', 'aria-pressed': String(x === now) }))),
      gift && h('div', { cls: 'vf-gift' }, all && V && V.ornament ? k.pic(56, (c, q) => V.ornament(c, gift.id, q / 2, q * .92, q / 58, 0)) : null, h('p', {}, all ? gift.name + ' is yours. Look in Decorate, under Put things outside.' : 'One turns up on most outings, once things are quiet. Meet all twelve and something comes for the green.'))].filter(Boolean));
  }
};
const more = root.VillageMore = root.VillageMore || {}; (more.board = more.board || []).push(wanted); (more.inn = more.inn || []).push(book);
})(globalThis);
