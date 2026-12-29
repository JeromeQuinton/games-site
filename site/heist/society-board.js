// The two things at the top of the journal: Inspector Barnaby's evidence board, and the strange post. Each opens where it stands.
((root) => {
  const S = root.Society, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const picture = (w, h, cx, cy, k, draw) => { const c = el('canvas'); c.width = w; c.height = h; c.setAttribute('aria-hidden', true); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, cx, cy); draw(g); return c; };
  const icon = art => picture(174, 174, 87, 87, 3, g => root.SocietyArt && root.SocietyArt.icon(g, art));
  // Its sounds, if the sound file is there.
  const ring = (name, o) => { if (root.Effects && root.Effects.FX[name]) root.Music.play(name, o); };
  // One piece of the story, at the end of a run or among the post.
  function card(p, where, seen) { const d = el('div', 'card odd club'); d.append(icon(p.art), el('em', '', p.by), el('strong', '', p.title), el('small', '', p.text)); if (where) { d.append(el('small', 'where', `${where}.`)); ring(p.art === 'finale' ? 'society-end' : 'society-piece', { art: p.art }); }
    if (root.Aloud) root.Aloud.card(d, p.k);
    // Counts as seen once it has really been on the screen.
    if (seen && root.IntersectionObserver) { const o = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { o.disconnect(); seen(); if (d.read) d.read(); } }, { threshold: 0.6 }); o.observe(d); }
    return d; }
  // A pinned note: his drawing, what happened, what he makes of it.
  // Two drawings a frame, so that a slow phone opens the board at once.
  let wait = []; const paint = () => { for (const f of wait.splice(0, 2)) f(); if (wait.length) requestAnimationFrame(paint); };
  function note(p, done) { const d = el('li', done ? 'done' : ''); d.append(picture(396, 258, 198, 129, 4, g => { if (root.SocietyArt && wait.push(() => root.SocietyArt.doodle(g, p.id)) === 1) requestAnimationFrame(paint); }), el('span', '', p.what), el('b', '', p.so)); return d; }
  const open = { board: false, post: false }; let drawn = [];
  // Red string from pin to pin, drawn once the notes have found their places. Along a row it hangs in front of the paper; from row to row it goes behind, so that it never crosses the words.
  function string(cork) {
    const list = [...cork.querySelectorAll('li')]; for (const old of cork.querySelectorAll('svg')) old.remove(); if (!list.length || !cork.offsetWidth) return;
    const NS = 'http://www.w3.org/2000/svg', at = list.map(l => [l.offsetLeft + l.offsetWidth / 2, l.offsetTop + 5]), sheet = cls => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cls); s.setAttribute('width', cork.clientWidth); s.setAttribute('height', cork.clientHeight); s.setAttribute('aria-hidden', true); cork.append(s); return s; }, back = sheet('back'), front = sheet('front');
    at.forEach(([x, y], i) => { if (!i) return; const [a, b] = at[i - 1], p = document.createElementNS(NS, 'path'), row = x > a; p.setAttribute('d', `M${a} ${b}Q${(a + x) / 2} ${(b + y) / 2 + (row ? 14 : 0)} ${x} ${y}`); (row ? front : back).append(p); });
    for (const [x, y] of at) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 5); front.append(c); }
  }
  function fold(id, title, line, fill, fresh) {
    const b = el('button', `card fold ${id}`), body = el('div', `${id}body`); b.append(icon(id === 'board' ? 'barnaby' : 'letter'), el('strong', '', title), el('small', '', line)); if (fresh) b.append(el('i', 'mark', 'New')); body.id = `${id}body`; b.setAttribute('aria-controls', body.id); let full = false;
    const set = on => { open[id] = on; b.setAttribute('aria-expanded', on); body.hidden = !on; if (on && !full) { full = true; fill(body); } if (on && id === 'board') requestAnimationFrame(() => string(body)); }; b.addEventListener('click', () => { set(!open[id]); if (open[id] && id === 'board') ring('society-board'); }); return [b, body, () => set(open[id])];
  }
  function show(host, save) {
    host.replaceChildren(); drawn = []; const pins = S.pins(save), read = save.club.read, done = read >= S.PIECES.length; if (!pins.length && !read) return;
    const parts = []; if (pins.length) parts.push(fold('board', 'Inspector Barnaby’s board', `‘${S.theory(save)}’`, d => { const ul = el('ul'); ul.append(...pins.map(p => note(p, done))); d.append(ul); drawn.push(d); }, save.club.fresh > 0));
    if (read) parts.push(fold('post', 'Strange post', `${read} of ${S.PIECES.length} read`, d => { for (let k = 0; k < read; k++) d.append(card(S.words(k, save))); const more = S.next(save); if (more) d.append(el('p', 'small', more)); }, save.club.mail > 0));
    for (const [b, body] of parts) host.append(b, body); for (const p of parts) p[2]();
  }
  // Said once, when the first pin goes up.
  function first(go) { const b = el('button', 'card odd club'); b.append(icon('barnaby'), el('strong', '', 'Inspector Barnaby has a board'), el('small', '', 'It’s about you. Somehow you’ve got a copy. It’s in your journal.')); b.addEventListener('click', go); return b; }
  root.addEventListener('resize', () => { for (const d of drawn) if (d.isConnected && !d.hidden) string(d); });
  root.SocietyBoard = { card, first, show };
})(globalThis);
