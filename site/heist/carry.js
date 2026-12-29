// Copying progress to another phone or browser: a line of letters, copied there and pasted here. Nothing is sent anywhere by the game.
// The rules run in Node too: Carry.pack(save) -> Promise(code), Carry.read(text) -> a plain record, or throws an error whose `why` is a key of WRONG.
// A code: HEIST1=<d or p><letters>=<eight letters that check the rest>. d is squeezed (deflate), p is plain. Only + and / besides letters and digits, because chat apps eat _ and *.
((root) => {
'use strict';
const KEY = 'omf:1', ASIDE = 'omf:1:before', MOST = { text: 400000, raw: 600000, deep: 14 };
// Belongs to the phone, not to the player: these stay as they are wherever a code is pasted.
const HERE = ['sound', 'buzz', 'shake', 'lite', 'pace', 'full'];
const WRONG = {
  empty: 'Paste your code in the box first.',
  none: 'There’s no Stairway to Heist code in that. On your other phone, open Options, tap Copy my progress, and paste all of it here.',
  other: 'That code is from a different game. This one needs a code that starts with HEIST1.',
  part: 'Part of the code is missing. Copy it again on your other phone, and paste all of it.',
  bad: 'The code got changed on the way, so it can’t be used. Copy it again on your other phone.',
  newer: 'That code comes from a newer version of the game. Close the game here, open it again, then paste the code once more.',
  huge: 'That’s much too long to be a code. Paste just the code.',
  same: 'That’s the progress you already have here, so there’s nothing to do.',
  room: 'This browser is full, or won’t let the game save. Free some space, or open the game outside a private window, then try again.'
};
const no = why => { throw Object.assign(new Error(why), { why }); };
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), list = v => Array.isArray(v) ? v : [];

// ---- letters
const sum = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16).padStart(8, '0'); };
const letters = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s).replace(/=+$/, ''); };
async function squeeze(a) { const r = new Blob([a]).stream().pipeThrough(new CompressionStream('deflate-raw')); return new Uint8Array(await new Response(r).arrayBuffer()); }
// Undoing deflate by hand, so that a code made by a new browser also opens in one too old to do it. Stops at `most` bytes.
function inflate(src, most) {
  let at = 0, bit = 0, have = 0, out = new Uint8Array(65536), n = 0;
  const bits = k => { while (have < k) { if (at >= src.length) no('bad'); bit |= src[at++] << have; have += 8; } const v = bit & (1 << k) - 1; bit >>>= k; have -= k; return v; };
  const push = b => { if (n >= most) no('bad'); if (n === out.length) { const o = new Uint8Array(n * 2); o.set(out); out = o; } out[n++] = b; };
  const table = lens => { const count = new Uint16Array(16), first = new Uint16Array(16), sym = []; for (const l of lens) count[l]++; count[0] = 0; for (let i = 1; i < 16; i++) first[i] = first[i - 1] + count[i - 1]; lens.forEach((l, i) => { if (l) sym[first[l]++] = i; }); return { count, sym }; };
  const next = t => { let code = 0, first = 0, i = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.count[l]; if (code - first < c) return t.sym[i + code - first]; i += c; first = first + c << 1; code <<= 1; } no('bad'); };
  const LEN = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], DIST = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  for (let end = 0; !end;) {
    end = bits(1); const kind = bits(2); if (kind === 3) no('bad');
    if (!kind) { bit = have = 0; if (at + 4 > src.length) no('bad'); const l = src[at] | src[at + 1] << 8; if ((l ^ 0xffff) !== (src[at + 2] | src[at + 3] << 8)) no('bad'); at += 4; if (at + l > src.length) no('bad'); for (let i = 0; i < l; i++) push(src[at++]); continue; }
    let L, D;
    if (kind === 1) { L = table(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = table(Array(30).fill(5)); }
    else {
      const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, c = Array(19).fill(0); for (let i = 0; i < hc; i++) c[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3);
      const t = table(c), all = []; while (all.length < hl + hd) { const s = next(t); if (s < 16) all.push(s); else { if (s === 16 && !all.length) no('bad'); const v = s === 16 ? all.at(-1) : 0; for (let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); k; k--) all.push(v); } }
      if (all.length > hl + hd) no('bad'); L = table(all.slice(0, hl)); D = table(all.slice(hl));
    }
    for (;;) {
      const s = next(L); if (s === undefined) no('bad'); if (s < 256) { push(s); continue; } if (s === 256) break;
      const i = s - 257; if (i > 28) no('bad'); const l = LEN[i] + bits(i < 8 || i === 28 ? 0 : (i >> 2) - 1), d = next(D); if (!(d < 30)) no('bad');
      const back = DIST[d] + bits(d < 4 ? 0 : (d >> 1) - 1); if (back > n) no('bad'); for (let k = 0; k < l; k++) push(out[n - back]);
    }
  }
  return out.subarray(0, n);
}

