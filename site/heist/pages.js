// The pictures in the thief's journal. Each one is the real thing: a floor with nothing on it but this, drawn by the game's own hand, so it looks as it did when you met it.
((root) => {
  const C = root.Core, D = root.Deco, { part, stroke, grad, gold, glow, fan, box, oval } = D, INK = '#1c1019', PI = Math.PI, DOWN = PI / 2, W = C.W;
  let S = 2; // how big the game is drawing: the same size here keeps the furniture it has already painted

  // ---- a floor with nothing on it. Whatever new kinds of thing core.js learns to put on a floor are left off too.
  const blank = {}; function bare(loc) {
    const B = blank[loc] = blank[loc] || C.makeFloor(loc, 5, 5), F = { ...B }; for (const k in F) if (F[k] && typeof F[k] === 'object') F[k] = Array.isArray(F[k]) ? [] : null;
    return Object.assign(F, { kind: 'plain', show: null, tune: false, roll: 0, stage: 0, mood: 0, dark: 0, alarm: false, t: 1, start: { x: -900, y: -900 }, stairs: { x: -900, y: -900 } });
  }
  // A picture may stop half way when its time is up. What it has painted so far is kept by the game's own drawing, so the next try gets further.
  const LATER = new Error('later'); let until = Infinity;
  // play(building, what is on the floor, the point at the bottom middle of the picture, how close, the thief if they are in it): returns a drawing.
  const play = (loc, parts, x = 180, y = 306, close = 1, me = null) => g => {
    const F = Object.assign(bare(loc), typeof parts === 'function' ? parts() : parts), run = { loc, floor: F, f: 5, load: [], kit: [], perk: {}, x: -900, y: -900, dir: DOWN, face: DOWN, ring: 0, lit: 0, moving: 0, stride: 0, stun: 0, power: null, leap: null, ride: null, trick: null, ...(me || { gone: true }) }, copy = g.drawImage;
    g.save(); g.scale(close, close); g.translate(-x, -y); g.scale(1 / S, 1 / S);
    // bare: the empty room and its darkness are left out. The labels are too. Only what stands on the floor is painted.
    g.drawImage = (...a) => { copy.apply(g, a); if (performance.now() > until) throw LATER; }; for (const k of ['fillText', 'strokeText']) { const f = g[k]; g[k] = (s, ...a) => { if (/^([z♪♫!]|[2-9]|10)$/.test(s)) f.call(g, s, ...a); }; }
    try { root.Scenery.floor(g, run, [], { x: 0, y: 0, s: S, bare: true, tilted: true, still: true, heat: 0, zoom: 0, now: 1 }, 'magpie'); } finally { for (const k of ['drawImage', 'fillText', 'strokeText']) delete g[k]; g.restore(); }
  };
  const at = (o, x = 180, y = 300) => ({ x, y, dir: 0, mode: 'patrol', moving: 0, dizzy: 0, alert: 0, load: [], ...o });
  const guard = (loc, o = {}, x = 180, y = 306, k = 0.9) => play(loc, () => ({ guards: [at({ see: 74, ...o })] }), x, y, k), dog = (loc, o = {}) => play(loc, () => ({ guards: [at({ dog: true, see: 0, ...o })] }), 180, 306, 1.45);
  const owner = (loc, id, k = 0.86, o = {}) => play(loc, () => ({ owner: at({ id, mode: 'chase', dir: DOWN, ...o }) }), 180, 306, k), folk = (loc, o, x, k) => play(loc, () => ({ folk: at(o) }), x, 306, k);
  const spread = (loc, id, n, s, gap) => play(loc, () => ({ folk: { id, n, s, way: 1, c0: 0, c1: 3, lo: 2, hi: 4, x: 180, y: 330, dir: 0 } }), gap, 337, 0.98);
  const thief = (x = 180, y = 300, o = {}) => ({ x, y, ...o });

  const BIG = { chef: 0.72, singer: 0.8, jack: 0.7, walrus: 0.76, pirate: 0.75, magician: 0.8, panto: 0.8, knight: 0.9, mummy: 0.95, rex: 1, bear: 0.95, duck: 0.95, captain: 0.95, ballerina: 0.98 };
  // One drawing for each entry, feet at 0,0, in a picture 112 wide and 84 high (70 of it above the feet).
  // For something new: PIC.lift = play('hotel', () => ({ lift: {...} }), x, y, close), or any function (g) that draws it.
  const PIC = {
    'guard-hotel': guard('hotel', {}, 208), 'guard-museum': guard('museum', { dir: PI }, 154), 'guard-factory': guard('factory', {}, 206), 'guard-ship': guard('ship', { dir: PI }, 154), 'guard-theatre': guard('theatre', {}, 206),
    dozy: guard('museum', { type: 'dozy', mode: 'sleep', dir: DOWN }, 186, 306, 1), chief: guard('hotel', { type: 'chief', dir: DOWN, see: 0 }, 180, 306, 0.82), jewels: guard('theatre', { jewels: 1, dir: DOWN, see: 0 }, 184, 306, 0.94),
    'dog-hotel': dog('hotel'), 'dog-museum': dog('museum', { dir: PI }), 'dog-factory': dog('factory'), 'dog-ship': dog('ship', { dir: PI }), 'dog-theatre': dog('theatre'),
    ...Object.fromEntries(Object.entries(C.OWNERS).flatMap(([loc, l]) => l.map(([id]) => [id, owner(loc, id, BIG[id])]))), king: owner('hotel', 'king'),
    walker: folk('hotel', { id: 'walker', n: 1, v: 1, wait: 0 }, 184, 1.12), tour: spread('museum', 'tour', 6, 200, 172), wrapper: folk('factory', { id: 'wrapper', left: 0.9, done: false, dir: DOWN }, 180, 1.2), conga: spread('ship', 'conga', 6, 200, 172), understudy: folk('theatre', { id: 'understudy', mode: 'walk', n: 1, dir: DOWN }, 180, 1.15),
    rival: play('hotel', () => ({ rival: at({ mode: 'grab', name: '', dir: 0, moving: 1, load: [{ w: 9 }] }) }), 180, 306, 1.1),
    tiles: g => { g.save(); g.scale(0.78, 0.78); g.save(); g.beginPath(); g.ellipse(0, -10, 66, 27, 0, 0, 7); g.clip(); g.translate(-180, -300); root.Scenery.PLACES.hotel.floor(g, { ...bare('hotel'), tiles: [{ x: 108, y: 264, w: 144, h: 96 }], f: 1 }); g.restore(); play('hotel', {}, 180, 306, 1, thief(180, 294, { ring: 36, tile: true, dir: 0, moving: 1 }))(g); g.restore(); },
    spots: play('museum', () => ({ spots: [{ a: { x: 180, y: 292 }, b: { x: 180, y: 292 }, r: 34, period: 7, ph: 0 }] }), 180, 322, 0.76, thief(180, 296)),
    belts: play('factory', () => ({ belts: [{ y: 290, v: 60 }], loot: [{ x: 212, y: 290, kind: 'gold', w: 4, v: 1 }] }), 180, 314, 0.8, thief(158, 292, { dir: 0 })),
    roll: g => { g.save(); g.rotate(0.12); play('ship', () => ({ roll: 1, t: 2, loot: [{ x: 292, y: 300, kind: 'vase', w: 3, v: 1 }] }), 300, 310, 0.8, thief(256, 302, { dir: 0, moving: 1 }))(g); g.restore(); },
    barrel: play('ship', () => ({ barrels: [{ x: 180, y: 296, v: 60, turn: 0.4 }] }), 180, 306, 1.9),
    silence: play('theatre', () => ({ tune: true, t: 6.6 }), 180, 312, 0.78, thief(180, 296)),
    camera: play('hotel', () => ({ cams: [{ x: 132, y: 276, base: 0, dir: 0.42, see: 108, rest: 0, alert: 0 }] }), 178, 306, 1.05),
    dark: g => eyes(g),
    lanes: play('hotel', () => ({ kind: 'show', show: 'carnival', lanes: { y: 236, h: 44, n: 2, on: 2.5, warn: 0.8 }, t: 1.2 }), 82, 330, 0.64, thief(104, 314, { dir: PI, moving: 1 })),
    laser: play('hotel', () => ({ laser: { on: true, y: 282, from: 282, v: 185, wait: 0 } }), 304, 330, 1),
    walls: play('museum', () => ({ walls: [{ x: 180, y: 290, len: 104, th: 12, ang: -0.42, rest: 0, set: 0 }] }), 180, 304, 0.82),
    train: play('factory', () => { const F = { train: { x: 84, y: 290, w: 192, h: 188, v: 104, n: 4, gap: 31, way: 1 } }; F.t = 150 / 104; return F; }, 196, 310, 1.1),
    waves: play('ship', () => ({ waves: { y: 240, h: 74, n: 1, list: [{ i: 0, way: 1, t: C.WAVE.warn + 0.72 }] } }), 162, 324, 0.66),
    traps: play('theatre', () => ({ traps: { x: 40, y: 192, w: 56, h: 44, c: 5, r: 4, beat: 1.5, warn: 0.8, clock: 1.4, k: 0, way: 1, safe: ['2,1'] } }), 180, 336, 0.62),
    vent: play('hotel', () => ({ vents: [{ x: 156, y: 292 }, { x: 206, y: 292 }] }), 181, 316, 1.12),
    safe: play('hotel', () => ({ blocks: [{ x: 163, y: 277, w: 34, h: 26, look: 'safe' }], safe: { x: 180, y: 312, left: 1.4, open: false } }), 180, 308, 1.08),
    panel: g => { g.save(); g.translate(0, -24); g.scale(2, 2); root.Scenery.alarm(g, { left: 1.2, done: false }, 0); g.restore(); },
    lights: g => { g.save(); g.translate(0, -26); g.scale(2.1, 2.1); root.Scenery.lever(g, { left: 0.5 }, 0); g.restore(); },
    cart: play('hotel', () => ({ cart: { x: 180, y: 300, dir: 0, ready: true } }), 180, 308, 1.12),
    cake: g => { for (const [x, y, seed] of [[-37, 4, 1], [37, 7, 4]]) { g.save(); g.translate(x, y); root.Cake.patch(g, { left: 8, seed }); g.restore(); } g.save(); oval(g, 0, 3, 31, 6, '#00000050'); g.translate(0, -15); g.scale(1.75, 1.75); root.Cake.loot(g, 3); g.restore(); },
    pose: play('museum', () => ({ plinths: [{ x: 180, y: 298 }] }), 180, 308, 0.78, thief(180, 298, { posed: true })),
    feast: play('hotel', () => ({ blocks: [{ x: 140, y: 196, w: 80, h: 150, look: 'long', long: true, tall: true }], mob: [['chef', 104, 236], ['singer', 256, 236], ['butler', 104, 330], ['king', 256, 330]].map(([id, x, y]) => at({ id, mode: 'sleep', dir: DOWN }, x, y)) }), 180, 356, 0.35),
    bones: play('museum', () => ({ boss: { id: 'bones', x: 180, y: 296, dir: 0, mode: 'charge', t: 1, moving: 1 } }), 180, 308, 0.6),
    claw: play('factory', () => ({ boss: { id: 'claw', x: 180, y: 290, mode: 'drop', t: 0.6, r: 24 } }), 180, 312, 0.72),
    kraken: play('ship', () => ({ blocks: [{ x: 124, y: 226, w: 112, h: 104, look: 'pool' }], boss: { id: 'kraken', x: 180, y: 278, mode: 'fight', t: 1, arms: [{ mode: 'aim', t: 0.3, ang: 0.35 }] } }), 196, 350, 0.4),
    curtain: play('theatre', () => ({ boss: { id: 'show', x: 180, y: 290, r: 46, mode: 'fight', t: 0, to: { x: 180, y: 290 }, on: true } }), 180, 330, 0.68, thief(180, 296)),
    hand: guard('theatre', { hand: true, dir: PI, see: 60 }, 160),
    bath: play('hotel', () => ({ t: 1.38, stunt: { id: 'bath', y: 296, way: 1, mode: 'go', t: 0, x: 180, tail: 60, foam: 0 } }), 178, 316, 0.8),
    armour: play('museum', () => ({ stunt: { id: 'armour', y: 300, way: 1, trips: 0, suits: [146, 180, 214].map(x => ({ x, t: 0, down: false })) } }), 182, 300, 0.86),
    balloon: play('factory', () => ({ stunt: { id: 'balloon', x: 180, y: 296, home: { x: 180, y: 296 }, mode: 'puff', t: 0.5, dir: 0 } }), 180, 306, 0.72),
    cannon: play('ship', () => ({ stunt: { id: 'cannon', x: 176, y: 298, aims: [{ x: 300, y: 200 }, { x: 40, y: 200 }], k: 0, t: 0.2, ready: true, rest: 0, shots: 0, load: null, fly: null } }), 180, 306, 1.06),
    hook: play('theatre', () => ({ stunt: { id: 'hook', way: 1, mode: 'out', t: 0, turn: 0, y: 290, tip: 88, reach: 300, got: null } }), 56, 314, 0.86)
  };
  // A building in its own file: (window.Portraits = window.Portraits || []).push(brushes => ({ id: drawing })), before this file.
  for (const more of root.Portraits || []) Object.assign(PIC, more({ play, bare, guard, dog, owner, folk, spread, at, thief, DOWN }));
  // An odd room, seen from in front: its own wall, its own floor, and what is going on in it. sign: how far down the wall is hung, for a picture from further into the room.
  // The empty room is painted in two goes, floor and wall, and kept until another room is asked for, so stopping half way loses nothing.
  let set = null; const room = (id, parts, x, y, close, me, sign = 0) => g => {
    const T = g.getTransform(), key = [id, T.a, T.e, T.f].join(); if (!set || set.key !== key) { const c = document.createElement('canvas'); c.width = g.canvas.width; c.height = g.canvas.height; set = { key, c, n: 0 }; }
    const k = set.c.getContext('2d'); while (set.n < 2) { k.setTransform(T); k.scale(close, close); k.translate(-x, sign - y); if (set.n++) { root.Lift.WALLS[id](k); k.fillStyle = grad(k, 0, 0, 0, 16, '#00000066', '#00000000'); k.fillRect(0, 0, W, 16); } else root.Lift.ROOM[id](k); if (performance.now() > until) throw LATER; }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(set.c, 0, 0); g.restore();
    play('hotel', () => { const { S, ...F } = parts(); return { kind: 'lift', lift: id, odd: { t: 9, ...S }, ...F }; }, x, y, close, me)(g);
  };
  const block = (x, y, w, h, art) => ({ x: x - w / 2, y: y - h / 2, w, h, art, look: 'lift' }), run = (x, y, o = {}) => thief(x, y, { dir: 0, moving: 1, ...o });
  Object.assign(PIC, {
    lift: g => { g.save(); g.translate(-29.5, -65); root.Lift.cage(g, 59, 70, 0, true); g.restore(); }, // all six look like this until they are met
    'lift-1': room('pinball', () => ({ blocks: [], S: { bumps: [[118, 292, 20], [242, 292, 20], [180, 276, 17]].map(([x, y, r], i) => ({ x, y, r, hit: i === 2 ? 0.3 : 0, n: 0 })), aim: 0, ball: { x: 258, y: 340, mode: 'roll', t: 5, dir: 3.2 } } }), 180, 346, 0.52, run(158, 344, { dir: PI }), 262),
    'lift-2': room('puppies', () => ({ blocks: [block(98, 268, 60, 46, 'kennel')], S: { fans: 0, ring: 60, pups: [[196, 304], [176, 318], [216, 322], [152, 306], [190, 336], [150, 330], [228, 300]].map(([x, y], k) => ({ k, x, y, dir: 0, mode: 'love', moving: k % 3 ? 1 : 0 })) } }), 186, 342, 0.53, run(254, 318), 262),
    'lift-3': room('party', () => ({ blocks: [block(180, 306, 62, 46, 'cake')], loot: [{ x: 180, y: 322, kind: 'gateau', w: 6, v: 1, on: true }], guards: [[82, 290, 0], [278, 290, PI], [110, 312, 0], [250, 312, PI], [80, 338, 0], [280, 338, PI]].map(([x, y, dir], hat) => at({ odd: true, see: 0, hat, dir, moving: 0.4 }, x, y)), S: { mode: 'dance', bites: 0 } }), 180, 352, 0.47, null, 252),
    'lift-4': room('giant', () => ({ blocks: [block(180, 118, 128, 82, 'head')], S: { cross: false, hand: { mode: 'down', x: 92, y: 168, t: 0.4 } } }), 180, 178, 0.47, run(256, 178, { moving: 0.4 }), -34),
    'lift-5': room('ice', () => ({ blocks: [block(88, 74, 34, 28, 'snowman')], guards: [at({ mode: 'chase', see: 0, ix: 210, iy: 30, moving: 1, dir: 0.14 }, 156, 84)], S: { vx: 160, vy: 20, score: 1, cards: 7 } }), 180, 90, 0.49, run(248, 84)),
    'lift-6': room('contest', () => ({ blocks: [block(180, 296, 88, 34, 'podium')], S: { twins: [[116, 296, 3], [244, 296, 24], [92, 330, 17], [150, 334, 38], [210, 334, 10], [268, 330, 31]].map(([x, y, no], k) => ({ x, y, k, no, dir: DOWN, held: false })) } }), 180, 348, 0.49, thief(180, 340, { crowd: true }), 262)
  });
  // The three things that turn up in lost bags.
  for (const k of ['toy', 'paper', 'fish']) PIC[`gift-${k}`] = g => { g.translate(0, -28); g.scale(1.25, 1.25); root.Gifts.thing(g, k, 'magpie', 0.9); };
  // A new building's guard, dog and visitor, unless it has brought pictures of its own. (Every owner in core.js has one already.)
  for (const id in C.PLUG || {}) for (const [k, draw] of [[`guard-${id}`, () => guard(id)], [`dog-${id}`, () => dog(id)], [C.FOLK[id], () => folk(id, { id: C.FOLK[id], n: 1, mode: 'walk', dir: DOWN }, 180, 1.12)]]) if (!PIC[k]) PIC[k] = draw();
  // How much smaller to draw the tall ones, so hats, feathers and flames stay inside the frame. [size, step to the side]
  const FIT = { 'guard-factory': [0.84], 'guard-theatre': [0.84], dozy: [0.78], jewels: [0.82], 'dog-hotel': [0.97], 'dog-theatre': [0.76], singer: [0.88], mummy: [0.98], knight: [0.95], bear: [0.96], duck: [0.94], captain: [0.89, -4], pirate: [0.97], ballerina: [0.92], magician: [0.84], king: [0.92], walker: [0.72], wrapper: [0.84], tour: [0.76, -13], conga: [0.69, -7], rival: [0.81, 5], tiles: [0.9], spots: [0.8], belts: [0.8], roll: [0.84], silence: [0.77], pose: [0.93], feast: [0.89], curtain: [0.82], bath: [0.8, 6], balloon: [0.82], armour: [0.92], train: [0.82], waves: [0.86], barrel: [1.12] };
  // Plain shapes that need a hint of what is on them before they are met.
  const HINT = new Set(['safe', 'panel', 'lights', 'vent', 'belts', 'tiles', 'lanes', 'traps', 'tour', 'conga', 'barrel', 'walls', 'train', 'lift']);
  // Somebody's eyes in the dark.
  function eyes(g) { for (const [x, y, r] of [[-24, -44, 6.4], [22, -26, 5], [30, -58, 3.4]]) for (const k of [-1, 1]) { oval(g, x + k * r * 1.25, y, r * 1.02, r * 1.2, INK); oval(g, x + k * r * 1.25, y, r * 0.86, r, '#fff3c9'); oval(g, x + k * r * 1.25 + r * 0.2, y + r * 0.15, r * 0.36, r * 0.46, INK); } }

  // ---- the page behind each picture: a wall, a floor and a lamp, in the colours of the building it lives in.
  const ROOM = { any: ['#1d5a60', '#0d3037', '#5c2a22', '#2b1216'], hotel: ['#7b2236', '#3f0f1d', '#1d5f60', '#0c2c33'], museum: ['#3f5f74', '#1a2d3d', '#4a3a55', '#1d1728'], factory: ['#9a5a34', '#4d2a1c', '#35505f', '#14242e'], ship: ['#1f7286', '#0b3444', '#8a5a34', '#3c2216'], theatre: ['#8d1c3c', '#430a20', '#4c2f5e', '#1d1028'] }, U = 112, V = 84, UP = 69;
  function backdrop(g, loc) {
    const [a, b, c, d] = ROOM[loc] || (root.Scenery.PLACES[loc] || {}).room || ROOM.any; box(g, -U / 2, -UP, U, V, 0, grad(g, 0, -UP, 0, -10, b, a)); g.globalAlpha = 0.16; for (let i = -3; i < 4; i++) fan(g, i * 18, -34 - (i % 2 ? 9 : 0), 13, '#f3d694', 1, 5); g.globalAlpha = 1;
    box(g, -U / 2, -12, U, 40, 0, grad(g, 0, -12, 0, 15, c, d)); box(g, -U / 2, -14, U, 2.6, 0, gold(g, -U / 2, -14, U / 2, -11)); box(g, -U / 2, -11.4, U, 1.6, 0, '#00000055');
    glow(g, 0, -30, 58, '255,214,140', 0.42); g.globalAlpha = 0.34; oval(g, 0, 1, 34, 7, '#ffe2a0'); g.globalAlpha = 1;
  }
  function frame(g) { const q = g.createRadialGradient(0, -28, 34, 0, -28, 76); q.addColorStop(0, '#05080c00'); q.addColorStop(1, '#05080ca0'); g.fillStyle = q; g.fillRect(-U / 2, -UP, U, V); g.strokeStyle = '#1c1019'; g.lineWidth = 4; g.strokeRect(-U / 2, -UP, U, V); g.strokeStyle = gold(g, -U / 2, -UP, U / 2, V - UP); g.lineWidth = 1.5; g.strokeRect(-U / 2 + 2.6, -UP + 2.6, U - 5.2, V - 5.2); for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { const X = x * (U / 2 - 2.6), Y = y ? V - UP - 2.6 : -UP + 2.6, s = y ? -1 : 1; part(g, `M${X} ${Y} L${X - x * 9} ${Y} L${X} ${Y + s * 9}Z`, '#e3b768', [], 0.8, INK); } }
  // Paints an entry on a canvas of any size. ms: how long it may take. Out of time: nothing is changed on the canvas and it returns null, so ask again. Not met yet: the same picture as a dark shape. A missing or broken drawing leaves an empty page and never stops the game.
  let spare = null;
  function paint(c, e, met, ms = Infinity) {
    const g = c.getContext('2d'), s = c.width / U, base = () => { g.setTransform(s, 0, 0, s, c.width / 2, UP * s); };
    spare = spare || document.createElement('canvas'); spare.width = c.width; spare.height = c.height; const k = spare.getContext('2d'); k.setTransform(s, 0, 0, s, c.width / 2, UP * s); let ok = true; const id = !met && e.group === 'odd' ? 'lift' : e.id, [f, dx = 0] = FIT[id] || [1]; k.translate(dx, 0); k.scale(f, f); until = performance.now() + ms; try { if (PIC[id]) PIC[id](k); else ok = false; } catch (x) { if (x === LATER) return null; ok = false; } finally { until = Infinity; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height);
    base(); if (met) { backdrop(g, e.at); if (e.id === 'dark') box(g, -U / 2, -UP, U, V, 0, '#05070cd8'); } else { box(g, -U / 2, -UP, U, V, 0, grad(g, 0, -UP, 0, 15, '#5f7f80', '#32494d')); glow(g, 0, -30, 60, '214,232,214', 0.34); k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = HINT.has(id) ? 'source-atop' : 'source-in'; k.fillStyle = HINT.has(id) ? '#0b1c22e2' : '#0b1c22'; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = 'source-over'; }
    g.setTransform(1, 0, 0, 1, 0, 0); if (ok) g.drawImage(spare, 0, 0); base(); frame(g); return ok;
  }
  // ---- the small pictures on the hideout's five tabs, 24 across with the middle at 0,0
  const TAB = {
    crew: g => { part(g, 'M-11 -4 C-7 -8 -3 -6 0 -4 C3 -6 7 -8 11 -4 C11 4 6 7 2 3 Q0 1 -2 3 C-6 7 -11 4 -11 -4Z', '#d6304f', [['M-9 -4 C-6 -6 -3 -5 0 -3', '#ff93a3', 1.4]], 1.4); for (const k of [-1, 1]) oval(g, k * 5.2, -0.8, 2.6, 2, '#fff6dc'); },
    parlour: g => { part(g, 'M-7 -9 Q0 -12 7 -9 L7 3 L-7 3Z', '#2f9a96', [['M-5 -8 Q0 -10 5 -8', '#a8ebe2', 1.3]], 1.4); part(g, 'M-11 -2 Q-11 -5 -8 -5 Q-6 -5 -6 -2 L-6 2 L6 2 L6 -2 Q6 -5 8 -5 Q11 -5 11 -2 L11 8 L-11 8Z', '#1f7f7f', [['M-6 4.4 L6 4.4', '#0f4c50', 1.4]], 1.4); for (const k of [-1, 1]) box(g, k * 8 - 1.2, 8, 2.4, 3, 0.6, '#e3b768'); },
    workshop: g => { g.save(); g.rotate(0.78); part(g, 'M-2.4 -2 L-2.4 9 Q0 12 2.4 9 L2.4 -2 C6 -4 6 -9 3 -11.4 L2.4 -7 L0 -5.8 L-2.4 -7 L-3 -11.4 C-6 -9 -6 -4 -2.4 -2Z', '#c9d6da', [['M-0.8 -1 L-0.8 8', '#fff', 1.4]], 1.4); g.restore(); },
    museum: g => { box(g, -10.6, -10, 21.2, 20, 1.5, INK); box(g, -9.2, -8.6, 18.4, 17.2, 1, '#e3b768'); box(g, -6.4, -5.8, 12.8, 11.6, 0.6, '#17606a'); part(g, 'M-6 5.4 L-1.6 -1.4 L1.4 2 L3.4 -0.4 L6 3.4 L6 5.4Z', '#0c2c33', [], 0.6); oval(g, 3, -2.8, 1.6, 1.6, '#fff0b8'); },
    journal: g => { part(g, 'M-9 -9.6 Q-9 -11 -7.4 -11 L8 -11 L8 10.6 L-7.4 10.6 Q-9 10.6 -9 9Z', '#8d1c33', [['M-5.6 -11 L-5.6 10.6', '#5d1022', 2]], 1.4); box(g, -7.6, 7.2, 15, 2.2, 0.4, '#fff3d6'); g.fillStyle = '#f3c96a'; g.font = "400 11px 'Lilita One',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 1.6, -2); }
  };
  function tabs(rooms) { for (const b of rooms.children) { if (!TAB[b.dataset.room] || b.querySelector('canvas')) continue; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 78; c.setAttribute('aria-hidden', 'true'); g.setTransform(3, 0, 0, 3, 39, 39); TAB[b.dataset.room](g); b.prepend(c); } }

  // ---- the room. Pictures are painted a little in each frame, and only while the room is open: first what is near the screen, then the rest while nobody is scrolling.
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  let host = null, met = [], cards = new Map(), heads = null, wait = [], busy = false, page = null, eye = null, hid = [], moved = 0, below = [];
  const J = () => root.Journal, all = () => J().LIST.filter(e => !hid.includes(e.group) && !hid.includes(e.id)), open = id => met.includes(id), shown = () => host && host.offsetParent !== null;
  const SLICE = 5, begin = () => { if (!busy) { busy = true; requestAnimationFrame(work); } }; root.document?.addEventListener('scroll', () => { moved = performance.now(); }, { capture: true, passive: true });
  function work() {
    const t0 = performance.now(), left = () => SLICE - (performance.now() - t0); if (!shown()) { busy = false; return; } if (below.length) return requestAnimationFrame(work);
    if (!wait.length) { if (t0 - moved < 200) return setTimeout(work, 100); for (const k of cards.values()) if (!k.done) { k.due = true; wait.push(k); break; } }
    while (wait.length && left() > 1) { const k = wait[0]; if (paint(k.c, k.e, k.met, left() + 4 * (k.tries || 0)) === null) { k.tries = (k.tries || 0) + 1; break; } wait.splice(wait.indexOf(k), 1); k.due = false; k.done = true; k.tries = 0; }
    if (wait.length || [...cards.values()].some(k => !k.done)) requestAnimationFrame(work); else busy = false;
  }
  function want(k, first) { if (k.done || k.due) return; k.due = true; if (first) wait.unshift(k); else wait.push(k); begin(); }
  function fill(k, on, isNew) {
    k.b.classList.toggle('fresh', isNew); if (k.met === on) return; k.met = on; k.done = false; k.b.classList.toggle('unmet', !on); k.name.textContent = on ? k.e.name : 'Not met yet'; k.sub.textContent = on ? k.e.line : J().where(k.e); if (k.near) want(k);
  }
  // The first groups fill the screen at once. The rest join one in each frame, so opening the room never stops the page.
  const join = () => { if (below.length) { below.shift().hidden = false; requestAnimationFrame(join); } };
  function build(d) {
    host = d; host.replaceChildren(); cards = new Map(); wait = []; below = []; requestAnimationFrame(join); const top = el('div', 'jtop'), h = el('h3', '', 'The thief’s journal'), n = el('p', 'jcount'), bar = el('div', 'jbar'), list = el('div', 'jlist'), body = el('div'); bar.append(el('i')); top.append(h, n, bar, list); host.append(top, body); heads = { n, bar: bar.firstChild, group: {} };
    eye = root.IntersectionObserver ? new IntersectionObserver(all => { for (const x of all) { const k = cards.get(x.target.dataset.id); if (k && (k.near = x.isIntersecting)) want(k); } }, { rootMargin: '260px 0px' }) : null;
    for (const [id, title] of J().GROUPS) if (!hid.includes(id)) {
      const s = el('section'), t = el('h4'), a = el('span', '', title), c = el('em'), grid = el('div', 'jgrid'), go = el('button', 'jgo'), gc = el('em'); t.append(a, c); t.tabIndex = -1; s.append(t, grid); body.append(s); if (body.children.length > 1) { s.hidden = true; below.push(s); } go.append(el('span', '', title), gc); go.addEventListener('click', () => { for (const x of below.splice(0)) x.hidden = false; t.scrollIntoView({ block: 'start' }); t.focus({ preventScroll: true }); }); list.append(go); heads.group[id] = [c, gc, go];
      for (const e of all()) if (e.group === id) { const b = el('button', 'jcard'), pic = el('span', 'jpic'), cv = el('canvas'), name = el('strong'), sub = el('small'); b.dataset.id = e.id; cv.width = 336; cv.height = 252; cv.setAttribute('aria-hidden', 'true'); pic.append(cv); b.append(pic, name, sub); grid.append(b); const k = { e, b, c: cv, name, sub, met: null, done: false, near: !eye }; cards.set(e.id, k); b.addEventListener('click', () => turn(e.id, b)); if (eye) eye.observe(b); }
    }
  }
  // Opens the room. ids: what has been met. fresh: which of those are new since the last look. size: how big the game is drawing.
  function show(d, ids, fresh = [], size = 0, hides = []) {
    if (size > 0) S = Math.max(2, size); met = ids; if (host !== d || hid.join() !== hides.join()) { hid = hides; build(d); } shut(); const list = all(), had = list.filter(e => open(e.id)); heads.n.textContent = `${had.length} of ${list.length} met`; heads.bar.style.width = `${100 * had.length / list.length}%`; for (const id in heads.group) { const [n, of] = [had, list].map(a => a.filter(e => e.group === id).length); for (const x of heads.group[id].slice(0, 2)) x.textContent = `${n} of ${of}`; heads.group[id][2].classList.toggle('jfull', n === of); }
    for (const [id, k] of cards) fill(k, open(id), fresh.includes(id)); begin();
  }
  function shut() { if (!page) return; const { d, from, big } = page; page = null; wait = wait.filter(k => k !== big); d.remove(); if (from && from.isConnected) from.focus({ preventScroll: true }); }
  // One entry on a page of its own.
  function turn(id, from) {
    shut(); const d = el('div', 'jpage'), leaf = el('div', 'jleaf'), cv = el('canvas'), h = el('h3'), line = el('p', 'jline'), know = el('p', 'jknow'), where = el('p', 'jwhere'), row = el('div', 'jrow'), back = el('button', '', '‹'), done = el('button', 'go', 'Close'), next = el('button', '', '›'), list = all(), big = { c: cv }; let at = list.findIndex(e => e.id === id);
    const set = () => { const e = list[at], on = open(e.id); cv.width = 672; cv.height = 504; const k = cards.get(e.id); if (k && k.done) cv.getContext('2d').drawImage(k.c, 0, 0, 672, 504); wait = wait.filter(x => x !== big); Object.assign(big, { e, met: on, done: false, due: false, tries: 0 }); want(big, true); leaf.classList.toggle('unmet', !on); h.textContent = on ? e.name : 'Not met yet'; line.textContent = on ? e.line : 'Nobody in the crew will say what this is.'; know.replaceChildren(); if (on) know.append(el('b', '', 'Worth knowing'), document.createTextNode(e.know)); else know.append(el('b', '', 'Where to look'), document.createTextNode(e.look || `${J().where(e)}. Get close to it and it goes in the journal.`)); where.textContent = on ? J().where(e) : ''; where.hidden = !on; };
    const step = k => { at = (at + k + list.length) % list.length; set(); leaf.scrollTop = 0; };
    d.tabIndex = -1; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); h.id = 'jname'; d.setAttribute('aria-labelledby', 'jname'); h.setAttribute('aria-live', 'polite'); back.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page'); cv.setAttribute('aria-hidden', 'true'); const pic = el('span', 'jpic'); pic.append(cv);
    back.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1)); done.addEventListener('click', shut); d.addEventListener('click', e => { if (e.target === d) shut(); });
    d.addEventListener('keydown', e => { const all = [back, done, next], i = all.indexOf(document.activeElement); if (e.key === 'Escape') shut(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'Tab') all[(i + (e.shiftKey ? 2 : 1) + 3) % 3].focus(); else return; e.preventDefault(); e.stopPropagation(); });
    row.append(back, done, next); leaf.append(pic, h, line, know, where); const box2 = el('div', 'jbook'); box2.append(leaf, row); d.append(box2); host.append(d); page = { d, from, big }; set(); done.focus({ preventScroll: true });
  }
  root.Pages = { show, shut, tabs, HINT, PIC, FIT, play, paint, get size() { return S; }, set size(v) { if (v > 0) S = v; } };
})(globalThis);
