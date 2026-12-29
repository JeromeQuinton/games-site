// Send a friend your wood: ten letters that hold a Deep Wood run's maps, crowds and gift choices, how deep somebody got in it and with whom. Nothing is sent anywhere and nobody is named.
// Rules load in Node after daily.js. Send.code({ seed, lands, depth, party, lent }) -> 'K7RMT-4XQ9P' or ''. Send.read(text) -> the same again, or throws with .why, a key of WRONG. Send.open(save, go, done) is the sheet at the wood's door.
// Behind ?send=1 until it is chosen. In the save, only if used: save.sent { code, best, tries, run }. run is a Deep run { depth, start, seed, gifts, lands, foes, found }; save.deep is never touched.
(function (root) {
'use strict';
const C = root.Content, { floor, min, max } = Math;
// RAISE THIS whenever Deep.area, Deep.offer or the lent skills in Daily.of come out differently, or an old code gives a different wood. test/send.test.js notices.
const VERSION = 1, VERSIONS = 16;
const ABC = '23456789CDFGHJKMNPQRTVWXY', N = ABC.length, LONG = 10, CHECK = 2048, HEROES = ['sorrel', 'kit', 'moss', 'purl', 'brass', 'nim'], DEEP = 127; // no 0 O 1 I L, no Z B S (they look like 2 8 5), and no A E U, so no code spells a word
const WRONG = { none: 'There’s no code in that. It’s ten letters and numbers, like ', short: 'That’s only part of a code. There should be ten.', bad: 'Nobody knows that wood. One of the letters may be wrong.', old: 'That wood has grown over since. Ask for a new code.', newer: 'That wood is newer than this copy of the game. Close the game, open it again and try once more.' };
const no = k => { throw Object.assign(new Error(k), { why: k }); };
const sum = n => { let h = 0x811c9dc5; for (const c of 'wood' + n) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) % CHECK; };
const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
// Mixed radix, biggest first. Everything stays under 25 to the 10th, well inside a whole number.
const PARTS = [['version', VERSIONS], ['depth', DEEP + 1], ['lent', 2], ['party', 64], ['lands', 8], ['seed', 10000]];
function code(o, version = VERSION) {
  const party = (o.party || []).reduce((n, h) => n | (1 << HEROES.indexOf(h)), 0), v = { version: version % VERSIONS, depth: min(DEEP, o.depth), lent: o.lent ? 1 : 0, party, lands: o.lands, seed: o.seed };
  if (!(o.party || []).length || o.party.length > 3 || o.party.some(h => !HEROES.includes(h)) || !whole(v.seed, 1, 9999) || !whole(v.lands, 1, root.Deep.LANDS.length) || !whole(v.depth, 1, DEEP)) return '';
  let n = 0; for (const [k, size] of PARTS) n = n * size + v[k]; n = n * CHECK + sum(n); let s = ''; for (let i = 0; i < LONG; i++) { s = ABC[n % N] + s; n = floor(n / N); }
  // Each letter leans on the one before, so two codes from one wood don't look the same.
  let last = 7, out = ''; for (const c of s) { last = (ABC.indexOf(c) + last * 2 + 3) % N; out += ABC[last]; } return out.slice(0, 5) + '-' + out.slice(5);
}
const LIKE = { S: '5', Z: '2', B: '8' }, alike = c => LIKE[c] || c;
const tidy = t => [...String(t || '').toUpperCase()].map(alike).filter(c => ABC.includes(c)).join('');
// Somebody may paste the whole message, so a code is looked for inside it first.
function find(text) { const t = String(text || '').toUpperCase().replace(/[‐-―−]/g, '-'), m = t.match(new RegExp(`(?<![A-Z0-9])[${ABC}]{5}\\s*-\\s*[${ABC}]{5}(?![A-Z0-9])`, 'g')); if (m) return tidy(m[m.length - 1]); return /^[A-Z0-9\s-]{1,24}$/.test(t) ? [...t.replace(/[\s-]/g, '')].map(alike).join('') : ''; }
function read(text) {
  const t = find(text); if (!t) no('none'); if (t.length < LONG) no('short'); if (t.length > LONG || [...t].some(c => !ABC.includes(c))) no('bad');
  let last = 7, n = 0; for (const c of t) { const i = ABC.indexOf(c), d = ((i - last * 2 - 3) % N + N) % N; last = i; n = n * N + d; }
  const check = n % CHECK; n = floor(n / CHECK); if (sum(n) !== check) no('bad'); const v = {}; for (const [k, size] of [...PARTS].reverse()) { v[k] = n % size; n = floor(n / size); } if (n) no('bad');
  if (v.version !== VERSION % VERSIONS) no((VERSION - v.version + VERSIONS) % VERSIONS < VERSIONS / 2 ? 'old' : 'newer');
  const party = HEROES.filter((h, i) => v.party >> i & 1); if (!party.length || party.length > 3 || !whole(v.seed, 1, 9999) || !whole(v.lands, 1, root.Deep.LANDS.length) || v.depth < 1) no('bad');
  return { code: t.slice(0, 5) + '-' + t.slice(5), seed: v.seed, lands: v.lands, depth: v.depth, party, lent: !!v.lent };
}
const of = (run, party, lent) => code({ seed: run.seed, lands: run.lands || root.Deep.LANDS.length, depth: run.depth, party, lent });
const names = l => l.map(h => C.heroes[h].name).join(', ').replace(/, ([^,]*)$/, ' and $1');
const text = (c, title) => { const o = read(c); return `I got to depth ${o.depth} in the Deep Wood of ${title} with ${names(o.party)}. The same wood is yours to try: ${o.code}\nPaste this at the Notice board, under Deep Wood, A friend’s wood.`; };

const fresh = o => ({ depth: 1, start: root.Daily.START, seed: o.seed, gifts: [], lands: o.lands, foes: 0, found: 0 });
// The same maps and crowds as the one who sent it. Mr Oddment sells to a purse that isn't there, so something to find waits in his place.
function area(run) { const A = root.Deep.area(run); for (const k in A.marks) if (A.marks[k].peddler) A.marks[k] = { secret: 'deep-find', name: 'Mr Oddment’s spare change', loot: 'small' }; return Object.assign(A, { road: false, below: undefined }); }
const kit = (run, hero, look) => root.Daily.kit({ ...run, day: run.seed }, hero, look), chance = run => root.Daily.chance({ ...run, day: run.seed }), rests = (run, d) => root.Daily.rests(run.seed, d);
const num = (v, d = 0) => typeof v === 'number' && isFinite(v) ? max(0, floor(v)) : d;
// What the save holds of a friend's wood: null if there is none, or it can no longer be read.
function kept(save) {
  const s = save.sent; if (!s || typeof s !== 'object') return null; let o; try { o = read(s.code); } catch (e) { return null; } const r = s.run && typeof s.run === 'object' && num(s.run.depth) > 0 && Array.isArray(s.run.gifts) ? s.run : null;
  return { ...o, best: num(s.best), tries: num(s.tries), run: r && { ...fresh(o), depth: num(r.depth, 1), foes: num(r.foes), found: num(r.found), gifts: r.gifts.filter(root.Deep.gift), owes: !!r.owes, over: !!r.over, rest: num(r.rest) % root.Deep.EVERY ? 0 : num(r.rest), rests: Array.isArray(r.rests) ? r.rests.filter(id => root.Deep.RESTS.some(q => q.id === id)) : [], ...(r.done && typeof r.done === 'object' ? { done: { depth: num(r.done.depth), kills: num(r.done.kills), found: num(r.done.found) } } : {}) } };
}
function keep(save, o, run) { const k = kept(save), same = k && k.code === o.code; save.sent = { code: o.code, best: same ? k.best : 0, tries: same ? k.tries : 0, run }; return run; }
// The run is over. by: how much deeper than the friend, below nought if not as deep.
function finish(save, o, run) { const k = kept(save), before = k && k.code === o.code ? k.best : 0; save.sent = { code: o.code, best: max(before, run.depth), tries: (k && k.code === o.code ? k.tries : 0) + 1, run: null }; return { by: run.depth - o.depth, better: run.depth > before, best: save.sent.best, back: of({ ...run, depth: save.sent.best }, o.party, true) }; }
const some = n => n === 1 ? 'one' : n < 10 ? ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] : String(n);
const verdict = (o, r) => r.by > 0 ? `That’s ${some(r.by)} deeper than your friend.` : r.by === 0 ? 'Exactly as deep as your friend. Somebody has to go again.' : `Your friend got ${some(-r.by)} deeper.`;

