// The front page: the logo rides in and settles at the top, then its track carries on down past every game.
(() => {
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], main = $('main'), top = $('#top'), box = $('#ride'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const get = (store, k) => { try { return window[store].getItem(k); } catch { return null; } }, put = (store, k, v) => { try { window[store].setItem(k, v); } catch { } };

  // Which steps to show for keeping a game on the home screen
  const ua = navigator.userAgent; if (/Android/.test(ua)) root.classList.add('on-android'); else if (/iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)) root.classList.add('on-iphone');
  // Saves are only looked at here, never written.
  const saves = () => $$('[data-save]').forEach(a => { a.querySelector('.go').textContent = get('localStorage', a.dataset.save) ? 'Carry on' : 'Play'; }); saves();
  // Someone who has just watched the logo here doesn't sit through it again in the game: the game's own splash treats this as already seen in this visit.
  $$('[data-game]').forEach(a => a.addEventListener('click', () => { if (get('sessionStorage', 'k82-seen-home')) put('sessionStorage', 'k82-seen-' + a.dataset.game, '1'); }));

  // The logo
  const K = window.K82Ride, ride = K?.ideas.ride, again = $('#again'), LAND = 7.35, SETTLE = .85; let art = null, canvas = null, W = 0, H = 0, busy = false, late = 0, sharp = 1;
  const size = () => { const w = box.clientWidth, h = box.clientHeight, k = Math.min(devicePixelRatio || 1, 2, 1700 / Math.max(w, h, 1)) * sharp; W = Math.round(w * k); H = Math.round(h * k); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } };
  const lose = () => { root.classList.remove('drawn'); canvas?.remove(); canvas = art = null; again.hidden = true; }; // the plain picture of the logo takes over
  const draw = t => { size(); art.draw(Math.min(t, ride.dur), W, H); };
  const ready = () => { if (art) return true; try { canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); canvas.addEventListener('webglcontextlost', () => { if (!busy) lose(); }); box.prepend(canvas); size(); art = ride.make(canvas); draw(ride.rest); root.classList.add('drawn'); return true; } catch (e) { console.warn('K82 logo', e); lose(); return false; } };
  const still = () => { if (!busy && art) try { sharp = 1; draw(ride.dur); } catch { lose(); } };
  const play = (from, ac) => {
    if (busy || !ready()) { root.classList.remove('intro', 'landing'); return; }
    busy = true; window.K82Begun = true; scrollTo(0, 0); root.style.setProperty('--now', '100%'); root.classList.add('intro'); root.classList.remove('landing');
    let begun = 0, last = 0, settle = 0, t = from, bus = null, raf = 0;
    const end = () => {
      if (!busy) return; busy = false; cancelAnimationFrame(raf); clearTimeout(guard); root.classList.remove('intro', 'landing'); root.style.removeProperty('--now'); removeEventListener('keydown', key, true); box.removeEventListener('pointerup', skip); document.removeEventListener('visibilitychange', away);
      put('sessionStorage', 'k82-seen-home', '1'); put('localStorage', 'k82-seen-home', '1'); if (ac) setTimeout(() => ac.close().catch(() => { }), 1500); still(); lay();
    };
    const land = now => { if (!settle) { settle = now; root.classList.add('landing'); lay(); } };
    const skip = () => { const now = performance.now(); if (!begun || now - begun < 350 || settle) return; begun = now - (ride.rest - from) * 1000; if (bus) { bus.gain.setTargetAtTime(0, ac.currentTime, .06); bus = null; } land(now); };
    const key = e => { if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; e.preventDefault(); skip(); }, away = () => { if (document.hidden) end(); };
    const frame = now => {
      if (!busy) return; if (last && now - last > 26) { if (++late > 9 && sharp > .45) { sharp *= .72; late = 0; } } else late = Math.max(0, late - .5); last = now; // a slow phone gets a softer picture, not a slower one
      if (!begun) { begun = now; if (ac) try { bus = ac.createGain(); bus.connect(ac.destination); ride.sound(K.synth(ac, bus), ac.currentTime + .06 - from, from); } catch { } }
      t = from + (now - begun) / 1000; if (t >= LAND) land(now);
      if (settle) { const k = Math.min(1, (now - settle) / 1000 / SETTLE), e = 1 - (1 - k) ** 3, full = innerHeight, to = top.offsetHeight; root.style.setProperty('--now', full + (to - full) * e + 'px'); if (k === 1 && t >= ride.dur) return end(); }
      try { draw(t); } catch (e) { console.warn('K82 logo', e); lose(); return end(); }
      if (settle && t < ride.dur && now - settle > SETTLE * 1000 && root.classList.contains('intro')) root.classList.remove('intro'); // the page is free to use while the last of the logo settles
      raf = requestAnimationFrame(frame);
    };
    const guard = setTimeout(end, 13000); addEventListener('keydown', key, true); box.addEventListener('pointerup', skip); document.addEventListener('visibilitychange', away); raf = requestAnimationFrame(frame);
  };
  const how = window.K82Intro; if (!ride) root.classList.remove('intro');
  else if (how === 'full' || how === 'short') play(how === 'full' ? .15 : ride.short); else if (ready()) still();
  again.hidden = !art; again.addEventListener('click', () => { let ac = null; try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { } play(.15, ac); });

  // The track: from under the logo, behind each game, to the foot of the page
  const NS = 'http://www.w3.org/2000/svg', svg = $('#track'), el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
  const road = el('g', { fill: 'none', 'stroke-linejoin': 'round' }, svg), lines = [['#0c1036', 1, 7], ['#fff7e6', 1, 0], ['#0db3ad', .76, 0], ['#ffc71f', .5, 0], ['#fff7e6', .18, 0]].map(([stroke, k, drop]) => ({ p: el('path', { stroke, transform: `translate(${drop} ${drop})` }, road), k }));
  const ball = el('g', {}, svg); el('circle', { r: 1.1, fill: '#0c1036' }, ball); const spin = el('g', {}, ball); el('circle', { r: 1, fill: '#fff7e6' }, spin); el('path', { d: 'M-.89 -.45L.89 -.45A1 1 0 0 1 .89 .45L-.89 .45A1 1 0 0 1 -.89 -.45Z', fill: '#0c1036' }, spin); el('path', { d: 'M-.954 -.3L.954 -.3A1 1 0 0 1 .954 .3L-.954 .3A1 1 0 0 1 -.954 -.3Z', fill: '#ffc71f' }, spin); el('ellipse', { cx: -.36, cy: -.5, rx: .2, ry: .12, fill: '#fff', transform: 'rotate(-35 -.36 -.5)' }, ball);
  let steps = [], R = 20, at = -1, going = 0, stops = [];
  const place = y => { let a = 0, b = steps.length - 1; if (y <= steps[0].y) return steps[0]; if (y >= steps[b].y) return steps[b]; while (b - a > 1) { const m = a + b >> 1; steps[m].y <= y ? a = m : b = m; } const p = steps[a], q = steps[b], k = (y - p.y) / (q.y - p.y || 1); return { x: p.x + (q.x - p.x) * k, y, s: p.s + (q.s - p.s) * k }; };
  const show = () => { if (!steps.length) return; const p = place(at); ball.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${R})`); spin.setAttribute('transform', `rotate(${p.s / R * 57.3})`); for (const s of stops) { const on = at > s.y; if (on && s.on === false && !calm.matches) { s.el.classList.remove('bump'); void s.el.offsetWidth; s.el.classList.add('bump'); } s.on = on; } };
  const want = () => { const m = main.getBoundingClientRect(), left = document.scrollingElement.scrollHeight - innerHeight - scrollY; return innerHeight * (.5 + .4 * Math.max(0, 1 - left / 400)) - m.top; };
  const roll = () => { going = 0; const w = want(), d = w - at; if (Math.abs(d) < .5) { at = w; return show(); } at += d * .16; show(); going = requestAnimationFrame(roll); };
  const wake = () => { if (!steps.length) return; if (calm.matches) { at = want(); show(); } else if (!going) going = requestAnimationFrame(roll); };
  function lay() {
    const w = main.clientWidth, h = main.clientHeight; if (!w || !h) return; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const desk = w >= 860, T = desk ? 66 : w >= 600 ? 52 : 40; R = T * .43; const spot = e => { let y = 0, x = 0, n = e; while (n && n !== main) { y += n.offsetTop; x += n.offsetLeft; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
    const list = $$('.stop'), pts = [], head = spot($('.quick'));
    // Starts beside the opening words on a wide screen; on a phone it sweeps in from the right, under the icons
    if (desk) pts.push([w * .68, -90], [w * .68, head.y - 40]); else pts.push([w + T, head.y + head.h + T * .5 + 10]);
    stops = list.map((e, i) => { const b = spot(e), leftSide = i % 2 === 0; // on a wide screen the track swings out through the empty side
      if (desk) { const x = leftSide ? (b.x + b.w + w) / 2 + 10 : b.x / 2 - 10; pts.push([x, b.y + b.h * .5 - 30], [x, b.y + b.h * .5 + 30]); }
      else { const x = leftSide ? w * .2 : w * .8; pts.push([x, b.y + 26], [x, b.y + b.h - 26]); }
      return { el: e, y: b.y + (desk ? b.h * .5 : -R), on: undefined }; });
    const t = spot($('.tips')); pts.push([list.length % 2 ? w * .75 : w * .25, t.y + 40]);
    let d = `M${pts[0]}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = (y1 - y0) * .5; d += i === 1 && !desk ? `C${w * .5} ${y0} ${x1} ${y0 + 6} ${x1} ${y1}` : x0 === x1 ? `L${x1} ${y1}` : `C${x0} ${y0 + m} ${x1} ${y1 - m} ${x1} ${y1}`; }
    for (const { p, k } of lines) { p.setAttribute('d', d); p.setAttribute('stroke-width', T * k); }
    const p = lines[1].p, len = p.getTotalLength(), n = Math.ceil(len / 14); steps = []; for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(len * i / n); steps.push({ x: q.x, y: q.y, s: len * i / n }); }
    at = want(); show();
  }
  lay(); addEventListener('scroll', wake, { passive: true }); new ResizeObserver(() => { if (!busy) lay(); }).observe(main); document.fonts?.ready.then(lay);
  addEventListener('resize', () => { if (!busy) still(); });
  addEventListener('pageshow', () => { saves(); still(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) still(); });

  // Pictures come last: they are the heaviest part of the page.
  const hang = () => { if (window.K82Art) $$('[data-art]').forEach(i => { const a = window.K82Art[i.dataset.art]; if (a) i.src = a; }); }; document.addEventListener('DOMContentLoaded', hang);
})();
