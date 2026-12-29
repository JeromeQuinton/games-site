// The storybook player: pages, voice, pausing and skipping. Loaded by books.js the first time a book opens. A story file hands over its pictures with Book({ id, pages, songs, noises, ... }).
(function (root) {
'use strict';
const D = document, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, soft = k => k * k * (3 - 2 * k), stories = new Map();
const SW = 600, SH = 450, LEAD = .47, TAIL = .9, WAIT = 1500, JOIN = 2.5; // seconds before the voice starts and after it stops; how long a page waits for a slow voice, and how late one may still join in
// A second call with the same id adds its pages to the end, so a long book can come in several files.
function Book(s) { const was = stories.get(s.id), n = was ? was.pages.length : 0, noises = (s.noises || []).map(([p, at, name]) => [p + n, at, name]), songs = s.pages.map((_, i) => (s.songs || [])[i] || ''); if (!was) return void stories.set(s.id, { ...s, pages: [...s.pages], songs, noises }); was.pages.push(...s.pages); was.songs.push(...songs); was.noises.push(...noises); }
Book.ease = (t, from, len) => soft(clamp((t - from) / len)); Book.clamp = clamp; Book.kit = {}; root.Book = Book;
// The parts of a kept picture with something in them, as [left, top, width, height]. Cut only along empty rows and columns, so no seam can show. Skipping the empty parts is most of what keeps a page smooth.
function bits(c) { const S = 8, w = Math.ceil(c.width / S), h = Math.ceil(c.height / S), q = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'medium'; q.drawImage(c, 0, 0, w * S, h * S, 0, 0, w, h); const D = q.getImageData(0, 0, w, h).data, on = new Uint8Array(w * h), out = []; for (let i = 0; i < w * h; i++) if (D[i * 4 + 3]) { const x = i % w, y = i / w | 0; for (let b = Math.max(0, y - 1); b <= Math.min(h - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(w - 1, x + 1); a++) on[b * w + a] = 1; }
  const runs = (n, full) => { const l = []; let s = -1, e = -1; for (let i = 0; i < n; i++) if (full(i)) { if (s >= 0 && i - e > 6) { l.push([s, e]); s = -1; } if (s < 0) s = i; e = i; } if (s >= 0) l.push([s, e]); return l; };
  const cut = (x0, y0, x1, y1, deep) => { const R = runs(y1 - y0 + 1, j => { for (let x = x0; x <= x1; x++) if (on[(y0 + j) * w + x]) return true; return false; }); for (const [a, b] of R) { const C = runs(x1 - x0 + 1, j => { for (let y = y0 + a; y <= y0 + b; y++) if (on[y * w + x0 + j]) return true; return false; }); for (const [l, r] of C) if (deep && (C.length > 1 || R.length > 1)) cut(x0 + l, y0 + a, x0 + r, y0 + b, deep - 1); else { const X = (x0 + l) * S, Y = (y0 + a) * S; out.push([X, Y, Math.min(c.width, (x0 + r + 1) * S) - X, Math.min(c.height, (y0 + b + 1) * S) - Y]); } } };
  cut(0, 0, w - 1, h - 1, 3); return out; }
// Lays a kept picture down, only where it has something in it. One that isn't sliding or zoomed goes straight onto the screen's own dots, which is far cheaper than fitting it between them.
function lay(g, c, x, y, w, h, slides) { const m = g.getTransform(), W = c.width, H = c.height, at = [m.e + m.a * x, m.f + m.d * y].join(); c.bits = c.bits || bits(c); if (slides && c.at === at) slides = 0; c.at = at; if (!slides && !m.b && !m.c && Math.abs(m.a * w - W) < 1 && Math.abs(m.d * h - H) < 1) { const X = Math.round(m.e + m.a * x), Y = Math.round(m.f + m.d * y); g.setTransform(1, 0, 0, 1, X, Y); for (const [l, t, p, q] of c.bits) g.drawImage(c, l, t, p, q, l, t, p, q); g.setTransform(m); return; } const a = w / W, b = h / H; for (const [l, t, p, q] of c.bits) g.drawImage(c, l, t, p, q, x + l * a, y + t * b, p * a, q * b); }
Object.assign(Book, { bits, lay });
let steady = 1; // how soft the picture had to be for this phone: the next story starts there

// ---- voices: one recording a page, kept only while its page is near
const voices = new Map(), set = () => Game.save.settings, file = (book, i) => (Books.VOICE[book.id] || [])[i];
const spoken = () => !!set().sound && !(root.Narrator && !Narrator.on());
function voice(book, i) { const f = file(book, i); if (!f) return null; let v = voices.get(f); if (!v) { v = { buf: null, gone: false }; voices.set(f, v); fetch(f).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => Sound.read(b)).then(b => { v.buf = b; }).catch(() => { v.gone = true; }); } return v; }

const ICON = { pause: 'M7 5h4v14H7zM14 5h4v14h-4z', play: 'M7 4l13 8-13 8z', loud: 'M4 9v6h4l6 5V4L8 9zM17 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13', quiet: 'M4 9v6h4l6 5V4L8 9zM17 9l5 6M22 9l-5 6', next: 'M9 5l7 7-7 7', back: 'M15 5l-7 7 7 7' };
const icon = n => `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="${ICON[n]}" fill="${n === 'pause' || n === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const make = (tag, cls, text) => { const e = D.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

let playing = false;
// from and last count from 1. Resolves true at the end, false if it was closed early.
function play(book, from, last, o = {}) { return new Promise(resolve => {
  const story = stories.get(book.id), box = D.getElementById('book'); if (playing || !story || !box) return resolve(false); playing = true;
  const first = from - 1, end = Math.min(last, story.pages.length), calm = () => !!set().calm;
  const cv = make('canvas'), g = cv.getContext('2d'), buf = D.createElement('canvas'), text = make('div', 'bk-text'), say = make('p'), bar = make('div', 'bk-bar'), dots = make('div', 'bk-dots'), shut = make('button', 'bk-skip', o.shut || 'Skip the story');
  let page = -1, t = 0, prev = -1, paused = false, loud = true, over = false, heard = null, tried = false, until = 0, next = -1, asked = 0, stamp = 0, fine = 1, scale = 1, view = { x: 0, y: 0, w: SW, h: SH }, noise = 0, seq = 0, turned = 0, slow = 0, count = 0, raf = 0; fine = steady;
  const btn = (n, label, f) => { const b = make('button'); b.type = 'button'; b.set = (n, l) => { b.innerHTML = icon(n); b.setAttribute('aria-label', l); }; b.set(n, label); b.onclick = e => { e.stopPropagation(); f(); }; return b; };
  const bPause = btn('pause', 'Pause', () => hold(!paused)), bBack = btn('back', 'Page before', () => go(page - 1, true)), bNext = btn('next', 'Next page', () => go(page + 1, true)), bSound = btn('loud', 'Turn sound off', () => { loud = !loud; bSound.set(loud ? 'loud' : 'quiet', loud ? 'Turn sound off' : 'Turn sound on'); if (!loud) silence(); Sound.mute(!loud); });
  bSound.hidden = !set().sound && !set().music; text.setAttribute('aria-live', 'polite'); cv.setAttribute('role', 'img'); shut.type = 'button'; shut.onclick = e => { e.stopPropagation(); finish(false); };
  for (let i = first; i < end; i++) dots.append(make('i')); text.append(say); bar.append(bPause, bBack, dots, bNext, bSound); box.replaceChildren(cv, text, bar, shut);
  const talk = () => loud && spoken(), silence = () => { const v = heard; heard = null; until = 0; if (v) v.stop(); };
  const reading = p => Math.max(p.secs || 0, (p.words || '').split(/\s+/).length / 2.3 + 2.4), length = () => heard || until ? Math.max(story.pages[page].secs || 0, until) : reading(story.pages[page]);

  function finish(read) { if (over) return; over = true; playing = false; silence(); cancelAnimationFrame(raf); for (const [w, e, f] of ears) w.removeEventListener(e, f, true); Sound.hush(false); Sound.mute(!set().sound && !set().music); voices.clear(); box.onclick = null; box.replaceChildren(); cv.width = cv.height = buf.width = buf.height = 0; D.dispatchEvent(new Event('repaint')); resolve(read); }
  function hold(v) { paused = v; bPause.set(v ? 'play' : 'pause', v ? 'Carry on' : 'Pause'); Sound.hush(v); }
  const ready = i => { if (!talk()) return true; const v = voice(book, i); return !v || !!v.buf || v.gone; };
  // byHand: asked for by a tap. A page whose voice is still on its way waits a moment, so that words, pictures and voice stay together.
  function go(i, byHand) { if (over || i < first) return; if (paused) hold(false); if (i >= end) return finish(true); silence(); if (!ready(i) && next !== i) { next = i; asked = performance.now(); return; } turn(i); }
  function turn(i) {
    next = -1; const open = page < 0; if (!open) { buf.width = cv.width; buf.height = cv.height; buf.getContext('2d').drawImage(cv, 0, 0); } prev = open ? -1 : page; page = i; t = 0; tried = false; until = 0; noise = -1; turned = performance.now(); const p = story.pages[i];
    cv.setAttribute('aria-label', p.seen || p.words || book.title); say.textContent = ''; say.dataset.who = p.who || ''; (p.words || '').split(' ').forEach((w, k) => { const s = make('span', '', w + ' '); if (!calm()) s.style.animationDelay = .2 + k * .06 + 's'; say.append(s); }); text.hidden = !p.words; [...dots.children].forEach((d, k) => { d.className = k + first < i ? 'done' : k + first === i ? 'here' : ''; }); bBack.disabled = i === first; fit();
    const s = [].concat(story.songs[i] || ''); Sound.music(s[0], s[1] || 0); if (talk() && i + 1 < end) voice(book, i + 1); for (const f of voices.keys()) if (![i - 1, i, i + 1].some(k => file(book, k) === f)) voices.delete(f);
  }
  function words() { say.style.fontSize = ''; for (let s = parseFloat(getComputedStyle(say).fontSize), n = 0; n < 12 && say.offsetHeight > innerHeight * .25; n++) say.style.fontSize = (s *= .94) + 'px'; }
  function fit() { const d = Math.min(devicePixelRatio || 1, 2) * fine, w = Math.max(1, Math.round(innerWidth * d)), h = Math.max(1, Math.round(innerHeight * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; D.dispatchEvent(new Event('repaint')); }
    const foot = Math.max(0, parseFloat(getComputedStyle(bar).bottom) - 4 || 0) * d, U = story.under || 0; scale = Math.min(w / SW, (h - foot) / (SH + U)); view = { w: w / scale, h: h / scale }; view.x = (SW - view.w) / 2; view.y = (SH + U + foot / scale - view.h) / 2; // the picture sits above whatever the phone keeps at the bottom
    words(); }
  const lens = f => { g.save(); g.setTransform(scale, 0, 0, scale, -view.x * scale, -view.y * scale); f(); g.restore(); };
  const paint = p => lens(() => { g.beginPath(); g.rect(view.x, view.y, view.w, view.h); g.clip(); const pen = ArtKit.thrift || {}, on = pen.on; if (calm()) pen.on = false; try { p.draw(g, view, calm() ? p.still ?? reading(p) * .7 : t, { calm: calm(), scale }); } finally { pen.on = on; } }); // a still picture keeps one pen, so not a dot changes
  function frame() {
    const p = story.pages[page], len = story.turnSecs || .9, k = prev < 0 || calm() ? 1 : clamp(t / len), old = () => g.drawImage(buf, view.x, view.y, view.w, view.h); Art.still = 1; Art.grain = Art.spent = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; ArtKit.rich++;
    try { if (k >= 1) { prev = -1; paint(p); } else if (story.turn) lens(() => story.turn(g, view, soft(k), old, () => p.draw(g, view, t, { calm: false, scale }), page > prev ? 1 : -1)); else { paint(p); lens(() => { g.globalAlpha = 1 - soft(k); old(); }); } } catch (e) { if (!story.said) { story.said = 1; console.error('Storybook page ' + (page + 1), e); } } finally { ArtKit.rich--; }
  }
  // A slow phone gets a slightly softer picture instead of a jerky one, twice at most.
  function pace(ms) { if (ms > 400) return; slow += ms; if (++count < 45 && (count < 12 || slow < 1500)) return; if (slow / count > 25 && fine > .65 && prev < 0) { steady = fine *= .8; fit(); } slow = count = 0; }
  function tick(now) {
    if (over) return; raf = requestAnimationFrame(tick); const gap = now - stamp; stamp = now; if (D.hidden) return;
    if (page < 0) { if (next >= 0 && (ready(next) || now - asked > WAIT)) turn(next); return; }
    pace(gap); if (!paused) t += Math.min(.25, gap / 1000 || 0); // the clock keeps up with the voice even when the drawing can't
    frame(); if (paused) return;
    if (next >= 0) { if (ready(next) || now - asked > WAIT) turn(next); return; }
    for (const [p, at, name] of story.noises) if (p === page && at > noise && at <= t) Sound.play(name); noise = t;
    if (!tried && t >= LEAD && talk()) { const v = voice(book, page), me = ++seq; if (v && v.buf) { heard = Sound.recite(v.buf, () => { if (me === seq) heard = null; }); if (heard) { tried = true; until = t + heard.len + TAIL; } } if (!v || v.gone || t > JOIN) tried = true; }
    const s = length(); dots.children[page - first].style.setProperty('--k', clamp(t / s)); if (t >= s && !heard) go(page + 1);
  }
  const settled = () => performance.now() - turned > 350; // a double tap turns one page, not two
  box.onclick = e => { if (page < 0 || !settled()) return; if (next >= 0) return turn(next); go(e.clientX < innerWidth * .28 ? Math.max(first, page - 1) : page + 1, true); };
  const again = () => setTimeout(() => { if (!over && paused) Sound.hush(true); }, 40); // any touch wakes the sound, but not while the story is paused
  const ears = [[root, 'resize', () => { if (page >= 0) fit(); }], [root, 'pointerup', again], [D, 'visibilitychange', () => { if (D.hidden && !paused) hold(true); else again(); }],
    [root, 'keydown', e => { const k = e.key, b = e.target.tagName === 'BUTTON'; if (k === 'ArrowRight') go(page + 1, true); else if (k === 'ArrowLeft') go(page - 1, true); else if (k === 'Escape') finish(false); else if (k === ' ' && !b) hold(!paused); else return; e.preventDefault(); e.stopPropagation(); }]]; for (const [w, e, f] of ears) w.addEventListener(e, f, true);
  for (const [f, v] of voices) if (v.gone) voices.delete(f); if (o.begin) o.begin(); Sound.hush(false); stamp = performance.now(); go(first); if (page < 0) fit(); raf = requestAnimationFrame(tick);
  // For the tests: hold a page at a moment.
  BookPlayer.now = { get page() { return page + 1; }, get t() { return t; }, get paused() { return paused; }, get talking() { return !!heard; }, get over() { return over; }, get size() { return [cv.width, cv.height]; }, hold, at(i, s) { if (paused) hold(false); silence(); turn(i - 1); prev = -1; t = s; frame(); hold(true); }, go: i => go(i - 1, true) };
}); }
// More than one book: choose. Gives the chosen one, or nothing.
function choose(shelf) { return new Promise(resolve => {
  const box = D.getElementById('book'), list = make('div', 'bk-shelf'), end = x => { box.replaceChildren(); resolve(x); }; list.append(make('h2', '', 'Stories'));
  for (const x of shelf) { const b = make('button', '', x.book.title); b.type = 'button'; const all = x.book.parts[x.book.parts.length - 1].pages[1]; b.append(make('span', '', x.last < all ? 'More of it to come' : `${all} pages`)); b.onclick = () => { Sound.play('page'); end(x); }; list.append(b); }
  const back = make('button', 'go', 'Back'); back.type = 'button'; back.onclick = () => { Sound.play('tap'); end(null); }; list.append(back); box.replaceChildren(list);
}); }
root.BookPlayer = { play, choose, stories, warm(book, page) { if (spoken()) voice(book, page - 1); }, now: null };
})(window);
