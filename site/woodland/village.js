// The home screen and everything between outings. Rules are in village-rules.js, words and prices in village-data.js.
(function (root) {
const R = root.VillageRules, D = root.VillageData;
let G, el, view, g, W = 0, H = 0, raf = 0, ground = null, t0 = 0, said = 0, sheet = null, loop = null, staged = new Set(), pops = {}, sparks = [], walkers = [], pressed = {};
const S = () => G.save, V = () => R.own(S()), T = () => (performance.now() - t0) / 1000;
let known = null; const quests = () => G.quests().map(q => q.quest), prog = () => known || R.progress(S(), quests()); // known: worked out once for each picture
const L = root.Loot; let Bag;
const memories = () => Object.values(root.Content.memories);
// Moves that no quest hands out are learned by the fire.
const fireside = () => { const told = JSON.stringify([Object.values(root.Content.quests), Object.values(root.Content.scenes), Object.values(root.Content.areas)]); return memories().filter(m => !told.includes('"memory":"' + m.id + '"')); };
const NAME = { sorrel: 'Sorrel', kit: 'Kit', moss: 'Moss', purl: 'Purl', brass: 'Brass', nim: 'Nim', baker: 'The baker', owl: 'The owl', miller: 'The miller', worker: 'The mill workers', ferryman: 'The ferrywoman' };
const play = (n, o) => { try { root.Sound.play(n, o); } catch (e) { /* sound is optional */ } };

function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) { const v = props[k]; if (k === 'on') e.addEventListener('click', v); else if (k === 'cls') e.className = v; else if (k === 'css') e.style.cssText = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
  return e;
}
const btn = (cls, text, on, more) => h('button', { type: 'button', cls, on: e => { play('tap'); hit = e.currentTarget; on(e); }, ...more }, text);
// ---- small answers to a tap. Nothing waits for any of them, and with less movement they are a coloured edge and no more.
let hit = null; // what was tapped last
const still = () => !!G.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
const reading = (text, least) => Math.min(7, Math.max(least, 1 + String(text).split(/\s+/).length * .34)); // seconds
const tell = text => G.toast(text, Math.min(4.5, reading(text, 2.2)));
const ends = new WeakMap(); // one clock for each thing, so a second tap starts its mark afresh
function mark_(e, cls, ms) { if (!e) return; const last = ends.get(e); if (last) { clearTimeout(last.end); e.classList.remove(last.cls); } e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); ends.set(e, { cls, end: setTimeout(() => e.classList.remove(cls), ms) }); }
// Something went well: the thing itself gives a hop and throws a few sparks. Found by the name on its card once the page has been drawn again.
function glad(what, n = 9) {
  const e = typeof what === 'string' ? sheet && [...sheet.querySelectorAll('.vl-card')].find(c => { const t = c.querySelector('h3'); return t && t.textContent.startsWith(what); }) : what; if (!e) return; mark_(e, 'vl-glad', 900); if (still()) return;
  const s = h('span', { cls: 'vl-fly', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => { const a = i * 2.4, d = 34 + i % 3 * 18; return h('i', { css: `--x:${Math.round(Math.cos(a) * d * 1.5)}px;--y:${Math.round(Math.sin(a) * d - 16)}px;background:${COL[i % 4]}` }); })); e.append(s); setTimeout(() => s.remove(), 700);
}
// Not yet: what was tapped shakes its head, and the reason stays up long enough to read.
function nope(text) { play('lift'); mark_(hit, 'vl-no', 450); tell(text); }
// An empty place was tapped, so whatever could go in it speaks up.
function offer(css) { const e = sheet && [...sheet.querySelectorAll(css)]; if (!e || !e.length) return; play('pick'); for (const x of e) mark_(x, 'vl-pickme', 700); }
const price = n => [n, h('i', { cls: 'vl-dot' })];
function pic(size, draw) { const c = h('canvas', { cls: 'vl-pic' }), r = Math.min(3, devicePixelRatio || 1); c.width = c.height = size * r; c.style.width = c.style.height = size + 'px'; const x = c.getContext('2d'); x.scale(r, r); draw(x, size); return c; }
// Until the young owl is drawn, Nim sits in for it.
const bird = id => id === 'owlet' && root.Art.units && !root.Art.units().includes('owlet') ? 'nim' : id;
const face = (who, size, mood) => G.portrait(bird(who), size, mood || 'calm');
const thing = (id, size) => pic(size, (x, s) => drawItem(x, id, s / 2, s / 2, s * .8));

