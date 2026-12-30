// Thunderhead and Old Thrum, the second halves: a sleeping sky that wakes star by star, and a giant who gets to his feet.
// x, y and the words are those of courses.js and region-thunderworks.js. Nothing here is met on any other road.
(function (root) {
const { Long, Drift } = root, { THINGS, addFlow, clamp } = root.Core, { ease, sink } = Drift, tracing = S => S.hx < -1e8;

// ---- Thunderhead. Up here the rods are asleep. A star wakes them, and later each rod wakes the next.
// ['star', d, height, name]: run or jump through it, or through the thread it hangs from. It wakes every still rod of its name ahead of it.
THINGS.star = {
  make: it => ({ k: it[3] || 'a', wide: 60 }),
  touch(S, C, o, i, dx, dy) { if (S.ride || Math.hypot(dx, dy) > 2.3 && !(Math.abs(dx) < 1 && dy < 0 && dy > -THREAD)) return; S.got[i] = 1; addFlow(S, 1); S.ev.push(['starlit', i]); },
  // For the automatic players: a star too high to run through asks for a small jump.
  cue(S, C, hold, slip) { if (S.on < 0 || hold) return null; for (const i of root.Core.near(C, S.x + 4).items) { const o = C.items[i]; if (o.t === 'star' && o.hop && !S.got[i] && o.x > S.x && o.x - S.x < 3.4 + slip * S.s) return true; } return null; }
};
// ['still', d, height, { up, vx, k: name of its star, link: 1 if only the rod before it wakes it }]
THINGS.still = {
  make: it => { const q = it[3] || {}; return { up: q.up || 10, vx: q.vx || 12, k: q.k || 'a', link: q.link || 0, near: 13, wide: 60, by: [] }; },
  touch(S, C, o, i, dx, dy) { if (!tracing(S) && !awake(S, o)) return; THINGS.rod.touch(S, C, o, i, dx, dy); }
};
const THREAD = 13, awake = (S, o) => o.by.some(i => S.got[i]);
// Says which stars, or which rod, wake each rod.
function wake(C) {
  const all = C.items.filter(o => o.t === 'star' || o.t === 'still').sort((a, b) => a.x - b.x), last = {};
  for (const o of all) { if (o.t === 'star') { const q = last[o.k]; if (q && q.open) q.list.push(o); else last[o.k] = { open: 1, list: [o], rod: null }; o.hop = C.pieces.some(p => p.main && o.x > p.x0 && o.x < p.x1 && root.Core.surf(p, o.x, o.x) - o.y > 3); continue; }
    const q = last[o.k]; if (!q) throw Error('a rod with no star at ' + o.x); q.open = 0; o.back = o.link && q.rod ? [q.rod] : q.list; o.by = o.back.map(b => b.id); o.hang = q.rod || o.back[o.back.length - 1]; q.rod = o; }
}
// The way down goes back into the old storm.
THINGS.dusk = { make: () => ({ wide: 400, w: 400 }) };

// A leap whose things are written by their height above the edge you leave.
const leap = (w, dx, dy, list, o) => w.gap(dx, dy, list.map(([t, d, h, ...r]) => [t, d, +(h + dy * d / dx).toFixed(3), ...r]), o), DOWN = { up: -3, vx: 12.5 }, puff = d => Object.assign(sink(d), { look: 'nimbus' });
const QUIET = { name: 'works-quiet', sky: ['#050722', '#161a56', '#4c4aa6', '#c9a9dc'], sun: [.24, .22, 40, '#fdf6dc'], far: ['#7f8edc', '#5a68be', '#3f4a98'], mist: '#cdd8ff', grass: '#dfe6ff', lip: '#ffffff', soil: '#93a4ec', deep: '#4b58b4', leaf: ['#ffd23f', '#7fe0ff', '#8f7bff'], bloom: '#ffd23f', style: 'works', stars: 1, late: ['#0a0c34', '#3a3a94', '#e0a0c8'], flash: '#e8f0ff' };
Long.add('storm', { cut: 1031, look: QUIET,
  names: 'Into the Rain|Two Rods|The Tall Rod|Under the Coil|The Letter Beam|Coil and Rod|Spring and Rod|Three Plates|Out of the Storm|The Quiet Side|First Star|High Star|The Waiting Star|Two Roads of Stars|One Kept Star|Soft Clouds|The Last Soft Cloud|Two Thorns|The Long Line|Star by Star|One Star, One Rod|The Turn|One More Run|Rod to Rod',
  after(C, marks) { wake(C); C.starry = 1; for (const p of C.pieces) if (p.x0 > marks.half && p.x0 < marks.dive && !p.look) p.look = 'nimbus'; },
  road(w, at) { at('gate', 15); w
  .shot(-6, 48, { zoom: 9, up: 3 }).gap(32, 7, [['hoop', 13, 10.6]]).g(24, 3, .1, [['beacon', 10], ['row', 12, 6]]).say('Above the storm. How quiet it is', -20)
  .g(24, 1, 0, [['star', 13, 1.4], ['light', 18, 1.4]]).say('Catch a star and the rods wake', -20).g(12, 0, 0, [['line', 10, .5]]).shot(-6, 40, { zoom: 5, up: 4 });
  leap(w, 24, -3, [['still', 11, 6.4]]).g(20, 4, .2, [['beacon', 9], ['row', 10, 5]])
  // A star over a thorn, and one more chance at the edge.
  .g(28, 1, 0, [['bramble', 14, 1.6, 1.3, 1], ['star', 14.4, 4.1], ['line', 10.8, .15]]).g(12, 0, 0, [['line', 10, .5], ['star', 8, 1.4]]);
  leap(w, 40, -8, [['still', 11, 5], ['light', 18, 8.6], ['still', 25, 11]]).g(20, 3, 0, [['beacon', 8], ['row', 10, 5]])
  .g(32, 1, 0, [['bramble', 9, 1.6, 1.3, 1], ['line', 5.8, .14], ['star', 24, 1.4], ['line', 30, .5]]).say('Wait for the next star, then tap', -12)
  .shot(0, 46, { zoom: 7, up: 2 });
  leap(w, 45, -5, [['still', 11, 5, { up: 11 }], ['star', 16.5, 7.5, 'b'], ['still', 25, 9, { k: 'b' }]]).g(20, 4, .2, [['beacon', 9], ['row', 10, 5]])
  // Two roads: the low star is in your way, the high one takes a jump and wakes the upper rods.
  .g(34, 1, 0, [['star', 14, 4.6, 'h'], ['star', 26, 1.4, 'l'], ['bell', 21, 3.4]]).say('High star, high road', -30).g(25, 0, 0, [['bramble', 9, 1.6, 1.3, 1], ['line', 5.8, .14], ['line', 23, .5]]).shot(0, 60, { zoom: 8, up: 2 })
  .ledge(18, -8.6, 28, 2, [['row', 5, 6], ['light', 10, 1.4], ['light', 17, 1.4], ['star', 23, 1.4, 'd']]);
  leap(w, 25, 1, [['still', 10, 7, { k: 'h', up: 11 }], ['still', 11.5, 3.4, { k: 'l', up: 6 }]]).g(38, 2, 0, [['beacon', 9], ['bramble', 23, 3.4, 1.3], ['line', 19, .2], ['star', 33, 1.4, 'd']]).g(27, 0, 0, [['bramble', 14, 1.6, 1.3, 1], ['line', 10.8, .14], ['line', 25, .5]]);
  leap(w, 28, -3, [['still', 12, 5.5, { k: 'd' }], ['burr', 7, -1.2, 1.1]]).g(20, 3, .1, [['beacon', 9], ['row', 10, 5]])
  // Clouds too soft to stand on, then up from the last of them.
  .g(40, 1, 0, [['bramble', 15, 1.6, 1.3, 1], ['line', 11.8, .14], ['bell', 27, 3.4], ['line', 38.2, .14]]).say('Soft clouds. They sink', -10).gap(6.5, 0, [], puff(1.4)).g(16, 0, 0, [['light', 7, 3.4], ['line', 14.2, .14]]).gap(6.5, .8, [], puff(1.5)).g(16, 0, 0, [['star', 8, 1.4], ['line', 14.2, .14]]).gap(6.5, .8, [], puff(1.5)).g(17, 0, 0, [['beacon', 5], ['line', 15, .5]]);
  leap(w, 40, -7, [['still', 11, 5.4, { up: 11 }], ['burr', 17.5, 3.8, 1.2], ['still', 25, 10.5]]).g(20, 3, 0, [['beacon', 9], ['row', 10, 5]])
  // The long line: one star, and each rod wakes the next.
  .g(38, 1, 0, [['bramble', 14, 4, 1.3], ['line', 9.8, .3], ['bramble', 32, 1.6, 1.3, 1], ['line', 28.8, .14]]).g(14, 0, 0, [['beacon', 2], ['star', 6, 1.4], ['line', 12, .5]]).say('Each rod wakes the next. Keep going', -14).shot(0, 92, { zoom: 10, up: 4 });
  leap(w, 88, -14, [['still', 11, 5], ['still', 24, 10, { link: 1 }], ['burr', 31, 8.6, 1.2], ['still', 37, 14, { link: 1, up: 8 }], ['light', 43, 15.6], ['still', 50, 16, { link: 1, up: 8 }], ['burr', 57, 12.8, 1.2], ['still', 63, 19, { link: 1, up: 11 }]]).g(20, 3, 0, [['beacon', 9], ['row', 10, 5]])
  // Star by star.
  .g(44, 1, 0, [['bell', 13, 3.4], ['bramble', 22.5, 1.6, 1.3, 1], ['line', 19.4, .14], ['bramble', 37, 2.8, 1.3], ['line', 33.1, .2]]).g(14, 0, 0, [['beacon', 2], ['star', 6, 1.4], ['line', 12, .5]]).shot(0, 76, { zoom: 10, up: 3 });
  leap(w, 70, -7, [['still', 11, 5, { up: 11 }], ['star', 16.5, 7.5, 'b'], ['still', 25, 8.5, { k: 'b', up: 11 }], ['burr', 31, 6, 1.2], ['star', 30.5, 11, 'c'], ['still', 39, 12, { k: 'c', up: 11 }], ['star', 44.5, 14.5, 'e'], ['still', 53, 14, { k: 'e' }]]).g(20, 3, 0, [['beacon', 9], ['row', 10, 5]])
  // Down off the cloud tops, one last run across them, and over the edge.
  .g(28, 11, .5, [['bell', 13, 3.4], ['row', 15, 7]]).g(10, 1, -.5, [['free', 8.2, 1, 15]]).gap(20, 2, [['light', 10, 6]]).g(36, 3, 0, [['beacon', 5], ['bramble', 15, 1.6, 1.3, 1], ['line', 11.8, .14], ['bell', 25, 3.4], ['row', 27, 4]]).g(14, 1, 0, [['beacon', 3], ['star', 9, 1.4, 'z'], ['line', 12.2, .4]]).say('Now dive. Rod to rod', -12);
  at('dive', 2); at('home', 100); w.shot(-2, 116, { zoom: 11, up: -3 });
  leap(w, 112, 92, [['dusk', 26, -14], ...[0, 1, 2, 3, 4, 5, 6].map(n => ['still', 11 + n * 11.5, 2 - n * 12, Object.assign({ k: 'z' }, n < 6 ? DOWN : { up: 9, vx: 13 })]), ['light', 28.5, -15.5], ['light', 63, -51.6]], { look: 'sail' }).g(36, 6, 0, [['row', 14, 9]]).gap(0, 0, [], { look: undefined }).g(46, 1, 0); } });

// ---- Old Thrum. His heart is going, and he gets to his feet with you inside, then on his shoulder.
// heave: the floor lifts in slow heaves and holds still between them, because ground that rises eats a jump. keys: [from, to, how far it lifts]. The next gap is written from the height it ends at.
// wave: an arm that swings from the shoulder. keys: [from, to, the lean it comes to rest at].
const rises = keys => keys.reduce((n, k) => n + k[2], 0), get = (keys, look, o) => Object.assign({ heave: keys, look }, o);
function stir(C) {
  for (const o of C.items) if (o.t === 'brow') C.pieces.find(p => p.main && o.x + 9 > p.x0 && o.x < p.x1 + 14).face = o;
  for (const p of C.pieces) {
    if (!p.heave && !p.wave) continue; const a = p.x0, up = p.from == null ? 26 : p.from, lean = p.lean || .09;
    const rest = px => (1 - ease((px - a + 32) / 30)) * up;
    if (p.heave) p.bend = (x, px) => { let y = rest(px), k = 0; px = clamp(px, a - 40, p.x1); for (const [d, e, h] of p.heave) { const u = (px - a - d) / (e - d); y -= ease(u) * h; if (u > 0 && u < 1) k += Math.sin(u * Math.PI) ** 2 * (h > 0 ? -lean : lean); } return y + k * (x - clamp(px, a, p.x1)); };
    else p.bend = (x, px) => { let w = 0; px = clamp(px, a - 40, p.x1); for (const [d, e, to] of p.wave) w += (to - w) * ease((px - a - d) / (e - d)); return rest(px) + w * (x - a); };
    for (const o of C.items) if (o.x > p.x0 && o.x < p.x1 && o.t !== 'relay' && Math.abs(o.y - root.Core.surf(Object.assign({}, p, { bend: null }), o.x, 0)) < 9) { o.on = p; o.y += p.bend(o.x, o.x); }
    for (const [d, e, h] of p.heave || p.wave) C.items.push({ t: 'heft', x: a + d, y: root.Core.surf(p, a + d, a + d), id: C.items.length });
    C.main.forEach((y, n) => { const q = n * 2; if (q >= p.x0 && q <= p.x1) C.main[n] = root.Core.surf(p, q, q); });
  }
}
// Looks only: things so big that the road runs through them.
for (const t of ['hatch', 'furnace', 'lid', 'brow']) THINGS[t] = { make: it => ({ wide: 110, w: t === 'lid' ? 900 : 60, k: it[3] || 0 }) };
// The moment each heave begins: heard and felt, nothing more.
THINGS.heft = { touch(S, C, o, i, dx) { if (dx > 0 && S.on >= 0) { S.got[i] = 1; S.ev.push(['heft', i]); } } };

const DECK = { look: 'deck' }, HAND = { hand: 34, look: 'hand' }, valve = k => ({ ink: k, frail: 1e9, look: 'plate' });
const valves = (w, list) => { const n = list.reduce((a, p) => a + p[0] + p[2], 0); list.forEach((p, j) => w.gap(p[0], p[1], j ? [] : [['relay', 0, n]], valve(p[3])).g(p[2], 0, 0, p[4])); return w; };
const RISE1 = [[14, 28, 8], [43, 57, 8], [72, 86, 8]], RISE2 = [[12, 24, 8], [38, 50, 8], [64, 76, 8]], STRIDE = [[12, 24, 5], [38, 50, -5], [64, 76, 5]];
Long.add('thrum', { cut: 857, look: { name: 'works-inside', sky: ['#1c0a20', '#4a1630', '#a8382a', '#ffb04a'], sun: [.5, .62, 110, '#ffcf6a'], far: ['#8a3a30', '#5c2434', '#34162c'], mist: '#ff9a4a', grass: '#e0763a', lip: '#ffe0a0', soil: '#5a2a3a', deep: '#2a1226', leaf: ['#ffb52e', '#ff7a3d', '#2fa39a'], bloom: '#8ff5ff', style: 'works', late: ['#2a0e2a', '#8a2a30', '#ffb050'], flash: '#ffe2a0' },
  names: 'The Hush Behind|Belt and Run|Four Plates|Two Cannons|His Hand|The Second Hand|The Coil|The Beam|Up His Arm|Knocking|Awake|Inside Him|He Stirs|Higher|Nerves of Copper|The Ribs|Rib to Rib|He Stands|Nearly Upright|Out of the Chimney|On His Shoulder|He Walks|Hand to Hand|The First Hand|The Other Hand|He Waves|His Open Palm',
  after(C, marks) { stir(C); C.waking = 1; C.high = marks.high; for (const p of C.pieces) if (p.main && p.x0 > marks.half && p.x0 < marks.home + 1 && !p.look) p.look = p.x0 < marks.high ? 'deck' : 'cloth'; },
  road(w, at) { at('gate', 36); w
  .shot(-4, 56, { zoom: 12, up: 4 }).gap(50, 0, [['hatch', 36, 10], ['hoop', 13, 12.5], ['light', 26, 13]], DECK).g(35, 3, 0, [['furnace', 4, 12.5], ['beacon', 12], ['row', 14, 4], ['bell', 25, 3.4], ['line', 33.4, .14]]).say('Inside him. Hear his heart', -28);
  // The valves of his heart.
  valves(w, [[6, 0, 10, 1, [['line', 8.4, .14]]], [6, -1.2, 10, 0, [['line', 8.4, .14], ['light', 5, 3.6]]], [6, -1.2, 12, 1, [['bell', 6, 3.4], ['line', 10.4, .14]]], [6, -1.2, 10, 0, [['line', 8.4, .14]]]]).gap(6, 0, [], DECK).g(34, 3, 0, [['beacon', 9], ['row', 10, 4], ['bramble', 24, 1.6, 1.3, 1], ['line', 20.8, .14]])
  .g(12, 0, 0, [['line', 10, .5]]).say('He is getting up. Hold on', -10).shot(-4, 112, { zoom: 8, up: 3 })
  .gap(9, 0, [], get(RISE1, 'deck')).g(96, 0, 0, [['bramble', 36, 1.6, 1.3, 1], ['line', 32.8, .14], ['bell', 50, 3.4], ['bramble', 66.5, 2.4, 1.3], ['line', 62.8, .16], ['beacon', 70.5], ['light', 90, 1.4], ['line', 94.4, .5]])
  .gap(10, -rises(RISE1), [], DECK).g(47, 2, 0, [['beacon', 6], ['bramble', 19.5, 1.6, 1.3, 1], ['line', 16.3, .14], ['bramble', 33.5, 2.8, 1.3], ['line', 29.6, .2], ['line', 45, .5]])
  // Copper nerves.
  .shot(0, 56, { zoom: 8, up: 3 });
  leap(w, 52, -10, [['rod', 11, 5], ['burr', 18, 3.4, 1.2], ['rod', 24, 10.5], ['burr', 31, 9, 1.2], ['rod', 37, 14, { up: 8 }]], DECK).g(22, 3, 0, [['beacon', 9], ['row', 11, 5]])
  // Between the ribs.
  .g(26, 0, 0, [['bramble', 11, 1.6, 1.3, 1], ['line', 7.8, .14], ['beacon', 16], ['line', 24.4, .14]]).gap(6.5, 0, [], DECK).g(11, 0, 0, [['line', 9.4, .14]]).gap(6.5, -1, [], DECK).g(11, 0, 0, [['light', 5, 3.4], ['line', 9.4, .14]]).gap(6.5, -1, [], DECK).g(12, 0, 0, [['bell', 6, 3.4], ['line', 10.4, .14]])
  .gap(7, 0, [], DECK).g(47, 3, 0, [['beacon', 6], ['bramble', 22, 2.8, 1.3], ['line', 18.1, .2], ['bell', 33, 3.4], ['line', 45, .5]]).say('Up he goes!', -8).shot(-4, 104, { zoom: 9, up: 4 })
  .gap(9, 0, [], get(RISE2, 'deck')).g(80, 0, 0, [['bramble', 32, 1.6, 1.3, 1], ['line', 28.8, .14], ['bell', 44, 3.4], ['bramble', 57.5, 2, 1.3], ['line', 54, .16], ['beacon', 61.5], ['light', 73, 1.4], ['line', 78.4, .14]])
  .gap(7, -rises(RISE2), [], DECK).g(18, 0, 0, [['beacon', 7], ['line', 16.4, .14]])
  // Out through the chimney on his head.
  .shot(26, 96, { zoom: 13, up: 6 }); leap(w, 104, -10, [['lid', 41, 18], ['cannon', 6, 3.6, 'next', { T: 1, win: .4, per: 1.5 }], ['cannon', 28, 8, 'bank', { T: 2.2, win: .42, per: 1.6, big: 1 }], ['hoop', 58, 24.3], ['light', 73, 25.4]]); at('high', -1); w
  .g(22, 3, 0, [['brow', 22, 10.5], ['beacon', 12], ['row', 14, 6]]).say('On his shoulder. Look how high', -20)
  .g(12, 0, 0, [['line', 10, .5]]).say('He is walking. Mind the steps', -8).shot(-4, 100, { zoom: 9, up: 2 })
  .gap(9, 0, [], get(STRIDE, 'cloth')).g(96, 0, 0, [['bramble', 31, 1.6, 1.3, 1], ['line', 27.8, .14], ['bell', 44, 3.4], ['bramble', 57.5, 2, 1.3], ['line', 54, .16], ['light', 57.5, 4.4], ['beacon', 61.5], ['bell', 72, 3.4], ['bramble', 87.5, 1.6, 1.3, 1], ['line', 84.3, .14]])
  .gap(9, -rises(STRIDE)).g(36, 3, 0, [['beacon', 6], ['bramble', 21.5, 1.6, 1.3, 1], ['line', 18.3, .14], ['line', 34.4, .14]]).say('Hand to hand', -8)
  .shot(-4, 96, { zoom: 9, up: -1 }).gap(8, 1, [], HAND).g(26, 0, 0, [['beacon', 5], ['bell', 16, 3.4], ['line', 24.4, .5]]).gap(16, -3, [], HAND).g(26, 0, 0, [['beacon', 5], ['bramble', 14, 1.6, 1.3, 1], ['line', 10.8, .14], ['light', 14, 4.2]]).g(4, -1, -.5, [['gust', 2, 20, 14]])
  .gap(26, -4, [['light', 13, 8.4]]).g(20, 3, 0, [['beacon', 9], ['row', 11, 4]])
  .g(12, 0, 0, [['line', 10.4, .14]]).say('He waves. Run down his arm', -10); at('home', 0); w.shot(-6, 190, { zoom: 14, up: 0 })
  .gap(8, 1, [], { wave: [[16, 30, -.1], [46, 62, .06], [78, 92, 0]], look: 'sleeve' }).g(96, 26, .1, [['brow', 0, 10, 2], ['row', 8, 5], ['bell', 38, 3.6], ['row', 40, 3], ['bramble', 70, 1.6, 1.3, 1], ['line', 66.8, .14], ['beacon', 75], ['light', 88, 1.4]]).g(6, -2, -.6, [['gust', 3, 23, 15]])
  .gap(54, 16, [['hoop', 14, 15], ['hoop', 28, 14.4], ['hoop', 41, 9]]).g(22, 6, .1, [['row', 8, 6]]).g(46, 1, 0); } });

if (!root.Art) return;
// ---- drawing
const A = root.Art, { disc, poly, mix, halo, yAt, CREAM, INK, LIGHT } = A, TAU = Math.PI * 2, STAR = '#ffe27a', PALE = '#cfe0ff', LIVE = '#7df9ff', slow = () => root.Feel && root.Feel.calm ? .4 : 1;
const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const slab = p => { const a = new Path2D(); p.ys.forEach((y, n) => n ? a.lineTo(p.x0 + n * .5, y) : a.moveTo(p.x0, y)); return a; };
const spark = (g, x, y, r, col, turn = 0) => { g.fillStyle = col; g.beginPath(); for (let n = 0; n < 10; n++) { const a = turn - TAU / 4 + n * TAU / 10, q = n % 2 ? r * .46 : r; n ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
// Ground made of cloud. The soft ones are thin and shed drops.
A.PIECE.nimbus = {
  build(p) {
    const r = A.rnd(p.x0 * 3 | 0), soft = p.drift === 'sink', len = p.x1 - p.x0, round = (path, x, y, q) => { path.moveTo(x + q, y); path.arc(x, y, q, 0, TAU); }; p.top = slab(p); p.body = new Path2D(); p.belly = new Path2D(); p.light = new Path2D(); p.soft = soft;
    for (let x = p.x0 + 1.3; x <= p.x1 - 1.2; x += 1.9) { const e = Math.min(x - p.x0, p.x1 - x), q = Math.min(1.5 + r() * .5, e + .3), y = yAt(p, x); round(p.body, x, y + q + .05, q); if (r() < .6) round(p.light, x - .3, y + q * .9 + .25, q * .55); }
    for (let x = p.x0 + 2.4; x <= p.x1 - 2.2; x += soft ? 3.4 : 2.7) { const e = Math.min(x - p.x0, p.x1 - x, 11), q = soft ? 1.1 + r() * .5 : 1.5 + e * .17 + r() * .8, y = yAt(p, x) + (soft ? 2.6 : 2.4 + e * .26 + r()); round(p.belly, x, y, q); }
    p.fill = slab(p); p.fill.lineTo(p.x1 - 1.4, yAt(p, p.x1) + 2.2); for (let x = p.x1 - 2; x > p.x0 + 1.6; x -= 2) p.fill.lineTo(x, yAt(p, x) + 2.4); p.fill.closePath();
    p.lamps = []; if (!soft && len > 24) for (let x = p.x0 + 7; x < p.x1 - 6; x += 9 + r() * 9) p.lamps.push([x, 1.1 + r() * 1.5, r() < .5 ? 1 : -1]);
  },
  draw(g, p, was, time, S, x0, x1) { const t = QUIET;
    g.fillStyle = t.deep; g.fill(p.belly); g.fillStyle = p.soft ? '#b9a4ea' : t.soil; g.fill(p.body); g.fill(p.fill); g.fillStyle = p.soft ? '#d9c8f8' : mix(t.soil, t.grass, .6); g.fill(p.light);
    if (p.soft) for (let x = p.x0 + 2; x < p.x1; x += 2.6) { const u = (time * .7 * slow() + x * .37) % 1; g.globalAlpha = 1 - u; disc(g, x, yAt(p, x) + 3.4 + u * 4, .2, '#e8dcff'); } g.globalAlpha = 1;
    // Small star reeds, well under a runner's knees.
    g.lineCap = 'round'; for (const [x, h, d] of p.lamps) { if (x < x0 - 2 || x > x1 + 2) continue; const y = yAt(p, x), s = Math.sin(time * 1.2 * slow() + x) * .15; g.strokeStyle = t.deep; g.lineWidth = .16; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - h, x + d * .7 + s, y - h); g.stroke(); disc(g, x + d * .7 + s, y - h + .1, .24, STAR); }
    g.lineCap = g.lineJoin = 'round'; g.save(); g.translate(0, .28); g.strokeStyle = t.grass; g.lineWidth = .8; g.stroke(p.top); g.restore(); g.strokeStyle = '#ffffff'; g.lineWidth = .28; g.stroke(p.top);
  }
};
// The wide catch: a striped sail stretched between brass posts.
A.PIECE.sail = {
  build(p) { p.top = slab(p); },
  draw(g, p, t, time, S, x0, x1) {
    g.lineCap = g.lineJoin = 'round'; for (let x = p.x0 + 1, n = 0; x < p.x1; x += 6, n++) { if (x < x0 - 3 || x > x1 + 3) continue; const y = yAt(p, x); line(g, [[x, y + 1.2], [x, y + 40]], t.deep, .9); line(g, [[x, y + 1.2], [x, y + 40]], '#ffb52e', .5); line(g, [[x, y + 7], [x + 6, yAt(p, x + 6) + 2.4]], t.deep, .34); }
    g.save(); g.translate(0, .95); g.strokeStyle = t.deep; g.lineWidth = 2.3; g.stroke(p.top); g.strokeStyle = CREAM; g.lineWidth = 1.7; g.stroke(p.top); g.setLineDash([3, 3]); g.lineCap = 'butt'; g.strokeStyle = '#ff7a3d'; g.stroke(p.top); g.setLineDash([]); g.restore(); g.strokeStyle = '#ffffff'; g.lineWidth = .3; g.stroke(p.top);
    for (const x of [p.x0, p.x1]) { const y = yAt(p, x); disc(g, x, y + .9, 1.3, t.deep); disc(g, x, y + .9, .95, '#ffb52e'); }
  }
};
// The dotted line from a star to its rods, or from rod to rod: faint while they sleep, bright awake, whole once it has been ridden.
function thread(g, o, S, C) {
  const lit = awake(S, o), rode = S.got[o.id]; if (S.x > o.x + 30) return;
  const b = o.hang; g.lineCap = 'round'; g.globalAlpha = rode ? .75 : lit ? .8 : .32; if (!rode) g.setLineDash([.1, 1.1]); line(g, [[b.x, b.y], [o.x, o.y]], lit || rode ? STAR : PALE, rode ? .2 : .3); g.setLineDash([]); g.globalAlpha = 1;
}
A.DRAW.star = (g, o, S, t, time, got) => {
  const y = o.y + Math.sin(time * 1.6 * slow() + o.x) * .12; g.save(); g.lineCap = 'round';
  g.globalAlpha = got ? .25 : .8; line(g, [[o.x, y - 1.2], [o.x, o.y - THREAD]], STAR, .13); for (let n = 1; n < 5; n++) disc(g, o.x, o.y - n * 2.6, .17, CREAM); g.globalAlpha = 1;
  if (got) { const h = o.hit ? Math.max(0, 1 - (time - o.hit) * 1.6) : 0; if (h) { g.globalAlpha = h; g.strokeStyle = STAR; g.lineWidth = .3; g.beginPath(); g.arc(o.x, y, 1.4 + (1 - h) * 5, 0, TAU); g.stroke(); } }
  else { halo(g, o.x, y, 4.2, STAR, .85); spark(g, o.x, y, 1.75, INK); spark(g, o.x, y, 1.42, STAR); spark(g, o.x, y, .7, '#ffffff'); }
  g.restore();
};
A.DRAW.still = (g, o, S, t, time, got, C) => {
  thread(g, o, S, C); if (got || awake(S, o)) return A.DRAW.rod(g, o, S, t, time, got, C);
  // Asleep: the same mast with its head tucked under two shut lids.
  const nod = Math.sin(time * .9 * slow() + o.x) * .05; g.save(); g.translate(o.x, o.y); g.lineCap = g.lineJoin = 'round'; line(g, [[0, 0], [0, 7]], t.deep, .7); line(g, [[0, 0], [0, 7]], '#8391d6', .36); for (const y of [2, 3.1, 4.2]) { g.fillStyle = t.deep; g.beginPath(); g.ellipse(0, y, 1.05, .32, 0, 0, TAU); g.fill(); } g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, 7.6, 2.3, 1.15, 0, 0, TAU); g.fill(); g.fillStyle = t.soil; g.beginPath(); g.ellipse(0, 7.5, 2, .9, 0, 0, TAU); g.fill();
  g.rotate(nod); disc(g, 0, 0, 1.3, INK); disc(g, 0, 0, 1.05, '#7c88cc'); g.fillStyle = '#a9b5ee'; g.beginPath(); g.arc(0, 0, 1.05, Math.PI, 0); g.fill(); g.strokeStyle = INK; g.lineWidth = .2; for (const d of [-.45, .45]) { g.beginPath(); g.arc(d, .12, .28, .2, Math.PI - .2); g.stroke(); }
  g.restore();
};
// Falling through the cloud tops: white for a moment, and the old storm is on the other side.
A.DRAW.dusk = (g, o, S, t, time, got, C) => {
  if (C.starry && C.gate && S.mode === 'run') { const want = S.x > o.x ? C.base : S.x < o.x - 1 && S.x > C.gate ? C.look : C.theme; if (C.theme !== want) { C.theme = want; if (root.Feel) root.Feel.start(C); } }
  const near = clamp(1 - Math.abs(S.x - o.x) / 11, 0, 1), w = 46; g.save();
  for (const [dy, q, col, a] of [[3.4, 5.4, '#6f7fd0', .9], [0, 4.6, '#a9b8f4', .95], [-2.6, 3.4, '#e8eeff', 1]]) { g.fillStyle = col; g.globalAlpha = a; g.beginPath(); for (let n = -9; n <= 9; n++) { const x = o.x + n * w / 9, y = o.y + dy + Math.sin(n * 2.1 + dy) * 1.1 + Math.sin(time * .5 * slow() + n) * .2, e = q * (1 - Math.abs(n) / 14); g.moveTo(x + e, y); g.arc(x, y, e, 0, TAU); } g.fill(); }
  if (near) { g.globalAlpha = near * near * .92; g.fillStyle = '#e8eeff'; g.fillRect(S.x - 70, S.y - 60, 140, 120); } g.restore();
};
{ const R = A.REG[2], was = R.on; R.on = (e, S, C, fx) => { if (e[0] === 'starlit') { const o = C.items[e[1]]; o.hit = fx.time; fx.puff(o.x, o.y, 18, STAR, 7, 1); fx.note('Awake!', STAR); fx.buzz(14); if (root.Sound) root.Sound.play('hoop'); } else if (e[0] === 'heft') { fx.shake(.22); fx.buzz(18); if (root.Sound && root.Sound.drift) root.Sound.drift('isleup'); } else was(e, S, C, fx); }; }

// ---- Old Thrum, inside and out
const SKIN = '#1d6f78', SKIN2 = '#2fa39a', RIM = '#9ff0dc', DARK = '#0a222c', BRASS = '#ffb52e', COPPER = '#d8622a', EMBER = '#ffd23f', HIGH = 79, surf = root.Core.surf;
A.T[HIGH] = { name: 'works-high', home: 2, sky: ['#2562b4', '#6fb6ea', '#ffd7a4', '#fff2cc'], sun: [.68, .4, 84, '#fffbe0'], far: ['#9cc4e4', '#6f9cc8', '#4a78a8'], mist: '#fff3e0', grass: '#ff7a3d', lip: '#ffe6a8', soil: '#1d5a68', deep: '#0f3440', leaf: ['#ffb52e', '#2fa39a', '#ff5a2a'], bloom: '#8ff5ff', style: 'works', late: ['#1c56ac', '#8ccdf2', '#fff0b8'], flash: '#fff8e0' };
const cog = (g, x, y, q, n, a, col, hole) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); for (let k = 0; k < n; k++) { const b = k / n * TAU, w = TAU / n; for (const [u, f] of [[0, .82], [.16, 1], [.44, 1], [.6, .82]]) { const X = Math.cos(b + w * u) * q * f, Y = Math.sin(b + w * u) * q * f; k || u ? g.lineTo(X, Y) : g.moveTo(X, Y); } } g.closePath(); g.fill(); if (hole) { disc(g, 0, 0, q * .54, hole); g.fillStyle = col; for (let k = 0; k < 3; k++) { g.rotate(TAU / 6); g.fillRect(-q * .6, -q * .09, q * 1.2, q * .18); } disc(g, 0, 0, q * .2, col); } g.restore(); };
const box = (g, x, y, w, h, q, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, q); g.fill(); };
// Points along a piece as it lies at this moment, only as far as the screen reaches.
const along = (p, S, x0, x1, o = 0) => { const q = [], a = Math.max(p.x0, x0 - 3), b = Math.min(p.x1, x1 + 3); for (let x = a; x < b; x += p.bend ? 1 : 1.5) q.push([x, surf(p, x, S.x) + o]); if (b > a) q.push([b, surf(p, b, S.x) + o]); return q; };
const beat = time => { const u = time * .85 % 1; return Math.exp(-((u - .12) ** 2) / .006) + .6 * Math.exp(-((u - .36) ** 2) / .008); };
// The wheels that lift him. They hang in his chest and turn only while the floor is moving, so you can see each heave coming to its end.
function wheels(g, p, t, S, x0, x1) {
  const Y = p.ys[0], a = surf(p, S.x, S.x) * .17, far = mix(t.soil, t.far[0], .35), near = mix(t.far[0], '#ff9a4a', .12), N = [[0, -9, 9, 14, 1, far], [13.4, -14.5, 5.6, 9, -1.555, near], [-3, -27, 7.4, 12, -1.166, near], [15, -31, 10.6, 16, .85, far]];
  for (let x = p.x0 + 4; x < p.x1 + 6; x += 29) for (const [X, H, q, n, w, c] of N) if (x + X > x0 - 12 && x + X < x1 + 12) cog(g, x + X, Y + H, q, n, a * w, c, t.deep);
  for (let x = p.x0 + 20; x < p.x1; x += 29) if (x > x0 - 3 && x < x1 + 3) { const y = Y - 21 + Math.sin(a * 2 + x) * 3; line(g, [[x, Y - 70], [x, y]], t.deep, 2.2); line(g, [[x, Y - 70], [x, y]], '#a87a68', 1); box(g, x - 1.8, y - 1, 3.6, 2.4, .5, '#d8923a'); }
}
// Copper deck on pistons.
A.PIECE.deck = { build() { }, draw(g, p, t, time, S, x0, x1) {
  const top = along(p, S, x0, x1); if (top.length < 2) return; const off = d => top.map(q => [q[0], q[1] + d]); g.lineCap = 'butt'; g.lineJoin = 'round'; if (p.heave) wheels(g, p, t, S, x0, x1);
  for (let x = p.x0 + 4; x < p.x1 - 1; x += 11) { if (x < x0 - 3 || x > x1 + 3) continue; const y = surf(p, x, S.x); line(g, [[x, y + 2], [x, y + 40]], t.deep, 2.2); line(g, [[x, y + 2], [x, y + 9]], '#c9a27a', 1); line(g, [[x, y + 8], [x, y + 40]], t.soil, 1.5); box(g, x - 1.4, y + 7.6, 2.8, 1, .3, BRASS); }
  line(g, off(1.7), t.deep, 3.8); line(g, off(1.6), '#a8482a', 2.8); line(g, off(.55), '#e8803c', 1.1); g.lineCap = 'round'; line(g, top, '#ffe2a6', .3);
  for (let x = Math.ceil((Math.max(p.x0, x0) - p.x0) / 2.4) * 2.4 + p.x0 + .8; x < Math.min(p.x1 - .4, x1); x += 2.4) disc(g, x, surf(p, x, S.x) + 2.2, .24, '#ffc070');
  for (const x of [p.x0, p.x1]) if (x > x0 - 3 && x < x1 + 3) { const y = surf(p, x, S.x); box(g, x - .7, y - .1, 1.4, 3.6, .4, t.deep); box(g, x - .45, y + .1, .9, 3.1, .3, BRASS); }
} };
// His shoulder: skin like a hillside, with a brass plate here and there.
A.PIECE.cloth = { build() { }, draw(g, p, t, time, S, x0, x1) {
  const top = along(p, S, x0, x1); if (p.face) brow(g, p.face, S, t, time); if (top.length < 2) return; const off = d => top.map(q => [q[0], q[1] + d]), shape = (d, col) => { g.fillStyle = col; g.beginPath(); top.forEach((q, n) => { const e = Math.min(q[0] - p.x0, p.x1 - q[0]), y = q[1] + (e < 3 ? (3 - e) * (3 - e) * .12 : 0) * (d ? 1 : 0) + d; n ? g.lineTo(q[0], y) : g.moveTo(q[0], y); }); for (let n = top.length - 1; n >= 0; n -= 3) { const e = Math.min(top[n][0] - p.x0, p.x1 - top[n][0], 16); g.lineTo(top[n][0], top[n][1] + 5 + e * 1.1); } g.closePath(); g.fill(); };
  g.lineJoin = 'round'; shape(.2, DARK); g.save(); g.translate(0, -.5); shape(.4, SKIN); g.restore(); g.lineCap = 'round'; line(g, off(.6), SKIN2, 1.3); line(g, top, RIM, .3);
  for (let x = p.x0 + 6; x < p.x1 - 5; x += 13) { if (x < x0 - 4 || x > x1 + 4) continue; const y = surf(p, x, S.x), k = root.Core.clamp((surf(p, x + 1, S.x) - surf(p, x - 1, S.x)) / 2, -1, 1); g.save(); g.translate(x, y); g.rotate(Math.atan(k)); box(g, -2.6, 2, 5.2, 2.7, .7, DARK); box(g, -2.3, 2.2, 4.6, 2.2, .5, BRASS); for (const d of [-1.7, 1.7]) disc(g, d, 3.3, .3, COPPER); g.restore(); }
  g.globalAlpha = .4 + beat(time) * .5; line(g, off(6.4).map((q, n) => [q[0], q[1] + (n % 4 < 2 ? .5 : -.5)]), EMBER, .3); g.globalAlpha = 1;
} };
// His head: he watches you go by, blinks, smiles, and smokes at the chimneys. s: size.
function head(g, x, y, s, S, time, glad) {
  const c = slow(), bob = Math.sin(time * .9 * c) * .5, dx = S.x - x, dy = S.y - y, d = Math.hypot(dx, dy) || 1, lookX = dx / d * Math.min(1, d / 8), lookY = dy / d * Math.min(1, d / 8), u = (time * .23) % 1, shut = u > .965 ? .12 : 1;
  g.save(); g.translate(x, y + bob); g.scale(s, s); g.rotate(clamp(lookX * .05, -.06, .06) + Math.sin(time * .7 * c) * .02); g.lineCap = g.lineJoin = 'round';
  for (const q of [-9, 0, 9]) { const h = Math.abs(q) * .3; for (let n = 0; n < 3; n++) { const v = (time * .32 * c + n / 3 + (q + 9) * .04) % 1; g.globalAlpha = (1 - v) * .75; disc(g, q - v * 6, -23 + h - v * 14, 1.4 + v * 3, n % 2 ? CREAM : '#ffe2b0'); } g.globalAlpha = 1; box(g, q - 2.5, -22 + h, 5, 12, .8, DARK); box(g, q - 2, -21.4 + h, 4, 11, .6, COPPER); box(g, q - 2.9, -22.6 + h, 5.8, 2, .6, DARK); box(g, q - 2.5, -22.2 + h, 5, 1.3, .4, BRASS); }
  box(g, -17, -14, 34, 30, 10.4, DARK); box(g, -16.2, -13.2, 32.4, 28.4, 9.8, SKIN); box(g, -16.2, -13.2, 32.4, 9.4, 7, SKIN2); g.strokeStyle = RIM; g.lineWidth = .5; g.beginPath(); g.moveTo(-10, -12.7); g.lineTo(10, -12.7); g.stroke();
  for (const e of [-16.6, 16.6]) { disc(g, e, 1, 3.1, DARK); disc(g, e, 1, 2.5, BRASS); disc(g, e, 1, .9, COPPER); }
  for (const e of [-7, 7]) { halo(g, e, -.4, 8, EMBER, .7); g.save(); g.translate(e, -.4); g.scale(1, shut); disc(g, 0, 0, 4.4, DARK); disc(g, 0, 0, 3.7, EMBER); disc(g, lookX * 1.7, lookY * 1.7, 1.75, INK); disc(g, lookX * 1.7 - .6, lookY * 1.7 - .7, .6, CREAM); g.restore(); line(g, [[e - 3.4, -6.4 - (glad ? .7 : 0)], [e, -7.6 - (glad ? .9 : 0)], [e + 3.4, -6.4 - (glad ? .7 : 0)]], DARK, 1.1); }
  // A wide smile of piano-key teeth.
  g.fillStyle = DARK; g.beginPath(); g.moveTo(-10, 6.4); g.quadraticCurveTo(0, 8.4, 10, 6.4); g.quadraticCurveTo(8.5, glad ? 14.8 : 12.6, 0, glad ? 15 : 13); g.quadraticCurveTo(-8.5, glad ? 14.8 : 12.6, -10, 6.4); g.fill(); g.save(); g.clip(); for (let n = -3; n <= 3; n++) box(g, n * 2.7 - 1.15, 6.4, 2.3, 4.2 + (3 - Math.abs(n)) * .3, .5, CREAM); g.restore(); for (const e of [-12.4, 12.4]) disc(g, e, 7.6, 1.9, '#ff8a5a');
  g.restore();
}
A.DRAW.brow = () => { }; // drawn behind the ground he stands on, so it never hides an edge
function brow(g, o, S, t, time) {
  if (o.k === 2) { // Chest and shoulder behind the arm.
    const br = Math.sin(time * .9 * slow()) * .4; g.save(); g.translate(o.x - 13, o.y + 18 + br); for (const [k, col] of [[.7, DARK], [0, SKIN]]) { g.fillStyle = col; g.beginPath(); g.moveTo(-24 - k, 60); g.quadraticCurveTo(-30 - k, 6, -16, -9 - k); g.quadraticCurveTo(0, -13 - k, 15 + k, -7 - k); g.quadraticCurveTo(25 + k, 8, 20 + k, 60); g.fill(); } const q = 5.6 + beat(time) * .5; halo(g, -1, 9, q * 2.6, '#ff7a2a', .8); cog(g, -1, 9, q + 1.2, 14, time * .5 * slow(), BRASS); disc(g, -1, 9, q - .4, DARK); disc(g, -1, 9, q - .9, mix('#ff5a2a', EMBER, Math.min(1, beat(time)))); for (const [l, v] of [[2.6, .4], [3.8, 2]]) line(g, [[-1, 9], [-1 + Math.cos(time * v) * l, 9 + Math.sin(time * v) * l]], CREAM, .5); g.restore(); head(g, o.x - 13, o.y, .62, S, time, 1); return; }
  head(g, o.x, o.y, .6, S, time, 0);
}
A.DRAW.heft = () => { };
// The door in his chest, seen from outside. Past it you are inside, and it is gone.
A.DRAW.hatch = (g, o, S, t, time, got, C) => {
  if (S.x > C.gate || C.theme !== C.base) return; const x = o.x + 14; g.save(); g.translate(x, o.y); for (const [k, col] of [[.8, DARK], [0, SKIN]]) { g.fillStyle = col; g.beginPath(); g.moveTo(-30 - k, 70); g.quadraticCurveTo(-34 - k, -4, -20 - k, -22 - k); g.quadraticCurveTo(0, -31 - k, 24, -26 - k); g.quadraticCurveTo(64 + k, -18, 62 + k, 70); g.fill(); }
  g.lineCap = 'round'; for (const q of [16, 34]) { line(g, [[q, -24], [q + 1.5, 70]], DARK, .5); for (let y = -20; y < 60; y += 5) disc(g, q + 1.6 + y * .016, y, .42, BRASS); } for (let n = 0; n < 4; n++) { box(g, 20.5, -14 + n * 9, 10.5, 5.6, 1.4, DARK); box(g, 21, -13.5 + n * 9, 9.5, 4.6, 1.1, n % 2 ? COPPER : SKIN2); } g.globalAlpha = .5 + beat(time) * .5; for (const q of [-1, 1]) line(g, [[-14, q * 9], [-16, q * 15], [-22, q * 17], [-23, q * 26]], EMBER, .5); g.globalAlpha = 1;
  g.restore(); head(g, x + 7, o.y - 34, 1, S, time, 1); g.save(); g.translate(o.x, o.y); halo(g, 0, 0, 17, '#ff9a3a', .9); cog(g, 0, 0, 10.4, 16, time * .4 * slow(), DARK); cog(g, 0, 0, 9.8, 16, time * .4 * slow(), BRASS); disc(g, 0, 0, 7.8, DARK); disc(g, 0, 0, 7, '#ff9a3a'); disc(g, 0, 0, 4.6 + beat(time) * .6, '#ffe08a');
  // The leaves of the door draw back as you come.
  const open = ease((S.x - o.x + 34) / 22); g.fillStyle = COPPER; g.strokeStyle = DARK; g.lineWidth = .3; for (let n = 0; n < 6; n++) { g.save(); g.rotate(n * TAU / 6 + open * .6); g.beginPath(); g.moveTo(7.2, 0); g.arc(0, 0, 7.2, 0, TAU / 6); const q = 7.2 * open; g.lineTo(Math.cos(TAU / 6) * q, Math.sin(TAU / 6) * q); g.lineTo(q, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.restore();
};
// Inside: his heart, a clock over a furnace.
A.DRAW.furnace = (g, o, S, t, time, got, C) => {
  if (C.theme !== C.look) return; g.save(); g.translate(o.x, o.y);
  const b = beat(time), q = 8.2 + b * .7; halo(g, 0, 0, q * 3, '#ff7a2a', .75 + b * .2); for (const s of [-1, 1]) { line(g, [[s * 7, 0], [s * 16, -5], [s * 26, -3], [s * 60, -12]], t.deep, 3); line(g, [[s * 7, 0], [s * 16, -5], [s * 26, -3], [s * 60, -12]], '#b8502a', 2); } cog(g, 0, 0, q + 1.8, 16, time * .5 * slow(), BRASS); disc(g, 0, 0, q - .5, DARK); disc(g, 0, 0, q - 1.2, mix('#ff5a2a', EMBER, Math.min(1, b)));
  for (let n = 0; n < 12; n++) { const a = n / 12 * TAU; line(g, [[Math.cos(a) * (q - 3), Math.sin(a) * (q - 3)], [Math.cos(a) * (q - 1.9), Math.sin(a) * (q - 1.9)]], CREAM, .45); } for (const [l, v] of [[3.6, .4], [5.2, 2.4]]) line(g, [[0, 0], [Math.cos(time * v) * l, Math.sin(time * v) * l]], CREAM, .7); g.restore();
};
// Out of the chimney: smoke for a moment, then open sky.
A.DRAW.lid = (g, o, S, t, time, got, C) => {
  if (S.mode === 'run' && C.waking && C.gate) { const want = S.x > o.x ? HIGH : S.x > C.gate ? C.look : C.theme; if (C.theme !== want) { C.theme = want; if (root.Feel) root.Feel.start(C); } }
  if (S.x > o.x + 60 || S.x < o.x - 90) return; const near = clamp(1 - Math.abs(S.x - o.x) / 14, 0, 1); g.save(); g.translate(o.x, o.y); g.rotate(-.5);
  if (S.x <= o.x) { g.globalAlpha = .4; box(g, -26, -7.5, 27, 15, .6, DARK); g.globalAlpha = 1; for (const y of [-7.5, 7.5]) { box(g, -26, y - 1.5, 27, 3, .6, DARK); box(g, -26, y - 1, 26.6, 2, .4, COPPER); } for (const y of [-7.5, 7.5]) { box(g, -1.8, y - 2.4, 4.4, 4.8, 1, DARK); box(g, -1.3, y - 1.9, 3.4, 3.8, .7, BRASS); } halo(g, 3, 0, 16, '#fff2cc', .9); }
  else { box(g, -27, -9.4, 28, 18.8, 1, DARK); box(g, -27, -8.7, 27.4, 17.4, .8, COPPER); box(g, -27, -8.7, 27.4, 5, .8, '#f08a4a'); box(g, -2.4, -11, 5.4, 22, 1.4, DARK); box(g, -1.8, -10.4, 4.2, 20.8, 1.1, BRASS); }
  g.restore(); for (let n = 0; n < 9; n++) { const u = (time * .5 * slow() + n / 9) % 1; g.globalAlpha = (1 - u) * .7; disc(g, o.x + 3 + u * 16, o.y - 2 - u * 13 + (n % 3 - 1) * 3, 2 + u * 3.4, n % 2 ? CREAM : '#ffe2b0'); } g.globalAlpha = 1;
  if (near) { g.globalAlpha = near * near * .9; g.fillStyle = '#fff4dc'; g.fillRect(S.x - 80, S.y - 60, 160, 120); g.globalAlpha = 1; }
};
// The arm that waves, with an open hand at the end of it.
A.PIECE.sleeve = { build() { }, draw(g, p, t, time, S, x0, x1) {
  const b = p.x1, y = surf(p, b, S.x), f = Math.sin(time * 2.2 * slow()) * .12; g.lineCap = g.lineJoin = 'round'; if (p.face) brow(g, p.face, S, t, time);
  if (b < x1 + 30) for (let n = 0; n < 4; n++) { const a = -.95 + n * .36 + f, L = [10, 12, 12, 10.5][n], X = b - 3 + n * 1.2, Y = y + 3.4 + n * 2; for (const [w, c] of [[4.4, t.deep], [3.3, n % 2 ? mix(SKIN, SKIN2, .3) : SKIN]]) line(g, [[X, Y], [X + Math.cos(a) * L * .55, Y + Math.sin(a) * L * .55 + 1], [X + Math.cos(a) * L, Y + Math.sin(a) * L]], c, w); disc(g, X + Math.cos(a) * L, Y + Math.sin(a) * L, 1.05, SKIN2); }
  A.PIECE.arm.draw(g, p, Object.assign({}, t), time, S, x0, x1);
} };
})(typeof window === 'undefined' ? globalThis : window);
