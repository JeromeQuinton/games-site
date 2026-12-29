// The postcard album: one place for every road by day and by night, every village, every secret road, and the rare moments met on the way.
// A place counts once, so riding the same road again earns nothing more. A card is a line of letters (where everything was at one moment), never a picture: the game paints it again.
(function (root) {
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', N = () => root.Courses, list = () => N().list, int = Math.round;
const put = a => a.map(v => { let s = ''; v = Math.max(0, int(v) || 0); do { const q = v % 32; v = Math.floor(v / 32); s += AZ[q + (v ? 32 : 0)]; } while (v); return s; }).join('');
const take = s => { const out = []; let v = 0, m = 1; for (const c of s) { const q = AZ.indexOf(c); if (q < 0) return null; v += (q & 31) * m; if (q & 32) m *= 32; else { out.push(v); v = 0; m = 1; } } return m === 1 ? out : null; };
const zig = v => { v = int(v) || 0; return v < 0 ? -v * 2 - 1 : v * 2; }, zag = v => v % 2 ? -(v + 1) / 2 : v / 2;

// ---- the places. Rare moments: id, name, the line on the card's empty place.
const RARE = [
  { id: 'm-rope', name: 'Lantern line', hint: 'Slide down a lantern line in Glasswind Pass.' }, { id: 'm-swing', name: 'Star swing', hint: 'Swing from a star post in Glasswind Pass.' },
  { id: 'm-cannon', name: 'Out of a cannon', hint: 'Be fired from a cannon in Thunderworks.' }, { id: 'm-lode', name: 'Upside down', hint: 'Run underneath a magnet in Thunderworks.' }, { id: 'm-rod', name: 'Lightning ride', hint: 'Ride the lightning to a rod in Thunderworks.' },
  { id: 'm-swarm', name: 'Firefly flight', hint: 'Let the fireflies of Silent Reach carry you.' }, { id: 'm-moss', name: 'Mossback', hint: 'Somebody very large swims over Canopy Fork and High Bough.' },
  { id: 'm-isin', name: 'Isinglass', hint: 'Something long and bright sleeps in Glasswind Pass.' }, { id: 'm-thrum', name: 'Old Thrum', hint: 'Look for a very big arm in Thunderworks.' }, { id: 'm-hollow', name: 'Hollow', hint: 'Look for antlers in Silent Reach.' },
  { id: 'm-hush', name: 'One step ahead', hint: 'Let the Hush get very close on a day road, and get away.' }, { id: 'm-thief', name: 'Stop, thief', hint: 'Catch the thief on a Rush.' },
  { id: 'whale', name: 'The Whale Song', hint: 'Finish The Whale Song. It opens after three roads.' }, { id: 'homeward', name: 'A lost village', hint: 'Somebody forgot this place. Look into the old letters.', line: 'The village that was forgotten', facts: ['Seen from First Light Lane', 'every lamp lit'], art: (g, W, H) => { const A = root.Art, u = W / 1528, r = v => Math.sin(v * 91.7) * 4371.3 % 1; const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#2b2a7a'); q.addColorStop(.55, '#c25a9a'); q.addColorStop(1, '#ffb98a'); g.fillStyle = q; g.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) A.disc(g, Math.abs(r(i)) * W, Math.abs(r(i + 90)) * H * .6, (1 + Math.abs(r(i + 7)) * 2.4) * u, '#fff6dec0'); A.halo(g, W / 2, H * .6, H * .75, '#ffd84f', .5); if (root.HomewardArt) root.HomewardArt.draw(g, W / 2, H * .62, W * .52, { people: 1, buildings: 1, place: 1, song: 1 }, 3.1, { sing: 1 }); } }
];
const EXTRA = [], places = () => {
  const out = []; N().regions.forEach((R, r) => {
    const own = list().slice(R.from, R.from + R.n); for (const c of own) out.push({ id: c.id, kind: 'day', r, name: c.name, hint: `Deliver ${c.name} by day.` }); if (R.secret) out.push({ id: N().secret(r).id, kind: 'secret', r, name: 'Secret road', hint: `The secret road of ${R.name}. Earn 12 marks in this region to open it.` });
    for (const c of own) out.push({ id: c.id + '-night', kind: 'night', r, name: c.name, hint: `Earn two of its three marks (lights, time, no slips), then ride it at night.` }); out.push({ id: 'v' + r, kind: 'village', r, name: 'All lights home', hint: `Bring all 36 lights home to ${R.village}.` });
  });
  return out.concat(RARE.map(q => Object.assign({ kind: 'rare', r: -1 }, q)), EXTRA.map(q => Object.assign({ kind: 'rare', r: -1 }, q)));
};
const lights = (s, r) => { const R = N().regions[r]; return list().slice(R.from, R.from + R.n).reduce((n, c) => n + (s.best[c.id] && s.best[c.id].lights || 0), 0); };
const has = (p, s) => p.has ? !!p.has(s) : p.kind === 'village' ? lights(s, p.r) >= 36 : p.id === 'homeward' ? Array.isArray(s.sky) && s.sky.includes('home') : p.id.startsWith('m-') ? !!(s.album && s.album[p.id]) : !!s.best[p.id];
const got = s => places().filter(p => has(p, s)), count = s => got(s).length, total = () => places().length;
// Another part of the game can give a card of its own: { id, name, hint, line, has: save => bool, art: (g, W, H) => paints the picture }.
const add = q => { if (!EXTRA.some(o => o.id === q.id)) EXTRA.push(q); };

// ---- what a card is made of
const KIND = ['home', 'run', 'move', 'leap', 'glide', 'fire', 'card', 'rope', 'swing', 'cannon', 'lode', 'rod', 'swarm', 'big', 'hush', 'thief'];
const TEXT = ['Home, safe and sound', 'On the road', 'The highest leap', 'One long glide', 'Flying along', 'A letter, found', 'Down the lantern line', 'Swinging from a star', 'Out of a cannon', 'Upside down on a magnet', 'Riding the lightning', 'Carried by fireflies', 'Mossback swam by', 'The skin Isinglass shed', 'Old Thrum’s spare arm', 'Hollow’s old antler', 'Along Mossback’s back', 'Running on Isinglass', 'The day Hollow stood up', 'Across the great whale', 'One step ahead of the Hush', 'The thief, nearly caught', 'Home with one light', 'Home with two lights', 'Home with three lights', 'Home with four lights', 'Home with five lights', 'Home with six lights'];
const words = n => n >= 100 ? ((root.Moves && root.Moves.LIST[n - 100]) || { name: TEXT[1] }).name : TEXT[n] || TEXT[1], code = t => { const i = TEXT.indexOf(t); if (i >= 0) return i; const m = root.Moves ? root.Moves.LIST.findIndex(q => q.name === t) : -1; return m >= 0 ? 100 + m : 1; };
const road = C => { if (C.daily || C.relay) return -1; const id = C.day || C.id, i = list().findIndex(c => c.id === id); if (i >= 0 && C.quick && !C.first) return 300 + i; if (i >= 0) return i * 2 + (C.night ? 1 : 0); const r = N().regions.findIndex((q, k) => q.secret && N().secret(k).id === id); return r >= 0 ? 200 + r : id === 'whale' ? 210 : -1; };
const course = n => n >= 300 ? root.Quick && root.Quick.road(n - 300) || list()[n - 300] : n === 210 ? N().played('whale') : n >= 200 ? N().secret(n - 200) : n % 2 ? N().night(n >> 1) : list()[n >> 1];
const BACK = [10, 20, 30, 45, 60, 89], EPOCH = 20000;
// q: plain numbers, all taken at one moment of the ride. See snap in postcard.js.
function pack(q) {
  const f = q.f || 0, a = [q.road, Math.max(0, KIND.indexOf(q.k)), code(q.text), q.day - EPOCH, q.time * 10, (q.lights & 7) | (q.cap & 7) << 3 | (q.clean ? 64 : 0) | (q.won ? 128 : 0), q.scarf, q.trail, q.pod, q.sky, q.hour, q.wide * 2, q.t * 10, q.x * 20, zig(q.h * 20), zig(q.vx * 4), zig(q.vy * 4), zig(q.tilt * 40), q.flow, f, q.held];
  if (q.song) a.push(int(q.notes * 100), q.beats); if (f & 4) a.push(q.gap * 4); if (f & 64) a.push(zig(q.a * 50)); if (f & 256) a.push(q.ran * 10, q.far * 10); if (f & 512) a.push(q.pow, q.powT * 10); if (f & 1024) a.push(q.view.v * 10, q.view.at * 100, q.view.foot * 100); if (f & 128) a.push(q.ck * 100, q.cT * 100, zig(q.cx * 10), zig(q.cy * 10)); if (q.k !== 'home') q.back.forEach(p => a.push(zig(p[0] * 5), zig(p[1] * 5))); return '1' + put(a);
}
function read(s) {
  if (typeof s !== 'string' || s[0] !== '1' || s.length > 160) return null; const a = take(s.slice(1)); if (!a || a.length < 21) return null; let i = 21; const n = a[0], C = n < list().length * 2 || n >= 200 && n < 200 + N().regions.length && N().regions[n - 200].secret || n === 210 || n >= 300 && n < 300 + list().length ? n : -1; if (C < 0 || !KIND[a[1]]) return null;
  const f = a[19], q = { road: n, k: KIND[a[1]], text: words(a[2]), day: a[3] + EPOCH, time: a[4] / 10, lights: a[5] & 7, cap: a[5] >> 3 & 7, clean: !!(a[5] & 64), won: !!(a[5] & 128), scarf: a[6], trail: a[7], pod: a[8], sky: a[9], hour: a[10], wide: Math.min(24, a[11] / 2), t: a[12] / 10, x: a[13] / 20, h: Math.max(-40, Math.min(90, zag(a[14]) / 20)), vx: zag(a[15]) / 4, vy: zag(a[16]) / 4, tilt: zag(a[17]) / 40, flow: Math.min(40, a[18]), f, held: Math.min(6, a[20]), back: [] };
  if (n === 210) { q.song = true; q.notes = a[i++] / 100; q.beats = a[i++]; } if (f & 4) q.gap = a[i++] / 4; if (f & 64) q.a = zag(a[i++]) / 50; if (f & 256) { q.ran = a[i++] / 10; q.far = Math.min(26, a[i++] / 10); } if (f & 512) { q.pow = a[i++]; q.powT = Math.min(30, a[i++] / 10); if (!(q.pow >= 1 && q.pow <= 4)) return null; } if (f & 1024) { q.view = { v: a[i++] / 10, at: a[i++] / 100, foot: a[i++] / 100 }; if (!(q.view.v >= 8 && q.view.v <= 30 && q.view.at <= .9 && q.view.foot <= .95)) return null; } if (f & 128) { q.ck = a[i++] / 100; q.cT = a[i++] / 100; q.cx = zag(a[i++]) / 10; q.cy = zag(a[i++]) / 10; }
  if (q.k !== 'home') for (let k = 0; k < BACK.length; k++) q.back.push([zag(a[i++]) / 5, zag(a[i++]) / 5]); return i === a.length && !Object.values(q).some(v => typeof v === 'number' && !isFinite(v)) ? q : null;
}

// ---- prizes, for looks only. Each step of the ladder is given once and never taken back.
const PRIZES = [
  { n: 3, kind: 'frame', id: 'air', name: 'Airmail border' }, { n: 6, kind: 'scarf', id: 'Airmail', name: 'Airmail scarf' }, { n: 10, kind: 'lamp', id: 'postbox', name: 'Letterbox lamp' }, { n: 16, kind: 'frame', id: 'flowers', name: 'Pressed flowers border' },
  { n: 24, kind: 'trail', id: 'stamps', name: 'Loose stamps trail' }, { n: 34, kind: 'frame', id: 'stars', name: 'Night sky border' }, { n: 46, kind: 'scarf', id: 'First Class', name: 'First Class scarf' }, { n: 60, kind: 'frame', id: 'gilt', name: 'Gilded border' }
];
const next = n => PRIZES.find(p => p.n > n) || null, frames = s => PRIZES.filter(p => p.kind === 'frame' && s.taught['pz' + p.n]).map(p => p.id);
const fresh = () => ({ album: {}, frame: 'plain' });
let X = null; const scarfAt = id => X ? X.scarves.findIndex(q => q[0] === id) : -1;
function give(s) {
  const n = count(s), out = []; for (const p of PRIZES) {
    if (p.n > n) continue; const first = !s.taught['pz' + p.n]; s.taught['pz' + p.n] = 1; if (p.kind === 'scarf') { const i = scarfAt(p.id); if (i >= 0 && !s.scarves.includes(i)) s.scarves.push(i); }
    if (p.kind === 'lamp' || p.kind === 'trail') { const l = p.kind === 'lamp' ? s.pods : s.trails; if (!l.includes(p.id)) { l.push(p.id); s.prize = p.id; } } if (first) out.push(p);
  } return out;
}
function mend(s) { if (!s.album || typeof s.album !== 'object' || Array.isArray(s.album)) s.album = {}; for (const id in s.album) if (typeof s.album[id] !== 'string' || s.album[id].length > 160) delete s.album[id]; if (s.frame !== 'plain' && !frames(s).includes(s.frame)) s.frame = 'plain'; return s; }
// Another tab has saved since we last did. A picture chosen there stands, unless one was chosen here too. before: what we last wrote.
function newer(s, q, before) { let was = {}; try { was = JSON.parse(before).album || {}; } catch (e) { } if (q && q.album) for (const id in q.album) if (s.album[id] === was[id]) s.album[id] = q.album[id]; }
// Where the ordinary card of this ride belongs, or '' if it has no place of its own.
const placeOf = C => C.daily || C.relay ? '' : C.id;
// After a ride. o: { C, had: the places filled before it, best: its best moment, rare: [[id, moment]], snap }. Returns what is new.
function take2(o) {
  const s = X.save(), id = placeOf(o.C); if (id && s.best[id] && !read(s.album[id])) { const t = o.snap(o.best); if (t) s.album[id] = t; } for (const [k, m] of o.rare) if (!read(s.album[k])) { const t = o.snap(m); if (t) s.album[k] = t; }
  const was = !!s.taught.pc, prizes = give(s), all = got(s); s.taught.pc = 1; X.store(); return { news: all.filter(p => !o.had.has(p.id)).map(p => p.id), prizes, n: all.length, was };
}
const api = root.Album = { PRIZES, RARE, KIND, TEXT, BACK, places, has, got, count, total, add, road, course, pack, read, next, frames, fresh, give, mend, newer, placeOf, take: take2, begin(x) { X = x; }, get x() { return X; } };
if (!root.document) return;

// ---- the album itself: a page for each region, one for the rare moments, and the prizes
const $ = id => document.getElementById(id), CSS = `#pcalbum{position:absolute;inset:0;z-index:3;background:#241f47;color:#fff6de;display:flex;flex-direction:column;gap:6px;padding:calc(8px + var(--st)) calc(12px + var(--sr)) calc(8px + var(--sb)) calc(12px + var(--sl))}
#pcalbum header{display:flex;gap:6px;align-items:stretch}#pcalbum header>*{min-height:44px;padding:2px 4px;font-size:clamp(13px,1.8cqw,16px);line-height:1.1;background:#ffffff1a;color:#fff6de}#pcalbum header .tab{flex:1 1 0;min-width:0}#pcalbum header .tab[aria-pressed=true]{background:#fff6de;color:#1c1836}#pcalbum header small{display:block;font-size:13px;font-weight:600;opacity:.85}#pcalbum header .shut{flex:0 0 64px}
#pcalbum .page{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-auto-rows:minmax(74px,calc(50% - 3px));gap:6px;touch-action:pan-y}#pcalbum .page.many{grid-template-columns:repeat(8,minmax(0,1fr));column-gap:4px}#pcalbum .page.many span{letter-spacing:-.035em}#pcalbum .page>button{min-height:0;padding:0;display:flex;flex-direction:column;background:none;color:#fff6de;border-radius:6px;overflow:hidden;position:relative}#pcalbum .page .pic{flex:1;min-height:0;width:100%;border-radius:5px;overflow:hidden;display:grid;place-items:center;background:#fff6de;padding:3px}#pcalbum .page canvas{width:100%;height:100%;object-fit:cover;display:block;border-radius:3px;min-height:0;min-width:0}#pcalbum .page span{font-size:clamp(12px,1.6cqw,14.5px);letter-spacing:-.015em;line-height:1.15;font-weight:700;height:1.3em;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-top:2px}#pcalbum .page .no .pic{background:#ffffff0d;box-shadow:inset 0 0 0 2px #ffffff38;font:400 22px/1 'Bowlby One',Impact,sans-serif;color:#ffffff70}#pcalbum .page .no span{opacity:.8}#pcalbum .page .ask .pic{box-shadow:inset 0 0 0 3px #ffd84f}#pcalbum .page .new::after{content:"New";position:absolute;right:5px;top:5px;font-size:12px;font-weight:800;background:#ffd84f;color:#1c1836;border-radius:6px;padding:2px 5px}
@container stage (max-width:700px){#pcalbum header .tab{font-size:12.5px;padding:2px 0}#pcalbum .prizes canvas{flex-basis:36%;width:36%}#pcalbum .page span{white-space:normal;height:2.45em}}
#pcalbum .page.prizes{grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(82px,calc(50% - 3px))}#pcalbum .prizes>button{flex-direction:row;align-items:center;gap:8px;padding:6px;background:#ffffff14;text-align:left;border-radius:10px}#pcalbum .prizes canvas{flex:0 0 42%;width:42%;height:auto;aspect-ratio:88/52;border-radius:6px;background:#3d3a78}#pcalbum .prizes>button>div{min-width:0;font-size:clamp(13px,1.8cqw,15.5px);line-height:1.15}#pcalbum .prizes small{display:block;font-size:13px;font-weight:600;margin-top:3px}#pcalbum .prizes>button[aria-pressed=true]{background:#fff6de;color:#1c1836}#pcalbum .prizes .no{opacity:.75}#pcalbum .prizes .to{box-shadow:inset 0 0 0 3px #ffd84f}
#pcalbum footer{display:flex;gap:10px;align-items:center;min-height:44px}#pcalbum footer p{flex:1;margin:0;font-size:clamp(14px,1.9cqw,16px);line-height:1.2;font-weight:600}#pcalbum footer b{font-weight:800}#pcalbum footer button{min-height:44px;background:#ffd84f;color:#1c1836;padding:4px 14px}`;
const memo = new Map(); let ui = null;
// won: start on the prizes.
function open(back, won) {
  if (ui) return; const s = X.save(); give(s); if (!$('pcastyle')) { const e = document.createElement('style'); e.id = 'pcastyle'; e.textContent = CSS; document.head.append(e); }
  const el = document.createElement('section'); el.id = 'pcalbum'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Postcard album'); const fresh = new Set((root.Postcard.news || { news: [] }).news), last = got(s).filter(p => fresh.has(p.id)).pop(); ui = { el, back, fresh, page: last ? last.r < 0 ? 4 : last.r : X.zone ? X.zone() : 0, prizes: !!won, job: 0 }; $('stage').append(el); addEventListener('keydown', esc); draw(); el.querySelector('.shut').focus({ preventScroll: true });
}
const esc = e => { if (e.key === 'Escape' && !root.Postcard.ui) close(); };
function close() { const u = ui; if (!u) return; ui = null; clearTimeout(u.job); removeEventListener('keydown', esc); u.el.remove(); for (const c of memo.values()) c.width = c.height = 1; memo.clear(); if (u.back) u.back(); }
const clue = (p, s) => p.kind === 'night' && Array.isArray(s.opens) && !s.opens.includes('night') && !s.opens.includes('row') ? 'Night rides open after a few more roads.' : p.hint;
// The nearest postcard still to get, and what to do for it: roads first, then nights that are open, then whatever is said most plainly.
const VAGUE = ['m-moss', 'm-isin', 'm-thrum', 'm-hollow', 'homeward'], easy = p => p.kind === 'day' ? 0 : p.kind === 'night' ? X.night && X.night(p.id.slice(0, -6)) ? 1 : 2 : p.kind === 'secret' ? X.secret && X.secret(p.r) ? 1 : 4 : p.kind === 'village' ? 3 : VAGUE.includes(p.id) ? 6 : 5;
const todo = s => { const p = places().filter(p => !has(p, s)).map((p, i) => [easy(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]; if (!p) return ''; const [e, , q] = p, R = N().regions[q.r];
  return e === 6 ? ` Next, a clue: ${q.hint}` : ' Next: ' + (e === 0 ? `deliver ${q.name}.` : q.kind === 'night' ? e === 1 ? `ride ${q.name} at night.` : `earn two marks on ${q.name} to ride it at night.` : q.kind === 'secret' ? e === 1 ? `ride the secret road of ${R.name}.` : `earn 12 marks in ${R.name} to open its secret road.` : q.hint[0].toLowerCase() + q.hint.slice(1)); };
const line = s => { const n = count(s), q = next(n), all = n >= total(); return `<b>${n} of ${total()} postcards.</b> ${q ? `${q.n - n} more to win the ${q.name}.` : all ? 'You have every postcard and every prize.' : 'You have every prize.'}${todo(s)}`; };
const say = html => { ui.el.querySelector('footer p').innerHTML = html; };
function draw() {
  const u = ui, s = X.save(), all = places(), R = N().regions, tabs = R.map((q, r) => [q.name, all.filter(p => p.r === r)]).concat([['Rare', all.filter(p => p.r < 0)]]), play = k => X.sound && X.sound(k), tap = () => play('tap'), here = tabs[u.page][1]; clearTimeout(u.job);
  u.el.innerHTML = `<header>${tabs.map(([name, ps], i) => `<button class="tab" data-t="${i}" aria-pressed="${!u.prizes && i === u.page}">${name}<small>${ps.filter(p => has(p, s)).length} of ${ps.length}</small></button>`).join('')}<button class="shut">Back</button></header><div class="page"></div><footer><p role="status">${line(s)}</p><button class="ladder">${u.prizes ? 'Postcards' : 'Prizes'}</button></footer>`;
  const page = u.el.querySelector('.page'); u.el.querySelector('.shut').onclick = () => { tap(); close(); }; u.el.querySelector('.ladder').onclick = () => { play('page'); u.prizes = !u.prizes; draw(); }; u.el.querySelectorAll('.tab').forEach(b => b.onclick = () => { play('page'); u.page = +b.dataset.t; u.prizes = false; draw(); }); if (u.prizes) return prizes(page, s);
  // Roads run across, day above night. The last column holds the secret road and the village.
  const show = u.page < 4 ? here : here.slice(), mine = show.filter(p => has(p, s)), todo = [];
  page.classList.toggle('many', show.length > 14); for (const p of show) {
    const own = has(p, s), b = document.createElement('button'), cap = p.kind === 'night' ? 'By night' : p.name; b.className = own ? u.fresh.has(p.id) ? 'new' : '' : 'no'; b.innerHTML = `<div class="pic">${own ? '' : '?'}</div><span>${cap}</span>`; b.dataset.id = p.id; b.setAttribute('aria-label', `${p.name}${p.kind === 'night' ? ' by night' : ''}. ${own ? 'Look at it' : 'Not found yet. ' + clue(p, s)}`); page.append(b);
    if (own) { todo.push([p, b.firstChild]); b.onclick = () => { play('cardout'); u.fresh.delete(p.id); b.classList.remove('new'); u.el.inert = true; root.Postcard.kept(mine, mine.indexOf(p), () => { u.el.inert = false; b.focus({ preventScroll: true }); }); }; }
    else b.onclick = () => { tap(); page.querySelectorAll('.ask').forEach(q => q.classList.remove('ask')); b.classList.add('ask'); say(`<b>Not found yet.</b> ${clue(p, s)}`); };
  }
  // One small picture at a time, so the page can be used while they arrive.
  const paint = () => { const q = todo.shift(); if (!q || ui !== u) return; const [p, box] = q, key = p.id + (s.album[p.id] || ''), k = Math.min(2, root.devicePixelRatio || 1); let c = memo.get(key); if (!c) { c = document.createElement('canvas'); c.width = Math.max(60, box.clientWidth - 6) * k; c.height = Math.max(40, box.clientHeight - 6) * k; try { root.Postcard.small(c, p); } catch (e) { u.error = e; } memo.set(key, c); } box.append(c); u.job = setTimeout(paint, 12); }; u.job = setTimeout(paint, 30);
}
const WORN = { frame: 'frame', scarf: 'scarf', lamp: 'pod', trail: 'trail' }, OFF = { frame: 'plain', scarf: 0, lamp: 'pod', trail: 'plain' }, WHAT = { frame: 'A border for your cards', scarf: 'A scarf for your courier', lamp: 'A lantern for your courier', trail: 'A trail that follows your courier' };
function prizes(page, s) {
  page.classList.add('prizes'); const n = count(s), to = next(n); for (const p of PRIZES) {
    const own = !!s.taught['pz' + p.n], id = p.kind === 'scarf' ? scarfAt(p.id) : p.id, on = own && s[WORN[p.kind]] === id, b = document.createElement('button'); b.className = own ? '' : p === to ? 'to' : 'no'; b.setAttribute('aria-pressed', on); b.dataset.prize = p.n; b.innerHTML = `<canvas width="176" height="104"></canvas><div>${p.name}<small>${on ? 'In use' : own ? 'Tap to use' : p === to ? `${p.n - n} more to win` : `At ${p.n} cards`}</small></div>`; page.append(b);
    b.onclick = () => { X.sound && X.sound('tap'); if (!own) return say(`<b>${p.name}.</b> ${WHAT[p.kind]}. ${p.n - n} more postcard${p.n - n === 1 ? '' : 's'} to go.${p === to ? todo(s) : ''}`); s[WORN[p.kind]] = on ? OFF[p.kind] : id; X.store(); if (X.worn) X.worn(); draw(); say(on ? `<b>${p.name}</b> put away.` : p.kind === 'frame' ? `<b>${p.name}</b> is on all your postcards now.` : `You are wearing the <b>${p.name}</b> now.`); };
    const c = b.firstChild, g = c.getContext('2d'); try { if (p.kind === 'lamp' || p.kind === 'trail') root.Trails.show(c, p.kind, p.id, 1.3); else if (p.kind === 'frame') { g.save(); g.scale(.55, .55); g.translate(0, 189 - 900); g.fillStyle = '#fff6de'; g.fillRect(0, 0, 1600, 900); root.AlbumArt.frame(g, p.id, 1600, 900, 36, 690, false); const q = g.createLinearGradient(0, 36, 0, 726); q.addColorStop(0, '#3a92f2'); q.addColorStop(1, '#ffb7a0'); g.fillStyle = q; g.fillRect(36, 36, 1528, 690); g.fillStyle = '#23a07c'; g.fillRect(36, 560, 1528, 166); g.restore(); } else { const [, a, z] = X.scarves[id]; g.lineCap = 'round'; for (const [w, k] of [[44, '#1c1836'], [34, a]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(34, 60); g.bezierCurveTo(70, 20, 100, 92, 142, 46); g.stroke(); } g.lineCap = 'butt'; g.strokeStyle = z; g.lineWidth = 34; g.setLineDash([12, 14]); g.beginPath(); g.moveTo(34, 60); g.bezierCurveTo(70, 20, 100, 92, 142, 46); g.stroke(); } } catch (e) { ui.error = e; }
  }
}
Object.assign(api, { open, close, line }); Object.defineProperty(api, 'ui', { get: () => ui });
})(typeof window === 'undefined' ? globalThis : window);
