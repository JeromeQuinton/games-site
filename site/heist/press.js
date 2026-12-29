// The front page of The Morning Swag as a picture to keep or send. Painted once when somebody opens it, in short steps, and nothing leaves the phone unless they press Send.
((root) => {
  const D = root.Deco, S = root.Sprites, C = root.Core, { part, stroke, grad, gold, glow, grain, fan, box, oval } = D, W = 1080, H = 1350, M = 44, IN = W - M * 2, INK = '#221a1f', RED = '#9c1f36', TAU = Math.PI * 2;
  const serif = (px, k = 900) => `${k} ${px}px Alegreya,Georgia,serif`, slant = (px, k = 700) => `italic ${k} ${px}px Alegreya,Georgia,serif`, show = px => `${px}px Limelight,Alegreya,Georgia,serif`;
  const n = v => Math.round(v).toLocaleString('en-GB'), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }, sheet = (w, h) => { const c = el('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  // ---- what a front page remembers. Every part may be missing: pages from before this only have words, a thief and a note.
  const CALLED = { hotel: 'Hotel', museum: 'Museum', factory: 'Factory', ship: 'Ship', theatre: 'Theatre', ...Object.fromEntries(Object.entries(root.Core.PLUG || {}).map(([id, p]) => [id, p.at])) }, LOST = /Caught Holding|’s Mine|Not Mine|Catches|until Police|Robs Me|Own Luggage|Final Hurdle/;
  function facts(run, how, sum) { const best = run.load.filter(i => C.THING[i.kind]).sort((a, b) => b.v - a.v)[0]; return { loc: run.loc, f: run.f, sum: Math.round(sum), how: how === 'banked' ? 'out' : 'caught', ...(how !== 'banked' && run.how ? { why: run.how } : {}), ...(best ? { got: best.kind } : {}) }; }
  function load(p) {
    const o = {}, has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k); if (has(C.LOCATIONS, p.loc)) o.loc = p.loc; if (Number.isInteger(p.f) && p.f > 0 && p.f <= C.T.top) o.f = p.f; if (Number.isFinite(p.sum) && p.sum >= 0) o.sum = Math.round(p.sum); if (p.how === 'out' || p.how === 'caught') o.how = p.how;
    if (typeof p.why === 'string' && p.why) o.why = p.why.slice(0, 40); if (has(C.THING, p.got)) o.got = p.got; if (typeof p.wear === 'string' && (!root.Outfits || (root.Outfits.byId(p.wear) || {}).who === p.who)) o.wear = p.wear.slice(0, 20); return o;
  }
  // An older page is read for clues, so its picture still matches its headline.
  function read(p) { const e = { ...p }; e.known = !!(p.loc && p.f && p.how && p.sum !== undefined); e.loc = p.loc || Object.keys(CALLED).find(k => p.text.includes(CALLED[k])); e.how = p.how || (LOST.test(p.text) ? 'caught' : 'out'); e.got = p.got || (p.sum === undefined ? Object.keys(C.THING).find(k => p.text.includes(C.THING[k])) : undefined); e.empty = p.sum === 0 || /Takes Nothing|Empty-Handed/.test(p.text); let h = 7; for (const c of p.text + (p.note || '') + p.who + (p.f || '')) h = (h * 31 + c.codePointAt(0)) % 99991; e.seed = h; return e; }

  // ---- words
  const wrap = (g, text, w) => { const out = []; let line = ''; for (const s of text.split(/\s+/).filter(Boolean)) { const t = line ? line + ' ' + s : s; if (line && g.measureText(t).width > w) { out.push(line); line = s; } else line = t; } if (line) out.push(line); return out; };
  // The biggest size that fits, then the narrowest measure with the same number of lines, so no word is left on its own.
  function fit(g, text, w, h, font, from, to, lead, most = 9) {
    for (let px = from; ; px -= 2) { g.font = font(px); let l = wrap(g, text, w); if (px <= to || (l.length <= most && l.length * px * lead <= h && l.every(s => g.measureText(s).width <= w))) { for (let m = w * 0.96; m > w * 0.4; m -= w * 0.04) { const t = wrap(g, text, m); if (t.length > l.length || t.some(s => g.measureText(s).width > m)) break; l = t; } return { px, l, h: l.length * px * lead }; } }
  }
  const lines = (g, f, x, y, w, lead) => f.l.forEach((s, i) => g.fillText(s, x, y + (i + 0.5) * f.px * lead, w));
  const rule = (g, y, h, x = M, w = IN) => { g.fillStyle = INK; g.fillRect(x, y, w, h); };
  const spaced = (g, t, x, y, gap) => { if ('letterSpacing' in g) g.letterSpacing = gap + 'px'; g.fillText(t, x + (g.textAlign === 'center' ? gap / 2 : g.textAlign === 'right' ? gap : 0), y); if ('letterSpacing' in g) g.letterSpacing = '0px'; };

  // ---- the picture
  const SKY = { hotel: ['#0a1f33', '#1c4a5c', '#7c4a4c', '#e0935a'], museum: ['#0a1a30', '#1d4a66', '#4f8a94', '#c9d9b0'], factory: ['#151b44', '#45306e', '#a14f6e', '#f09a5a'], ship: ['#06182c', '#0f4058', '#2f7f88', '#f0b98a'], theatre: ['#160c30', '#44205a', '#94405e', '#f0905c'] }, FAR = { hotel: ['#17404f', '#0e2737'], museum: ['#1f5068', '#102c40'], factory: ['#3b2c68', '#221c44'], ship: ['#155468', '#0a3346'], theatre: ['#3f1e58', '#231036'] };
  // Drawn large and inked as one, with a pale rim for the thief alone.
  function ring(from, r, c) { const o = sheet(from.width, from.height), k = o.getContext('2d'); for (let i = 0; i < 10; i++) k.drawImage(from, Math.cos(i / 10 * TAU) * r, Math.sin(i / 10 * TAU) * r); k.drawImage(from, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = c; k.fillRect(0, 0, o.width, o.height); return o; }
  function* inked(g, x, y, z, rim, w, u, d, draw, turn = 0) {
    const raw = sheet(w * z, (u + d) * z), k = raw.getContext('2d'), all = [raw], a = raw.width, b = raw.height; k.setTransform(z, 0, 0, z, w / 2 * z, u * z); draw(k); yield; k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; const q = k.createLinearGradient(a * 0.25, b * 0.2, a * 0.7, b * 0.95); q.addColorStop(0, '#ffe9b830'); q.addColorStop(0.45, '#ffe9b800'); q.addColorStop(0.6, '#1a0a2000'); q.addColorStop(1, '#1a0a2058'); k.fillStyle = q; k.fillRect(0, 0, a, b);
    all.unshift(ring(raw, 0.95 * z, INK)); yield; if (rim) { all.unshift(ring(all[0], 1.15 * z, rim)); yield; } g.save(); g.translate(x, y); g.rotate(turn); for (const c of all) { g.drawImage(c, -w / 2 * z, -u * z); c.width = 0; } g.restore(); yield;
  }
  function sky(g, w, h, e, G) {
    const loc = e.loc || 'hotel', own = root.Scenery.skies[loc], far = FAR[loc] || own.far; g.fillStyle = grad(g, 0, 0, 0, G, ...(SKY[loc] || own.sky)); g.fillRect(0, 0, w, h); let s = 17 + e.seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const y = r() * 260; g.globalAlpha = 1 - y / 300; oval(g, r() * w, y, i % 6 ? 1.4 : 2.8, i % 6 ? 1.4 : 2.8, '#fff8e0'); } g.globalAlpha = 1;
    const X = w * 0.88, Y = h * 0.25, R = 74; glow(g, X, Y, 290, '255,226,160', 0.6); oval(g, X, Y, R + 3, R + 3, '#e8c98a'); oval(g, X, Y, R, R, '#fff3cf'); for (const [x, y, r] of [[-24, -18, 15], [20, 24, 12], [18, -30, 7], [-12, 34, 7]]) oval(g, X + x, Y + y, r, r * 0.9, '#f0dcae');
    if (loc === 'ship') { g.fillStyle = grad(g, 0, G - 120, 0, G, '#236a80', '#0a3346'); g.fillRect(0, G - 120, w, 130); g.globalAlpha = 0.55; for (let i = 0; i < 26; i++) box(g, X - 80 + (i * 37) % 160 - (i % 4) * 10, G - 114 + i * 4, 22 + (i * 13) % 44, 2.6, 1.3, '#fff3cf'); g.globalAlpha = 1; }
    else for (const [k, step, wide, low, more] of [[0, 78, 66, 150, 150], [1, 104, 84, 70, 110]]) for (let i = 0; i * step < w + step; i++) { const x = i * step - 30, t = low + (i * 61 + e.seed) % more, top = G - t; g.fillStyle = k ? grad(g, 0, top, 0, G, ...far) : far[0]; g.globalAlpha = k ? 1 : 0.6; g.fillRect(x, top, wide, t); if (i % 3 === 0) { g.fillRect(x + wide * 0.2, top - 16, wide * 0.6, 17); g.fillRect(x + wide * 0.46, top - 46, 5, 32); } else if (i % 3 === 1) { g.beginPath(); g.moveTo(x, top + 1); g.lineTo(x + wide / 2, top - 34); g.lineTo(x + wide, top + 1); g.fill(); } g.globalAlpha = k ? 1 : 0.5; for (let r = 0; r * 20 < t - 24; r++) for (let q = 0; q < 4; q++) if ((r * 5 + q * 11 + i * 7 + r * q) % 5 < 2) { g.fillStyle = (r + q + i) % 3 ? '#ffcf7a' : '#e8964a'; g.fillRect(x + 9 + q * wide / 4.6, top + 14 + r * 20, 7, 10); } g.globalAlpha = 1; }
    g.fillStyle = grad(g, 0, G - 150, 0, G, '#ffd8a000', '#ffd8a050'); g.fillRect(0, G - 150, w, 150);
  }
  function street(g, w, h, e, G, at) { // wet cobbles, with the light of the door lying on them
    g.fillStyle = grad(g, 0, G, 0, h, '#32414b', '#121d27'); g.fillRect(0, G, w, h - G); g.strokeStyle = '#0a121999'; g.lineWidth = 2; for (let y = G + 14, r = 0; y < h; r++, y += 13 + r * 5) { const d = 13 + (r + 1) * 5, p = 34 + r * 15; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); for (let x = r % 2 ? p / 2 : 0; x < w; x += p) { g.moveTo(x, y); g.lineTo(x + (x - w / 2) * 0.02, y + d); } g.stroke(); }
    box(g, 0, G, w, 9, 0, '#8b8576'); box(g, 0, G + 9, w, 4, 0, '#0a1219'); if (!e.loc) { const x = 190, y = G + 46; g.globalAlpha = 0.5; oval(g, x, y, 60, 8, '#04090f'); g.globalAlpha = 1; box(g, x - 7, y - 250, 14, 250, 0, '#141018'); box(g, x - 20, y - 26, 40, 26, 5, '#141018'); glow(g, x, y - 285, 190, '255,196,104', 0.9); part(g, `M${x - 20} ${y - 250} L${x - 30} ${y - 322} H${x + 30} L${x + 20} ${y - 250}Z M${x - 36} ${y - 322} L${x} ${y - 352} L${x + 36} ${y - 322}Z`, grad(g, 0, y - 322, 0, y - 250, '#fffbe4', '#ffcf78', '#d98a34'), [], 5, '#141018'); return; }
    g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(at, G, 6, at, G, w * 0.42); q.addColorStop(0, '#ffb95a30'); q.addColorStop(1, '#ffb95a00'); g.fillStyle = q; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(at - 36 - i * 7, G + 12); g.lineTo(at + 36 + i * 7, G + 12); g.lineTo(at + 90 + i * 34, h); g.lineTo(at - 80 - i * 26, h); g.fill(); } g.restore();
  }
  function building(g, e, x, G, z) { const F = root.Street.front, R = 116, n = 2, y1 = R + n * 30, T = y1 + 84; if (!e.loc || !F) return; g.save(); // the liner's own small moon is left out 
    g.translate(x, G - (y1 + 84 * 0.72) * z); g.scale(z, z); g.beginPath(); const low = y1 + 84 * 0.72 + 12; e.loc === 'ship' ? g.clip(new Path2D(`M-20 -20 H219 L225 57 H260 V76 H293 V100 H320 V${low} H-20Z`)) : (g.rect(-20, -20, 340, low + 20), g.clip()); F(g, e.loc, 300, T, R, n, 30); g.restore(); }
  const captor = e => { const w = e.why || '', id = Object.values(C.OWNERS).flat().map(o => o[0]).concat('king').find(k => w === `Woke ${C.NAMED[k][0].toLowerCase()}${C.NAMED[k].slice(1)}`); return id ? { id } : /dog$/.test(w) ? { dog: 1 } : w === 'Found by the detective' && root.HeatArt ? { sleuth: 1 } : {}; };
  const loot = (g, kind, x, y, z, a) => inked(g, x, y, z, null, 80, 66, 18, k => root.Scenery.raw(k, { x: 0, y: 0, kind, on: false }, 0), a);
  // The light they stand in stays inside the frame. They don't.
  const cast = (w, h, e) => { const q = captor(e), z = h / (e.wear === 'rabbit' ? 106 : 92); return { q, z, x: w * (e.how === 'out' ? 0.77 : 0.735), y: h + 6, X: w * 0.42, s: z * (q.id ? 0.84 : 0.88) }; };
  function light(g, w, h, e) {
    const { q, z, x, y, X, s } = cast(w, h, e); if (e.how === 'out') { glow(g, x, y - 40 * z, 74 * z, '255,214,150', 0.34); g.globalAlpha = 0.5; oval(g, x, h - 5, 34 * z, 3 * z, '#04090f'); g.globalAlpha = 1; if (e.got) glow(g, x - 32 * z, y - 56 * z, 34 * z, '255,214,120', 0.8); return; }
    g.fillStyle = '#060d1668'; g.fillRect(0, 0, w, h); g.save(); g.globalCompositeOperation = 'lighter';
    if (!q.id && !q.dog) { const b = g.createLinearGradient(X + 20 * s, 0, w, 0); b.addColorStop(0, '#fff2b0c0'); b.addColorStop(0.6, '#ffe59a70'); b.addColorStop(1, '#ffe59a30'); g.fillStyle = b; g.beginPath(); g.moveTo(X + 21 * s, y - 29 * s); g.lineTo(w, h * 0.02); g.lineTo(w, h); g.lineTo(x - 10 * z, h); g.lineTo(X + 21 * s, y - 25 * s); g.fill(); }
    else { g.fillStyle = grad(g, 0, 0, 0, h, '#ffe59a90', '#ffe59a38'); g.beginPath(); g.moveTo(x + 8 * z, 0); g.lineTo(x + 20 * z, 0); g.lineTo(x + 40 * z, h); g.lineTo(x - 38 * z, h); g.fill(); glow(g, x, y - 34 * z, 70 * z, '255,236,170', 0.5); }
    g.restore(); if (e.got) glow(g, w * 0.915, y - 20 * z, 24 * z, '255,214,120', 0.6); g.globalAlpha = 0.5; oval(g, x, h - 5, 28 * z, 3 * z, '#04090f'); oval(g, X, h - 5, 20 * z, 3 * z, '#04090f'); g.globalAlpha = 1;
  }
  function* people(g, w, h, e) {
    const { q, z, x, y, X, s } = cast(w, h, e), thief = o => inked(g, x, y, z, '#ffe9b8', 126, 104, 12, k => S.thief(k, e.who, { t: 0.2, m: 0, w: e.empty ? 0 : 18, wear: e.wear || '', ...o }));
    if (e.how === 'out') {
      if (!e.empty) for (const [a, b, r] of [[-62, -4, 0.2], [-75, -20, 1.1], [-56, -34, 0.6], [-86, -8, 0.3]]) { const u = x + a * z, v = y + b * z, k = 0.45 + r * 0.4; oval(g, u, v, 2.5 * z, 2.7 * z * k, INK); oval(g, u, v, 1.9 * z, 2.1 * z * k, '#ffd666'); oval(g, u - 0.4 * z, v - 0.4 * z, 0.8 * z, 0.7 * z * k, '#fff3cf'); }
      if (e.got) yield* loot(g, e.got, x - 32 * z, y - 46 * z, z * 0.8, -0.24); return yield* thief(e.empty ? { face: 'down' } : { face: 'side', m: 1 });
    }
    yield* inked(g, X, y, s, null, 124, 108, 14, k => q.id ? S.owner(k, q.id, { id: q.id, dir: 0, m: 0, t: 0.35, mode: 'chase' }) : q.dog ? (k.scale(1.7, 1.7), S.dog(k, e.loc || 'hotel', { dir: 0, m: 0, t: 0.3, mode: 'chase' })) : q.sleuth ? root.HeatArt.sleuth(k, { dir: 0, m: 0, t: 0, chase: true }) : S.guard(k, e.loc || 'hotel', { dir: 0, m: 0, t: 0, chase: true })); yield* thief({ face: 'down' });
    if (e.got) { const lx = w * 0.915; yield* loot(g, e.got, lx, y - 12 * z, z * 0.66, 0.08); g.save(); g.translate(lx, y - 7 * z); g.rotate(-0.05); box(g, -62, -19, 124, 38, 3, INK); box(g, -60, -17, 120, 34, 3, '#fbf3dc'); g.fillStyle = RED; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = serif(23); g.fillText('EXHIBIT A', 0, 2, 112); g.restore(); }
  }
  // Ink dots, as if it had been through a very old press.
  let dots = null; function screen(g, x, y, w, h) { if (!dots) { dots = sheet(6, 6); const k = dots.getContext('2d'); oval(k, 1.5, 1.5, 1.25, 1.25, '#000'); oval(k, 4.5, 4.5, 1.25, 1.25, '#000'); } g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.34; g.fillStyle = g.createPattern(dots, 'repeat'); g.fillRect(x, y, w, h); g.restore(); }

  // ---- the page
  const ADS = [['Weather', 'Dark at first, then dark with torches.'], ['For sale', 'Ladder. One careful owner. Please collect it quietly.'], ['Found', 'One left glove. Collect it with your hands up.'], ['Wanted', 'Night guard. Must enjoy naps and shouting ‘Oi’.'], ['For sale', 'Large sack, hardly used. Smells faintly of cheese.'], ['Evening class', 'Tiptoeing for beginners. Slippers provided.'], ['Your stars', 'A tall stranger will ask where you got that vase.'], ['Letters', 'Sir, my cat has bought a mask. Should I worry?'], ['Gardening', 'Hedges are still the best thing to hide behind.'], ['Top tip', 'Creaky stairs? Apologise to each one as you go.'], ['Puzzle', 'Which one is the statue? Clue: statues never sneeze.'], ['Lost', 'My whistle. If you find it, please don’t blow it.']];
  const CAPTION = e => 'Artist’s impression' + (e.got ? `. ${C.THING[e.got]} not to scale.` : e.how === 'caught' ? ['. Everyone was asked to hold still.', ', drawn from behind a bin.'][e.seed % 2] : e.empty ? '. The sack was no trouble to draw.' : [', drawn from behind a bin.', '. The artist would like the pencil back.'][e.seed % 2]);
  // The inspector, mostly moustache, behind a very large magnifying glass.
  function barnaby(g) {
    part(g, 'M-50 62 C-50 34 -34 24 0 24 C34 24 50 34 50 62Z', grad(g, -50, 0, 50, 0, '#b08a56', '#7d5a34'), [['M-16 22 L0 46 L16 22 L16 20 L-16 20Z', '#fbf5ea'], ['M-4 30 L4 30 L6 62 L-6 62Z', RED], ['M-18 24 L-30 44 L-12 62 M18 24 L30 44 L12 62', '#5a3c20', 3]], 3.4); part(g, 'M-26 -10 C-28 20 -14 32 0 32 C14 32 28 20 26 -10Z', '#f0b991', [['M-28 14 C-14 28 14 28 28 14 L24 36 L-24 36Z', '#d0926c']], 3);
    oval(g, -11, -1, 6.4, 7, '#fffdf4'); oval(g, -9.6, 0, 3, 3.6, INK); stroke(g, 'M-20 -10 Q-12 -15 -5 -10', '#5b3a22', 3.6); part(g, 'M0 12 C-8 4 -20 10 -31 6 C-28 20 -10 22 0 17 C10 22 28 20 31 6 C20 10 8 4 0 12Z', '#7a4a2a', [['M-24 11 C-16 15 -8 14 -2 12 M24 11 C16 15 8 14 2 12', '#b98252', 2]], 2.6); oval(g, 0, 7, 6, 5, '#e09a78');
    part(g, 'M-27 -14 C-28 -50 28 -50 27 -14Z', grad(g, -26, -44, 26, -12, '#5d5560', '#2a232c'), [['M-28 -22 H28', RED, 7], ['M-17 -36 Q-10 -42 0 -42', '#a79dae', 3]], 3.2); part(g, 'M-42 -12 C-34 -22 34 -22 42 -12 C34 -7 -34 -7 -42 -12Z', '#3a323d', [], 3);
    stroke(g, 'M31 20 L45 48', INK, 13); stroke(g, 'M31 20 L45 48', '#8a5a34', 7); oval(g, 17, 0, 23, 23, INK); oval(g, 17, 0, 20, 20, '#e3b768'); oval(g, 17, 0, 16, 16, '#e9f4ee'); oval(g, 17, 0, 12.4, 13.4, '#fffdf4'); oval(g, 18.6, 1, 6.6, 7.6, INK); oval(g, 16, -3, 2.6, 2.6, '#fff'); stroke(g, 'M6 -8 Q10 -14 17 -14', '#fff', 2.6);
  }
  function newsprint(g) {
    g.fillStyle = grad(g, 0, 0, W, H, '#f8efd8', '#f1e4c4', '#e9d8b0'); g.fillRect(0, 0, W, H); const v = g.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 900); v.addColorStop(0, '#a8742400'); v.addColorStop(1, '#a8742458'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 240; i++) { g.fillStyle = i % 3 ? '#8a6a3a30' : '#ffffff50'; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); } g.save(); g.scale(2, 2); g.imageSmoothingEnabled = false; grain(g, 0, 0, W / 2, H / 2, 0.7); g.restore(); // coarse, so the picture stays a sensible size to send
  }
  function creases(g) { g.save(); for (const [a, b, c, d] of [[0, 674, 0, 690], [532, 0, 540, 0]]) { const q = g.createLinearGradient(a, b, c, d); q.addColorStop(0, '#5a3c1800'); q.addColorStop(0.45, '#5a3c1824'); q.addColorStop(0.55, '#ffffff34'); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; a ? g.fillRect(a, 0, 16, H) : g.fillRect(0, b, W, 16); } g.restore(); }
  function mast(g) {
    g.fillStyle = INK; g.textBaseline = 'middle'; g.textAlign = 'center'; let px = 122; do g.font = show(px -= 2); while (g.measureText('The Morning Swag').width > IN - 8 && px > 60); g.fillText('The Morning Swag', W / 2, 88);
    rule(g, 142, 5); rule(g, 150, 1.6); rule(g, 184, 1.6); g.fillStyle = INK; g.font = serif(23, 800); g.textAlign = 'left'; spaced(g, 'LATE EDITION', M + 4, 169, 1.5); g.textAlign = 'right'; spaced(g, 'PLEASE RETURN', W - M - 4, 169, 1.5); g.textAlign = 'center'; g.font = slant(26); g.fillText('All the news that’s fit to pinch', W / 2, 169);
  }
  function strip(g, e, y) {
    const cells = [['Building', C.LOCATIONS[e.loc].name.replace('The ', ''), 268], ['Floor reached', `${e.f} of ${C.T.top}`, 214], [e.how === 'out' ? 'Got out with' : 'Caught with', e.sum ? n(e.sum) : 'Nothing', 206], ['How it ended', e.how === 'out' ? 'Got away' : e.why || 'Caught', 304]]; let x = M;
    rule(g, y, 4); rule(g, y + 86, 2); g.textAlign = 'center'; for (const [k, v, w] of cells) { if (x > M) rule(g, y + 13, 62, x, 1.6); g.fillStyle = RED; g.font = serif(21); spaced(g, k.toUpperCase(), x + w / 2, y + 25, 1.5); g.fillStyle = INK; const F = /^[\d,]/.test(v) ? show : serif, f = fit(g, v, w - 22, 44, F, 38, 24, 1, 1); g.font = F(f.px); g.fillText(v, x + w / 2, y + 59, w - 18); x += w; }
  }
  function foot(g, e, y, title, link) {
    const h = 176, bw = 500, ads = [e.seed % ADS.length, (e.seed * 7 + 5) % ADS.length]; if (ADS[ads[0]][0] === ADS[ads[1]][0]) ads[1] = (ads[1] + 1) % ADS.length;
    g.fillStyle = INK; g.fillRect(M, y, bw, h); g.fillStyle = '#fbf4df'; g.fillRect(M + 4, y + 4, bw - 8, h - 8); g.strokeStyle = INK; g.lineWidth = 1.4; g.strokeRect(M + 9, y + 9, bw - 18, h - 18);
    g.save(); g.beginPath(); g.rect(M + 10, y + 10, 140, h - 20); g.clip(); g.fillStyle = '#17606a'; g.fillRect(M + 10, y + 10, 136, h - 20); fan(g, M + 78, y + h, 150, '#8fe0d840', 3, 5); screen(g, M + 10, y + 10, 136, h - 20); g.translate(M + 76, y + 90); g.scale(1.28, 1.28); barnaby(g); g.restore(); rule(g, y + 10, h - 20, M + 146, 3);
    g.textAlign = 'center'; const X = M + 146 + (bw - 156) / 2; g.fillStyle = RED; g.font = serif(22); spaced(g, 'THE INSPECTOR SPEAKS', X, y + 31, 1.5); g.fillStyle = INK; const q = fit(g, e.note || 'Inspector Barnaby had no comment. He had a sandwich.', bw - 184, h - 58, slant, 33, 20, 1.04); g.font = slant(q.px); lines(g, q, X, y + 47 + (h - 58 - q.h) / 2, bw - 180, 1.04);
    ads.forEach((k, i) => { const w = 232, x = M + bw + 14 + i * (w + 14), c = x + w / 2; if (i) rule(g, y + 4, h - 8, x - 7, 1.6); g.fillStyle = INK; g.font = show(29); g.fillText(ADS[k][0], c, y + 20, w - 8); rule(g, y + 40, 2, c - 34, 68); const f = fit(g, ADS[k][1], w - 8, h - 50, p => serif(p, 800), 28, 20, 1.08); g.font = serif(f.px, 800); lines(g, f, c, y + 50 + (h - 54 - f.h) / 2, w - 4, 1.08); });
    const b = y + h + 14; rule(g, b, 5); g.fillStyle = INK; g.textAlign = link ? 'left' : 'center'; g.font = show(35); g.fillText(title, link ? M + 4 : W / 2, b + 34); if (link) { g.textAlign = 'right'; g.font = serif(28, 800); g.fillText(link, W - M - 4, b + 34, 500); }
  }
  const breath = () => new Promise(r => setTimeout(r, 0)), ready = () => Promise.race([Promise.all([show(60), serif(20), serif(20, 800), slant(20)].map(f => document.fonts.load(f))).catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
  const headline = (g, t) => fit(g, t, IN, 236, serif, 150, 34, 0.9, 4), head = t => { const g = sheet(1, 1).getContext('2d'), f = headline(g, t); return { px: f.px, n: f.l.length, h: f.h, wide: Math.max(...f.l.map(s => g.measureText(s).width)) }; };
  // Hands over between pieces, so the phone never stops to draw it all at once.
  function* print(c, p, title, link) {
    const e = read(p), g = c.getContext('2d'), base = 1088, strips = e.known ? 94 : 0, top = 192, words = p.text.trim() || 'Something Stolen', centre = () => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; };
    newsprint(g); yield; mast(g); yield; const f = headline(g, words); g.font = serif(f.px); centre(); lines(g, f, W / 2, top + 10, IN, 0.9); const y = Math.round(top + f.h + 28), h = base - strips - 52 - y, G = h * 0.8, pic = sheet(IN, h), k = pic.getContext('2d'); yield;
    sky(k, IN, h, e, G); yield; street(k, IN, h, e, G, 275); yield; building(k, e, 40, G, (G - 14) / 236); yield; k.save(); k.scale(2, 2); k.imageSmoothingEnabled = false; grain(k, 0, 0, IN / 2, h / 2, 0.6); k.restore(); const v = k.createRadialGradient(IN / 2, h * 0.45, h * 0.5, IN / 2, h * 0.5, IN * 0.68); v.addColorStop(0, '#050c1400'); v.addColorStop(1, '#050c14a0'); k.fillStyle = v; k.fillRect(0, 0, IN, h); light(k, IN, h, e); yield;
    g.fillStyle = INK; g.fillRect(M - 4, y - 4, IN + 8, h + 8); g.drawImage(pic, M, y); pic.width = 0; yield; g.save(); g.translate(M, y); yield* people(g, IN, h, e); g.restore(); screen(g, M, y, IN, h); yield;
    centre(); g.textAlign = 'left'; g.font = slant(27); g.fillText(CAPTION(e), M + 2, y + h + 27, IN); if (e.known) strip(g, e, base - strips - 4); yield; foot(g, e, base + 6, title, link); creases(g);
  }
  // Resolves to a canvas, or to nothing if it was closed meanwhile. log, if given, collects how long each piece took.
  async function page(p, title, link, { log, gone = () => false } = {}) { await ready(); const c = sheet(W, H), job = print(c, p, title, link); for (;;) { if (gone()) { c.width = 0; return null; } const t = performance.now(), { done } = job.next(); if (log) log.push(performance.now() - t); if (done) return c; await breath(); } }

  // ---- on the screen. It lies over the end of a run or the hideout and touches neither, so going back finds them as they were.
  const address = () => root.top === root && /^https:$/.test(location.protocol) ? location.origin + location.pathname : '';
  let open = null;
  function view(p, from) {
    if (open) return; const box = el('section', 'screen'), wait = el('p', 'wait', 'Stop press…'), img = el('img'), say = el('p', 'small'), row = el('div', 'two stick'), back = el('button', '', 'Back'), send = el('button', 'go', 'Send'), under = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName)), link = address(), me = open = { link }; let file = null, url = '', data = null;
    box.id = 'press'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'The Morning Swag'); say.setAttribute('role', 'status'); wait.setAttribute('role', 'status'); img.hidden = true; img.alt = `The front page of The Morning Swag. ${p.text}. ${p.note || ''}`.trim(); send.disabled = true; row.append(back, send); box.append(wait, img, say, row); document.body.append(box); for (const e of under) e.inert = true; back.focus({ preventScroll: true });
    const shut = () => { if (open !== me) return; open = null; for (const e of under) e.inert = false; box.remove(); removeEventListener('keydown', key, true); if (url) setTimeout(() => URL.revokeObjectURL(url), 20000); if (from && from.isConnected) from.focus({ preventScroll: true }); }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    addEventListener('keydown', key, true); back.onclick = shut;
    send.onclick = async () => { // the picture is ready before this tap, because a phone only lets a fresh tap share
      if (!file) return; if (data) { send.disabled = true; try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } finally { send.disabled = false; } }
      try { const a = el('a'); a.href = url; a.download = file.name; a.hidden = true; box.append(a); a.click(); a.remove(); } catch { /* not allowed here: the picture can still be held */ } say.textContent = 'Hold the picture to save it.';
    };
    (async () => {
      const c = await page(p, document.title, link.replace(/^https:\/\//, ''), { gone: () => open !== me }); if (!c) return; const blob = await new Promise((yes, no) => c.toBlob ? c.toBlob(b => b ? yes(b) : no(new Error('no picture')), 'image/jpeg', 0.92) : fetch(c.toDataURL('image/jpeg', 0.92)).then(r => r.blob()).then(yes, no)); c.width = 0; if (open !== me) return;
      url = URL.createObjectURL(blob); img.src = url; file = new File([blob], 'the-morning-swag.jpg', { type: 'image/jpeg' }); const d = { files: [file], text: p.text + (link ? '\n' + link : '') }; try { if (navigator.share && navigator.canShare && navigator.canShare(d)) data = d; } catch { /* then it can be saved */ }
      if (!data) send.textContent = 'Save picture'; wait.hidden = true; img.hidden = false; send.disabled = false;
    })().catch(() => { if (open === me) wait.textContent = 'The presses have jammed. Go back and try again.'; });
  }
  // The small front page on the end of a run and in the hideout: all of it is one button.
  function card(p, may) { const b = el('button', 'card paper'), cue = el('span', 'cue', 'Full size'); b.setAttribute('aria-label', `The Morning Swag: ${p.text}. ${p.note || ''} See it full size and send it.`.replace('  ', ' ')); b.append(cue); b.addEventListener('click', () => { if (may()) view(p, b); }); return b; }
  root.Press = { facts, load, card, page, head, W, H };
})(globalThis);
