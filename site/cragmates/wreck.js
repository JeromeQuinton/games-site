// The wrecking stone, a power: a heavy stone on a rope above the tower. Hold the button, and the rope pays out down the side and back up. Let go, and the stone swings right across the tower at that height.
// The rules come first and need no page. Everything is worked out in the wall's own units: across from 0 to 400, and up from the foot of the tower. Loads before core.js; Wreck.dress() runs after props.js.
(function (root) {
const W = 72, H = 84, ROWS = 6, MID = 200, TOP = ROWS * H + 66, EDGE = 182;
// "high" and "low" are how far the rope runs, in ledges, and "down" the seconds that takes. "swing" is how long the stone is in the air. "wind" is the seconds it takes to wind up by itself: knock-offs fill it faster, like any power.
// "power" is the hit, which grows with the critters' own strength to the "keep". Each critter already hit makes the next hit "gather" harder. "knock" is how long whoever holds on slides, and "bump" the share of a power's usual knock that a boss takes.
const N = { high: 4.7, low: .55, down: 1.5, swing: .66, wind: 27, power: 40, keep: .6, gather: .15, knock: 1.6, bump: .5, reach: 45, big: 62 };
const NAMES = [[8, 'Demolished!'], [6, 'Wrecker!'], [4, 'Smash!']];
const make = () => ({ side: -1, hold: null, swing: null, from: N.high, swings: 0, top: 0 });
// How low the arc's lowest point is after holding for t seconds.
const lowAt = t => { const u = t / N.down % 2, k = u < 1 ? u : 2 - u; return N.high + (N.low - N.high) * (k * k * (3 - 2 * k)); };
const rope = low => TOP - low * H, wide = low => Math.asin(Math.min(.996, EDGE / rope(low)));
const at = (low, a) => ({ X: MID + Math.sin(a) * rope(low), Y: TOP - Math.cos(a) * rope(low) });
const angle = (s, u) => s.side * Math.cos(Math.PI * Math.max(0, Math.min(1, u))) * wide(s.low);
const spot = k => ({ X: 20 + k.x * W + W / 2, Y: k.y * H }), size = k => k.boss && !k.small || k.giant ? N.big : N.reach;
const ready = g => !!g.rope && !g.over && g.charge >= 1 && !g.rope.swing, canHold = g => ready(g) && !g.rope.hold;
const racing = g => g.critters.some(k => k.rush && !k.fall);
// Who the stone would meet if it were let go now. The opening pack is swept off whatever the height.
function caught(g, low) { const out = []; for (const k of g.critters) { if (k.fall || k.y < -.45) continue; if (k.rush) { out.push(k); continue; } const p = spot(k), gap = Math.abs(Math.hypot(p.X - MID, p.Y - TOP) - rope(low)); if (gap < size(k) && Math.abs(Math.atan2(p.X - MID, TOP - p.Y)) <= wide(low) + .1) out.push(k); } return out; }
// How far a critter is from the stone's path. Aiming for the middle matters, because they keep climbing while it swings.
const off = (k, low) => { const p = spot(k); return Math.abs(Math.hypot(p.X - MID, p.Y + .1 * H - TOP) - rope(low)); };
// The best height to let go at, for a player who can't hold the button, and for the tower's own swing at the opening pack.
function best(g) { const pack = g.critters.filter(k => k.rush && !k.fall); if (pack.length) return Math.max(N.low, Math.min(N.high, pack.reduce((t, k) => t + k.y, 0) / pack.length - .5)); let low = 2.5, top = 0; for (let h = N.low; h <= N.high; h += .15) { const v = caught(g, h).reduce((t, k) => t + 1 + k.y * .25 + (k.boss ? 2 : 0) + (1 - off(k, h) / size(k)) * .4, 0); if (v > top) { top = v; low = h; } } return low; }
function hold(g, own) { if (!canHold(g)) return false; g.rope.hold = { t: 0, low: N.high }; own.say(g, 'ropeout', {}); return true; }
function pay(g, dt) { const h = g.rope && g.rope.hold; if (h) { h.t += dt; h.low = lowAt(h.t); } }
function drop(g) { if (g.rope && g.rope.hold) { g.rope.from = g.rope.hold.low; g.rope.hold = null; } }   // put it back without swinging
function free(g, own, low) { const o = g.rope; if (!ready(g)) return false; low = low !== undefined ? low : o.hold ? o.hold.low : best(g); o.swing = { side: o.side, low, t: 0, n: 0, met: {}, chain: { n: 0 } }; o.hold = null; o.swings++; g.charge = 0; own.say(g, 'ropeswing', { low, side: o.side }); return true; }
function step(g, own, DT) {
  const o = g.rope, s = o.swing; if (!s) { if (g.charge < 1 && g.wave) g.charge = Math.min(1, g.charge + DT / N.wind * own.winding(g)); return; }
  const a = at(s.low, angle(s, s.t / N.swing)); s.t += DT; const b = at(s.low, angle(s, s.t / N.swing)), dir = -s.side;
  g.pouring = true;
  for (const k of g.critters.slice()) {
    if (k.fall || s.met[k.id]) continue; const p = spot(k);
    if (k.rush) { if ((p.X - b.X) * dir > 0) continue; }
    else { const dx = b.X - a.X, dy = b.Y - a.Y, u = Math.max(0, Math.min(1, ((p.X - a.X) * dx + (p.Y - a.Y) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(p.X - a.X - dx * u, p.Y - a.Y - dy * u) > size(k)) continue; }
    s.met[k.id] = 1; s.n++; const was = g.critters.length; own.hurt(g, k, k.rush ? 99 : N.power * (1 + N.gather * (s.n - 1)) * own.toughness(g) ** N.keep * own.boost(g), true, s.chain); own.say(g, 'wreck', { x: k.x, y: k.y, n: s.n, dir, key: s.chain, type: k.type });
    if (k.fall) k.fall.dx = dir * (1.6 + g.rand() * 1.4), k.fall.v = 3.2 + g.rand() * 1.4; else if (k.boss) own.reel(g, k, N.bump); else { k.slip = Math.max(k.slip, N.knock); k.to = null; k.slow = Math.max(k.slow, 1.2); }
    for (const n of g.critters.slice(was)) s.met[n.id] = 1;   // the small ones out of a giant are let past
  }
  for (const w of g.webs) if (!s.met['w' + w.id] && Math.hypot(20 + w.c * W + 36 - b.X, (w.r + .3) * H - b.Y) < N.reach) { s.met['w' + w.id] = 1; own.tear(g, w, 9); }
  g.pouring = false;
  if (s.t < N.swing) return; o.swing = null; o.side = -s.side; o.from = s.low; o.top = Math.max(o.top, s.n); own.say(g, 'swept', { n: s.n, low: s.low, name: (NAMES.find(([n]) => s.n >= n) || [0, ''])[1] });
}
const PARK = { X: 158, Y: ROWS * H + 26 };
// Where the stone is now, in the wall's units.
function where(g, now, calm) {
  const o = g.rope; if (o.swing) return at(o.swing.low, angle(o.swing, o.swing.t / N.swing)); if (o.hold) return at(o.hold.low, o.side * wide(o.hold.low));
  const home = { X: MID + o.side * PARK.X, Y: PARK.Y }; if (g.charge >= 1 || !o.swings) return calm ? home : { X: home.X + Math.sin(now / 420) * 3, Y: home.Y }; const e = at(o.from, o.side * wide(o.from)), v = g.charge, u = calm ? v : (Math.floor(v * 14) + Math.min(1, v * 14 % 1 * 2.5)) / 14; return { X: e.X + (home.X - e.X) * u, Y: e.Y + (home.Y - e.Y) * u };   // wound up a notch at a time
}
root.Wreck = { N, NAMES, make, racing, best, wide, rope, ready, canHold, caught, hold, pay, drop, free, step, where,
  dress() {
    const C = root.Carved, { solid, hew, slab, egg, lump, moss, part } = C, TAU = Math.PI * 2, INK = '#241a1c';
    const STONE = part('wreck-stone', [-36, -48, 72, 82], () => { solid(egg(0, -36, 7.5, 8.5), '#8f8ba0', 'metal'); solid(egg(0, -36, 3, 3.8), '#3a2f3c', 'metal', { ink: 1.4 }); solid(lump(0, 0, 28, 28, 11, .05, .3), '#a29aa6', 'stone', { cracks: 4, ink: 3.4 }); solid(hew([[-27, -12], [27, -15], [28, -6], [-28, -3]], 2), '#d08a34', 'metal', { ink: 2.2 }); for (const x of [-18, 0, 18]) solid(egg(x, -9, 2.6, 2.6), '#ffe0a0', 'metal', { ink: 1.2 }); for (const s of [-1, 1]) { solid(hew([[s * 4, 6], [s * 17, 1], [s * 16, 9], [s * 6, 11]], 1.4), '#ffd23f', 'leaf', { ink: 2 }); } C.rune('#3a2430', 2.4, [[-9, 19], [-4, 16], [0, 19], [4, 16], [9, 19]]); moss(-10, -21, 24, 9); });
    const BEAM = part('wreck-beam', [-190, -12, 380, 34], () => { solid(slab(-184, -7, 368, 13, 4), '#9a6a3c', 'clay', { ink: 3 }); for (const x of [-150, -60, 60, 150]) solid(slab(x - 5, -9, 10, 17, 2), '#6d7590', 'metal', { ink: 2 }); solid(egg(0, 8, 12, 12), '#c9862f', 'metal', { ink: 3 }); solid(egg(0, 8, 4, 4), '#5a3a20', 'metal', { ink: 1.6 }); });
    const cord = (x, X, Y, tight) => { x.lineCap = 'round'; for (const [c, w] of [[INK, 9], ['#d9ab63', 5.2]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(MID, -TOP + 8); if (tight) x.lineTo(X, Y); else x.quadraticCurveTo((MID + X) / 2, (Y - TOP) / 2 + 16, X, Y); x.stroke(); } x.strokeStyle = '#8a5a2a'; x.lineWidth = 1.6; x.setLineDash([3, 6]); x.beginPath(); x.moveTo(MID, -TOP + 8); if (tight) x.lineTo(X, Y); else x.quadraticCurveTo((MID + X) / 2, (Y - TOP) / 2 + 16, X, Y); x.stroke(); x.setLineDash([]); };
    const sweep = (x, low, a, b) => { x.beginPath(); x.arc(MID, -TOP, rope(low), Math.PI / 2 - Math.max(a, b), Math.PI / 2 - Math.min(a, b)); };
    // The stone itself, for the button.
    this.icon = (x, X, Y, z) => { C.scale(x); x.save(); x.translate(X, Y); x.scale(z, z); C.set(x, STONE); x.restore(); };
    // Behind the climbers: the beam, and the path the stone would take.
    this.under = (x, g, now, calm) => {
      C.scale(x); C.set(x, BEAM, MID, -TOP); const o = g.rope, h = o.hold; if (!h) return; const w = wide(h.low); x.save(); x.lineCap = 'butt';
      sweep(x, h.low, -w, w); x.strokeStyle = '#1c143066'; x.lineWidth = 66; x.stroke(); x.strokeStyle = h.off ? '#9aa3a866' : '#ffb03b66'; x.lineWidth = 60; x.stroke(); x.restore();
    };
    // In front of them: who would be hit, the rope and the stone.
    this.over = (x, g, px, H, now, calm) => {
      const o = g.rope, p = where(g, now, calm), X = p.X, Y = -p.Y, s = o.swing; x.save(); x.lineJoin = x.lineCap = 'round';
      if (o.hold) {
        const h = o.hold, w = wide(h.low); sweep(x, h.low, -w, w); x.lineCap = 'butt'; for (const [c, q] of [[INK, 8], [h.off ? '#aab2b6' : '#fff3c4', 4]]) { x.strokeStyle = c; x.lineWidth = q; x.setLineDash([15, 11]); x.lineDashOffset = (calm ? 0 : now / 14) * -o.side; x.stroke(); } x.setLineDash([]); x.lineCap = 'round';
        if (!h.off) for (const k of caught(g, h.low)) { const r = k.boss || k.giant ? 14 : 9; for (const [c, q] of [[INK, r], ['#fff', r - 3], ['#ff5a3a', r - 6]]) { x.fillStyle = c; x.beginPath(); x.arc(px(k.x), -k.y * H, q, 0, TAU); x.fill(); } }
      }
      if (s) { const a = angle(s, s.t / N.swing), b = angle(s, s.t / N.swing - .2); for (const [c, q] of [['#ffb03b55', 46], ['#fff3c488', 24]]) { sweep(x, s.low, a, b); x.lineCap = 'butt'; x.strokeStyle = c; x.lineWidth = q; x.stroke(); } }
      cord(x, X, Y - 34, !!(s || o.hold)); x.translate(X, Y); const full = g.charge >= 1; if (full && !s && !o.hold && root.Fx) root.Fx.light(x, 0, 0, 52 + (calm ? 0 : Math.sin(now / 200) * 5), '#ffd23f', .55); x.rotate(-Math.atan2(X - MID, TOP + Y) * (s ? .9 : .5)); C.scale(x); if (!full && !s) x.globalAlpha = .82; C.set(x, STONE); x.restore();
    };
  } };
if (typeof module !== 'undefined') module.exports = root.Wreck;
})(globalThis);
