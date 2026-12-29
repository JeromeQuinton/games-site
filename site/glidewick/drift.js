// Moving islands, waterfalls, falling bridges and the Upside-Down Sky: their rules. Everything moves by where the runner is, never by a clock, so practice always pays. Drawing is in drift-art.js.
(function (root) {
const { THINGS, clamp, launch, fall, hurt, addFlow, flowLevel, perfect, SWEET, surf, start, copy, DT } = root.Core, HEAD = 2.5;
const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

// ---- islands that move. Give one to w.gap as its options: w.gap(7, -1, [], Drift.rise(16)). lift(px) is how far below its written place the island sits when the runner is at px.
// An island is always still in time to be judged: rising and gliding ones have stopped before you reach the edge in front of them.
const rise = (d, far = 34) => ({ drift: 'rise', lift(px) { return d * (1 - ease((px - this.x0 + far) / (far - 9))); } });
// Sinks under your feet. Slower than a glide, so whoever is still in the air always catches it.
const sink = (d, len = 13) => ({ drift: 'sink', lift(px) { return d * ease((px - this.x0 - 2) / len); } });
// Carries you up as you run along it. The next gap is written from the height it ends at: subtract h.
const ferry = (h, len = 38) => ({ drift: 'ferry', lift(px) { return -h * ease((px - this.x0 - 5) / len); } });
const swell = (a, k = .2, at = 0) => ({ drift: 'swell', lift(px) { return a * Math.sin((px - this.x0) * k + at); } });
// Glides in sideways and settles. Only its picture moves: it is home before you can be there, so the rules see it where it stops.
const dock = (d, far = 46) => ({ drift: 'dock', lift: () => 0, slide(px) { return d * (1 - ease((px - this.x0 + far) / (far - 11))); } });

// ---- a bridge of planks with holes that open ahead of you. spans: [length, width of the hole after it, things on it].
const PLANKS = { look: 'planks' }, OPEN = 14;
function bridge(w, spans, o) { w.gap(0, 0, [], PLANKS); spans.forEach(([len, hole, list, up = 0], i) => { w.g(len, 0, 0, [['line', len - 1.4, hole > 7.5 ? .5 : up < -2 ? .3 : .16]].concat(list || [])); w.gap(hole, up, [], Object.assign({ hole: 1 }, i < spans.length - 1 ? PLANKS : o)); }); return w; }

// ---- the underside. While S.carry is 'under' the ground is above you and you fall upwards. The jump, the glide and the speeds are the ordinary ones, turned over.
const ceil = (p, x, px) => { const q = clamp((x - p.x0) * 2, 0, p.ys.length - 1), i = Math.min(q | 0, p.ys.length - 2); return p.ys[i] + (p.ys[i + 1] - p.ys[i]) * (q - i) + (p.lift ? p.lift(px) : 0); };
const lean = (p, x) => { const i = clamp((x - p.x0) * 2 | 0, 0, p.ys.length - 2); return (p.ys[i + 1] - p.ys[i]) * 2; };
const isUnder = S => !!(S.carry && S.carry.t === 'under');
THINGS.under = {
  // ['under', d, height above, segments: [gap before, length, drop, things, drift, step: how much lower it starts than the last one ended]]
  make(it, X, top) {
    const segs = []; let x = X, y = top - it[2];
    for (const [gap, len, dy = 0, list = [], drift, step = 0] of it[3]) { x += gap; y += step; const n = Math.round(len * 2), ys = []; for (let i = 0; i <= n; i++) ys.push(y + dy * ease(i / n)); segs.push(Object.assign({ x0: x, x1: x + n / 2, ys, list }, drift)); x += n / 2; y += dy; }
    return { y: top - it[2], w: x - X, segs, wide: 40 };
  },
  carry(S, C, o, down, press, dt) {
    const c = S.carry, G = S.G; S.buf = 0; if (press) c.buf = G.buffer; else if (c.buf > 0) c.buf -= dt;
    if (c.on >= 0) {
      const p = o.segs[c.on], k = lean(p, S.x), L = Math.hypot(1, k); S.s += -k / L * 15 * dt + clamp(G.base + flowLevel(S.flow) * 1.05 - S.s, -1.7 * dt, 7 * dt); S.s = clamp(S.s, G.min, G.max);
      S.x += S.s / L * dt; S.vx = S.s / L; S.vy = S.s * k / L; S.y = ceil(p, S.x, S.x) + HEAD; c.air = 0; if (S.x > p.x1) { c.on = -1; c.coy = G.coyote; c.jumped = false; c.air = .001; }
    } else {
      c.air += dt; if (c.coy > 0) c.coy -= dt; const held = down && c.air > (c.toss || .02); let a; // the rising water throws you: a glide only opens once it lets go
      if (S.vy > 0) { a = held ? G.gHold : G.gUp; if (c.jumped && !down) { if (S.vy > 5) S.vy *= .52; c.jumped = false; } } else a = held ? 15 : G.gDown;
      S.vy -= a * dt; if (S.vy < -G.glide && held) S.vy = Math.min(-G.glide, S.vy + 75 * dt); S.vy = Math.max(S.vy, -G.fallMax);
      if (held && S.vy < 0) S.vx += clamp(G.base + .4 - S.vx, -2.2 * dt, 4 * dt); if (S.vx < 8) S.vx += 5 * dt;
      const px = S.x, f0 = S.y - HEAD; S.x += S.vx * dt; S.y += S.vy * dt; S.s = S.vx; const f = S.y - HEAD;
      for (let i = 0; i < o.segs.length; i++) {
        const p = o.segs[i]; if (S.x < p.x0 || S.x > p.x1) continue; const y1 = ceil(p, S.x, S.x), y0 = ceil(p, px, px), k = lean(p, S.x), lip = px < p.x0 && f < y1 && f > y1 - 3;
        if (!lip && !(f0 >= y0 - .3 && f <= y1 && S.vy <= k * S.vx + .01)) continue;
        const L = Math.hypot(1, k), vn = (k * S.vx - S.vy) / L; c.on = i; S.y = y1 + HEAD; S.s = clamp((S.vx + S.vy * k) / L, G.min, G.max); if (lip) { S.s = Math.max(8, S.vx * .85); S.ev.push(['vault']); } else if (c.air > .3) { if (vn < 7.6) { S.s = Math.min(G.max, Math.max(S.s, S.vx) + G.clean); addFlow(S, 1, 'clean'); } else S.ev.push(['land', Math.min(vn, 16)]); }
        S.vy = 0; c.toss = 0; break;
      }
      if (c.on < 0) { let top = 1e9; for (const p of o.segs) if (S.x > p.x0 - 12 && S.x < p.x1 + 12) top = Math.min(top, p.ys[0], p.ys[p.ys.length - 1]); if (f < (top > 1e8 ? o.y : top) - 9) return fall(S, C, 'up'); }
    }
    if (c.buf > 0 && (c.on >= 0 || c.coy > 0)) { const p = o.segs[c.on], last = p ? c.on < o.segs.length - 1 && p.x1 - S.x < S.s * SWEET.leap : c.coy > G.coyote - SWEET.late; S.vy = clamp(G.jump + (S.vy > 0 ? S.vy * .75 : S.vy * .2), 9.5, 19); c.on = -1; c.coy = c.buf = 0; c.jumped = true; c.air = .001; S.ev.push(['jump']); if (last) perfect(S, 'leap'); }
  },
  // For the automatic players.
  hint(S, C, hold, slip) {
    const o = C.items[S.carry.i], c = S.carry, v = S.s, seg = x => o.segs.some(p => x > p.x0 && x < p.x1), spur = (a, b) => C.items.some(q => q.t === 'spur' && !S.got[q.id] && q.x > S.x + a && q.x < S.x + b);
    if (c.on >= 0) { if (hold) return false; const p = o.segs[c.on], n = o.segs[c.on + 1], e = p.x1 - S.x; if (n && e < 1.3 + slip * v) { c.plan = n.x0 - p.x1 > 7.5 || n.ys[0] - p.ys[p.ys.length - 1] > 3 ? 9 : .14; return true; } if (spur(0, 3.1 + slip * v)) { c.plan = .14; return true; } return false; }
    if (!c.plan) return false; if (c.air < Math.min(c.plan, .3)) return true; return c.plan > 1 && !(seg(S.x + 1.2) && !spur(-1, 4)) && S.x < o.x + o.w;
  }
};
// Where the water falls up, so do you.
THINGS.up = { make: (it, X, top) => ({ y: top, h: it[2] || 16, wide: 6, near: 5 }), touch(S, C, o, i, dx) {
  if (dx < 0 || S.carry || S.ride || S.mode !== 'run') return; S.got[i] = 1; const vx = Math.max(S.vx, 9.5), vy = S.on >= 0 ? -3 : Math.min(S.vy, 4); S.on = S.rope = -1; S.swing = null; S.dash = S.coy = S.buf = 0; S.jumped = S.launched = false; S.vx = S.s = vx; S.vy = vy;
  S.carry = { t: 'under', i: o.under, flip: true, on: -1, air: .001, coy: 0, buf: 0, jumped: false, plan: 0, toss: .55 }; S.acted = 1; addFlow(S, 1); S.ev.push(['turn', i]); } };
// And where it falls down, you are the right way up again.
THINGS.down = { make: (it, X, top) => ({ y: top, h: it[2] || 16, wide: 6, near: 5 }), touch(S, C, o, i, dx) { if (dx < 0 || !isUnder(S)) return; S.got[i] = 1; const vy = S.carry.on >= 0 ? 2 : clamp(S.vy, -5, 9); launch(S, clamp(S.s, 9.5, 13), vy); addFlow(S, 1); S.ev.push(['turnback', i]); } };
// Thorns that hang from the underside.
THINGS.spur = { touch(S, C, o, i, dx) { if (!isUnder(S) || S.inv > 0) return; const f = S.y - HEAD - ceil(o.seg, S.x, S.x); if (Math.abs(dx) < o.w / 2 + .15 && f < o.h * .72 && f > -1.5) { S.got[i] = 1; hurt(S, 'spur'); } else if (dx > o.w / 2 + .15 && S.carry.on < 0 && f < o.h * .72 + 1.15) { S.got[i] = 1; addFlow(S, 1, 'skim'); } } };
// A curtain of water across the road. It hides what comes next, and it is only water.
THINGS.veil = { make: (it, X, top) => ({ y: top, h: it[2] || 14, w: it[3] || 3 }), touch(S, C, o, i, dx) { if (dx > .3) { S.got[i] = 1; S.ev.push(['splash', i]); } } };

// Puts the pieces of a finished course together: things on moving ground, things on undersides, holes and sounds by place.
function finish(C) {
  C.drift = 1; const main = C.pieces.filter(p => p.main), add = o => { o.id = C.items.length; C.items.push(o); return o; }; C.holes = [];
  for (const o of C.items) { const p = C.pieces.find(p => p.drift && o.x >= p.x0 && o.x <= p.x1 && !['draft', 'under', 'up', 'down', 'veil'].includes(o.t) && Math.abs(o.y - surf(p, o.x, o.x)) < 8); if (p) o.on = { bend: (x, px) => p.lift(px), slide: p.slide ? px => p.slide(px) : null }; }
  main.forEach((p, i) => { if (p.hole) C.holes.push([main[i - 1].x1, p.x0, p.ys[0]]); });
  const flips = C.items.filter(o => o.t === 'under'); for (const o of C.items) if (o.t === 'up') o.under = flips.find(u => o.x > u.x - 3 && o.x < u.x + u.w).id;
  for (const o of flips) for (const p of o.segs) for (const [t, d, a, b] of p.list) {
    const x = p.x0 + d, y = ceil(p, x, x), on = p.lift ? { bend: (x, px) => p.lift(px) } : undefined;
    if (t === 'spur') add({ t, x, y, w: a || 1.6, h: b || 1.3, seg: p, on });
    else if (t === 'row') for (let i = 0; i < a; i++) { const q = x + i * 1.7; add({ t: 'mote', x: q, y: ceil(p, q, q) + (b || 1.5), on }); }
    else if (t === 'leap') { const S = start(C, 'scarf'); S.G.base = 9.6; S.lights = 0; S.on = -1; S.x = x; S.y = ceil(p, x, x) + HEAD; S.s = S.vx = 10.8; S.carry = { t: 'under', i: o.id, flip: true, on: o.segs.indexOf(p), air: 0, coy: 0, buf: 0, jumped: false }; let far = 0; for (let i = 0; i < 200; i++) { const lx = S.x; THINGS.under.carry(S, C, o, i * DT < a, i === 0, DT); if (!S.carry || S.mode !== 'run') break; far += S.x - lx; if (far > 1.7) { far = 0; add({ t: 'mote', x: S.x, y: S.y - 1.7 }); } if (i > 6 && S.carry.on >= 0) break; } }
    else add({ t, x, y: y + (a || 1.7), on });
  }
  // The road's height across a gap, from where the island before it really is.
  C.main = C.main.map((y, i) => { const q = C.x0 + i * 2; if (main.some(p => q >= p.x0 && q <= p.x1)) return y; let a = null, b = null; for (const p of main) if (p.x1 < q) a = p; else if (!b && p.x0 > q) b = p; return Math.max(a ? surf(a, a.x1, a.x1) : -1e9, b ? surf(b, b.x0, b.x0) : -1e9, a || b ? -1e9 : y); });
  C.cues = [...C.holes.map(h => [h[0] - OPEN, 'bridgefall']), ...main.filter(p => p.drift).map(p => p.drift === 'rise' ? [p.x0 - 32, 'islerise', p.lift(-1e9) < 0] : p.drift === 'dock' ? [p.x0 - 40, 'isledock'] : p.drift === 'ferry' ? [p.x0 + 4, 'isleup'] : p.drift === 'sink' ? [p.x0 + 2, 'islesink'] : [1e9, '']), ...main.filter(p => p.look === 'cascade').map(p => [p.x0 + 1, 'chute'])].sort((a, b) => a[0] - b[0]);
  C.motes = C.items.filter(o => o.t === 'mote').length; C.lights = C.items.filter(o => o.t === 'light').length; root.Courses.index(C); return C;
}
// Water that rises lifts whoever holds, as a draught does; w.upfall is a draught with its own picture.
root.Drift = { HEAD, clamp, ease, rise, sink, ferry, swell, dock, bridge, ceil, lean, isUnder, finish, OPEN, WATER: { look: 'cascade', belt: 4, haste: 4 } };
})(globalThis);