// ---- packing and reading
// Left out: this phone's own settings, a run under way, and what the game makes again by itself (a bag's number and its total, and strangers' bags in buildings this player has never been let into).
function slim(save) {
  const s = { ...save }; for (const k of HERE) delete s[k]; delete s.run;
  if (Array.isArray(s.bags)) s.bags = s.bags.filter(b => !plain(b) || !b.cpu || b.yours || [...list(s.keys), ...list(s.tried)].includes(b.loc)).map(b => { if (!plain(b)) return b; const { id, value, ...rest } = b; return Array.isArray(b.chain) ? rest : { ...rest, value }; }); return s;
}
async function pack(save) {
  const raw = new TextEncoder().encode(JSON.stringify(slim(save))); let body = 'p' + letters(raw);
  try { const d = 'd' + letters(await squeeze(raw)); if (d.length < body.length) body = d; } catch { /* no squeezing here: a longer code, but a good one */ }
  return `HEIST1=${body}=${sum(body)}`;
}
// Nothing in a record may reach an object's own insides or be a number that breaks a line of text.
const tidy = function (k, v) { return !Array.isArray(this) && k && k in {} ? undefined : typeof v === 'string' && v in {} ? null : typeof v === 'number' ? Number.isFinite(v) ? Math.max(-1e15, Math.min(1e15, v)) : null : v; };
function open(json) { let o; try { o = JSON.parse(json, tidy); } catch { no('bad'); } const deep = (v, d) => d > MOST.deep || !!v && typeof v === 'object' && Object.values(v).some(x => deep(x, d + 1)); if (!plain(o) || deep(o, 0)) no('bad'); return o; }
function read(text) {
  text = String(text ?? ''); if (text.length > MOST.text) no('huge'); if (!text.trim()) no('empty');
  // Spaces, line breaks, quote marks and anything else a message adds are not part of a code. The last whole code in the text is the one.
  const t = text.replace(/[^A-Za-z0-9+/=]/g, ''), all = [...t.matchAll(/HEIST1=([dp][A-Za-z0-9+/]*)=([0-9a-f]{8})/g)], m = all.filter(m => sum(m[1]) === m[2]).at(-1);
  if (!m) no(all.length ? 'bad' : /HEIST(?!1=)\d+=/.test(t) ? 'newer' : /HEIST1=/.test(t) ? 'part' : /heist1=/i.test(t) ? 'bad' : /\b[A-Za-z]{3,12}\d{0,2}[.:=~|-][\w+/-]{16,}/.test(text) && !/https?:/i.test(text) ? 'other' : 'none');
  let json; try { const a = Uint8Array.from(atob(m[1].slice(1)), c => c.charCodeAt(0)), raw = m[1][0] === 'd' ? inflate(a, MOST.raw) : a; if (raw.length > MOST.raw) no('bad'); json = new TextDecoder('utf-8', { fatal: true }).decode(raw); } catch { no('bad'); }
  const o = open(json); if (!Number.isFinite(o.runs)) no('bad'); for (const k of HERE) delete o[k]; delete o.run; return o;
}
// Things bought or earned that the game here has never heard of: it is older than the one that made the code, and would lose them.
function lost(from, to) {
  const gone = (a, b, c) => list(a).some(k => typeof k === 'string' && !list(b).includes(k) && !list(c).includes(k)), away = plain(to.away) ? to.away : {};
  return ['keys', 'tried', 'jobs', 'tools', 'robes', 'rides'].some(k => gone(from[k], to[k], away[k])) || gone((from.den || {}).own, (to.den || {}).own) || gone((from.roof || {}).own, (to.roof || {}).own) || plain(from.roof) && from.roof.open === true && !(plain(to.roof) && to.roof.open) || Object.entries(plain(from.gear) ? from.gear : {}).some(([k, g]) => plain(g) && g.better && !(to.gear && to.gear[k])) || Object.entries(plain(from.sec) ? from.sec : {}).some(([k, v]) => plain(v) && v.top > ((to.sec && to.sec[k] || {}).top || 1)) || typeof from.thief === 'string' && from.thief !== to.thief;
}
// Fields a newer version may have added. They are kept as they are. `mine` lists those the game keeps in its own way.
const spare = (old, mine = []) => plain(old) ? Object.fromEntries(Object.entries(old).filter(([k]) => !(k in {}) && !mine.includes(k))) : {};

