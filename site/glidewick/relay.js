// The Lantern Relay: one ride made of four stretches of roads you already know. Three friends each carry the lantern for one, then you bring it home.
// The rules come first and run anywhere. The drawing below them needs the page. Nothing here changes how anyone runs, jumps or glides.
(function (root) {
// from and to are lamp posts on the road, and past is how far beyond the last one the next runner's patch of clear road begins. A stretch without a "to" runs to the end of its road. rush: the Rush road, with its giant.
const ID = 'relay', LEGS = [
  { who: 'brisk', road: 'fork', from: 224, pass: 'Still warm. Your turn, Mallow!' },
  { who: 'mallow', road: 'wind', from: 280, to: 652, past: 14, pass: 'I gave them all names. Here, Wren.' },
  { who: 'wren', road: 'boom', from: 433, to: 799, past: 14, pass: 'Last stretch. Do not look back.' },
  { who: '', road: 'hollow', from: 357, rush: true }
];
const STOP = 2.5, NEXT = 5.6, FLY = .5, EACH = .11, AIR = .36, OFF = 1.45, SHUT = 1.95, OVER = 2.4, BRIGHT = 19, SPARE = 3;
const start = () => ({ leg: 0, lights: 3, slips: 0, sparks: 0, time: 0, each: [] }), leg = q => LEGS[q.leg], last = q => q.leg === LEGS.length - 1;
// Thorns and rockets this close to the start of a stretch are cleared away, so nobody is hurt before they can see.
const CLEAR = 20, tidy = (items, x) => items.map(o => (o.t === 'bramble' || o.t === 'rocket') && o.x > x - 4 && o.x < x + CLEAR ? Object.assign({}, o, { t: 'gone' }) : o);
const lamp = (C, at) => C.items.filter(o => o.t === 'beacon').sort((a, b) => Math.abs(a.x - at) - Math.abs(b.x - at))[0];
// The same road, begun at one lamp and stopped just past another. The road itself is never changed.
const cut = (C, k) => { const q = LEGS[k], from = lamp(C, q.from).x; return Object.assign({}, C, { items: tidy(C.items, from), from: { x: from }, end: q.to ? lamp(C, q.to).x + q.past : C.end, relay: k + 1, whole: !q.to }); };
// A stretch is done. The lights go on to the next runner, and an empty lantern is lent one by the lamp post. True when it is home.
const arrive = (q, S) => { q.each.push(S.lights); q.slips += S.falls + S.hits; q.time += S.t; q.sparks += S.motes; const home = last(q); q.lights = home ? S.lights : Math.max(1, S.lights); if (!home) q.leg++; return home; };
// Bright counts every light at every handover, so keeping them early matters as much as bringing them home.
const sum = q => q.each.reduce((a, n) => a + n, 0), stamps = q => [true, sum(q) >= BRIGHT, q.slips <= SPARE], far = (S, C) => (C.relay - 1 + Math.max(0, Math.min(1, (S.x - C.from.x) / (C.end - C.from.x)))) / LEGS.length;
root.Relay = { ID, LEGS, BRIGHT, SPARE, OVER, start, leg, last, cut, arrive, sum, stamps, far };
if (typeof document === 'undefined') return;

const RV = root.Racers, A = root.Art, F = root.Feel, NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six'], who = k => LEGS[k] && LEGS[k].who ? RV.find(LEGS[k].who) : null, clamp = Core.clamp;
const count = n => `${NUM[n] || n} light${n === 1 ? '' : 's'}`;
const hello = q => { const w = who(q.leg), n = who(q.leg + 1); return w ? `You are ${w.name}${q.leg ? ' now' : ''}. Carry ${count(q.lights)} to ${n ? n.name : 'the last runner, you'}` : `Your turn. Bring ${q.lights === 1 ? 'the last light' : q.lights === 2 ? 'both lights' : 'all ' + count(q.lights)} home`; };
const bye = (k, had) => `${who(k).name}: ${had ? LEGS[k].pass : 'All gone, but the lamp post lent us one.'}`;
const look = (k, mine) => { const w = who(k); return w ? { cols: w.cols, coat: w.coat, way: w.id, extra: g => RV.extra(w.id, g) } : { cols: mine }; };
// One step of the handover: the runner slows beside the next one. Returns true when the next stretch should begin.
function pass(S, C, t, dt, ground) {
  const to = C.end + STOP; S.x += (to - S.x) * Math.min(1, dt * 5); const y = ground(S.x); S.vy = S.y < y - .05 ? S.vy + 40 * dt : 0; S.y = Math.min(y, S.y + S.vy * dt); if (S.y >= y - .05) { S.y = y; S.on = C.pieces.findIndex(p => p.main && S.x >= p.x0 && S.x <= p.x1); } S.s = (to - S.x) * 5; return t >= OVER;
}
// The next runner, waiting with a lantern held out. They wave as you come, take the lights one by one, then run.
function next(g, S, C, t, time, ground, mine, given, play) {
  if (!C.relay || C.relay >= LEGS.length || C.end - S.x > 60) return; const o = look(C.relay, mine), run = Math.max(0, t - OFF), x = C.end + NEXT + run * run * 9, y = ground(x), here = t < 0 ? 0 : clamp(Math.floor((t - FLY - AIR) / EACH) + 1, 0, given);
  if (t < 0 && !S.saw && x - S.x < 26) { S.saw = 1; play('near'); }
  g.save(); if (!run) { g.translate(x * 2, 0); g.scale(-1, 1); } const v = run * 18, turn = x * F.stride(18, o.way), pose = run ? F.other(v, 0, o.way, turn) : null; if (run) F.sash(g, x, y, v, 0, o.way, time, o.cols); A.courier(g, Object.assign({ pose, x, y: y - (t < 0 ? Math.abs(Math.sin(time * 5)) * .5 : 0), phase: run ? turn : 1.57, vy: 0, time }, o)); g.restore();
  if (t < 0) { const w = who(C.relay); g.font = '800 1.23px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = .28; g.strokeStyle = A.INK; const s = w ? w.name : 'You'; g.strokeText(s, x, y - 4.6); g.fillStyle = w ? w.tag : A.LIGHT; g.fillText(s, x, y - 4.6); }
  for (let i = 0; i < given; i++) { const u = clamp((t - FLY - i * EACH) / AIR, 0, 1); if (t < 0 || !u) continue; const hx = x + 1.5 + i * .75 - run * 2.4, hy = y - 2.2 + Math.sin(time * 4 + i) * .2, sx = S.x - 1 - i * .5, sy = S.y - 1.6, e = u * u * (3 - 2 * u); A.pod(g, sx + (hx - sx) * e, sy + (hy - sy) * e - Math.sin(u * 3.14) * 3, .5, time); }
  if (here > (S.gave || 0)) { S.gave = here; play(here === given ? 'last' : 'light'); }
}
// The picture closes to a round of light on the runner and opens on the next road.
// In Calm mode it clouds over softly instead, in a colour neither dark nor bright.
function veil(g, W, H, k, x, y) { if (k <= 0) return; if (root.Feel && root.Feel.calm) { g.globalAlpha = Math.min(1, k * k * (3 - 2 * k)); g.fillStyle = '#8f86b8'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; return; } const R = Math.hypot(W, H) * (1 - k) * (1 - k); g.save(); g.fillStyle = A.INK; g.beginPath(); g.rect(0, 0, W, H); g.moveTo(x + R, y); g.arc(x, y, R, 0, 7, true); g.fill('evenodd'); g.restore(); }
const shut = t => clamp((t - SHUT) / (OVER - SHUT - .05), 0, 1);
// Four runners in a row, with the lantern's lights under each one who has finished.
function row(L, q, name) { return `<ol class="relay">${LEGS.map((l, k) => `<li class="${q && k < q.each.length ? 'on' : ''}"><canvas data-r="${k}" width="132" height="132"></canvas><b>${who(k) ? who(k).name : name}</b><small>${q ? count(q.each[k]) : L.find(c => c.id === l.road).name}</small></li>`).join('')}</ol>`; }
function faces(el, mine) { el.querySelectorAll('[data-r]').forEach(k => { const x = k.getContext('2d'); x.scale(33, 33); A.courier(x, Object.assign({ x: 2.05, y: 3.7, phase: 1.2, time: 0 }, look(+k.dataset.r, mine))); }); }
Object.assign(root.Relay, { who, look, count, hello, bye, pass, next, veil, shut, row, faces });
})(typeof window === 'undefined' ? globalThis : window);
