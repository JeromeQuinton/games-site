// The Shadows on the screen: the page with the four rides, the King who comes after them, what a ride brings and how it ends. The rules are in arms.js, the roads in arms-roads.js.
// Kept in save.best under a-first, a-gather, a-eater, a-glass and a-king (whose beats are 3 for a ride he never sent you back in, 2 for once, 1 for more): time, lights, clean, and beats, which here is the most shadows set free in one ride (for the Lampeater, its lights). beats is a field that moving progress between phones already carries.
(function () {
let x = null; // what game.js lends
const A = window.Arms, L = A.LIST, $ = id => document.getElementById(id), best = n => x.save().best[L[n].id] || {}, won = n => !!best(n).time, count = () => L.filter((q, n) => won(n)).length;
const open = n => won(n) || x.delivered() >= L[n].need && (!n || won(n - 1)), marks = n => { const b = best(n); return [(b.lights || 0) >= 5, (b.beats || 0) >= L[n].free, !!b.clean]; }, boss = n => n === 2, KING = 4, N = ['Moonbow', 'Starfire', 'Thunderbell', 'Moonglass'], HOW = ['Jump, then let go to shoot', 'Hold to fly, burn what is below', 'Tap again in the air to slam', 'Tap as the dark reaches you'];
// He is not on the page, or spoken of, until the Lampeater has been met.
const shown = () => L.map((q, n) => n).filter(n => n !== KING || won(2) || won(KING)), face = n => n === KING ? pick() : x.ride(n);
// One line for a menu, and whether a ride has opened that nobody has looked at yet.
const line = () => count() ? `${count()} of ${L.length} ridden` : 'Not ridden yet', fresh = () => L.some((q, n) => n && open(n) && !won(n) && !x.save().taught['shade' + n]);
let pics = null; const draw = () => pics = pics || L.map((q, n) => { const c = document.createElement('canvas'); c.width = 390; c.height = n === KING ? 310 : 250; paint(c.getContext('2d'), n, 390, c.height); return c.toDataURL('image/jpeg', .85); });
// A small scene for ride n, w by h.
function paint(g, n, w, h) {
  const t = Art.th(L[n].theme), q = g.createLinearGradient(0, 0, 0, h); t.sky.forEach((s, i) => q.addColorStop(i / 3, s)); g.fillStyle = q; g.fillRect(0, 0, w, h); g.save();
  const k = w / 23; g.scale(k, k); g.translate(3, h / k - 13.9); g.fillStyle = t.soil; g.fillRect(-3, 8.6, 24, 20); g.fillStyle = t.grass; g.fillRect(-3, 8.1, 24, .8); g.fillStyle = t.lip; g.fillRect(-3, 8, 24, .22); const S = { eaten: 0, got: [] }, put = (kind, X, Y, s) => { g.save(); g.translate(X, Y); g.scale(s, s); A.LOOK[kind](g, A.FOE[kind].r, 1.3, { x: 1, k: 0 }, S, .7, { n: 0 }); g.restore(); };
  if (n === 0) { put('snuff', 9.4, 4.4, 1); put('snuff', 13.6, 3.2, 1.15); } else if (n === 1) { put('caster', 12.6, 4.6, 1.15); put('shell', 8.4, 7.1, 1); } else if (n === 3) { put('juggler', 12.4, 4.5, 1.25); A.ball(g, 7.9, 6.1, 1); } else if (n === KING) { g.save(); g.translate(13.2, 8.1); g.scale(.82, .82); A.King.figure(g); g.restore(); } else put('eater', 11.6, 4.9, .95);
  Art.courier(g, { x: 3.6, y: n % 2 ? 8 : 6.6, phase: .6, time: 1, air: n % 2 === 0, vy: -4 }); g.save(); g.translate(n === 0 ? 4.8 : 3.8, n === 0 ? 5.2 : n === 1 ? 4.4 : n === 3 ? 5.9 : 6.6); if (n) g.scale(.8, .8); A.weapon(g, [1, 3, 2, 4, 1][n], 1, n ? 0 : 1); g.restore(); g.restore();
}
const bare = n => L[n].name.replace(/^The /, '');
const want = n => !n || won(n - 1) ? `Opens after ${L[n].need} deliveries. You have ${x.delivered()}` : x.delivered() < L[n].need ? `Opens after ${L[n].need} deliveries and ${L[n - 1].name}` : `Finish ${L[n - 1].name} first`;
function menu() {
  draw(); L.forEach((q, n) => { if (n && open(n)) x.save().taught['shade' + n] = 1; }); x.store();
  x.card(`<div class="head"><h2>Shadows</h2>${count() ? `<button id="w" class="${A.Grow.any(x.save()) ? 'buy' : ''}">Weapons</button>` : ''}<button id="v">Back</button></div>${count() ? '' : '<p>They have been eating the light. Find a weapon on the road and set it free.</p>'}<div class="shades${count() ? ' tall' : ''}${shown().length > 4 ? ' king' : ''}">${shown().map(n => { const q = L[n], m = marks(n), can = open(n); return `<button data-n="${n}" ${can ? '' : 'disabled'} style="background-image:linear-gradient(${n === KING ? '#0b0a2c00 34%,#0b0a2ce6 66%' : shown().length > 4 ? '#0b0a2c66,#0b0a2ce6 55%' : '#0b0a2c00 20%,#0b0a2ce6 42%'}),url(${pics[n]})"><b>${bare(n)}</b><span>${can ? q.again[A.Grow.turn(x.save(), n)] || q.line : want(n)}</span>${can ? `<em>${[`5 lights`, n === KING ? 'Unbeaten' : boss(n) ? '3 saved' : `${q.free} freed`, 'Clean'].map((s, i) => `<i class="${m[i] ? 'on' : ''}">${s}</i>`).join('')}</em>` : ''}</button>`; }).join('')}</div>`, true);
  if ($('w')) $('w').onclick = () => { x.Sound.play('tap'); A.Grow.page(x, menu); };
  $('v').onclick = () => { x.Sound.play('tap'); x.back(); }; document.querySelectorAll('#card [data-n]').forEach(b => b.onclick = () => face(+b.dataset.n));
}
// Any weapon will do, so the player chooses. What is chosen goes where the other rides have their turn.
function pick() {
  x.card(`<div class="head"><h2>The Hollow King</h2><button id="v">Back</button></div><p>${L[KING].line} Three rounds. Choose your weapon.</p><div class="four">${N.map((s, i) => `<button data-w="${i + 1}"><canvas width="138" height="138"></canvas><b>${s}</b><span>${HOW[i]}</span></button>`).join('')}</div>`, true);
  $('v').onclick = () => { x.Sound.play('tap'); menu(); }; document.querySelectorAll('#card [data-w]').forEach(b => { const k = +b.dataset.w, g = b.querySelector('canvas').getContext('2d'); g.translate(k === 1 ? 60 : 69, 69); g.scale(k === 1 ? 40 : 50, k === 1 ? 40 : 50); A.weapon(g, k, 0, 0); b.onclick = () => x.ride(KING, k - 1); });
}
// A ride is over. Touches only its own entry, and sparks.
function keep(S, C) {
  const s = x.save(), n = C.n, old = best(n), was = marks(n), t = A.tally(S, C), got = n === KING ? Math.max(1, 3 - (S.losses || 0)) : boss(n) ? t.lamps : t.freed, clean = !S.falls && !S.hits, better = !old.time || S.t < old.time;
  A.Grow.count(s, S); A.Grow.finished(s, n); s.best[C.id] = Object.assign({}, old, { time: better ? +S.t.toFixed(2) : old.time, lights: Math.max(old.lights || 0, S.lights), beats: Math.max(old.beats || 0, got), clean: !!old.clean || clean });
  const newly = marks(n).filter((v, i) => v && !was[i]).length, sparks = Math.round(S.motes * .5 + S.lights * 5) + newly * 25 + (old.time ? 0 : n === KING ? 150 : 60); s.sweet += S.sweet; s.sparks += sparks; const gifts = x.trophies(); s.scarves.push(...gifts); const lamp = n === KING && !s.pods.includes('king'); if (lamp) { s.pods.push('king'); s.prize = 'king'; } x.store();
  return { shade: true, n, w: C.w, losses: S.losses || 0, prizes: lamp ? [{ id: 'king' }] : [], got, all: boss(n) ? 3 : t.all, run: S.best || 0, sparks, first: !old.time, best: !!old.time && better, gifts, goals: [], newW: 0 };
}
// He can only be left behind beaten, so this card has nothing to be sorry about.
function endKing(r) {
  const slips = r.falls + r.hits, times = r.losses === 1 ? 'once' : r.losses === 2 ? 'twice' : r.losses + ' times';
  x.card(`<div class="kick">${L[KING].name}<small aria-label="${r.sparks} sparks">✦ +${r.sparks}</small></div><h2>The King is only small</h2><p>Every lamp he wore is lit again. ${x.secs(r.time)} with the ${N[r.w - 1]}${r.best ? ', your fastest yet' : ''}.</p><ul class="marks" style="margin-bottom:7px">${x.mk(r.lights >= 5, r.lights + ' of ' + x.cap(), r.lights >= 5 ? 'Lights home' : x.five('Bring 5 home'))}${x.mk(!r.losses, r.losses ? 'Sent back' : 'Unbeaten', r.losses ? times[0].toUpperCase() + times.slice(1) : 'No losses')}${x.mk(r.clean, r.clean ? 'Clean' : slips + (slips > 1 ? ' slips' : ' slip'), r.clean ? 'No falls or hits' : 'Needs none')}</ul>${x.news(r)}<button class="go" id="a">Fight him again</button><div class="row"><button id="b">Other weapon</button><button id="m">Shadows</button><button id="v">Village</button></div>`, false);
  $('a').onclick = () => x.ride(KING, r.w - 1); $('b').onclick = () => { x.Sound.play('tap'); pick(); }; $('m').onclick = () => { x.Sound.play('tap'); menu(); }; $('v').onclick = () => x.home();
}
function end(r) {
  if (r.n === KING) return endKing(r);
  const n = r.n, free = r.got >= L[n].free, next = n < L.length - 1 && open(n + 1), slips = r.falls + r.hits, big = boss(n) && !free, go = big || !next ? 'Ride it again' : `Next: ${bare(n + 1)}`;
  x.card(`<div class="kick">${L[n].name}<small aria-label="${r.sparks} sparks">✦ +${r.sparks}</small></div><h2>${boss(n) ? free ? 'Three lights burn again' : 'It slipped away' : free ? 'The dark is thinner now' : 'You made it through'}</h2><p>${boss(n) ? free ? 'Without them it was only ever a little thing.' : `You saved ${r.got} of its 3 lights. Knock its marks off before it backs away.` : `${r.run > 2 ? `Best run: ${r.run} in a row.` : `You set ${r.got} free.`}`}${boss(n) ? '' : ` ${x.secs(r.time)}${r.best ? ', your fastest yet' : ' on the road'}.`}</p><ul class="marks" style="margin-bottom:7px">${x.mk(r.lights >= 5, r.lights + ' of ' + x.cap(), r.lights >= 5 ? 'Lights home' : x.five('Bring 5 home'))}${x.mk(free, boss(n) ? `${r.got} saved` : `${r.got} freed`, free ? `Out of ${r.all}` : `Needs ${boss(n) ? 'all 3' : L[n].free + ' of ' + r.all}`)}${x.mk(r.clean, r.clean ? 'Clean' : slips + (slips > 1 ? ' slips' : ' slip'), r.clean ? 'No falls or hits' : 'Needs none')}</ul>${x.news(r) || (r.first && count() === 1 ? '<div class="news"><b>New: your weapons can grow</b>Sparks make them stronger. Under Shadows, then Weapons.</div>' : '') || (r.first && n < L.length - 1 && !next ? `<div class="news"><b>${L[n + 1].name}</b>${want(n + 1)}.</div>` : '')}<button class="go" id="a">${go}</button><div class="row">${next ? `<button id="b">${big ? `Next: ${bare(n + 1)}` : 'Again'}</button>` : ''}<button id="m">Shadows</button><button id="v">Village</button></div>`, false);
  $('a').onclick = () => face(big || !next ? n : n + 1); if ($('b')) $('b').onclick = () => face(big ? n + 1 : n); $('m').onclick = () => { x.Sound.play('tap'); menu(); }; $('v').onclick = () => x.home();
}
window.ShadePage = { begin: q => { x = q; }, weapons: back => A.Grow.page(x, back), menu, go: face, keep, end, line, fresh, open, marks, paint };
})();
