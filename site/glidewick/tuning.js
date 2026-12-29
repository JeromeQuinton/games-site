// Reasons to ride a road again: what marks in a region lead to, which mark is nearest, and a hand up for someone stuck at one gap.
// It never touches the running. Nothing here takes anything away.
(function (root) {
// Marks held in a region, and what arrives with them. The secret course is the third step.
const SECRET = 12, STEPS = [[3, 'trail'], [7, 'lamp'], [SECRET, 'road'], [18, 'trail']];
const T = () => root.Trails, find = (kind, id) => (kind === 'trail' ? T().TRAILS : T().LAMPS).find(q => q.id === id);
const prize = (q, need, kind) => (kind === 'trail' ? T().TRAILS : T().LAMPS).find(p => p.region === q && p.marks === need);
const steps = (q, road) => STEPS.map(([need, kind]) => kind === 'road' ? { need, kind, name: road } : Object.assign({ need, kind }, { id: prize(q, need, kind).id, name: prize(q, need, kind).name })).filter(s => s.name);
const next = (q, n, road) => steps(q, road).find(s => s.need > n);
// Things earned and not yet handed over. held is the number of marks in each region.
function owed(held, save) { const out = []; held.forEach((n, q) => steps(q, '').forEach(s => { if (n >= s.need && !(s.kind === 'trail' ? save.trails : save.pods).includes(s.id)) out.push(s); })); return out; }
function give(held, save) { const out = owed(held, save); for (const s of out) { (s.kind === 'trail' ? save.trails : save.pods).push(s.id); save.prize = s.id; } return out; }
// Keeps only what exists, so a damaged save still opens.
function mend(s) { for (const [list, on, all] of [['trails', 'trail', T().TRAILS], ['pods', 'pod', T().LAMPS]]) { const first = all[0].id; s[list] = [...new Set(s[list].filter(id => all.some(q => q.id === id)))]; if (!s[list].includes(first)) s[list].unshift(first); if (!s[list].includes(s[on])) s[on] = first; } if (s.prize != null && !s.trails.concat(s.pods).includes(s.prize)) s.prize = null; const c = Array.isArray(s.chase) ? s.chase : [], n = (v, top) => Number.isInteger(v) ? Math.max(0, Math.min(top, v)) : 0; s.chase = [n(c[0], 4), n(c[1], 1)]; return s; }
const fresh = () => ({ trails: ['plain'], trail: 'plain', pods: ['pod'], pod: 'pod', prize: null, chase: [0, 0] });
const word = n => ['no', 'one', 'two', 'three', 'four'][n] || n;
// The mark nearest to being earned. each: { i, name, swift, b: best, m: [bright, express, clean] }
function nearest(each) {
  const all = []; for (const c of each) { const b = c.b; if (!b || !b.time) continue; const l = Math.max(1, 5 - (b.lights || 0)), t = b.time - c.swift;
    if (!c.m[0]) all.push([l, c, `${word(l)} more light${l > 1 ? 's' : ''}`]); if (!c.m[1] && t > 0) all.push([.5 + t / c.swift * 25, c, `${Math.max(.1, t).toFixed(1)}s quicker`]); if (!c.m[2]) all.push([b.slips ? b.slips + .6 : 4, c, b.slips ? `${word(b.slips)} slip${b.slips > 1 ? 's' : ''} fewer` : 'a run with no slips']); }
  const top = all.sort((a, b) => a[0] - b[0])[0]; return top ? { i: top[1].i, name: top[1].name, text: top[2] } : null;
}
// The cheapest thing sparks could still buy that is not just for looks is gear; after that, this.
function want(save) { const left = T().TRAILS.map(q => ['trail', q]).concat(T().LAMPS.map(q => ['lamp', q])).filter(([k, q]) => q.cost && !(k === 'trail' ? save.trails : save.pods).includes(q.id)).sort((a, b) => a[1].cost - b[1].cost)[0]; return left ? { name: left[1].name, cost: left[1].cost } : null; }
// Two falls at one gap. Just before the third try, find out which simple thing works here: a tap, or a long hold. Asked at each step up to the lip, null means not yet, '' means neither works, so say nothing.
function aid(S, C, lip) {
  if (S.on < 0 || S.x < lip - 1.7 || S.x > lip) return null; if (C.pieces[S.on].x1 < lip - .1) return null;
  const far = C.pieces.find(p => p.main && p.x0 > lip - .1), over = q => q.x > lip + 1 && (q.on >= 0 || far && q.x > far.x0 + 1.5 && q.x < far.x1 && q.y < root.Core.surf(far, q.x, q.x));
  for (const [kind, n] of [['tap', 7], ['hold', 999]]) { const q = root.Core.copy(S); q.down = false; let good = false; for (let i = 0; i < 240; i++) { root.Core.step(q, C, i < n && (q.on < 0 || i < 7)); if (q.ev.some(e => e[0] === 'fall' || e[0] === 'hit' || e[0] === 'saved')) break; q.ev.length = 0; if (over(q)) { good = true; break; } } if (good) return kind; }
  return S.x < lip - .35 ? null : '';
}
root.Tuning = { SECRET, STEPS, steps, next, owed, give, mend, fresh, nearest, want, aid, find };
if (!root.document) return;
// Paints the pictures of whatever is worn before the ride starts, so the first frame is not a slow one.
let spare = null, primed = ''; root.Tuning.prime = save => { const key = save.trail + save.pod; if (key === primed) return; primed = key; if (!spare) { spare = document.createElement('canvas'); spare.width = 176; spare.height = 104; } T().show(spare, 'trail', save.trail, 1); T().show(spare, 'lamp', save.pod, 1); };
// The dressing room: trails and lanterns side by side. o: { save, store, card, home, Sound, held, regions, back }
root.Tuning.room = function room(o) {
  const { save, held, regions } = o, $ = id => document.getElementById(id), y = $('over').scrollTop; save.prize = null;
  const tile = kind => q => { const own = (kind === 'trail' ? save.trails : save.pods).includes(q.id), on = save[kind === 'trail' ? 'trail' : 'pod'] === q.id, no = !own && (!q.cost || save.sparks < q.cost); return `<button data-k="${kind}" data-id="${q.id}" aria-pressed="${on}" ${no ? 'disabled' : ''}><canvas width="176" height="104" data-look="${kind}" data-id="${q.id}"></canvas><span>${q.name}</span><small>${own || q.cost ? q.text : q.cards ? `${q.cards} postcards. You have ${root.Album ? root.Album.count(save) : 0}` : `${q.marks} marks in ${regions[q.region]}. You have ${held[q.region]}`}</small><b>${on ? 'Worn' : own ? 'Wear' : q.cost ? '✦ ' + q.cost : 'Locked'}</b></button>`; };
  o.card(`<h2>Trails and lanterns</h2><p>✦ ${save.sparks} sparks. These are only for looks. Some are bought, and some come with marks.</p><h2 class="sub">Trails</h2><div class="shop looks">${T().TRAILS.map(tile('trail')).join('')}</div><h2 class="sub">Lanterns</h2><div class="shop looks">${T().LAMPS.map(tile('lamp')).join('')}</div><button class="go" id="a">Done</button>`, true);
  $('card').querySelectorAll('[data-look]').forEach(c => T().show(c, c.dataset.look, c.dataset.id, 1.3));
  $('card').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const trail = b.dataset.k === 'trail', id = b.dataset.id, list = trail ? save.trails : save.pods, q = find(trail ? 'trail' : 'lamp', id); if (!list.includes(id)) { if (!q.cost || save.sparks < q.cost) return; save.sparks -= q.cost; list.push(id); o.Sound.play('buy'); } else o.Sound.play('tap'); save[trail ? 'trail' : 'pod'] = id; o.store(); room(o); });
  $('over').scrollTop = y; o.store(); $('a').onclick = o.back;
};
})(typeof window === 'undefined' ? globalThis : window);