// ---- the daily heist: one go a day on one phone, whatever is brought in or swapped back
const spent = (d, today) => !!d && [0, 1].includes(d.day - today);
function daily(next, here, today) {
  const d = next.day > today + 1 ? { ...next, day: 0, over: false, out: false, f: 0, total: 0, marks: [] } : next; // a day still to come can't have been played
  return spent(here, today) ? { ...here, best: Math.max(d.best, here.out ? here.total : 0), n: d.n + (d.day === here.day ? 0 : 1) } : d;
}

// ---- keeping both records safe
// Writes each pair in turn and reads it back. If one can't be written, everything is put back as it was.
function put(store, pairs) {
  let had; try { had = pairs.map(([k]) => [k, store.getItem(k)]); } catch { return false; }
  try { for (const [k, v] of pairs) { store.setItem(k, v); if (store.getItem(k) !== v) throw 0; } return true; } catch { /* full or blocked */ }
  for (let i = 0; i < 2; i++) for (const [k, v] of had) try { if (store.getItem(k) === v) continue; if (v === null) store.removeItem(k); else store.setItem(k, v); } catch { /* the other one makes room, then again */ }
  return false;
}
const wrap = (raw, day, mark, at) => `{"v":1,"at":${Math.floor(at) || 0},"day":${Math.floor(day) || 0},"mark":${JSON.stringify(mark)},"save":${raw}}`;
function aside(store) { try { const o = open(store.getItem(ASIDE)); return o.v === 1 && plain(o.save) ? { at: Number.isFinite(o.at) ? o.at : 0, day: Number.isFinite(o.day) ? o.day : 0, mark: typeof o.mark === 'string' ? o.mark : '', save: o.save } : null; } catch { return null; } }
const mark = s => [s.runs, s.banked, s.cash, s.daily && s.daily.day, list(s.jobs).length, list(s.tools).length].join();
const mine = (next, here) => { for (const k of HERE) if (k in here) next[k] = here[k]; next.run = null; return next; };
// What is stored now, or what is being played if nothing was ever stored.
const stored = (store, save) => { let raw = null; try { raw = store.getItem(KEY); open(raw); return raw; } catch { return JSON.stringify(save); } };
// Would bringing something in push out a record put aside earlier? Not when what's here came from a code and hasn't been played: then the first one stays.
const kept = (store, save) => { const a = aside(store); return a && a.mark && a.mark === mark(save) ? a : null; };
// next: a record as the game loads it. here: the one being played. Returns the record to play, or null if nothing changed.
function bring(store, next, here, today, at = Date.now()) {
  const a = kept(store, here), s = mine({ ...next, daily: daily(next.daily, here.daily, today) }, here), raw = a ? JSON.stringify(a.save) : stored(store, here);
  return put(store, [[ASIDE, wrap(raw, s.daily.day, mark(s), a ? a.at : at)], [KEY, JSON.stringify(s)]]) ? s : null;
}
// The two records change places. A daily heist played since the last change comes along.
function swap(store, load, here, today, at = Date.now()) {
  const a = aside(store); if (!a) return null; const next = load(a.save), since = here.daily.day !== a.day, s = mine({ ...next, daily: daily(next.daily, since ? here.daily : null, today) }, here), was = wrap(stored(store, here), s.daily.day, '', at), one = [KEY, JSON.stringify(s)], two = [ASIDE, was];
  return put(store, [one, two]) || put(store, [two, one]) ? s : null; // on a full phone one of the two orders fits
}
const api = { KEY, ASIDE, HERE, WRONG, MOST, pack, read, inflate, slim, lost, spare, daily, spent, put, aside, mark, kept, bring, swap };

