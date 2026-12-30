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
// The dressing room: trails or lanterns as small moving pictures, what is owned first; what one is, and how to come by it, is told only when it is tapped. o: { save, store, card, Sound, held, regions, back }
const css = document.createElement('style'); css.textContent = `
#card .head .lk{display:flex;gap:6px}#card .head .lk button{min-width:0;padding:0 16px}#card .head .lk button[aria-pressed=true]{background:var(--cream);color:var(--ink)}#card .head .lk button[aria-pressed=false]{background:#ffffff1f;color:var(--cream)}#card .head h2.said{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#card .head .purse{margin:0 0 0 auto;font-weight:800;white-space:nowrap;color:var(--light)}
.full #card .head .go{position:static;min-height:44px;font-size:21px;padding:0 18px}
.dress{--h:92px;display:grid;grid-template-columns:clamp(176px,28%,260px) minmax(0,1fr);gap:12px;align-items:start;margin-top:4px}
.dress aside{position:sticky;top:6px;min-height:min(calc(100cqh - var(--h) - 6px),330px);box-sizing:border-box;display:flex;flex-direction:column;background:#ffffff14;border-radius:16px;padding:8px 10px;line-height:1.25}.dress aside canvas{width:100%;height:auto;aspect-ratio:11/5;border-radius:11px;background:linear-gradient(#26316f,#6f58a8)}.dress aside b{font-size:17.5px;font-weight:800;margin-top:6px}.dress aside span{font-size:14px;font-weight:500}.dress aside small{font-size:14px;font-weight:700;color:var(--light);margin-top:auto;padding-top:4px}.dress aside button{min-height:44px;margin:auto 0 0;padding:4px 10px;font-size:16px;background:var(--light);color:var(--ink)}.dress aside small+button{margin-top:4px}
.dress .looks{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));grid-auto-rows:clamp(48px,calc((100cqh - var(--h))/var(--r) - 6px),100px);gap:6px;padding:3px}.dress .looks button{position:relative;overflow:hidden;min-height:0;min-width:0;margin:0;padding:0;border-radius:13px;background:linear-gradient(#26316f,#6f58a8);box-shadow:none}.dress .looks canvas{position:absolute;inset:0;width:100%;height:100%}.dress .looks .not{background:#2b2660}.dress .looks .not canvas{opacity:.42}
.dress .looks i{position:absolute;right:4px;bottom:4px;font:800 12.5px/1 Figtree,system-ui,sans-serif;padding:3px 6px;border-radius:8px;background:#1f1a3dd9;color:#cfc8ea}.dress .looks i.can{background:var(--light);color:var(--ink)}.dress .looks .worn i,.dress .looks i.isnew{background:var(--mint);color:var(--ink)}.dress .looks .worn{outline:3px solid var(--mint)}.dress .looks button[aria-current=true]{outline:3px solid var(--cream)}
@container stage (max-height:330px){.dress{--h:74px}.dress aside span,.dress aside small{font-size:13.5px;line-height:1.2}.dress aside b{margin-top:4px}}
@container stage (max-width:640px){.dress .looks{--c:4!important;--r:var(--rn)!important}.dress{gap:8px}#card .head .lk button{padding:0 11px}}`; document.head.append(css);
let going = 0;
root.Tuning.room = function room(o, at) {
  const { save, held, regions } = o, $ = id => document.getElementById(id), prize = save.prize; save.prize = null;
  const kind = at || (T().LAMPS.some(q => q.id === prize) ? 'lamp' : 'trail'), trail = kind === 'trail', own = trail ? save.trails : save.pods, key = trail ? 'trail' : 'pod', all = trail ? T().TRAILS : T().LAMPS, has = q => own.includes(q.id);
  // What is owned, a new prize before the rest; then what sparks buy; then what is earned. The order holds while the page is open, so nothing moves under a thumb.
  const rank = q => q.id === prize && has(q) ? 0 : has(q) ? 1 : q.cost ? 2 : 3, list = all.map((q, i) => [rank(q), i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]), wide = trail ? 6 : 5;
  let pick = list[0].id === prize ? prize : save[key];
  const need = q => { if (q.ride) return `Finish ${q.ride}, in Shadows.`; if (q.special) return `Needs ${q.special} special postcards. You have ${root.Special ? root.Special.count(save) : 0}.`; const n = q.cards || q.marks, h = q.cards ? root.Album ? root.Album.count(save) : 0 : held[q.region]; return `Needs ${n} ${q.cards ? 'postcards' : 'marks in ' + regions[q.region]}. You have ${h}.`; };
  o.card(`<div class="head"><h2 class="said">Trails and lanterns</h2><div class="lk"><button data-kind="trail" aria-pressed="${trail}">Trails</button><button data-kind="lamp" aria-pressed="${!trail}">Lanterns</button></div><p class="purse"></p><button class="go" id="a">Done</button></div><div class="dress"><aside aria-live="polite"><canvas width="330" height="150"></canvas><b></b><span></span><small></small><button id="lk"></button></aside><div class="looks" style="--c:${wide};--r:${Math.ceil(list.length / wide)};--rn:${Math.ceil(list.length / 4)}">${list.map(q => `<button data-k="${kind}" data-id="${q.id}"><canvas></canvas><i></i></button>`).join('')}</div></div>`, true);
  const side = $('card').querySelector('aside'), big = side.querySelector('canvas'), tiles = [...$('card').querySelectorAll('[data-k]')];
  const tell = () => {
    $('card').querySelector('.purse').textContent = `✦ ${save.sparks}`;
    tiles.forEach((b, i) => { const q = list[i], on = save[key] === q.id, c = b.querySelector('i'); b.className = on ? 'worn' : has(q) ? '' : 'not'; b.setAttribute('aria-current', pick === q.id); b.setAttribute('aria-label', `${q.name}${on ? ', worn' : has(q) ? '' : q.cost ? `, ${q.cost} sparks` : ', not earned yet'}`);
      c.className = q.id === prize ? 'isnew' : !has(q) && q.cost && save.sparks >= q.cost ? 'can' : ''; c.textContent = on ? '✓' : q.id === prize ? 'New' : !has(q) && q.cost ? '✦' + q.cost : ''; c.hidden = !c.textContent; });
    const q = all.find(q => q.id === pick), on = save[key] === q.id, short = q.cost - save.sparks, [name, text, how, b] = [side.children[1], side.children[2], side.children[3], $('lk')];
    name.textContent = q.name; text.textContent = q.text; how.textContent = has(q) ? on ? 'Worn' : '' : !q.cost ? need(q) : short > 0 ? `✦ ${q.cost}. You need ${short} more.` : ''; b.hidden = has(q) ? on : !q.cost || short > 0; b.textContent = has(q) ? 'Wear' : `Buy for ✦ ${q.cost}`;
  };
  const wear = q => { save[key] = q.id; o.store(); };
  tiles.forEach((b, i) => b.onclick = () => { const q = list[i]; pick = q.id; o.Sound.play('tap'); if (has(q)) wear(q); tell(); draw(big, pick, 1.3); });
  $('lk').onclick = () => { const q = all.find(q => q.id === pick); if (!has(q)) { if (!q.cost || save.sparks < q.cost) return; save.sparks -= q.cost; own.push(q.id); o.Sound.play('buy'); } else o.Sound.play('tap'); wear(q); tell(); };
  $('card').querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { o.Sound.play('tap'); room(o, b.dataset.kind); });
  $('a').onclick = o.back; o.store(); tell();
  // Only the large picture moves, about fifteen times a second: a grid of moving ones was too much for a slow phone. With calm on nothing does.
  const me = ++going, draw = (c, id, t) => T().show(c, kind, id, t), dpr = Math.min(2, root.devicePixelRatio || 1); tiles.forEach((b, i) => { const c = b.firstChild; c.width = Math.max(40, b.clientWidth * dpr); c.height = Math.max(40, b.clientHeight * dpr); draw(c, list[i].id, 1.3); }); draw(big, pick, 1.3);
  let n = 0; const step = now => { if (me !== going || !big.isConnected || $('over').hidden) return; const t = 1.3 + now / 1000; if (n++ % 4 === 0) draw(big, pick, t); requestAnimationFrame(step); }; if (!save.calm) requestAnimationFrame(step);
};
})(typeof window === 'undefined' ? globalThis : window);
