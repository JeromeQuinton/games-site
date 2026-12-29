// How hard the wood is: gentle, steady or fierce. Steady is the game as tuned and changes nothing at all.
// What never changes: how fast foes move, how long they warn, how a strike lands. Hard.mods(own, save, area) goes into World.create; Hard.apply(W, save) changes a visit under way.
(function (root) {
'use strict';
// harm: what the party loses when hit. hp: ordinary foes' health. big: extra for big ones, small bosses and guardians. hearts: what a heart mends. luck: how many finds. finds: how often a find is Rare or better.
const KINDS = {
  gentle: { name: 'Gentle', text: 'Hits hurt a third less, foes tire sooner and hearts mend more.', harm: .65, hp: .85, big: .85, hearts: 1.5, luck: 1, finds: 1 },
  steady: { name: 'Steady', text: 'The wood as it’s meant to be.', harm: 1, hp: 1, big: 1, hearts: 1, luck: 1, finds: 1 },
  fierce: { name: 'Fierce', text: 'Hits hurt far more and big foes last a little longer. More finds, and better ones.', harm: 1.6, hp: 1, big: 1.2, hearts: 1, luck: 1.4, finds: 1.5 },
};
const IDS = Object.keys(KINDS), WORLD = ['harm', 'hp', 'big', 'hearts', 'luck', 'finds'];
const of = save => { const k = save && save.settings && save.settings.foes; return IDS.includes(k) ? k : 'steady'; };
// The yard, the fair, calm places, the daily wood (start's third argument) and remembered guardians are always steady, so best times and scores stay comparable.
const fixed = A => !!(A && (A.yard || A.memory || A.fair || A.peace || A.id === 'fair'));
function mods(own, save, A) { const id = of(save); if (id === 'steady' || fixed(A)) return own; const m = { ...own }; for (const k of WORLD) m[k] = (m[k] ?? 1) * KINDS[id][k]; return m; }
// Changing your mind in the middle of a visit: foes keep the share of health they had. Finds stay at the easiest choice made since coming in.
function apply(W, save) {
  if (!W || W.hardFixed) return; const now = KINDS[of(save)], was = KINDS[W.hard || W.hard0 || 'steady'], easy = W.hardLeast || was; W.hard = of(save); if (now === was) return;
  const ratio = k => now[k] / was[k], M = W.mods; for (const f of W.foes) { if (f.dead) continue; const r = ratio('hp') * (f.elite || f.guardian ? ratio('big') : 1), share = f.hp / f.max; f.max = Math.max(1, Math.round(f.max * r)); f.hp = Math.min(f.max, Math.max(1, Math.round(f.max * share))); }
  for (const k of ['harm', 'hp', 'big', 'hearts']) M[k] *= ratio(k);
  const least = W.hardLeast = now.finds < easy.finds ? now : easy, had = W.hardHad || was; for (const k of ['luck', 'finds']) M[k] *= least[k] / had[k]; W.hardHad = least;
}

// ---- choosing, on a sheet over whatever is showing ----
function open(done) {
  const D = root.document, G = root.Game, el = D.getElementById('sheet'), now = of(G.save), shut = () => { el.hidden = true; el.innerHTML = ''; if (done) done(); };
  el.innerHTML = '<div class="ch" role="dialog" aria-label="Foes"><div class="ch-head"><h2>How strong are the foes?</h2><button class="ch-back">Back</button></div><div class="ch-row"></div><p class="ch-fine">Change it whenever you like.</p></div>'; el.hidden = false; const row = el.querySelector('.ch-row');
  for (const id of IDS) { const b = D.createElement('button'); b.className = 'ch-card' + (id === now ? ' on' : ''); b.dataset.id = id; b.setAttribute('aria-pressed', String(id === now)); b.innerHTML = `<b>${KINDS[id].name}</b><span>${KINDS[id].text}</span>${id === now ? '<em>Chosen</em>' : ''}`; b.onclick = () => { G.settings({ foes: id }); if (G.dev.W) apply(G.dev.W, G.save); if (root.Sound) try { Sound.play('pick'); } catch (e) { } shut(); }; row.append(b); }
  el.querySelector('.ch-back').onclick = shut;
}
root.Hard = { KINDS, IDS, of, mods, apply, open, word: save => KINDS[of(save)].name, start(W, save, same) { W.hardFixed = !!same || fixed(W.area); W.hard0 = W.hardFixed ? 'steady' : of(save); return W; } };
})(typeof window === 'undefined' ? globalThis : window);

