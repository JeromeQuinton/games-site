// Guardian Trials: two to five guardians in a row, with one party and whatever it has on. Rules, words and the ring load in Node; the page is at the foot.
// How strong a trial is never depends on the party, so a party that has grown gets further. How fast they are, how long they warn and how far they reach stay as in a remembered fight.
// In the save, only once used: save.trials = { won: { id: best seconds }, tries: { id: n } }. A trial under way is never saved. Nothing is earned but a ribbon.
(function (root) {
'use strict';
const C = root.Content, { round, floor, max, min } = Math;
const ORDER = ['stag', 'starter', 'bell', 'engine', 'root'], HELPER = { stag: 'husk', starter: 'mite', bell: 'eel', engine: 'clinker', root: 'blank' };
const REST = .35, SPEED = 1.05; // what everybody mends between two fights, as a share of their full health. SPEED is a remembered guardian's
// who: in this order. suits: the level of a party it is fair to, shown to the player. level, hp, hit: how strong the first one is; each one after is up by `more`.
// rule: one thing that is different, and `tell` is all the player is told about it.
const LIST = [
  { id: 'warm', name: 'The Warm-Up', who: ['stag', 'starter'], suits: 10, level: 10, hp: 0.95, hit: 0.92, more: .1, rule: '', tell: 'One, then the other. That’s all there is to it.', ribbon: 'Thoroughly Warmed', say: 'Two in a row. Nobody sat down once.' },
  { id: 'guests', name: 'Plus Guests', who: ['starter', 'stag'], suits: 13, level: 13, hp: 1, hit: 1.06, more: .1, rule: 'company', tell: 'Each one brings a few small friends.', ribbon: 'Perfect Host', say: 'Everyone was seen to, and then seen off.' },
  { id: 'fuses', name: 'Short Fuses', who: ['stag', 'starter', 'bell'], suits: 17, level: 15, hp: 1, hit: 1.04, more: .1, rule: 'temper', tell: 'They lose their tempers sooner.', ribbon: 'Kept Calm', say: 'Somebody had to.' },
  { id: 'lunch', name: 'No Packed Lunch', who: ['bell', 'starter', 'stag'], suits: 20, level: 20, hp: 1.06, hit: 1.14, more: .1, rule: 'bare', tell: 'No hearts in the pots or the barrels.', ribbon: 'Went Without', say: 'There were sandwiches afterwards. There were a lot of sandwiches.' },
  { id: 'friend', name: 'Bring a Friend', who: ['stag', 'bell', 'engine'], suits: 23, level: 22, hp: 1, hit: 1, more: .1, rule: 'friend', tell: 'Each one brings one very big friend.', ribbon: 'Good With People', say: 'Even the large ones.' },
  { id: 'braces', name: 'Belt and Braces', who: ['starter', 'engine', 'stag', 'bell'], suits: 26, level: 24, hp: 1, hit: 1.1, more: .1, rule: 'knots', tell: 'There are two more things to break each time.', ribbon: 'Both Braces', say: 'It all came undone in the end.' },
  { id: 'tea', name: 'No Time for Tea', who: ['bell', 'stag', 'engine', 'root'], suits: 28, level: 26, hp: 1, hit: 1, more: .1, rule: 'brisk', tell: 'You only mend half as much in between.', ribbon: 'Cold Tea', say: 'It was still on the side when you got back.' },
  { id: 'reunion', name: 'The Whole Reunion', who: ['stag', 'starter', 'bell', 'engine', 'root'], suits: 30, level: 28, hp: 1, hit: 1, more: .1, rule: '', tell: 'All five, one after another. Bring a cushion.', ribbon: 'Everybody Came', say: 'Even the one who said it wouldn’t.' },
];
const BANNER = { id: 'banner', name: 'Best in Wood', say: 'All eight. There were no ribbons left, so somebody cut up a curtain.' };
const FIRST = 2, of = id => LIST.find(t => t.id === id), plain = v => !!v && typeof v === 'object' && !Array.isArray(v), whole = v => Number.isInteger(v) && v > 0 && v < 1e6;

// ---- the save ----
const kept = save => plain(save.trials) ? save.trials : {}, best = (save, id) => { const n = (kept(save).won || {})[id]; return whole(n) ? n : 0; }, tries = (save, id) => { const n = (kept(save).tries || {})[id]; return whole(n) ? n : 0; };
// Only numbers that make sense. A trial this copy doesn't know is kept for one that does. Nothing left means nothing kept.
function check(v) { if (!plain(v)) return undefined; const out = {}; for (const k of ['won', 'tries']) out[k] = plain(v[k]) ? Object.fromEntries(Object.entries(v[k]).filter(([id, n]) => /^[a-z][a-z-]{0,19}$/.test(id) && id !== 'constructor' && whole(n)).slice(0, 60)) : {}; return Object.keys(out.won).length + Object.keys(out.tries).length ? out : undefined; }
const book = save => save.trials = check(save.trials) || { won: {}, tries: {} };
const start = (save, id) => { const b = book(save); b.tries[id] = (b.tries[id] || 0) + 1; };
// Written down the moment the last one is calm. Less time is better.
function win(save, id, secs) { const b = book(save), n = max(1, round(secs)), was = b.won[id], better = !was || n < was, full = () => LIST.every(t => b.won[t.id]), had = full(); if (better) b.won[id] = n; return { secs: n, first: !was, better, best: b.won[id], banner: !had && full() }; }

// ---- who may be seen ----
function calmed(save) { const got = new Set(Array.isArray(save.trophies) ? save.trophies : []), R = root.VillageRules; if (R && R.guardians) try { for (const g of R.guardians(save, R.progress(save, Object.values(C.quests).sort((a, b) => a.chapter - b.chapter || a.order - b.order)))) got.add(g.id); } catch (e) { /* an odd save */ } return ORDER.filter(id => got.has(id)); }
const ready = save => calmed(save).length >= FIRST;
// known: everyone in it has been calmed, so it may be named. open: it can be started. all: for trying things out.
function ladder(save, all) { const met = all ? ORDER : calmed(save); return LIST.map((t, i) => { const known = t.who.every(g => met.includes(g)), won = best(save, t.id), before = i ? LIST[i - 1] : null, free = !before || !!best(save, before.id); return { ...t, n: i + 1, known, won, tries: tries(save, t.id), open: !!all || !!won || known && free, needs: all || won || known && free ? '' : known ? `Win “${before.name}” first.` : 'There’s somebody in this one you haven’t calmed yet.' }; }); }
const hung = save => { const l = LIST.filter(t => best(save, t.id)).map(t => ({ id: t.id, name: t.ribbon, say: t.say, best: best(save, t.id) })); if (l.length === LIST.length) l.unshift({ id: BANNER.id, name: BANNER.name, say: BANNER.say, best: 0 }); return l; };

// ---- the ring ----
function area(t, i) {
  const id = t.who[i], A = root.Remembered.area(id, t.level), D = C.foes[id], G = { ...A.marks.G }; if (!A) return null; const M = A.map.map(r => r.split(''));
  Object.assign(A, { id: 'trial', trial: { id: t.id, n: i + 1, of: t.who.length }, bare: t.rule === 'bare', temper: t.rule === 'temper' ? .15 : 0, goals: [{ do: 'beat', foe: id, text: `${i + 1} of ${t.who.length}: calm ${A.name.replace(/^The /, 'the ')}` }] }); A.marks = { ...A.marks, G };
  if (t.rule === 'company') { A.marks.H = { pack: [HELPER[id], HELPER[id]] }; M[10][11] = M[10][19] = 'H'; }
  if (t.rule === 'friend') { A.marks.H = { pack: [], elite: HELPER[id], trait: 'shielded' }; M[10][19] = 'H'; }
  if (t.rule === 'knots') G.problem = { ...(G.problem || {}), count: ((D.problem || {}).count || 4) + 2, each: null };
  A.map = M.map(r => r.join('')); return A;
}
// Later ones are stronger: health and hits only.
const mods = (t, i) => { const up = 1 + t.more * i; return { hp: t.hp * up, dmg: t.hit * up, speed: SPEED }; };
const share = t => t.rule === 'brisk' ? REST / 2 : REST;
// The moment a guardian is calm: its friends go home, and everybody gets their breath back. Returns how the party goes into the next one.
function rest(W, t) {
  for (const f of [...W.foes]) if (!f.dead) { f.dead = true; f.gone = .5; f.act = 'fall'; f.actT = 0; W.ev.push({ k: 'poof', x: f.x, y: f.y }); } W.foes = []; W.shots = W.shots.filter(s => s.side === 'hero'); W.landing = []; W.pools = W.pools.filter(p => p.kind !== 'fire'); const k = share(t);
  for (const h of root.World.heroes(W)) { h.st = {}; if (h.down) { root.World.revive(W, h, k); continue; } const n = min(h.max - h.hp, round(h.max * k)); if (n > 0) { h.hp += n; W.ev.push({ k: 'heal', u: h, x: h.x, y: h.y, n: round(n) }); } }
}
root.Trials = { LIST, BANNER, ORDER, HELPER, REST, of, check, best, tries, start, win, calmed, ready, ladder, hung, area, mods, share, rest };
if (typeof module !== 'undefined') module.exports = root.Trials;
if (typeof window === 'undefined') return;

// ---- pictures: a rosette for each trial, with its number on, and one long banner ----
const DYE = ['#7FB069', '#D9824B', '#C8553D', '#6A8CAF', '#B07BAC', '#C9A227', '#4F9D9D', '#8C4A6B'], INK = '#142E30';
function ribbon(g, id, x, y, s, blank) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4;
  if (id === BANNER.id) { g.fillStyle = '#8A6A48'; g.fillRect(-46, -40, 92, 8); g.strokeRect(-46, -40, 92, 8); DYE.forEach((c, i) => { const a = -40 + i * 10; g.fillStyle = c; g.beginPath(); g.moveTo(a, -32); g.lineTo(a + 10, -32); g.lineTo(a + 10, 24); g.lineTo(a + 5, 38); g.lineTo(a, 24); g.closePath(); g.fill(); g.lineWidth = 2.5; g.stroke(); }); star(g, 0, -4, 20, '#FFF3D7'); g.restore(); return; }
  const n = LIST.findIndex(t => t.id === id), c = blank ? '#3c5a5b' : DYE[n] || DYE[0]; g.fillStyle = c; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 4, 8); g.lineTo(q * 26, 44); g.lineTo(q * 14, 41); g.lineTo(q * 6, 48); g.lineTo(q * -6, 14); g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 33 : 38; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r - 10); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -10, 23, 0, 7); g.fillStyle = blank ? '#24484a' : '#FFF3D7'; g.fill(); g.lineWidth = 3; g.stroke();
  g.fillStyle = blank ? '#d9d2ba' : INK; g.font = '800 32px Fraunces,Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n + 1, 0, -8); g.restore();
}
function star(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.lineWidth = 3; g.stroke(); }