root.Send = { VERSION, ABC, HEROES, WRONG, code, read, of, text, names, fresh, area, kit, chance, rests, kept, keep, finish, verdict, on: typeof location !== 'undefined' && new URLSearchParams(location.search).get('send') === '1' };
if (typeof module !== 'undefined') module.exports = root.Send;
if (typeof window === 'undefined') return;

// ---- the wood's door ----
const D = document, EXAMPLE = 'K7RMT-4XQ9P';
root.Send.copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { } try { const a = D.createElement('textarea'); a.value = t; a.className = 'ch-off'; D.body.append(a); a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, t.length); const ok = D.execCommand('copy'); a.remove(); return ok; } catch (e) { return false; } };
// go(o, again) starts the run; done() is called if you change your mind. The keys are our own: a phone held sideways hides the game behind its keyboard.
root.Send.open = (save, go, done) => {
  const el = D.getElementById('sheet'), $ = q => el.querySelector(q), snd = n => { try { root.Sound.play(n); } catch (e) { } }, off = () => { el.hidden = true; el.innerHTML = ''; removeEventListener('keydown', key, true); }, shut = () => { off(); done(); };
  let typed = '', found = null;
  const frame = (h, body) => { el.innerHTML = `<div class="ch sd" role="dialog" aria-label="${h}"><div class="ch-head"><h2>${h}</h2><button class="ch-back">Back</button></div>${body}</div>`; el.hidden = false; $('.ch-back').onclick = () => { snd('tap'); found && !kept(save) ? typing() : shut(); }; };
  function key(e) { if (el.hidden || !$('#sd-in')) return; const k = alike(e.key.toUpperCase()); if (e.key === 'Escape') { e.preventDefault(); shut(); } else if (e.ctrlKey || e.metaKey || e.altKey) return; else if (k === 'BACKSPACE') { e.preventDefault(); press(''); } else if (k.length === 1) { e.preventDefault(); if (ABC.includes(k)) press(k); } e.stopPropagation(); }
  const say = t => { const p = $('#sd-say'); if (p) p.textContent = t; };
  const write = () => { const i = $('#sd-in'); if (i) i.value = typed.length > 5 ? typed.slice(0, 5) + '-' + typed.slice(5) : typed; };
  const take = t => { try { const o = read(t); snd('page'); meet(o); } catch (e) { snd('empty'); say((WRONG[e.why] || WRONG.bad) + (e.why === 'none' ? EXAMPLE + '.' : '')); } };
  const press = k => { if (!k) typed = typed.slice(0, -1); else if (typed.length < LONG) typed += k; snd('tap'); write(); if (k && typed.length === LONG) take(typed); else say('Ten letters and numbers.'); };
  function typing() {
    found = null; frame('A friend’s wood', `<div class="sd-two"><section><p id="sd-say" role="status">Type the code your friend sent, or paste the whole message.</p><input id="sd-in" inputmode="none" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Your friend’s code" placeholder="${'·'.repeat(5)}-${'·'.repeat(5)}"><button class="ch-go" id="sd-paste">Paste</button></section><div class="sd-keys">${[...ABC].map(c => `<button data-k="${c}">${c}</button>`).join('')}<button data-k="" class="sd-del" aria-label="Rub out">⌫</button></div></div>`);
    write(); el.querySelectorAll('.sd-keys button').forEach(b => { b.onclick = () => press(b.dataset.k); }); const i = $('#sd-in');
    i.onpaste = e => { e.preventDefault(); take((e.clipboardData || root.clipboardData).getData('text')); }; i.oninput = () => { const t = i.value; if (tidy(t).length >= LONG) take(t); else { typed = tidy(t); write(); } };
    $('#sd-paste').onclick = async () => { let t; try { t = await navigator.clipboard.readText(); } catch (e) { i.focus(); return say('Hold the box above, then choose Paste. Or type the code.'); } take(t); };
  }
  function meet(o) {
    found = o; const k = kept(save), same = k && k.code === o.code, run = same && k.run && !k.run.over ? k.run : null, busy = !same && k && k.run && !k.run.over && k.run.depth > 1;
    const past = c => C.questList().filter(q => q.chapter === c && !q.optional).every(q => save.flags['quest-' + q.id]), later = o.lands > (past(3) ? 6 : past(2) ? 5 : past(1) ? 3 : 2);
    frame('A friend’s wood', `<div class="sd-meet"><div class="who"></div><div><h3>Your friend reached depth ${o.depth}</h3><p>${o.lent ? 'With the same three, lent the same strength.' : `With ${names(o.party)}, and gear of their own.`} ${same && k.best ? `Your deepest here is ${k.best}.` : 'You get the same maps and the same foes, and heroes and strength are lent.'}</p></div></div>${busy ? `<p class="sd-warn">You’re at depth ${k.run.depth} in another friend’s wood. Going in here ends that one.</p>` : later ? '<p class="sd-warn">Somebody from later in your story may be guarding this one.</p>' : ''}<div class="sd-row"><button id="sd-other">Another code</button><button class="ch-go" id="sd-go">${run ? 'Carry on, depth ' + run.depth : same && k.tries ? 'Go again' : 'Go in'}</button></div>`);
    for (const h of o.party) $('.who').append(root.Game.portrait(h, 64, 'happy'));
    $('#sd-other').onclick = () => { snd('tap'); typed = ''; typing(); }; $('#sd-go').onclick = () => { off(); go(o, run); };
  }
  addEventListener('keydown', key, true); const k = kept(save); if (k) meet(k); else typing();
};
})(typeof window === 'undefined' ? globalThis : window);
