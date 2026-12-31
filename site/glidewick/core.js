// Glidewick rules: movement, lights, flow, hazards. No drawing, no clock, no randomness. 60 steps a second.
(function (root) {
const DT = 1 / 60, STEP = .5;
const P = { base: 9.6, min: 6.5, max: 15, jump: 12.2, gHold: 20, gUp: 34, gLaunch: 24, gDown: 36, fallMax: 25, glide: 4.2, coyote: .13, buffer: .14, cap: 6, clean: 1.5, ringR: 3.3, hook: 1.7, reach: 5.2, zip: 17.5, hang: 2.6 };
const GEAR = {
  scarf: { name: 'Travel scarf', text: 'The all-rounder you start with.' },
  silk: { name: 'Moth-silk scarf', text: 'Glides much further, but runs a little slower.', glide: 2.6, base: 8.9 },
  boots: { name: 'Cobble boots', text: 'Drops fast and gets double speed from smooth landings. Glides poorly.', glide: 6.4, gDown: 46, clean: 3 },
  stone: { name: 'Skipping stone', text: 'One extra jump in the air. Carries only four lights, and Bright cargo needs five.', cap: 4, hop: true },
  magnet: { name: 'Lodestone lantern', text: 'Pulls in sparks and lights from far off. Jumps a little lower.', pull: 3, jump: 11.4 },
  comet: { name: 'Comet pin', text: 'Tap again in the air to dash straight ahead. Glides poorly.', dash: true, glide: 6 },
  thistle: { name: 'Thistle hat', text: 'Thorns throw you upwards instead of hurting. Carries only four lights, and Bright cargo needs five.', cap: 4, thorn: true },
  hook: { name: 'Long hook', text: 'Catches lines and star posts from much further, and leaves them faster. Runs a little slower.', hook: 3.4, reach: 7, zip: 21, base: 9 }
};
// Region files add their own things here: { touch, force, carry }. See CONTRACT.md.
const THINGS = {};
const stats = g => Object.assign({}, P, GEAR[g] || {});
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const flowLevel = f => f >= 13 ? 3 : f >= 7 ? 2 : f >= 3 ? 1 : 0;

function lift(p, px) { return p.lift ? p.lift(px) : 0; }
function surf(p, x, px) {
  const q = clamp((x - p.x0) / STEP, 0, p.ys.length - 1), i = Math.min(q | 0, p.ys.length - 2), f = q - i;
  return p.ys[i] + (p.ys[i + 1] - p.ys[i]) * f + (p.bend ? p.bend(x, px) : lift(p, px));
}
function slope(p, x) { if (p.bend) { const b = Math.min(x + .25, p.x1), a = b - .25; return (surf(p, b, b) - surf(p, a, a)) / .25; } const i = clamp((x - p.x0) / STEP | 0, 0, p.ys.length - 2); return (p.ys[i + 1] - p.ys[i]) / STEP; }
// What stays found after a fall. Everything else, such as moths, bellblooms and gold rings, is back in place for the next try.
const KEEP = new Set(['light', 'mote', 'card', 'wick', 'hoop', 'beacon']);
const near = (C, x) => C.bucket[clamp(x / 8 | 0, 0, C.bucket.length - 1)];

function start(C, gear, at) {
  const G = stats(gear); if (C.rush) G.base += C.rush;
  const S = { t: 0, x: C.x0 + 1, y: 0, vx: 11, vy: 0, s: 11, on: 0, coy: 0, buf: 0, down: false, jumped: false, launched: false, hop: false, lights: 3, flow: 0, motes: 0, moteRun: 0,
    got: new Uint8Array(C.items.length), broke: new Float32Array(C.pieces.length), falls: 0, hits: 0, tries: 0, beacon: -1, inv: 0, ride: null, hx: C.x0 - 14, mode: 'run', timer: 0, airT: 0, acted: 0, why: '', bx: C.x0 + 1, carry: null, rope: -1, off: 0, swing: null, idle: 0, was: -1, dash: 0, rushes: 0, sweet: 0, past: [], held: 0, upT: -9, heldT: 0, soft: false, G, ev: [] };
  S.y = surf(C.pieces[0], S.x, S.x);
  if (C.campaignRev) { S.drag = 0; S.dragPace = 0; }
  if (at) { S.x = S.bx = at.x; S.hx = at.x - 14; C.items.forEach((o, i) => { if (o.t === 'beacon' && o.x < at.x + .1) S.got[i] = 1; }); S.on = C.pieces.findIndex(p => p.main && at.x >= p.x0 && at.x <= p.x1); S.y = surf(C.pieces[S.on], S.x, S.x); }
  return S;
}
function copy(S) { const o = Object.assign({}, S); o.got = S.got.slice(); o.broke = S.broke.slice(); o.ride = S.ride ? Object.assign({}, S.ride) : null; o.swing = S.swing ? Object.assign({}, S.swing) : null; o.carry = S.carry ? Object.assign({}, S.carry) : null; o.ev = []; return o; }
function mothY(m, x) { return m.y + m.a * Math.sin(m.p + (x - m.x) * .32); }
function addFlow(S, n, kind) { const a = flowLevel(S.flow); S.flow += n; const b = flowLevel(S.flow); if (b > a) S.ev.push(['level', b]); if (kind) S.ev.push([kind]); }
// Perfect timing: always the last moment. It adds a little flow and never takes anything away.
const SWEET = { leap: .085, late: .05, land: .13, line: .14 };
function perfect(S, kind) { S.sweet++; addFlow(S, 1); S.ev.push(['perfect', kind]); }
// A leap counts at the very lip of a real gap: a moment before the edge, or just after it.
function atEdge(S, C) {
  if (S.on >= 0) { const p = C.pieces[S.on]; return p.next < 0 && p.x1 < C.end && p.x1 - S.x < S.s * SWEET.leap && slope(p, p.x1 - .3) > -.3; }
  return S.coy > S.G.coyote - SWEET.late && !S.launched;
}
function slow(S, loss) {
  // Drag has a temporary ceiling as well as a lower floor: otherwise landings,
  // slopes and the normal minimum can erase the hit on the very next frame.
  const speed = S.on >= 0 ? S.s : S.vx;
  S.drag = loss; S.dragPace = Math.max(speed, S.G.base);
  S.s *= 1 - loss; S.vx *= 1 - loss;
}
const dragCap = S => S.dragPace * (1 - S.drag);
function regain(S) {
  if (!(S.drag > 0)) return;
  const gain = S.dragPace * S.drag * .55; S.drag *= .45;
  S.s = Math.min(S.G.max, S.s + gain);
  S.vx = Math.min(S.G.max, S.vx + gain);
  if (gain > .75) S.ev.push(['regain']);
}
// Moving hazards share these functions with their drawing so tells match the hitbox.
const rise = (o, x) => clamp((o.x - x - 2) / 10, 0, 1);
const brambleTop = (o, x) => o.y + (o.rising ? rise(o, x) * o.h : 0) - o.h * .72;
function hurt(S, what, glance = false) {
  if (S.inv > 0) return; if (S.ward > 0) return root.Storm.bubble(S); if (S.arm && root.Arms.spared(S, what) || S.pow && root.Core.spared(S, what)) return; if (S.gentle) { S.inv = .6; return; } S.inv = 1.3; S.hits++; const had = S.lights > 0; if (had) S.lights--; S.flow = Math.max(0, S.flow - 5);
  if (S.drag !== undefined) slow(S, glance ? .18 : .4); else { S.s = Math.max(P.min, S.s * .6); S.vx = Math.max(7, S.vx * .7); }
  S.ev.push(['hit', what, had]);
}
function fling(S, tx, ty, ex, ey, T) { S.ride = { t: 0, T, x0: S.x, y0: S.y, vx: S.vx, vy: S.vy, tx, ty, ex, ey }; S.on = S.rope = -1; S.swing = S.carry = null; S.dash = 0; S.jumped = false; S.launched = true; S.hop = false; }
// The third fall in a row is caught by the wind, and the next try starts where it sets you down, so nobody is sent back over a gap they have been carried across.
// Falls at one spot are counted from lamp to lamp, even when the wind has helped somewhere else in between. After three catches running the Hush keeps its distance until the next lamp.
function fall(S, C, why) {
  const here = S.past.filter(x => Math.abs(x - S.x) < 8).length;
  const next = C.pieces.find(p => p.main && p.x0 > S.x - 3);
  if (next && (S.gentle || why !== 'hush' && (S.tries >= 2 || here >= 2) && !C.strict)) { S.tries = 0; if (!S.gentle) S.bx = Math.max(S.bx, next.x0 + 1); S.ev.push(['saved']); fling(S, next.x0 + 3, surf(next, next.x0 + 3, next.x0 + 3) - 1.5, 9, 1, .8); return; }
  if (next && S.draft > 0 && why !== 'hush') { S.draft--; S.ev.push(['saved']); fling(S, next.x0 + 3, surf(next, next.x0 + 3, next.x0 + 3) - 1.5, 9, 1, .8); return; }
  if (S.gentle) S.lights++; else S.falls++; S.tries++; S.past = S.past.concat(S.x); if (why === 'hush' && !C.strict && (S.tries > 2 || here >= 2)) S.held = 1; S.why = why; S.ev.push(['fall', why, S.lights > 0]); if (S.lights > 0) S.lights--; S.flow = 0; S.rope = -1; S.swing = S.carry = null; S.dash = 0; S.mode = 'back'; S.timer = .75; S.fx = S.x; S.fy = S.y;
}
function mainY(C, x) { const m = C.main; let i = clamp((x - C.x0) / 2 | 0, 0, m.length - 1); return m[i]; }

function step(S, C, down) {
  const G = S.G, press = down && !S.down; if (S.down && !down) { S.upT = S.t; S.soft = S.on < 0 && S.heldT > .22; } S.heldT = down ? S.heldT + DT : 0; S.down = down; S.t += DT; if (C.tick) C.tick(S, C);
  if (S.mode === 'done') return;
  if (S.mode === 'back') {
    S.timer -= DT;
    if (S.timer <= 0) { S.mode = 'run'; S.x = S.bx; C.items.forEach((o, k) => { if (S.got[k] && !KEEP.has(o.t) && (o.x1 || o.x) > S.bx) S.got[k] = 0; }); const i = C.pieces.findIndex(p => p.main && S.x >= p.x0 && S.x <= p.x1); S.on = i; S.y = surf(C.pieces[i], S.x, S.x); S.s = 9.6; S.vx = 9.6; S.vy = 0; if (C.campaignRev) S.drag = 0; S.inv = 1; S.broke.fill(0); S.hx = S.x - (S.tries > 1 ? 15 : 9); S.coy = S.buf = 0; S.was = -1; S.idle = 0; S.ev.push(['again']); }
    return;
  }
  if (C.steady && (S.on >= 0 || S.mode !== 'run')) S.tossed = 0; if (press && C.steady && !S.ride) struck(S, C);
  if (S.idle > 0) S.idle -= DT; if (S.inv > 0) S.inv -= DT; if (press && !S.ate) S.buf = G.buffer; else if (S.buf > 0) S.buf -= DT;
  if (S.drag > 0) S.drag = Math.max(0, S.drag - .52 * DT);
  const px = S.x, py = S.y, list = near(C, S.x), lvl = flowLevel(S.flow), wind = windAt(S, C, list), want = G.base + (S.mixPace || 0) + lvl * 1.05 + (wind ? wind.d > 0 ? 3 : -1.5 : 0);

  if (S.ride) {
    const r = S.ride; r.t += DT; const u = Math.min(1, r.t / r.T), u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
    S.x = a * r.x0 + b * r.vx * r.T + c * r.tx + d * r.ex * r.T; S.y = a * r.y0 + b * r.vy * r.T + c * r.ty + d * r.ey * r.T; S.inv = Math.max(S.inv, .2);
    if (u >= 1) { S.vx = r.ex; S.vy = r.ey; S.ride = null; S.airT = .4; }
  } else if (S.carry) {
    // A region's own way of being carried. It moves the courier and sets S.carry to null when it lets go.
    S.airT = 0; THINGS[S.carry.t].carry(S, C, C.items[S.carry.i], down, press, DT);
  } else if (S.on >= 0) {
    const p = C.pieces[S.on], k = slope(p, S.x), L = Math.hypot(1, k), cs = 1 / L, sn = k / L;
    S.s += sn * 15 * DT; S.s += clamp(want + (p.belt || 0) - S.s, -(p.belt ? 7 : 1.7) * DT, (p.haste ? 13 : 7) * DT); if (p.act) THINGS[p.act].ground(S, C, p, down, DT); if (S.on < 0) { touch(S, C, list); return; } S.s = C.steady ? C.steady * L : clamp(S.s, G.min, G.max + (p.haste || 0));
    if (S.drag > 0) S.s = Math.min(S.s, dragCap(S));
    S.x += S.s * cs * DT; S.vx = S.s * cs; S.vy = S.s * sn; S.y = surf(p, S.x, S.x); S.airT = 0; S.hop = !!(G.hop || G.dash);
    if (p.frail && !S.broke[S.on]) { S.broke[S.on] = S.t; S.ev.push(['crack', S.on]); }
    if (S.x > p.x1 && p.next >= 0) { S.on = p.next; S.y = surf(C.pieces[S.on], S.x, S.x); }
    else if (S.x > p.x1 || (p.frail && S.t - S.broke[S.on] > p.frail)) { S.on = -1; S.coy = G.coyote; S.jumped = false; S.launched = S.vy < -2; S.acted = 0; if (S.launched) { S.vx = Math.max(S.vx, 13.5); S.vy = Math.min(S.vy, -8); S.ev.push(['launch']); } }
  } else if (S.rope >= 0) {
    // Hanging from a line: hold to stay on, let go to fly off the way it points.
    const p = C.items[S.rope], k = slope(p, S.x), L = Math.hypot(1, k); S.s += k / L * 24 * DT + clamp(12.5 - S.s, -1.2 * DT, 6 * DT); S.s = clamp(S.s, 9.5, G.zip);
    S.x += S.s / L * DT; S.off *= .84; S.y = surf(p, S.x, S.x) + G.hang + S.off; S.vx = S.s / L; S.vy = S.s * k / L; S.airT = 0;
    const land = list.pieces.find(i => { const q = C.pieces[i]; return q.main && S.x > q.x0 && S.x < q.x1 && S.y >= surf(q, S.x, S.x) && !(q.frail && S.broke[i]); });
    if (land !== undefined) { S.was = S.rope; S.rope = -1; S.idle = .35; S.on = land; S.y = surf(C.pieces[land], S.x, S.x); S.vy = 0; addFlow(S, 1, 'clean'); } else
    if (!down || S.x > p.x1 - .1) { const late = !down && p.x1 - S.x < S.s * SWEET.line; S.was = S.rope; S.rope = -1; S.idle = .35; S.vx = Math.max(11, S.vx * (G.hook > 2 ? 1.12 : 1.04)); S.vy = Math.max(-17, S.vy - 6); S.launched = true; S.jumped = false; S.airT = .03; S.acted = 1; S.hop = !!(G.hop || G.dash); S.ev.push(['off']); if (late) perfect(S, 'line'); }
  } else if (S.swing) {
    // Round a star post. Letting go always waits for a direction that sends you onward.
    const w = S.swing, o = C.items[w.i]; S.s = Math.min(G.zip, S.s + 5 * DT); w.r += clamp(3.4 - w.r, -6 * DT, 6 * DT); const da = S.s / w.r * DT; w.a += da * w.dir; w.turn += da; S.x = o.x + Math.cos(w.a) * w.r; S.y = o.y + Math.sin(w.a) * w.r + 1; S.vx = -Math.sin(w.a) * w.dir * S.s; S.vy = Math.cos(w.a) * w.dir * S.s; S.airT = 0;
    const early = w.off; if (!down || w.turn > 15) w.off = 1; if (w.off && S.vx > 0 && S.vy < S.vx * .1 && S.vy > -S.vx * 1.5) { S.was = w.i; const lift = -S.vy / S.vx, sweet = !early && !down && lift > .35 && lift < 1.05; S.swing = null; S.idle = .35; S.vx = Math.max(11, S.vx); S.vy -= 5; S.launched = true; S.jumped = false; S.airT = .03; S.acted = 1; S.hop = !!(G.hop || G.dash); S.ev.push(['off']); if (sweet) perfect(S, 'swing'); }
  } else {
    S.airT += DT; if (S.dash > 0) S.dash -= DT; if (S.coy > 0) S.coy -= DT;
    let g; const held = down && S.airT > .02 && !(C.steady && S.tossed);
    if (S.vy < 0) { g = S.launched ? (held ? 21 : G.gLaunch) : held ? G.gHold : G.gUp; if (S.jumped && !down) { if (S.vy < -5) S.vy *= .52; S.jumped = false; } }
    else g = held ? 15 : G.gDown;
    let up = false;
    for (const i of list.drafts) { const o = C.items[i]; if (S.x > o.x && S.x < o.x + o.w && S.y < o.y && S.y > o.y - o.h) up = o; }
    if (S.dash > 0) { S.vy = 0; S.vx = 19; }
    else if (wind && wind.d > 0) { S.launched = true; if (down) { S.vx += clamp(17.5 - S.vx, 0, 24 * DT); S.vy += clamp(1.1 - S.vy, -70 * DT, 30 * DT); } else { S.vx += clamp(13 - S.vx, 0, 9 * DT); S.vy += g * .72 * DT; } }
    else if (wind) { S.launched = true; if (down) { S.vx += clamp(7 - S.vx, -22 * DT, 10 * DT); S.vy += clamp(-8.5 - S.vy, -62 * DT, 40 * DT); } else { S.vx += clamp(9 - S.vx, -8 * DT, 8 * DT); S.vy += g * DT; } }
    else if (up) { if (down) { S.vy += clamp(-10.5 - S.vy, -60 * DT, 60 * DT); if (!S.got[up.id]) { S.got[up.id] = 1; addFlow(S, 1, 'draft'); } } else { S.vy = Math.min(S.vy + 14 * DT, 7); } S.launched = true; }
    else { S.vy += g * DT; if (S.vy > 0 && held && S.vy > G.glide) S.vy = Math.max(G.glide, S.vy - 75 * DT); }
    for (const i of list.zones) { const o = C.items[i]; if (S.x > o.x && S.x < o.x + o.w && S.y < o.y && S.y > o.y - o.h) THINGS[o.t].force(S, C, o, down, DT); }
    S.vy = Math.min(S.vy, G.fallMax);
    if (held && S.vy > 0 && !wind && S.dash <= 0) S.vx += clamp(G.base + (S.mixPace || 0) + .4 - S.vx, -2.2 * DT, 4 * DT); if (S.vx < 8) S.vx += 5 * DT;
    // A light tug towards the next bellbloom or moth, so a chain feels caught and never missed by a hair.
    if (S.vy > 1) { const o = nextPad(S, C); if (o) { const dy = Math.max(.1, padY(o, S.x) - S.y), ga = held ? 1 : 30, t = held ? dy / Math.max(S.vy, 2) : (-S.vy + Math.sqrt(S.vy * S.vy + 2 * ga * dy)) / ga; if (t > .03) S.vx += clamp(clamp((o.x - S.x) / t, 5, 15.5) - S.vx, -26 * DT, 26 * DT); } }
    // A played ride moves at one speed, so the road and its tune never drift apart. Height does the steering instead.
    if (C.steady) { if (S.vy > 1) { const o = nextPad(S, C), t = o ? (o.x - S.x) / C.steady : 0; if (t > .03) S.vy += clamp(clamp((padY(o, S.x) - .1 - S.y) / t, 1, 24) - S.vy, -70 * DT, 40 * DT); } S.vx = C.steady; }
    if (S.drag > 0 && !S.dash) S.vx = Math.min(S.vx, dragCap(S));
    S.x += S.vx * DT; S.y += S.vy * DT;
    if (down && S.idle <= 0 && S.vy > -11 && catchLine(S, C, list, py)) { touch(S, C, list); return; }
    for (const i of list.pieces) {
      const p = C.pieces[i]; if (S.x < p.x0 || S.x > p.x1 || (p.frail && S.broke[i] && S.t - S.broke[i] > p.frail)) continue;
      const y1 = surf(p, S.x, S.x), y0 = surf(p, px, px), k = slope(p, S.x);
      if (p.main && px < p.x0 && S.y > y1 && S.y < y1 + 3 && S.vy > -2) { S.on = i; S.y = y1; S.s = Math.max(8, S.vx * .85); S.ev.push(['vault']); break; }
      if (py <= y0 + .3 && S.y >= y1 && S.vy >= k * S.vx - .01) {
        const L = Math.hypot(1, k), vn = (S.vy - k * S.vx) / L, vt = (S.vx + S.vy * k) / L; S.on = i; S.y = y1; S.s = clamp(vt, G.min, G.max);
        if (S.airT > .3) { const soft = S.soft && !down && S.t - S.upT < SWEET.land && vn < 11; if (vn < 7.6 || soft) { S.s = Math.min(G.max, Math.max(S.s, S.vx) + G.clean); if (k > .06 || soft) regain(S); addFlow(S, 1, 'clean'); if (soft) perfect(S, 'land'); } else { if (vn > 17) { if (!C.campaignRev) S.s *= .84; else if (S.inv <= 0 && !S.gentle) slow(S, Math.min(.5, .32 + (vn - 17) * .0225)); } S.ev.push(['land', vn]); } }
        S.vy = 0; S.soft = false; break;
      }
    }
  }
  // One thumb: on the ground a tap jumps; in the air a tap inside a ring spends a light.
  if (S.on < 0 && !S.ride && !S.swing && S.rope < 0 && !S.carry && press) {
    for (const i of list.rings) { const o = C.items[i]; if (S.got[i] || Math.hypot(S.x - o.x, S.y - .8 - o.y) > G.ringR) continue;
      if (S.lights < 1) { S.ev.push(['noring']); continue; }
      if (!S.gentle) S.lights--; S.got[i] = 1; S.buf = 0; S.coy = 0; addFlow(S, 2); S.ev.push(['ring', i]); fling(S, o.tx, o.ty, o.ex, o.ey, clamp(Math.hypot(o.tx - S.x, o.ty - S.y) / 23, .42, 1.1)); break; }
  }
  if (S.buf > 0 && !S.ride && !S.swing && S.rope < 0 && !S.carry && (S.on >= 0 || S.coy > 0 || (press && S.hop))) {
    const air = S.on < 0 && S.coy <= 0; if (air) S.hop = false;
    if (air && G.dash) { S.dash = .2; S.vx = 19; S.vy = 0; S.buf = 0; S.launched = true; S.jumped = false; S.ev.push(['dash']); } else {
    if (!air && !C.steady && atEdge(S, C)) S.sweetJump = 1; S.vy = air ? -11 : clamp(-G.jump + (S.vy < 0 ? S.vy * .75 : S.vy * .2), -19, -9.5); S.on = -1; S.coy = 0; S.buf = 0; S.jumped = true; S.launched = false; S.airT = 0; S.acted = 1; S.ev.push([air ? 'hop' : 'jump']); if (S.sweetJump) { S.sweetJump = 0; S.vx = Math.min(G.max, S.vx + .7); perfect(S, 'leap'); } }
  }
  touch(S, C, list);
  if (S.on < 0 && !S.ride && !S.swing && S.rope < 0 && !S.carry && S.y > mainY(C, S.x) + (list.pieces.some(i => C.pieces[i].main && S.x > C.pieces[i].x0 + 1 && S.x < C.pieces[i].x1) ? 3.2 : 11)) { fall(S, C, S.acted ? (down ? 'late' : 'glide') : 'edge'); return; }
  if (C.hush && !S.gentle && S.x > C.hush.from && S.x < C.hush.to && !(C.hush.lull && S.x > C.hush.lull[0] && S.x < C.hush.lull[1])) { if (!S.swing && !(S.carry && S.carry.wait)) S.hx = Math.max(S.hx + C.hush.v * (C.strict ? S.tries > 2 ? .9 : 1 : S.held ? .6 : S.tries > 1 ? .78 : 1) * (list.winds.some(i => { const o = C.items[i]; return o.d < 0 && S.x > o.x && S.x < o.x + o.w; }) ? .45 : 1) * DT, S.x - 9); if (S.held) S.hx = Math.min(S.hx, S.x - 4); if (S.hx > S.x - .6 && S.mode === 'run') fall(S, C, 'hush'); } else S.hx = Math.min(S.hx + 7 * DT, S.x - 14);
  if (S.x >= C.end && S.mode === 'run') { S.mode = 'done'; S.ev.push(['done']); }
}
// On a played ride every tap has its beat. Close enough counts as perfect; anything else still jumps.
const BEAT = .085; function struck(S, C) { for (const i of near(C, S.x).items) { const o = C.items[i]; if (o.t === 'beat' && !S.got[i] && Math.abs(S.x - o.x) < C.steady * (S.kind ? BEAT * 1.6 : BEAT)) { S.got[i] = 1; S.onBeat = (S.onBeat || 0) + 1; perfect(S, 'beat'); return; } } }
function windAt(S, C, list) { for (const i of list.winds) { const o = C.items[i]; if (S.x > o.x && S.x < o.x + o.w && S.y < o.y && S.y > o.y - o.h) { if (S.on < 0 && !S.got[i]) { S.got[i] = 1; addFlow(S, 1, o.d > 0 ? 'tail' : 'draft'); } return o; } } return null; }
function catchLine(S, C, list, py) {
  const G = S.G, hy = S.y - G.hang, h0 = py - G.hang, fresh = i => { if (!S.got[i]) { S.got[i] = 1; addFlow(S, 1); } S.ev.push(['hook', i]); S.on = -1; S.jumped = false; };
  for (const i of list.ropes) { const p = C.items[i]; if (i === S.was || S.x < p.x0 - .2 || S.x > p.x1 - 1.5) continue; const y = surf(p, S.x, S.x); if (list.pieces.some(q => { const m = C.pieces[q]; return m.main && S.x >= m.x0 && S.x <= m.x1 && surf(m, S.x, S.x) < y + G.hang + .4; })) continue;
    if (Math.abs(hy - y) < G.hook || (h0 <= y && hy >= y)) { const k = slope(p, S.x), L = Math.hypot(1, k); S.rope = i; S.off = hy - y; S.s = clamp((S.vx + S.vy * k) / L + 1, 10, G.zip); fresh(i); return true; } }
  for (const i of list.posts) { const o = C.items[i], dx = S.x - o.x, dy = S.y - 1 - o.y, d = Math.hypot(dx, dy); if (i === S.was || d > G.reach || dx > 2) continue;
    S.swing = { i, a: Math.atan2(dy, dx), r: Math.max(2, d), dir: dx * S.vy - dy * S.vx > 0 ? 1 : -1, turn: 0, off: 0 }; S.s = clamp(Math.hypot(S.vx, S.vy) + 1, 13, G.zip); fresh(i); return true; }
  return false;
}
// How long a throw lasts: up at v, then down on to something dy lower, with nothing held.
function flight(v, dy) { let t = 0, y = 0, u = -v; while (t < 4 && (u < 0 || y < dy)) { u = Math.min(u + (u < 0 ? P.gLaunch : P.gDown) * DT, P.fallMax); y += u * DT; t += DT; } return t; }
const padY = (o, x) => o.t === 'moth' ? mothY(o, x) : o.y;
function nextPad(S, C) { let best = null; for (const i of near(C, S.x + 3).pads) { const o = C.items[i]; if (!S.got[i] && !o.manual && o.chain && o.x > S.x - 1 && o.x < S.x + 8 && padY(o, S.x) > S.y - .3 && (!best || o.x < best.x)) best = o; } return best; }
// Thrown forward so that doing nothing lands on whatever comes next.
function throwTo(S, o, v) { if (!o.next) return clamp(Math.max(S.vx, S.s), 9.5, 14); const h = v * v / 48, dy = Math.max(-h + .5, o.next.y - S.y), t = v / 24 + Math.sqrt(2 * (h + dy) / 34); return clamp((o.next.x - S.x) / t, 6.5, 15.5); }
function thorn(S, o, i, up) { addFlow(S, 1); if (up) { S.vx = Math.max(S.vx, S.s, 10); S.on = S.rope = -1; S.coy = 0; S.vy = -13; S.jumped = false; S.launched = true; S.airT = .01; S.acted = 1; } S.ev.push(['thorn', i]); }
function touch(S, C, list) {
  const cx = S.x, cy = S.y - .8, pull = S.G.pull || 0;
  for (const i of list.items) {
    if (S.got[i]) continue; const o = C.items[i], dx = cx - o.x;
    switch (o.t) {
      case 'mote': if (o.note != null && dx < -.12) break; /* a note sounds as you reach it, on its beat */ if (Math.abs(dx) < 1.5 + pull && Math.abs(cy - o.y) < 1.7 + pull) { S.got[i] = 1; S.motes++; S.moteRun++; if (S.moteRun % 10 === 0) addFlow(S, 1); S.ev.push(['mote', i]); } break;
      case 'light': if (Math.hypot(dx, cy - o.y) < 1.8 + pull * .8) { S.got[i] = 1; const full = S.lights >= S.G.cap; if (!full) S.lights++; S.ev.push(['light', i, full]); } break;
      case 'wick': if (Math.hypot(dx, cy - o.y) < 1.9 + pull * .4) { S.got[i] = 1; S.ev.push(['wick', i]); } break;
      case 'card': if (Math.hypot(dx, cy - o.y) < 2) { S.got[i] = 1; S.ev.push(['card', i]); } break;
      case 'hoop': if (Math.abs(dx) < .5 && Math.abs(cy - o.y) < 2.1) { S.got[i] = 1; addFlow(S, 2, 'hoop'); } break;
      case 'flower': if (!S.ride && !S.swing && S.rope < 0 && Math.abs(dx) < 1.9 && S.y > o.y - .7 && S.y < o.y + 1 && S.vy > -3) { S.vy = -(o.v || 16.5); S.vx = throwTo(S, o, -S.vy); regain(S); S.tossed = o.next && o.next.pad ? 1 : 0; S.on = -1; S.coy = 0; S.jumped = false; S.launched = true; S.airT = .01; S.acted = 1; S.hop = !!(S.G.hop || S.G.dash); S.got[i] = 1; addFlow(S, 1); S.ev.push(['bounce', i]); } break;
      case 'gust': if (dx > 0 && dx < 2) { S.got[i] = 1; S.on = -1; S.coy = 0; S.vy = -(o.v || 16); S.vx = o.s || 14; S.jumped = false; S.launched = true; S.airT = .01; S.acted = 1; S.ev.push(['gust', i]); } break;
      case 'bramble': { const top = brambleTop(o, cx); if (S.y > o.y + 2) break; if (!S.ride && Math.abs(dx) < o.w / 2 + .15 && S.y > top) { S.got[i] = 1; if (S.G.thorn) thorn(S, o, i, 1); else hurt(S, 'bramble', S.y < top + .4); } else if (dx > o.w / 2 + .15 && S.on < 0 && !S.ride && S.y > top - 1.15) { S.got[i] = 1; addFlow(S, 1, 'skim'); } break; }
      case 'burr': if (!S.ride && Math.hypot(dx, cy - .2 - o.y) < o.r + .55) { S.got[i] = 1; if (S.G.thorn) thorn(S, o, i, 1); else { if (S.rope >= 0) { S.was = S.rope; S.rope = -1; S.idle = .5; S.vy = 2; } hurt(S, 'burr', Math.abs(cy - .2 - o.y) > o.r * .8); } } break;
      case 'bell': if (!S.ride && Math.abs(dx) < .95 && cy - .6 < o.y + .8 && cy > o.y - 1.6) { S.got[i] = 1; if (S.G.thorn) thorn(S, o, i, 0); else hurt(S, 'bell', cy > o.y + .75 || cy < o.y - 1); } break;
      case 'moth': { if (S.ride) break; const my = mothY(o, S.x), d = Math.hypot(dx, cy - my);
        if (d < 1.75 && S.vy > 0 && S.on < 0 && S.y < my + 1.25) { S.got[i] = 1; S.vy = -13.5; S.vx = throwTo(S, o, 13.5); S.jumped = false; S.launched = true; S.airT = .01; S.hop = !!(S.G.hop || S.G.dash); addFlow(S, 2); S.ev.push(['stomp', i]); }
        else if (d < 1.15) { S.got[i] = 1; hurt(S, 'moth', Math.abs(cy - my) > .75); } break; }
      case 'beacon': if (dx > 0) { S.got[i] = 1; S.bx = o.x; S.tries = S.held = 0; S.past = []; S.ev.push(['beacon', i]); } break;
      default: { const h = THINGS[o.t]; if (h && h.touch) h.touch(S, C, o, i, dx, cy - o.y); }
    }
  }
}
// Sends the courier into the air at a chosen speed. The building block for springs, cannons and the like.
function launch(S, vx, vy) { S.on = S.rope = -1; S.swing = S.carry = null; S.coy = S.buf = 0; S.vx = vx; S.vy = vy; S.jumped = false; S.launched = true; S.airT = .01; S.acted = 1; S.hop = !!(S.G.hop || S.G.dash); }
root.Core = { THINGS, nextPad, throwTo, fall, hurt, addFlow, fling, launch, DT, STEP, P, GEAR, start, step, copy, surf, slope, near, mainY, mothY, flowLevel, clamp, stats, flight, SWEET, perfect, rise };
})(globalThis);
