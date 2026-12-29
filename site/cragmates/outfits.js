// Outfits: two for each mate, earned by playing and never bought. They change nothing but looks.
// LIST says how each is earned, "award" hands them out, and the drawing below dresses a mate. The pictures are in wear.js.
(function (root) {
const A = root.Art, C = root.Carved, R = root.Rules, WINS = 3;
// The first outfit takes three wins with that mate on the tower. The second comes with one of the goals.
const LIST = [
  [{ name: 'Miner' }, { name: 'Gardener', goal: 't9' }], [{ name: 'Rose Knight' }, { name: 'Moon Guard', goal: 'five' }], [{ name: 'Winter Scarf' }, { name: 'Pirate', goal: 'k150' }],
  [{ name: 'Baker' }, { name: 'Bumblebee', goal: 'e10' }], [{ name: 'Big Bow' }, { name: 'Gingerbread', goal: 'crash' }], [{ name: 'Festival Flags' }, { name: 'Little Dragon', goal: 'cook' }],
  [{ name: 'Sailor' }, { name: 'Patchwork', goal: 'pull' }], [{ name: 'Carnival' }, { name: 'Thunder', goal: 'drive' }], [{ name: 'Lily Pad' }, { name: 'Swimmer', goal: 'kick' }],
  [{ name: 'Painted Shell' }, { name: 'Ladybird', goal: 'pair3' }], [{ name: 'Professor' }, { name: 'Stargazer', goal: 'mark' }]];
const all = LIST.flatMap((two, k) => two.map((o, i) => ({ ...o, k, i, id: `${k}-${i}` }))), goalOf = o => R.GOALS.find(q => q.id === o.goal);

// ---------- dressing ----------
let on = {}, choice, off = false;
const art = (k, i) => i && C.WEAR[k] && C.WEAR[k][i - 1], figure = A.figure;
A.figure = (ctx, k, state, palette, pick) => { const was = choice; choice = pick; try { figure(ctx, k, state, palette, pick); } finally { choice = was; } };
for (const k of Object.keys(C.RIG)) { const rig = C.RIG[k];
  C.RIG[k] = (c, s) => { const w = !off && art(k, on[k]); if (!w) return rig(c, s); const own = {}, room = choice === undefined || (w.keep || []).includes(choice);
    if (w.back) w.back(c, s, room); for (const p in w.swap) { own[p] = C.P[p]; C.P[p] = w.swap[p]; } try { rig(c, s); } finally { Object.assign(C.P, own); }
    if (w.front) w.front(c, s); if (w.extra && room) w.extra(c, s); }; }
const wear = map => { on = { ...map }; }, as = (k, i, f) => { const was = on; on = { ...on, [k]: i }; try { f(); } finally { on = was; } };

// ---------- earning ----------
// In the save: "along" counts wins with each mate, up to WINS. "owned" holds each outfit won, 1 while it's new and 2 once looked at. "wearing" says which one each mate has on.
const known = (save, k) => !R.MATES[k].key || !!(save.up || {})[R.MATES[k].key], plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
function mend(o) { // drops anything damaged, and never lets a mate wear what hasn't been won
  for (const k of ['along', 'owned', 'wearing']) if (k in o && !plain(o[k])) delete o[k];
  for (const k in o.along) if (!LIST[k] || !Number.isInteger(o.along[k]) || o.along[k] < 0) delete o.along[k]; for (const id in o.owned) if (!all.some(a => a.id === id) || ![1, 2].includes(o.owned[id])) delete o.owned[id]; for (const k in o.wearing) if (![1, 2].includes(o.wearing[k]) || !(o.owned || {})[`${k}-${o.wearing[k] - 1}`]) delete o.wearing[k]; return o;
}
// Call when a run ends, after its goals are counted, or without a run to catch up with goals reached earlier. Returns what is new.
function award(save, g) {
  if (g && !g.lesson && (g.over === 'won' || g.endless && g.wave >= 10)) { const here = new Set(g.cells.flat().flatMap(q => q ? [q.mate && q.mate.kind, q.stone && q.stone.look] : [])), along = { ...save.along }; LIST.forEach((two, k) => { if (here.has(k) && known(save, k)) along[k] = Math.min(WINS, (along[k] || 0) + 1); }); save.along = along; }
  const fresh = all.filter(o => !(save.owned || {})[o.id] && known(save, o.k) && (o.goal ? (save.done || {})[o.goal] : ((save.along || {})[o.k] || 0) >= WINS)); if (!fresh.length) return fresh;
  save.owned = { ...save.owned }; for (const o of fresh) { save.owned[o.id] = 1; if (g && !(save.wearing || {})[o.k]) save.wearing = { ...save.wearing, [o.k]: o.i + 1 }; } return fresh;
}
const isNew = (save, k) => all.some(o => (k === undefined || o.k === k) && (save.owned || {})[o.id] === 1);

// ---------- the Team page and the results ----------
let who = 0;
const how = (save, o) => o.goal ? goalOf(o).tell : `Win ${WINS} runs with ${R.MATES[o.k].name} on the tower. ${(save.along || {})[o.k] || 0} so far`;
function draw(box) { for (const e of box.querySelectorAll('canvas[data-robe]')) { const q = e.getContext('2d'), [k, i] = e.dataset.robe.split('-').map(Number), z = e.width / 72; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, e.width, e.height); q.translate(e.width / 2, e.height * .95); q.scale(z, z); as(k, i, () => A.figure(q, k, {})); } }
function page(box, save, to) { // "to" is the mate to look at. With none, start with someone who has something new
  const mates = LIST.map((two, k) => k).filter(k => known(save, k)), now = save.wearing || {}, own = save.owned || {}; who = to !== undefined ? to : isNew(save) ? all.find(o => own[o.id] === 1).k : mates.includes(who) ? who : 0;
  const name = R.MATES[who].name, row = (i, title, say, open) => `<button class="robe" data-put="${i}" aria-pressed="${(now[who] || 0) === i}" ${open ? '' : 'disabled'}><canvas data-robe="${who}-${i}" width="144" height="144"></canvas><span><b>${title}</b>${say}</span></button>`;
  box.innerHTML = `<h2>Outfits: ${Object.keys(own).length} of ${all.length}</h2><p class="fine">Earned by playing, and just for show.</p><div class="who">${mates.map(k => `<button data-who="${k}" aria-pressed="${k === who}" aria-label="${R.MATES[k].name}${isNew(save, k) ? ', new outfit' : ''}" class="${isNew(save, k) ? 'dot' : ''}"><canvas data-robe="${k}-${now[k] || 0}" width="96" height="96"></canvas></button>`).join('')}</div>` + row(0, `Plain ${name}`, now[who] ? 'Tap to wear' : 'Wearing it', true) + LIST[who].map((o, i) => { o = all.find(a => a.k === who && a.i === i); const got = own[o.id]; return row(i + 1, o.name + (got === 1 ? ' <em>New</em>' : ''), got ? now[who] === i + 1 ? 'Wearing it' : 'Tap to wear' : how(save, o), got); }).join('');
  draw(box); if (to === undefined || !isNew(save, who)) return false; save.owned = { ...own }; for (const o of all) if (o.k === who) if (own[o.id]) save.owned[o.id] = 2; return true;   // true: the save has changed
}
// The player has been shown the new outfits of the mate whose page is open.
function seen(save) { save.owned = { ...save.owned }; for (const o of all) if (o.k === who && save.owned[o.id]) save.owned[o.id] = 2; }
function tap(box, save, b) { if (b.dataset.who) return page(box, save, +b.dataset.who); const i = +b.dataset.put; if (i && !(save.owned || {})[`${who}-${i - 1}`]) return false; if (i) save.owned = { ...save.owned, [`${who}-${i - 1}`]: 2 }; save.wearing = { ...save.wearing, [who]: i }; if (!i) delete save.wearing[who]; wear(save.wearing); page(box, save, who); return true; }
function news(box, save, list) { if (root.Coach && !root.Coach.may(save, 'robes')) list = []; box.hidden = !list.length; const many = save.ease && list.length > 1; box.innerHTML = many ? `<li><canvas data-robe="${list[0].k}-${list[0].i + 1}" width="120" height="120"></canvas><span><b>${list.length} new outfits</b>See them on the Team page.</span></li>` : list.map(o => `<li><canvas data-robe="${o.k}-${o.i + 1}" width="120" height="120"></canvas><span><b>${R.MATES[o.k].name}’s new outfit: ${o.name}</b>${(save.wearing || {})[o.k] === o.i + 1 ? 'Wearing it now. Change it on the Team page.' : 'It’s waiting on the Team page.'}</span></li>`).join(''); draw(box); }
root.Outfits = { LIST, WINS, all, goalOf, wear, as, mend, award, isNew, seen, page, tap, news, how, get on() { return on; } };
})(globalThis);
