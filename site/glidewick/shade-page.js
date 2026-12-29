// The Shadows on the screen: the page with the three rides, what a ride brings and how it ends. The rules are in arms.js, the roads in arms-roads.js.
// Kept in save.best under a-first, a-gather and a-eater: time, lights, clean, and beats, which here is the most shadows set free in one ride (for the Lampeater, its lights). beats is a field that moving progress between phones already carries.
(function () {
let x = null; // what game.js lends
const A = window.Arms, L = A.LIST, $ = id => document.getElementById(id), best = n => x.save().best[L[n].id] || {}, won = n => !!best(n).time, count = () => L.filter((q, n) => won(n)).length;
const open = n => won(n) || x.delivered() >= L[n].need && (!n || won(n - 1)), marks = n => { const b = best(n); return [(b.lights || 0) >= 5, (b.beats || 0) >= L[n].free, !!b.clean]; }, boss = n => n === 2;
// One line for a menu, and whether a ride has opened that nobody has looked at yet.
const line = () => count() ? `${count()} of ${L.length} ridden` : 'Not ridden yet', fresh = () => L.some((q, n) => n && open(n) && !won(n) && !x.save().taught['shade' + n]);
let pics = null; const draw = () => pics = pics || L.map((q, n) => { const c = document.createElement('canvas'); c.width = 390; c.height = 214; paint(c.getContext('2d'), n, 390, 214); return c.toDataURL('image/jpeg', .85); });
// A small scene for ride n, w by h.
function paint(g, n, w, h) {
  const t = Art.th(L[n].theme), q = g.createLinearGradient(0, 0, 0, h); t.sky.forEach((s, i) => q.addColorStop(i / 3, s)); g.fillStyle = q; g.fillRect(0, 0, w, h); g.save();
  const k = w / 23; g.scale(k, k); g.translate(3, -1.3); g.fillStyle = t.soil; g.fillRect(-3, 8.6, 24, 20); g.fillStyle = t.grass; g.fillRect(-3, 8.1, 24, .8); g.fillStyle = t.lip; g.fillRect(-3, 8, 24, .22); const S = { eaten: 0, got: [] }, put = (kind, X, Y, s) => { g.save(); g.translate(X, Y); g.scale(s, s); A.LOOK[kind](g, A.FOE[kind].r, 1.3, { x: 1, k: 0 }, S, .7, { n: 0 }); g.restore(); };
  if (n === 0) { put('snuff', 9.4, 4.4, 1); put('snuff', 13.6, 3.2, 1.15); } else if (n === 1) { put('caster', 12.6, 4.6, 1.15); put('shell', 8.4, 7.1, 1); } else put('eater', 11.6, 4.9, .95);
  Art.courier(g, { x: 3.6, y: n === 1 ? 8 : 6.6, phase: .6, time: 1, air: n !== 1, vy: -4 }); g.save(); g.translate(n === 0 ? 4.8 : 3.8, n === 0 ? 5.2 : n === 1 ? 4.4 : 6.6); if (n) g.scale(.8, .8); A.weapon(g, n === 2 ? 2 : n ? 3 : 1, 1, n ? 0 : 1); g.restore(); g.restore();
}
const bare = n => L[n].name.replace(/^The /, '');
const want = n => !n || won(n - 1) ? `Opens after ${L[n].need} deliveries. You have ${x.delivered()}` : x.delivered() < L[n].need ? `Opens after ${L[n].need} deliveries and ${L[n - 1].name}` : `Finish ${L[n - 1].name} first`;
function menu() {
  draw(); L.forEach((q, n) => { if (n && open(n)) x.save().taught['shade' + n] = 1; }); x.store();
  x.card(`<div class="head"><h2>Shadows</h2>${count() ? `<button id="w" class="${A.Grow.any(x.save()) ? 'buy' : ''}">Weapons</button>` : ''}<button id="v">Back</button></div><p>They have been eating the light. Find a weapon on the road and set it free.</p><div class="shades">${L.map((q, n) => { const m = marks(n), can = open(n); return `<button data-n="${n}" ${can ? '' : 'disabled'} style="background-image:linear-gradient(#0b0a2c00 34%,#0b0a2ce6 62%),url(${pics[n]})"><b>${bare(n)}</b><span>${can ? q.again[A.Grow.turn(x.save(), n)] || q.line : want(n)}</span>${can ? `<em>${[`5 lights`, boss(n) ? '3 saved' : `${q.free} freed`, 'Clean'].map((s, i) => `<i class="${m[i] ? 'on' : ''}">${s}</i>`).join('')}</em>` : ''}</button>`; }).join('')}</div>`, true);
  if ($('w')) $('w').onclick = () => { x.Sound.play('tap'); A.Grow.page(x, menu); };
  $('v').onclick = () => { x.Sound.play('tap'); x.back(); }; document.querySelectorAll('#card [data-n]').forEach(b => b.onclick = () => x.ride(+b.dataset.n));
}
// A ride is over. Touches only its own entry, and sparks.
function keep(S, C) {
  const s = x.save(), n = C.n, old = best(n), was = marks(n), t = A.tally(S, C), got = boss(n) ? t.lamps : t.freed, clean = !S.falls && !S.hits, better = !old.time || S.t < old.time;
  A.Grow.count(s, S); A.Grow.finished(s, n); s.best[C.id] = Object.assign({}, old, { time: better ? +S.t.toFixed(2) : old.time, lights: Math.max(old.lights || 0, S.lights), beats: Math.max(old.beats || 0, got), clean: !!old.clean || clean });
  const newly = marks(n).filter((v, i) => v && !was[i]).length, sparks = Math.round(S.motes * .5 + S.lights * 5) + newly * 25 + (old.time ? 0 : 60); s.sweet += S.sweet; s.sparks += sparks; const gifts = x.trophies(); s.scarves.push(...gifts); x.store();
  return { shade: true, n, got, all: boss(n) ? 3 : t.all, run: S.best || 0, sparks, first: !old.time, best: !!old.time && better, gifts, goals: [], newW: 0 };
}
function end(r) {
  const n = r.n, free = r.got >= L[n].free, next = n < 2 && open(n + 1), slips = r.falls + r.hits, big = boss(n) && !free, go = big || !next ? 'Ride it again' : `Next: ${bare(n + 1)}`;
  x.card(`<div class="kick">${L[n].name}<small aria-label="${r.sparks} sparks">✦ +${r.sparks}</small></div><h2>${boss(n) ? free ? 'Three lights, burning again' : 'It slipped away' : free ? 'The dark is thinner now' : 'You made it through'}</h2><p>${boss(n) ? free ? 'Without them it was only ever a little thing.' : `You saved ${r.got} of its 3 lights. Knock its marks off before it backs away.` : `${r.run > 2 ? `Best run: ${r.run} in a row.` : `You set ${r.got} free.`}`}${boss(n) ? '' : ` ${x.secs(r.time)}${r.best ? ', your fastest yet' : ' on the road'}.`}</p><ul class="marks" style="margin-bottom:14px">${x.mk(r.lights >= 5, r.lights + ' of 6', r.lights >= 5 ? 'Lights home' : 'Bring 5 home')}${x.mk(free, `${r.got} of ${r.all}`, free ? 'Set free' : `Free ${boss(n) ? 'all 3' : L[n].free}`)}${x.mk(r.clean, r.clean ? 'Clean' : slips + (slips > 1 ? ' slips' : ' slip'), r.clean ? 'No falls or hits' : 'Needs none')}</ul>${r.first && n < 2 && !next ? `<div class="news"><b>${L[n + 1].name}</b>${want(n + 1)}.</div>` : ''}${x.news(r)}<button class="go" id="a">${go}</button><div class="row">${!big && next ? '<button id="b">Again</button>' : ''}<button id="m">Shadows</button><button id="v">Village</button></div>`, false);
  $('a').onclick = () => x.ride(big || !next ? n : n + 1); if ($('b')) $('b').onclick = () => x.ride(n); $('m').onclick = () => { x.Sound.play('tap'); menu(); }; $('v').onclick = () => x.home();
}
window.ShadePage = { begin: q => { x = q; }, menu, keep, end, line, fresh, open, marks, paint };
})();
