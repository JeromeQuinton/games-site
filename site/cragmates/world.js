// The Craglands: one painted map with ten towers on it, and later a door in the mountain. Lost land is grey; winning a tower brings the colour back.
(function (root) {
const A = root.Art, { SKIES, critter } = root.Scene, TAU = Math.PI * 2;
// x and y are shares of the map, chosen so that on every phone size no name covers the top of another tower. "road" is the tower you come from. "builds" are the two things you can put there.
const PLACES = [
  { x: .204, y: .875, road: null, cost: 4, builds: [['bakery', 'Bakery', 'Fresh bread every morning'], ['kites', 'Kite hill', 'The wind finally has a job']] },
  { x: .528, y: .802, road: 0, cost: 6, builds: [['market', 'Lantern market', 'Open until the lanterns go out'], ['stage', 'Music stage', 'Thrum is already practising']] },
  { x: .839, y: .868, road: 1, cost: 8, builds: [['garden', 'Night garden', 'Flowers that open after dark'], ['stars', 'Star tower', 'A very long telescope']] },
  { x: .148, y: .589, road: 0, cost: 6, builds: [['cabin', 'Snow cabin', 'Smoke from the chimney, boots by the door'], ['rink', 'Ice rink', 'Tuff keeps falling through']] },
  { x: .355, y: .415, side: -1, road: 3, cost: 8, builds: [['mill', 'Windmill', 'Puts all those gusts to use'], ['bell', 'Bell house', 'Toll says it’s slightly flat']] },
  { x: .169, y: .308, road: 4, cost: 10, builds: [['beacon', 'Beacon', 'You can see it from the temple'], ['sledge', 'Sledge run', 'Fast down, slow back up']] },
  { x: .858, y: .579, road: 3, cost: 8, builds: [['baths', 'Hot baths', 'The steam is behaving itself'], ['fruit', 'Fruit terrace', 'Everything grows in warm soil']] },
  { x: .653, y: .451, side: 1, road: 6, cost: 10, builds: [['forge', 'Forge', 'Cinder runs it'], ['glass', 'Glassworks', 'Mind the shelves']] },
  { x: .85, y: .298, road: 7, cost: 12, builds: [['balloon', 'Balloon dock', 'Next stop, anywhere'], ['fountain', 'Fire fountain', 'Perfectly safe from over there']] },
  { x: .509, y: .516, side: 1, road: 1, cost: 8, builds: [['scarves', 'Scarf shop', 'Loomlegs runs it now. Eight sleeves cost extra'], ['tree', 'Tree house', 'The ladder is optional for owls']] },
  // Hollow Mountain: a door in the giant's side. No road leads to it, and it isn't drawn until it opens.
  { x: .635, y: .238, side: -1, road: null, cost: 10, builds: [['worms', 'Glow-worm farm', 'They work nights'], ['drum', 'Heart drum', 'It keeps time with the giant']] }];
const DOOR = 10, TEN = PLACES.slice(0, DOOR);
const LANDMARK = ['The great tree is in bloom', 'The mountain lights are back', 'Balloons are flying again'];
let c;
const blob = (x, y, rx, ry, col, turn = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, TAU); c.fill(); };
const poly = (p, col) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const box = (x, y, w, h, col, r = 1.5) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const line = (x0, y0, x1, y1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const star = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
const glow = (x, y, r, col) => { const G = c.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, col); G.addColorStop(1, col.slice(0, 7) + '00'); c.fillStyle = G; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const lamp = (x, y, t) => { glow(x, y, 9 + Math.sin(t * 3 + x) * 1.5, '#ffd86a99'); blob(x, y, 2.4, 2.8, '#fff0a8'); };

const BUILD = {};   // town.js paints the buildings, the towers and the land
const fitTo = (w, h) => Math.max(.72, Math.min(1.45, w / 360, h / 400));
// "paint" is the finished land and "dull" its grey copy, both for the size in "size". "job" is a land still being painted, and "cast" is what stands on it.
let paint = null, dull = null, size = '', grain = 0, like = null, job = null, cast = null; root.document && document.addEventListener('repaint', () => { size = ''; paint = dull = job = cast = null; });
const seed = n => () => (n = n * 48271 % 2147483647) / 2147483647;
const xy = (i, w, h) => [PLACES[i].x * w, PLACES[i].y * h];
// A road bends a little, so the map doesn't look like a wiring plan.
const roadTo = (i, w, h) => { const [x0, y0] = xy(PLACES[i].road, w, h), [x1, y1] = xy(i, w, h), k = i % 2 ? 1 : -1; return [x0, y0, (x0 + x1) / 2 + (y1 - y0) * .16 * k, (y0 + y1) / 2 - (x1 - x0) * .16 * k, x1, y1]; };
const at = ([a, b, p, q, e, f], k) => { const m = 1 - k; return [m * m * a + 2 * m * k * p + k * k * e, m * m * b + 2 * m * k * q + k * k * f]; };

const grainOf = (w, h, d) => Math.max(2, Math.ceil(fitTo(w, h) * d - .05));   // how finely the small towers are painted: see scaleOf in carved.js
const sheet = (w, h, d) => { const e = document.createElement('canvas'); e.width = w * d; e.height = h * d; const q = e.getContext('2d'); q.scale(d, d); return [e, q]; };
function* landing(w, h, d) {
  const [e, q] = sheet(w, h, d); yield* root.World.landSteps(q, w, h, fitTo(w, h), { PLACES: TEN, roadTo, at, seed }); yield;
  paint = e; dull = null; size = [w, h, d].join(); grain = grainOf(w, h, d); like = [w, h, d];   // all at once, so a land that isn't finished is never shown
}
function fade() { if (dull) return; const [w, h, d] = like, [e, q] = sheet(w, h, d); q.drawImage(paint, 0, 0, w, h); q.globalCompositeOperation = 'saturation'; q.fillStyle = '#777'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; q.fillStyle = '#24395a94'; q.fillRect(0, 0, w, h); dull = e; }   // only needed until every tower is won
const begun = (w, h, d) => { const key = [w, h, d].join(); if (size === key) { job = null; return false; } if (!job || job.key !== key) job = { key, steps: landing(w, h, d) }; return true; };
function prepare(w, h, d) { if (begun(w, h, d)) { while (!job.steps.next().done); job = null; } }
// Everyone and everything standing on the map, each put down once on a tiny canvas, so that its parts are painted before the map is first shown.
const nook = root.document && Object.assign(document.createElement('canvas'), { width: 8, height: 8 }).getContext('2d');
function* standing(w, h, d, st) {
  const s = fitTo(w, h), put = f => { nook.setTransform(d, 0, 0, d, 900, 900); c = nook; f(); }, all = PLACES.map((p, i) => i).filter(i => i !== DOOR || st.open[i]);
  if (!st.grow.every((k, i) => k === 1 || i === DOOR)) { fade(); yield; }
  for (const i of all) { put(() => 0); for (const _ of spot(i, w, h, d, st, 1)) { yield; c = nook; root.Towers.turn(); } if (st.won[i] && st.grow[i] < 1) { put(() => 0); for (const _ of spot(i, w, h, d, { ...st, grow: PLACES.map(() => 1) }, 1)) { yield; c = nook; root.Towers.turn(); } } yield; }
  put(() => { c.scale(s, s); root.Carved.scale(c); if (st.done[0]) root.Carved.set(c, root.World.bits.bloom); if (st.done[2]) { c.scale(.58, .58); root.Carved.scale(c); root.Carved.set(c, root.World.bits.airship); } });
}
// How the painting stands for this size: "ready" when draw has nothing left to paint, "rough" when the land from before the screen changed size can stand in for the new one, and '' while there is nothing to show.
const state = (w, h, d) => { const key = [w, h, d].join(); return size === key && cast && cast.key === key && !cast.steps ? 'ready' : paint && cast && !cast.steps && grain === grainOf(w, h, d) ? 'rough' : ''; };
// Paints a little more of the map, for about "ms" thousandths of a second. "st" gives what draw takes, and is only asked when it is needed.
const pacer = root.document && root.Steps.pacer();
function ahead(w, h, d, st, ms, least) {
  if (state(w, h, d) === 'ready') return; const key = [w, h, d].join(), was = c; pacer.run(() => {
    if (begun(w, h, d)) { if (job.steps.next().done) job = null; return false; }
    if (!cast || cast.key !== key) cast = { key, steps: standing(w, h, d, st()) }; root.Towers.turn(); if (cast.steps && cast.steps.next().done) cast.steps = null; return !cast.steps;
  }, ms, least); c = was;
}
const POSE = t => ({ sway: t * 2, blink: Math.sin(t * .7) > .97 });
// One place and everyone at it. Each "yield" is a point where the painting ahead can stop for a while; draw runs straight through.
function* spot(i, w, h, d, st, T, shown = []) {
  const s = fitTo(w, h), [x, y] = xy(i, w, h), lit = st.won[i] && st.grow[i] > .3; c.save(); c.translate(x, y); c.scale(s, s); const side = PLACES[i].side || (PLACES[i].x > .5 ? -1 : 1);
    if (st.pick === i) { c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 1, 29 + Math.sin(T * 4) * 1.5, 10, 0, 0, TAU); c.stroke(); glow(0, -26, 48, '#ffe27a66'); }
    if (lit && st.built[i] !== undefined) { c.save(); c.translate(side * 40, 5); const k = st.pop === i ? Math.max(.01, 1 - Math.pow(1 - Math.min(1, st.popped), 3) * 1) * (1 + .25 * Math.sin(Math.min(1, st.popped) * Math.PI)) : 1; c.scale(k, k); blob(0, 1, 24, 6, '#0b3b3338'); BUILD[PLACES[i].builds[st.built[i]][0]](c, T + i); c.restore(); yield; }
    const now = (st.step || [])[i] || 0, was = st.rising && i in st.rising ? st.rising[i] : now; const left = lit && i !== DOOR && (st.stood || {})[i], bare = !!left && root.Towers.ready(i, left, s * d); yield; root.World.tower(c, i, T, lit, was, bare); yield;
    if (was !== now) { const y = 6 - 100 * st.rise; c.save(); c.beginPath(); c.rect(-40, y, 80, 110); c.clip(); root.World.tower(c, i, T, lit, now, bare); c.restore(); c.globalAlpha = Math.min(1, (1 - st.rise) * 5); box(-31, y - 1.2, 62, 2.4, '#fff6c8'); for (let k = 0; k < 6; k++) star(-28 + k * 11.2, y + Math.sin(k * 2.4 + st.rise * 14) * 7, 3.4, k % 2 ? '#ffd23f' : '#fff6c8'); c.globalAlpha = 1; }   // the new finish goes up from the ground
    if (bare) { root.Towers.draw(c, i); shown.push([x, y]); }   // who was standing there when it was last won. No road lamp hangs in front of them
    if (lit) root.DecorLook.map(c, i);
    if (st.hero[i]) { const u = lit ? root.DecorLook.rise(i) : 0; line(0, (u ? -62 : -56) - u, 0, -76 - u, 1.8, '#fff3dc'); poly([[1, -76 - u], [15, -71 - u], [1, -66 - u]], '#ffc21a'); star(6, -71 - u, 3.2, '#fff8d6'); }
    if (i === DOOR && !st.won[i]) for (let k = 0; k < 2; k++) { const u = (T * .22 + k * .5) % 1; c.globalAlpha = Math.min(1, u * 5, (1 - u) * 5); root.Dark.eyes(c, k ? 's' : 'n', k * 9 - 5, -13 - k * 9, .5); c.globalAlpha = 1; } else if (st.open[i] && !st.won[i]) { const kinds = i === 9 ? 'tnt' : i > 5 ? 'fon' : i > 2 ? 'pin' : 'nsh'; for (let k = 0; k < 3; k++) { const u = (T * .16 + k / 3) % 1; c.save(); c.globalAlpha = Math.min(1, u * 6, (1 - u) * 6); c.translate(-12 + k * 12, 2 - u * 52); c.scale(.34, .34); critter(c, kinds[k], T * 6 + k * 2); c.restore(); yield; } }
    if (lit) { const who = st.folk[i % st.folk.length], hop = Math.abs(Math.sin(T * 2.4 + i)) * 3; c.save(); c.translate(-side * 25, 6 - hop); c.scale(.42 * side, .42); A.figure(c, who, POSE(T + i)); c.restore(); yield; }
    if (i === 9 && !st.won[9]) { c.strokeStyle = '#ffffffb0'; c.lineWidth = 1; for (const [X, Y] of [[-19, -52], [19, -30]]) { for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + X; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * 19, Y + Math.sin(a) * 19); c.stroke(); } for (const q of [6, 11, 16]) { c.beginPath(); for (let k = 0; k < 7; k++) { const a = k * TAU / 6 + X; c.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } c.stroke(); } } if (st.open[9]) { const y = -26 + Math.sin(T) * 9; line(0, -58, 0, y - 12, 1, '#fff'); c.save(); c.translate(0, y); c.scale(.42, .42); critter(c, 'W', T * 3); c.restore(); yield; } }
    const boss = { 2: 'B', 5: 'Y', 8: 'Z', 9: 'W' }[i]; if (boss && lit && (st.told || {})[boss]) { c.save(); c.translate(side * (i === 9 ? -52 : 6), i === 9 ? -4 : 15); c.scale(.3, .3 + Math.sin(T * 1.6 + i) * .006); root.Story.asleep(c, boss, boss === 'Z' ? 'n' : 'u'); c.restore(); }   // at peace, beside the tower they used to climb
    if (!st.open[i]) { c.fillStyle = '#c9d8e066'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(Math.sin(T * .5 + k * 2 + i) * 9 - 6 + k * 7, -8 - k * 15, 27, 9, 0, 0, TAU); c.fill(); } }
    c.restore();
}
// "step" is each tower's finish (builders.js). While "rise" goes from 0 to 1, the towers in "rising" change from the step kept there to their new one.
// state: { won: [], open: [], built: {}, hero: {}, grow: [0 to 1 for each place], pick, folk: [mate numbers], calm, rough: draw with a land of another size for now }
function draw(ctx, w, h, d, st, t) {
  if (!st.rough || !paint) prepare(w, h, d); root.Towers.turn(); c = ctx; const s = fitTo(w, h), T = st.calm ? 0 : t, reach = i => st.grow[i] * (st.done[root.Rules.STAGES[i].map] ? 1.25 : 1) * Math.min(w * .34, h * .27);
  const whole = st.grow.every((k, i) => k === 1 || i === DOOR); if (!whole) fade(); c.drawImage(whole ? paint : dull, 0, 0, w, h);
  TEN.forEach((p, i) => { const r = reach(i); if (whole || r < 2) return; const x = p.x * w, y = p.y * h - 14 * s; c.save(); c.beginPath(); for (let a = 0; a <= 40; a++) { const q = a / 40 * TAU, k = r * (1 + .07 * Math.sin(q * 5 + i) + .05 * Math.sin(q * 9 + T * .8)); c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } c.clip(); c.drawImage(paint, 0, 0, w, h); c.restore(); if (st.grow[i] < 1) { c.strokeStyle = '#fff3a8'; c.lineWidth = 5 * (1 - st.grow[i]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); } });
  // The far hill is the Mountain Heart's head: two sleeping lids once the mates have worked that out, open eyes once it wakes
  const heard = st.told || {}; if (heard.shape) for (const d of [-1, 1]) { const x = w * .52 + d * 21 * s, y = h * .172, open = heard.wake && T % 6 < 5.8; c.lineCap = 'round'; if (open) { blob(x, y, 8.4 * s, 7 * s, '#241a1c'); blob(x, y, 7 * s, 5.8 * s, '#ffd23f'); blob(x + Math.sin(T * .4) * 1.8 * s, y + .8 * s, 3 * s, 3.4 * s, '#3a2018'); blob(x - 1.5 * s, y - 1.2 * s, 1.1 * s, 1.1 * s, '#ffffff'); } else { c.strokeStyle = '#1c4a30'; c.lineWidth = 2.6 * s; c.beginPath(); c.moveTo(x - 8 * s, y); c.quadraticCurveTo(x, y + 6 * s, x + 8 * s, y); c.stroke(); } }
  // the next place to go: gold footsteps along its road
  for (let i = 1; i < DOOR; i++) if (st.open[i] && !st.won[i]) { const R = roadTo(i, w, h); for (let k = 0; k < 9; k++) { const u = ((k + T * .8) / 9) % 1, [x, y] = at(R, u); blob(x, y, 2.4 * s, 2.4 * s, '#ffd23f'); } }
  const shown = [], order = PLACES.map((p, i) => i).filter(i => i !== DOOR || st.open[i]).sort((a, b) => PLACES[a].y - PLACES[b].y);
  for (const i of order) for (const _ of spot(i, w, h, d, st, T, shown));
  // The Webwood's landmark is a web of lamps, and winning every tower hangs lamps along every road
  if (st.won[9] && st.grow[9] === 1 && (st.told || {}).W) { const [x, y] = xy(9, w, h); c.save(); c.translate(x, y); c.scale(s, s); for (const [a, b, p, q] of [[-46, -34, 0, -70], [0, -70, 46, -34]]) { c.strokeStyle = '#ffffffb0'; c.lineWidth = 1; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + p) / 2, (b + q) / 2 + 14, p, q); c.stroke(); for (const u of [.25, .5, .75]) { const [X, Y] = at([a, b, (a + p) / 2, (b + q) / 2 + 14, p, q], u); lamp(X, Y + 4, T + X); } } c.restore(); }
  if (whole) for (let i = 1; i < DOOR; i++) { const R = roadTo(i, w, h); for (const u of [.3, .42, .54, .66]) { const [x, y] = at(R, u); if (!shown.some(([X, Y]) => Math.abs(x - X) < 23 * s && y < Y && y > Y - 62 * s)) lamp(x, y - 5 * s, T + i + u * 9); } }
  // a region with all three buildings gets its landmark
  if (st.done[0]) { const x = w * .5, y = h * .9; c.save(); c.translate(w * .62, h * .97); c.scale(s, s); root.Carved.scale(c); root.Carved.set(c, root.World.bits.bloom); for (let i = 0; i < 14; i++) { const u = (T * .12 + i / 14) % 1; blob(-24 + i * 3.7 + Math.sin(T + i) * 4, -44 + u * 46, 1.8, 1.3, '#ffd0e2'); } c.restore(); }
  if (st.done[1]) for (let i = 0; i < 3; i++) { const G = c.createLinearGradient(0, h * (.0 + i * .02), 0, h * .16); G.addColorStop(0, ['#5dffc400', '#7ad1ff00', '#ff7ad100'][i]); G.addColorStop(.6, ['#5dffc499', '#7ad1ff88', '#ff7ad177'][i]); G.addColorStop(1, '#ffffff00'); c.fillStyle = G; c.beginPath(); c.moveTo(0, h * .17); for (let x = 0; x <= w * .46; x += 8) { const k = 1 - (x / w / .46) ** 3; c.lineTo(x, h * (.17 - (.15 - i * .025) * k) + Math.sin(x * .03 + T * .7 + i * 2) * 7 * k); }; c.lineTo(w * .46, h * .17); c.fill(); }
  if (st.done[2]) for (let i = 0; i < 3; i++) { const x = w * (.6 + .16 * i) + Math.sin(T * .3 + i * 2) * 12, y = h * (.1 + .035 * (i % 2)) + Math.cos(T * .5 + i) * 5; c.save(); c.translate(x, y); c.scale(.58 * s, .58 * s); root.Carved.scale(c); root.Carved.set(c, root.World.bits.airship); c.restore(); }
}
const picture = (ctx, id, scale = 1.7) => { c = ctx; c.save(); c.scale(scale, scale); BUILD[id](c, 1.2); c.restore(); };
root.World = { fitTo, PLACES, LANDMARK, state, ahead, draw, picture, BUILD };
})(typeof self !== 'undefined' ? self : globalThis);
