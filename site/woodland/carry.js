// Moving progress between two copies of the game: one line of letters, copied here and pasted there. Nothing is sent anywhere.
// Carry.pack(save) -> Promise(text), Carry.read(text) -> Promise({ save, at }) or throws one of WRONG's keys. Carry.open(done) is the sheet. The first two run in Node.
(function (root) {
'use strict';
const TAG = 'WOOD1', ASIDE = 'moss-ember-before', KEY = 'moss-ember-2', MOST = 6e6, HERE = ['settings', 'notes', 'ease', 'last'];
const WRONG = { none: 'There’s no progress in that. Copy it again on the other one.', part: 'Part of that is missing. Copy it again on the other one.', newer: 'That comes from a newer copy of the game. Close this one, open it again and try once more.', bad: 'That couldn’t be read. Nothing here has changed.' };
const no = k => { throw Object.assign(new Error(k), { why: k }); };
const sum = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16).padStart(8, '0'); };
const letters = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const bytes = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function through(a, stream) { const r = new Blob([a]).stream().pipeThrough(stream).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MOST) { r.cancel(); no('bad'); } out.push(value); } const all = new Uint8Array(n); n = 0; for (const v of out) { all.set(v, n); n += v.length; } return all; }

async function pack(save, at = Date.now()) {
  const s = { ...save }; for (const k of HERE) delete s[k]; const raw = new TextEncoder().encode(JSON.stringify({ at, foes: save.settings && save.settings.foes, save: s }));
  let kind = 'p', data = raw; if (typeof CompressionStream !== 'undefined') try { data = await through(raw, new CompressionStream('deflate-raw')); kind = 'd'; } catch (e) { data = raw; }
  const body = kind + letters(data); return `${TAG}.${body}.${sum(body)}`;
}
// Pasted letters can come from anyone, so nothing in them may turn into page code or reach an object's insides.
const tidy = (k, v) => k === '__proto__' || k === 'constructor' || k === 'prototype' || /[<>"`]/.test(k) ? undefined : typeof v === 'string' ? v.replace(/[<>"`]/g, '') : v;
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
function check(s) {
  if (!plain(s) || s.v !== 2 || !num(s.level, 1, 99) || !num(s.xp, 0, 1e9) || !num(s.buttons, 0, 1e9) || !plain(s.flags)) no('bad');
  for (const k of ['heroes', 'party', 'bag', 'memories', 'ledger', 'projects', 'trophies', 'pages', 'items', 'tales', 'parties']) if (s[k] != null && !Array.isArray(s[k])) no('bad');
  for (const k of ['worn', 'perks', 'areas', 'equipped', 'given', 'seeds', 'best', 'seen', 'village', 'loot', 'road', 'rival', 'wanted', 'dares', 'scarf', 'slots', 'style']) if (s[k] != null && !plain(s[k])) no('bad');
  if ((s.ledger || []).concat(s.tales || []).some(l => !plain(l))) no('bad');
  // A trip or a Deep Wood run that makes no sense is left out, so “Carry on” always goes somewhere.
  const whole = v => Number.isInteger(v) && v >= 0, C = root.Content, L = root.Loot, q = s.quest, d = s.deep; if (q && !(plain(q) && whole(q.step) && (!C || Object.hasOwn(C.quests, q.id)))) s.quest = null; if (d && !(plain(d) && whole(d.depth) && d.depth > 0 && [d.start, d.seed, d.lands].every(v => v === undefined || Number.isFinite(v)) && (d.gifts === undefined || Array.isArray(d.gifts)) && (!d.big || C && Object.hasOwn(C.foes, d.big)))) s.deep = null;
  // Vegetables nobody has heard of stay behind, so the larder and the garden always open.
  const V = root.VillageData, v = s.village; if (V && v) { if (v.bag != null) v.bag = plain(v.bag) ? Object.fromEntries(Object.entries(v.bag).filter(([k, n]) => Object.hasOwn(V.ITEMS, k) && whole(n) && n > 0)) : {}; if (v.beds != null) v.beds = Array.isArray(v.beds) ? v.beds.map(b => plain(b) && V.SEEDS.some(q => q.id === b.seed) ? b : null) : []; }
  // What was left on the ground, scenes still to be told and how far each story is: only what makes sense comes along.
  for (const id in s.areas || {}) { const a = s.areas[id]; if (!plain(a)) { delete s.areas[id]; continue; } for (const k of ['lit', 'opened']) if (a[k] != null && !Array.isArray(a[k])) delete a[k]; if (a.goal != null && !whole(a.goal)) a.goal = 0; if (a.by != null) a.by = plain(a.by) ? Object.fromEntries(Object.entries(a.by).filter(([k, g]) => whole(g))) : {}; if (a.owed != null) a.owed = Array.isArray(a.owed) ? a.owed.filter(k => typeof k === 'string' && (!C || Object.hasOwn(C.scenes, k))) : []; if (a.left != null) a.left = Array.isArray(a.left) ? a.left.filter(f => plain(f) && (f.kind === 'buttons' ? whole(f.n) && f.n < 1e4 : plain(f.item) && (!L || !L.base || L.base(f.item.base) && (!f.item.storied || L.storied(f.item.storied))))) : []; }
  if (s.nooks != null) { if (root.Nooks && plain(s.nooks)) s.nooks = root.Nooks.kept(s); else if (!plain(s.nooks)) delete s.nooks; }
  if (s.chosen != null && !(plain(s.chosen) && whole(s.chosen.i) && (!C || Object.hasOwn(C.scenes, s.chosen.id)))) delete s.chosen; if (s.halfway != null) s.halfway = plain(s.halfway) ? Object.fromEntries(Object.entries(s.halfway).filter(([k, i]) => whole(i) && (!C || Object.hasOwn(C.quests, k)))) : {}; if (s.deep && s.deep.done != null && !(plain(s.deep.done) && whole(s.deep.done.depth))) delete s.deep.done;
  if (s.trials !== undefined && root.Trials) { const t = root.Trials.check(s.trials); if (t) s.trials = t; else delete s.trials; }
  if (C && (s.heroes || []).concat(s.party || []).some(h => !C.heroes[h])) no('newer'); if (!L || !L.kit) return s;
  const gear = [...(s.bag || []), ...Object.values(s.worn || {}).flatMap(w => Object.values(w || {}))].filter(Boolean); if (gear.some(i => !plain(i))) no('bad'); if (gear.some(i => !L.base(i.base) || i.storied && !L.storied(i.storied)) || Object.keys(s.perks || {}).some(p => !L.perk(p))) no('newer');
  try { const t = JSON.parse(JSON.stringify(s)); L.ready(t); for (const h of t.heroes || []) { const k = L.kit(t, h); if (!(k.hp > 0) || !(k.power > 0)) no('bad'); } L.stock(t); } catch (e) { no(e.why || 'bad'); } return s;
}
async function read(text) {
  const t = String(text || '').replace(/\s+/g, ''), at = t.lastIndexOf(TAG + '.'); if (at < 0) no(/WOOD\d/.test(t) ? 'newer' : 'none'); const m = /^WOOD1\.([dp][\w-]+)\.([0-9a-f]{8})/.exec(t.slice(at)); if (!m || sum(m[1]) !== m[2]) no('part');
  let o; try { let a = bytes(m[1].slice(1)); if (m[1][0] === 'd') a = await through(a, new DecompressionStream('deflate-raw')); o = JSON.parse(new TextDecoder().decode(a), tidy); } catch (e) { no('bad'); }
  if (!plain(o)) no('bad'); return { save: check(o.save), at: num(o.at, 0, 1e14) ? o.at : 0, foes: typeof o.foes === 'string' ? o.foes : undefined };
}
root.Carry = { pack, read, WRONG };
if (typeof window === 'undefined') return;

// ---- the sheet ----
const D = document, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), G = () => root.Game;
const KEEP = 3, aside = () => { try { const l = JSON.parse(localStorage.getItem(ASIDE)); return Array.isArray(l) ? l.filter(o => o && o.save && o.save.v === 2) : []; } catch (e) { return []; } };
const begun = s => s.outings > 0 || !!s.quest || Object.keys(s.flags || {}).length > 0, quests = s => Object.keys(s.flags || {}).filter(k => k.startsWith('quest-') && s.flags[k]).length;
const when = at => { if (!at) return ''; const m = Math.round((Date.now() - at) / 6e4); return m < 2 ? 'just now' : m < 60 ? m + ' minutes ago' : m < 1440 ? (m < 90 ? 'an hour ago' : Math.round(m / 60) + ' hours ago') : m < 2880 ? 'a day ago' : Math.round(m / 1440) + ' days ago'; };
const facts = s => [['Level', s.level || 1], ['Quests', quests(s)], ['Friends', (s.heroes || []).length], ['Buttons', s.buttons || 0], ['Deep Wood', s.best && s.best.deep || 0]];
async function toClipboard(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { }
  try { const t = D.createElement('textarea'); t.value = text; t.className = 'ch-off'; D.body.append(t); t.focus({ preventScroll: true }); t.select(); t.setSelectionRange(0, text.length); const ok = D.execCommand('copy'); t.remove(); return ok; } catch (e) { return false; }
}
const inside = s => { const o = { ...s }; for (const k of HERE) delete o[k]; return JSON.stringify(o, (k, v) => plain(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v); },
  same = (next, now) => inside(next) === inside(Object.fromEntries(Object.keys(next).map(k => [k, now[k]]))), // the game fills in what an old save lacks, so only what came in is compared
  further = (a, b) => quests(a) - quests(b) || a.level - b.level;
// The one that was here is put aside first, and only then does the other take its place. Three are kept; the one least far on goes first. If this phone has no room, nothing changes.
function swap(next, foes) {
  if (G().solo) return false; const old = JSON.parse(JSON.stringify(G().save)), raw = localStorage.getItem(ASIDE); if (same(next, old)) return true;
  const l = aside().filter(o => !same(o.save, old) && !same(next, o.save)); while (l.length >= KEEP) l.splice(l.indexOf(l.reduce((a, b) => further(b.save, a.save) < 0 ? b : a)), 1); if (begun(old)) l.unshift({ at: Date.now(), save: old });
  try { if (raw || l.length) localStorage.setItem(ASIDE, JSON.stringify(l)); } catch (e) { return false; }
  let ok = false; try { ok = G().bring({ ...next, settings: { ...old.settings, ...(foes ? { foes } : {}) }, notes: old.notes, ease: old.ease }); } catch (e) { console.error(e); }
  if (!ok) { try { localStorage.removeItem(ASIDE); localStorage.removeItem(KEY + 'b'); if (raw) localStorage.setItem(ASIDE, raw); } catch (e) { } G().bring(old); } return ok;
}
const ROOM = 'There’s no room left on this phone, so nothing has changed.';
function open(done) {
  const el = D.getElementById('sheet'), $ = q => el.querySelector(q), shut = () => { el.hidden = true; el.innerHTML = ''; if (done) done(); }, frame = (h, body, extra = '<button class="ch-back">Back</button>') => { el.innerHTML = `<div class="ch" role="dialog" aria-label="${h}"><div class="ch-head"><h2>${h}</h2>${extra}</div>${body}</div>`; el.hidden = false; };
  const arrive = (s, foes) => { if (!swap(s, foes)) { first(); $('#ch-in').textContent = ROOM; return; } el.hidden = true; el.innerHTML = ''; G().toast('Welcome back. Level ' + G().save.level + '.', 4); };
  function first() {
    const back = aside();
    frame('Move my game', `<div class="ch-two"><section><h3>1. Copy it here</h3><p>Then open the other copy of the game, come to this page and paste it.</p><button class="ch-go" id="ch-copy">Copy my progress</button><p class="ch-fine" id="ch-out" role="status">Everything comes along except your pictures.</p></section><section><h3>2. Paste it there</h3><p id="ch-in" role="status">You’ll see what’s in it before anything changes.</p><button class="ch-go" id="ch-paste">Paste</button><textarea id="ch-box" rows="1" inputmode="none" aria-label="Pasted progress" placeholder="Or hold here and paste" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></section></div>`, `${back.length ? '<button id="ch-old">Put an old one back</button>' : ''}<button class="ch-back">Back</button>`);
    $('.ch-back').onclick = shut; const box = $('#ch-box'), say = t => { const p = $('#ch-in'); if (p) p.textContent = t; };
    $('#ch-copy').onclick = async () => { G().commit(); const t = await pack(G().save), ok = await toClipboard(t), p = $('#ch-out'); if (!p) return; p.textContent = ok ? 'Copied. Now paste it in the other one.' : 'Hold the box, choose Select all, then Copy.'; if (!ok && !$('#ch-raw')) { const q = D.createElement('textarea'); q.id = 'ch-raw'; q.readOnly = true; q.rows = 1; q.value = t; q.setAttribute('aria-label', 'Your progress'); $('#ch-copy').replaceWith(q); q.focus(); q.select(); } };
    let turn = 0; const take = async t => { const me = ++turn; try { const q = await read(t); if (me === turn && $('#ch-box') === box) ask(q); } catch (e) { if (me === turn) say(WRONG[e.why] || WRONG.bad); } };
    box.oninput = () => { if (box.value.trim()) take(box.value); }; $('#ch-paste').onclick = async () => { let t; try { t = await navigator.clipboard.readText(); } catch (e) { box.focus(); return say('Hold the box, then choose Paste.'); } take(t); };
    if (back.length) $('#ch-old').onclick = () => back.length > 1 ? olds(back) : ask({ ...back[0], old: true });
  }
  function olds(l) { frame('Which one?', l.map((o, i) => `<button class="ch-one" data-i="${i}"><b>Level ${esc(o.save.level)}</b>, ${quests(o.save)} quests, put aside ${when(o.at)}</button>`).join('')); $('.ch-back').onclick = first; el.querySelectorAll('.ch-one').forEach(b => { b.onclick = () => ask({ ...l[b.dataset.i], old: true }); }); }
  function ask(q) {
    if (same(q.save, G().save)) return $('#ch-in') && ($('#ch-in').textContent = 'That’s the game you have here already.');
    const here = G().save, on = begun(here), behind = on && quests(q.save) <= quests(here) && q.save.level < here.level;
    const l = facts(q.save), r = facts(here); frame(q.old ? 'Go back to this?' : 'Bring this in?', `<div class="ch-two"><section><table><tr><td></td><th>${q.old ? 'Before' : 'Coming in'}</th><th>Here now</th></tr>${l.map((f, i) => `<tr><td>${f[0]}</td><td>${esc(f[1])}</td><td>${on ? esc(r[i][1]) : '–'}</td></tr>`).join('')}</table></section><section class="bare"><p>${behind ? '<b>The one here is further on.</b> ' : ''}${q.at ? (q.old ? 'Put aside ' : 'Copied ') + when(q.at) + '. ' : ''}${on ? 'It takes the place of the one here, which is put aside so you can go back.' : ''}</p><button id="ch-yes">${q.old ? 'Go back to it' : 'Bring it in'}</button><button id="ch-no">${on ? 'Keep the one here' : 'Not now'}</button></section></div>`, '');
    $(behind ? '#ch-no' : '#ch-yes').classList.add('ch-go'); $('#ch-no').onclick = first; $('#ch-yes').onclick = () => arrive(q.save, q.old ? (q.save.settings || {}).foes : q.foes);
  }
  first();
}
root.Carry.open = open;
})(typeof window === 'undefined' ? globalThis : window);
