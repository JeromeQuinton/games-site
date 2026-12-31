// The narrated scenes: when each one plays, the player that shows them, and the page for watching them again.
// Pictures and music are in tale-<book>.js, named in index.html but only fetched when a scene needs them. Recordings are the narrator-*.mp3 files below.
// Kept in save.scenes: the scenes that have been reached. Never rename an id. save.voice is how loud the storyteller is, 0 to 3.
(function (root) {
// scene: [book, page, title]. A chapter's pages go here too, one id each, and then in BOOKS.
const LIST = {
  // The opening, before the very first ride. Its three pages are one scene.
  o1: ['open', 0, 'Hold on to your light'], o2: ['open', 2, 'Hold on to your light'], o3: ['open', 1, 'Hold on to your light'],
  g07: ['road', 0, 'The road is yours'], m1: ['maren', 0, 'Before there were couriers'], g08: ['road', 1, 'Sunleaf'], m2: ['maren', 1, 'The words that glowed'], g09: ['road', 2, 'Glasswind Pass'], m3: ['maren', 2, 'Eleven villages'], g10: ['road', 3, 'The Thunderworks'], m4: ['maren', 3, 'A place at supper'], m5: ['maren', 4, 'Brighter, and quieter'], g11: ['road', 4, 'The Silent Reach'], m6: ['maren', 5, 'Then she listens'],
  g12: ['road', 5, 'Maren’s letter'], g13: ['road', 6, 'No name on them'], g14: ['road', 7, 'Homeward'], g15: ['road', 8, 'Good morning, courier'],
  g16: ['more', 0, 'The Storm Mail'], g17: ['more', 1, 'Something on the road'], g18: ['more', 2, 'The Moonbow'], g19: ['more', 3, 'Starfire'], g20: ['more', 4, 'The Thunderbell'], g21: ['more', 5, 'The Lampeater'], g22: ['more', 6, 'Three lights'], g23: ['more', 7, 'Those are wings'],
  // The chapters, a page each.
  c101: ['first', 0, 'The First Lamp'], c102: ['first', 1, 'The First Lamp'], c103: ['first', 2, 'The First Lamp'], c104: ['first', 3, 'The First Lamp'], c105: ['first', 4, 'The First Lamp'], c106: ['first', 5, 'The First Lamp'], c107: ['first', 6, 'The First Lamp'], c108: ['first', 7, 'The First Lamp'], c109: ['first', 8, 'The First Lamp'], c110: ['first', 9, 'The First Lamp'], c111: ['first', 10, 'The First Lamp'], c201: ['far', 0, 'The Far Side'], c202: ['far', 1, 'The Far Side'], c203: ['far', 2, 'The Far Side'], c204: ['far', 3, 'The Far Side'], c205: ['far', 4, 'The Far Side'], c206: ['far', 5, 'The Far Side'], c207: ['far', 6, 'The Far Side'], c208: ['far', 7, 'The Far Side'], c209: ['far', 8, 'The Far Side'], c210: ['far', 9, 'The Far Side'], c211: ['far', 10, 'The Far Side'],
  c301: ['half', 0, 'Half the Bag'], c302: ['half', 1, 'Half the Bag'], c303: ['half', 2, 'Half the Bag'], c304: ['half', 3, 'Half the Bag'], c305: ['half', 4, 'Half the Bag'], c306: ['half', 5, 'Half the Bag'], c307: ['half', 6, 'Half the Bag'], c308: ['half', 7, 'Half the Bag'], c309: ['half', 8, 'Half the Bag'], c310: ['half', 9, 'Half the Bag'], c311: ['half', 10, 'Half the Bag'],
  c401: ['sat', 0, 'The Quiet Sat Down'], c402: ['sat', 1, 'The Quiet Sat Down'], c403: ['sat', 2, 'The Quiet Sat Down'], c404: ['sat', 3, 'The Quiet Sat Down'], c405: ['sat', 4, 'The Quiet Sat Down'], c406: ['sat', 5, 'The Quiet Sat Down'], c407: ['sat', 6, 'The Quiet Sat Down'], c408: ['sat', 7, 'The Quiet Sat Down'], c409: ['sat', 8, 'The Quiet Sat Down'], c410: ['sat', 9, 'The Quiet Sat Down'], c411: ['sat', 10, 'The Quiet Sat Down'],
  c501: ['next', 0, 'Whoever Comes Next'], c502: ['next', 1, 'Whoever Comes Next'], c503: ['next', 2, 'Whoever Comes Next'], c504: ['next', 3, 'Whoever Comes Next'], c505: ['next', 4, 'Whoever Comes Next'], c506: ['next', 5, 'Whoever Comes Next'], c507: ['next', 6, 'Whoever Comes Next'], c508: ['next', 7, 'Whoever Comes Next'], c509: ['next', 8, 'Whoever Comes Next'], c510: ['next', 9, 'Whoever Comes Next'], c511: ['next', 10, 'Whoever Comes Next']
};
// scene: [recording, seconds]. The end of each name is a hash of the sound, so a new take always gets a new name. Written in full, because that is how the web page finds them. Made by tools/voices.js.
const VOICES = { o1: ['narrator-o1-e23c8766.mp3', 5.85], o2: ['narrator-c503-feec5a92.mp3', 9.58], o3: ['narrator-o3-0cd51d81.mp3', 6.6],
  m1: ['narrator-m1-71ace971.mp3', 8.72], m2: ['narrator-m2-2df8ad8f.mp3', 10.23], m3: ['narrator-m3-fb434a9b.mp3', 7.34], m4: ['narrator-m4-69f3cf62.mp3', 7.97], m5: ['narrator-m5-8b3a7be1.mp3', 6.39], m6: ['narrator-m6-87465018.mp3', 9], g07: ['narrator-g07-d77490a5.mp3', 13.9], g08: ['narrator-g08-b92fa54a.mp3', 8.75], g09: ['narrator-g09-5c1fee35.mp3', 8.64], g10: ['narrator-g10-81b6a08b.mp3', 6.6], g11: ['narrator-g11-d19bdd01.mp3', 9.39], g12: ['narrator-g12-71f338e4.mp3', 16.96], g13: ['narrator-g13-8e8d454f.mp3', 10.2], g14: ['narrator-g14-2acc8ba3.mp3', 10], g15: ['narrator-g15-7f90bbe8.mp3', 10.92], g16: ['narrator-g16-b35a4645.mp3', 11.05], g17: ['narrator-g17-7cd31f71.mp3', 8.88], g18: ['narrator-g18-074447a0.mp3', 4.45], g19: ['narrator-g19-b73cd5a7.mp3', 4.28], g20: ['narrator-g20-79ab90a6.mp3', 4.96], g21: ['narrator-g21-6fd58f63.mp3', 6.73], g22: ['narrator-g22-00fbb20b.mp3', 4.71], g23: ['narrator-g23-a46125ad.mp3', 7.24],
  c101: ['narrator-m1-71ace971.mp3', 8.72], c102: ['narrator-c102-7419da8c.mp3', 11.44], c103: ['narrator-c103-64cdd1a8.mp3', 11.08], c104: ['narrator-c104-ac6bfa7e.mp3', 11.21], c105: ['narrator-c105-5d566802.mp3', 9.85], c106: ['narrator-m2-2df8ad8f.mp3', 10.23], c107: ['narrator-c107-5c10356d.mp3', 11.23], c108: ['narrator-c108-de077dd8.mp3', 8.89], c109: ['narrator-c109-449aa2cb.mp3', 12.04], c110: ['narrator-c110-f44f645a.mp3', 11.1], c111: ['narrator-c111-a3ad4c91.mp3', 10.85], c201: ['narrator-c201-32b5c427.mp3', 10.99], c202: ['narrator-c202-d44c2661.mp3', 9.47], c203: ['narrator-c203-57922b0e.mp3', 10.35], c204: ['narrator-c204-92fea83a.mp3', 9.4], c205: ['narrator-c205-92b0a1fc.mp3', 9.09], c206: ['narrator-c206-509a9057.mp3', 9.06], c207: ['narrator-c207-c332205b.mp3', 13.27], c208: ['narrator-c208-7d05c619.mp3', 12.82], c209: ['narrator-c209-75fec7a5.mp3', 10.29], c210: ['narrator-m3-fb434a9b.mp3', 7.34], c211: ['narrator-c211-c5e11e5d.mp3', 10.75],
  c301: ['narrator-c301-3617922d.mp3', 10.66], c302: ['narrator-c302-2095e749.mp3', 11.16], c303: ['narrator-c303-426fa9b7.mp3', 10.49], c304: ['narrator-c304-0693cb59.mp3', 11.47], c305: ['narrator-c305-b81f1c50.mp3', 12.86], c306: ['narrator-c306-82a5f04e.mp3', 9.51], c307: ['narrator-m4-69f3cf62.mp3', 7.97], c308: ['narrator-c308-41a581fa.mp3', 9.1], c309: ['narrator-c309-f4491fc6.mp3', 9.43], c310: ['narrator-m5-8b3a7be1.mp3', 6.39], c311: ['narrator-c311-4689bf83.mp3', 7.84],
  c401: ['narrator-c401-f5eff453.mp3', 11.1], c402: ['narrator-c402-623b15c7.mp3', 11.49], c403: ['narrator-c403-3e663dde.mp3', 10.94], c404: ['narrator-c404-6d7b3d00.mp3', 10.57], c405: ['narrator-m6-87465018.mp3', 9], c406: ['narrator-c406-4308bc0e.mp3', 6.15], c407: ['narrator-c407-78026619.mp3', 9.48], c408: ['narrator-c408-83b79d27.mp3', 10.65], c409: ['narrator-c409-6c89263b.mp3', 7.87], c410: ['narrator-c410-63bd5a7c.mp3', 10.51], c411: ['narrator-c411-15d7504b.mp3', 12.91],
  c501: ['narrator-c501-2976dd64.mp3', 11.56], c502: ['narrator-g07-d77490a5.mp3', 13.9], c503: ['narrator-c503-feec5a92.mp3', 9.58], c504: ['narrator-c504-afe00cb7.mp3', 10.34], c505: ['narrator-c505-a6960e0c.mp3', 9.76], c506: ['narrator-c506-eaf2d3f9.mp3', 8.5], c507: ['narrator-c507-7032b8d5.mp3', 10.94], c508: ['narrator-c508-2392a210.mp3', 9.25], c509: ['narrator-c509-2f36d442.mp3', 11.49], c510: ['narrator-g12-71f338e4.mp3', 16.96], c511: ['narrator-c511-06c5fa67.mp3', 9.91] };
// Books made of several pages, watched as one. Maren's road lets you watch as much of it as you have found; one marked chapter: true appears once it has been shown, and may borrow pages from other books.
const BOOKS = { open: { title: 'Hold on to your light', pages: ['o1', 'o2', 'o3'] },
  maren: { title: 'Maren’s road', pages: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'] },
  first: { title: 'The First Lamp', chapter: true, pages: ['c101', 'c102', 'c103', 'c104', 'c105', 'c106', 'c107', 'c108', 'c109', 'c110', 'c111'] },
  far: { title: 'The Far Side', chapter: true, pages: ['c201', 'c202', 'c203', 'c204', 'c205', 'c206', 'c207', 'c208', 'c209', 'c210', 'c211'] },
  half: { title: 'Half the Bag', chapter: true, pages: ['c301', 'c302', 'c303', 'c304', 'c305', 'c306', 'c307', 'c308', 'c309', 'c310', 'c311'] },
  sat: { title: 'The Quiet Sat Down', chapter: true, pages: ['c401', 'c402', 'c403', 'c404', 'c405', 'c406', 'c407', 'c408', 'c409', 'c410', 'c411'] },
  next: { title: 'Whoever Comes Next', chapter: true, pages: ['c501', 'c502', 'c503', 'c504', 'c505', 'c506', 'c507', 'c508', 'c509', 'c510', 'c511'] } };
// The chapters in order, each with the region whose six roads bring it, or 'letter' for the one that Maren’s last letter brings: once they are all delivered, or it has been read, the village offers it, and never by itself. One waits until the one before it has been watched or skipped.
const CHAPTERS = [['first', 0], ['far', 1], ['half', 2], ['sat', 3], ['next', 'letter']];
const POSTS = [['dew', 'm1'], ['moth', 'm2'], ['tower', 'm3'], ['lode', 'm4'], ['storm', 'm5'], ['chime', 'm6']], LANDS = ['', 'g09', 'g10', 'g11'], ARMS = ['', 'g18', 'g19', 'g20'];
// Spoken over a ride, so the words are here and not in a pack.
const CALLS = { g18: 'The Moonbow. Jump, take aim, and let go.', g19: 'Starfire. Hold on tight, and burn bright.', g20: 'The Thunderbell. Leap high, then bring it down. Hard.' };
const obj = v => v && typeof v === 'object' ? v : {}, has = (s, id) => s.scenes.includes(id), armed = () => !!root.Arms, best = (s, id) => obj(obj(s.best)[id]);
const fresh = () => ({ scenes: [], voice: 3 });
const mend = s => { s.scenes = [...new Set(s.scenes.filter(id => typeof id === 'string' && /^[\w-]{1,24}$/.test(id)))]; if (Object.keys(obj(s.best)).length && !has(s, 'o1')) s.scenes.push(...BOOKS.open.pages); }; // whoever has already ridden finds the opening under The story so far, and is never stopped by it
// A game that was under way before the scenes came: everything already passed can be watched, and none of it interrupts. The first scene is left out, so it plays before the next ride and says that there are stories now.
function had(s) {
  const L = root.Courses.list, R = root.Courses.regions, ok = id => !!best(s, id).time, n = L.filter(c => ok(c.id)).length, list = v => Array.isArray(v) ? v : [], out = [];
  if (n > 2) out.push('g08'); LANDS.forEach((id, z) => { if (id && L.slice(R[z].from, R[z].from + R[z].n).some(c => ok(c.id))) out.push(id); }); for (const [post, id] of POSTS) if (list(s.maren).includes(post)) out.push(id);
  if (obj(s.trips).letter & 1) out.push('g12'); if (list(s.sky).length) out.push('g13'); if (list(s.sky).includes('home')) out.push('g14'); if (Object.keys(obj(obj(s.storm).won)).length) out.push('g16'); if (Object.keys(obj(s.best)).some(k => /^slip/.test(k))) out.push('g23');
  if (ok('a-first')) out.push('g17', 'g18'); if (ok('a-gather')) out.push('g19', 'g20'); if (ok('a-eater')) out.push('g21'); if (best(s, 'a-eater').beats >= 3) out.push('g22'); return out;
}
// The scene to play before a ride, if any. q: { kind, plain, zone, n, delivered }. plain is false for practice, wandering and races.
function before(s, q) {
  const one = id => id && !has(s, id) ? id : ''; if (q.kind === 'storm') return one('g16'); if (q.kind === 'slip') return q.plain ? one('g23') : ''; if (q.kind === 'shade') return !armed() || !q.plain ? '' : q.n === 0 ? one('g17') : q.n === 2 ? one('g21') : '';
  if (q.kind !== 'day' || !q.plain) return ''; return one(LANDS[q.zone]) || (q.just ? '' : (q.delivered >= 1 ? one('g08') : '') || (q.delivered >= 2 ? one('g07') : ''));
}
// The scene to play after a ride, before its card. q: { kind, plain, last (a journey that ends with Maren's letter), won (all three of the Lampeater's lights), home, delivered, all }.
function after(s, q) {
  if (q.last) return has(s, 'g12') ? '' : 'g12'; if (q.kind === 'shade') return q.won && armed() && !has(s, 'g22') ? 'g22' : ''; if (q.kind !== 'day' || !q.plain) return '';
  const m = POSTS.find(([post, id]) => s.maren.includes(post) && !has(s, id)); if (m) return q.next && LANDS[q.next] && !has(s, LANDS[q.next]) ? '' : m[1]; return q.home && q.delivered >= q.all && !has(s, 'g15') ? 'g15' : '';
}
const join = (out, b) => { const more = Array.isArray(b.scenes) ? b.scenes : had(b); out.scenes = out.scenes || []; for (const id of more) if (typeof id === 'string' && /^[\w-]{1,24}$/.test(id) && !out.scenes.includes(id)) out.scenes.push(id); };
const told = (s, k) => BOOKS[k].pages.every(id => has(s, id));
const chapter = s => { const L = root.Courses.list, R = root.Courses.regions, q = CHAPTERS.find(([k]) => !told(s, k)); return q && (q[1] === 'letter' ? has(s, 'g12') || !!(obj(s.trips).letter & 1) : L.slice(R[q[1]].from, R[q[1]].from + R[q[1]].n).every(c => best(s, c.id).time)) ? q[0] : ''; };
// A chapter counts as one scene, once all of it has been watched or skipped.
const alone = Object.keys(LIST).filter(id => id !== 'o2' && id !== 'o3' && !CHAPTERS.some(([k]) => BOOKS[k].pages.includes(id))), ALL = alone.length + CHAPTERS.length, count = s => alone.filter(id => has(s, id)).length + CHAPTERS.filter(([k]) => told(s, k)).length;
const LEAD = .45, TAIL = .9, reading = w => w.split(/\s+/).length / 2.3 + 2.4; // seconds: before the voice, after it, and for words that nobody reads out
const long = (page, voice) => Math.max(page.secs || 0, voice ? LEAD + voice + TAIL : reading(page.words || ''));
const Scenes = root.Scenes = { LIST, VOICES, BOOKS, CHAPTERS, ALL, chapter, CALLS, POSTS, LANDS, ARMS, fresh, mend, had, join, before, after, count, long };
if (!root.document) return;

const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = k => k * k * (3 - 2 * k), SAFE = [600, 450], UNDER = 96, LOUD = [0, .4, .7, 1], LOW = .34, WAIT = 3500;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
document.head.append(make('style', '', `
#scene{position:absolute;inset:0;z-index:6;background:#120d34;color:#fff6de;overflow:hidden;transition:opacity .25s;touch-action:none}#scene.out{opacity:0;pointer-events:none}#scene canvas{position:absolute;inset:0;width:100%;height:100%}
#scene .say{position:absolute;left:0;right:0;bottom:0;margin:0;padding:34px max(60px,8cqw) calc(12px + var(--sb));background:linear-gradient(transparent,var(--scrim,#120d34e6) 48%);font:600 clamp(18px,5.6cqh,30px)/1.28 Figtree,system-ui,sans-serif;text-align:center;text-wrap:balance;box-sizing:border-box;pointer-events:none}
#scene .say.long{font-size:clamp(16px,4.9cqh,26px);padding-inline:max(40px,6cqw)}#scene .say b{font-weight:inherit;opacity:0;animation:scene-in .45s forwards}@keyframes scene-in{to{opacity:1}}#stage.calm #scene .say b{animation:none;opacity:1}
#scene button{position:absolute;top:calc(10px + var(--st));min-width:88px;height:46px;padding:0 18px;border:0;border-radius:23px;background:#1c1836d9;color:#fff6de;font:700 17px/1 Figtree,system-ui,sans-serif;box-shadow:inset 0 0 0 2px #fff6de66}#scene .skip{right:calc(12px + var(--sr))}#scene .talk{left:calc(12px + var(--sl))}#scene button:focus-visible{outline:3px solid #ffd84f;outline-offset:2px}#scene .skip.look{animation:scene-look .5s}@keyframes scene-look{40%{transform:scale(1.14)}}
#scene [hidden]{display:none}#scene.held canvas,#scene.held .say{opacity:.45}#scene .wait{position:absolute;inset:0;display:grid;place-items:center;font:600 18px Figtree,system-ui,sans-serif;opacity:0;animation:scene-in .3s .6s forwards;pointer-events:none}
.scenes{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:10px 0 14px}.scenes button{position:relative;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;height:auto;min-height:0;padding:0;overflow:hidden;border-radius:14px;text-align:left;background:#26316f}.scenes canvas{display:block;width:100%;aspect-ratio:16/9;background:#26316f}.scenes span{display:block;padding:7px 10px 9px;font:700 15px/1.15 Figtree,system-ui,sans-serif;color:#fff6de}.scenes small{display:block;font-weight:500;opacity:.8;margin-top:2px}`));

// ---- Loading. A file that fails to arrive is asked for again the next time it is wanted.
const asked = new Map(), books = {};
const load = src => { if (!asked.has(src)) asked.set(src, new Promise((yes, no) => { const e = document.createElement('script'), at = document.querySelector(`script[type="text/later"][src^="${src}"]`); e.src = at ? at.getAttribute('src') : src; e.onload = () => { e.remove(); yes(); }; e.onerror = () => { e.remove(); asked.delete(src); no(Error(src)); }; document.head.append(e); })); return asked.get(src); };
const file = id => LIST[id][0], pack = async id => { if (!books[id]) await load(`tale-${id}.js`); if (!books[id]) throw Error('no ' + id); return books[id]; };
Scenes.tale = (id, f) => {
  const w = { winds: [], Reader: { get page() { return cur ? cur.at : 0; } }, AudioContext: function () { return ac; } }; for (const k of ['Art', 'HomewardArt', 'Halcyon', 'Arms']) Object.defineProperty(w, k, { get: () => root[k] });
  books[id] = f({ tail: () => music }, { clamp, ease: (t, from, len) => ease(clamp((t - from) / len)) }, w);
};
// Fetch what is about to be needed, quietly. Nothing is said if it cannot be had.
let wanted = false; const ready = (id, sound = true) => { if (!id || !LIST[id]) return; wanted = true; if (!CALLS[id]) pack(file(id)).catch(() => { }); if (!sound) return; if (primed || !SHY) { prime(); mouth(id); } else later = id; };

// ---- Sound. One context of its own, opened inside a tap and asleep between scenes, so that a scene after a ride can speak without another tap.
let ac = null, music = null, nap = 0;
function open() { if (!ac) { const C = root.AudioContext || root.webkitAudioContext; if (!C) return false; try { ac = new C(); } catch (e) { return false; } music = ac.createGain(); music.connect(ac.destination); ac.onstatechange = () => { if (ac.state === 'interrupted' && cur && cur.ready) cur.hold(true); }; } clearTimeout(nap); ac.resume().catch(() => { }); return true; }
const sleep = (ms = 900) => { clearTimeout(nap); nap = setTimeout(() => { if (ac && !cur) ac.suspend().catch(() => { }); }, ms); }, awake = () => !!ac && ac.state === 'running';
for (const e of ['pointerup', 'keyup']) addEventListener(e, () => { if (wanted && x && loud()) prime(); if (wanted && !ac && x && loud() && open()) sleep(300); }, true);
// The recordings are played by two audio elements, never fetched by hand: one speaks while the other gets the next line ready. Both are woken by the first tap, because some phones only let sound begin there.
const HUM = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA', mouths = []; const SHY = /^Apple/.test(navigator.vendor || ''); let primed = false, later = '', turns = 0;
function prime() { if (primed) return; primed = true; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { } for (let i = 0; i < 2; i++) { const el = new Audio(); el.preload = 'auto'; mouths.push({ el, id: '', used: 0 }); if (!SHY) continue; el.src = HUM; const p = el.play(); if (p) p.catch(() => { }); } if (later) mouth(later); }
function mouth(id) {
  let q = mouths.find(q => q.id === id && !q.bad); if (q) return q; q = mouths.filter(q => !q.busy).sort((a, b) => a.used - b.used)[0]; if (!q) return null; q.id = id; q.bad = false; q.used = ++turns; const el = q.el;
  q.ready = new Promise(yes => { el.oncanplaythrough = () => yes(true); el.onerror = () => { q.bad = true; yes(false); if (q.fail) q.fail(); q.busy = false; }; }); q.fail = null; el.onplaying = el.onended = el.onpause = el.onwaiting = null; el.src = VOICES[id][0]; el.load(); return q;
}
// Says a line. begun() is called once she can be heard, and lost() if she can't.
function speak(id, gain, begun, lost, stopped) {
  const q = mouth(id); if (!q) { lost(); return null; } const el = q.el, me = { heard: false, slow: false, still: false, get busy() { return q.busy === me; }, cut() { if (q.busy !== me) return; q.busy = false; let n = 4; const down = () => { if (q.busy) return; if (--n > 0) { el.volume *= .5; setTimeout(down, 12); } else el.pause(); }; down(); }, hold(v) { me.still = v; if (q.busy === me) v ? el.pause() : el.play().catch(e => { if (e.name !== 'AbortError' && q.busy === me) q.busy = false; }); } };
  q.busy = me;
  const over = () => { if (q.busy === me) { q.busy = false; me.heard = false; lost(); } };
  q.fail = over;
  // Match the quieter non-music mix while preserving the voice setting.
  el.volume = gain * .5;
  try { if (el.currentTime) el.currentTime = 0; } catch (e) { }
  el.onwaiting = () => { if (q.busy === me && me.heard) me.slow = true; };
  el.onpause = () => {
    if (q.busy !== me || !me.heard || me.still || el.ended) return;
    if (stopped) stopped(); else q.busy = false;
  };
  el.onplaying = () => {
    me.slow = false;
    if (!me.heard && q.busy === me) { me.heard = true; begun(el); }
  };
  el.onended = () => { if (q.busy === me) q.busy = false; };
  el.play().catch(e => { if (e.name !== 'AbortError') over(); });
  return me;
}

// ---- The player. x: { stage, sharp, save, store, mark, calm }, lent by game.js.
let x = null, cur = null; const loud = () => x.save().sound !== false, vol = k => LOUD[x.save()[k]] ?? 1;
const dip = (v, t = .12) => { if (music && ac) music.gain.setTargetAtTime(v * vol('music'), ac.currentTime, t); };
// ids are played in order. then(true) once they are over or skipped, then(false) if they could not be shown at all.
function play(ids, then, opt = {}) {
  if (cur) cur.close(false); const el = make('div', ''), cv = make('canvas'), say = make('p', 'say'), skip = make('button', 'skip', 'Skip'), talk = make('button', 'talk'), wait = make('div', 'wait', 'One moment'), g = cv.getContext('2d'), was = document.activeElement; let shown = false;
  el.id = 'scene'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'A story'); cv.setAttribute('role', 'img'); say.setAttribute('aria-live', 'polite'); skip.type = talk.type = 'button'; el.append(cv, wait, say, talk, skip); const old = document.getElementById('scene'); if (old) old.remove(); x.stage.append(el); skip.focus({ preventScroll: true });
  const me = cur = { ids, at: 0, t: 0, len: 0, held: false, close, next, el, get page() { return page; }, get speaking() { return !!line && line.busy && line.heard; }, get ready() { return shown; } }; let book = null, page = null, line = null, mute = false, tune = null, from = -1, last = 0, fine = 1, slow = 0, frames = 0, scale = 1, view = null, dirty = true, begun = -1, turn = 1, dry = 0, again = -1; const buf = document.createElement('canvas');
  const name = () => { talk.hidden = !loud(); talk.textContent = vol('voice') ? 'Voice on' : 'Voice off'; talk.setAttribute('aria-pressed', !!vol('voice')); }; name();
  talk.onclick = e => { e.stopPropagation(); const s = x.save(); if (s.voice) { me.was = s.voice; s.voice = 0; hush(); } else { s.voice = me.was || 3; } x.store(); name(); length(); };
  skip.onclick = e => { e.stopPropagation(); close(true); }; el.onclick = () => { if (!shown) return; if (me.held) { if (loud()) open(); return hold(false); } if (ids.length > 1 && me.t > .4) next(); else { skip.classList.remove('look'); void skip.offsetWidth; skip.classList.add('look'); } }; el.addEventListener('contextmenu', e => e.preventDefault());
  if (loud()) { open(); prime(); }
  function hush() { if (line) line.cut(); line = null; begun = -1; dip(1, .3); }
  const able = () => loud() && vol('voice') > 0 && !mute;
  function length() { if (page) me.len = long(page, able() ? VOICES[ids[me.at]][1] : 0); }
  function fit() { const d = Math.min(devicePixelRatio || 1, x.sharp()) * fine, w = Math.max(1, Math.round(el.clientWidth * d)), h = Math.max(1, Math.round(el.clientHeight * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; from = -1; dirty = true; document.dispatchEvent(new Event('repaint')); } scale = Math.min(w / SAFE[0], h / (SAFE[1] + UNDER)); view = { w: w / scale, h: h / scale }; view.x = (SAFE[0] - view.w) / 2; view.y = (SAFE[1] + UNDER - view.h) / 2; }
  const inside = f => { g.save(); g.setTransform(scale, 0, 0, scale, -view.x * scale, -view.y * scale); g.beginPath(); g.rect(view.x, view.y, view.w, view.h); g.clip(); try { f(); } finally { g.restore(); } };
  function draw() {
    const calm = x.calm(), t = calm ? page.still ?? me.len * .7 : me.t, now = () => page.draw(g, view, t, { calm, scale }); if (calm && !dirty) return; dirty = false; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const k = from < 0 || calm ? 1 : clamp(me.t / turn);
    if (k >= 1) { from = -1; return inside(now); } const before = () => g.drawImage(buf, view.x, view.y, view.w, view.h); inside(() => { if (book.turn) book.turn(g, view, ease(k), before, now, 1); else { now(); g.globalAlpha = 1 - ease(k); before(); } });
  }
  // The voice starts at .45 seconds, which is what the pictures are timed to. One that arrives late joins in at the right word.
  function keep() { const id = ids[me.at], secs = VOICES[id][1]; if (!able() || begun === me.at || me.t < LEAD) return; begun = me.at; if (me.t - LEAD > secs - .3) return; const me2 = line = speak(id, vol('voice'), el => { const late = me.t - LEAD; if (late > 1.2) { if (late > secs - .3) return me2 && me2.cut(); const r = el.seekable; if (r.length && r.end(r.length - 1) >= late) el.currentTime = late; else me.t = LEAD; } dip(LOW); }, () => { if (again !== me.at) { again = me.at; begun = -1; return; } mute = true; length(); }, () => hold(true)); }
  async function show(i) {
    const id = ids[i], late = new Promise(r => setTimeout(r, WAIT, 'late')); let b = null; const q = loud() && vol('voice') ? mouth(id) : null;
    try { b = await Promise.race([pack(LIST[id][0]), late]); if (b === 'late') throw Error('late'); if (q) await Promise.race([q.ready, new Promise(r => setTimeout(r, 2000))]); if (document.fonts) await Promise.race([document.fonts.ready, late]); } catch (e) { b = null; } if (cur !== me) return; if (!b) return close(shown);
    const first = book !== b; hush(); if (shown && !first) { buf.width = cv.width; buf.height = cv.height; buf.getContext('2d').drawImage(cv, 0, 0); from = i; } else { from = -1; if (tune) tune.stop(); tune = null; }
    book = b; page = b.pages[LIST[id][1]]; say.style.opacity = talk.style.opacity = ''; turn = b.turnSecs || .9; me.at = i; me.t = 0; me.busy = false; mute = !!q && !!q.bad; dirty = true; fit(); length(); wait.hidden = true; say.classList.toggle('long', (page.words || '').length > 125); say.textContent = ''; (page.words || '').split(' ').forEach((w, k) => { const s = make('b', '', w + ' '); s.style.animationDelay = .25 + k * .07 + 's'; say.append(s); }); cv.setAttribute('aria-label', page.seen || LIST[id][2]);
    if (loud() && ac && b.music) try { if (!tune) { tune = root.Sound && root.Sound.bed && root.Sound.bed(ac, music, b.music) || b.music; music.gain.cancelScheduledValues(ac.currentTime); music.gain.value = vol('music'); tune.start(); } tune.page(LIST[id][1], me.len); if (me.held) tune.hold(true); } catch (e) { tune = null; } if (!shown) { shown = true; last = performance.now(); requestAnimationFrame(loop); } if (document.hidden) hold(true); if (!opt.again) x.mark(id); if (ids[i + 1]) ready(ids[i + 1], loud() && vol('voice') > 0);
  }
  function next() { if (me.busy) return; if (me.at + 1 >= ids.length) return close(true); me.busy = true; show(me.at + 1); }
  function loop(now) {
    if (cur !== me) return; requestAnimationFrame(loop); const ms = now - last; last = now; if (me.held || me.frozen) return; if (ms > 0 && ms < 250) { slow += ms; if (++frames > 44) { if (slow / frames > 25 && fine > .6) fine *= .78; slow = frames = 0; } } if (line && line.busy && line.slow) { if ((dry += ms) < 4000) return; line.cut(); line = null; mute = true; length(); dip(1, .35); } else dry = 0; me.t += clamp(ms / 1000, 0, .05); if (page.wordless && me.t > page.wordless - .35 && !x.calm()) { say.style.transition = talk.style.transition = 'opacity .3s'; say.style.opacity = talk.style.opacity = 0; } // the words make way for the title
    try { fit(); draw(); } catch (e) { return close(true); } keep(); if (line && !line.busy) { line = null; dip(1, .35); } if (me.t >= me.len && (!line || !line.heard || me.t > me.len + 5) && !me.busy) next();
  }
  function hold(v) { if (me.held === v) return; me.held = v; wait.textContent = v ? 'Tap to carry on' : 'One moment'; wait.hidden = !v; el.classList.toggle('held', v); if (line) line.hold(v); if (tune) tune.hold(v); else if (ac) v ? ac.suspend() : ac.resume(); }
  me.hold = hold; me.show = (t, i) => { me.frozen = true; me.t = t; fit(); from = -1; dirty = true; draw(); };
  function close(ok) {
    if (cur !== me) return; cur = null; if (ok && !opt.again) ids.forEach(x.mark); if (line) line.cut(); if (tune) try { tune.stop(); } catch (e) { } sleep(); el.classList.add('out'); el.inert = true; setTimeout(() => { el.remove(); if (!cur) document.dispatchEvent(new Event('repaint')); }, 280); if (was && was.isConnected && was.offsetParent) was.focus({ preventScroll: true }); if (then) then(ok);
  }
  show(0); return me;
}
addEventListener('keydown', e => { if (!cur) return; if (e.key === 'Escape') { e.preventDefault(); cur.close(true); } else if (e.key === 'ArrowRight' && cur.ids.length > 1) cur.next(); }, true);
document.addEventListener('visibilitychange', () => { if (cur && document.hidden && cur.ready) cur.hold(true); else if (document.hidden) stop(); });
// A line spoken over a ride. The ride goes on, and nothing waits for it.
let call = null; function tell(id) { if (!loud() || !vol('voice') || cur) return; prime(); stop(); call = speak(id, vol('voice'), () => { if (root.Sound.aside) root.Sound.aside(VOICES[id][1] + .3); }, () => { }); }
const stop = () => { if (call) { call.cut(); call = null; } };

// ---- Watching them again. Pictures for the page are drawn from the scenes themselves.
const tiles = s => { const out = [], seen = Object.keys(LIST).filter(id => has(s, id)); for (const [k, b] of Object.entries(BOOKS)) { const got = b.pages.filter(id => has(s, id)); if (b.chapter ? got.length === b.pages.length : got.length) out.push({ ids: got, title: b.title, note: got.length < b.pages.length ? `${got.length} of ${b.pages.length} pages found` : `${b.chapter ? 'A chapter of' : 'All'} ${b.pages.length} pages` }); } const inBook = new Set(Object.values(BOOKS).flatMap(b => b.pages)); for (const id of seen) if (!inBook.has(id)) out.push({ ids: [id], title: LIST[id][2] }); const k = chapter(s); if (k) out.unshift({ ids: BOOKS[k].pages, title: BOOKS[k].title, note: 'A new chapter', fresh: true }); return out; };
const label = s => { const n = count(s), t = s.taught.scenes || 0; return `The story so far, ${n} scene${n === 1 ? '' : 's'}${n > t || chapter(s) ? ', new!' : ''}`; };
function page(card, back) {
  const s = x.save(), list = tiles(s), order = Object.keys(LIST).filter(id => has(s, id)); if ((s.taught.scenes || 0) < count(s)) { s.taught.scenes = count(s); x.store(); }
  card(`<div class="head"><h2>The story so far</h2><button id="a">Back</button></div><div class="row"><button id="all">Play it all, in order</button></div><div class="scenes">${list.map((q, i) => `<button data-s="${i}"><canvas width="320" height="180"></canvas><span></span></button>`).join('')}</div><p class="fine">${count(s) < ALL ? 'More to come as you ride. ' : ''}The words are always on the screen, and Voice in Options turns the storyteller up, down or off.</p>`, true);
  const box = document.querySelector('.scenes'), again = (ids, fresh) => { root.Sound.wake(); x.show(ids, () => page(card, back), { again: !fresh }); }; box.querySelectorAll('button').forEach((b, i) => { const q = list[i], sp = b.querySelector('span'); sp.textContent = q.title; if (q.note) sp.append(make('small', '', q.note)); b.onclick = () => again(q.ids, q.fresh); }); document.getElementById('a').onclick = back; document.getElementById('all').onclick = () => again(order);
  (async () => { for (const [i, q] of list.entries()) { const c = box.querySelectorAll('canvas')[i], id = q.ids[0]; try { const b = await pack(file(id)); await new Promise(r => setTimeout(r, 30)); if (!box.isConnected || cur) return; still(c, b.pages[LIST[id][1]]); } catch (e) { } } document.dispatchEvent(new Event('repaint')); })();
}
function still(c, p) { const g = c.getContext('2d'), w = c.width, h = c.height, k = Math.min(w / SAFE[0], h / (SAFE[1] - 20)), v = { w: w / k, h: h / k }; v.x = (SAFE[0] - v.w) / 2; v.y = (SAFE[1] - v.h) / 2; document.dispatchEvent(new Event('repaint')); g.save(); g.setTransform(k, 0, 0, k, -v.x * k, -v.y * k); g.beginPath(); g.rect(v.x, v.y, v.w, v.h); g.clip(); try { p.draw(g, v, p.still ?? 3, { calm: true, scale: k }); } finally { g.restore(); } }
Object.defineProperties(Scenes, Object.getOwnPropertyDescriptors({ begin: q => { x = q; }, play, ready, tell, stop, page, label, tiles, get on() { return !!cur; }, get now() { return cur; }, skip() { if (cur) cur.close(true); }, get sound() { return { ac, music, books, mouths, get call() { return call && call.busy ? call : null; } }; } }));
})(typeof window === 'undefined' ? globalThis : window);
