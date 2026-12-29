// What some gifts leave about the wood. Art.way(ctx, what, x, y, s, o): x,y is the point on the ground, s is one square in px (52 in play).
// 'shade' 'egg' 'stick' 'tug' 'grudge' 'stale'. Returns false for a kind it does not know. o.t is a running clock in seconds.
// 'grudge' and 'stale' float above a head: o.up is that height in px, if the usual one does not suit.
(function (root) {
'use strict';
const TAU = Math.PI * 2, INK = '#142E30', LINEN = '#FFF3D7', EMBER = '#FFBC62', RED = '#FF7F6B', SKY = '#9FD6DD', MOSS = '#A8D29D', WOOD = '#C98A52', NIGHT = '#2A1B54', PALE = '#CDB6FF', TALL = 48 / 52;
const { sin, cos, max, min, floor, abs } = Math, unit = v => v > 0 ? v < 1 ? v : 1 : 0, or = (v, d) => v === undefined ? d : v;
const made = new Map(), P = d => made.get(d) || (made.set(d, new Path2D(d)), made.get(d));
const line = (g, d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(P(d)); }, fill = (g, d, c) => { g.fillStyle = c; g.fill(P(d)); };
const oval = (g, x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };

// ---- the loose shadow. Each moment is drawn once in flat violet and kept, twelve to the second, so a shadow costs one picture.
const kept = new Map(), LIMIT = 40, BOX = [280, 236, 130, 190], names = new WeakMap(), PARTS = ['weapon', 'off', 'head', 'hat', 'body', 'coat'];
const STEPS = { idle: 6, run: 8, cheer: 8, swing1: 9, swing2: 9, swing3: 9, cast: 6, shoot: 6, windup: 5, dodge: 7, hurt: 3, fall: 6, guard: 1 }, ROUND = { idle: TAU / 2.4, run: TAU / 12, cheer: TAU / 6.5 };
// Only the outline of the gear shows, so its colours are left out of the name.
function worn(gear) { if (!gear) return ''; let n = names.get(gear); if (n === undefined) { n = gear.scarf || ''; for (const p of PARTS) { const v = gear[p]; n += '/' + (v === null ? '-' : v ? v.look || v : ''); } names.set(gear, n); } return n; }
function outline(who, act, f, d, gear) {
  const key = who + act + f + '@' + d + worn(gear); let c = kept.get(key); if (c) return c;
  const K = root.ArtKit, A = root.ArtGear, w = A.WHO[who], n = STEPS[act], loop = ROUND[act], t = loop ? f / n * loop : .9, r = A.rigNow(act, loop ? 0 : n > 1 ? f / (n - 1) : 0, t, { mood: 'cross', who }); r.blink = false;
  const G = gear ? { ...gear, head: gear.head || gear.hat, body: gear.body || gear.coat, glow: null } : null; c = K.canvas(BOX[0] * d, BOX[1] * d); const g = c.getContext('2d'); g.scale(d, d); g.translate(BOX[2], BOX[3]);
  K.draw(g, k => { const ink = k.ink; k.ink = g.strokeStyle = NIGHT; k.light = () => { }; try { A.hero(k, r, who, { t, gear: G }); } finally { k.ink = ink; delete k.light; } }, '#5E45A6', 9);
  // It thins to smoke at the feet, and a pale edge holds it clear of dark ground.
  g.globalCompositeOperation = 'source-atop'; let q = g.createLinearGradient(0, -120, 0, 0); q.addColorStop(0, 'rgba(42,27,84,.1)'); q.addColorStop(1, 'rgba(42,27,84,.75)'); g.fillStyle = q; g.fillRect(-BOX[2], -BOX[3], BOX[0], BOX[1]);
  const e = K.canvas(c.width, c.height), h = e.getContext('2d'); h.drawImage(c, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = PALE; h.fillRect(0, 0, e.width, e.height);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = .8; const z = max(1, 3 * d); for (const [x, y] of [[1, 0], [-.5, .87], [-.5, -.87]]) g.drawImage(e, x * z, y * z); g.globalAlpha = 1;
  g.setTransform(d, 0, 0, d, BOX[2] * d, BOX[3] * d); g.globalCompositeOperation = 'destination-out'; q = g.createLinearGradient(0, -34, 0, 8); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.9)'); g.fillStyle = q; g.fillRect(-BOX[2], -34, BOX[0], 90);
  // Two pale eyes, set wherever the pose has put the head.
  g.globalCompositeOperation = 'source-over'; g.translate(r.x, r.y); g.rotate(r.rot); g.scale(w.z, w.z); g.translate(0, r.roll ? 34 : 0); g.rotate(r.lean); g.scale(1, r.sq || 1); g.translate(2, w.hy + r.hy + r.bob); g.rotate(r.head);
  const [a, b, y] = who === 'moss' ? [-15, 23, -15] : who === 'brass' ? [-10, 23, -3] : [-10, 20, 0]; g.fillStyle = NIGHT; for (const x of [a, b]) { g.beginPath(); g.ellipse(x, y, 11, 12, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#F6F0FF'; for (const [x, s] of [[a, 1], [b, -1]]) { g.beginPath(); g.moveTo(x - 8 * s, y - 7); g.lineTo(x + 8 * s, y - 2); g.quadraticCurveTo(x + 7 * s, y + 8, x, y + 8); g.quadraticCurveTo(x - 8 * s, y + 7, x - 8 * s, y - 7); g.fill(); }
  if (kept.size >= LIMIT) kept.delete(kept.keys().next().value); kept.set(key, c); return c;
}
function crescent(g, R, from, to, w, c) { const m = (from + to) / 2, q = 2 * (R - w) - R * cos((to - from) / 2); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, from, to, to < from); g.quadraticCurveTo(cos(m) * q, sin(m) * q, cos(from) * R, sin(from) * R); g.fill(); }

const WAYS = {
  shade(g, s, o, t) {
    const A = root.ArtGear; if (!A || !root.ArtKit) return false; const who = A.WHO[o.who] ? o.who : 'sorrel', act = STEPS[o.act] ? o.act : 'idle', n = STEPS[act], loop = ROUND[act], p = unit(o.p), k = unit(or(o.k, 1)), dir = o.dir || 0, face = cos(dir) < 0 ? -1 : 1, z = s * 1.17 / 100;
    const f = loop ? floor((t / loop % 1 + 1) % 1 * n) : min(n - 1, Math.round(p * (n - 1))), m = g.getTransform(), d = min(2, max(.4, Math.ceil(Math.hypot(m.a, m.b) * (root.Art.still || 1) * z * 5 - .001) / 5)), fade = min(1, k * 5) * (k < .3 ? .8 + sin(t * 18) * .2 : 1), swing = act === 'swing1' || act === 'swing2' || act === 'swing3';
    g.globalAlpha *= fade; const all = g.globalAlpha; g.scale(z, z); g.globalAlpha = all * .75; oval(g, 0, 2, 46, 15, NIGHT); oval(g, -26 * face + sin(t * 3) * 4, 6, 26, 8, NIGHT);
    // Smoke comes off its back.
    for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; g.globalAlpha = all * .75 * (1 - u); oval(g, (-22 - u * 26) * face, -24 - i * 14 - u * 34, 9 - u * 6, 9 - u * 6, '#7A5FCB'); }
    g.globalAlpha = all * .9; g.save(); g.scale(face, 1); g.drawImage(outline(who, act, f, d, o.gear), -BOX[2], -BOX[3], BOX[0], BOX[1]); g.restore();
    if (swing && p > .2 && p < .8) { const hit = unit((p - .2) / .28), out = unit((p - .5) / .3), way = act === 'swing2' ? -1 : 1, R = act === 'swing3' ? 112 : 94, from = dir - 1.25 * way * face; g.translate(0, -36); g.scale(1, .9); g.globalAlpha = all * .8 * (1 - out); const to = from + 2.5 * hit * way * face; crescent(g, R + 5, from, to, 30, NIGHT); crescent(g, R, from, to, 20, PALE); }
  },
  egg(g, s, o, t) {
    const k = unit(or(o.k, 1)), z = s / 52, hot = k < .3, beat = k > .6 ? 2 : hot ? 8 : 4, u = t * beat % 1, side = floor(t * beat) % 2 ? 1 : -1, lit = hot && side > 0, r = o.r || 0; g.scale(z, z);
    if (r > 0) { const a = g.globalAlpha; g.beginPath(); g.ellipse(0, 0, r * 52, r * 48, 0, 0, TAU); if (hot) { g.globalAlpha = a * .13; g.fillStyle = RED; g.fill(); } g.globalAlpha = a * (hot ? .95 : .6); g.setLineDash([12, 9]); g.lineDashOffset = -t * 14; g.strokeStyle = hot ? RED : LINEN; g.lineWidth = 3; g.stroke(); g.setLineDash([]); g.globalAlpha = a; }
    oval(g, 0, 1, 14, 5, 'rgba(6,16,24,.42)'); if (o.spin) { g.translate(0, -13); g.rotate(o.spin); g.translate(0, 13); } else { g.rotate(side * .17 * (1 - u) * cos(u * 9)); if (hot) g.scale(1.06, 1.06); }
    const EGG = 'M0 -28.500C7.500 -28.500 12.500 -18 12.500 -11C12.500 -3.500 7 0 0 0S-12.500 -3.500 -12.500 -11C-12.500 -18 -7.500 -28.500 0 -28.500Z'; line(g, EGG, INK, 6); fill(g, EGG, lit ? RED : LINEN); fill(g, 'M9 -20C12 -15 12.500 -13 12.500 -11C12.500 -3.500 7 0 0 0S-10 -2.500 -11.500 -6C-2 -1 9 -5 9 -20Z', lit ? '#D9503F' : '#E8CFA0');
    line(g, 'M-4 -23.500V-23.400M4 -21.500V-21.400M-9.300 -14V-13.900M9.300 -9V-8.900M-7.500 -4V-3.900', lit ? LINEN : '#4F9A6B', 3.4); oval(g, 0, -11.500, 7.600, 7.600, INK); oval(g, 0, -11.500, 5.800, 5.800, hot ? EMBER : SKY);
    const h = (1 - k) * TAU; g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, -11.500); g.lineTo(sin(h) * 4.600, -11.500 - cos(h) * 4.600); g.stroke();
  },
  stick(g, s, o, t) {
    const z = s / 52, a = g.globalAlpha, spin = or(o.spin, t * 14); g.scale(z, z); g.save(); g.scale(1, .5); g.rotate(spin); g.globalAlpha = a * .4; line(g, 'M-15 8L-3 -7L15 -1', '#061018', 7); g.restore();
    g.translate(0, -24); if (o.back && root.ArtKit) root.ArtKit.halo(g, 0, 0, 30, '#ffbc62', .8);
    g.rotate(spin); g.globalAlpha = a * .9; const c = o.back ? EMBER : LINEN; for (let i = 0; i < 2; i++) { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 22, i * Math.PI - 1.15, i * Math.PI - .2); g.stroke(); } g.globalAlpha = a;
    const B = 'M-14 10L-4 -6Q-2 -9 1 -7.500L15 -1'; if (o.back) line(g, B, EMBER, 16); line(g, B, INK, 12); line(g, 'M5 -5L8 -12', INK, 7); line(g, 'M5 -5L8 -12', WOOD, 3); line(g, B, WOOD, 7); line(g, 'M-11 5.500L-4.500 -5', '#F0C08A', 2); line(g, 'M8.500 -12.500V-12.400', MOSS, 5);
  },
  tug(g, s, o, t) {
    const k = unit(or(o.k, 1)), R = (o.r || 4) * 52 * (.3 + .7 * k), z = s / 52, a = g.globalAlpha, n = 4, turn = t * 1.1; g.scale(z, z * TALL); g.globalAlpha = a * .4 * k; g.strokeStyle = LINEN; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, (o.r || 4) * 52, 0, TAU); g.stroke(); g.globalAlpha = a * min(1, k * 4);
    for (let i = 0; i < n; i++) {
      const base = i / n * TAU + turn, N = 13, pull = 1 - .1 * ((t * 1.4 + i / n) % 1), at = u => R * (.13 + .87 * u) * (1 - (1 - pull) * u), an = u => base - u * 2.7 + sin(t * 5 + i + u * 5) * .06 * u; let lx = 0, ly = 0, px = 0, py = 0;
      g.beginPath(); for (let j = 0; j <= N; j++) { const u = j / N, q = an(u), r = at(u); px = lx; py = ly; lx = cos(q) * r; ly = sin(q) * r; if (j) g.lineTo(lx, ly); else g.moveTo(lx, ly); }
      const e = Math.atan2(ly - py, lx - px), wide = 15; g.lineCap = 'butt'; g.strokeStyle = INK; g.lineWidth = wide + 6; g.stroke(); g.strokeStyle = i % 2 ? EMBER : RED; g.lineWidth = wide; g.stroke(); g.setLineDash([9, 17]); g.lineDashOffset = t * 90; g.strokeStyle = LINEN; g.stroke(); g.setLineDash([]); g.lineCap = 'round';
      g.save(); g.translate(lx, ly); g.rotate(e); line(g, 'M1 -6H6M1 -2H7M1 2H7M1 6H6', INK, 7); line(g, 'M0 -7.500V7.500', INK, 7); line(g, 'M1 -6H6M1 -2H7M1 2H7M1 6H6', i % 2 ? EMBER : RED, 2.4); line(g, 'M0 -7V7', LINEN, 3); g.restore();
    }
  },
  grudge(g, s, o, t) {
    const k = unit(or(o.k, 1)), z = s / 52; g.translate(0, -or(o.up, 100 * z)); g.scale(z, z); g.translate(sin(t * 23) * .7, sin(t * 3) * 1.5); oval(g, 0, 0, 15, 15, INK); g.strokeStyle = '#6B5A78'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 12.600, 0, TAU); g.stroke(); g.strokeStyle = EMBER; g.beginPath(); g.arc(0, 0, 12.600, -TAU / 4, -TAU / 4 + TAU * k); if (k > 0) g.stroke();
    fill(g, 'M-6.500 6.500A4.500 4.500 0 0 1 -7.500 -2A5 5 0 0 1 -2.500 -6.500A5.500 5.500 0 0 1 6 -4A4.800 4.800 0 0 1 6.500 6.500Z', '#C9B4EE'); line(g, 'M-5.500 -3L-1.500 -.800M5.500 -3L1.500 -.800', INK, 2); line(g, 'M-3.300 1V1.100M3.300 1V1.100', INK, 2.6); line(g, 'M-2.500 4.700Q0 2.600 2.500 4.700', INK, 1.7);
    if (sin(t * 5) > .2) { line(g, 'M13 -13L17 -17M8 -16L9.500 -21M16 -8L21 -9.500', INK, 5); line(g, 'M13 -13L17 -17M8 -16L9.500 -21M16 -8L21 -9.500', RED, 2.6); }
  },
  stale(g, s, o, t) {
    const z = s / 52, b = abs(sin(t * 4)); g.translate(0, -or(o.up, 92 * z)); g.scale(z, z); g.translate(-2, -b * 4); g.rotate(sin(t * 4) * .09);
    const LEGS = 'M-9 -13V12M1 0V12M7 3V12', BACK = 'M-9 -11H0V1M-9 -5H0', SEAT = 'M-9 1H4L8 4H-7Z'; line(g, LEGS, INK, 7.500); line(g, BACK, INK, 7.500); line(g, SEAT, INK, 7); line(g, LEGS, WOOD, 3.200); line(g, BACK, EMBER, 3.200); line(g, SEAT, EMBER, 2); fill(g, SEAT, EMBER);
    g.translate(11, -9 - sin(t * 4 + 1) * 2.500); const N = 'M0 4V-7Q1 -4 5 -3', D = 'M-1.800 4.500V4.600'; line(g, N, INK, 6.500); line(g, D, INK, 10); line(g, N, SKY, 2.600); line(g, D, SKY, 5.500);
  }
};
function way(g, what, x, y, s, o = {}) { if (!Object.prototype.hasOwnProperty.call(WAYS, what)) return false; g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; try { return WAYS[what](g, s, o, o.t || 0) !== false; } finally { g.restore(); } }
Object.assign(root.Art = root.Art || {}, { way });
})(typeof window === 'undefined' ? globalThis : window);