// ---- the sheets. K: { $, el, n, save, sheet, load, take, today, count(save) -> [[label, value]], options }
api.sheets = K => {
  const { $, el, n, save, sheet } = K, store = () => { try { return localStorage; } catch { return { getItem() { throw 0; } }; } };
  let code = null, making = null;
  const brief = s => `${n(s.runs)} ${s.runs === 1 ? 'run' : 'runs'}, ${n(s.banked)} stolen`, ends = t => t + ' Nothing here has changed.';
  const card = (title, text, go) => { const b = el('button', 'card'); b.append(el('strong', '', title), el('small', '', text)); b.addEventListener('click', go); return b; };
  const show = (...a) => { sheet(...a, true); const t = $('title'); t.tabIndex = -1; t.focus({ preventScroll: true }); };
  const home = id => { K.options(); const b = document.getElementById(id); if (b) b.focus({ preventScroll: true }); };
  const said = () => { const p = el('p', 'said'); p.setAttribute('role', 'status'); return p; };
  const box = (id, label) => { const t = el('textarea', 'code'), l = el('label', 'small', label); t.id = l.htmlFor = id; t.rows = 5; t.spellcheck = false; for (const k of ['autocomplete', 'autocapitalize', 'autocorrect']) t.setAttribute(k, 'off'); return [l, t]; };
  const make = () => { code = null; const turn = making = pack(save).then(c => { if (making === turn) code = c; return c; }); };

  function part() {
    make(); const d = el('div', 'opts'), a = aside(store()); d.append(el('h3', '', 'Another phone or browser'));
    const add = (id, ...q) => { const b = card(...q); b.id = id; d.append(b); };
    add('carryOut', 'Copy my progress', 'Makes a code to paste on your other phone', give); add('carryIn', 'Bring progress here', 'Paste a code from your other phone', take);
    if (a) { let s = null; try { s = K.load(a.save); } catch { /* can't be read: no button */ } if (s) add('carryBack', 'Swap back', `Brings back what this phone had before: ${brief(s)}. What’s here now, with anything played since, is put aside. Swap again to get it.`, back); }
    return d;
  }
  function give() {
    const say = said(), [l, t] = box('codeOut', 'Your code'); t.readOnly = true; t.value = code || ''; t.addEventListener('focus', () => t.select());
    const copy = async () => {
      const c = code || await making; t.value = c; let ok = false; say.textContent = '';
      try { await navigator.clipboard.writeText(c); ok = true; } catch { try { t.focus({ preventScroll: true }); t.select(); t.setSelectionRange(0, c.length); ok = document.execCommand('copy'); } catch { /* not allowed here */ } }
      if (t.isConnected) say.textContent = ok ? 'Copied. Now paste it in the game on your other phone.' : 'This browser won’t copy it for you. Hold the code, choose Select all, then Copy.';
    };
    const cards = [say, l, t]; if (navigator.share) cards.push(card('Share the code', 'Send it to yourself in a message or a note', async () => { try { await navigator.share({ text: code || await making }); } catch (e) { if (!e || e.name !== 'AbortError') say.textContent = 'Sharing isn’t allowed here. Copy the code instead.'; } }));
    cards.push(el('p', 'small', 'It’s a copy, so your progress stays here too. Runs you play later aren’t in it. Each phone keeps its own sound and comfort settings.'));
    show('Copy my progress', 'On your other phone, open the game, then Options, then Bring progress here.', [], cards, ['Back', '', () => home('carryOut')], ['Copy', '', copy]); copy();
  }
  function take() {
    const say = said(), [l, t] = box('codeIn', 'Your code'); t.placeholder = 'Hold here, then Paste';
    const look = () => {
      try {
        const x = read(t.value), s = K.load(structuredCopy(x)); if (lost(x, s)) no('newer');
        const same = q => JSON.stringify(Object.entries({ ...slim(q), bags: 0, chat: 0, daily: 0 }).sort((a, b) => a[0] < b[0] ? -1 : 1)); if (same(s) === same(K.load(open(stored(store(), save))))) no('same'); ask(s);
      } catch (e) { const why = e && WRONG[e.why] ? e.why : 'bad'; say.textContent = ''; setTimeout(() => { say.textContent = why === 'empty' || why === 'same' ? WRONG[why] : ends(WRONG[why]); say.scrollIntoView({ block: 'nearest' }); }); }
    };
    show('Bring progress here', 'On your other phone, tap Copy my progress in Options. Then paste the code here.', [], [l, t, say], ['Back', '', () => home('carryIn')], ['Check it', 'Changes nothing yet', look]);
  }
  function ask(s) {
    const here = K.load(open(stored(store(), save))), a = aside(store()), stays = kept(store(), save), tab = el('table', 'both'), row = (tag, a) => { const r = el('tr'); a.forEach((v, i) => { const c = el(i && tag === 'td' ? 'td' : 'th', '', v); if (v) c.scope = tag === 'td' ? 'row' : 'col'; r.append(c); }); tab.append(r); }, say = said(), mineNow = K.count(here);
    tab.id = 'both'; row('th', ['', 'In the code', 'Here now']); K.count(s).forEach(([k, v], i) => row('td', [k, v, mineNow[i][1]]));
    const notes = [here.runs > s.runs ? 'Careful: this phone has more runs than the code.' : '', stays ? 'Swap back, in Options, still brings back what this phone had first.' : 'Swap back, in Options, undoes it.', a && !stays ? `Only one is kept, so the one put aside before (${brief(K.load(a.save))}) goes for good.` : '', spent(save.daily, K.today()) ? 'Today’s daily heist stays played.' : ''].filter(Boolean);
    show('Replace your progress?', 'This phone’s progress will be replaced by what’s in the code. They aren’t added together.', [], [tab, ...notes.map(t => el('p', 'small', t)), say], ['Keep mine', '', () => home('carryIn')], ['Replace', '', () => {
      const at = !K.behind() && bring(store(), s, save, K.today()); if (!at || !K.take(at)) { say.textContent = ends(WRONG.room); say.scrollIntoView({ block: 'nearest' }); return; }
      done('Your progress is here', `This phone now has ${brief(save)}. Swap back, in Options, undoes it.`);
    }]); $('left').setAttribute('aria-describedby', 'lead both'); $('left').focus({ preventScroll: true }); // the table is only on this sheet
  }
  const done = (title, text, more = []) => show(title, text, [], more, ['Options', '', () => home('carryBack')], ['Done', '', K.done]);
  function back() {
    const at = !K.behind() && swap(store(), K.load, save, K.today()); if (at && K.take(at)) return done('Swapped back', `This phone now has ${brief(save)}. The other one is put aside: swap again to get it.`);
    done('Not swapped', ends(WRONG.room));
  }
  return part;
};
const structuredCopy = o => JSON.parse(JSON.stringify(o));
if (typeof module !== 'undefined') module.exports = api; root.Carry = api;
})(globalThis);
