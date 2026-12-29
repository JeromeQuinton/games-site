// What the player sees and hears of the travelling cottage outside the rules: its page on the notice board, the noises of a ride, and the card at the end of one.
(function (root) {
'use strict';
const C = root.Content, T = root.Cottage, ROOF = { straw: 'Straw', moss: 'Moss', rust: 'Rust', slate: 'Slate', plum: 'Plum', snow: 'Snow' }, LAND = { butterbank: 'Butterbank', reedwater: 'Reedwater', orchard: 'The Orchard', underbough: 'Underbough' };
const TINT = { straw: '#e6bd62', moss: '#7fae5c', rust: '#c06a3e', slate: '#6d8494', plum: '#8a5a86', snow: '#eef3f0', teal: '#3f9a96', red: '#c9503f', gold: '#e8a93c', green: '#5b9a55', white: '#f6efdc' };
let pick = {}, seen = '';
const place = id => ((C.cottage.stops || {})[id] || {}).name || LAND[id], figure = p => { const u = root.Art.units ? root.Art.units() : []; return u.includes(p.look) ? p.look : u.includes(p.id) ? p.id : 'passenger'; };
const outside = (g, look, x, y, s, o) => { try { root.ArtCottage.outside(g, look, x, y, s, o); } catch (e) { console.error(e); } };

// ---- the page on the notice board ----
const page = {
  id: 'cottage', name: 'Cottage', show: k => T.ready(k.S()), dot: k => { const w = T.waiting(k.S()); return !!w.length && seen !== w[0].id; },
  fill(k) {
    const { h, btn } = k, s = k.S(), wait = T.waiting(s), gone = T.gone(s), all = [...wait, ...gone.map(T.person)], t = T.plan(s, pick), kept = T.kept(s), again = () => k.board('cottage'); seen = wait.length ? wait[0].id : '';
    const p = t && T.person(t.who), look = T.look(s), big = k.low ? 118 : k.H < 380 ? 150 : 210, paints = T.paints(s);
    const swatch = (part, id) => btn('ct-dab', '', () => { T.paint(s, part, id); k.G.commit(); k.play('pick'); again(); }, { 'aria-label': (ROOF[id] || id[0].toUpperCase() + id.slice(1)) + ' ' + part, 'aria-pressed': String(look[part] === id), css: '--dab:' + TINT[id] });
    const left = h('div', { cls: 'ct-house' }, k.pic(big, (g, z) => outside(g, look, z * .47, z * .95, z * (gone.length > 4 ? .56 : .66), { t: 1, walk: 0, v: 0 })), h('div', { cls: 'ct-dabs' }, h('span', {}, 'Roof'), paints.roofs.map(id => swatch('roof', id))), h('div', { cls: 'ct-dabs' }, h('span', {}, 'Door'), paints.doors.map(id => swatch('door', id))));
    const face = (q, on, act, tag) => btn('', [k.face(figure(q), k.low ? 40 : 48), h('span', {}, q.name.replace(/^The (.)/, (_, c) => c.toUpperCase())), tag ? h('em', {}, tag) : null], act, { 'aria-label': q.name + (tag ? ', waiting for a lift' : ''), 'aria-pressed': String(on) });
    if (!p) return k.two([left], [h('p', {}, 'Nobody needs a lift just now. Somebody will.')]);
    requestAnimationFrame(() => { for (const b of document.querySelectorAll('.ct-faces [aria-pressed=true]')) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2; }); const others = gone.filter(id => id !== p.id), open = T.places(s), to = !t.fresh && open.length > 1 ? h('div', { cls: 'ct-to' }, open.map(id => btn('', LAND[id], () => { pick.to = id; again(); }, { 'aria-pressed': String(id === t.to) }))) : null;
    return k.two([left, k.low ? null : h('p', { cls: 'vl-told soft' }, gone.length ? `${gone.length} seen off. ${kept.best ? `Most overboard: ${kept.best}.` : ''}` : 'Nobody has ridden in it yet.')].filter(Boolean), [
      h('div', { cls: 'vl-title' }, h('h2', {}, look.name)), h('div', { cls: 'vl-faces ct-faces' }, all.map(q => face(q, q.id === p.id, () => { pick = { who: q.id }; again(); }, wait.includes(q) ? '!' : ''))),
      h('p', { cls: 'vl-blurb' }, t.fresh ? h('b', {}, p.name + ', to ' + place(t.to) + '. ') : h('b', {}, p.name + '. '), t.fresh ? p.want : 'Going round again, for the company.'), to,
      btn('vl-main vl-go', 'Set off', () => { const trip = T.plan(s, pick); pick = {}; k.shut(); k.G.cottage(trip); }),
      others.length ? k.label('And for company') : null, others.length ? h('div', { cls: 'vl-faces ct-faces' }, others.map(id => face(T.person(id), id === t.with, () => { pick = { ...pick, who: p.id, to: t.to, with: id === t.with ? '' : id }; again(); }))) : null].filter(Boolean));
  }
};
const more = root.VillageMore = root.VillageMore || {}; (more.board = more.board || []).unshift(page);

// ---- the ride, heard and felt. k comes from play.js. ----
const lines = id => (C.cottage || {})[id] || [], line = (l, n) => l.length ? l[n % l.length] : '';
let last = null;
function heard(e, k) {
  const { W, A } = k, R = A.ride; if (!R) return; const pan = { x: e.x == null ? k.L().x : e.x, y: e.y == null ? k.L().y : e.y };
  if (e.do === 'go') { k.beep('fair-bell'); k.later(.45, () => k.beep('door')); k.shout(line(lines('bell'), R.go + (T.kept(k.H.save).rides || 0)) || 'Hold on to something', ''); k.shake(.35); }
  else if (e.do === 'stride') { if (!k.H.save) return; k.step(R.v * (e.n % 2 ? 2.2 : 1.4)); if (e.n % 2) k.beep('stomp', { x: k.L().x, y: k.L().y + 7 }); }
  else if (e.do === 'wave') { if (e.last || e.n === 1) k.shout(e.last ? 'Last lot' : 'Here they come', e.last ? 'One of them is a bit much.' : '', 1.5); k.beep('warn'); }
  else if (e.do === 'leap') k.beep('dodge', pan);
  else if (e.do === 'land') { k.add('poof', pan, .35, { s: e.big ? 1.2 : .7 }); k.beep('leap-land', pan); if (e.big) k.shake(.4); }
  else if (e.do === 'lane') k.beep('wind-wings', pan);
  else if (e.do === 'sweep') { k.beep('ride-off', pan); k.shake(.3); }
  else if (e.do === 'over') { const l = lines('overboard'), n = R.over || 1; k.pop({ x: min(T.DECK.x1 + 1, max(T.DECK.x0, e.x)), y: min(T.DECK.y1 + 1.4, max(T.DECK.y0 + .4, e.y)) }, n % 5 === 0 ? n + ' overboard' : line(l, n * 7 + 3) || 'Overboard!', '#FFBC62', n % 5 === 0 ? 26 : 22, 1.3); k.beep(n % 5 === 0 ? 'duo' : 'thrown', pan); }
  else if (e.do === 'near') { k.shout(A.done[0], e.line || '', 3); k.beep('bell'); }
  else if (e.do === 'arrive') { k.shake(.35); k.beep('stomp'); k.later(.25, () => k.beep('door')); }
  else if (e.do === 'off') { const s = k.H.save, fresh = T.seenOff(s, e.who), r = T.rode(s, e.over); last = { ...r, fresh, who: e.who }; A.done[1] = r.over ? `${r.over} overboard${r.best && r.was ? ', your most yet' : ''}` : 'Not one overboard. Very polite.'; k.H.commit(); k.beep('win'); }
}
const { min, max } = Math;

// ---- home again: what they left behind, and the choice to go straight out again ----
async function home({ save, done, show, scene, panel, paint, settle, place: put, hide }) {
  const r = last; last = null; if (!done || !r) return null; const p = T.person(r.who), next = T.plan(save, {}), was = T.gone(save).length;
  if (r.fresh && p.id === 'alder' && C.scenes['cottage-last']) await scene('cottage-last');
  if (!r.fresh) return null;
  return new Promise(ok => { show('card'); put('village'); const l = T.look(save), P = T.paints(save), before = T.paints({ ...save, cottage: { ...save.cottage, off: T.gone(save).slice(0, -1) } }), paintNew = P.roofs.length > before.roofs.length ? 'a ' + P.roofs[P.roofs.length - 1] + ' roof' : P.doors.length > before.doors.length ? 'a ' + P.doors[P.doors.length - 1] + ' door' : '';
    const box = panel('<div class="ct-left"><div></div><div><h2></h2><p></p><p class="ct-new"></p></div></div>', [...(next && next.fresh ? [['Next passenger', () => { hide(); ok(next); }]] : []), ['Home', () => { hide(); ok(null); }]]);
    const [pic, text] = box.querySelector('.ct-left').children; pic.append(paint(170, 150, g => outside(g, l, 78, 144, 84, { t: 1, walk: 0, v: 0 })), paint(64, 64, g => root.ArtCottage.keepsake(g, p.id, 32, 58, 38)));
    text.querySelector('h2').textContent = p.keep[0].toUpperCase() + p.keep.slice(1); text.querySelector('p').textContent = p.keepLine; text.querySelector('.ct-new').textContent = was === 1 ? 'It hangs on the cottage now. Everybody who rides leaves something.' : paintNew ? `The paint box has ${paintNew} in it now.` : ''; try { root.Sound.play('picked'); } catch (e) { /* sound is optional */ } settle(); });
}
Object.assign(T, { heard, home });
})(window);