// ---- the page. k is game.js's toolbox ----
const clock = n => `${floor(n / 60)}:${String(n % 60).padStart(2, '0')}`, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nameOf = id => (Object.values(C.areas).flatMap(a => Object.values(a.marks || {})).find(m => m.guardian === id) || {}).name || C.foes[id].name;
const team = k => k.save.party.slice(0, 3), lower = n => n.replace(/^The /, 'the ');
// The ladder. Resolves with the id of the trial to start, or null to go home.
const choose = (k, at) => new Promise(done => {
  k.card(); const el = k.panel('<div class="tr"><div class="tr-l"><h2>Guardian Trials</h2><div class="tr-rungs"></div></div><div class="tr-r"></div><div class="tr-foot"><div class="tr-who"></div></div></div>', []), $ = q => el.querySelector(q), end = v => { k.hide(); done(v); };
  const l = ladder(k.save, k.all); let now = l.find(t => t.id === at) || l.find(t => t.open && !t.won) || l[l.length - 1];
  const button = (cls, text, f) => { const b = document.createElement('button'); b.className = cls; b.textContent = text; b.onclick = () => { k.beep('tap'); f(); }; return b; };
  const rungs = l.map(t => { const b = document.createElement('button'); b.append(k.paint(46, 46, g => ribbon(g, t.id, 23, 23, 46, !t.won))); b.insertAdjacentHTML('beforeend', t.won ? `<small>${clock(t.won)}</small>` : `<small>${t.open ? 'Open' : 'Shut'}</small>`); b.className = t.won ? 'won' : t.open ? '' : 'shut'; b.dataset.id = t.id; b.setAttribute('aria-label', `Trial ${t.n}${t.known ? ', ' + t.name : ''}${t.won ? ', won' : t.open ? '' : ', shut'}`); b.onclick = () => { k.beep('pick'); now = t; tell(); }; $('.tr-rungs').append(b); return b; });
  const go = button('go', 'Start', () => now.open && end(now.id)), foot = $('.tr-foot');
  const who = () => { const w = $('.tr-who'); w.innerHTML = ''; for (const h of team(k)) w.append(k.face(h, 44, 'happy')); }; who();
  foot.append(...(k.save.heroes.length > 1 ? [button('', 'Party', async () => { const was = [...k.save.party]; if (!await k.party()) { k.save.party = was; k.commit(); } choose(k, now.id).then(done); })] : []), button('', 'Bag', () => k.host.bag(team(k)[0], who)), button('', 'Home', () => end(null)), go);
  function tell() {
    rungs.forEach((b, i) => b.setAttribute('aria-pressed', String(l[i] === now))); go.disabled = !now.open; const r = $('.tr-r');
    if (!now.known && !now.open) { r.innerHTML = `<h3>Not yet</h3><p>${esc(now.needs)}</p>`; return; }
    r.innerHTML = `<h3>${esc(now.name)}</h3><div class="tr-foes"></div><p class="tr-rule">${esc(now.tell)}</p><p>${now.needs ? esc(now.needs) : now.won ? `Your best is <b>${clock(now.won)}</b>.` : `Suits a party of about level ${now.suits}. You’re ${k.save.level}.`}</p><p class="tr-fine">${now.rule === 'brisk' ? 'The fallen still get up.' : 'In between, everyone mends about a third.'} Bags stay shut.</p>`;
    for (const g of now.who) { const c = k.face(g, 50, 'calm'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', nameOf(g)); r.querySelector('.tr-foes').append(c); }
  }
  tell(); k.beep('page');
});
const ask = (k, html, pic, buttons) => new Promise(done => { k.card(); const el = k.panel(`<div class="tr-end">${html}</div>`, buttons.map(([t, v]) => [t, () => { k.hide(); done(v); }])); if (pic) el.querySelector('.tr-end').prepend(pic); k.settle(); });
// One go at a trial: every fight, then what became of it.
const Q = () => root.Quips, line = (k, q) => q && { text: q.text, heard: () => { if (Q().tell(k.save, q)) k.commit(); } };
async function run(k, t) {
  start(k.save, t.id); k.commit(); let at = null, secs = 0, got = null, fell = null, lead = team(k).includes(k.save.lead) ? k.save.lead : team(k)[0]; const n = t.who.length;
  for (let i = 0; i < n; i++) {
    const last = i === n - 1; k.host.mods = mods(t, i); k.host.after = last ? 'Take a bow' : 'Next';
    k.host.trial = {
      calm(W) { if (W.over) return { a: '', b: '' }; secs += W.t - W.fightAt; rest(W, t); at = root.World.state(W); lead = W.lead; if (last) { got = win(k.save, t.id, secs); k.commit(); return { a: 'That’s the lot', b: `All ${n} calmed in ${clock(got.secs)}.`, say: Q() && line(k, Q().guard(k.save, t.who[i], 'won')) }; } return { a: `${i + 1} of ${n} calmed`, b: `Next, ${lower(nameOf(t.who[i + 1]))}.`, say: Q() && line(k, Q().breather(k.save, t.who[i], t.who[i + 1])) }; },
      lost(W) { const f = W.fight; fell = { i, left: f ? max(1, round(f.hp / f.max * 100)) : 100 }; return 'Everybody needs a sit down'; },
    };
    const r = await k.fight(area(t, i), { party: team(k), lead, start: at }); if (r.fell || !r.finished) return { fell, left: !r.fell }; if (r.gaveUp && !last) return { left: true };
  }
  return { got };
}
async function visit(k) {
  let id = null, again = false;
  for (;;) {
    if (!again) { id = await choose(k, id); if (!id) return; } again = false; const t = of(id), r = await run(k, t); k.host.trial = null; if (r.left) return;
    if (r.got) {
      const g = r.got, box = document.createElement('div'); box.className = 'tr-won'; box.append(k.paint(104, 104, c => ribbon(c, t.id, 52, 52, 100))); if (g.banner) box.append(k.paint(104, 104, c => ribbon(c, BANNER.id, 52, 52, 100)));
      if (!await ask(k, `<div><h2>${esc(g.banner ? BANNER.name : t.ribbon)}</h2><p>${esc(g.banner ? BANNER.say : t.say)}</p><p><b>${clock(g.secs)}</b> ${g.better ? g.first ? 'and a ribbon for The Wall.' : 'and that’s your best yet.' : `this time. Your best is ${clock(g.best)}.`}</p></div>`, box, [['More trials', true], ['Home', false]])) return; const l = ladder(k.save, k.all), i = l.findIndex(x => x.id === t.id); id = g.first && l[i + 1] && l[i + 1].open ? l[i + 1].id : id; continue;
    }
    const f = r.fell || { i: 0, left: 100 }, who = nameOf(t.who[f.i]), small = k.save.level < t.suits - 1, kind = Q() && Q().guard(k.save, t.who[f.i], 'lost'); if (kind && Q().tell(k.save, kind)) k.commit();
    if (!await ask(k, `<div><h2>So close</h2><p>${esc(who)} was down to ${f.left}%. That was number ${f.i + 1} of ${t.who.length}.</p>${kind ? `<p class="tr-kind">${esc(kind.text)}</p>` : ''}${small ? `<p>This one suits a party of about level ${t.suits}. You’re ${k.save.level}.</p>` : ''}</div>`.replace('So close', f.left <= 25 && f.i === t.who.length - 1 ? 'So close' : 'That’ll do for now'), k.face(t.who[f.i], 84, 'calm'), [['Try again', true], ['Home', false]])) return; again = true;
  }
}
Object.assign(root.Trials, { ribbon, visit, clock });
})(typeof window === 'undefined' ? globalThis : window);