// ---- Settings: one page for the start screen, the pause menu and the village. Each says what it does, happens at once and shows or plays a little of itself.
(function (root) {
'use strict';
const D = root.document, G = () => root.Game, set = () => G().save.settings, play = n => { if (root.Sound) try { Sound.play(n); } catch (e) { } };
const LOUD = [[true, 'On'], [.5, 'Quiet'], [false, 'Off']], ONOFF = [[true, 'On'], [false, 'Off']], SIZE = [['', 'Usual'], ['bigger', 'Bigger'], ['smaller', 'Smaller']], HEARD = 'Everybody budges up.', shake = () => { try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) { } };
const voices = () => !!(root.Narrator && Narrator.any), mute = 'Turn Sounds on to hear it.';
// what: a line or a function giving one. of: the choices, first one shown first. after: the sample.
const PAGES = [
  ['Sound', [
    { k: 'music', name: 'Music', what: 'The tunes, at home and in the woods.', of: LOUD },
    { k: 'sound', name: 'Sounds', what: 'Blows, steps, bells and voices.', of: LOUD, after: () => play('star') },
    { k: 'narrator', name: 'Narrator', what: s => s.sound ? 'Reads some of the story aloud.' : mute, of: ONOFF, unset: true, when: voices, after: v => { if (v && set().sound) Narrator.tell(HEARD); } },
    { k: 'buzz', name: 'Buzzing', what: s => s.calm ? 'Rests while Less movement is on.' : 'The phone buzzes when a blow lands.', of: ONOFF, after: v => { if (v && !set().calm) shake(); } }]],
  ['Playing', [
    { k: 'size', name: 'Fighting buttons', what: 'How big Strike and the skills are.', of: SIZE, unset: '' },
    { k: 'left', name: 'Left-handed', what: 'Strike on the left, walk on the right.', of: ONOFF },
    { name: 'Foes', what: 'How strong they are. Change it any time.', now: () => Hard.word(G().save), go: () => Hard.open(again) },
    { draw: thumbs, alt: 'Where the buttons go' }]],
  ['Seeing', [
    { k: 'big', name: 'Bigger words', what: 'All the writing grows.', of: ONOFF },
    { k: 'contrast', name: 'High contrast', what: 'Darker ground, no haze, sharper edges.', of: ONOFF },
    { k: 'calm', name: 'Less movement', what: 'No shaking, swaying or drifting.', of: ONOFF },
    { draw: wood, alt: 'How the wood looks', moves: true }]],
  ['This phone', [
    { name: 'Full screen', what: 'Hides the bars round the game.', when: () => root.Full && Full.can, now: () => Full.on ? 'On' : 'Off', go: async () => { const me = turn; await Full.toggle(); setTimeout(() => { if (me === turn) again(); }, 250); } },
    { k: 'light', name: 'Lighter drawing', what: 'Plainer pictures, if the phone is slow or hot.', of: ONOFF },
    { name: 'Turn the screen', what: 'If it’s upside down.', when: () => root.Sideways && Sideways.on, now: () => 'Turn', go: () => Sideways.flip() },
    { name: 'Move my game', what: 'Carry it to another phone.', when: () => !G().solo && root.Carry && G().dev.screen !== 'play', now: () => 'Open', go: () => Carry.open(again) },
    { name: 'Play notes', what: 'Kept on this phone and sent nowhere.', when: () => root.Notes, now: () => 'Open', go: notes }]]];
let tab = 0, done = null, turn = 0;
const el = () => D.getElementById('sheet'), make = (tag, cls, text) => { const x = D.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }, again = () => show(tab);
function shut() { turn++; if (root.Narrator) Narrator.hush(); el().hidden = true; el().innerHTML = ''; const f = done; done = null; if (f) f(); }
function frame(title, back) { const e = el(), box = make('div', 'ch op'), head = make('div', 'ch-head'), b = make('button', 'ch-back', 'Done'); turn++; e.innerHTML = ''; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title); b.onclick = () => { play('tap'); back(); }; head.append(b); box.append(head); e.append(box); e.hidden = false; e.scrollTop = 0; return { box, head, b }; }
function show(n) {
  tab = n; const { box, head } = frame('Settings', shut), tabs = make('div', 'op-tabs'), grid = make('div', 'op-grid'), me = turn; head.prepend(tabs);
  PAGES.forEach(([name], i) => { const b = make('button', i === n ? 'on' : '', name); b.setAttribute('aria-pressed', String(i === n)); b.onclick = () => { play('tap'); show(i); }; tabs.append(b); });
  const words = []; for (const o of PAGES[n][1]) {
    if (o.when && !o.when()) continue; if (o.draw) { const pane = make('div', 'op-pane'); pane.append(sample(o, me)); grid.append(pane); continue; }
    const b = make('button', 'op-row'), now = make('em'), told = make('span'), at = () => { const v = set()[o.k] ?? o.unset, i = o.of.findIndex(c => c[0] === v); return i < 0 ? o.of.findIndex(c => !!c[0] === !!v) : i; };
    b.dataset.k = o.k || o.name; b.append(make('b', '', o.name), now, told); const word = () => { now.textContent = o.of ? o.of[at()][1] : o.now(); told.textContent = typeof o.what === 'function' ? o.what(set()) : o.what; b.classList.toggle('off', now.textContent === 'Off'); }; word(); words.push(word); grid.append(b);
    b.onclick = () => { if (!o.of) { play('tap'); return o.go(); } const v = o.of[(at() + 1) % o.of.length][0]; G().settings({ [o.k]: v }); play('tap'); if (o.after) o.after(v); words.forEach(w => w()); };
  }
  box.append(grid);
}
function notes() { const { box, head, b } = frame('Play notes', again), page = make('div', 'op-notes'), copy = make('button', '', 'Copy'); b.textContent = 'Back'; head.prepend(make('h2', '', 'Play notes'), copy); copy.onclick = async () => { play('tap'); copy.textContent = await Notes.copy(G().save) ? 'Copied' : 'Take a picture instead'; }; for (const p of Notes.pages(G().save)) { page.append(make('h3', '', p.name)); const l = make('dl'); for (const [q, a] of p.rows) l.append(make('dt', '', q), make('dd', '', a)); page.append(l); } box.append(page); }
// The samples: a little screen that follows the settings beside it.
function sample(o, me) {
  const c = make('canvas', 'op-see'), z = Math.min(2, root.devicePixelRatio || 1); c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.alt); let was = '';
  const step = ms => { if (me !== turn || !c.isConnected && was) return; const w = c.clientWidth, h = c.clientHeight, s = set(), key = [w, h, s.size, s.left, s.calm, s.contrast].join(); if (w && h && (key !== was || o.moves && !s.calm)) { if (c.width !== Math.round(w * z) || c.height !== Math.round(h * z)) { c.width = Math.round(w * z); c.height = Math.round(h * z); } was = key; const g = c.getContext('2d'); g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, w, h); o.draw(g, w, h, s.calm ? 0 : ms / 1000, s); } requestAnimationFrame(step); };
  requestAnimationFrame(step); return c;
}
const dot = (g, x, y, r, fill, line) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.stroke(); } };
function thumbs(g, w, h, t, s) {
  const H = Math.min(h - 8, (w - 8) / 2), W = H * 2, x0 = (w - W) / 2, y0 = (h - H) / 2, k = { bigger: 1.14, smaller: .87 }[s.size] || 1, X = u => x0 + (s.left ? 1 - u : u) * W, u = H / 390 * k; g.fillStyle = '#2f5d4a'; g.beginPath(); g.roundRect(x0, y0, W, H, 8); g.fill(); g.lineWidth = 2; g.strokeStyle = '#FFF3D7'; g.stroke();
  const at = (r, b, q, c) => dot(g, X(1 - (14 / k + r + q) * u / W), y0 + H - (16 / k + b + q) * u, q * u, c, '#FFF3D7'); g.lineWidth = 1.5; at(0, 0, 54, '#FFBC62'); at(118, -4, 39, '#24484a'); at(98, 80, 39, '#24484a'); at(10, 116, 34, '#7a5ca8'); g.lineWidth = 2; dot(g, X(.16), y0 + H * .72, H * .13, '#ffffff22', '#ffffff99'); dot(g, X(.18), y0 + H * .7, H * .06, '#FFF3D7');
}
function wood(g, w, h, t, s) {
  g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 12); g.clip(); g.fillStyle = s.contrast ? '#1b3a30' : '#4d8a5c'; g.fillRect(0, 0, w, h); g.strokeStyle = s.contrast ? '#2a5242' : '#79b573'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = (i * 61) % w, y = 12 + (i * 37) % h, b = s.calm ? 0 : Math.sin(t * 2 + i) * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + b - 3, y - 9); g.moveTo(x, y); g.lineTo(x + b + 4, y - 8); g.stroke(); }
  g.lineWidth = 3; g.beginPath(); g.ellipse(w * .66, h * .8, Math.min(w * .22, 52), h * .15, 0, 0, 7); g.fillStyle = '#ff3f3a77'; g.fill(); g.strokeStyle = '#fff'; g.stroke();
  const fig = (id, x, face) => { try { root.Art.unit(g, id, x, h * .86, h * .66, { t, pose: 'idle', face }); } catch (e) { } }; fig('sorrel', w * .3, 1); fig('mite', w * .66, -1); if (!s.contrast) { const m = s.calm ? 0 : Math.sin(t * .6) * 20, q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#dfeee055'); q.addColorStop(1, '#dfeee00a'); g.fillStyle = q; g.beginPath(); g.ellipse(w * .5 + m, h * .2, w * .6, h * .4, 0, 0, 7); g.fill(); } g.restore();
}
root.Options = { PAGES, open(f) { done = typeof f === 'function' ? f : null; tab = 0; show(0); } };
})(typeof window === 'undefined' ? globalThis : window);

// ---- An unsteady finger often taps twice. A second tap on the same spot, straight after the first, never presses something that has only just appeared there, and never buys, sells, saves or switches the same thing again.
(function (root) {
'use strict';
if (!root.document) return;
const SOON = 400, NEAR = 26, ONCE = '#skip,#card .row .go,.buy,.vl-main,.vl-go,.bg-btn,.gold,[aria-pressed]', says = b => b ? ((b.getAttribute('aria-label') || '') + b.textContent).replace(/[\d,.]+/g, '') : ''; let last = null;
root.document.addEventListener('click', e => {
  if (!e.isTrusted || !e.detail) return; const b = e.target.closest && e.target.closest('button'), t = e.timeStamp; const fight = b && b.closest('#play');
  if (last && b && !fight && t - last.t < SOON && Math.hypot(e.clientX - last.x, e.clientY - last.y) < NEAR && !b.matches('.vl-tap,.vl-step button,.vl-piece') && (b !== last.b && says(b) !== last.says || b.matches(ONCE))) { e.stopImmediatePropagation(); e.preventDefault(); return; }
  last = { t, x: e.clientX, y: e.clientY, b, says: says(b) };
}, true);
})(typeof window === 'undefined' ? globalThis : window);

