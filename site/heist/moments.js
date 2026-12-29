// The big moments of a regular player: a short picture over the whole page, two seconds at most, gone at a tap. Looks only: nothing here reads or changes the save or the run beyond what it is handed.
// A scene: Moments.add('name', { secs, draw(g, w, h, t, d, o), words: d => [big, small] }). w and h are in page pixels, t in seconds from 0 to secs, d is what game.js handed over, o = { still, spare, sheet(id, w, h, paint) }.
// still: reduced motion. draw is called once, with t = secs * 0.8, and that picture stands for 1.2 seconds. sheet: something painted once at the screen's own sharpness and kept until the moment is over.
((root) => {
  const all = {}, calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }, MOST = 2, IN = 0.12, OUT = 0.18;
  let box = null, cv = null, says = null, now = null, queue = [], raf = 0, guard = 0;
  const add = (name, scene) => { all[name] = scene; };
  function page() { box = document.createElement('div'); box.id = 'moment'; box.hidden = true; box.setAttribute('role', 'status'); cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); says = document.createElement('p'); says.append(document.createElement('strong'), document.createElement('span')); box.append(cv, says); (document.getElementById('sheet') ? document.getElementById('sheet').parentNode : document.body).append(box); box.addEventListener('click', skip); }
  function size() { const d = Math.min(root.Feel && root.Feel.spare === false ? 1.25 : 2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (now.w !== w || now.h !== h || now.d !== d) { now.w = w; now.h = h; now.d = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); now.kept.clear(); now.drawn = false; } }
  const sheet = (id, w, h, paint) => { let c = now.kept.get(id); if (!c) { c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * now.d)); c.height = Math.max(1, Math.ceil(h * now.d)); const k = c.getContext('2d'); k.scale(now.d, now.d); paint(k); now.kept.set(id, c); } return c; };
  function next(after) {
    cancelAnimationFrame(raf); clearTimeout(guard); const one = queue.shift(); if (!one) { now = null; if (box) { box.hidden = true; cv.width = cv.height = 1; } return; }
    const still = calm.matches, S = all[one.name], secs = Math.min(MOST, S.secs || 1.8); now = { ...one, S, after, secs, still, long: still ? 1.2 : secs, t0: 0, kept: new Map() }; const [big, small] = S.words ? S.words(one.d) : ['', '']; says.firstChild.textContent = big || ''; says.lastChild.textContent = small || ''; box.dataset.name = one.name; box.style.opacity = 1; box.hidden = false; guard = setTimeout(end, now.long * 1000 + 900); /* a page that has stopped drawing still moves on */ raf = requestAnimationFrame(frame);
  }
  function end() { if (!now) return; const f = now.done; now = null; try { if (f) f(); } finally { next(true); } }
  function skip() { if (now && now.t0 && performance.now() - now.t0 > 150) end(); }
  function stop() { const left = [now, ...queue].filter(Boolean); queue = []; now = null; next(); for (const m of left) if (m.done) m.done(); }
  function frame(t) {
    if (!now) return; const m = now; m.t0 = m.t0 || t; const u = (t - m.t0) / 1000; if (u >= m.long) return end(); size();
    if (!m.still || !m.drawn) { const g = cv.getContext('2d'); g.setTransform(m.d, 0, 0, m.d, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, m.w, m.h); g.save(); try { m.S.draw(g, m.w, m.h, m.still ? m.secs * 0.8 : u, m.data, { still: m.still, spare: !(root.Feel && root.Feel.spare === false), sheet }); } catch (e) { setTimeout(() => { throw e; }); return end(); } g.restore(); m.drawn = true; }
    box.style.opacity = Math.max(0, Math.min(1, m.after ? 1 : u / IN, queue.length ? 1 : (m.long - u) / OUT)); if (now === m) raf = requestAnimationFrame(frame);
  }
  // One after another, two at the most. done is always called once: at the end, at a tap, or at once when there is nothing to show.
  function play(name, data = {}, done) { if (!all[name] || typeof document === 'undefined' || document.hidden) { if (done) done(); return false; } if (!box) page(); if (queue.length + (now ? 1 : 0) >= 2) { if (done) done(); return false; } queue.push({ name, data, d: data, done }); if (!now) next(); return true; }
  if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }); addEventListener('keydown', e => { if (now && ['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); skip(); } }, true); }
  root.Moments = { add, play, stop, all, get on() { return now ? now.name : ''; } }; if (typeof module !== 'undefined') module.exports = root.Moments;
})(typeof window !== 'undefined' ? window : globalThis);
