// The picture stories' player, unchanged: teller.js and book.js from the storybook folder. It runs in a frame of its own, opened by tales.js.
// The storyteller. A story's own voice.js fills Teller.takes with { name, cuts: [[from, to], one for each page], mp3: 'base64' }; until then nobody speaks.
// Every tune plays through Teller.tail(ctx), so the music can bow its head while somebody is talking.
const Teller = (() => {
  const LEAD = .45, TAIL = .9, LOW = .34, tails = new Set();
  let ac, gain, src = null, busy = false, began = -1, dipped = false;
  const dip = v => { if (v === dipped) return; dipped = v; for (const g of tails) if (g.context.state === 'closed') tails.delete(g); else g.gain.setTargetAtTime(v ? LOW : 1, g.context.currentTime, v ? .12 : .35); };
  const span = i => V.tale && V.tale.cuts[i];
  const V = {
    takes: [], pick: 0, on: true, get tale() { return V.takes[V.pick] || null; }, LEAD,
    tail(ctx) { const g = ctx.createGain(); g.gain.value = dipped ? LOW : 1; g.connect(ctx.destination); if (!(ctx instanceof OfflineAudioContext)) tails.add(g); return g; },
    // Inside a tap: browsers only let sound begin there.
    wake() { if (!ac) { ac = new AudioContext(); gain = ac.createGain(); gain.connect(ac.destination); } ac.resume(); V.load(); },
    // The recording may arrive after the first page has opened; it joins in as soon as it is here.
    load() { const k = V.tale; if (!k || !ac || k.asked) return; k.asked = true; const s = atob(k.mp3), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); ac.decodeAudioData(b.buffer).then(x => k.buf = x, () => { k.cuts = []; }); },
    has: i => !!(V.on && span(i)),
    need: i => LEAD + span(i)[1] - span(i)[0] + TAIL,
    // Called every frame while a page is open. A voice switched on halfway joins in at the right word.
    keep(i, t) { V.load(); const buf = V.tale && V.tale.buf; if (!V.has(i) || !buf || began === i || t < LEAD) return; began = i; const [a, z] = span(i), late = t - LEAD, from = late > 1.2 ? late : 0; if (from >= z - a) return; src = ac.createBufferSource(); src.buffer = buf; const g = ac.createGain(), n = ac.currentTime, len = z - a - from, me = src; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(1, n + .025); src.connect(g); g.connect(gain); src.fade = g; busy = true; dip(true); src.onended = () => { if (src === me) { src = null; busy = false; dip(false); } }; src.start(n, a + from, len); },
    quiet() { began = -1; busy = false; dip(false); if (!src) return; const s = src, n = ac.currentTime; src = null; s.fade.gain.cancelScheduledValues(n); s.fade.gain.setTargetAtTime(0, n, .02); s.stop(n + .12); },
    hold(v) { if (ac) v ? ac.suspend() : ac.resume(); },
    get busy() { return busy; }, get state() { return { began, busy, dipped, ready: !!(V.tale && V.tale.buf) }; }
  };
  return V;
})();
// The storybook player, shared by all four samples. A story hands it pictures, words and music; it does pages, pausing, sound and skipping.
(function (root) {
const $ = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = k => k * k * (3 - 2 * k);
const ICON = { pause: 'M7 5h4v14H7zM14 5h4v14h-4z', play: 'M7 4l13 8-13 8z', loud: 'M4 9v6h4l6 5V4L8 9zM17 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13', hush: 'M4 9v6h4l6 5V4L8 9zM17 9l5 6M22 9l-5 6', shut: 'M6 6l12 12M18 6L6 18', again: 'M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4' };
ICON.voice = 'M4 5h16v11h-8l-5 4v-4H4zM8 9h8M8 12h5'; ICON.novoice = 'M4 5h16v11h-8l-5 4v-4H4zM3 21L21 3';
const icon = n => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${ICON[n]}" fill="${/pause|play/.test(n) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const SAFE = { wide: [600, 450], tall: [450, 600] };

function Book(story) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, [SW, SH] = SAFE[story.shape], T = story.theme, N = story.pages.length, TURN = story.turnSecs || .9;
  for (const k in T) document.documentElement.style.setProperty('--' + k, T[k]);
  document.body.className = story.shape;
  const stage = $('main', 'stage'), pic = $('div', 'pic'), cv = $('canvas'), text = $('div', 'text'), say = $('p', 'say'), bar = $('div', 'bar'), dots = $('div', 'dots'), g = cv.getContext('2d'), buf = document.createElement('canvas');
  text.setAttribute('aria-live', 'polite'); cv.setAttribute('role', 'img'); text.append(say); pic.append(cv); stage.append(pic, text);
  const btn = (n, label, f) => { const b = $('button'); b.type = 'button'; b.innerHTML = icon(n); b.setAttribute('aria-label', label); b.onclick = e => { e.stopPropagation(); f(); }; b.set = (n, l) => { b.innerHTML = icon(n); b.setAttribute('aria-label', l); }; return b; };
  let page = -1, t = 0, paused = false, loud = true, prev = -1, last = 0, frozen = false, over = false, talk = true, fine = 1, scale = 1, view = { x: 0, y: 0, w: SW, h: SH };
  const bPause = btn('pause', 'Pause', () => over ? go(0) : hold(!paused)), bSound = btn('loud', 'Turn sound off', () => { loud = !loud; bSound.set(loud ? 'loud' : 'hush', loud ? 'Turn sound off' : 'Turn sound on'); if (story.music) story.music.mute(!loud); told(); }), bVoice = btn('voice', 'Turn the voice off', () => { talk = !talk; bVoice.set(talk ? 'voice' : 'novoice', talk ? 'Turn the voice off' : 'Turn the voice on'); told(); }), bShut = btn('shut', 'Skip the story', shut);
  for (let i = 0; i < N; i++) dots.append($('i')); bVoice.hidden = !Teller.tale; bar.append(bPause, dots, bVoice, bSound, bShut);
  function told() { Teller.on = talk && loud; if (!Teller.on) Teller.quiet(); tell('set', { voice: talk, sound: loud }); if (story.told) story.told(talk, loud); }
  // What the game that opened us asked for (see open.js), and what we tell it back.
  const inUrl = new URLSearchParams(location.search), had = (() => { try { return JSON.parse(root.frameElement.dataset.ask) || {}; } catch { return {}; } })(), begin = story.start || {}, ask = { start: inUrl.get('start') === '1' || had.start === true, close: inUrl.get('close') === '1' || had.close === true, voice: inUrl.get('voice') !== '0' && had.voice !== false && begin.talk !== false, sound: inUrl.get('sound') !== '0' && had.sound !== false && begin.loud !== false }; function tell(storybook, more) { if (root.parent !== root) root.parent.postMessage({ storybook, ...more }, '*'); }
  const cover = $('button', 'cover'); cover.type = 'button'; cover.append($('b', '', story.title), $('span', '', story.sub || ''), $('em', '', story.open || 'Tap to open')); document.body.append(stage, bar, cover);
  // Several people have read this one: choose who tells it.
  const cast = $('div', 'cast'); if (Teller.takes.length > 1) { cover.classList.add('many'); cast.setAttribute('role', 'group'); cast.setAttribute('aria-label', 'Choose a voice'); Teller.takes.forEach((k, i) => { const b = $('button', '', k.name); b.type = 'button'; b.setAttribute('aria-pressed', i === 0); b.onclick = () => { Teller.pick = i; [...cast.children].forEach((c, j) => c.setAttribute('aria-pressed', i === j)); }; cast.append(b); }); document.body.append(cast); }

  function shut() { Teller.quiet(); if (story.music) story.music.stop(); page = -1; t = 0; over = false; paused = false; document.body.classList.remove('on'); cover.hidden = false; words(); if (root.parent !== root) root.parent.postMessage('storybook-close', '*'); tell('close'); }
  function hold(v) { paused = v; bPause.set(v ? 'play' : 'pause', v ? 'Carry on' : 'Pause'); if (story.music) story.music.hold(v); Teller.hold(v); }
  function words() { say.textContent = ''; if (page < 0) return; const p = story.pages[page]; text.classList.toggle('none', !p.words); say.classList.toggle('long', (p.words || '').length > 125); cv.setAttribute('aria-label', p.seen || p.words || story.title);
    say.dataset.who = p.who || ''; (p.words || '').split(' ').forEach((w, i) => { const s = $('span', '', w + ' '); s.style.animationDelay = calm ? '0s' : (.25 + i * .07) + 's'; say.append(s); }); [...dots.children].forEach((d, i) => d.className = i < page ? 'done' : i === page ? 'here' : ''); fit(); }
  function go(i) { if (i < 0) return; Teller.quiet(); if (i >= N) { over = true; bPause.set('again', 'Read it again'); if (story.music && story.music.end) story.music.end(); tell('end'); if (ask.close) setTimeout(() => over && shut(), 1600); return; }
    const first = page < 0 || over; over = false; if (paused || first) hold(false); prev = first ? -1 : page; if (!first) { buf.width = cv.width; buf.height = cv.height; buf.getContext('2d').drawImage(cv, 0, 0); } page = i; t = 0; bVoice.hidden = !Teller.tale; words(); if (story.music) { if (first) story.music.start(); story.music.page(i, secs(story.pages[i])); } if (first) { Teller.wake(); if (story.music && !loud) story.music.mute(true); } }
  // Reading time: long enough for a slow reader, never shorter than the picture needs.
  // With somebody telling it, the page waits for the voice instead.
  const secs = p => { const i = story.pages.indexOf(p); return Math.max(p.secs || 0, Teller.has(i) ? Teller.need(i) : (p.words || '').split(/\s+/).length / 2.3 + 2.4); };
  // Before the page has its shape the picture is only a sliver, and nothing can be drawn on that.
  let room = false;
  function fit() { const r = pic.getBoundingClientRect(); room = r.width >= 120 && r.height >= 120; const d = Math.min(devicePixelRatio || 1, 2) * fine, w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d)); const anew = cv.width !== w || cv.height !== h; if (anew) { cv.width = w; cv.height = h; document.dispatchEvent(new Event('repaint')); }
    // `under`: extra ground below a wide picture, for the words to lie on when the phone is sideways.
    const U = story.under && w > h * 1.1 ? story.under : 0; scale = Math.min(w / SW, h / (SH + U)); view = { w: w / scale, h: h / scale }; view.x = (SW - view.w) / 2; view.y = (SH + U - view.h) / 2; if (anew) try { frame(); } catch { /* the next frame tries again */ } }
  function paint(p, time) { g.save(); g.setTransform(scale, 0, 0, scale, -view.x * scale, -view.y * scale); g.beginPath(); g.rect(view.x, view.y, view.w, view.h); g.clip(); p.draw(g, view, calm ? (p.still ?? secs(p) * .7) : time, { calm, scale }); g.restore(); }
  function frame() { if (!room) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; if (page < 0) { paint({ draw: story.cover, still: 2 }, t); return; }
    const p = story.pages[page], k = prev < 0 ? 1 : clamp(t / TURN); if (k >= 1) { prev = -1; paint(p, t); return; }
    // While a page turns, the old one is a still copy, so only one picture is ever being drawn.
    const old = () => g.drawImage(buf, view.x, view.y, view.w, view.h);
    if (story.turn && !calm) { g.save(); g.setTransform(scale, 0, 0, scale, -view.x * scale, -view.y * scale); story.turn(g, view, ease(k), old, () => p.draw(g, view, t, { calm, scale }), page > prev ? 1 : -1); g.restore(); } else { paint(p, t); g.save(); g.setTransform(scale, 0, 0, scale, -view.x * scale, -view.y * scale); g.globalAlpha = 1 - ease(k); old(); g.restore(); } }
  // A slow phone gets a slightly softer picture instead of a jerky one, twice at most.
  let slow = 0, count = 0;
  const pace = ms => { if (ms > 250 || page < 0) return; slow += ms; if (++count < 45) return; if (slow / count > 25 && fine > .6) { fine *= .78; if (prev < 0) fit(); } slow = count = 0; };
  function tick(now) { requestAnimationFrame(tick); pace(now - last); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!frozen && !document.hidden) { if (!paused) t += dt; frame(); if (page >= 0 && !over && !paused) { Teller.keep(page, t); const s = secs(story.pages[page]); dots.children[page].style.setProperty('--k', clamp(t / s)); if (t >= s && !Teller.busy) go(page + 1); } } }
  cover.onclick = () => { cover.hidden = true; document.body.classList.add('on'); go(0); };
  stage.onclick = e => { if (page < 0) return; if (over) return shut(); e.clientX < innerWidth * .28 ? go(Math.max(0, page - 1)) : go(page + 1); };
  addEventListener('keydown', e => { if (page < 0) return void (e.key === 'Escape' && shut()); if (e.key === 'ArrowRight') go(page + 1); else if (e.key === 'ArrowLeft') go(Math.max(0, page - 1)); else if (e.key === 'Escape') shut(); else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); hold(!paused); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && page >= 0 && !over) hold(true); });
  new ResizeObserver(fit).observe(pic); fit(); requestAnimationFrame(tick);
  if (!ask.voice) bVoice.onclick({ stopPropagation() {} }); if (!ask.sound) bSound.onclick({ stopPropagation() {} });
  // Opened from a tap in the game: begin at once, but only where the phone lets sound start. Otherwise the cover stays, and its tap does it.
  if (ask.start) { const began = () => page < 0 && !cover.hidden && cover.click(), from = performance.now(); let c; try { c = new AudioContext(); c.resume().catch(() => {}); } catch { }
    const look = () => { if (page >= 0) return c && c.close(); if (document.hidden) return document.addEventListener('visibilitychange', look, { once: true }); const w = performance.now() - from; if (c && c.state === 'running' && (Teller.tale || w > 4000)) { c.close(); began(); } else if (w < 4500) setTimeout(look, 60); else if (c) c.close(); }; if (!loud) began(); else look(); }
  tell('ready');
  // For pictures and tests: hold one page at one moment. show(-1, 2) is the cover.
  root.Reader = { show(i, at) { frozen = true; cover.hidden = i >= 0; document.body.classList.toggle('on', i >= 0); page = i; prev = -1; words(); fit(); t = at; if (i >= 0) document.body.classList.add('held'); frame(); }, go, get page() { return page; }, get t() { return t; }, get over() { return over; }, secs: () => story.pages.map(secs), story };
}
root.Book = Book; Book.ease = (t, from, len) => ease(clamp((t - from) / len)); Book.clamp = clamp;
})(globalThis);
