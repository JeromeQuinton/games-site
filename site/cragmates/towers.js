// Your towers on the map: each tower you have won shows who was standing on it, the stones left behind and the lanterns still lit. Looks only.
// "save.stood" keeps one short text for each tower, from its latest ordinary win (Heroic counts, but not special battles, score runs or Endless).
// It reads: lanterns lit, lanterns in all, then every ledge from the bottom left. "-" is bare, "a" to "k" is a mate, "A" to "K" is a mate's stone, and "A+b" is a mate standing on a stone.
// A tower won before this was kept has no text, and looks as it always did. A text that doesn't fit its tower is ignored.
(function (root) {
const R = root.Rules || require('./core.js'), KEYS = 'abcdefghijk';
const spots = i => R.MAPS[R.STAGES[i].map].ledges.flatMap((row, r) => [...row].flatMap((ch, c) => ch === '#' ? [[c, r]] : []));
function write(g) { // the text for a tower as it stands now, or nothing if it can't be told
  const text = `${g.lights}${g.full}` + spots(g.stage).map(([c, r]) => { const q = g.cells[r][c], m = q && q.mate ? KEYS[q.mate.kind] : '', s = q && q.stone ? KEYS[q.stone.look].toUpperCase() : ''; return s && m ? `${s}+${m}` : s || m || '-'; }).join(''); return read(g.stage, text) ? text : '';
}
function read(i, text) { // { lights, full, on: [{ c, r, mate, stone }] }, or null if it is damaged
  if (!R.STAGES[i] || typeof text !== 'string') return null; const m = /^([1-9])([1-9])((?:[A-K]\+[a-k]|[A-Ka-k-])+)$/.exec(text); if (!m || +m[1] > +m[2]) return null;
  const list = m[3].match(/[A-K]\+[a-k]|[A-Ka-k-]/g), at = spots(i); if (list.length !== at.length) return null; const kind = ch => ch ? KEYS.indexOf(ch.toLowerCase()) : null;
  return { lights: +m[1], full: +m[2], on: list.flatMap((s, n) => s === '-' ? [] : [{ c: at[n][0], r: at[n][1], mate: kind((/[a-k]/.exec(s) || [])[0]), stone: kind((/[A-K]/.exec(s) || [])[0]) }]) };
}
const told = [], known = (i, text) => { const t = told[i]; if (t && t.text === text) return t.o; const o = read(i, text); told[i] = { text, o }; return o; };   // the map asks every frame, so each text is read once
const mend = o => { for (const i in o || {}) if (String(+i) !== i || !read(+i, o[i])) delete o[i]; };

// ---------- the picture, painted once for each tower and kept ----------
const BOX = [-36, -78, 72, 82]; let kept = new Map(); if (root.document) document.addEventListener('repaint', () => { kept = new Map(); });
// The front of the tower in units of the map: see TINY in town.js. A mate is about eight dots wide on a phone, so the pictures are plain ones: a dark wall, thin ledges, each mate as a bright flat shape, and each stone as a low pale block with a dab of its mate's colour.
const X = c => -16.4 + c * 8.2, Y = r => -5.4 - r * 8.2, box = (q, x, y, w, h, r, col) => { q.fillStyle = col; q.beginPath(); q.roundRect(x, y, w, h, r); q.fill(); };
const tint = k => k === 9 ? { ...root.Art.LIVE[9], a: '#7fc4a0', b: '#4d8f74', c: '#c9efd6', moss: '#e2f7b0', moss2: '#8cc63f' } : root.Art.LIVE[k];
function paint(q, i, o) {
  const A = root.Art, C = root.Carved, S = A.STONES.me, shelf = C.mix(root.Valley.AIR[i].shelf, '#ffffff', .3);
  box(q, -17.6, -52.6, 35.2, 50, 1.4, C.INK); box(q, -16.8, -51.8, 33.6, 48.4, 1, C.mix(root.Valley.AIR[i].wall, '#1c1a26', .78));
  for (const [c, r] of spots(i)) { box(q, X(c) - 4.5, Y(r) - .5, 9, 2.5, .4, C.INK); } for (const [c, r] of spots(i)) box(q, X(c) - 4.1, Y(r), 8.2, 1.5, .2, shelf);
  for (const { c, r, mate, stone } of o.on) { const x = X(c), y = Y(r) + .2; let up = 0;
    if (stone !== null) { const h = up = mate === null ? 5 : 3.2; box(q, x - 4, y - h - .5, 8, h + .7, .9, C.INK); box(q, x - 3.4, y - h, 6.8, h - .2, .5, S.b); box(q, x - 3.4, y - h, 6.8, h * .55, .5, S.c); box(q, x - 1.5, y - h * .62, 3, h * .36, .5, tint(stone).a); }
    if (mate !== null) { const z = up ? .13 : .165; q.save(); q.translate(x, y - up); q.scale(z, z); A.figure(q, mate, {}, tint(mate)); q.restore(); } }
  const step = Math.min(6, 24 / Math.max(1, o.full - 1)), size = Math.min(1, step / 5.4);
  for (let k = 0; k < o.full; k++) { const x = (k - (o.full - 1) / 2) * step, lit = k < o.lights, dot = (r, col) => { q.fillStyle = col; q.beginPath(); q.ellipse(x, -62, r * size, r * 1.2 * size, 0, 0, C.TAU); q.fill(); }; if (lit) C.on(q, 7, () => C.shine(x, -62, 9, root.DecorLook.light(i), 'cc')); dot(2.7, C.INK); dot(2, lit ? root.DecorLook.at(i)[0] ? root.DecorLook.light(i) : '#ffd23f' : '#59606e'); dot(1.2, lit ? '#fffbe0' : '#2a2d38'); }   // a lantern that went out is a dark ring
}
// "size" is how many dots of the screen there are to a unit. "ready" is true if this tower has a picture to show.
// Ten at once held a slow phone up for over a tenth of a second, so once TURN thousandths of a second have gone on painting in one picture of the map, the rest wait for the next. Until then a tower keeps its last look. "turn" starts a picture, and "waiting" says some are still to do.
const TURN = 8; let spent = 0, waiting = false, painted = 0; const turn = () => { spent = 0; waiting = false; };
function ready(i, text, size) {
  if (!text) return false; const key = [text, size, root.Art.STONES.me.a, root.DecorLook.at(i)[0]].join(); let p = kept.get(i); if (p && p.key === key) return true; const o = known(i, text); if (!o) return false;
  if (spent >= TURN) { waiting = true; return !!p; } const t = performance.now(), e = document.createElement('canvas'), q = e.getContext('2d');
  e.width = Math.ceil(BOX[2] * size); e.height = Math.ceil(BOX[3] * size); q.imageSmoothingQuality = 'high'; q.scale(size, size); q.translate(-BOX[0], -BOX[1]); paint(q, i, o); kept.set(i, { key, e, size }); painted++; spent += performance.now() - t; return true;
}
function draw(c, i) { const p = kept.get(i); if (p) c.drawImage(p.e, BOX[0], BOX[1], p.e.width / p.size, p.e.height / p.size); }
root.Towers = { write, read, known, mend, turn, ready, draw, get waiting() { return waiting; }, get painted() { return painted; } };
if (typeof module !== 'undefined') module.exports = root.Towers;
})(typeof self !== 'undefined' ? self : globalThis);
