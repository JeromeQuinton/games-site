// The functions the game calls. See CONTRACT.md for the names.
(function (root) {
'use strict';
const K = root.ArtKit, { TAU, INK, mix, halo, oval, clamp, bump, canvas } = K, { HEROES, rig, OFF } = root.ArtHeroes, { CAST } = root.ArtCast;
const ALIAS = { proud: 'happy', sad: 'worried', surprised: 'shock', angry: 'cross' }, BIG = { stag: 1.3, starter: 1.35, bell: 1.35, engine: 1.4, root: 1.45, porter: .95 };
const CASTS = { moss: 1, purl: 1, nim: 1 }, SPELL = { splash: 1, sprout: 1, spark: 1, frost: 1, call: 1, hush: 1, rivet: 0, decoy: 1, brace: 0, mend: 1, flask: 1 };
const SAME = { owl: 'owlet', ferryman: 'ferrywoman' }, figure = type => HEROES[type] || CAST[type] || CAST[SAME[type]];
function posed(type, o) {
  let pose = o.pose || 'idle', p = o.p === undefined ? .5 : o.p; if (pose === 'happy') pose = 'cheer'; if (pose === 'act') pose = o.action in SPELL ? (SPELL[o.action] ? 'cast' : o.action === 'brace' ? 'brace' : 'attack') : CASTS[type] && !o.action ? 'cast' : 'attack';
  const mood = ALIAS[o.mood] || o.mood || (o.hurt && pose === 'idle' ? 'worried' : 'calm'), r = rig({ pose, p, t: o.t || 0, mood, off: OFF[type] ?? (type.length * 1.7 + (o.seed || 0)) });
  if (pose === 'down' && o.p !== undefined && o.p < 1) { const q = K.ease(clamp(o.p)); r.rot *= q; r.x *= q; r.y = r.y * q - bump(o.p) * 16; }
  if (pose === 'sleep' && type === 'stag') r.rot = 0; return { r, pose, p };
}
let scrap; // One spare canvas, for see-through figures: drawn whole, then faded.
function unit(g, type, x, y, s, o = {}) {
  if (o.calm && CAST[type + '-calm']) type += '-calm'; const f = figure(type); if (!f) return false; const { r, pose, p } = posed(type, o), z = s / 100 * (BIG[type] || 1), face = o.face === -1 ? -1 : 1, a = o.alpha === undefined ? 1 : o.alpha, args = { t: o.t || 0, pose, p, gear: o.gear, used: o.used, type }; if (a <= 0) return;
  const body = (c, over) => { c.scale(z * face, z); K.draw(c, k => f(k, r, args), over); };
  if (a < 1) { const m = g.getTransform(), d = Math.max(.5, Math.hypot(m.a, m.b)), S = Math.ceil(s * (BIG[type] || 1) * 3 * d); scrap = scrap || canvas(1, 1); if (scrap.width < S) scrap.width = scrap.height = S; const c = scrap.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, scrap.width, scrap.height); c.setTransform(d, 0, 0, d, S / 2, S * .72); body(c); g.save(); g.globalAlpha *= a; g.drawImage(scrap, 0, 0, S, S, x - S / d / 2, y - S / d * .72, S / d, S / d); g.restore(); return; }
  g.save(); g.translate(x, y); const sh = (type === 'stag' || type === 'starter' ? .58 : .34) * s * (BIG[type] || 1); g.fillStyle = 'rgba(8,20,26,.38)'; g.beginPath(); g.ellipse(r.x * z * .5, 0, sh * (1 + r.y / 90), s * .11, 0, 0, TAU); g.fill();
  g.save(); body(g); g.restore(); if (o.flash > 0) { g.globalAlpha *= clamp(o.flash); body(g, '#fff8e8'); } g.restore();
}
// Bust: the same figure close up, on a coloured card with a lamp behind it.
const CARD = { sorrel: ['#1f8f8c', '#0f3f4c'], moss: ['#e58ac0', '#6a3a86'], kit: ['#f0913c', '#7a2a4c'], purl: ['#4fb8c9', '#3a3a94'], brass: ['#e9c04f', '#a5502c'], nim: ['#f49a6a', '#6a3470'] }, HEAD = { stag: [62, -118, 112], alder: [1, -62, 86], starter: [2, -40, 104], beetle: [8, -40, 100], mite: [3, -40, 84], spore: [2, -48, 90], brass: [3, -82, 92], finch: [6, -50, 92], husk: [2, -58, 110], porter: [2, -62, 120], owlet: [2, -38, 74], owl: [2, -38, 74], bell: [0, -50, 120], engine: [0, -62, 130], root: [2, -66, 118], spirit: [3, -68, 104], 'lost-merchant': [3, -68, 104], spitter: [3, -50, 96], eel: [18, -66, 84], geyser: [2, -46, 100], clinker: [2, -34, 86], moth: [0, -50, 96], blank: [2, -70, 96], faceless: [2, -70, 96], warden: [20, -98, 92], miller: [3, -72, 90], ferrywoman: [3, -72, 92], ferryman: [3, -72, 92], astronomer: [3, -74, 100], worker: [3, -66, 86], passenger: [3, -64, 88], apprentice: [8, -58, 84], baker: [3, -72, 92] };
function portrait(g, who, x, y, size, o = {}) {
  if (o.calm && CAST[who + '-calm']) who += '-calm'; const f = figure(who); if (!f) return false; const c = CARD[who] || (CAST[who] ? ['#5f9f86', '#1d3f48'] : CARD.nim), t = o.t || 0, { r } = posed(who, { ...o, pose: 'idle' }), [hx, hy, span] = HEAD[who] || [3, -76, 92], z = size / span;
  g.save(); g.beginPath(); g.roundRect(x, y, size, size, size * .2); g.clip(); const q = g.createLinearGradient(0, y, 0, y + size); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fillRect(x, y, size, size); halo(g, x + size * .5, y + size * .42, size * .62, '#ffe9a8', .5);
  if (o.mood === 'laugh' || o.mood === 'happy') r.bob = -Math.abs(Math.sin(t * 5)) * 3; g.translate(x + size * .5 - hx * z, y + size * .54 - hy * z); g.scale(z, z); K.draw(g, k => f(k, r, { t, pose: 'idle', p: 0, bust: true }), null, 5); g.restore();
}
for (const id of ['stag', 'starter', 'bell', 'engine', 'root']) { BIG[id + '-calm'] = BIG[id]; HEAD[id + '-calm'] = HEAD[id]; } OFF['stag-calm'] = OFF.stag; Object.assign(HEAD, { crust: [3, -66, 104], toller: [6, -52, 100], racer: [50, -48, 96], knight: [2, -80, 116], duckling: [4, -20, 48], straw: [2, -88, 92], 'straw-swinger': [2, -92, 104], 'straw-thrower': [2, -90, 112], drummer: [3, -56, 112], magpie: [16, -72, 92], mole: [18, -46, 110], 'looking-glass': [0, -66, 112], twins: [2, -74, 84], snail: [12, -46, 118], prefect: [3, -62, 112], jumper: [14, -78, 104], wasp: [2, -44, 104], stoker: [8, -42, 104], chandelier: [0, -52, 118], filer: [6, -66, 108] });
Object.assign(root.Art = root.Art || {}, { unit, portrait, units: () => [...Object.keys(HEROES), ...Object.keys(CAST)] });
})(typeof window === 'undefined' ? globalThis : window);
