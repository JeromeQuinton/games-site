// Where the admirers stand in the Crew room: two shelves of presents and, while somebody is here, a strip of floor in front of them.
// Fans.room(K) gives { show, frame }. K: { $, el, keep, wake, tap, save, calm, inView }. Everything still is painted once, one piece a frame, and nothing is drawn while it is scrolled away.
((root) => {
  const D = root.Deco, { part, stroke: L, grad, gold, glow, grain, fan, oval } = D, F = root.Fans, INK = '#1c1019', ROWS = [61, 123], ACROSS = 5, WALL = 133, FEET = 260, TALL = 270, LONG = 0.95;
  const cell = i => [200 + (i % ACROSS - (ACROSS - 1) / 2) * 75, ROWS[Math.floor(i / ACROSS)]], stands = n => n > 1 ? [92, 280] : [168], GIVE = 72;

  function back(g, tall) { // the wall, the shelves and, if anybody is here, the floor
    g.fillStyle = grad(g, 0, 0, 0, tall, '#14474c', '#0c2d36'); g.fillRect(0, 0, 400, tall);
    if (tall > WALL) {
      for (let y = 0; y < 3; y++) for (let x = -1; x < 12; x++) fan(g, x * 38 + y % 2 * 19, 158 + y * 28, 14, '#c8964a2c', 1, 5); g.fillStyle = grad(g, 0, 196, 0, 226, '#6b3a22', '#3f1f14'); g.fillRect(0, 196, 400, 30); for (let x = 4; x < 400; x += 44) { g.strokeStyle = '#2a120c'; g.lineWidth = 1.6; g.strokeRect(x + 3, 202, 34, 18); g.strokeStyle = '#a8693c'; g.lineWidth = 0.8; g.strokeRect(x + 4.6, 203.6, 34, 18); } g.fillStyle = gold(g, 0, 193, 400, 198); g.fillRect(0, 193, 400, 4);
      for (let i = 0; i < 5; i++) { g.fillStyle = ['#7a4a2c', '#8a5534', '#6f4227'][i % 3]; g.fillRect(0, 226 + i * 10, 400, 10); g.fillStyle = '#3f2214'; g.fillRect(0, 226 + i * 10, 400, 1.2); for (let k = 0; k < 4; k++) g.fillRect(i * 71 % 110 + k * 110, 226 + i * 10, 1.2, 10); }
      g.save(); g.translate(200, 252); g.scale(1, 0.115); for (const [r, c] of [[176, INK], [173, '#d9a856'], [166, '#8d1c33'], [140, '#d9a856'], [136, '#134650']]) oval(g, 0, 0, r, r, c); g.restore();
    }
    part(g, `M6 4 H394 V${WALL - 1} H6Z`, grad(g, 6, 0, 394, 0, '#5b2d1c', '#7a4228', '#5b2d1c'), [], 2.4, INK); g.fillStyle = grad(g, 0, 9, 0, WALL - 6, '#0c2029', '#123640'); g.fillRect(12, 9.6, 376, WALL - 16); g.strokeStyle = '#d9a856'; g.lineWidth = 1.5; g.strokeRect(12, 9.6, 376, WALL - 16);
    for (const y of ROWS) { glow(g, 200, y - 24, 190, '255,200,120', 0.2); g.fillStyle = grad(g, 0, y, 0, y + 6, '#c98a4a', '#6b3a22'); g.fillRect(12, y, 376, 5.6); g.fillStyle = '#0006'; g.fillRect(12, y + 5.6, 376, 2.2); g.fillStyle = '#ffe0a0'; g.fillRect(12, y, 376, 1); }
    if (tall > WALL) { glow(g, 180, 214, 170, '255,190,100', 0.26); } grain(g, 0, 0, 400, tall, 0.7);
  }
  const star = (g, x, y, r) => { g.fillStyle = '#fffdf0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? r * 0.2 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); };

  F.room = K => {
    const { $, el, save, calm } = K, box = $('fans'), low = s => s[0].toLowerCase() + s.slice(1), view = el('div', 'fview'), cv = el('canvas'), say = el('p'), count = el('b'), head = el('div', 'row'), bell = el('button'), face = el('canvas'), who = el('span');
    cv.setAttribute('aria-hidden', true); say.id = 'fanSay'; say.setAttribute('role', 'status'); head.append(el('h3', '', 'Admirers'), count); box.append(head, view, say); bell.id = 'fanBell'; bell.hidden = true; face.width = face.height = 108; face.setAttribute('aria-hidden', true); bell.append(face, who); $('room').after(bell);
    let base = null, todo = [], fly = null, dirty = false, drew = 0, tall = WALL, put = new Set(), rung = '';
    const st = () => save.fans, index = id => F.FANS.findIndex(o => o.id === id), z = () => cv.width / 400;
    const tell = (name, text, more) => { say.replaceChildren(...(name ? [el('b', '', name)] : []), el('span', '', text), ...(more ? [el('small', '', more)] : [])); say.classList.toggle('said', !!name); };
    const hit = (x, y, w, h, label, go) => { const b = el('button'); b.setAttribute('aria-label', label); Object.assign(b.style, { left: x / 4 + '%', top: y / tall * 100 + '%', width: w / 4 + '%', height: h / tall * 100 + '%' }); b.addEventListener('click', go); return b; };
    const layer = (kind, id, x, y, k, dark) => { const g = base.getContext('2d'); g.setTransform(z() * k, 0, 0, z() * k, x * z(), y * z()); F.art.put(g, kind, id, z() * k, dark); };
    const onShelf = id => { const [x, y] = cell(index(id)); layer('gift', id, x, y + 0.6, 1.04); put.add(id); dirty = true; };
    const present = id => { const o = F.byId(id), [x, y] = cell(index(id)), b = hit(x - 37.5, y - 57, 75, 62, `${o.gift}, a present from ${o.name}`, () => { K.wake(); K.tap(); tell(o.gift, F.why(st().got[id]), `From ${o.name}. ${o.note}`); }); b.dataset.gift = id; return b; };
    const ring = () => { const list = st().in.filter(e => !e.met), o = list[0] && F.byId(list[0].id); bell.hidden = !o; if (!o) return; who.replaceChildren(el('b', '', list.length > 1 ? 'Two visitors' : o.name), el('small', '', list.length > 1 ? 'to see you ↓' : `${o.id === 'twins' ? 'are' : 'is'} here to see you ↓`)); };
    // Tapped: they say their line, and the present goes up on the shelf.
    function greet(e) {
      const o = F.byId(e.id), first = F.meet(st(), e.id), n = st().in.indexOf(e); K.keep(); K.wake(); K.tap(); tell(o.name, F.told(st(), e), e.gave ? `For you: ${low(o.gift)}. It’s on your shelf now.` : ''); ring(); if (!first) return;
      const at = [...view.querySelectorAll('[data-gift]')].find(b => index(b.dataset.gift) > index(e.id)); view.insertBefore(present(e.id), at || view.querySelector('[data-fan]')); tally();
      if (calm.matches || !base || todo.length) { if (base && !todo.length) onShelf(e.id); else if (base) todo.push(() => onShelf(e.id)); } else fly = { id: e.id, x: stands(st().in.length)[n] + GIVE, t: 0 };
    }
    const tally = () => { const k = F.shelf(st()).length; count.textContent = `${k} of ${F.FANS.length} presents`; };
    function show() {
      const s = st(), here = s.in; if (s.fresh) { s.fresh = false; K.keep(); } fly = null; box.hidden = !F.known(s); ring(); if (box.hidden) return;
      // While somebody is here they stand near the top. The shelf on its own waits further down, so choosing a thief stays where it was.
      if (here.length) $('chat').after(box); else $('stylesTitle').before(box);
      tall = here.length ? TALL : WALL; base = null; put = new Set(); tally(); cv.style.aspectRatio = `400/${tall}`;
      view.replaceChildren(cv, ...F.shelf(s).map(present), ...here.map((e, i) => { const o = F.byId(e.id), b = hit(stands(here.length)[i] - 58, WALL, 116, TALL - WALL, `${o.name}, ${o.look}`, () => greet(e)); b.dataset.fan = e.id; return b; }));
      const list = here.map(e => F.byId(e.id).name).sort((a, b) => b.includes(' and ') - a.includes(' and ')), names = list.length > 1 ? list[0].replace(' and ', ', ') + ' and ' + list[1] : list[0], wait = here.filter(e => !e.met); tell('', !here.length ? 'Tap a present to see who gave it, and why.' : wait.length ? `${names} came to see you. Tap to say hello.` : `${names} ${here.length > 1 || here[0].id === 'twins' ? 'are' : 'is'} still here, being no trouble.`);
    }
    // Painting starts once the cabinet above has had its first frames.
    function prepare() {
      const s = st(), w = Math.round(Math.min(1200, cv.clientWidth * Math.min(3, devicePixelRatio || 1))), h = Math.round(w * tall / 400); if (!w) return false; cv.width = w; cv.height = h; const sheet = document.createElement('canvas'); sheet.width = w; sheet.height = h; base = sheet;
      const got = F.shelf(s); todo = [() => { const g = base.getContext('2d'); g.setTransform(w / 400, 0, 0, w / 400, 0, 0); back(g, tall); }, ...F.FANS.map(o => () => got.includes(o.id) ? onShelf(o.id) : (([x, y]) => layer('gift', o.id, x, y + 0.6, 1.04, true))(cell(index(o.id)))), ...s.in.flatMap(e => [() => warm('who', e.id), ...(st().got[e.id] ? [] : [() => warm('gift', e.id)])])]; return true;
    }
    const spare = document.createElement('canvas'), warm = (kind, id) => { spare.width = spare.height = 1; F.art.put(spare.getContext('2d'), kind, id, z() * (kind === 'gift' ? 1.04 : 1)); }; let late = 0;
    function frame(now, dt) {
      if (!bell.hidden && K.inView(bell)) { const id = (st().in.find(e => !e.met) || {}).id; if (id && rung !== id && (late += dt) > 0.25) { rung = id; const g = face.getContext('2d'), P = { purl: [0, -84, 1.9], twins: [-2, -66, 1.45], gerald: [2, -80, 2.1], nibs: [-3, -91, 2], mittens: [0, -70, 1.7], smirke: [0, -90, 1.35], frankie: [0, -58, 2], colin: [0, -84, 1.8], joan: [-6, -76, 1.8], shammy: [-7, -76, 2.1] }[id]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 108, 108); g.setTransform(P[2], 0, 0, P[2], 54 - P[0] * P[2], 56 - P[1] * P[2]); F.art.WHO[id](g); } }
      if (box.hidden || !K.inView(cv)) return; if (!base) { if ((late += dt) < 0.3 || !prepare()) return; } if (todo.length) { todo.shift()(); dirty = true; }
      const s = st(), still = calm.matches; if (fly) fly.t += dt; if (!dirty && !fly && (still || !s.in.length || now - drew < 0.032)) return; dirty = false; drew = now;
      const g = cv.getContext('2d'), k = z(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(k, 0, 0, k, 0, 0);
      s.in.forEach((e, i) => {
        if (!F.art.has('who', e.id, k)) return; const x = stands(s.in.length)[i], b = still ? 0 : Math.sin(now * 2.1 + i * 1.9), hop = still || e.met ? 0 : Math.max(0, Math.sin(now * 3.4 + i * 2)) ** 3 * 3; g.save(); g.translate(x, FEET); g.globalAlpha = 0.45; oval(g, 0, -1, 40, 5, '#0a0408'); g.globalAlpha = 1; g.translate(0, -hop); g.transform(1 - b * 0.008, 0, b * 0.012, 1 + b * 0.012, 0, 0); F.art.put(g, 'who', e.id, k); g.restore();
        if (!e.met && !s.got[e.id] && F.art.has('gift', e.id, k * 1.04)) { g.save(); g.translate(x + GIVE, FEET + 3); g.globalAlpha = 0.45; oval(g, 0, -1, 24, 4, '#0a0408'); g.globalAlpha = 1; g.scale(1.04, 1.04); F.art.put(g, 'gift', e.id, k * 1.04); g.restore(); }
      });
      if (fly) { const u = Math.min(1, fly.t / LONG), q = u * u * (3 - 2 * u), [x1, y1] = cell(index(fly.id)), x = fly.x + (x1 - fly.x) * q, y = FEET + 3 + (y1 - FEET - 3) * q - Math.sin(u * Math.PI) * 26; g.save(); g.translate(x, y); g.rotate(Math.sin(u * Math.PI * 2) * 0.16); g.scale(1.04, 1.04); F.art.put(g, 'gift', fly.id, k * 1.04); g.restore(); if (u >= 1) { if (!put.has(fly.id)) onShelf(fly.id); const v = (fly.t - LONG) / 0.5; if (v < 1) for (const [a, b] of [[-26, -38], [27, -30], [-20, -8], [24, -50]]) star(g, x1 + a, y1 + b, 6 * Math.sin(v * Math.PI)); else { fly = null; dirty = true; } } }
    }
    bell.addEventListener('click', () => { K.wake(); K.tap(); const b = view.querySelector(`[data-fan="${st().in.find(e => !e.met).id}"]`); b.focus({ preventScroll: true }); $('hideout').scrollTop += box.getBoundingClientRect().top - $('rooms').getBoundingClientRect().bottom - 8; });
    addEventListener('resize', () => { base = null; });
    return { show: () => { late = 0; rung = ''; show(); }, frame };
  };
})(globalThis);