// ---- little pictures of things you can hold
function drawItem(x, id, cx, cy, s) {
  if (root.Art.item && root.Art.item(x, id, cx, cy, s) !== false && root.Art.item(x, id, cx, cy, s) !== undefined) return;
  const c = (D.ITEMS[id] || ['', '#FFF3D7'])[1], ink = '#142E30';
  x.save(); x.translate(cx, cy); x.scale(s / 40, s / 40); x.lineWidth = 2.4; x.strokeStyle = ink; x.fillStyle = c; x.lineJoin = x.lineCap = 'round';
  const p = (d, f) => { const q = new Path2D(d); if (f !== null) { x.fillStyle = f || c; x.fill(q); } x.stroke(q); }, green = '#5E9B62';
  if (id === 'carrot') { p('M-6-6Q4-12 8-2Q2 12-12 15Q-12 4-6-6Z'); p('M5-8Q6-18 13-17M6-8Q14-14 17-9', null); }
  else if (id === 'pumpkin') { p('M-15 3Q-15-9 0-8Q15-9 15 3Q15 14 0 13Q-15 14-15 3Z'); p('M-5-7Q-9 3-5 12M5-7Q9 3 5 12', null); p('M-1-8Q-2-15 5-16', null); }
  else if (id === 'mint') { p('M0 16V-4', null); p('M0 4Q-14 6-15-6Q-3-8 0 4Z'); p('M0-1Q13 0 15-12Q3-14 0-1Z'); p('M0-6Q-7-10-3-17Q5-14 0-6Z'); }
  else if (id === 'moonbean') { p('M9-12Q-12-16-12 2Q-10 17 8 12Q-3 8-3 0Q-3-9 9-12Z'); p('M8-3l2 3 4 0-3 3 1 4-4-2-4 2 1-4-3-3 4 0Z', '#FFF3D7'); }
  else if (id === 'pepper') { p('M-9-8Q4-14 9-3Q9 12-5 17Q0 6-7 3Q-12-3-9-8Z'); p('M-2-10Q-2-17 5-17', null); }
  else if (id === 'mushroom') { p('M-5 1Q-6 14 0 14Q6 14 5 1Z', '#FFF3D7'); p('M-15 2Q-14-14 0-14Q14-14 15 2Z', '#D8694F'); x.fillStyle = '#FFF3D7'; for (const [a, b, r] of [[-6, -5, 3], [4, -8, 2.5], [8, -2, 2]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } }
  else if (id === 'honey') { p('M-11-6H11V9Q11 15 5 15H-5Q-11 15-11 9Z'); p('M-12-13H12V-6H-12Z', '#FFF3D7'); }
  else if (id === 'acorn') { p('M-9-1Q-9 11 0 16Q9 11 9-1Z'); p('M-12-1Q-11-11 0-11Q11-11 12-1Z', '#6E4A28'); p('M0-11V-16', null); }
  else if (id === 'boot') { p('M-8-15H4V3Q14 4 14 13H-8Z', '#8A5A3A'); p('M-8 9H14', null); }
  else if (id === 'eel') { x.lineWidth = 11; x.beginPath(); x.moveTo(-13, 7); x.bezierCurveTo(-3, -14, 3, 16, 13, -6); x.stroke(); x.strokeStyle = c; x.lineWidth = 6.5; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(13, -7, 2, 0, 7); x.fill(); }
  else if (id === 'minnow' || id === 'trout') { const k = id === 'minnow' ? .78 : 1.1; x.scale(k, k); p('M-9 0Q0-12 14 0Q0 12-9 0Z'); p('M-8 0L-17-7V7Z'); x.fillStyle = ink; x.beginPath(); x.arc(8, -2, 1.8, 0, 7); x.fill(); }
  else { p('M-12-8Q0-14 12-8L9 12Q0 16-9 12Z'); p('M-12-8Q0-3 12-8', null); }
  x.restore();
}

// ---- the view
const hill = (x, y, a, c, seed) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); x.lineTo(0, y); for (let i = 0; i <= 12; i++) x.lineTo(W * i / 12, y + Math.sin(i * .9 + seed) * a + Math.sin(i * 2.1 + seed) * a * .4); x.lineTo(W, H); x.fill(); };
const SKY = [['#7E8F95', '#B9B7A6', '#6F8478', '#5E7769'], ['#F4B77A', '#FFE3AE', '#7FA871', '#8DB878'], ['#5C93A8', '#CDE6D9', '#5F9A82', '#7DB28C'], ['#8B5470', '#F3A97B', '#8F7A55', '#B09257'], ['#2A2850', '#7D6AA6', '#3F5C66', '#557B74']];
function paint() {
  const r = Math.min(2, devicePixelRatio || 1); ground = document.createElement('canvas'); ground.width = W * r; ground.height = H * r; const x = ground.getContext('2d'); x.scale(r, r);
  const p = prog(), pal = SKY[p.n ? Math.min(4, p.ch + 1) : 0];
  if (root.Art.village && root.Art.village.lots) { root.Art.village(x, W, H, 0, { chapter: p.ch, warmth: p.n ? Math.min(1, .3 + R.warmth(S(), p).count / 14) : .1, lots: D.LOTS.map(l => ({ id: l.id, x: pos(l)[0], y: pos(l)[1], s: size(l) })) }); return; }
  const sky = x.createLinearGradient(0, 0, 0, H * .34); sky.addColorStop(0, pal[0]); sky.addColorStop(1, pal[1]); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  x.fillStyle = '#FFF3D7'; x.globalAlpha = .75; x.beginPath(); x.arc(W * .74, H * .14, H * .06, 0, 7); x.fill(); x.globalAlpha = .16; x.beginPath(); x.arc(W * .74, H * .14, H * .11, 0, 7); x.fill(); x.globalAlpha = 1;
  hill(x, H * .19, 9, '#476E70', 1); x.globalAlpha = .9;
  for (let i = 0; i < 27; i++) tree(x, W * (i + .3) / 26, H * (.24 + .014 * Math.sin(i * 7)), H * (.075 + .022 * Math.sin(i * 3)), i % 3 ? '#2F5B56' : '#3A6B5F'); x.globalAlpha = 1;
  hill(x, H * .245, 8, pal[2], 3); const lawn = x.createLinearGradient(0, H * .3, 0, H); lawn.addColorStop(0, pal[2]); lawn.addColorStop(.6, pal[3]); lawn.addColorStop(1, '#3E6652'); x.fillStyle = lawn; x.fillRect(0, H * .29, W, H);
  // One path joins every door.
  { const k = scaleOf(), [cx, dy] = pos(D.LOTS[0]), cy = dy + 26 * k; x.lineCap = x.lineJoin = 'round'; for (const [w, c] of [[26, '#0002'], [20, '#E0C795'], [12, '#EBD8AC']]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = w * k; for (const l of D.LOTS) { if (l.id === 'inn') continue; const [a, b] = pos(l); x.beginPath(); x.moveTo(a, b + 4); x.quadraticCurveTo(a, cy + (l.y < .5 ? -34 : 6) * k, cx, cy); x.stroke(); } x.beginPath(); x.ellipse(cx, cy, (92 + w * .4) * k, (13 + w * .3) * k, 0, 0, 7); x.fill(); } }
  for (let i = 0; i < 70; i++) { const a = (i * 137.5 % 100) / 100 * W, b = H * (.31 + (i * 61.8 % 100) / 100 * .6), k = i % 5; x.strokeStyle = '#2f5b4550'; x.lineWidth = 2; x.beginPath(); x.moveTo(a - 3, b); x.lineTo(a - 5, b - 6); x.moveTo(a, b); x.lineTo(a, b - 8); x.moveTo(a + 3, b); x.lineTo(a + 5, b - 6); x.stroke(); if (!k && p.n) { x.fillStyle = ['#FFF3D7', '#FFBC62', '#E7A9B4'][i % 3]; x.beginPath(); x.arc(a, b - 9, 2.6, 0, 7); x.fill(); } }
}
function tree(x, a, b, s, c) { x.fillStyle = '#26423d'; x.fillRect(a - s * .09, b - s * .4, s * .18, s * .5); x.fillStyle = c; for (const [dx, dy, r] of [[-.28, -.62, .36], [.28, -.62, .36], [0, -.98, .42]]) { x.beginPath(); x.arc(a + dx * s, b + dy * s, r * s, 0, 7); x.fill(); } }
// The buildings stand between the notch on the left and the column of buttons on the right.
let X0 = 0, XW = 1; const px = u => X0 + u * XW;
const scaleOf = () => Math.min(H / 390, XW / 716, 1.25);
// On a short screen the inn is drawn a little smaller, so its handle clears the bar along the top.
const size = l => { const z = l.s * scaleOf(); return l.id === 'inn' ? Math.min(z, (l.y * H - (ui.top ? ui.top.offsetTop + ui.top.offsetHeight : 0) - 4) / 1.23) : z; };
const pos = l => [px(l.x), l.y * H];
function plot(x, a, b, s) {
  x.save(); x.translate(a, b); x.scale(s / 100, s / 100); x.lineWidth = 3; x.strokeStyle = '#142E30'; x.lineJoin = x.lineCap = 'round';
  x.fillStyle = '#24474055'; x.beginPath(); x.ellipse(0, -3, 46, 14, 0, 0, 7); x.fill();
  for (const [k, w] of [[-34, 17], [32, 20], [-14, 12]]) { x.fillStyle = '#4C7C5C'; x.beginPath(); x.arc(k, -9, w * .7, Math.PI, 0); x.arc(k + 8, -7, w * .5, Math.PI, 0); x.fill(); x.stroke(); }
  x.fillStyle = '#8E6B45'; x.beginPath(); x.roundRect(3, -42, 6, 42, 2); x.fill(); x.stroke(); x.fillStyle = '#CDB486'; x.beginPath(); x.roundRect(-16, -54, 44, 24, 4); x.fill(); x.stroke(); x.restore();
}
function hut(x, id, state, a, b, s, o) {
  const cold = state === 'ruined', wall = o.wall || (cold ? '#8C9A92' : { forge: '#C9A98A', garden: '#CFE3B4', pool: '#BFE0DF', kiln: '#EBC3A0', sanctuary: '#DDE8B8', archive: '#D9CDE8', market: '#F6D9A0', bathhouse: '#CFE8EA', school: '#F5C8A6' }[id] || '#F3DDB0'), roof = o.roof || (cold ? '#4F6664' : { forge: '#5B4036', archive: '#54406F', market: '#C9583F', kiln: '#8B4A5A', bathhouse: '#35767F', school: '#B8582F' }[id] || '#7A3F2C');
  x.save(); x.translate(a, b); x.scale(s / 100, s / 100); x.lineWidth = 3.4; x.strokeStyle = '#142E30'; x.lineJoin = x.lineCap = 'round';
  const p = (d, f) => { const q = new Path2D(d); if (f) { x.fillStyle = f; x.fill(q); } x.stroke(q); };
  x.fillStyle = '#0003'; x.beginPath(); x.ellipse(0, 1, 47, 8, 0, 0, 7); x.fill();
  if (id === 'board') { p('M-30 0V-70M30 0V-70', ''); p('M-40-74H40V-24H-40Z', '#A97C50'); p('M-32-66H-8V-42H-32Z', '#FFF3D7'); p('M0-68H30V-50H0Z', '#FFF3D7'); p('M2-44H22V-30H2Z', '#FFD98A'); }
  else if (id === 'garden') { for (let i = 0; i < 3; i++) p(`M-46 ${-4 - i * 17}Q0 ${4 - i * 17} 46 ${-4 - i * 17}V${-14 - i * 17}Q0 ${-8 - i * 17}-46 ${-14 - i * 17}Z`, '#7A5638'); p('M-50 0V-24M50 0V-24M-50-14H-46M50-14H46', ''); }
  else if (id === 'pool') { p('M-48-14Q-44-36 0-36Q48-36 48-14Q44 5 0 5Q-48 5-48-14Z', '#77BCC8'); x.strokeStyle = '#ffffff90'; for (let i = 0; i < 3; i++) { const k = (o.t * .35 + i / 3) % 1; x.globalAlpha = 1 - k; x.beginPath(); x.ellipse([-20, 18, 4][i], [-18, -22, -6][i], 4 + k * 13, 2 + k * 5, 0, 0, 7); x.stroke(); } }
  else {
    p('M-36 0V-38H36V0Z', wall); p('M-46-34Q-26-44-18-70Q0-80 18-70Q26-44 46-34Q0-46-46-34Z', roof);
    p('M-9 0V-18Q-9-28 0-28Q9-28 9 0Z', cold ? '#33494a' : '#8E5B3A'); const lit = cold ? '#4a5f5f' : '#FFE08A'; p('M-29-28H-16V-15H-29Z', lit); p('M16-28H29V-15H16Z', lit);
    if (cold) p('M-14-60L-4-50L-10-46M18-52L26-44', ''); else { p('M18-62V-82H29V-52', roof); if (id !== 'archive') for (let i = 0; i < 3; i++) { const k = (o.t * .25 + i / 3) % 1; x.globalAlpha = .45 * (1 - k); x.fillStyle = '#fff'; x.beginPath(); x.arc(24 + Math.sin(k * 5) * 6, -86 - k * 34, 4 + k * 8, 0, 7); x.fill(); } x.globalAlpha = 1; }
    if (id === 'bathhouse') p('M-20-74Q-26-86-18-94', ''); if (id === 'school') p('M-6-78V-92H8V-84H-6', '#FFBC62'); if (id === 'market') for (let i = 0; i < 4; i++) p(`M${-36 + i * 18}-38h18v7q-9 8-18 0Z`, i % 2 ? '#FFF3D7' : '#E2503F');
  }
  x.restore();
}
const strung = (x, y, sag, bit, m = 12) => { x.beginPath(); x.moveTo(px(.04), y); x.quadraticCurveTo(px(.5), y + sag * 2, px(.96), y); x.stroke(); for (let i = 1; i < m; i++) { const u = i / m; bit(px(.04 + .92 * u), y + sag * 4 * u * (1 - u), i); } };
function decor(x, t) {
  // The Hearthstone stands by the inn door. One of its four faces lights for each chapter.
  { const k = scaleOf(), a = px(.605), b = H * .665, lit = Math.min(4, prog().ch), warm = Math.min(1, R.warmth(S(), prog()).count / 20), fl = G.calm ? 1 : .85 + .15 * Math.sin(t * 5); x.save(); x.translate(a, b); x.scale(k, k); x.lineWidth = 2.5; x.strokeStyle = '#142E30'; x.lineJoin = 'round';
    const glow = x.createRadialGradient(0, -14, 2, 0, -14, 30 + warm * 34); glow.addColorStop(0, `rgba(255,190,90,${.55 * fl})`); glow.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = glow; x.beginPath(); x.arc(0, -14, 30 + warm * 34, 0, 7); x.fill(); x.fillStyle = '#7C8B88'; x.beginPath(); x.moveTo(-15, 0); x.lineTo(-12, -30); x.lineTo(0, -37); x.lineTo(12, -30); x.lineTo(15, 0); x.closePath(); x.fill(); x.stroke();
    for (let i = 0; i < 4; i++) { x.fillStyle = i < lit ? '#FFBC62' : '#3D5355'; x.beginPath(); x.roundRect(i % 2 ? 1.5 : -8.5, i > 1 ? -13 : -25, 7, 9, 2); x.fill(); x.stroke(); } x.restore(); }
  if (R.has(S(), prog(), 'gold')) { const [ax, ay] = pos(D.LOTS[0]), z = size(D.LOTS[0]) / 100, k = z; x.save(); x.translate(ax + 46 * k, ay - 36 * k); x.scale(k * .7, k * .7); x.lineWidth = 3; x.strokeStyle = '#142E30'; x.fillStyle = '#FFD23F'; x.beginPath(); x.ellipse(0, 0, 11, 9, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(10, -2); x.lineTo(19, -8); x.moveTo(-7, -7); x.quadraticCurveTo(0, -20, 7, -7); x.stroke(); x.restore(); }
  if (R.has(S(), prog(), 'stars') && !G.calm) for (let i = 0; i < 2; i++) { const n = Math.floor(t / 7 + i * .5), u = (t / 7 + i * .5) % 1 * 7; if (u > 1) continue; const a = px(.12 + (n * .37 + i * .21) % .7) + u * 90, b = H * .04 + u * 34; x.save(); x.globalAlpha = 1 - u; const q = x.createLinearGradient(a, b, a - 46, b - 17); q.addColorStop(0, '#FFF6D0'); q.addColorStop(1, 'rgba(255,246,208,0)'); x.strokeStyle = q; x.lineWidth = 3; x.beginPath(); x.moveTo(a, b); x.lineTo(a - 46, b - 17); x.stroke(); x.restore(); }
  if (R.has(S(), prog(), 'aurora')) for (let i = 0; i < 3; i++) { const a = x.createLinearGradient(0, H * .02, 0, H * .2); a.addColorStop(0, 'rgba(168,210,157,0)'); a.addColorStop(.6, ['rgba(140,255,200,.35)', 'rgba(190,150,255,.32)', 'rgba(255,190,220,.28)'][i]); a.addColorStop(1, 'rgba(168,210,157,0)'); x.fillStyle = a; x.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14; x.lineTo(u * W, H * (.05 + i * .02) + Math.sin(u * 6 + (G.calm ? 0 : t * .4) + i * 2) * 14); } for (let j = 14; j >= 0; j--) { const u = j / 14; x.lineTo(u * W, H * (.14 + i * .02) + Math.sin(u * 6 + (G.calm ? 0 : t * .4) + i * 2) * 14); } x.fill(); }
  const l = V().look, k = scaleOf(), [ix, iy] = pos(D.LOTS[0]), s = size(D.LOTS[0]); x.lineWidth = 2.5; x.strokeStyle = '#142E30';
  if (l.vane) { x.save(); x.translate(ix - s * .05, iy - s * .86); x.beginPath(); x.moveTo(0, 14 * k); x.lineTo(0, 0); x.stroke(); x.rotate(Math.sin(t * .6) * .25); x.fillStyle = '#FFBC62'; x.beginPath(); x.ellipse(0, -5 * k, 9 * k, 7 * k, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(8 * k, -6 * k); x.lineTo(16 * k, -11 * k); x.stroke(); x.restore(); }
  if (l.flowers) for (const d of [-.26, .26]) for (let i = 0; i < 4; i++) { x.fillStyle = ['#E7A9B4', '#FFF3D7', '#FFBC62', '#E2503F'][i]; x.beginPath(); x.arc(ix + d * s + (i - 1.5) * 6 * k, iy - s * .11 + (i % 2) * 2, 4 * k, 0, 7); x.fill(); }
  const string = (...a) => strung(x, ...a);
  if (l.bunting) string(H * .3, 9 * k, (a, b, i) => { x.fillStyle = ['#E2503F', '#FFF3D7', '#77BCC8', '#FFBC62'][i % 4]; x.beginPath(); x.moveTo(a - 7 * k, b); x.lineTo(a + 7 * k, b); x.lineTo(a, b + 13 * k); x.closePath(); x.fill(); x.stroke(); });
  if (R.faired(S()) && !staged.has('fair')) string(H * .33, 16 * k, (a, b, i) => { x.fillStyle = ['#e8505a', '#ffd35a', '#5fc0b8', '#fff3d7', '#b07ae0', '#ff9a4a'][i % 6]; x.beginPath(); x.moveTo(a - 9 * k, b); x.lineTo(a + 9 * k, b); x.lineTo(a, b + 19 * k); x.closePath(); x.fill(); x.stroke(); }, Math.max(18, Math.round(W / (30 * k))));
  if (l.bench) { const a = px(.36), b = H * .66; x.fillStyle = '#A97C50'; for (const r of [[-19, -20, 38, 7], [-19, -9, 38, 6], [-16, -4, 4, 9], [12, -4, 4, 9]]) { x.beginPath(); x.roundRect(a + r[0] * k, b + r[1] * k, r[2] * k, r[3] * k, 2); x.fill(); x.stroke(); } }
  if (l.cat) { const a = px(.585), b = H * .78; x.fillStyle = '#4B4A57'; x.beginPath(); x.ellipse(a, b, 14 * k, 9 * k, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.arc(a - 11 * k, b - 6 * k, 6 * k, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(a + 13 * k, b); x.quadraticCurveTo(a + 24 * k, b - 4 * k + Math.sin(t * 2) * 5, a + 19 * k, b - 14 * k); x.stroke(); }
}
// The practice yard: a fence, a straw dummy that has had better days, and a target.
function paddock(x, a, b, k, t) {
  x.save(); x.translate(a, b); x.scale(k, k); x.lineWidth = 2.6; x.strokeStyle = '#142E30'; x.lineJoin = x.lineCap = 'round'; const p = (d, f) => { const q = new Path2D(d); if (f) { x.fillStyle = f; x.fill(q); } x.stroke(q); }, rail = (y, from, to) => { for (const u of [-14, -7]) p(`M${from} ${y + u}H${to}V${y + u + 3.5}H${from}Z`, '#D9B07A'); }, post = (u, y) => p(`M${u - 2.5} ${y}V${y - 19}L${u} ${y - 22}L${u + 2.5} ${y - 19}V${y}Z`, '#C98A52');
  x.fillStyle = '#D8BE8A'; x.beginPath(); x.ellipse(0, -14, 40, 15, 0, 0, 7); x.fill(); x.fillStyle = '#C6A870'; for (const [u, v] of [[-18, -12], [6, -8], [20, -17], [-4, -20]]) { x.beginPath(); x.ellipse(u, v, 4, 1.6, 0, 0, 7); x.fill(); }
  rail(-22, -38, 38); for (const u of [-38, -13, 13, 38]) post(u, -22);
  p('M20-13V-22', '#C98A52'); x.beginPath(); x.arc(20, -31, 10, 0, 7); x.fillStyle = '#FFF3D7'; x.fill(); x.stroke(); x.fillStyle = '#E2503F'; x.beginPath(); x.arc(20, -31, 6.5, 0, 7); x.fill(); x.fillStyle = '#FFF3D7'; x.beginPath(); x.arc(20, -31, 3, 0, 7); x.fill();
  x.save(); x.translate(-12, -9); x.rotate(G.calm ? .06 : .06 + Math.sin(t * 1.7) * .04); p('M0 0V-12'); p('M-17-25H17', ''); p('M-9-12L-7-30H7L9-12Q0-7-9-12Z', '#EBC55E'); p('M-8-19H8', ''); x.beginPath(); x.arc(0, -37, 8.5, 0, 7); x.fillStyle = '#F4DDA0'; x.fill(); x.stroke(); p('M-4-39l2.500 2.500M-1.500-39l-2.500 2.500M2-39l2.500 2.500M4.500-39l-2.500 2.500M-3-32.500H3'); p('M-12-43Q0-48 12-43L7-46L4-54H-5L-7-46Z', '#8A5A8F'); x.restore();
  rail(0, -44, -16); rail(0, 16, 44); for (const u of [-44, -16, 16, 44]) post(u, 0); x.restore();
}
function mark(x, id, a, b, k, t) {
  x.save(); x.translate(a, b); x.scale(k * .95, k * .95); x.lineWidth = 2.6; x.strokeStyle = '#142E30'; x.lineJoin = x.lineCap = 'round'; const sway = G.calm ? 0 : Math.sin(t * 2) * 2;
  const p = (d, f) => { const q = new Path2D(d); if (f) { x.fillStyle = f; x.fill(q); } x.stroke(q); }, board = (y, f, ink) => { p(`M0 0V${y}`); p(`M-16 ${y - 14}H16V${y + 4}H-16Z`, f); p(`M-9 ${y - 7}H9M-9 ${y - 1}H4`, ink); };
  x.fillStyle = '#0003'; x.beginPath(); x.ellipse(0, 0, 18, 5, 0, 0, 7); x.fill();
  if (id === 'bed') { p('M-16 0V-9H16V0Z', '#7A5638'); for (const c of [-9, 0, 9]) { p(`M${c}-9V-19`); p(`M${c}-14q-7 0-7-7q7 0 7 7ZM${c}-16q7 0 7-7q-7 0-7 7Z`, '#A8E0C8'); } }
  else if (id === 'lantern') { x.fillStyle = 'rgba(255,205,110,.35)'; x.beginPath(); x.arc(sway, -20, 21, 0, 7); x.fill(); p('M0 0V-42M0-42H9'); p(`M${1 + sway * .4}-34H${15 + sway * .4}V-16H${1 + sway * .4}Z`, '#FFD98A'); }
  else if (id === 'porch-light') { x.fillStyle = 'rgba(255,190,98,.42)'; x.beginPath(); x.arc(10, -26, 28, 0, 7); x.fill(); p('M-6 0V-52M-6-50H10V-45'); x.lineWidth = 2; p('M3-39L10-46L17-39Z', '#C98A3C'); p('M-1-39H21V-12H-1Z', '#FFE7A6'); p('M-2-12H22V-7H-2Z', '#C98A3C'); x.fillStyle = '#FF9A3C'; x.fill(new Path2D('M10-15Q2-21 10-34Q18-21 10-15Z')); }
  else if (id === 'stall') { p('M-17 0V-28M17 0V-28'); p('M-17-14H17V0H-17Z', '#A97C50'); for (let i = 0; i < 4; i++) p(`M${-20 + i * 10}-36h10v9q-5 5-10 0Z`, i % 2 ? '#FFF3D7' : '#4FA3AE'); }
  else if (id === 'sacks') for (const [c, f] of [[-10, '#D8C08E'], [9, '#CDB27B'], [0, '#E6D2A4']]) p(`M${c - 9} 0Q${c - 12}-16 ${c - 4}-19H${c + 4}Q${c + 12}-16 ${c + 9} 0Z`, f);
  else if (id === 'pots') { p('M-17 0Q-20-14-12-17H-5Q2-14 0 0Z', '#D9805A'); p('M3 0L5-12H16L14 0Z', '#4FA3AE'); }
  else if (id === 'blankets') { p('M-17 0V-7H17V0Z', '#C9583F'); p('M-15-7V-14H15V-7Z', '#FFD98A'); p('M-13-14V-21H13V-14Z', '#77BCC8'); }
  else if (id === 'boat') { p(`M-19 ${-10 + sway * .5}H19Q14 ${3 + sway * .5} 0 ${3 + sway * .5}Q-14 ${3 + sway * .5}-19 ${-10 + sway * .5}Z`, '#B8733F'); p(`M0 ${-10 + sway * .5}V-34L14-16H0`, '#FFF3D7'); }
  else if (id === 'rota') { p('M-9-31H9V-7H-9Z', '#FFF3D7'); p('M-5-25H5M-5-19H5M-5-13H2', '#0000'); }
  else if (id === 'flask') { p('M-6 0V-17H6V0Z', '#C9583F'); p('M-5-17V-24H5V-17Z', '#FFF3D7'); p('M6-13Q12-12 10-6L6-5', ''); }
  else if (id.startsWith('gran')) { const b = id === 'gran-book'; p('M-10-22V-46H10V-22', '#D9A45A'); p('M-4-44V-24M4-44V-24'); p(b ? 'M-10 0V-20M10-7V-20' : 'M-10 0V-20M10 0V-20'); p('M-13-24H13V-17H-13Z', '#A97C50'); if (b) p('M4 0V-7H17V0Z', '#77BCC8'); }
  else if (id.startsWith('guest')) { p('M-19 0V-46H19V0Z', '#A97C50'); p('M-15-4V-42H15V-4Z', '#5A3E2B'); p('M-10-12Q-13-24-9-34L-4-28H4L9-34Q13-24 10-12Z', '#F2E0B8'); p('M-6-20q2 2 4 0M2-20q2 2 4 0', ''); p('M-15-4V-13Q0-18 15-13V-4Z', id === 'guest-coat' ? '#C9583F' : '#77BCC8'); p('M19-46L30-41V4L19 0Z', '#B8733F'); }
  else if (id === 'jar') { p('M-8 0V-15H8V0Z', '#A8E0E8'); p('M-8-8H8V0H-8Z', '#5FA3A8'); p('M-7-19H7V-15H-7Z', '#FFF3D7'); }
  else if (id === 'reeds') { x.fillStyle = '#77BCC8'; x.beginPath(); x.ellipse(0, -2, 20, 7, 0, 0, 7); x.fill(); x.stroke(); for (const c of [-12, -4, 6, 13]) { p(`M${c} 0Q${c}-14 ${c + sway}-24`); p(`M${c + sway - 2}-30h4v9h-4Z`, '#7A5638'); } }
  else if (id === 'banner') { p('M-10 2V-46'); p(`M-10-46H14L${8 + sway}-35L14-24H-10Z`, '#C9583F'); }
  else if (id === 'chair') { p('M-7 0V-24H-3V0M7 0V-11'); p('M-8-14H9V-9H-8Z', '#E7A9B4'); }
  else if (id === 'card') { p('M0 0V-16'); p('M-12-32H12V-15H-12Z', '#FFF3D7'); p('M0-20Q-8-26-3-28Q0-28 0-25Q0-28 3-28Q8-26 0-20Z', '#E2503F'); }
  else if (id === 'ices') { board(-20, '#CDEEF5'); p('M-5-14L0-4L5-14Z', '#D9A45A'); p('M-6-14Q-6-24 0-24Q6-24 6-14Z', '#E7A9B4'); }
  else if (id === 'cart') { p('M-18-20H14V-7H-18Z', '#A97C50'); p('M-13-20V-32H-1V-20M2-20V-28H12V-20', '#D8C08E'); p('M14-14L23-20'); x.fillStyle = '#E0C795'; for (const c of [-10, 7]) { x.beginPath(); x.arc(c, -5, 6, 0, 7); x.fill(); x.stroke(); } }
  else if (id === 'knot') { x.lineWidth = 8; p('M-20-3Q-4-26 6-13Q12-3 0-2Q-12-3-6-13Q4-26 20-3'); x.strokeStyle = '#B08A5A'; x.lineWidth = 3.6; p('M-20-3Q-4-26 6-13Q12-3 0-2Q-12-3-6-13Q4-26 20-3'); }
  else if (id === 'post') { p('M0 2V-42'); p('M0-40H18L24-34L18-28H0Z', '#A8D29D'); p('M0-26H-18L-24-20L-18-14H0Z', '#FFBC62'); }
  // small things that came with letters
  else if (id === 'gift-star') p('M0-36L5-23L19-22L8-13L12 1L0-7L-12 1L-8-13L-19-22L-5-23Z', '#F2B930');
  else if (id === 'gift-ticket') { p('M-18-26H18V-19Q13-16 18-13V-6H-18V-13Q-13-16-18-19Z', '#A8D29D'); p('M9-26V-6M-11-19H3M-11-13H-2'); }
  else if (id === 'gift-reed') { p('M-13 0L-8-26L8-20L12-38'); p('M9-45L16-43L14-31L7-33Z', '#7A5638'); p('M-8-26Q-20-26-19-36Q-9-35-8-26Z', '#77BCC8'); }
  else if (id === 'gift-swan') { p('M-17-16Q-6-22 2-15Q9-16 6-27Q3-38 11-38Q18-37 17-31L12-32Q17-20 14-9Q9 0-4 0Q-16-2-17-16Z', '#FFF9EC'); p('M-17-16L-3-9L9-9'); p('M17-34L23-31L17-30Z', '#FFBC62'); }
  else if (id === 'gift-leaves') for (const s of [-1, 1]) { p(`M${s * 2} 0Q${s * 4}-10 ${s * 10}-14`); p(`M${s * 5}-10Q${s * 2}-30 ${s * 17}-36Q${s * 24}-18 ${s * 5}-10Z`, s < 0 ? '#A8D29D' : '#8CC27F'); p(`M${s * 7}-13L${s * 14}-28`); }
  else if (id === 'gift-band') { p('M-20-27Q0-35 20-27V-9Q0 0-20-9Z', '#E2503F'); p('M-20-21Q0-13 20-21M-20-15Q0-7 20-15'); p('M-20-27Q0-19 20-27'); }
  else if (id === 'gift-doorbell') { p('M-13-40H13V-2H-13Z', '#C98A52'); x.beginPath(); x.arc(0, -21, 9, 0, 7); x.fillStyle = '#F2B930'; x.fill(); x.stroke(); x.beginPath(); x.arc(0, -21, 3.5, 0, 7); x.fillStyle = '#FFF3D7'; x.fill(); x.stroke(); }
  else if (id === 'gift-drawing') { p('M-21-36L19-38L21-3L-19 0Z', '#FFF9EC'); p('M-6-10V-25H8V-10ZM8-22L14-26M-4-25Q1-32 6-25', '#E2503F'); for (const c of [-16, -11, 13, 17]) { x.beginPath(); x.arc(c, -16, 2, 0, 7); x.stroke(); p(`M${c}-14V-8`); } }
  else if (id === 'gift-matches') { p('M-19-20H11V-4H-19Z', '#4FA3AE'); p('M-15-16H5V-8H-15Z', '#FFF3D7'); p('M4-20L15-40'); x.beginPath(); x.arc(15.500, -41, 3.5, 0, 7); x.fillStyle = '#E2503F'; x.fill(); x.stroke(); }
  else if (id === 'gift-conker') { x.beginPath(); x.arc(0, -15, 14, 0, 7); x.fillStyle = '#8A4326'; x.fill(); x.stroke(); p('M-9-25Q0-33 9-25Q0-19-9-25Z', '#E6D2A4'); x.strokeStyle = '#D98A5C'; p('M-8-13Q-8-7-3-4'); }
  x.restore();
}
// A kitchen chair, borrowed for good.
function seatFor(x, a, b, k) { x.save(); x.translate(a, b); x.scale(k, k); x.lineWidth = 2.4; x.strokeStyle = '#142E30'; x.lineJoin = 'round'; const p = (d, f) => { const q = new Path2D(d); x.fillStyle = f; x.fill(q); x.stroke(q); }; x.fillStyle = '#0003'; x.beginPath(); x.ellipse(0, 1, 17, 4, 0, 0, 7); x.fill(); p('M-15 0V-37H-11V0Z', '#A97C50'); p('M-15-34H-9V-28H-15ZM-15-24H-9V-18H-15Z', '#C98A52'); p('M-15-11H13V-7H-15Z', '#C98A52'); p('M9-7H13V0H9Z', '#A97C50'); x.restore(); }
// Ducklings on the mill pool. They follow each other round in threes; a tap makes one hop and answer back.
let quacks = {};
function duckling(i, t) { const pool = R.by(D.LOTS, 'pool'), [x, y] = pos(pool), u = size(pool) / 100, q = Math.floor(i / 3), inner = q % 2, way = inner ? -1 : 1, a = (G.calm ? 2 : t * (inner ? .2 : .15)) * way + (q >> 1) * Math.PI - (i % 3) * (inner ? .95 : .52) * way + inner; return [x + Math.cos(a) * (inner ? 17 : 35) * u, y + (-17 + Math.sin(a) * (inner ? 5 : 11)) * u, -Math.sin(a) * way > 0 ? 1 : -1]; }
function swim(t) {
  const n = R.ducks(S(), prog()), z = 38 * scaleOf(), k = z / 100, art = root.Art.actor && root.ArtCast && root.ArtCast.CAST.duckling; if (!n) return;
  for (const i of Array.from({ length: n }, (_, i) => i).sort((a, b) => duckling(a, t)[1] - duckling(b, t)[1])) {
    const [x, y, f] = duckling(i, t), said = t - (quacks[i] || -9) < .7, hop = said && !G.calm ? Math.sin((t - quacks[i]) / .7 * Math.PI) * 7 * k * 3 : G.calm ? 0 : Math.sin(t * 2.4 + i * 2) * .7;
    g.strokeStyle = '#ffffff99'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(x, y, 25 * k, 8 * k, 0, 0, 7); g.stroke(); g.save(); g.beginPath(); g.rect(x - z, y - z * 1.6, z * 2, z * 1.6 + (said ? 3 : 0)); g.clip();
    if (art) root.Art.actor(g, 'duckling', x, y + 5 * k - hop, z, { t: t + i, act: said ? 'cheer' : 'idle', p: 0, face: f });
    else { g.translate(x, y - hop); g.scale(f * k, k); g.lineWidth = 4; g.strokeStyle = '#142E30'; g.fillStyle = '#FFD75A'; for (const e of [[0, -9, 19, 12], [13, -25, 10, 10]]) { g.beginPath(); g.ellipse(...e, 0, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#F08A3C'; g.beginPath(); g.ellipse(25, -23, 6, 3.5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#142E30'; g.beginPath(); g.arc(15, -27, 2.4, 0, 7); g.fill(); }
    g.restore();
  }
}
// True when a tap on the pool landed on a duckling. Anywhere else on it still opens the pool.
function quack(e) {
  if (!e || !e.clientX || sheet || night) return false; const b = view.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, t = T(), k = scaleOf(), hit = Array.from({ length: R.ducks(S(), prog()) }, (_, i) => { const d = duckling(i, t); return [Math.hypot(d[0] - x, d[1] - 6 * k - y), i, d]; }).sort((m, n) => m[0] - n[0])[0];
  if (!hit || hit[0] > 15 * Math.max(1, k)) return false; quacks[hit[1]] = t; play('quack', { n: hit[1] % 3 }); say(['Quack.', 'Quack?', 'Quack!'][hit[1] % 3], hit[2][0], hit[2][1] - 24 * k); return true;
}
// The hill behind the village: a house for everybody who was helped, and lanterns from the Deep Wood along the top.
function cottage(x, o, a, b, k, t, i, out) {
  if (out) { const z = 30 * k; try { (root.Art.folk || root.Art.unit)(x, o.unit, a + 19 * k, b + 2, z, { who: 'h-' + o.id, life: { press: true, calm: G.calm }, pose: 'happy', p: 0, face: -1, t }); } catch (e) { /* nobody home */ } }
  x.save(); x.translate(a, b); x.scale(k, k); x.lineWidth = 2.2; x.strokeStyle = '#142E30'; x.lineJoin = x.lineCap = 'round'; const p = (d, f) => { const q = new Path2D(d); if (f) { x.fillStyle = f; x.fill(q); } x.stroke(q); };
  x.fillStyle = '#0003'; x.beginPath(); x.ellipse(0, 0, 18, 4, 0, 0, 7); x.fill(); p('M6-22V-34H11V-20', '#B9A58A'); p('M-13 0V-17H13V0Z', o.wall); p('M-17-15L0-31L17-15Z', o.roof); p('M-9 0V-11Q-5.500-14-2-11V0Z', out ? '#FFD98A' : o.door || '#7A5638');
  x.fillStyle = '#FFE08A55'; x.beginPath(); x.arc(6, -8, 9, 0, 7); x.fill(); p('M2.500-12H9.500V-5H2.500Z', '#FFE08A'); if (!G.calm) for (let j = 0; j < 2; j++) { const u = (t * .22 + j * .5 + i * .13) % 1; x.fillStyle = `rgba(255,255,255,${.34 * (1 - u)})`; x.beginPath(); x.arc(8 + Math.sin(u * 5) * 2, -36 - u * 15, 1.8 + u * 2.6, 0, 7); x.fill(); }
  x.restore();
}
const GLOWS = ['#FFD98A', '#9FD6DD', '#E9B7FF', '#FF9FB2'];
// Twenty lanterns to a string. When it is full the next colour begins, so the hill never runs out.
function lights(x, t, n) { const k = scaleOf(), round = Math.floor((n - 1) / 20) % 4, last = (n - 1) % 20; for (let i = 0; i < (n > 20 ? 20 : n); i++) { const u = (i + .5) / 20, a = W * u, b = H * (.2 + .012 * Math.sin(u * 19)), c = GLOWS[(i <= last ? round : round + 3) % 4], f = G.calm ? 1 : .8 + .2 * Math.sin(t * 1.7 + i * 2); x.globalAlpha = .5 * f; x.fillStyle = c; x.beginPath(); x.arc(a, b, 15 * k, 0, 7); x.fill(); x.globalAlpha = 1; x.strokeStyle = '#142E30'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(a, b + 20 * k); x.lineTo(a, b); x.stroke(); x.beginPath(); x.roundRect(a - 5 * k, b - 7 * k, 10 * k, 12 * k, 3); x.fill(); x.stroke(); } }
// An evening outside, once for each guardian. Everybody sits down, a few things are said, and lanterns go up. It lasts until the player says goodnight.
let night = null;
function evening(id, again) {
  const s = S(), p = prog(), E = again ? { name: 'Supper with ' + D.TROPHY[id].replace(/^The /, 'the '), lines: D.BACKAGAIN[id] } : D.EVENINGS[id], here = [...(s.heroes || []), ...(bakery() ? ['baker'] : []), ...(R.open(s, p, 'mill') ? ['miller'] : [])], lines = E.lines.filter(l => here.includes(l[0])); if (talk) hush(); ui.say.hidden = true;
  night = { id, here, at: T(), line: -1, up: [] }; el.firstChild.classList.add('night'); gather(); R.held(s, p); G.commit(); try { root.Sound.scene('camp'); } catch (e) { /* optional */ } play('memory');
  let turn = 0; const next = () => { if (!night || T() - night.at < .7) return; clearTimeout(turn); night.line++; if (lines[night.line]) turn = setTimeout(() => { if (night && over.isConnected) next(); }, 4500); const last = !lines[night.line + 1]; over.querySelector('.vl-hint').hidden = last; tap.disabled = last; const l = lines[night.line]; night.who = l && l[0]; ui.talk.hidden = true; if (night.line > 0 && !newly() || last) over.querySelector('.vl-main').hidden = false; if (!l) { launch(14); return; } const [a, b] = seat(l[0]); float(ui.talk, l[1], a, b); launch(4); play('lift'); };
  const end = () => { play('door'); over.remove(); night = null; ui.talk.hidden = true; el.firstChild.classList.remove('night'); try { root.Sound.scene('village'); } catch (e) { /* optional */ } last = T(); dress(); gather(); earned(); };
  const tap = btn('vl-tap', '', next, { 'aria-label': 'Carry on' }), over = h('div', { cls: 'vl-evening' }, tap, h('h2', {}, E.name), h('p', { cls: 'vl-hint' }, 'Tap to carry on'), btn('vl-main', 'Goodnight, everybody', end, { hidden: true })); el.firstChild.append(over); launch(3); tap.disabled = true; setTimeout(() => { if (night && night.line < 0) next(); }, 900);
}
const seat = who => { const i = night.here.indexOf(who), n = night.here.length, z = Math.min(H * .2, W * .74 / n * 1.05); return [W * .5 + (i - (n - 1) / 2) * Math.min(W * .74 / n, z * 1.35), H * .77 - z * 1.25, z]; };
const launch = n => { for (let i = 0; i < n; i++) night.up.push({ x: W * (.08 + .84 * ((night.up.length * .381 + .2) % 1)), at: T() + i * .18, c: GLOWS[night.up.length % 4], s: .7 + (night.up.length * 7 % 5) * .12 }); };
function feast(t) {
  const u = Math.min(1, (t - night.at) / 1.1), k = H / 390; g.fillStyle = `rgba(14,24,56,${.66 * u})`; g.fillRect(0, 0, W, H);
  for (const o of night.up) { const a = G.calm ? 2 + o.s : t - o.at; if (a < 0) continue; const y = H * .7 - a * 26 * k * o.s, x = o.x + (G.calm ? 0 : Math.sin(a * .9 + o.s * 9) * 9), r = 7 * k * o.s; if (y < -20) continue; const m = g.createRadialGradient(x, y, 1, x, y, r * 4); m.addColorStop(0, o.c + '99'); m.addColorStop(1, o.c + '00'); g.fillStyle = m; g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill(); g.fillStyle = o.c; g.beginPath(); g.roundRect(x - r * .8, y - r, r * 1.6, r * 2, r * .5); g.fill(); }
  g.save(); g.translate(0, (1 - u) * H * .5); g.fillStyle = '#21483F'; g.beginPath(); g.ellipse(W / 2, H * 1.06, W * .74, H * .42, 0, 0, 7); g.fill(); const glow = g.createRadialGradient(W / 2, H * .74, 8, W / 2, H * .74, W * .42); glow.addColorStop(0, '#FFCB6E66'); glow.addColorStop(1, '#FFCB6E00'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#142E30'; g.lineWidth = 2.5; for (let q = 0; q < 2; q++) { g.beginPath(); g.moveTo(W * (q * .5), H * .36); g.quadraticCurveTo(W * (.25 + q * .5), H * .47, W * (.5 + q * .5), H * .36); g.stroke(); for (let i = 1; i < 9; i++) { const v = i / 9, a = W * (q * .5 + v * .5), b = H * (.36 + .22 * v * (1 - v)); g.fillStyle = GLOWS[i % 4] + '55'; g.beginPath(); g.arc(a, b + 5, 10 * k, 0, 7); g.fill(); g.fillStyle = GLOWS[i % 4]; g.beginPath(); g.arc(a, b + 5, 4 * k, 0, 7); g.fill(); } }
  const draw = (unit, x, y, z, o) => { try { (o.life && root.Art.folk || root.Art.unit)(g, unit, x, y, z, { p: 0, face: 1, t, ...o }); } catch (e) { /* an empty chair */ } }, ends = [W * .09, W * .91]; draw(night.id + '-calm', ends[1], H * .86, H * .25, { face: -1 });
  D.CALMED.filter(c => c.id !== night.id && R.calmed(S(), prog(), c.id)).slice(-2).forEach((c, i) => draw(c.id + '-calm', ends[0] + i * W * .055, H * (.84 + i * .06), H * .16, {}));
  for (const w of night.here) { const [x, , z] = seat(w), talkNow = night.who === w; draw(w, x, H * .79 + (G.calm ? 0 : Math.abs(Math.sin(t * (talkNow ? 6 : 1.6) + x)) * (talkNow ? -5 : -1.5)), z, { who: 'f-' + w, life: { calm: G.calm, say: talkNow ? { mood: 'happy' } : null }, pose: talkNow ? 'happy' : 'idle', face: x < W / 2 ? 1 : -1 }); }
  const L0 = W * .15, R0 = W * .85, y = H * .765; g.lineJoin = 'round'; g.lineWidth = 3; g.fillStyle = '#FFF3D7'; g.beginPath(); g.moveTo(L0, y); g.lineTo(R0, y); g.lineTo(R0 + 14, y + H * .085); g.lineTo(L0 - 14, y + H * .085); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#C9583F'; g.fillRect(L0 - 13, y + H * .062, R0 - L0 + 26, H * .013);
  const food = ['carrot', 'honey', 'trout', 'mushroom', 'pumpkin', 'mint']; for (let i = 0; i < 9; i++) { const a = L0 + (R0 - L0) * (i + .5) / 9, b = y + H * (.028 + .012 * (i % 2)); if (i % 3 === 1) { g.fillStyle = '#FFB84A66'; g.beginPath(); g.arc(a, b - 14 * k, 15 * k, 0, 7); g.fill(); g.fillStyle = '#FFF3D7'; g.fillRect(a - 3 * k, b - 10 * k, 6 * k, 13 * k); g.strokeRect(a - 3 * k, b - 10 * k, 6 * k, 13 * k); g.fillStyle = '#FFB84A'; g.beginPath(); g.ellipse(a, b - 15 * k, 2.6 * k, 5 * k + (G.calm ? 0 : Math.sin(t * 9 + i)), 0, 0, 7); g.fill(); } else { g.fillStyle = '#9FD6DD'; g.beginPath(); g.ellipse(a, b, 15 * k, 5 * k, 0, 0, 7); g.fill(); g.stroke(); drawItem(g, food[i % 6], a, b - 6 * k, 19 * k); } }
  g.restore();
}
// New Year's Eve. It comes by itself on the night and the day after, and from the Festival page whenever anybody likes. Nothing about it waits for a tap or stops one.
let eve = null, again = null, away = false, whose = null; // again: which outing it was put on after; it lasts until the next. away: put away on the night itself, until the game is next opened
const RISE = .85, LIFE = 3, scarfs = ['#E2503F', '#FFBC62', '#7DB7E0', '#A8D29D', '#C78CF0', '#FFF3D7'];
function turnOut() {
  const now = R.newYear(), n = S().outings || 0; if (!now) away = false; const by = again != null && again === n ? 'again' : !away && n > 2 ? now : ''; if (!by) again = null; if (!!by === !!eve) return; eve = by && { by, at: T(), up: [], shots: [], told: {}, n: 0, next: 0, hello: false, day: new Date().getDate() }; if (eve) for (let i = 0; i < 5; i++) loose(T() - 3 - i * 2.4);
}
// A lantern is let go from wherever somebody is standing.
function loose(at) { const from = walkers.filter(w => w.y > .5), w = from[eve.n * 3 % (from.length || 1)], i = eve.n++; eve.up.push({ x: w ? px(w.x) : W * (.1 + .8 * (i * .381 % 1)), y: w ? w.y * H - 26 * scaleOf() : H * .7, at, kind: i % 5, s: .75 + i * 7 % 5 * .1 }); }
let woolly = null;
function firework(x, y, aim) {
  const t = T(), k = eve.shots.length; if (k > (root.Art.lite ? 1 : 3) || k && t - eve.shots[k - 1].at < .22) return false; const i = eve.fired = (eve.fired || 0) + 1; eve.shots.push({ x, y, to: [Math.max(60, Math.min(W - 60, aim ? W * (.16 + i * 29 % 60 / 100) : x + (i * 37 % 60) - 30)), H * (.17 + i * 13 % 10 / 90)], at: t, kind: (i - 1) % 6, seed: i, c: GLOWS[i % 4] }); play('toss');
  const where = R.spark(S()), mine = eve; if (where) { G.commit(); setTimeout(() => { if (eve !== mine || night) return; const at = R.by(D.GREEN, where), [a, b] = at ? [px(at.x), at.y * H - 50 * scaleOf()] : [x, y - 50 * scaleOf()]; if (at) burst(a, b + 24, 14); play('loot-rare'); if (!sheet) say(D.NEWYEAR.keep, a, b); }, still() ? 900 : 2100); } return true;
}
// Seeds, sparks and lantern light. Nothing flashes, and with less movement each is a still picture that fades in and out.
const KINDS = ['dandelion', 'lantern', 'willow', 'fern', 'poppy', 'fox'], RINGS = ['ripple', 'sprout', 'star', 'chime', 'ripple', 'star'];
function bloom(o, t) {
  const N = root.ArtNight, calm = still(), a = t - o.at, [x, y] = o.to; if (!N) return; if (a < RISE && !calm) return N.rise(g, o.x, o.y, x, y, a / RISE);
  if (!o.rang) { o.rang = true; play(RINGS[o.kind]); } const k = calm ? a / LIFE : (a - RISE) / (LIFE - RISE); N.burst(g, KINDS[o.kind], x, y, Math.min(H * .22, W * .12), k, { calm, seed: o.seed }); N.glow(g, x, H * .5, H * .4, k, o.c);
}
function festivity(t) {
  const u = still() ? 1 : Math.min(1, (t - eve.at) / 1.2), k = scaleOf(), lite = root.Art.lite > 1; g.fillStyle = `rgba(14,24,56,${.08 * u})`; g.fillRect(0, 0, W, H);
  if (!still() && t > eve.next) { eve.next = t + (lite ? 5 : 2.6); if (eve.up.length < (lite ? 5 : 9)) loose(t); }
  eve.up = eve.up.filter(o => still() || o.y - (t - o.at) * 24 * k * o.s > -30); eve.up.forEach((o, i) => { const a = t - o.at, y = still() ? H * (.1 + i * 7 % 5 * .06) : o.y - a * 24 * k * o.s, x = still() ? W * (.12 + i * .18) : o.x + Math.sin(a * .8 + o.s * 9) * 9, z = 19 * k * o.s; if (root.ArtNight) root.ArtNight.lantern(g, o.kind, x, y, z); });
  eve.shots = eve.shots.filter(o => t - o.at < LIFE); for (const o of eve.shots) bloom(o, t);
  if (!eve.hello && !basketed && !ui.news && !sheet && !night && ui.say.hidden && t - eve.at > .9) { eve.hello = true; const w = person_('kit') || walkers[0]; if (w) { const [x, y] = spotOf(w, t); say(D.NEWYEAR.hello[eve.by], x, y - 44 * k); speak(ui.say, D.NEWYEAR.hello[eve.by], x, y); } }
  // Midnight, if anybody is up for it.
  if (eve.by === 'eve' && (eve.tick = (eve.tick || 0) + 1) % 60 === 0 && new Date().getDate() !== eve.day) { eve.by = 'day'; eve.hello = false; for (let i = 0; i < 3; i++) eve.shots.push({ x: W * (.25 + i * .22), y: H * .7, to: [W * (.22 + i * .24), H * (.16 + i % 2 * .07)], at: t + i * .5, kind: i * 2, seed: i + 1, c: GLOWS[i] }); }
}
// A scarf for a neighbour, under the chin and in step with them. The heroes' own six are left as they are.
function wrapped(w, x, y, z) {
  const st = root.ArtFolk && root.ArtFolk.kept.get(w.who || 'v-' + w.id), M = root.ArtMove, Y = { owlet: [-37, 1.05], knight: [-62, 1], miller: [-42, 1.1] }[bird(w.unit)] || [-43, w.unit === 'brass' ? 1.25 : 1]; if (!st || !st.b || /-calm$|^(stag|mite|beetle|finch)$/.test(w.unit)) return; const s = z / 100 * (M && M.BIG[w.unit] || 1), c = scarfs[(w.i || 0) % scarfs.length];
  g.save(); g.translate(x + (st.b.dx || 0) * s, y + (st.b.hop || 0) * s); g.scale((st.face || 1) * s, s); g.rotate(st.b.rot || 0); g.translate(1, Y[0]); g.scale(Y[1], 1); g.lineJoin = 'round'; g.lineWidth = 3.4; g.strokeStyle = '#142E30'; g.fillStyle = c; const p = woolly = woolly || ['M-17 3L-9 4L-11 27L-22 24Z', 'M-21 -8C-11 -1 12 -1 21 -8C26 -3 25 5 20 8C9 13 -10 13 -20 8C-26 4 -25 -4 -21 -8Z', 'M-20 19L-12 21M-12 0L-11 8M2 2V10M14 0L13 8'].map(d => new Path2D(d)); for (const q of [p[0], p[1]]) { g.fill(q); g.stroke(q); } g.strokeStyle = '#FFFFFFAA'; g.lineWidth = 2.6; g.stroke(p[2]); g.restore();
}
const rack = (x, z) => { if (root.ArtNight) root.ArtNight.pod(x, z / 2, z * .95, z * .88, 0, { lit: true }); };
const RACK = { x: .752, y: .975 };
// Residents wander the paths, stop to look at things and stop to talk. Guardians doze by the sanctuary.
const finished = () => G.quests().filter(q => q.state === 'done').sort((a, b) => a.quest.chapter - b.quest.chapter || a.quest.order - b.quest.order).map(q => q.quest.id);
let talk = null, nextTalk = 0, last = 0;
function gather() {
  const s = S(), p = prog(), v = V(), was = Object.fromEntries(walkers.map(w => [w.id, w])), t = T(), start = { sorrel: 'q', kit: 'p', moss: 'k', purl: 'f', brass: 'l', nim: 'c', baker: 'm', miller: 'i', worker: 'n' }; walkers = []; R.lately(s, finished());
  const add = (id, unit, when) => { if (!when) return; const at = start[id] || 'h', [x, y] = D.SPOTS[at]; walkers.push(Object.assign(was[id] || { id, at, x, y, path: [], face: 1, wait: t + 1.5 + walkers.length * 1.7 }, { unit, i: walkers.length })); };
  for (const id of s.heroes || []) add(id, id, start[id]); add('baker', 'baker', bakery()); add('miller', 'miller', R.open(s, p, 'mill')); add('worker', 'worker', R.open(s, p, 'mill') && R.millKind(s) === 'school');
  if (v.follower) { const c = R.by(D.CREATURES, v.follower); if (c && c.id !== 'stag') add(c.id, c.unit, true); }
  { const o = caller(), c = o && R.by(D.HOMES, o); if (c) { add('guest', c.unit, true); walkers[walkers.length - 1].who = 'v-' + (o === 'baker' ? 'below' : o); } }
  if (R.owlHome(s)) walkers.push({ id: 'owl', unit: 'owlet', still: true, i: 20 });
  const calm = D.CALMED.filter(c => R.calmed(s, p, c.id)); for (const c of calm) if (R.open(s, p, 'sanctuary') && !staged.has('sanctuary') && !(night && (night.id === c.id || calm.filter(q => q.id !== night.id).slice(-2).includes(c)))) walkers.push({ id: c.id, unit: c.id + '-calm', still: true, x: c.x, y: c.y, s: c.s, i: 21 + c.x * 9 });
  if (R.knighted(s) && !staged.has('knight') && root.Art.units && root.Art.units().includes('knight')) walkers.push({ id: 'knight', unit: 'knight', still: true, x: D.KNIGHT.x, y: D.KNIGHT.y, s: D.KNIGHT.s, i: 4 });
  if (talk && !talk.who.every(w => walkers.includes(w))) hush();
}
const person_ = id => walkers.find(w => w.id === id), walkingFolk = () => walkers.filter(w => !w.still);
function hush() { if (talk) for (const w of talk.who) if (!w.still) { w.wait = T() + 1 + w.i % 3; w.nudge = false; } talk = null; ui.talk.hidden = true; nextTalk = T() + 6; }
const dressed = () => !!L && (S().heroes || []).some(x => L.sets && L.sets(L.worn(S(), x)).some(k => k.n === 3));
// Two people walk to the same spot, face each other and say a line each. Nothing waits for it, and nothing stops for it.
function meet(c, now) { const who = c.say.map(l => person_(l[0])); if (talk) hush(); talk = { c, who, line: -1, at: 0, by: T() + 16, now }; R.heard(S(), c.id); if (now) for (const w of who) { w.path = []; w.nudge = false; } else { const spot = ['p', 'q', 'd', 'e', 'h', 'i', 'b', 'k'].filter(n => !walkingFolk().some(w => w.at === n && !who.includes(w))).sort((m, n) => far(who[0], m) + far(who[1], m) - far(who[0], n) - far(who[1], n))[0] || 'q'; who.forEach(w => { w.path = R.way(w.at, spot); w.side = 0; }); who[0].side = who[0].x <= who[1].x ? -.034 : .034; who[1].side = -who[0].side; for (const w of who) w.nudge = !w.path.length; talk.spot = spot; } }
const far = (w, n) => Math.hypot((w.x - D.SPOTS[n][0]) * 2, w.y - D.SPOTS[n][1]);
function live(t) {
  const dt = Math.min(.05, Math.max(0, t - last)); last = t; if (G.calm || ui.news || night) return; const k = scaleOf(), step = 34 * k * dt, folk = walkingFolk();
  for (const w of folk) {
    const inTalk = talk && talk.who.includes(w), n = w.path[0]; w.go = false; if (inTalk && talk.line >= 0) continue;
    if (n || (inTalk && w.nudge)) { const at = n || talk.spot, end = inTalk && w.path.length <= 1 ? w.side : 0, dx = (D.SPOTS[at][0] + end - w.x) * XW, dy = (D.SPOTS[at][1] - w.y) * H, d = Math.hypot(dx, dy); if (d <= step * 1.5) { w.x += dx / XW; w.y += dy / H; w.at = at; w.path.shift(); w.nudge = false; if (!w.path.length) w.wait = t + 4 + (w.i * 1.7 + t) % 6; } else { w.x += dx / d * step / XW; w.y += dy / d * step / H; w.go = true; if (Math.abs(dx) > 2) w.face = dx > 0 ? 1 : -1; } }
    else if (!inTalk && t > w.wait) { const free = R.JOINS[w.at].filter(m => !folk.some(o => o !== w && (o.at === m || o.path[o.path.length - 1] === m))); if (free.length) w.path = [free[Math.floor(Math.random() * free.length)]]; else w.wait = t + 3; }
  }
  if (sheet) return;
  if (!talk) { if ((V().intro || 0) >= 2 && t > nextTalk && nextTalk) { const c = R.chats(S(), prog(), folk.map(w => w.id), dressed()), near = m => { const [a, b] = m.say.map(l => person_(l[0])); return Math.hypot((a.x - b.x) * 2, a.y - b.y); }, best = c.length && c[0].rank < 3 ? c.filter(m => m.rank === c[0].rank) : c, pick = best.length && best.sort((m, n) => near(m) - near(n))[Math.floor(Math.random() * Math.min(3, best.length))]; if (pick) meet(pick); nextTalk = t + 14; } if (!nextTalk) nextTalk = t + 4; return; }
  if (talk.line < 0) { if (talk.who.every(w => !w.path.length && !w.nudge)) { talk.line = 0; talk.at = t; const [a, b] = talk.who; if (Math.abs(a.x - b.x) > .004) { a.face = a.x < b.x ? 1 : -1; b.face = -a.face; } bubble(); } else if (t > talk.by) hush(); return; }
  if (t - talk.at > reading(talk.c.say[talk.line][1], 2.9)) { talk.at = t; if (++talk.line >= talk.c.say.length) hush(); else { if (talk.c.pair && talk.line === talk.c.say.length - 1 && window.Pairs) { Pairs.tell(S(), talk.c.pair, 'home'); G.commit(); } bubble(); } }
}
function bubble() { const w = talk.who[talk.line], [x, y] = spotOf(w, T()); pressed = { ...pressed, id: w.id, until: T() + 1 }; speak(ui.talk, talk.c.say[talk.line][1], x, y); }
// A neighbour's bubble goes above or below them, wherever it hides less of the buildings and their names.
function speak(e, text, x, y) {
  const k = scaleOf(); float(e, text, x, y - 44 * k); if (y < 90 * k) return;
  const w = e.offsetWidth, hh = e.offsetHeight, left = parseFloat(e.style.left) - w / 2, end = parseFloat(e.style.top), hides = top => D.LOTS.reduce((n, l) => { const [a, b] = pos(l), z = size(l) * .5; return n + Math.max(0, Math.min(left + w, a + z) - Math.max(left, a - z)) * Math.max(0, Math.min(top + hh, b + 22 * k) - Math.max(top, b - z * 1.8)); }, 0);
  if (y + 12 * k + hh < H - 4 && hides(y + 12 * k) < hides(end - hh)) float(e, text, x, y + 12 * k, true);
}
// The unused half of the warm-spark choice arrives after the next outing.
const forgeGift = () => !V().giftUsed && R.forgeLit(S());
const bakery = () => R.open(S(), prog(), 'mill');
// What the picture of a neighbour may react to: a line of theirs, somebody passing, a tap, a building just opened.
const lifeOf = (w, t) => { const l = talk && talk.line >= 0 && talk.c.say[talk.line], b = D.LOTS.find(q => t - pops[q.id] < 7), n = w.i || 0; return { me: w, folk: walkers, calm: G.calm, say: l && l[0] === w.id ? { at: talk.at + n, mood: /!/.test(l[1]) ? 'happy' : 'calm' } : null, hear: l && talk.who.includes(w) ? {} : null, press: pressed.id === w.id && t < pressed.until + 1.6, fresh: b ? [b.x] : eve && eve.shots.length && t - eve.shots[eve.shots.length - 1].at > RISE ? [(eve.shots[eve.shots.length - 1].to[0] - X0) / XW] : null }; };
const spotOf = w => { if (w.id === 'owl') { const inn = pos(D.LOTS[0]), k = size(D.LOTS[0]) / 100; return [inn[0] - 29 * k, inn[1] - 66 * k, 1, false]; } return [px(w.x), w.y * H, w.face || 1, !!w.go]; };
// Buildings are redrawn twelve times a second, a few on each frame, and copied in between. Phones stay cool that way.
let shots = {}, turn = 0, wait = null; // wait: on a slow phone, the pictures that keep their old look for this frame
const raw = (x, id, state, a, b, z, o) => { if (!real() || root.Art.building(x, id, state, a, b, z, o) === false) hut(x, id, state, a, b, z, o); };
// Kept pictures: most things are redrawn a few times a second and copied in between.
function kept(id, look, a, b, w, hh, foot, t, draw) {
  const r = Math.min(2, devicePixelRatio || 1), key = [look, w].join(); let c = shots[id];
  if (!c || c.key !== key) { c = shots[id] = { key, at: -1, n: turn++, cv: document.createElement('canvas') }; c.cv.width = w * r; c.cv.height = hh * r; }
  if (c.at < 0 || (!G.calm && !(wait && wait.has(c)) && t - c.at > .08 + c.n % 5 * .008)) { const from = performance.now(); c.at = t; const x = c.cv.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, hh); draw(x, w / 2, hh * foot); g.drawImage(c.cv, a - w / 2, b - hh * foot, w, hh); c.ms = performance.now() - from; return; }
  g.drawImage(c.cv, a - w / 2, b - hh * foot, w, hh);
}
const VX = () => root.VillageExtras;
function built(id, state, a, b, z, o, live) {
  const n = o.step || 0, all = (x, a, b) => { if (n && VX()) VX().workBehind(x, id, n, a, b, z, G.calm ? 0 : o.t); raw(x, id, state, a, b, z, o); if (n && VX()) VX().work(x, id, n, a, b, z, G.calm ? 0 : o.t); };
  if (live) return all(g, a, b);
  kept(id, [state, o.paint, o.lit, n].join(), a, b, Math.ceil(z * (n ? 2.2 : 1.8)), Math.ceil(z * 2), .85, o.t, all);
}
// A slow phone would find every building due at once, every time, and get slower still. So the longest waiting go first, until a sixtieth of a second is a third spent.
function queue() { const t = T(), due = Object.values(shots).filter(c => c.at >= 0 && t - c.at > .08 + c.n % 5 * .008).sort((a, b) => a.at - b.at); let ms = 0; wait = null; for (const c of due) if ((ms += c.ms || 0) > 5 && c !== due[0]) (wait = wait || new Set()).add(c); }
function frame() {
  raf = requestAnimationFrame(frame); if (document.hidden || el.querySelector('.bg-bag')) return; // the bag covers everything
  known = null; known = prog(); if (root.Art) root.Art.spent = 0; queue(); try { everything(); } finally { known = wait = null; }
}
function everything() {
  const r = Math.min(2, devicePixelRatio || 1), t = T(), s = S(), p = prog();
  if (sheet && !loop) { if (frame.skip = !frame.skip) return; }
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(ground, 0, 0, W, H);
  { const x = g;
  if (R.has(S(), prog(), 'rainbow')) { x.save(); x.lineWidth = 4 * scaleOf(); x.globalAlpha = .34; ['#E2503F', '#FFBC62', '#FFE08A', '#8DC98A', '#6FB7D9', '#A98AD6'].forEach((c, i) => { x.strokeStyle = c; x.beginPath(); x.ellipse(px(.5), H * .34, XW * .33 - i * 4 * scaleOf(), H * .27 - i * 4 * scaleOf(), 0, Math.PI, 2 * Math.PI); x.stroke(); }); x.restore(); } }
  if (eve && !night) { g.fillStyle = `rgba(14,20,58,${.42 * (still() ? 1 : Math.min(1, (t - eve.at) / 1.2))})`; g.fillRect(0, 0, W, H); }
  live(t); const list = [], lit = R.lanterns(s); if (lit) lights(g, t, lit); R.homes(s).map(o => { const c = R.coat(s, o.id); return c ? { ...o, wall: c[0], roof: c[1] } : o; }).forEach((o, i) => { if (!staged.has('home-' + o.id)) list.push([o.y, () => cottage(g, o, px(o.x), o.y * H, scaleOf() * (o.y < .3 ? .8 : .98), t, i, pressed.id === 'home-' + o.id && t < pressed.until)]); });
  for (const l of D.LOTS) list.push([l.y, () => {
    let state = staged.has(l.id) ? 'plot' : R.lot(s, p, l.id), [x, y] = pos(l), z = size(l), id = l.id === 'mill' ? R.millKind(s) : l.id === 'forge' && state === 'personal' ? 'workshop' : l.id;
    if (staged.has(l.id) && l.id === 'forge') state = 'ruined';
    if (state === 'plot') return plot(g, x, y, z);
    const born = pops[l.id] ? t - pops[l.id] : 9; if (born < .5 && !G.calm) z *= 1 + Math.sin(born / .5 * Math.PI) * .22;
    const paintJob = l.id === 'inn' && R.by(D.PAINT, V().look.paint) || {}, o = { t, paint: V().look.paint, wall: paintJob.wall, roof: paintJob.roof, lit: Math.min(4, p.ch), step: R.steps(s, l.id) };
    built(id, state, x, y, z, o, born < .5);
    if (l.id === 'pool' && !staged.has('ducks')) swim(t);
    if (l.id === 'garden') for (let i = 0; i < R.beds(s, p); i++) { const b = V().beds[i], bx = x + (i < 3 ? (i - 1) * z * .28 : R.beds(s, p) > 4 ? (i - 3.5) * z * .28 : 0), by = y - z * (i < 3 ? .2 : .44); if (b) { if (R.ripe(s, i)) drawItem(g, b.seed, bx, by - 6 + (G.calm ? 0 : Math.sin(t * 3 + i) * 2), z * .3); else { g.strokeStyle = '#3F7A4A'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, by + 4); g.lineTo(bx, by - 5); g.moveTo(bx, by - 1); g.lineTo(bx - 5, by - 7); g.moveTo(bx, by - 2); g.lineTo(bx + 5, by - 8); g.stroke(); } } }
  }]);
  if (G.yard && !young(4)) list.push([D.YARD.y, () => paddock(g, px(D.YARD.x), D.YARD.y * H, scaleOf(), t)]);
  for (const w of walkers) list.push([w.id === 'owl' ? .616 : w.y, () => { const [x, y, f, go] = spotOf(w, t); if (w.id === 'knight') seatFor(g, x, y, scaleOf()); const z = (w.s || 36) * scaleOf() * (w.unit === 'owlet' ? .8 : 1); (root.Art.folk || root.Art.unit)(g, bird(w.unit), x, y, z, { who: w.who || 'v-' + w.id, life: lifeOf(w, t), pose: pressed.id === w.id && t < pressed.until ? 'happy' : go ? 'walk' : 'idle', p: 0, face: f, t: t + w.i }); if (eve) wrapped(w, x, y, z); }]);
  for (const m of R.marks(s)) if (!staged.has(m.id)) list.push([m.y, () => mark(g, m.id, px(m.x), m.y * H, scaleOf(), t)]);
  if (bakery() && !staged.has('mill')) list.push([.82, () => { const k = Math.sin(t * .22), z = 62 * scaleOf(), x = px(.375) + (G.calm ? 0 : k * 6), y = H * .82 - (G.calm ? 0 : Math.abs(Math.sin(t * 2.2)) * 3 * Math.abs(Math.cos(t * .22))); built('bakery', 'active', x, y, z, { t }); }]);
  if (VX()) for (const o of R.standing(s)) if (!staged.has('orn-' + o.is)) list.push([o.y, () => { const k = scaleOf(), z = 78 * k; kept('orn-' + o.is, '', px(o.x), o.y * H, Math.ceil(z), Math.ceil(z), .9, t, (x, a, b) => VX().ornament(x, o.is, a, b, k * .95, G.calm ? 0 : t)); }]);
  // The lantern string hangs behind the houses, so its wire never crosses a shop front.
  if (V().look.lanterns) { const k = scaleOf(); g.save(); g.lineWidth = 2; g.strokeStyle = 'rgba(20,46,48,.45)'; strung(g, H * .66, 9 * k, (a, b, i) => { const f = .8 + .2 * Math.sin(t * 3 + i); g.fillStyle = `rgba(255,205,110,${.25 * f})`; g.beginPath(); g.arc(a, b + 7 * k, 15 * k, 0, 7); g.fill(); g.fillStyle = '#FFD98A'; g.beginPath(); g.ellipse(a, b + 7 * k, 5 * k, 6.5 * k, 0, 0, 7); g.fill(); g.stroke(); }); g.restore(); }
  list.sort((a, b) => a[0] - b[0]).forEach(z => z[1]()); decor(g, t);
  // The village warms up as the Hearthstone does.
  const w = R.warmth(s, p), cold = root.Art.village ? 0 : p.n ? Math.max(0, .26 - w.count * .03) : .4; if (cold) { g.fillStyle = `rgba(70,92,104,${cold})`; g.fillRect(0, 0, W, H); }
  if (R.has(s, p, 'fireflies') && !G.calm) for (let i = 0; i < 16; i++) { const a = px(.5 + .46 * Math.sin(t * .13 * (1 + i % 3) + i * 2.4)), b = H * (.6 + .2 * Math.sin(t * .19 + i * 1.7)); g.fillStyle = `rgba(255,226,130,${.35 + .35 * Math.sin(t * 2 + i * 3)})`; g.beginPath(); g.arc(a, b, 3.2, 0, 7); g.fill(); }
  sparks = sparks.filter(k => t - k.at < k.life); for (const k of sparks) { const u = (t - k.at) / k.life; g.globalAlpha = 1 - u; g.fillStyle = k.c; g.beginPath(); g.arc(k.x + k.vx * u, k.y + k.vy * u + 60 * u * u, 4.5 * (1 - u * .5), 0, 7); g.fill(); } g.globalAlpha = 1;
  if (eve && !night) festivity(t);
  if (basketed && !night && !ui.news && !sheet && t > .4) { const [x, y] = pos(D.LOTS[0]); say(basketed, x, y - size(D.LOTS[0]) * .5); basketed = ''; }
  if (touched) { const u = (t - touched.at) / .45; if (u >= 1) touched = null; else { g.globalAlpha = .7 * (1 - u); g.strokeStyle = '#FFF3D7'; g.lineWidth = 3; g.beginPath(); g.ellipse(touched.x, touched.y, still() ? 16 : 7 + u * 17, still() ? 9 : 4 + u * 10, 0, 0, 7); g.stroke(); g.globalAlpha = 1; } }
  if (night) feast(t); if (loop) loop(t);
}
// The stand-in building is a brown box; ours is nicer until the painted ones arrive.
const real = () => !/s \* \.4, y - s \* \.6/.test(root.Art.building.toString());
const COL = ['#FFBC62', '#FFF3D7', '#A8D29D', '#9FD6DD'];
function burst(x, y, n) { if (still()) return; const at = T(); for (let i = 0; i < n; i++) { const a = i * 2.4, v = 40 + i % 5 * 18; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, at, life: .8 + i % 4 * .15, c: COL[i % 4] }); } }

// ---- the frame round the view
let ui = {};
let baked = -1, basketed = '', touched = null, purse_ = null;
function dress() {
  turnOut();
  const s = S(), p = prog(), v = V(), w = R.warmth(s, p), all = R.aims(s, p), first = !young() && (v.intro || 0) < 2 && (s.outings || 0) < 6, hot = first ? [] : [...new Set(all.filter(a => a.ready && !/^Improve /.test(a.text)).map(a => a.go))], ready = go => !young() && hot.indexOf(go) >= 0 && (hot.indexOf(go) < 2 || go === 'camp');
  ui.purse.replaceChildren(h('i', { cls: 'vl-dot' }), String(s.buttons || 0)); { const n = s.buttons || 0, by = purse_ == null ? 0 : n - purse_; purse_ = n; if (by) { ui.purse.dataset.by = (by > 0 ? '+' : '−') + Math.abs(by); mark_(ui.purse, by > 0 ? 'vl-more' : 'vl-less', 1500); } } ui.purse.setAttribute('aria-label', (s.buttons || 0) + ' buttons'); if (R.richer(s, prog())) ui.purse.append(h('em', { 'aria-label': 'something you can have' }, '!'));
  ui.warm.replaceChildren(h('span', {}, !w.next ? 'As warm as it gets' : w.next.where && !R.open(s, p, w.next.where) ? 'The Hearth is warming' : (W < 700 ? '' : 'Soon: ') + w.next.short), h('i', {}, h('b', { css: 'width:' + (w.next ? 100 * (w.count - w.from) / (w.next.at - w.from) : 100) + '%' })));
  ui.lots.replaceChildren(...D.LOTS.map(l => {
    const isOpen = R.open(s, p, l.id) && !staged.has(l.id), [x, y] = pos(l), z = size(l), name = l.id === 'mill' && isOpen ? (R.millKind(s) === 'school' ? 'Rescue school' : 'Bathhouse') : l.id === 'forge' && s.heroes.includes('brass') ? 'Workshop' : l.name;
    return btn('vl-lot ' + l.id + (isOpen || l.id === 'inn' ? '' : ' shut'), [h('span', {}, l.id === 'inn' || isOpen ? name : l.sign), isOpen && l.id !== 'inn' && ready(l.id) ? h('em', { 'aria-label': 'something to do' }, '!') : null], e => { if (l.id !== 'pool' || !isOpen || !quack(e)) visit(l, isOpen); }, { css: `left:${x}px;top:${y}px;width:${z}px;height:${Math.max(52, z * .82)}px;--under:${H - y}px` });
  }));
  if (G.yard && !young(4)) { const k = scaleOf(); ui.lots.append(btn('vl-lot yard', h('span', {}, 'Practice yard'), yard, { css: `left:${px(D.YARD.x)}px;top:${D.YARD.y * H}px;width:${Math.max(56, 92 * k)}px;height:${Math.max(52, 56 * k)}px` })); }
  if (eve) { const k = scaleOf(), z = Math.max(50, 58 * k); ui.lots.append(btn('vl-lot rack', [pic(Math.round(50 * k), rack), h('span', {}, D.NEWYEAR.light)], () => { if (!arranging) firework(px(RACK.x), RACK.y * H - 30 * k, true); }, { css: `left:${px(RACK.x)}px;top:${RACK.y * H}px;width:${z}px;height:${z}px;--under:${H - RACK.y * H}px` })); }
  if (bakery() && !staged.has('mill')) { const k = scaleOf(); ui.lots.append(btn('vl-lot bakery', '', () => { play('door'); baked++; say(D.OPENED.bakery[baked % 3], px(.375), H * .82 - 56 * k); }, { 'aria-label': 'The bakery', css: `left:${px(.375)}px;top:${H * .82}px;width:${Math.max(48, 54 * k)}px;height:${Math.max(48, 50 * k)}px` })); }
  const offer_ = offered(), pressing = offer_ && !offer_.done && all.find(a => a.ready && (a.who || /^(Someone wants|The caravan|Hand in)| can come home$/.test(a.text))), aim = pressing || all.find(a => a.ready) || all[0]; ui.aim.hidden = !aim || (v.intro || 0) < 2;
  if (offer_ && !offer_.done && !pressing) { ui.aim.hidden = (v.intro || 0) < 2; ui.aim.className = 'vl-aim ask'; ui.aim.replaceChildren(h('b', {}, inviting(offer_)), h('small', {}, 'Go')); ui.aim.onclick = () => accept(offer_); }
  else if (aim) { ui.aim.className = 'vl-aim'; ui.aim.replaceChildren(h('b', {}, aim.text), h('small', {}, aim.ready ? 'Go' : aim.have + ' of ' + aim.need)); ui.aim.onclick = () => { play('tap'); if (aim.who) return bag(aim.who); go(/^Hand in/.test(aim.text) ? 'jobs' : aim.go); point(aim.text); }; }
  ui.camp.replaceChildren('Campfire', ready('camp') ? h('em', {}, '!') : ''); ui.forge.replaceChildren(s.heroes.includes('brass') ? 'Workshop' : 'Forge', ready('forge') ? h('em', {}, '!') : ''); ui.forge.hidden = !R.forgeLit(s) || staged.has('forge');
  ui.bag.replaceChildren('Bag', !young(2) && (hot.includes('bag') || (L && L.ready(s).owed > 0) || (L && L.newSkill && (s.heroes || []).some(x => L.newSkill(s, x))) || (root.Styles && root.Styles.fresh(s))) ? h('em', {}, '!') : ''); { const q = waits(); ui.go.replaceChildren('Set off', q ? h('small', {}, q.quest.name) : downAgain() ? h('small', {}, 'Deep Wood') : '', ''); }
  // The first two visits show only what is useful yet, and point at one thing at a time: supper, a card that is owed, the free job at the forge, then the road.
  const busy_ = ui.news || ui.foot.style.visibility === 'hidden', early = young(); el.firstChild.classList.toggle('young', early || W < 700); el.firstChild.classList.toggle('slim', W < 700); ui.warm.hidden = young(4); ui.camp.hidden = early; ui.bag.hidden = young(2); if (early) ui.forge.hidden = true;
  if (early) {
    const at = busy_ ? '' : nextStep(s, v), [text, on] = { inn: ['Cook something for the road', () => go('inn')], card: ['Pick a new card', learnCard], forge: ['Make something better, for free', () => go('forge')], go: newly() && hungry(v) && ['Cook something for the road', () => go('inn')] }[at] || [];
    for (const id of ['inn', 'forge']) { const e = ui.lots.querySelector('.' + id); if (e) e.classList.toggle('vl-point', at === id); } ui.go.classList.toggle('vl-point', at === 'go'); ui.go.classList.toggle('later', at !== 'go'); ui.aim.hidden = !text; if (text) { ui.aim.className = at === 'go' ? 'vl-aim' : 'vl-aim ready'; ui.aim.replaceChildren(h('b', {}, text), h('small', {}, 'Go')); ui.aim.onclick = () => { play('tap'); on(); }; } return;
  }
  const step = v.intro || 0, busy = ui.news || ui.foot.style.visibility === 'hidden'; ui.go.classList.toggle('later', first && !busy && step === 0); { const inn = ui.lots.querySelector('.inn'); if (inn) inn.classList.toggle('vl-point', !busy && first && step === 0); } if (busy) ui.aim.hidden = true; else if (step === 0) { ui.aim.hidden = false; ui.aim.className = 'vl-aim' + (first ? ' ready' : ''); ui.aim.replaceChildren(h('b', {}, 'Cook something for the road'), h('small', {}, 'Go')); ui.aim.onclick = () => { play('tap'); go('inn'); }; if (!busy && Object.values(v.bag).reduce((a, n) => a + n, 0) < 2) ui.aim.hidden = true; } ui.go.classList.toggle('vl-point', !busy && step === 1);
}
// After the ending: tonight's small thing. The rule chooses it; this says it and does it.
const older = () => (V().tales || []).filter(t => t !== V().tale);
const offered = () => !R.ended(S()) ? null : R.tonight(S(), prog(), { tale: older().slice(0, 12).map((t, i) => i > 1 && told(t).length ? i : -1).filter(i => i >= 0).reverse(), /* the oldest first, and never one of the last two */ yard: !!G.yard, fair: fairOpen(), guardian: typeof G.remember === 'function', photo: photos().length > 0 });
const caller = () => { const t = offered(); return t && t.id === 'visitor' ? t.what : ''; };
const inviting = t => { const who = t.id === 'visitor' ? R.by(D.HOMES, t.what).name : t.id === 'letter' ? (R.letters(S()).find(m => m.id === t.what) || {}).from : D.TROPHY[t.what], says = D.TONIGHT[t.id]; return says.replace('{who}', (who || '').replace(/^The /, says.startsWith('{who}') ? 'The ' : 'the ')); };
function accept(t) {
  if (night || ui.news) return; play('tap'); t.done = true; const s = S(), id = t.what; if (talk) hush();
  const does = {
    visitor() { const w = person_('guest'); if (!w) return; w.path = []; w.wait = T() + 8; const [x, y] = spotOf(w, T()), line = D.CALLERS[id]; pressed = { ...pressed, id: 'guest', until: T() + 6 }; play('chime'); burst(x, y - 20, 14); say(line, x, y - 44 * scaleOf()); speak(ui.say, line, x, y); },
    supper() { evening(id, true); }, tale() { const now = V().tale; parade([{ kind: 'tale', t: older()[id] }]); if (now) V().tale = now; /* tonight's own story still keeps its place */ }, letter() { const m = R.letters(s).find(m => m.id === id); parade([{ kind: 'letter', id, is: ((V().letters.got.find(g => g.id === id)) || {}).is, m }]); },
    treat() { const r = R.treat(s, id); if (r) { play('memory'); supper(r); } }, fish: () => go('pool'), photo() { shown = photos().length ? (s.outings || 0) % photos().length : 0; inn('photos'); }, fireworks() { away = false; again = s.outings || 0; play('memory'); dress(); },
    yard: () => yard(), fair() { G.commit(); G.festival(); }, guardian() { G.commit(); G.remember(id); },
  };
  G.commit(); dress(); does[t.id](); G.commit();
}
const nextStep = (s, v) => L && Bag && L.ready(s).owed > 0 ? 'card' : !young(2) && R.forgeLit(s) && !staged.has('forge') && forgeGift() && R.improvable(s) ? 'forge' : !newly() && hungry(v) ? 'inn' : 'go', hungry = v => !v.intro && Object.values(v.bag).reduce((a, n) => a + n, 0) > 1;
const newly = () => (S().outings || 0) === 1;
function earned() { if (!newly() || !L || !Bag || !(L.ready(S()).owed > 0)) return; const home = el.firstChild; setTimeout(() => { if (home.isConnected && el.firstChild === home && !sheet && !night && !ui.news && !el.querySelector('.bg-level') && L.ready(S()).owed > 0) learnCard(); }, 700); }
// With one story to go to and nobody to leave behind, "Set off" means it. The notice board is still there to be read.
const onlyRoad = () => { const s = S(), q = young() && s.heroes.length <= 3 ? G.quests().filter(q => q.state === 'open') : []; return q.length === 1 ? q[0].quest : null; };
const waits = () => G.quests().find(q => q.state === 'open' && !q.quest.optional && !q.quest.expedition);
function setOff() { const q = onlyRoad(), s = S(), v = V(); picked = null; if (!q) return board(waits() ? undefined : downAgain()); if (v.intro === 1) v.intro = 2; s.party = s.heroes.slice(); G.commit(); shutQuiet(); G.start(q.id); }
function learnCard() { Bag.level(el, G, p => { G.commit(); dress(); if (p && L.ready(S()).owed > 0) learnCard(); }, (s => (s.party || s.heroes)[0])(S())); }
// Which building a sheet is about, so the scene can slide it into the part still showing.
let focus = '';
// The strip at the top names one thing, so what it opens starts at that thing.
function point(text) {
  if (!sheet) return; const name = text.replace(/^Improve | can come home$/g, ''), hit = /^Hand in/.test(text) ? sheet.querySelector('.vl-body .buy.gold') : [...sheet.querySelectorAll('.vl-card h3')].find(e => e.textContent.startsWith(name)); if (hit) seek(hit.closest('.vl-card'));
}
function seek(row) { const box = row.closest('.vl-side') || row.closest('.vl-body'); box.scrollTop += row.getBoundingClientRect().top - box.getBoundingClientRect().top - 8; row.classList.add('vl-here'); }
// Somebody whose last outing was the Deep Wood finds the notice board open at it, so going again is two taps.
const downAgain = () => (S().last || {}).k === 'deep' && deepOpen() && !young() ? 'deep' : undefined;
function go(id) { if (id === 'jobs') return board('jobs'); if (id === 'board') { focus = id; return board(downAgain()); } if (id === 'green') return arrange(true); focus = { camp: 'inn', bag: '' }[id] ?? id; ({ camp, bag, forge, board, garden, pool, sanctuary, archive, market, mill, inn, kiln }[id] || board)(); }
let settling = 0; // a sheet that shut itself leaves a finger on its way to where the next button was
function visit(l, isOpen) {
  if (arranging || performance.now() < settling) return;
  if (l.id === 'inn') { focus = 'inn'; return inn(); }
  if (!isOpen) { const [x, y] = pos(l); return y - size(l) * .6 < 150 ? say(l.soon, x, y + 24, true) : say(l.soon, x, y - size(l) * .6); }
  go(l.id);
}
// A bubble with its tail over whoever is speaking, kept inside the view.
function float(e, text, x, y, under) { e.classList.toggle('under', !!under); e.textContent = text; e.hidden = false; const left = Math.max(X0 + 100, Math.min(X0 + XW - 85, x)); e.style.left = left + 'px'; e.style.top = (under ? y : Math.max(118, y)) + 'px'; e.style.setProperty('--tail', Math.max(-80, Math.min(80, x - left)) + 'px'); }
function say(text, x, y, under) { if (talk) hush(); float(ui.say, text, x, y, under); clearTimeout(said); said = setTimeout(() => { ui.say.hidden = true; }, reading(text, 2.8) * 1000); }
function poke(e) {
  const b = view.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, t = T();
  if (arranging) return paintHouse(x, y);
  if (Math.abs(px(.605) - x) < 24 && y < H * .665 + 8 && y > H * .665 - 44 * scaleOf()) return young() ? say('An old stone, slightly warm.', px(.605), H * .665 - 44 * scaleOf()) : camp('stone');
  const orn = VX() && R.standing(S()).find(o => Math.hypot(px(o.x) - x, o.y * H - 18 * scaleOf() - y) < 28); if (orn) { play('pick'); return say(R.by(D.ORNAMENTS, orn.is).line, px(orn.x), orn.y * H - 46 * scaleOf()); }
  const mk = R.marks(S()).find(m => !staged.has(m.id) && Math.hypot(px(m.x) - x, m.y * H - 14 - y) < 26); if (mk) { play('pick'); return say(mk.line, px(mk.x), mk.y * H - 40); }
  const near = R.homes(S()).filter(o => !staged.has('home-' + o.id)).map(o => [Math.hypot(px(o.x) - x, o.y * H - 13 * scaleOf() - y), o]).sort((m, n) => m[0] - n[0])[0]; if (near && near[0] < 24) { const o = near[1]; pressed = { ...pressed, id: 'home-' + o.id, until: t + reading(o.line, 2.8) }; play('door'); return say(o.line, px(o.x), o.y * H + 12, true); }
  const w = walkers.map(k => { const [a, c] = spotOf(k, t); return [Math.hypot(a - x, c - 20 - y), k, a, c]; }).sort((m, n) => m[0] - n[0])[0]; if (!w || w[0] > 34) { if (eve && firework(x, y)) return; play('step'); touched = { x, y, at: t }; return; }
  const who = w[1]; pressed = { id: who.id, until: t + 1.2, n: (pressed.n || 0) + 1 }; play('pick'); ui.say.hidden = true;
  if (eve && !eve.told[who.id] && D.NEWYEAR.say[who.id]) { eve.told[who.id] = true; if (talk) hush(); if (!who.still) { who.path = []; who.wait = Math.max(who.wait || 0, t + 4); } const line = D.NEWYEAR.say[who.id]; say(line, w[2], w[3] - 44 * scaleOf()); return speak(ui.say, line, w[2], w[3]); }
  // Something new to say comes first, and whoever it was meant for answers. After that, their own few lines.
  const c = !who.still && !G.calm && R.chats(S(), prog(), walkingFolk().map(k => k.id), dressed()).find(k => k.say[0][0] === who.id && k.rank < 3); if (c && !(talk && talk.line >= 0)) return meet(c, true);
  if (talk && talk.who.includes(who)) return; who.wait = Math.max(who.wait || 0, t + 3); if (!who.still) who.path = []; const calm = R.by(D.CALMED, who.id), pet = R.by(D.CREATURES, who.id), lines = who.id === 'guest' ? [D.CALLERS[caller()]] : who.id === 'knight' ? D.KNIGHT.say : calm ? calm.say : D.LINES[who.id] || (pet && [pet.met]); if (lines) { say(lines[pressed.n % lines.length], w[2], w[3] - 44 * scaleOf()); speak(ui.say, lines[pressed.n % lines.length], w[2], w[3]); }
}

// ---- sheets
function slide() { const l = sheet && D.LOTS.find(x => x.id === focus), room = l ? sheet.lastChild.offsetLeft : 0, by = l ? Math.max(0, Math.min(W - room, pos(l)[0] - room / 2)) : 0; for (const e of [view, ui.lots]) e.style.transform = by ? `translateX(${-Math.round(by)}px)` : ''; }
let places = []; // the pages gone through to get here and how far down each was, until the sheet is put away
function shut() { if (!sheet) return; const box = sheet.querySelector('.vl-sheet'); const down = box ? [...box.querySelectorAll('.vl-body,.vl-side,.vl-tabs,.vl-faces')].map(e => [e, e.scrollTop, e.scrollLeft]) : []; sheet.remove(); places = []; if (box && !still()) { box.className = box.className.replace('vl-sheet', 'vl-gone'); box.inert = true; box.addEventListener('click', e => e.stopImmediatePropagation(), true); box.removeAttribute('role'); box.setAttribute('aria-hidden', 'true'); box.style.animation = ''; el.firstChild.append(box); for (const [e, y, x] of down) { e.scrollTop = y; e.scrollLeft = x; } setTimeout(() => box.remove(), 290); } sheet = null; loop = null; focus = ''; slide(); G.commit(); dress(); gather(); }
// wide: two columns side by side, for a picture and what to do about it.
function open(title, sub, fill, tabs, tab, wide) {
  for (const e of el.querySelectorAll('.vl-gone')) e.remove(); const key = title + '|' + tab, from = sheet && sheet.dataset.title + '|' + sheet.dataset.tab, was = !!sheet, faces = from === key ? [...sheet.querySelectorAll('.vl-faces,.vl-tabs')].map(e => e.scrollLeft) : []; let keep = 0; if (!was) places = []; else { const now = (sheet.querySelector('.vl-side') || sheet.querySelector('.vl-body')).scrollTop, i = places.findIndex(x => x[0] === key); if (from === key) keep = now; else if (i >= 0) { keep = places[i][1]; places.length = i; } else places.push([from, now]); } loop = null; ui.say.hidden = true; if (talk) hush(); if (sheet) sheet.remove(); else play('door');
  const tabRow = tabs && h('div', { cls: 'vl-tabs' }, tabs.map(([id, name, f, dot]) => btn('', dot ? [name, h('i', { cls: 'vl-new' })] : name, f, { 'aria-pressed': String(id === tab) })));
  const body = h('div', { cls: 'vl-body' + (was && from !== key ? ' turn' : '') }), box = h('div', { cls: 'vl-sheet' + (wide ? ' wide' : ''), role: 'dialog', 'aria-label': title }, h('div', { cls: 'vl-head' }, h('div', {}, h('h2', {}, title), sub && h('p', {}, sub)), wide && tabRow, btn('vl-close', '✕', shut, { 'aria-label': 'Back to the village' })), !wide && tabRow, body);
  if (was) box.style.animation = 'none';
  sheet = h('div', { css: 'position:absolute;inset:0' }, btn('vl-shade', '', shut, { 'aria-label': 'Close' }), box); sheet.dataset.title = title; sheet.dataset.tab = String(tab); el.firstChild.append(sheet); body.append(...[wide && hint[1] && hint[0] === tab && h('p', { cls: 'vl-first' }, hint[1]), fill(body)].flat().filter(Boolean)); (body.querySelector('.vl-side') || body).scrollTop = keep; if (faces.length) sheet.querySelectorAll('.vl-faces,.vl-tabs').forEach((e, i) => { e.scrollLeft = faces[i] || 0; }); slide(); G.commit(); dress();
}
const two = (left, right) => h('div', { cls: 'vl-two' }, h('div', { cls: 'vl-main-pic' }, left), h('div', { cls: 'vl-side' }, right));
const card = (o, ...right) => h(o.on ? 'button' : 'div', { cls: 'vl-card ' + (o.cls || ''), ...(o.on ? { type: 'button', on: e => { play('tap'); hit = e.currentTarget; o.on(); } } : {}) }, o.pic || null, h('div', {}, h('h3', {}, o.name), o.text && h('p', {}, o.text), o.more || null), ...right);
const sofar = () => window.Books && G.stories ? card({ on: () => { shutQuiet(); G.commit(); G.stories(); }, name: 'Read the story so far', text: 'With pictures, and somebody to read it to you.' }) : null;
const label = t => h('p', { cls: 'vl-label' }, t);
const bagText = b => Object.entries(b).map(([k, n]) => n + ' ' + D.ITEMS[k][0].toLowerCase()).join(', ');
const needs = n => h('p', {}, Object.entries(n).map(([k, x]) => D.ITEMS[k][0] + ' ' + Math.min(x, V().bag[k] || 0) + ' of ' + x).join(', '));
const dear = n => 'That’s ' + n + ' buttons. You’re ' + (n - (S().buttons || 0)) + ' short.';
function buy(key, n, then) { if ((S().buttons || 0) < n || G.spend(key, n) === false) return nope(dear(n)); play('button'); then(); G.commit(); }

// The bag opens over the village. Cards can be handed back here, by the fire.
function bag(hero, tab, then) { if (!Bag) return; if (!hero && !tab) { const it = R.better(S()); if (it) hero = L.best(S(), it).hero; } Bag.open(el, G, { hero, home: true, tab, yard: G.yard && yard, done: () => { G.commit(); dress(); if (then) then(); } }); }
function yard() { if (ui.news || night || !G.yard) return; shutQuiet(); G.commit(); G.yard(); }
const gear = (it, size) => Bag ? Bag.icon(it, size) : null;

// Campfire
function camp(tab) {
  const s = S(), v = V(), p = prog(); if (!v.intro) v.intro = 1; const t = R.talkNow(s);
  const tabs = [['talk', 'Fireside', () => camp('talk'), !!t], ['duo', 'Duo moves', () => camp('duo')], ['wall', 'Trophies', () => camp('wall')], ['stone', 'Hearth', () => camp('stone')], ['pages', 'Torn pages', () => camp('pages')]]; tab = tab || 'talk';
  open('The campfire', { talk: '', duo: 'One for each pair, on the glowing button.', wall: 'Everyone you’ve calmed.', stone: 'Every first time warms the stone.', pages: 'Old stories, a piece at a time.' }[tab], () => ({
    talk: () => {
      const out = H < 330 && t ? [] : [h('div', { cls: 'vl-talk' }, (s.heroes || []).map(x => face(x, Math.min(H < 360 ? 50 : 76, 360 / s.heroes.length), 'happy')))];
      if (t) { const [a, b] = t.pair.split('+'); out.push(card({ pic: h('div', { cls: 'vl-talk' }, face(a, 44, 'calm'), face(b, 44, 'calm')), name: NAME[a] + ' and ' + NAME[b], text: ['They’ve gone quiet in a talkative way.', 'They’ve saved you a seat. It’s a log.', 'One of them has just said “Well, actually”.', 'They both stopped talking when you looked.', 'They’re sharing a blanket and a disagreement.'][D.TALKS.filter(x => (s.seen || {})[x.id]).length % 5] }), btn('vl-main', 'Sit with them', () => { R.talked(s); s.seen = s.seen || {}; s.seen[t.id] = true; reward(t.pair); G.commit(); G.scene(t.id, () => G.refresh()); })); }
      else out.push(h('p', { css: 'text-align:center;padding:14px' }, (s.heroes || []).length < 2 ? 'The fire is glad of the company.' : 'Everyone is comfortably silent.' + (R.talks(s).length ? ' They’ll have more to say after the next outing.' : R.quiet(s) ? ' ' + R.quiet(s).map(x => NAME[x]).join(' and ') + ' would talk more after another outing together.' : ''))); { const x = sofar(); if (x) out.push(x); }
      const old = D.TALKS.filter(x => (s.seen || {})[x.id]); if (old.length) out.push(label('Heard before'), ...old.map(x => card({ on: () => G.scene(x.id, () => G.refresh()), name: x.pair.split('+').map(k => NAME[k]).join(' and '), text: ((s.flags || {})['bond-' + x.pair] === 'rival') ? 'Friendly rivals' : 'Looking out for each other' }))); return out;
    },
    duo: () => { const mine = memories().filter(m => (s.memories || []).includes(m.id)); if (!mine.length) return h('p', {}, 'Two friends who solve something together remember how. It shows up here.');
      return mine.map(m => { const k = R.pairKey(...m.pair), on = (s.equipped || {})[k] === m.id; return card({ cls: on ? 'on' : '', pic: h('div', { cls: 'vl-talk' }, face(m.pair[0], 40), face(m.pair[1], 40)), name: m.name, text: m.text, more: m.home && h('p', { cls: 'plus' }, m.home) }, on ? h('b', {}, 'Ready') : btn('buy', 'Use', () => { (s.equipped = s.equipped || {})[k] = m.id; play('duo'); camp('duo'); glad(m.name); })); }); },
    wall: () => { const list = R.guardians(s, p).map(x => x.id); if (!list.length) return h('p', {}, 'An empty wall and one very hopeful nail.'); return list.map(id => { const q = G.quests().find(x => (x.quest.steps || []).some(st => st.give && st.give.trophy === id)) || {}, q2 = q.quest || {}, c = D.CALMED.find(x => x.id === id), b = c && typeof G.remember === 'function'; return card({ pic: face(id + '-calm', 60, 'calm'), name: D.TROPHY[id] || q2.name || id, text: c ? c.say[0] : 'Carved by the party. Nobody admits to the ears.', more: bestTime(id) || (b && h('p', { cls: 'plus' }, 'Win it for a gold frame.')) }, b && btn('buy', 'Fight again', () => { shutQuiet(); G.commit(); G.remember(id); })); }); },
    stone: () => { const w = R.warmth(s, p), got = D.WARMTH.filter(x => x.at <= w.count).length; return [h('p', { css: 'margin-bottom:10px' }, w.count + ' firsts so far: outings, memories, suppers, fish, jobs and friends.'), ...[...D.WARMTH.slice(got, got + 2), ...D.WARMTH.slice(0, got).reverse()].map(x => card({ cls: x.at <= w.count ? 'on' : 'wash', name: x.name, text: x.at <= w.count ? x.say : (x.at - w.count) + ' more' }))]; },
    pages: () => [...R.legends(s, p).map(legend), ...found()] }[tab]()), tabs, tab);
}
const bestTime = id => { const n = ((S().best || {}).remember || {})[id]; return n ? h('p', { cls: 'plus' }, `Your best is ${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}.`) : null; };
const found = () => (S().pages || []).map(id => root.Content.pages[id]).filter(Boolean).map(x => card({ cls: 'on', name: x.title, text: x.text }));
const legend = l => card({ cls: l.done ? 'on' : '', name: l.done ? l.name : l.torn, text: l.done ? l.tale : [l.bits.filter(b => b.got).map(b => b.name).join(' · '), 'To find the rest: ' + l.bits.filter(b => !b.got).map(b => b.seek).join(', ') + '.'].filter(Boolean).join('. ') });
function reward(pair) { const s = S(), m = fireside().find(x => R.pairKey(...x.pair) === pair && !(s.memories || []).includes(x.id)); if (m) { G.give('camp:' + pair, { memory: m.id }); (s.equipped = s.equipped || {})[pair] = s.equipped[pair] || m.id; } }

// Forge: make what you wear better, or put a trick you have learned on it.
let trick = 0;
const words = (now, next) => { const N = { hp: 'health', power: 'hits', haste: 'faster hits', speed: 'faster feet', crit: 'big hits', armour: 'softer knocks', water: 'water', spark: 'sparks', frost: 'ice', fire: 'fire', push: 'shoves', cool: 'sooner skills', magnet: 'loot reach' }, f = (k, x) => k === 'hp' || k === 'power' ? Math.round(x) : Math.round(x * 100) + '%'; return Object.keys(now).filter(k => now[k] > 0 && next[k] !== now[k]).map(k => `${N[k]} ${f(k, now[k])} → ${f(k, next[k])}`).join(', '); };
function forge(hero) {
  const s = S(), free = forgeGift(); L.ready(s); hero = (s.heroes || []).includes(hero) ? hero : ((R.improvable(s) || {}).hero || s.heroes[0]); const on = L.SLOTS.map(k => L.worn(s, hero)[k]).filter(Boolean), tricks = young() ? [] : L.learned(s), one = on.find(x => x.uid === trick);
  open(s.heroes.includes('brass') ? 'Brass’s workshop' : 'The forge', free ? 'The first one is on the house.' : 'Make a favourite last longer.', () => {
    const out = [h('div', { cls: 'vl-faces' }, s.heroes.map(x => btn('', [face(x, 50), NAME[x]], () => { trick = 0; forge(x); }, { 'aria-pressed': String(x === hero) })))];
    if (one) { out.push(card({ cls: 'on', pic: gear(one, 52), name: one.name, text: one.knack ? 'Now: ' + L.KNACKS[one.knack].text : 'No trick yet.' }), label('Put a trick on it')); for (const k of tricks) { const same = one.knack === k; out.push(card({ cls: same ? 'on' : '', name: L.KNACKS[k].name, text: L.KNACKS[k].text }, same ? h('b', {}, 'On') : btn('buy' + (s.buttons >= L.fitCost(one) ? ' gold' : ''), price(L.fitCost(one)), () => { if (L.fitKnack(s, one.uid, k)) { play('build'); trick = 0; forge(hero); glad(one.name, 12); } else nope('That needs ' + L.fitCost(one) + ' buttons.'); }))); } out.push(btn('vl-main', 'Never mind', () => { trick = 0; forge(hero); })); return out; }
    if (!on.length) return [...out, h('p', { css: 'text-align:center;padding:14px' }, NAME[hero] + ' has nothing to work on yet.'), btn('vl-main', 'Look in the bag', () => { shut(); bag(hero); }), ...better('forge')];
    for (const it of on) { const full = (it.up || 0) >= 5, cost = R.forgePrice(s, L.upCost(it)), next = L.statsOf({ ...it, up: (it.up || 0) + 1 });
      out.push(card({ pic: gear(it, 52), name: it.name + (it.up ? ' +' + it.up : ''), text: full ? 'As good as it gets.' : words(it.stats, next), more: tricks.length && it.rarity > 0 && !it.storied ? btn('vl-link', it.knack ? 'Change its trick' : 'Add a trick', () => { trick = it.uid; forge(hero); }) : null }, full ? h('b', {}, '+5') : btn('buy' + (free || s.buttons >= cost ? ' gold' : ''), free ? 'Free' : price(cost), () => { if (L.improve(s, it.uid, free ? 0 : cost)) { if (free) V().giftUsed = true; else V().struck = s.outings || 0; play('build'); forge(hero); glad(it.name, 12); } else nope('That needs ' + cost + ' buttons.'); }))); }
    if (!tricks.length && !young()) out.push(h('p', { css: 'padding:4px 6px' }, 'Sell a Rare find from the bag and the forge learns its trick for good.')); if (!young()) out.push(...better('forge')); return out;
  });
}

// Other files can add a tab to the notice board or the inn: root.VillageMore = { board: [{ id, name, show(kit), dot(kit), fill(kit) }], inn: [...] }. fill gives nodes, as a body here does.
const kit = () => ({ G, R, D, L, S, V, T, W, H, low: H < 360, h, btn, card, two, label, price, pic, thing, face, gear, play, burst, person, place, inn, board, shut, dress });
const more = where => ((root.VillageMore || {})[where] || []).filter(t => { try { return !t.show || t.show(kit()); } catch (e) { console.error(e); return false; } });
const tabbed = l => l.filter(t => R.hasTab(S(), t[0]) || t[0] === 'wall' && photos().length).map(t => [t[0], t[1], t[2], t[3] || R.newTab(S(), t[0])]); let hint = ['', ''];
const hinted = tab => { const say = R.openTab(S(), tab); if (say || hint[0] !== tab) hint = [tab, say]; return hint[1]; };
const arrivals = () => R.arrive(S(), { board: [...(deepOpen() ? ['deep'] : []), ...more('board').map(t => t.id), ...(fairOpen() ? ['fair'] : [])], inn: [...more('inn').map(t => t.id), 'paint', 'wall'] });
const moreTabs = (where, go) => more(where).map(t => [t.id, t.name, () => go(t.id), !!t.dot && t.dot(kit())]), moreFill = (where, tab) => { const t = more(where).find(x => x.id === tab); return t && t.fill(kit()); };

// Notice board
const areasOf = q => (q.steps || []).filter(st => st.area && (!st.if || G.has(st.if))).map(st => root.Content.areas[st.area]).filter(Boolean);
function board(tab) {
  const s = S(), v = V(), p = prog(); if (v.intro === 1) v.intro = 2; tab = young() ? 'out' : tab || 'out'; const all = G.quests(), jobs = R.jobs(s, p);
  if ((tab === 'deep' && !deepOpen()) || (tab === 'fair' && !fairOpen()) || (!['out', 'deep', 'fair', 'jobs'].includes(tab) && !more('board').some(t => t.id === tab))) tab = 'out'; if (tab !== 'out') unswap(s);
  hinted(tab); open('Notice board', '', () => moreFill('board', tab) || (tab === 'deep' ? deep(s) : tab === 'fair' ? festival(s) : tab === 'jobs' ? (jobs.length ? h('div', { cls: W < 800 ? '' : 'vl-pairs' }, jobs.map(e => { const ok = R.jobReady(s, e); return card({ pic: face(e.who === 'owl' ? 'owlet' : e.who, 52), name: NAME[e.who], text: e.ask, more: e.dish ? null : needs(e.need) }, !ok ? h('span', { cls: 'vl-pay' }, ['Pays ', ...price(e.pay)]) : btn('buy gold', ['Hand in +', ...price(e.pay)], () => { if (!R.finishJob(s, e)) return nope(e.dish ? 'Cook it at the inn first.' : 'Not quite enough yet.'); G.give('job:' + e.id, { buttons: e.pay }); play('button'); tell(e.done); board('jobs'); })); })) : h('p', {}, p.n < 2 ? 'No jobs pinned up yet. Word hasn’t got round.' : 'All done. Somebody has drawn a moustache on the notice.')) : outings(all, s, p)),
    tabbed([['out', 'Outings', () => board('out')], ...(deepOpen() ? [['deep', 'Deep Wood', () => board('deep'), !(s.best || {}).deep]] : []), ...moreTabs('board', board), ...(fairOpen() ? [['fair', 'Festival', () => board('fair'), Object.values(R.fair(s)).every(x => x == null)]] : []), ...(jobs.length || tab === 'jobs' || p.n < 2 ? [['jobs', 'Jobs', () => board('jobs'), jobs.some(e => R.jobReady(s, e))]] : [])].filter(t => !young(4) || t[0] === 'out' || !young() && t[0] === 'jobs')).filter((t, i, all) => all.length > 1).map((t, i, all) => [t[0], t[1], t[2], t[3] && (R.newTab(S(), t[0]) || all.findIndex(o => o[3]) === i)]), tab, true);
}
let picked = null, joined = '', swapped = null; // whom the last outing looked at brought in, and in whose place
const unswap = s => { const i = swapped ? s.party.indexOf(swapped[0]) : -1; if (i >= 0 && !s.party.includes(swapped[1])) s.party[i] = swapped[1]; swapped = null; joined = ''; };
function outings(all, s, p) {
  const trip = q => !!q.quest.expedition, road = all.filter(q => !trip(q)), next = road.find(q => q.state === 'open' && !q.quest.optional) || road.find(q => q.state === 'open'), shown = (picked && all.find(q => q.quest.id === picked && q.state !== 'locked')) || next || road.filter(q => q.state === 'done').pop(); if (!shown) return h('p', {}, 'The road is quiet.');
  const ch = shown.quest.chapter, here = all.filter(q => q === shown || (q.quest.chapter === ch && !trip(q))), c = h('canvas', { cls: 'vl-map', role: 'img', 'aria-label': 'Map of the road' }), left = [], out = [], chapters = [...new Set(road.filter(q => q.state !== 'locked' || q === shown).map(q => q.quest.chapter))];
  const goTo = k => { const f = road.filter(q => q.quest.chapter === k && q.state !== 'locked'); picked = (f.find(q => q.state === 'open') || f[0]).quest.id; board(); const l = sheet.querySelector('.vl-side'); if (l) l.scrollTop = 0; }, at = chapters.indexOf(ch), PLACES = ['', 'Butterbank', 'Reedwater', 'Cinder Orchard', 'Underbough'], where = k => PLACES[k] || 'Beyond';
  const step = (d, sign) => { const k = chapters[at + d]; return btn('', [sign], () => goTo(k), { disabled: k == null, 'aria-label': k == null ? 'Nowhere further' : 'Go to ' + where(k) }); };
  if (chapters.length > 1) left.push(h('div', { cls: 'vl-step' }, step(-1, '‹'), h('b', {}, where(ch)), step(1, '›')));
  left.push(c); { const d = !young(4) && !shown.quest.own && fights(shown.quest) && dared(s, () => board()); if (d) left.push(d); } new ResizeObserver(() => map(c, here, shown)).observe(c);
  const extras = extraOf(shown.quest, s);
  const rest = here.filter(q => q !== shown && q.state === 'open'), trips = all.filter(q => trip(q) && q !== shown && q.state === 'open'), others = rest.length + trips.length;
  out.push(h('div', { cls: 'vl-title' }, h('h2', { css: 'font-size:23px' }, shown.quest.name), others ? btn('vl-more', others + ' more ↓', e => { const l = sheet.querySelector('.vl-go + .vl-label'); l.scrollIntoView({ block: 'start' }); }) : null), h('p', { cls: 'plus' }, [trip(shown) ? 'Expedition' : !shown.quest.optional ? shown.state === 'done' ? 'The main story, as it happened' : 'The main story' : shown.quest.prize ? '' : 'A side story', shown.quest.prize || ''].filter(Boolean).join('. ')), h('p', { cls: 'vl-blurb' }, shown.quest.blurb || ''), extras && (shown.state === 'done' || V().upgrades.telescope) ? card({ name: 'Still dark out there', text: extras }) : null);
  if (joined !== shown.quest.id) unswap(s); { const o = hostOf(shown.quest), i = s.party.findLastIndex(x => x !== s.lead); if (o && joined !== shown.quest.id && s.heroes.includes(o) && !s.party.includes(o) && s.party.length > 2 && i >= 0) { swapped = [o, s.party[i]]; s.party[i] = o; tell(NAME[o] + ' has to come. ' + NAME[swapped[1]] + ' stays at home.'); } joined = shown.quest.id; }
  out.push(...crew(s, () => board(), hostOf(shown.quest)));
  if (s.meal) out.push(h('p', { css: 'margin-bottom:10px' }, 'Well fed: ' + fed(s.meal)));
  const short = (s.heroes || []).length > 3 && s.party.length < 3;
  out.push(btn('vl-main vl-go', short ? 'Pick ' + (3 - s.party.length) + ' more' : shown.state === 'done' ? 'Go again' : 'Set off', () => { if (s.heroes.length <= 3) s.party = s.heroes.slice(); if (!young() && !shown.quest.own && fights(shown.quest)) R.takeDare(s, s.party); G.commit(); shutQuiet(); G.start(shown.quest.id); }, { disabled: short }));
  // Everything else worth doing, as rows that are easier to tap than the map: this road's other stories, then expeditions from anywhere.
  const row = q => card({ on: () => { picked = q.quest.id; play('pick'); board(); sheet.querySelector('.vl-side').scrollTop = 0; }, name: q.quest.name, text: q.quest.blurb || '', more: h('p', { cls: 'plus' }, q.quest.prize || (q.quest.optional ? 'A side story' : 'The main story')) });
  if (rest.length) out.push(label('Also on this road'), ...rest.map(row)); if (trips.length) out.push(label('Expeditions'), ...trips.map(row));
  return two(left, out.filter(Boolean));
}
const shutQuiet = () => { if (sheet) sheet.remove(); sheet = null; loop = null; };
const fed = m => 'everyone ' + D.BOOST[Object.keys(m.boost)[0]] + '.';
// What is still out there, so going back always has a reason.
// A dare needs somebody to fight, so an outing that is all talk doesn't offer one.
const fights = q => areasOf(q).some(a => Object.values(a.marks || {}).some(m => m.pack || m.elite || m.guardian));
function extraOf(q, s) { for (const a of areasOf(q)) { const marks = Object.entries(a.marks || {}), n = f => marks.filter(([k, m]) => f(m)).reduce((t, [k]) => t + (a.map || []).join('').split(k).length - 1, 0), got = (s.areas || {})[a.id] || {}, big = n(m => m.chest === 'big') - (got.opened || []).filter(x => /big/.test(String(x))).length, lamps = n(m => m.lantern) - (got.lit || []).length; if (lamps > 0 && got.lit) return lamps === 1 ? 'One lantern is still out.' : lamps + ' lanterns are still out.'; } return ''; }
function map(c, here, shown) {
  const w = c.clientWidth, hh = c.clientHeight, r = Math.min(3, devicePixelRatio || 1); if (!w) return; c.width = w * r; c.height = hh * r; const x = c.getContext('2d'); x.scale(r, r);
  x.fillStyle = '#C9D9A4'; x.fillRect(0, 0, w, hh); x.fillStyle = '#A9C78C'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(i * 53 % w, i * 71 % hh, 50, 24, .3, 0, 7); x.fill(); } x.strokeStyle = '#7DB7C4'; x.lineWidth = 13; x.beginPath(); x.moveTo(w * .86, 0); x.bezierCurveTo(w * .62, hh * .4, w * .98, hh * .6, w * .78, hh); x.stroke(); for (let i = 0; i < 20; i++) tree(x, (i * 97 + 20) % w, 26 + (i * 59) % (hh - 24), 15, i % 2 ? '#5E8F62' : '#74A56B');
  const at = q => [24 + (q.quest.map ? q.quest.map.x : q.quest.order / 6) * (w - 48), 26 + (q.quest.map ? q.quest.map.y : .5) * (hh - 52)]; const order = here.slice().sort((a, b) => a.quest.order - b.quest.order); x.setLineDash([3, 9]); x.lineCap = 'round'; x.lineWidth = 5; x.strokeStyle = '#7A5638'; x.beginPath(); const main = order.filter(q => !q.quest.optional); main.forEach((q, i) => { const [a, b] = at(q); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke();
  // Side stories hang off the nearest stop on the road.
  x.lineWidth = 3; x.setLineDash([1, 7]); for (const q of order) if (q.quest.optional && main.length) { const [a, b] = at(q), [c1, d1] = main.map(at).sort((m, n) => Math.hypot(m[0] - a, m[1] - b) - Math.hypot(n[0] - a, n[1] - b))[0]; x.beginPath(); x.moveTo(a, b); x.lineTo(c1, d1); x.stroke(); } x.setLineDash([]);
  for (const q of order.filter(q => q !== shown).concat(order.includes(shown) ? [shown] : [])) { const [a, b] = at(q), on = q === shown; x.lineWidth = 3; x.strokeStyle = '#142E30'; x.fillStyle = q.state === 'done' ? '#A8D29D' : q.state === 'open' ? '#FFBC62' : '#8FA08F'; x.beginPath(); x.arc(a, b, on ? 17 : q.quest.optional ? 10 : 14, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#142E30'; x.font = `700 ${on || !q.quest.optional ? 16 : 12}px Fraunces,serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q.state === 'done' ? '✓' : q.state === 'open' ? '!' : '?', a, b + 1); if (on) { x.beginPath(); x.arc(a, b, 23, 0, 7); x.lineWidth = 2.5; x.stroke(); } }
  c.onclick = e => { const bx = c.getBoundingClientRect(), a = e.clientX - bx.left, b = e.clientY - bx.top, q = order.map(z => [Math.hypot(at(z)[0] - a, at(z)[1] - b), z]).sort((m, n) => m[0] - n[0])[0]; if (q && q[0] < 40) { if (q[1].state === 'locked') tell('Not yet. The road there is asleep.'); else { picked = q[1].quest.id; play('pick'); board(); const l = sheet.querySelector('.vl-side'); if (l) l.scrollTop = 0; } } };
}

// The Deep Wood: goes on for as long as you do. The game says when it is open.
const deepOpen = () => { try { return !!(G.deepOpen && G.deepOpen()); } catch (e) { return false; } };
const hostOf = q => root.Present ? root.Present.host(q) : q.own; // the friend an outing is about always comes
const crew = (s, again, must) => { if ((s.heroes || []).length <= 3) return []; s.party = (s.party || []).filter(x => s.heroes.includes(x)).slice(0, 3); return [h('p', { cls: 'vl-label vl-ask' }, must && (s.heroes || []).includes(must) ? 'Who’s going? ' + NAME[must] + ', and two more.' : 'Who’s going? Pick three.'), h('div', { cls: 'vl-faces' }, s.heroes.map(x => btn('', [face(x, 46), NAME[x]], () => { const i = s.party.indexOf(x); if (x === must && i >= 0) return nope(NAME[x] + ' has to come. It’s about ' + NAME[x] + '.'); if (i >= 0) { if (s.party.length > 1) s.party.splice(i, 1); } else { if (s.party.length >= 3) { const i = s.party.findIndex(y => y !== must && y !== s.lead); s.party.splice(i < 0 ? 0 : i, 1); } s.party.push(x); } again(); }, { 'aria-pressed': String(s.party.includes(x)) }))), saved(s, again)]; };
// Saved parties: one tap goes with one. Saving and naming are in the bag.
function saved(s, again) {
  if (!L || !L.parties) return null; const all = L.parties(s), z = H < 360 ? 20 : 24, edit = () => { shutQuiet(); slide(); bag('', 'party', again); }; if (!all.some(Boolean)) return H < 330 ? null : btn('vl-link vl-keep', 'Save this party', edit);
  return h('div', { cls: 'vl-saved' }, all.map((p, i) => p && btn('', [h('span', {}, [p.lead, ...p.party.filter(x => x !== p.lead)].map(x => face(x, z))), p.name], () => { tell(L.partyNote(L.useParty(s, i), x => NAME[x]) || p.name + ' it is.'); G.commit(); again(); }, { 'aria-pressed': String(L.onParty(s, i)), 'aria-label': 'Go with ' + p.name })).filter(Boolean), btn('', '✎', edit, { cls: 'vl-edit', 'aria-label': 'Change saved parties' }));
}
// One small thing to try on the way. A tap turns it off or on, and the only prize is a scarf.
function dared(s, again) {
  const who = s.heroes.length <= 3 ? s.heroes : s.party, d = R.dare(s, who), v = V(); if (!d) return null; const on = !v.noDare, next = L.SCARVES[L.daresDone(s)], done = (s.dares || {})[d.id];
  return btn('vl-dare', [next && !done ? pic(H < 360 ? 30 : 38, (x, z) => scarfPic(x, next, z)) : d.hero ? face(d.hero, H < 360 ? 30 : 38, 'happy') : null, h('span', {}, h('b', {}, H < 360 && next && !done ? 'Dare, for a scarf' : 'Dare: ' + d.name), h('small', {}, d.text), next && !done ? h('small', { cls: 'win' }, 'Wins the ' + next.name.toLowerCase()) : null), h('i', { 'aria-hidden': 'true' }, on ? '✓' : '')].filter(Boolean), () => { v.noDare = on; again(); }, { 'aria-pressed': String(on), 'aria-label': 'Dare: ' + d.name + '. ' + d.text + (next && !done ? ' Wins the ' + next.name.toLowerCase() + '.' : '') });
}
const scarfPic = (x, s, z) => root.Bag.scarf(x, s, z);
// The festival is held whenever the player likes, and never by the calendar.
const fairOpen = () => typeof G.festival === 'function' && !!(S().flags || {})['quest-millrace'];
function festival(s) {
  const C = root.Content.festival || {}, got = R.fair(s), names = { skittles: 'Straw skittles', buns: 'Bun fight', cheese: 'Cheese rolling' }, any = Object.values(got).some(x => x != null);
  return two([h('div', { cls: 'vl-row vl-stall' }, (H < 310 ? [] : ['pumpkin', 'honey', 'carrot']).map(k => thing(k, H < 360 ? 40 : 54))), h('h3', { cls: 'vl-named' }, C.name || 'The village festival'), h('p', { cls: 'vl-told' }, C.intro || 'Whenever you like. Everybody’s always ready.'), btn('vl-main', 'Hold a festival', () => { shutQuiet(); G.commit(); G.festival(); }), btn('vl-main vl-eve', [pic(30, rack), h('span', {}, eve ? 'Put New Year away' : 'Put on New Year’s Eve')], () => { if (eve) { again = null; away = true; dress(); return board('fair'); } away = false; again = R.newYear() && (s.outings || 0) > 2 ? null : s.outings || 0; play('memory'); shut(); dress(); })],
    [...Object.keys(names).map(k => { const c = (C.games || {})[k] || {}; return card({ cls: got[k] != null ? 'on' : '', name: c.name || names[k], text: c.text || '' }, h('span', { cls: 'vl-score' }, got[k] != null ? [h('small', {}, k === 'cheese' ? 'Fastest' : 'Best'), h('b', {}, k === 'cheese' ? got[k].toFixed(1) + 's' : got[k])] : h('small', {}, 'Not played'))); }), h('p', { cls: 'vl-told soft' }, R.faired(s) ? 'The bunting’s staying up. Nobody can reach it.' : any ? 'Try all three and the bunting goes up.' : 'Three games. Play all three and the bunting goes up.')]);
}
let startAt = null;
function deep(s) {
  const b = (s.best || {}).deep, best = typeof b === 'number' ? b : b && (b.depth || b.n) || 0, short = s.heroes.length > 3 && s.party.length < 3, lamps = Object.keys(s.lamps || {}).length;
  // Where a new run sets off from: the top, or a tall lamp already lit. It stays where it was last time.
  const LS = root.LampStart, lit = LS && !(s.deep && !s.deep.over) ? LS.lit(s).slice(root.innerWidth < 600 ? -2 : -3) : [], start = LS ? LS.from(s, startAt ?? LS.last(s)) : 0;
  const starts = lit.length ? h('div', { cls: 'vl-starts', role: 'group', 'aria-label': 'Start from' }, h('p', {}, 'Start from'), [0, ...lit].map(d => btn('', LS.name(d), () => { startAt = d; play('pick'); board('deep'); }, { 'aria-pressed': String(start === d) }))) : null;
  const pair = (...l) => l[1] ? h('div', { cls: 'vl-pair vl-go' }, ...l) : l[0], t = G.dailyOpen && G.dailyOpen() ? G.today() : null, wood = t && btn('vl-main vl-wood', t.run ? 'Today’s wood: depth ' + t.run.depth : 'Today’s wood', () => { shutQuiet(); G.daily(); });
  return two([card({ cls: best ? 'on' : '', pic: thing('mushroom', 60), name: best ? 'Deepest: ' + best + (lamps ? `. Lamps lit: ${lamps}` : '') : 'It doesn’t stop', text: best ? root.Between && root.Between.aim(s, R) || 'There’s a tall lamp every five depths.' : 'It’s different every time, and the deeper you go, the better the finds. You keep them, even if you fall.' }), ...(d => [d && H < 400 ? null : h('p', { css: 'padding:4px 6px' }, 'Come home whenever you like. You keep what you find.'), d])(dared(s, () => board('deep'))), G.friendWood ? btn('vl-main vl-wood', (s.sent || {}).run ? 'Back to a friend’s wood' : 'A friend’s wood', () => { shutQuiet(); G.friendWood(); }) : null].filter(Boolean), [...crew(s, () => board('deep')), s.meal ? h('p', { css: 'margin-bottom:10px' }, 'Well fed: ' + fed(s.meal)) : null, starts || (wood && !t.run ? h('p', { css: 'margin-bottom:10px' }, 'Today’s wood is the same for everyone. There’s a new one tomorrow.') : null), pair(btn('vl-main' + (wood ? '' : ' vl-go'), short ? 'Pick ' + (3 - s.party.length) + ' more' : s.deep && !s.deep.over ? s.deep.rest ? 'Carry on, tall lamp ' + s.deep.rest : 'Carry on, depth ' + s.deep.depth : best ? 'Beat depth ' + best : 'Go in', () => { if (s.heroes.length <= 3) s.party = s.heroes.slice(); R.takeDare(s, s.party); G.commit(); shutQuiet(); startAt = null; G.deep(start); }, { disabled: short }), wood)].filter(Boolean));
}

// Garden
let seedNow = 'carrot';
function garden() {
  const s = S(), p = prog(), v = V(), have = R.seeds(s, p); if (!have.includes(seedNow)) seedNow = have[0];
  open('The garden', 'Sow it, go out, pick it, cook it.', () => {
    const n = R.beds(s, p), out = [h('div', { cls: 'vl-row' }, Array.from({ length: Math.max(3, n) }, (_, i) => { const b = v.beds[i], ripe = R.ripe(s, i); if (i >= n) return btn('vl-card wash', 'Too cold to dig', () => nope('Warm the Hearth to soften the ground.'), { css: 'min-height:112px;justify-content:center;text-align:center' });
      return btn('vl-card' + (ripe ? ' on' : ''), h('div', { css: 'text-align:center' }, b ? (ripe ? thing(b.seed, 54) : pic(54, sprout)) : pic(54, soil), h('p', {}, b ? (ripe ? 'Pick' : ((D.ITEMS[b.seed] || [])[0] || 'Mint') + ', growing') : 'Sow ' + D.ITEMS[seedNow][0].toLowerCase())), () => { if (ripe) { const r = R.pick(s, i); play('grow'); tell(D.ITEMS[r.seed][0] + ' for the basket: ' + r.n + '.'); } else if (!b) { R.sow(s, p, i, seedNow); play('sprout'); } else return nope('It wants one more outing.'); garden(); glad(sheet.querySelector('.vl-row').children[i], ripe ? 10 : 5); }, { css: 'min-height:112px;padding:8px 4px!important' }); })), label('Seeds never run out'),
      h('div', { cls: 'vl-grid' }, D.SEEDS.map(x => have.includes(x.id) ? btn('', [thing(x.id, 42), D.ITEMS[x.id][0]], () => { seedNow = x.id; garden(); }, { 'aria-pressed': String(x.id === seedNow) }) : btn('', '?', () => nope('Somebody out there has a packet of these.'), {})))];
    if (R.millKind(s) === 'bathhouse' && R.open(s, p, 'mill') && have.includes('pumpkin')) out.push(h('p', { css: 'margin-bottom:10px' }, 'Pumpkins are banned. Moss says these are “round carrots”.')); out.push(...upgrades('garden', garden), basket()); return out; });
}
const soil = (x, s) => { x.fillStyle = '#7A5638'; x.strokeStyle = '#142E30'; x.lineWidth = 2.5; x.beginPath(); x.ellipse(s / 2, s * .62, s * .42, s * .2, 0, 0, 7); x.fill(); x.stroke(); }, sprout = (x, s) => { soil(x, s); x.strokeStyle = '#7CC98A'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(s / 2, s * .6); x.lineTo(s / 2, s * .3); x.moveTo(s / 2, s * .42); x.lineTo(s * .34, s * .24); x.moveTo(s / 2, s * .4); x.lineTo(s * .68, s * .2); x.stroke(); };
const basket = () => { const b = Object.entries(V().bag); return h('div', {}, label('In the basket'), b.length ? h('div', { cls: 'vl-grid' }, b.map(([k, n]) => h('button', { type: 'button', disabled: true, css: 'opacity:1' }, thing(k, 42), D.ITEMS[k][0], h('b', {}, n)))) : h('p', {}, 'Nothing yet. Outings and gardens fill it.')); };
// What this place could become. Buying one shuts the sheet, so the change is the first thing seen.
function upgrades(at, again) {
  const s = S(); return R.offered(s, at).map(u => { const name = R.worded(s, u.name), text = R.worded(s, u.text), done = V().upgrades[u.id]; if (done) return card({ cls: 'on', name, text });
    const ok = s.buttons >= u.cost && (!u.need || R.holds(s, u.need));
    return card({ name, text, more: u.need && needs(u.need) }, btn('buy' + (ok ? ' gold' : ''), price(u.cost), () => { if (u.need && !R.holds(s, u.need)) return nope('Not quite enough in the basket yet.'); buy('up:' + u.id, u.cost, () => { R.build(s, u.id); improved(at, u); }); })); });
}
function improved(at, u) { shut(); settling = performance.now() + 700; const [x, y] = pos(R.by(D.LOTS, at)), z = size(R.by(D.LOTS, at)); pops[at] = T(); play('build'); burst(x, y - z * .4, 30); say(u.say, x, y - z * .7); }
const better = at => { const l = upgrades(at); return l.length ? [label('Make it better'), ...l] : []; };

// Mill pool. The rings tell you what is there. Tap when the closing ring meets the float, or let Moss do it.
function pool() {
  const s = S(), p = prog(); open('The mill pool', 'Fish are for suppers and favours.', () => {
    const casts = n => n + (n === 1 ? ' cast left' : ' casts left'), left = R.casts(s, p), count = h('p', { cls: 'vl-label', css: 'text-align:center' }, casts(left)), c = h('canvas', { cls: 'vl-pool' }), out = [], note = h('p', { css: 'text-align:center;margin-bottom:8px;min-height:44px' }, left ? 'Pick a set of rings.' : 'The fish need a rest. Back after the next outing.'), auto = V().slow;
    out.push(note, count, btn('vl-sw', ['Skip the timing', h('b', {}, auto ? 'On' : 'Off')], () => { V().slow = !auto; pool(); }), ...upgrades('pool', pool), label('Seen so far'), h('div', { cls: 'vl-grid' }, Object.entries(D.FISH).map(([id, f]) => h('button', { type: 'button', disabled: true, css: 'opacity:1' }, V().fish[id] ? thing(id, 42) : h('div', { css: 'font-size:28px;padding:5px' }, '?'), V().fish[id] ? f.name : f.kind))));
    const spots = R.spots(s, p); let aim = -1, t1 = 0, done = !left; const sp = i => [c.clientWidth * [.2, .52, .8][i], c.clientHeight * [.58, .34, .66][i]];
    const land = good => { done = true; const r = R.cast(s, p, aim, good); if (!r) return; count.textContent = casts(R.casts(s, p)); G.commit(); const end = (text, ...b) => { note.replaceChildren(text); note.after(h('div', { cls: 'vl-row' }, ...b)); };
      if (!r.id) { play('splash'); return end('It got away. It’ll be insufferable about it.', btn('vl-main', 'Carry on', pool)); }
      play('chime'); const f = D.FISH[r.id]; caught = [r.id, T()]; if (r.id === 'boot') return end(f.name + '. ' + f.say, btn('vl-main', 'Keep it anyway', pool)); end(f.name + '. ' + f.say, btn('vl-main', 'Keep', () => { R.keep(s, r.id); play('pick'); pool(); glad(sheet.querySelector('.vl-side>.vl-grid').children[Object.keys(D.FISH).indexOf(r.id)]); }), btn('vl-main', 'Let it go', () => { tell(R.letGo(s) ? 'It told its friends. One more cast.' : 'It swam off, looking noble.'); play('splash'); pool(); })); };
    let caught = null; const pull = () => { const k = ringAt(); land(auto || Math.abs(k - .3) < .13); }, ringAt = () => 1 - ((T() - t1) * D.FISH[spots[aim]].ring * .55) % 1;
    c.onpointerdown = e => { if (done) return; const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (aim < 0) { const i = [0, 1, 2].map(k => [Math.hypot(sp(k)[0] - x, sp(k)[1] - y), k]).sort((m, n) => m[0] - n[0])[0][1]; aim = i; t1 = T(); play('splash'); note.textContent = auto ? 'Tap when you’re ready.' : 'Tap when the white ring is on the gold one.'; } else if (T() - t1 > .6) pull(); };
    loop = t => { const w = c.clientWidth, hh = c.clientHeight, r = Math.min(3, devicePixelRatio || 1); if (!w) return; if (c.width !== Math.round(w * r) || c.height !== Math.round(hh * r)) { c.width = Math.round(w * r); c.height = Math.round(hh * r); } const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); const sky = x.createLinearGradient(0, 0, 0, hh); sky.addColorStop(0, '#4F98A6'); sky.addColorStop(1, '#23626E'); x.fillStyle = sky; x.fillRect(0, 0, w, hh);
      x.strokeStyle = '#ffffff22'; x.lineWidth = 3; for (let i = 0; i < 7; i++) { const a = (i * 67 + (G.calm ? 0 : t * 9)) % (w + 60) - 30, b = 18 + i * hh / 7; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 14, b - 6, a + 28, b); x.stroke(); }
      for (let i = 0; i < 3 && left; i++) { if (aim >= 0 && aim !== i) continue; const [a, b] = sp(i), id = spots[i], sh = { minnow: [15, 1.5], trout: [26, .85], eel: [44, .4], boot: [0, 0] }[id]; if (aim < 0) { if (id === 'boot') for (let k = 0; k < 5; k++) { const u = (t * .7 + k / 5) % 1; x.globalAlpha = 1 - u; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(a + Math.sin(k * 4) * 13, b + 12 - u * 34, 3 + k % 3 * 1.5, 0, 7); x.stroke(); } else for (let k = 0; k < 3; k++) { const u = (t * sh[1] + k / 3) % 1; x.globalAlpha = 1 - u; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.ellipse(a, b, sh[0] * u + 3, (sh[0] * u + 3) * .55, 0, 0, 7); x.stroke(); } x.globalAlpha = 1; } }
      if (aim >= 0) { const [a, b] = sp(aim), k = ringAt(); if (!done) { x.lineWidth = 9; x.strokeStyle = '#FFBC6288'; x.beginPath(); x.arc(a, b, 60 * .3, 0, 7); x.stroke(); if (!auto) { x.lineWidth = 4; x.strokeStyle = Math.abs(k - .3) < .13 ? '#FFBC62' : '#fff'; x.beginPath(); x.arc(a, b, Math.max(2, 60 * k), 0, 7); x.stroke(); } } if (caught) drawItem(x, caught[0], a, b - Math.min(1, (t - caught[1]) * 4) * 34, 62); else { x.fillStyle = '#E2503F'; x.strokeStyle = '#142E30'; x.lineWidth = 2.5; x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#FFF3D7'; x.beginPath(); x.arc(a, b, 8, 0, Math.PI); x.fill(); x.stroke(); } } };
    return two([c], out); }, null, null, true);
}

// The inn: supper and paint
let pot = [];
function inn(tab) {
  if (!V().intro && !young()) V().intro = 1;
  tab = tab || 'cook'; if ((tab === 'photos' && !photos().length) || (!['cook', 'tales', 'wall', 'photos', 'paint'].includes(tab) && !more('inn').some(t => t.id === tab))) tab = 'wall'; const s = S(), v = V(); hinted(tab); open(more('inn').length && W < 800 && !young() ? 'The Kettle' : 'The Crooked Kettle', W < 800 && !young() ? '' : prog().ch ? 'On the sign: ' + D.NAMES.slice(0, prog().ch).join(', ') + (prog().ch < 4 ? ', and a blank line' : '') : '“Four chairs. Six opinions.”', () => moreFill('inn', tab) || (tab === 'cook' ? kitchen(s, v) : tab === 'tales' ? tales(v) : tab === 'wall' ? wall(s) : tab === 'photos' ? album() : h('div', { cls: 'vl-across' }, [...(VX() ? [btn('vl-main vl-wide', 'Put things outside', () => arrange(true))] : []), label('Hang something up'), ...D.FURNISH.map(f => { const has = (s.ledger || []).some(e => e.key === 'home:' + f.id && e.n < 0 && !e.back) || v.look['own-' + f.id]; return card({ cls: v.look[f.id] ? 'on' : '', name: f.name }, has ? btn('buy', v.look[f.id] ? 'Take down' : 'Put up', () => { v.look[f.id] = !v.look[f.id]; inn('paint'); if (v.look[f.id]) { play('build'); glad(f.name); } }) : btn('buy' + (s.buttons >= f.cost ? ' gold' : ''), price(f.cost), () => buy('home:' + f.id, f.cost, () => { v.look['own-' + f.id] = v.look[f.id] = true; play('build'); shut(); const [x, y] = pos(D.LOTS[0]); burst(x, y - 60, 24); }))); }), label('Paint the inn'), card({ cls: v.look.paint ? '' : 'on', name: 'Honey cream', text: 'How you found it, but cleaner.' }, v.look.paint ? btn('buy', 'Use', () => { v.look.paint = ''; play('build'); inn('paint'); glad('Honey cream'); }) : null), ...D.PAINT.map(f => card({ cls: v.look.paint === f.id ? 'on' : '', name: f.name, pic: h('i', { css: `width:40px;height:40px;border-radius:10px;border:3px solid #142E30;background:linear-gradient(${f.roof} 45%,${f.wall} 45%)` }) }, v.look.paint === f.id ? h('b', {}, 'On') : v.look['own-' + f.id] ? btn('buy', 'Use', () => { v.look.paint = f.id; play('build'); inn('paint'); glad(f.name); }) : btn('buy' + (s.buttons >= f.cost ? ' gold' : ''), price(f.cost), () => buy('home:' + f.id, f.cost, () => { v.look['own-' + f.id] = true; v.look.paint = f.id; play('build'); shut(); const [x, y] = pos(D.LOTS[0]); pops.inn = T(); burst(x, y - 60, 30); }))))])),
    tabbed([['cook', 'Supper', () => inn('cook')], ['tales', 'Stories', () => inn('tales')], ...moreTabs('inn', inn), ['wall', 'Wall', () => inn('wall')], ['paint', 'Decorate', () => inn('paint')]].filter(t => !young(4) || !young() && /cook|tales/.test(t[0]))), tab === 'photos' ? 'wall' : tab, true);
}
// Arranging: the sheet goes away, a round button stands on each place along the green, and the hill houses take a new coat with a tap.
let arranging = false;
function arrange(on) {
  arranging = on; if (sheet) shut(); el.firstChild.classList.toggle('arrange', on); if (ui.spots) { ui.spots.remove(); ui.spots = null; } dress(); if (!on) { G.commit(); return; }
  const s = S(), now = Object.fromEntries(R.standing(s).map(o => [o.id, o.is])), homes = R.homes(s).length;
  ui.spots = h('div', { cls: 'vl-spots' }, h('div', { cls: 'vl-told-top' }, homes ? 'Tap a circle to stand something there. Tap a house to paint it.' : 'Tap a circle to stand something there.'), ...D.GREEN.map(o => btn('vl-spot' + (now[o.id] ? ' full' : ''), now[o.id] ? '' : '+', () => choose(o.id), { 'aria-label': now[o.id] ? 'Change ' + R.by(D.ORNAMENTS, now[o.id]).name : 'Stand something here', css: `left:${Math.max(28, Math.min(W - 28, px(o.x)))}px;top:${Math.min(H - 28, o.y * H - 22 * scaleOf())}px` })), btn('vl-main vl-done', 'Done', () => arrange(false)));
  el.firstChild.append(ui.spots);
}
function paintHouse(x, y) { const o = R.homes(S()).map(o => [Math.hypot(px(o.x) - x, o.y * H - 13 * scaleOf() - y), o]).sort((a, b) => a[0] - b[0])[0]; if (!o || o[0] > 40) return; R.recoat(S(), o[1].id); play('build'); burst(px(o[1].x), o[1].y * H - 12, 12); G.commit(); }
function choose(spot) {
  const s = S(), all = R.ornaments(s), at = R.standing(s).find(o => o.id === spot), where = Object.fromEntries(R.standing(s).map(o => [o.is, o.id])), tile = o => pic(56, (x, z) => VX().ornament(x, o.id, z / 2, z * .92, z / 58, 0)), put = id => { R.stand(s, spot, id); arrange(true); if (id) { const g = R.by(D.GREEN, spot); play('build'); burst(px(g.x), g.y * H - 20, 20); say(R.by(D.ORNAMENTS, id).line, px(g.x), g.y * H - 60 * scaleOf()); } else play('lift'); };
  const mine = all.filter(o => o.mine), shop = all.filter(o => !o.mine && !o.by), later = all.filter(o => !o.mine && o.by);
  open('The green', '', () => [at && btn('vl-main', 'Take away ' + R.by(D.ORNAMENTS, at.is).name.replace(/^(A|An|The) /, x => x.toLowerCase()), () => put('')), mine.length ? label('Yours') : null, mine.length ? h('div', { cls: 'vl-stand' }, mine.map(o => btn(where[o.id] === spot ? 'on' : '', [tile(o), h('span', {}, o.name)], () => put(o.id)))) : null,
    shop.length ? label('Made to order') : null, shop.length ? h('div', { cls: 'vl-stand' }, shop.map(o => btn(s.buttons >= o.cost ? 'can' : '', [tile(o), h('span', {}, o.name), h('b', {}, price(o.cost))], () => buy('home:' + o.id, o.cost, () => { V().look['own-' + o.id] = true; put(o.id); })))) : null,
    later.length ? label('To be earned') : null, ...later.map(o => card({ cls: 'wash', pic: tile(o), name: o.name, text: o.how + ': ' + o.have + ' of ' + o.need }))].filter(Boolean));
}

// The wall: everything worth keeping, on one board. Tap one to hear about it again. All the words are ones already said elsewhere.
let hung = '';
function wall(s) {
  const marks = R.marks(s).map(m => ({ id: 'mark:' + m.id, name: m.name, text: m.line, pic: z => pic(z, (x, q) => mark(x, m.id, q / 2, q * .88, q / 48, 0)) }));
  marks.push(...R.letters(s).filter(m => m.gift).map(m => ({ id: 'gift:' + m.id, name: m.gift.name, text: m.gift.line, more: 'It came with a letter from ' + m.from + '.', pic: z => gift(m.gift.id, z) })));
  const carved = R.guardians(s, prog()).map(({ id, best }) => { const c = D.CALMED.find(x => x.id === id); return { id: 'trophy:' + id, guard: c && id, best, name: D.TROPHY[id] || id, text: c ? c.say[0] : 'Carved by the party. Nobody admits to the ears.', pic: z => face(id + '-calm', z, 'calm') }; });
  const kept = memories().filter(m => (s.memories || []).includes(m.id)).map(m => ({ id: 'memory:' + m.id, name: m.name, text: m.story, more: m.home, pic: z => h('span', { cls: 'vl-both' }, face(m.pair[0], z * .56, 'happy'), face(m.pair[1], z * .56, 'happy')) }));
  const TR = root.Trials, rows = TR ? TR.hung(s).map(r => ({ id: 'ribbon:' + r.id, name: r.name, text: r.say, best: r.best, pic: z => pic(z, (x, q) => TR.ribbon(x, r.id, q / 2, q / 2, q)) })) : [], trials = TR && typeof G.trials === 'function' && TR.ready(s);
  const all = [...marks, ...rows, ...carved, ...kept]; const snaps = photos(); if (!all.length) return snaps.length ? album() : h('p', {}, 'An empty wall and one very hopeful nail.'); const now = all.find(x => x.id === hung) || all[0];
  const row = (name, list) => list.length ? [label(name), h('div', { cls: 'vl-hung' }, list.map(x => btn('', x.pic(56), () => { hung = x.id; inn('wall'); }, { cls: x.best ? 'gold' : '', 'aria-label': x.name + (x.best ? ', best time ' + R.clock(x.best) : ''), 'aria-pressed': String(x === now) })))] : [];
  const again = now.guard && typeof G.remember === 'function';
  return two([h('div', { cls: 'vl-frame' + (now.best ? ' gold' : '') }, now.pic(H < 360 ? again ? 36 : 84 : again ? 84 : 112)), h('h3', { cls: 'vl-named' }, now.name), h('p', { cls: 'vl-told' }, now.text), now.more && h('p', { cls: 'vl-told soft' }, now.more), now.best ? h('p', { cls: 'vl-best' }, 'Best time ', h('b', {}, R.clock(now.best))) : again && H >= 330 && h('p', { cls: 'vl-told soft' }, 'Win it for a gold frame.'), again && btn('vl-main', 'Fight again', () => { shutQuiet(); G.commit(); G.remember(now.guard); })].filter(Boolean), [snaps.length ? btn('vl-card vl-snaps', [h('img', { src: snaps[snaps.length - 1].src, alt: '', draggable: false }), h('div', {}, h('h3', {}, 'Photographs'), h('p', {}, snaps.length === 1 ? 'One so far.' : snaps.length + ' so far.')), h('b', {}, 'Look')], () => inn('photos')) : null, trials ? btn('vl-card vl-snaps', [pic(48, (x, q) => TR.ribbon(x, 'warm', q / 2, q / 2, q)), h('div', {}, h('h3', {}, 'Trials'), h('p', {}, rows.length ? rows.filter(r => r.best).length + ' of ' + TR.LIST.length + ' ribbons.' : 'Several guardians, one after another.')), h('b', {}, 'Look')], () => { shutQuiet(); G.commit(); G.trials(); }, { 'aria-label': 'Trials' }) : null, ...row('Ribbons', rows), ...row('Keepsakes', marks), ...row('Trophies', carved), ...row('Memories', kept)].filter(Boolean));
}
// The album: pictures the game kept from the road. Look closely at one, or throw it away.
const photos = () => { try { const l = typeof G.photos === 'function' ? G.photos() : []; return Array.isArray(l) ? l.filter(p => p && /^(data:image|blob:)/.test(p.src)) : []; } catch (e) { return []; } };
let shown = 0, bin = -1;
const when = at => { const d = new Date(typeof at === 'number' && at < 1e11 ? at * 1000 : at); return at && !isNaN(d) ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : ''; };
function album() {
  const all = photos(); if (shown >= all.length) shown = all.length - 1; const p = all[shown], where = q => ((root.Content.areas || {})[q.area] || {}).name || q.area || 'Out on the road', img = (q, cls) => h('img', { src: q.src, alt: where(q), cls, draggable: false });
  const look = () => { const e = btn('vl-large', [h('span', { cls: 'vl-print' }, img(p)), h('b', {}, 'Tap to put it back')], () => e.remove(), { 'aria-label': where(p) + '. Tap to put it back' }); sheet.append(e); };
  return two([btn('vl-print', img(p), look, { 'aria-label': 'Look closer at ' + where(p) }), h('h3', { cls: 'vl-named' }, where(p)), when(p.at) && h('p', { cls: 'vl-told soft' }, when(p.at)), h('div', { cls: 'vl-row' }, btn('vl-main', 'Look', look), btn('buy vl-bin', bin === shown ? 'Really?' : 'Throw away', () => { if (bin !== shown) { bin = shown; return inn('photos'); } bin = -1; const real = G.photos().indexOf(p), i = real >= 0 ? real : G.photos().findIndex(q => q && q.src === p.src); if (i >= 0) G.dropPhoto(i); play('page'); inn('photos'); }))].filter(Boolean),
    [btn('vl-link', '‹ Back to the wall', () => inn('wall')), label(all.length === 1 ? 'One photograph' : all.length + ' photographs'), h('div', { cls: 'vl-album' }, all.map((q, i) => btn('', img(q), () => { shown = i; bin = -1; inn('photos'); }, { 'aria-label': where(q), 'aria-pressed': String(i === shown) })))]);
}
// Stories: things that really happened to this party, told once over supper and kept here.
const person = id => NAME[id] || id && G.nameOf && G.nameOf(id) || id || '', place = at => { const all = root.Content.areas || {}, name = all[at] ? all[at].name : Object.values(all).some(a => a.name === at) ? at : ''; return name ? name.replace(/^The /, 'the ') : 'the edge of the woods'; }; // a story remembers where by name
const TITLE = { rescue: '{by} looks after {who}', yank: '{by}’s hook, {who}’s problem', flung: '{by} throws one at {who}', narrow: 'One left standing', last: '{by} and {who}', secret: 'What {by} found', combo: '{who}, then {by}', duo: '{by} and {who}, together' };
const titleOf = t => (TITLE[t.id] || 'That time out there').replace('{by}', person(t.by)).replace('{who}', person(t.who));
const told = t => R.taleLines(t, root.Content.tales, person, place).map(([who, text, mood]) => h('div', { cls: 'vl-line' }, who ? face(who, 40, mood || 'calm') : null, h('p', {}, text)));
// A letter as it reads: whoever sent it, or its envelope, then the words, then anything that came with it.
const reads = m => [h('div', { cls: 'vl-line' }, m.face ? face(m.face, 40, 'happy') : pic(40, (x, q) => root.Art && root.Art.prop && root.Art.prop(x, 'letter', q / 2, q * .85, q * 1.2)), h('p', {}, m.plain ? m.text : '“' + m.text.replace(/“/g, '‘').replace(/”/g, '’') + '”')), m.gift && h('div', { cls: 'vl-line' }, gift(m.gift.id, 40), h('p', {}, 'With it: ' + m.gift.name[0].toLowerCase() + m.gift.name.slice(1) + '.'))].filter(Boolean);
const gift = (id, z) => pic(z, (x, q) => mark(x, 'gift-' + id, q / 2, q * .88, q / 48, 0));
function tales(v) { const post = R.letters(S()).map(m => h('div', { cls: 'vl-tale' }, h('h3', {}, 'From ' + m.from), reads(m))), list = (v.tales || []).filter(t => !(v.tale && R.today(S()) && R.sameTale(t, v.tale))).map(t => [t, told(t)]).filter(x => x[1].length); return post.length ? [label('Letters home'), h('div', { cls: 'vl-pairs' }, post), ...(list.length ? [label('Told over supper'), retold(list)] : [])] : list.length ? retold(list) : [h('p', { css: 'text-align:center;padding:14px' }, 'What happens on your outings gets retold here, at supper.'), sofar()].filter(Boolean); }
const retold = list => h('div', { cls: 'vl-pairs' }, list.map(([t, lines]) => h('div', { cls: 'vl-tale' }, h('h3', {}, titleOf(t)), ((root.Content.areas || {})[t.area] || {}).name ? h('small', {}, place(t.area)) : null, lines)));
function kitchen(s, v) {
  const left = k => (v.bag[k] || 0) - pot.filter(x => x === k).length; pot = pot.filter((k, i) => (v.bag[k] || 0) >= pot.slice(0, i + 1).filter(x => x === k).length); const bag = Object.keys(v.bag);
  const known = pot.length === 2 && R.dishFor(...pot), flop = pot.length === 2 && R.flopped(s, ...pot), out = [h('div', { cls: 'vl-row' }, [0, 1].map(i => btn('vl-card', pot[i] ? thing(pot[i], 52) : h('div', { css: 'text-align:center' }, i ? 'and this' : 'Put this in'), () => { if (pot[i]) { pot.splice(i, 1); inn('cook'); } else offer('.vl-side .vl-grid button:not(:disabled)'); }, { css: 'height:76px;justify-content:center' }))), btn('vl-main', flop ? 'That was brown stew' : known && v.dishes[known.id] ? 'Cook ' + known.name.toLowerCase() : 'Cook and see', () => { const r = R.cook(s, ...pot); pot = []; if (!v.intro) v.intro = 1; play('burn'); G.commit(); if (!r) return inn('cook'); if (!r.dish) { tell('Brown stew. Nobody will ask for it again.'); inn('cook'); return mark_(sheet.querySelector('.vl-main-pic'), 'vl-no', 450); } play('memory'); supper(r); }, { disabled: pot.length < 2 || flop, css: 'margin-bottom:10px' })], larder = []; if (s.meal && !young()) { const d = D.DISHES.find(x => x.id === s.meal.dish); if (d) out.push(h('p', { cls: 'vl-told soft' }, 'Tonight: ' + d.name + '. Cooking again replaces it.')); }
  larder.push(...(bag.length ? [label(young() ? 'Tap two for supper' : 'Pick any two'), h('div', { cls: 'vl-grid' }, bag.map(k => btn('', [thing(k, 42), D.ITEMS[k][0], h('b', {}, left(k))], () => { if (left(k) > 0) { if (pot.length > 1) pot.shift(); pot.push(k); play('pick'); inn('cook'); } }, { disabled: left(k) < 1 })))] : [h('p', { css: 'margin-bottom:10px' }, 'The larder is empty. Outings bring things home, and so does the garden.')]), );
  if (!young()) larder.push(bookCard(), ...better('inn')); return two(out, larder);
}
// Supper itself. Everybody at home is round the table, and it's plain from one face whose night it is.
function supper(r) { const d = r.dish, low = H < 360, big = low ? S().settings.big ? 48 : 58 : 104, all = S().heroes || [], best = r.meal && !!D.COOKBOOK[d.id].best; open('The Crooked Kettle', '', () => [h('div', { cls: 'vl-talk vl-dish' }, meal(d.id, big), ...(r.meal ? [face(d.fav, big, best ? 'awe' : 'happy')] : []), ...all.filter(x => !r.meal || x !== d.fav).map(x => face(x, low ? 36 : 56, 'calm'))), h('h2', { css: 'text-align:center;font-size:' + (low ? 22 : 25) + 'px' }, d.name, best ? h('span', { cls: 'vl-fav' }, NAME[d.fav] + '’s favourite') : null), h('p', { css: 'text-align:center;margin:3px 0 6px' }, r.meal ? NAME[d.fav] + ': “' + R.relish(S(), d) + '”' : 'Somebody out there would love this.'), h('p', { css: 'text-align:center;margin-bottom:' + (low ? 6 : 14) + 'px' }, (low ? fed(d).replace('e', 'E') : 'Next outing, ' + fed(d)) + (r.meal ? ' ' + NAME[d.fav] + ' twice as much.' : '')), btn('vl-main', r.first && !young() ? 'Add it to the book' : 'Lovely', () => young() ? shut() : r.first ? cookbook(d.id, r.full) : inn('cook'))]); glad(sheet.querySelector('.vl-dish'), 12); }
// The cookbook: the chosen meal on one side, all of them on the other. One not found yet is only a shape and a hint.
const meal = (id, size, dark) => pic(size, (x, z) => { const V = VX(); if (!V || !V.meal) return; V.meal(x, id, z / 2, z / 2, z * .92); if (dark) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#5f8583'; x.fillRect(0, 0, z, z); x.globalCompositeOperation = 'source-over'; } });
const bookCard = () => { const b = R.cookbook(S(), prog()), got = b.filter(m => m.n), show = got.length ? got[got.length - 1] : b[0]; return card({ cls: 'vl-book', on: () => cookbook(), pic: meal(show.dish.id, 46, !show.n), name: 'The cookbook', text: got.length < b.length ? got.length + ' of ' + b.length + ' meals found.' : 'Every meal there is.' }, h('b', { 'aria-hidden': 'true' }, '›')); };
function cookbook(id, full) {
  const s = S(), b = R.cookbook(s, prog()), got = b.filter(m => m.n), m = b.find(x => x.dish.id === id) || got[got.length - 1] || b[0], d = m.dish, v = V(), low = H < 360, need = d.of[0] === d.of[1] ? { [d.of[0]]: 2 } : { [d.of[0]]: 1, [d.of[1]]: 1 }, can = m.n && Object.entries(need).every(([k, n]) => (v.bag[k] || 0) >= n), flops = Object.keys(v.flops || {}).length;
  const page = [h('div', { cls: 'vl-meal' }, meal(d.id, low ? 58 : 82, !m.n), h('div', {}, h('h2', {}, m.n ? d.name : 'Not found yet'), m.n && m.met ? h('p', { cls: 'plus' }, NAME[d.fav] + (m.best ? '’s favourite' : ' liked it best')) : null), m.n && m.met ? face(d.fav, low ? 48 : 64, m.best ? 'awe' : 'happy') : null)];
  if (m.n) page.push(h('p', {}, m.met ? '“' + d.say + '”' : 'Somebody out there would love this.'), h('p', { cls: 'vl-told soft' }, d.of[0] === d.of[1] ? 'Two of ' + D.ITEMS[d.of[0]][0].toLowerCase() + '.' : D.ITEMS[d.of[0]][0] + ' and ' + D.ITEMS[d.of[1]][0].toLowerCase() + '.', low && s.settings.big ? '' : ' Everyone ' + D.BOOST[Object.keys(d.boost)[0]] + '.'));
  else page.push(h('p', {}, m.hint), m.later ? h('p', { cls: 'vl-told soft' }, 'Part of it hasn’t turned up yet.') : null);
  page.push(btn('vl-main', can ? 'Put it in the pot' : 'Back to the pot', () => { if (can) pot = d.of.slice(); inn('cook'); }));
  open('The cookbook', got.length + ' of ' + b.length, () => two(page, [full ? h('p', { cls: 'vl-first' }, full === 'kept' ? 'That’s all of them. There’s a table for the green, under Decorate.' : 'That’s all of them. Somebody’s laid a table on the green.') : null, h('div', { cls: 'vl-grid vl-meals' }, b.map(x => btn(x === m ? 'on' : '', [meal(x.dish.id, low ? 48 : 58, !x.n), x.n && x.met && x.best ? h('i', { 'aria-hidden': 'true' }, '♥') : null], () => cookbook(x.dish.id), { 'aria-label': x.n ? x.dish.name : 'Not found yet', 'aria-pressed': String(x === m) }))), flops ? h('p', { cls: 'vl-told soft' }, 'Brown stew, ' + (flops === 1 ? 'one way. Nobody liked it.' : flops + ' ways. Nobody liked any of them.')) : null]), null, null, true);
}

// Bathhouse or school: whichever you built helps on every outing.
function mill() {
  const school = R.millKind(S()) === 'school'; open(school ? 'The rescue school' : 'The bathhouse', school ? '“Everybody out. Even the cat.”' : '“Mind the pumpkins.”', () => [h('div', { cls: 'vl-talk' }, face('sorrel', 84, 'happy'), face('moss', 84, 'happy')), h('p', { css: 'text-align:center;margin:8px 0 14px' }, D.OPENED[school ? 'school' : 'bathhouse']), card({ cls: 'on', name: school ? 'Drilled' : 'Well scrubbed', text: school ? 'Everyone takes softer knocks on every outing.' : 'Everyone has 10% more health on every outing.' }), ...better('mill')]);
}
function sanctuary() {
  const s = S(), p = prog(), v = V(); open('The sanctuary', '“No cages. Very few rules.”', () => R.creatures(s, p).filter((c, i, l) => c.seen || l.findIndex(x => !x.seen) === i).map(c => !c.seen ? card({ cls: 'wash', name: 'Tracks you don’t know', text: 'Something shy lives further along the road.' }) : card({ cls: c.home ? 'on' : '', pic: face(c.unit, 58, c.home ? 'happy' : 'calm'), name: c.name, text: c.home ? c.met : c.spot, more: c.home ? h('p', { cls: 'plus' }, 'Beside you: ' + c.gives[0].toLowerCase() + c.gives.slice(1) + '.') : h('div', {}, h('p', { cls: 'plus' }, 'Will help you: ' + c.gives[0].toLowerCase() + c.gives.slice(1) + '.'), h('p', {}, 'Wants ' + c.want[0].toLowerCase() + c.want.slice(1) + '.'), needs(c.need)) }, c.home ? (btn('buy', v.follower === c.id ? 'Stay here' : 'Walk with us', () => { v.follower = v.follower === c.id ? '' : c.id; if (v.follower) play('chime'); sanctuary(); if (v.follower) glad(c.name); })) : btn('buy' + (R.holds(s, c.need) ? ' gold' : ' unready'), 'Give', () => { if (!R.welcome(s, p, c.id)) return nope('Not quite enough yet.'); play('chime'); tell(c.name + ' has moved in.'); sanctuary(); glad(c.name, 12); }))).concat(better('sanctuary')));
}
// The kiln: three of a kind go in, one better piece comes out.
let clay = [];
function kiln() {
  const s = S(); L.ready(s); clay = clay.filter(u => L.find(s, u)); const first = clay.length ? L.find(s, clay[0]) : null, bagged = s.bag.filter(x => x.rarity < 3 && !x.keep && !x.heir && !L.packed(s, x)).sort((a, b) => a.rarity - b.rarity || a.level - b.level), fits = x => !first || x.rarity === first.rarity;
  open('The kiln hall', 'All Plain, all Fine or all Rare: three in, one better out.', () => two([h('div', { cls: 'vl-row' }, [0, 1, 2].map(i => { const it = clay[i] && L.find(s, clay[i]); return btn('vl-card', it ? gear(it, 52) : h('div', { css: 'text-align:center;width:100%' }, '?'), () => { if (it) { clay.splice(i, 1); kiln(); } else offer('.vl-piece:not(:disabled)'); }, { css: 'height:80px;justify-content:center' }); })), btn('vl-main', first ? 'Fire it: one ' + L.RARITY[first.rarity + 1].name : 'Fire it', () => { const it = L.fuse(s, clay); if (!it) return; clay = []; play('burn'); play('loot' + it.rarity); fired(it); glad(sheet.querySelector('.vl-dish'), 14); }, { disabled: clay.length < 3 })],
    [bagged.length ? label('From the bag') : h('p', {}, 'Nothing spare in the bag. Bring home three that are all Plain, all Fine or all Rare.'), h('div', { cls: 'vl-grid' }, bagged.filter(x => !clay.includes(x.uid)).map(x => btn('vl-piece', [gear(x, 46), h('span', { css: 'color:' + L.RARITY[x.rarity].colour }, L.RARITY[x.rarity].name + (L.best(s, x).gain > 0 ? ' ▲' : ''))], () => { if (clay.length < 3 && fits(x)) { clay.push(x.uid); play('pick'); kiln(); } }, { disabled: !fits(x) || clay.length > 2, 'aria-label': x.name + ', ' + L.RARITY[x.rarity].name }))), ...better('kiln')]), null, null, true);
}
function fired(it) { const b = L.best(S(), it); open('The kiln hall', '', () => [h('div', { cls: 'vl-talk vl-dish' }, gear(it, 84)), h('h2', { css: 'text-align:center;font-size:26px' }, it.name), h('p', { css: 'text-align:center;margin:6px 0 14px' }, it.say || (it.knacks[0] ? L.KNACKS[it.knacks[0].id].text : L.RARITY[it.rarity].name + ', and still warm.')), h('div', { cls: 'vl-row' }, b.gain > 0 ? btn('vl-main', 'Wear it on ' + NAME[b.hero], () => { L.wear(S(), b.hero, it.uid); play('loot2'); kiln(); }) : null, btn('vl-main', b.gain > 0 ? 'Keep it for later' : 'Lovely', kiln))]); }
function archive() { const s = S(), p = prog(); open('The archive', '“Silence is optional. Accuracy isn’t.”', () => [label('Torn pages'), ...R.legends(s, p).map(legend), ...found(), label('Remembered'), ...memories().filter(m => (s.memories || []).includes(m.id)).map(m => card({ pic: h('div', { cls: 'vl-talk' }, face(m.pair[0], 40), face(m.pair[1], 40)), name: m.name, text: m.story })), ...better('archive')]); }
let sold = []; // bought on this visit, and where each one stood
function market() {
  if (!sheet) sold = []; const s = S(), v = V(), back = R.caravanBack(s), out = []; open('The ferry market', '“Today’s catch includes a wardrobe.”', () => {
    const stall = L ? L.stock(s).slice() : []; for (const x of sold) stall.splice(x.i, 0, x); if (stall.length) out.push(label('On the stall until you next set off'), ...stall.map((it, i) => { if (it.sold) return card({ cls: 'on', pic: gear(it.sold, 52), name: it.sold.name, text: 'In the bag.' }); const b = L.best(s, it), c = L.price(it); return card({ pic: gear(it, 52), name: it.name, text: L.RARITY[it.rarity].name + (b.gain > 0 ? '. Better for ' + NAME[b.hero] + ', ▲' + b.gain : '. Nothing you need'), more: it.knacks[0] ? h('p', { cls: 'plus' }, L.KNACKS[it.knacks[0].id].text) : null }, btn('buy' + (s.buttons >= c && b.gain > 0 ? ' gold' : ''), price(c), () => { if (!L.buy(s, it.uid)) return nope(s.buttons < c ? dear(c) : 'The bag is full.'); play('button'); sold.push({ i, sold: it }); sold.sort((a, b) => a.i - b.i); market(); glad(sheet.querySelectorAll('.vl-body .vl-card')[i]); })); }));
    if (back) { const r = R.by(D.ROUTES, v.caravan.route); out.push(label('The caravan is back. Keep one.'), ...r.options.map((o, i) => card({ name: o.name }, btn('buy gold', 'Keep', () => { R.unload(s, i); play('button'); market(); tell(o.name + ' it is.'); })))); }
    else if (v.caravan) out.push(card({ cls: 'wash', name: 'The caravan is on ' + R.by(D.ROUTES, v.caravan.route).name.toLowerCase(), text: 'Home after your next outing.' }));
    else { const spare = Object.keys(v.bag).sort((a, b) => v.bag[b] - v.bag[a])[0]; out.push(label('Send the caravan'), ...D.ROUTES.map(r => card({ name: r.name, text: 'Comes back with ' + r.options.map(o => o.name.toLowerCase()).join(' or ') + '.' }, btn('buy', spare ? '1 ' + D.ITEMS[spare][0].toLowerCase() : 'Send', () => { if (!spare || !R.sendCaravan(s, r.id, spare)) return nope('It needs something to sell.'); play('step'); market(); glad('The caravan is on'); })))); }
    out.push(label('Swaps'), ...D.TRADES.map(t => t.get.seed && v.traded[t.id] ? card({ cls: 'wash', name: t.name, text: 'Sold. To you.' }) : card({ name: t.name, text: t.text, more: needs(t.give) }, btn('buy' + (R.holds(s, t.give) ? ' gold' : ''), 'Swap', () => { if (!R.trade(s, t.id)) return nope('Not quite enough yet.'); play('button'); market(); glad(t.name); }))), ...better('market')); return out; });
}
// Purse and settings
// What buttons are for: what can be had now, and what's being saved for. Everything here is also at its own building; a tap buys it, or goes there.
const missing = n => { const l = Object.entries(n || {}).filter(([k, x]) => (V().bag[k] || 0) < x); return l.length ? h('p', { cls: 'vl-lack' }, 'Still needs ' + l.map(([k, x]) => { const i = x - (V().bag[k] || 0), from = D.FISH[k] ? 'the mill pool' : D.SEEDS.some(q => q.id === k) ? R.seeds(S(), prog()).includes(k) ? 'the garden' : 'the garden, once you have the seed' : 'any outing'; return i + ' ' + D.ITEMS[k][0].toLowerCase() + (i > 1 && !/^(mint|trout)$/.test(k) ? 's' : '') + ' from ' + from; }).join(', ') + '.') : null; };
const aim_ = () => { const x = R.wants(S(), prog()).next[0]; return !x ? '' : 'Next: ' + R.worded(S(), x.u.name).replace(/^(A|An) /, m => m.toLowerCase()) + (x.short ? ', ' + x.short + ' to go.' : '. ' + x.lacks + (x.lacks > 1 ? ' things' : ' thing') + ' to find.'); };
function worth() {
  const s = S(), p = prog(), b = s.buttons || 0, { now, next } = R.wants(s, p), at = id => R.by(D.LOTS, id), where = id => id === 'mill' ? (R.millKind(s) === 'school' ? 'Rescue school' : 'Bathhouse') : id === 'forge' ? 'Workshop' : at(id).name.replace(/^The c/i, 'The C'), out = [], more = [], open = id => R.open(s, p, id);
  const im = R.forgeLit(s) && R.improvable(s), stall = L && open('market') ? L.stock(s).map(it => ({ it, best: L.best(s, it), c: L.price(it) })).filter(x => x.best.gain > 0 && x.c <= b).sort((x, y) => y.best.gain - x.best.gain)[0] : null, looks = R.ornaments(s).filter(o => !o.by && !o.mine), can = looks.filter(o => o.cost <= b);
  if (im && im.cost <= b) more.push(card({ pic: gear(im.it, 44), name: 'Improve ' + im.it.name, text: 'At the workshop. ' + NAME[im.hero] + ' is wearing it.' }, btn('buy', price(im.cost), () => go('forge'))));
  if (stall) more.push(card({ pic: gear(stall.it, 44), name: stall.it.name, text: 'On the stall. Better for ' + NAME[stall.best.hero] + ', ▲' + stall.best.gain }, btn('buy', price(stall.c), () => go('market'))));
  if (can.length && (s.outings || 0) > 4) more.push(card({ name: can.length > 1 ? 'Something for the green' : can[0].name, text: 'Only for looks.' + (can.length > 1 ? ' ' + can.length + ' to choose from.' : '') }, btn('buy', price(can[0].cost), () => go('green'))));
  const cards = now.map(({ u }) => card({ name: R.worded(s, u.name), text: where(u.at) + '. ' + R.worded(s, u.text) }, btn('buy gold', price(u.cost), () => buy('up:' + u.id, u.cost, () => { R.build(s, u.id); improved(u.at, u); }))));
  const have = cards.length + more.length ? [label('You can have now'), ...cards, ...more] : [];
  const later = !next.length ? [] : [label('Saving for'), ...next.slice(0, 3).map(({ u, short }) => card({ cls: 'wash', name: R.worded(s, u.name), text: where(u.at) + '. ' + R.worded(s, u.text), more: missing(u.need) }, h('b', { cls: 'vl-short' }, short ? [short, h('i', { cls: 'vl-dot' }), h('small', {}, 'to go')] : [u.cost, h('i', { cls: 'vl-dot' }), h('small', {}, 'ready')])))];
  out.push(...have, ...later);
  if (!now.length && !next.length) out.push(h('p', { css: 'text-align:center;padding:8px 0' }, (s.outings || 0) < 3 ? 'Nobody remembers why it’s buttons. The wood is full of them.' : 'Every building’s as good as it gets. The stall changes after every outing.'));
  R.eyed(s, p); return out;
}
function purse() {
  const s = S(), v = V(), led = s.ledger || [], bought = [...D.UPGRADES.filter(u => v.upgrades[u.id] && R.canUndo(s, u)).map(u => ['up:' + u.id, R.worded(s, u.name), u.cost, () => R.unbuild(s, u.id)]), ...[...D.FURNISH, ...D.PAINT, ...D.ORNAMENTS].filter(f => v.look['own-' + f.id]).map(f => ['home:' + f.id, f.name, f.cost, () => { delete v.look['own-' + f.id]; delete v.look[f.id]; if (v.look.paint === f.id) v.look.paint = ''; }])].filter(b => led.some(e => e.key === b[0] && !e.back));
  const sum = f => led.filter(f).reduce((a, e) => a + Math.abs(e.n), 0); open('Buttons', aim_(), () => [...worth(), h('p', { css: 'text-align:center;padding:4px 0 10px' }, 'Earned ' + sum(e => e.n > 0 && !e.key.startsWith('refund:')) + ', spent ' + sum(e => e.n < 0 && !e.back) + ' so far.'), bought.length ? label('These go back for the full price') : null, ...bought.map(b => card({ name: b[1] }, btn('buy', ['Hand back', ...price(-led.find(e => e.key === b[0] && !e.back).n)], () => { if (G.refund(b[0]) === false) return; b[3](); play('button'); purse(); })))]);
}
function settings() { Options.open(looks); }
const looks = () => { const o = S().settings || {}; el.firstChild.classList.toggle('calm', still()); el.firstChild.classList.toggle('big', !!o.big); };

// Things that are ready but wait for a later homecoming are not drawn yet.
const young = n => R.young(S(), n), hide = () => { for (const id of R.waiting(S(), prog())) staged.add(id); };
// ---- coming home: each change is shown in place, one tap each
// Five cards at most. The rest is simply there to be found, smallest news first.
function few(list) { for (const k of ['trophy', 'page', 'warmth', 'mark', 'lantern', 'name', 'home']) for (let i = list.length; i-- && list.filter(n => n.kind !== 'basket').length > 5;) if (list[i].kind === k) list.splice(i, 1); }
// Two or more small things share one card. Each still turns up in its own place.
const LAST = ['tale', 'letter', 'tiptoe', 'call'], SMALL = ['mark', 'home', 'lantern', 'name', 'trophy', 'warmth', 'page'], SAID = [['home', l => 'Living on the hill: ' + l.map(n => R.by(D.HOMES, n.id).name).join(', ')], ['warmth', l => 'Thanks to the Hearth: ' + l.map(n => R.by(D.WARMTH, n.id).name).join(', ')], ['mark', l => 'By the paths: ' + l.map(n => R.by(D.MARKS, n.id).name).join(', ')], ['trophy', l => (l.length === 1 && l[0].id === 'stag' ? 'Asleep beside the inn: ' : 'At the inn: ') + l.map(n => D.TROPHY[n.id] || 'A new carving').join(', ')], ['name', l => 'On the inn sign: ' + l.map(n => n.id).join(', ')], ['lantern', l => 'Over the hill: ' + (l[0].more > 1 ? l[0].more + ' more lanterns' : 'another lantern')], ['page', l => 'Campfire, Torn pages: ' + l.map(n => R.by(D.LEGENDS, n.id).torn).join(', ')]];
function together(list) { list = list.filter(n => n.kind !== 'name' || n.id !== D.NAMES[0] || G.untold); /* the end of chapter one has just told it */ const all = list.filter(n => SMALL.includes(n.kind)); return all.length < 2 ? list : [...list.filter(n => !all.includes(n) && !LAST.includes(n.kind)), { kind: 'small', all }, ...list.filter(n => LAST.includes(n.kind))]; }
function parade(list) {
  const doors = list.filter(n => n.kind === 'lot'); if (doors.length > 1) { const with_ = list.filter(n => n.kind === 'small' || SMALL.includes(n.kind)); list = list.filter(n => n.kind !== 'lot' && !with_.includes(n)); list.unshift({ kind: 'lots', all: doors, small: with_.flatMap(n => n.all || [n]) }); }
  const minor = l => { for (const q of l) { staged.delete(q.kind === 'home' ? 'home-' + q.id : q.id); const at = R.by(q.kind === 'home' ? D.HOMES : D.MARKS, q.id); if (at && (q.kind === 'home' || q.kind === 'mark')) burst(px(at.x), at.y * H - 10, 14); } return SAID.map(([k, f]) => { const x = l.filter(q => q.kind === k); return x.length ? f(x) + '.' : ''; }).filter(Boolean).slice(0, 3); }, lines = l => l.map((x, i) => [i ? h('br') : '', x]).flat();
  const s = S(), p = prog(), step = i => {
    if (ui.news) { ui.news.remove(); ui.news = null; }
    if (i >= list.length) { staged.clear(); R.seenNews(s, p); hide(); G.commit(); ui.foot.style.visibility = ''; dress(); gather(); const e = R.evening(s, p); if (e) evening(e); else earned(); return; }
    const n = list[i]; let title, text, extra = null, spot = [W / 2, H * .5];
    if (n.kind === 'heir') { const its = n.heroes.map(x => L.heir(s, x)).filter(Boolean); title = its.length === 1 ? its[0].name : 'One for each of you'; text = its.length === 1 ? 'A special weapon, and only ' + NAME[its[0].hero] + ' can use it.' : 'Special weapons, and nobody else can use them.'; spot = pos(D.LOTS[0]); spot[1] -= 60 * scaleOf(); play('loot-legend'); extra = h('div', { cls: 'vl-heirs' }, its.map(it => h('span', { title: it.name }, gear(it, its.length > 3 ? 40 : 54), face(it.hero, its.length > 3 ? 26 : 34, 'happy'))), its.some(it => !Object.values(s.worn[it.hero] || {}).includes(it)) && btn('vl-main', its.length > 1 ? 'Pick them up' : NAME[its[0].hero] + ' takes it', () => { for (const it of its) L.wear(s, it.hero, it.uid); play('equip'); step(i + 1); })); }
    else if (n.kind === 'ducks') { staged.delete('ducks'); title = n.full ? 'The pond is full' : 'Ducklings on the pond'; text = n.full ? 'Twelve. They’ve started a rota.' : 'They’ve moved in. Tap one to say hello.'; spot = pos(R.by(D.LOTS, 'pool')); spot[1] -= 20; play('ducks-home'); }
    else if (n.kind === 'dare') { const d = (root.Content.dares || []).find(x => x.id === n.id) || { name: 'A dare', say: '' }, c = n.now > n.was && L.SCARVES[Math.min(n.now, L.SCARVES.length) - 1], isNew = c && n.was < L.SCARVES.length, who = d.hero && s.heroes.includes(d.hero) ? d.hero : s.lead || s.heroes[0]; title = isNew ? c.name : 'Dare done: ' + d.name; text = d.say || 'Nobody thought you would.'; spot = pos(D.LOTS[0]); spot[1] -= 40 * scaleOf(); play('loot-rare'); if (isNew) extra = h('div', { cls: 'vl-heirs' }, pic(54, (x, z) => scarfPic(x, c, z)), btn('vl-main', NAME[who] + ' wears it', () => { L.tie(s, who, c.id); play('equip'); step(i + 1); })); }
    else if (n.kind === 'ornament') { const o = R.by(D.ORNAMENTS, n.id), free = D.GREEN.find(g => !R.standing(s).some(x => x.id === g.id)); title = n.ids.length > 1 ? n.ids.length + ' things for the green' : o.name; text = n.ids.length > 1 ? n.ids.map(id => R.by(D.ORNAMENTS, id).name).join(', ') + '.' : o.line; spot = [px(.5), H * .8]; play('loot-rare'); if (VX()) extra = h('div', { cls: 'vl-heirs' }, n.ids.slice(0, 3).map(id => pic(56, (x, z) => VX().ornament(x, id, z / 2, z * .92, z / 58, 0))), free && btn('vl-main', 'Stand it outside', () => { R.stand(s, free.id, n.id); pops.green = T(); play('build'); burst(px(free.x), free.y * H - 20, 24); step(i + 1); })); }
    else if (n.kind === 'paid') { const o = s.paid || {}; delete s.paid; G.commit(); title = 'From the wood of ' + root.Daily.date(o.day); text = [o.found ? `${o.found} buttons` : '', o.gear].filter(Boolean).join(' and ') + (o.found > 1 || o.found && o.gear ? ' were' : ' was') + ' still waiting for you. All yours now.'; play('button'); }
    else if (n.kind === 'fair') { staged.delete('fair'); title = 'The bunting’s up'; text = 'It’s staying up, too. Nobody can reach it.'; spot = [px(.5), H * .4]; play('build'); }
    else if (n.kind === 'knight') { staged.delete('knight'); gather(); title = D.KNIGHT.name; text = D.KNIGHT.line; spot = [px(D.KNIGHT.x), D.KNIGHT.y * H - 20]; play('chime'); }
    else if (n.kind === 'lot') { const l = R.by(D.LOTS, n.id); staged.delete(n.id); pops[n.id] = T(); dress(); spot = pos(l); spot[1] -= 40; title = n.as === 'school' ? 'The rescue school' : n.as === 'bathhouse' ? 'The bathhouse' : l.name; text = D.OPENED[n.as === 'open' ? n.id : n.as] || l.door; play('build'); }
    else if (n.kind === 'lots') { for (const d of n.all) { staged.delete(d.id); pops[d.id] = T(); const [x, y] = pos(R.by(D.LOTS, d.id)); burst(x, y - 30, 16); } dress(); gather(); const names = n.all.map(d => d.as === 'school' ? 'the rescue school' : d.as === 'bathhouse' ? 'the bathhouse' : 'the ' + R.by(D.LOTS, d.id).name.toLowerCase()).map(x => x === 'the the crooked kettle' ? 'the inn' : x); title = ['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][n.all.length] + ' doors open'; text = (names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] + '.').replace(/^t/, 'T'); if (n.small.length) { text = lines([text, ...minor(n.small)]); dress(); gather(); } play('build'); }
    else if (n.kind === 'small') { const said = minor(n.all); dress(); gather(); title = 'Also new at home'; text = lines(said); play('build'); }
    else if (n.kind === 'owl') { title = 'The owl has moved in'; text = 'She likes the roof. She has notes on it.'; spot = [pos(D.LOTS[0])[0] - 40, pos(D.LOTS[0])[1] - 100 * scaleOf()]; play('chime'); }
    else if (n.kind === 'mark') { const m = R.by(D.MARKS, n.id); staged.delete(n.id); title = m.name; text = m.line; spot = [px(m.x), m.y * H - 16]; play('build'); }
    else if (n.kind === 'home') { const o = R.by(D.HOMES, n.id); staged.delete('home-' + n.id); title = o.name; text = 'There’s a new light on the hill. ' + o.line; spot = [px(o.x), o.y * H]; pressed = { ...pressed, id: 'home-' + n.id, until: T() + 6 }; play('build'); }
    else if (n.kind === 'homes') { title = 'Lights on the hill'; text = 'Everybody you helped has moved in. Tap a house to say hello.'; spot = [px(.5), H * .3]; play('build'); }
    else if (n.kind === 'lantern') { title = n.more > 1 ? n.more + ' more lanterns' : 'Another lantern'; text = D.LANTERNS[(n.n - 1) % D.LANTERNS.length]; spot = [px(.5), H * .24]; play('memory'); }
    else if (n.kind === 'name') { title = n.id; text = 'A blank line on the inn sign has filled itself in.'; play('memory'); }
    else if (n.kind === 'trophy') { title = D.TROPHY[n.id] || 'A new carving'; text = n.id === 'stag' ? 'He’s asleep beside the inn. Nobody has asked him to move.' : 'It’s dozing by the sanctuary now. There’s a carving of it at the inn.'; spot = [px(.605), H * .52]; play('memory'); }
    else if (n.kind === 'warmth') { const w = R.by(D.WARMTH, n.id); title = w.name; text = w.say; play('memory'); }
    else if (n.kind === 'page') { title = R.by(D.LEGENDS, n.id).torn; text = 'Another piece was tucked behind the Hearthstone. It’s at the campfire, under Torn pages.'; play('page'); }
    else if (n.kind === 'tiptoe') { delete S().seen.tiptoe; title = 'The night before it ran away'; text = root.Content.scenes['first-campfire'].lines.filter(l => l[3]).map(([who, say, mood]) => h('div', { cls: 'vl-line' }, who ? face(who, 40, mood || 'calm') : null, h('p', {}, say))); spot = pos(D.LOTS[0]); spot[1] -= 60 * scaleOf(); play('door'); }
    else if (n.kind === 'tale') { delete V().tale; title = 'Over supper'; text = told(n.t); spot = pos(D.LOTS[0]); spot[1] -= 60 * scaleOf(); play('door'); }
    else if (n.kind === 'letter') { const m = R.letter(n.id, n.is); if (!m) return step(i + 1); R.posted(s, n.id, n.is); G.commit(); title = 'A letter from ' + m.from; text = reads(m); spot = pos(D.LOTS[0]); spot[1] -= 60 * scaleOf(); play('page'); }
    else if (n.kind === 'call') { R.called(s, n.c.quest); G.commit(); title = n.c.name; text = h('p', {}, n.c.line); spot = pos(D.LOTS[0]); spot[1] -= 60 * scaleOf(); play('door'); extra = btn('vl-main', n.c.go, () => { step(list.length); picked = n.c.quest; board('out'); }); extra = h('div', { cls: 'vl-heirs' }, extra); }
    else return step(i + 1);
    burst(spot[0], spot[1], 26); const goes = newly() && !extra && !LAST.includes(n.kind);
    const shown = performance.now(), choice = extra && extra.querySelector('.vl-main'); ui.news = h('div', { css: 'position:absolute;inset:0' }, btn('vl-tap', '', () => { if (!choice || performance.now() - shown > 1000) step(i + 1); }, { 'aria-label': 'Carry on' }), h('div', { cls: 'vl-news' + (n.kind === 'letter' ? ' post' : '') + (spot[0] > W * .5 ? ' left' : ''), css: 'pointer-events:none' }, h('h2', {}, title), LAST.includes(n.kind) ? text : h('p', {}, text), extra, h('b', {}, choice ? 'Tap anywhere else to leave it for later' : goes ? '' : 'Tap to carry on'))); el.firstChild.append(ui.news); if (goes) { const card = ui.news, on = () => { if (ui.news !== card || !card.isConnected) return; if (document.hidden) return void setTimeout(on, 1000); step(i + 1); }; setTimeout(on, (S().settings || {}).big ? 8000 : 6000); }
  };
  ui.foot.style.visibility = 'hidden'; for (const n of list.flatMap(n => n.kind === 'small' ? n.all : n.kind === 'lots' ? [n, ...n.small] : [n])) if (n.kind === 'lots') n.all.forEach(d => staged.add(d.id)); else if (n.kind === 'lot' || n.kind === 'mark') staged.add(n.id); else if (n.kind === 'home') staged.add('home-' + n.id); else if (n.kind === 'knight' || n.kind === 'fair' || (n.kind === 'ducks' && !n.full)) staged.add(n.kind); gather(); dress(); step(0);
}
function fit() { const b = el.getBoundingClientRect(), x0 = Math.max(0, ui.top.offsetLeft - 10), xw = ui.foot.offsetLeft - x0 - 4 || b.width - 122; if (!b.width || Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1 && x0 === X0 && xw === XW) return; W = b.width; H = b.height; X0 = x0; XW = xw; el.firstChild.classList.toggle('low', H < 360); const r = Math.min(2, devicePixelRatio || 1); view.width = W * r; view.height = H * r; paint(); dress(); }
let watch = null;
const Village = {
  open(box, Game) {
    Bag = root.Bag; Village.close(); G = Game; el = box; t0 = performance.now(); W = H = 0; staged.clear(); pops = {}; purse_ = touched = hit = eve = null; R.another(Game.save); if (whose !== S()) { whose = S(); again = null; away = false; } sold = []; sparks = []; walkers = []; talk = null; nextTalk = 0; last = 0; shots = {}; picked = null; ui = {}; sheet = null; R.own(S()); if (L) L.ready(S());
    view = h('canvas', { cls: 'vl-view' }); g = view.getContext('2d'); view.addEventListener('pointerdown', poke);
    ui.purse = btn('vl-purse', '', purse); ui.warm = btn('vl-warm', '', () => { camp('stone'); const next = sheet && sheet.querySelector('.vl-card.wash'); if (next) seek(next); }); ui.lots = h('div', { cls: 'vl-lots' }); ui.aim = btn('vl-aim', '', () => {}); ui.camp = btn('', '', () => camp()); ui.bag = btn('', '', () => bag()); ui.forge = btn('', '', () => forge()); ui.go = btn('go', '', setOff); ui.say = h('div', { cls: 'vl-say', hidden: true, role: 'status' });
    ui.foot = h('div', { cls: 'vl-bar' }, ui.camp, ui.bag, ui.forge, ui.go);
    el.replaceChildren(h('div', { cls: 'vl' }, view, ui.lots, ui.talk = h('p', { cls: 'vl-say soft', hidden: true }), ui.edge = h('i', { cls: 'vl-edge' }), ui.top = h('div', { cls: 'vl-top' }, ui.purse, ui.warm, ui.aim, btn('', '☰', settings, { 'aria-label': 'Settings' })), ui.foot, ui.say));
    // Pointer events should reach residents standing between the buildings.
    hide(); looks(); gather(); fit(); watch = new ResizeObserver(fit); watch.observe(el); watch.observe(ui.edge); try { root.Sound.scene('village'); root.Sound.faces(prog().ch); } catch (e) { /* optional */ }
    if (L && L.heirs) L.heirs(S()); let list = R.news(S(), prog()); const t = V().tale, post = R.post(S(), prog(), list); if (post) list.push({ kind: 'letter', ...post }); /* in place of the supper tale, which keeps until next time */ else if (t && !R.today(S()) && !young() && told(t).length) list.push({ kind: 'tale', t }); { const c = R.call(S()); if (c) list.push({ kind: 'call', c }); } few(list); list = together(list); if (S().seen && S().seen.tiptoe && S().flags['quest-flour-road']) { if (S().flags['quest-millrace']) delete S().seen.tiptoe; else { list = list.filter(n => !LAST.includes(n.kind)); /* a letter or a tale keeps until next time */ list.push({ kind: 'tiptoe' }); } } arrivals(); if (S().paid) list.unshift({ kind: 'paid' }); G.commit(); raf = requestAnimationFrame(frame); night = null; arranging = false; basketed = ''; for (let i = list.length; i--;) if (list[i].kind === 'basket' && list[i].found) { if (!young()) basketed = 'In the basket: ' + bagText(list[i].found) + '.'; list.splice(i, 1); } else if (!VX() && list[i].kind === 'ornament') list.splice(i, 1); if (list.length) parade(list); else { R.seenNews(S(), prog()); const e = R.evening(S(), prog()); if (e) evening(e); }
  },
  close() { eve = null; if (Bag) Bag.close(); cancelAnimationFrame(raf); raf = 0; loop = null; clearTimeout(said); if (watch) watch.disconnect(); watch = null; if (sheet) sheet.remove(); sheet = null; },
  came(Game, result) { R.came(Game.save, result); R.forgeLit(Game.save); R.nextTale(Game.save, root.Content.tales); Game.commit(); },
  pedlar: (box, Game, o, done) => root.Bag.pedlar(box, Game, o, done)
};
root.Village = Object.assign(root.Village || {}, Village, { standin: false });
})(globalThis);
