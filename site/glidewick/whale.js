// The Whale Song: one ride written to one tune, from the first step to the last. You run at a steady six units a beat, so every edge,
// thorn, spout and landing sits on a beat, and the motes are the tune itself: catch one and you play its note.
(function (root) {
const { start, step, surf, flight, DT } = root.Core, U = 6, BPM = 128, V = U * BPM / 60, at = b => 1 + U * b;
// One entry a bar: chord, tune (a scale step for each half beat), how full the band is, semitones up, and what the drums do.
const P = (ch, lead, lv, o) => Object.assign({ ch, lead, lv }, o), up = { up: 2 };
const PLAN = [
  P(0, '0...4...', 1), P(3, '3...5...', 1), P(0, '0...4.5.', 2), P(4, '6...4.6.', 2, { roll: 1 }),
  P(0, '7.6.4...', 3), P(4, '4.5.6.4.', 3), P(5, '5.4.7...', 3), P(3, '5.7.9.7.', 3), P(0, '9.7.b...', 3), P(4, '8.6.b...', 3), P(3, 'a.9.7...', 3), P(4, '8...6.8.', 3, { roll: 1 }),
  P(0, 'b..a9...', 4), P(4, '..b...d.', 4), P(5, 'c...9...', 4), P(3, '9.7.8.a.', 4), P(0, 'b..a9...', 4), P(4, '..b...d.', 4), P(3, 'e...c...', 4), P(4, 'b.9.8...', 4),
  P(5, '7.......', 1, { still: 1, call: 1 }), P(3, 'a...9...', 1, { still: 1 }), P(0, '4...7...', 1, { still: 1, call: 1 }), P(4, '6...8...', 1, { still: 1 }),
  P(3, '5.7.a.c.', 3), P(4, '6.8.b.d.', 3, { roll: 1 }),
  P(0, 'b..a9...', 4, up), P(4, 'b..b..d.', 4, up), P(5, 'c...9.c.', 4, up), P(3, '9..a..c.', 4, up), P(4, 'b.c.d.e.', 4, { up: 2, roll: 1 }), P(0, 'b...9.b.', 4, up), P(3, 'c...e...', 4, up), P(4, '..d.b...', 4, up)
];
// Where a tap falls, and how long it is held, both in beats.
const TAPS = [[8, 0.78], [12, 1.35], [16, 0.82], [20, 1.17], [24, 0.82], [28, 1.35], [32, 0.78], [36, 1.49], [40, 0.78], [44, 0.14], [46, 0.14], [48, 1.35], [62, 0.14], [64, 1.35], [78, 0.14], [80, 12.73], [98, 0.14], [100, 0.18], [104, 0.82], [108, 0.18], [109.5, 0.18], [111, 0.18], [112, 0.78], [116, 0.18], [117.5, 0.18], [119, 0.18], [124, 1.28]];
const W = { look: 'whale' };
function write(w) {
  const g = (n, dy, end, list, extra = 0) => w.g(n * U + extra, dy, end, (list || []).map(q => [q[0], q[1] * U, ...q.slice(2)])), gap = (n, dy, list, o) => w.gap(n * U, dy, (list || []).map(q => [q[0], q[1] * U, ...q.slice(2)]), o);
  const thorn = (d, k = 0, wide = 1.1) => ['bramble', d, wide, wide > 2 ? 1.3 : .8, k], calf = (n, rest, dy, list, o) => { gap(rest, dy, [], Object.assign({ whale: 1 }, W, o)); return g(n, 0, 0, list); };
  // The island, and the first whales.
  g(8, 5, 0, [['beacon', 6]], 1); gap(2, 1); g(2, 0, 0, [['beacon', .6]]);
  calf(6, 2, -1, [['beacon', .6], thorn(3), ['light', 5, 1.4]]); w.say('The gold notes are the tune. You are playing it', -30);
  calf(6, 2, -.5, [['beacon', .6], thorn(3)]); w.shot(0, 80, { zoom: 5, up: 1 }); calf(2, 2, -1, [['beacon', .6]]); calf(2, 2, 1.5, [['beacon', .6]]); calf(2, 2, -1.5, [['beacon', .6], ['light', 1.3, 1.4]]);
  calf(6, 2, 1, [['beacon', .6], thorn(2.45), thorn(4.45, 2)]);
  // Spout to spout.
  w.say('Let the spouts throw you', -12); w.shot(0, 74, { zoom: 8, up: 2 }); calf(4.4, 11.6, -1, [['beacon', .8], thorn(2.85), ['light', 4.1, 6]]);
  w.shot(0, 74, { zoom: 8, up: 2 }); calf(4.4, 11.6, 0, [['beacon', .8], thorn(2.85, 2)]);
  // The drums fall away. Hold, and the wind carries you out over nothing, until something rises.
  w.say('Hold. Listen', 0); w.shot(6, 96, { zoom: 10, up: -3 }); gap(12, 9, [['wind', 1.2, 10 * U, 30, 1, 10], ['light', 6, 1]], Object.assign({ whale: 2 }, W));
  g(12.4, 0, 0, [['beacon', 2.4], thorn(6.45), thorn(8.45), ['beacon', 10], ['light', 11, 1.4]]);
  g(14.6, 0, 0, [thorn(.6, 0, 5), thorn(4.05), thorn(5.55, 2), thorn(7.05), thorn(8.6, 0, 5), ['beacon', 9.8], thorn(12.05, 2), thorn(13.55)]); g(.8, 0, 0, [thorn(.45)]);
  g(4.2, -10, -.75, [['beacon', 1.8]]); w.say('She is going to jump', -20);
  w.shot(-10, 90, { zoom: 11, up: 3 }); gap(8.6, 14, [['light', 4.5, 9]], {}); g(3.4, 3, 0); g(5, 0, 0);
}
function shape(C) {
  C.steady = V; C.unit = U; C.draws = root.Art && draws; C.whales = C.pieces.filter(p => p.whale); const [a, b] = [48, 64];
  const spout = (beat, y, big) => C.items.push({ t: 'flower', x: at(beat), y, v: 12, big });
  const edge = x => C.pieces.find(p => p.main && Math.abs(p.x1 - x) < 1.2), y1 = edge(at(a)).ys.at(-1), y2 = edge(at(b)).ys.at(-1), y3 = edge(at(124)).ys.at(-1);
  spout(50, y1 + 1); spout(53, y1 + 1.5); spout(56, y1 + 1, 1); spout(58, y1); spout(66, y2 + 1); spout(69, y2 + 2); spout(72, y2 + 1, 1); spout(74, y2); spout(127, y3 + 3); spout(130, y3 + 7, 1);
  for (const [b] of TAPS) { const p = C.pieces.find(q => q.main && at(b) >= q.x0 - .2 && at(b) <= q.x1 + .2); C.items.push({ t: 'beat', x: at(b), y: surf(p, at(b), 1e6) }); }
  // Whales come up to meet you, and go under when you have gone.
  for (const p of C.pieces) if (p.whale || p.look === 'whale') { const chain = C.pieces.filter(q => q.look === 'whale' && q.whale === p.whale && (p.whale === 2 || q === p)), x0 = Math.min(...chain.map(q => q.x0)), x1 = Math.max(...chain.map(q => q.x1)), big = p.whale === 2, far = big ? 58 : 30; p.bend = (x, px) => { const u = Math.max(0, Math.min(1, (px - x0 + far + 4) / far)), d = Math.max(0, (px - x1 - 3) / 34); return (1 - u * u * (3 - 2 * u)) * (big ? 34 : 17) + d * d * 26; }; for (const o of C.items) if (o.x > p.x0 && o.x < p.x1 && o.t !== 'wind') o.on = p; }
}
// Runs the ride as written, to find where the notes hang. The same rules as play, so every note can be reached.
function perform(C, taps, end, S = start(C, 'scarf'), seen) { const last = C.x0 + 1 + end * U; for (let i = 0; i < 6000 && S.x < last && S.mode === 'run'; i++) { const down = taps.some(([b, h]) => S.x >= at(b) - .22 && S.x < at(b + h) - .22); step(S, C, down); if (seen) seen(S); S.ev = []; } return S; }
shape.notes = C => {
  const half = 30 / BPM; { const f = C.items.filter(o => o.t === 'flower').sort((p, q) => p.x - q.x); for (const o of f) { if (!o.next) continue; const n = Math.max(1, Math.round((o.next.x - (o.next.pad ? 0 : 1.6) - o.x) / V / half)); let best = [9, 12]; for (let v = 4; v < 26; v += .02) { const m = Math.abs(flight(v, o.next.y - o.y - (o.next.pad ? .4 : 0)) - n * half); if (m < best[0]) best = [m, v]; } o.v = +best[1].toFixed(2); } }
  const ys = []; perform(C, TAPS, 137, start(C, 'scarf'), S => { ys.push([S.x, S.y]); }); const y = x => { const i = ys.findIndex(q => q[0] >= x); return i < 0 ? null : ys[i][1]; }; C.path = ys;
  PLAN.forEach((q, bar) => { for (let i = 0; i < 8; i++) if (q.lead[i] !== '.') { const b = bar * 4 + i / 2, h = y(at(b)); if (b >= 1 && h != null) C.items.push({ t: 'mote', x: at(b), y: h - .8, note: parseInt(q.lead[i], 36), up: q.up || 0 }); } }); C.motes = C.items.filter(o => o.t === 'mote').length;
};

// ---- the look of it
const A = root.Art, TAU = Math.PI * 2; let draws = null; if (A) {
  const { disc, poly, leaf, halo, mix, CREAM, INK, LIGHT } = A, pulse = () => root.Sound && root.Sound.pulse ? root.Sound.pulse() : 0;
  A.special[210] = { name: 'whale', sky: ['#0a2a66', '#1b6fa8', '#ff9d86', '#ffe9b0'], sun: [.72, .46, 86, '#fff3cf'], far: ['#e08aa0', '#8a63b4', '#46408f'], mist: '#ffc9b0', grass: '#18b7a0', lip: '#d2ffe9', soil: '#2c4c94', deep: '#1a2c66', leaf: ['#ff7f6e', '#ffc35e', '#1f9a94'], bloom: '#ff6f9a', style: 'isles', stars: 1 };
  // One whale: her back is the road, so its line is always the brightest thing about her.
  const whale = (g, p, t, time, S, vx0, vx1) => {
    const a = p.x0, b = p.x1, len = b - a, big = len > 90, D = big ? 17 : Math.min(8.6, 3.6 + len * .15), Y = x => surf(p, Math.max(a, Math.min(b, x)), S.x), ph = p.x0 * .7, beat = pulse(), n = Math.max(16, Math.min(70, len / 1.5 | 0)), head = big ? 13 : Math.min(D * 1.15, 9), tail = big ? 34 : Math.min(15, 6 + len * .3), sw = Math.sin(time * 2 + ph);
    const X0 = a - tail * .55, X1 = b + head * .8, top = [], low = []; for (let i = 0; i <= n; i++) { const x = a + len * i / n; if (x < vx0 - 8 || x > vx1 + 8) { if (i && i < n && a + len * (i + 1) / n < vx0 - 8 || i && a + len * (i - 1) / n > vx1 + 8 && i < n) continue; } const u = i / n; top.push([x, Y(x)]); low.push([x, Y(x) + D * (.34 + .66 * Math.sin(Math.PI * Math.min(1, (.16 + u * .52))) ** .8)]); }
    // Every line along her side runs on into her head at the slope it arrives with. Where her back climbs, the side lines ease a little first (sag), so they need no sharp turn. f: how deep the line lies, 1 = the lower edge.
    const mr = Y(b) - Y(b - 1), dm = D * (.9164 - (.34 + .66 * Math.sin(Math.PI * (.68 - .52 / len)) ** .8)), bow = Math.max(0, -mr) * 1.9, sag = x => bow * Math.max(0, 1 - (b - x) / head) ** 2, on1 = (f, s, X) => Y(b) + D * .9164 * f + bow * s + (mr + dm * f + 2 * bow / head * s) * (X - b), into = (g, f, s, X, x, y) => g.quadraticCurveTo(X, on1(f, s, X), x, y);
    const ya = Y(a), yb = Y(b), rise = Math.atan((yb - Y(b - 2)) / 2) * .8, co = Math.cos(rise), si = Math.sin(rise), hx = (u, v) => b + co * u * head - si * v * D * .5, hy = (u, v) => yb + si * u * head + (co * .5 + .5) * v * D, tx = a - tail, ty = ya + D * .1 + sw * D * .16;
    const hull = (k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(a - tail * .4, ya + D * .1 * k, a, ya + D * k * .02); for (const q of top) g.lineTo(q[0], q[1] + D * k * .02); g.quadraticCurveTo(hx(.85, .03), hy(.85, .03), hx(1, .46), hy(1, .46)); into(g, 1, 0, hx(.75, .88), b, yb + D * .9164); for (let i = low.length - 1; i >= 0; i--) g.lineTo(low[i][0], low[i][1]); g.quadraticCurveTo(a - tail * .4, ya + D * .36, tx, ty + D * .06); g.fill(); };
    // flukes, then the far fin
    g.save(); g.translate(tx + 1, ty); g.rotate(sw * .16); for (const [q, c] of [[1.12, '#123a78'], [1, '#2f7fc4']]) { leaf(g, .6, 0, tail * .5 * q, tail * .13 * q, Math.PI - .62, c); leaf(g, .6, 0, tail * .5 * q, tail * .13 * q, Math.PI + .5, c); } g.restore();
    const fx = b - Math.min(len * .32, D * 1.6), fy = Y(fx) + D * .62, fl = Math.sin(time * 1.7 + ph) * .28; leaf(g, fx + D * .4, fy - D * .1, D * 1.05, D * .16, 2.2 + fl, '#123a78');
    hull(1, '#1c4f97'); g.save(); g.clip();
    const belly = low.map((q, i) => [q[0], q[1] - (q[1] - top[i][1]) * .36 * Math.min(1, Math.max(0, (q[0] - a) / len * 4)) ** .6 + sag(q[0])]); g.fillStyle = '#2f7fc4'; g.beginPath(); top.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.lineTo(hx(.6, -.1), hy(.6, -.1)); g.lineTo(hx(1.1, .1), hy(1.1, .1)); g.lineTo(hx(1.1, .34), hy(1.1, .34)); into(g, .3, 1, b + head * .45, b, on1(.3, 1, b)); for (let i = top.length - 1; i >= 0; i--) g.lineTo(top[i][0], top[i][1] + (low[i][1] - top[i][1]) * .3 + sag(top[i][0])); g.lineTo(a - tail, ya + D * .1); g.lineTo(a - tail, ya); g.fill();
    g.fillStyle = '#fff1d6'; g.beginPath(); g.moveTo(hx(1.1, .52), hy(1.1, .52)); into(g, .64, 1, hx(.5, .66), belly.at(-1)[0], belly.at(-1)[1]); for (let i = belly.length - 1; i >= 0; i--) g.lineTo(belly[i][0], belly[i][1]); g.lineTo(a, ya + D * 1.6); g.lineTo(b + head * 1.3, yb + D * 1.7); g.fill();
    g.strokeStyle = '#d9a59a'; g.lineWidth = big ? .22 : .14; for (let k = 1; k < 5; k++) { g.beginPath(); let on = 0; for (let i = Math.floor(belly.length * .45); i < belly.length; i++) { const y = belly[i][1] + (low[i][1] - belly[i][1]) * k / 5; on++ ? g.lineTo(belly[i][0], y) : g.moveTo(belly[i][0], y); } { const w = .64 + k * .06; into(g, .64 + .072 * k, 1 - k / 5, hx(.4, w), hx(.84, w - .1), hy(.84, w - .1)); } g.stroke(); }
    // Stars on her side that light on the beat.
    for (let i = 0, x = a + 1.5; x < b + head * .4; i++, x += big ? 2.9 : 1.9) { if (x < vx0 - 2 || x > vx1 + 2) continue; const y = Y(x) + D * (.12 + ((i * 37) % 23) / 100), q = (i % 3 === 0 ? .26 : .14) * (big ? 1.5 : 1); if (i % 3 === 0) halo(g, x, y, q * (4 + beat * 5), '#9ff3ff', .5 + beat * .5); disc(g, x, y, q, '#d9fbff'); } g.restore();
    // the near fin, the eye, the smile
    leaf(g, fx, fy, D * 1.25, D * .2, 2.05 + fl, '#1c4f97', '#3d93d8'); const ex = hx(.3, .42), ey = hy(.3, .42), er = big ? 1.15 : Math.max(.42, D * .07), shut = Math.sin(time * .8 + ph) > .97; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = er * .34; g.beginPath(); g.moveTo(hx(.94, .5), hy(.94, .5)); g.quadraticCurveTo(hx(.5, .68), hy(.5, .68), hx(.16, .56), hy(.16, .56)); g.stroke(); if (shut) { g.beginPath(); g.arc(ex, ey, er * .8, .2, 2.9); g.stroke(); } else { disc(g, ex, ey, er * 1.12, CREAM); disc(g, ex + er * .18, ey, er * .78, INK); disc(g, ex + er * .42, ey - er * .3, er * .26, CREAM); }
    // her garden, on the great one only
    if (big) for (let i = 0, x = a + 5; x < b - 38; i++, x += 7.3) { if (x < vx0 - 6 || x > vx1 + 6) continue; const y = Y(x) + .1, w = Math.sin(time * 1.6 + x) * .1; for (let k = 0; k < 4; k++) leaf(g, x + k * .5, y, 2.6 + (i * 3 + k) % 3 * .7, .4, -Math.PI / 2 + (k - 1.5) * .42 + w, ['#18b7a0', '#ff7f6e', '#ffc35e'][(i + k) % 3], '#ffffff44'); }
    g.strokeStyle = '#0d2a5c'; g.lineWidth = .75; g.lineJoin = 'round'; g.beginPath(); top.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1] + .32)); g.stroke(); g.strokeStyle = '#d2ffe9'; g.lineWidth = .34; g.beginPath(); g.moveTo(top[0][0], top[0][1]); top.forEach(q => g.lineTo(q[0], q[1])); g.stroke();
  };
  A.PIECE.whale = { draw: whale };
  draws = {
    // A small whale underneath, and the jet that throws you.
    flower(g, o, S, t, time) { const k = o.big ? 1.5 : 1, u = o.hit ? Math.min(1, (time - o.hit) * 1.6) : 1, sq = 1 - u, up = Math.max(0, Math.min(1, (S.x - o.x + 34) / 26)), sink = (1 - up * up * (3 - 2 * up)) * 14 + Math.max(0, S.x - o.x - 6) ** 1.4 * .12, y = o.y + sink + 1.9 + sq * .7, sw = Math.sin(time * 3 + o.x); if (sink > 40) return; g.save(); g.translate(o.x, y); g.scale(k, k);
      leaf(g, -4.6, .9, 3, .8, Math.PI - .7 + sw * .15, '#1c4f97'); leaf(g, -4.6, .9, 3, .8, Math.PI + .55 + sw * .15, '#2f7fc4'); g.fillStyle = '#1c4f97'; g.beginPath(); g.moveTo(-5, 1); g.quadraticCurveTo(-2.6, -.5, 0, -.5); g.quadraticCurveTo(4.6, -.6, 4.8, 1.9); g.quadraticCurveTo(4.2, 4.2, 0, 3.9); g.quadraticCurveTo(-3, 3.4, -5, 1); g.fill(); g.fillStyle = '#fff1d6'; g.beginPath(); g.moveTo(4.7, 2.2); g.quadraticCurveTo(4, 4.1, 0, 3.8); g.quadraticCurveTo(-2.4, 3.3, -3.6, 2.2); g.quadraticCurveTo(1, 3.3, 4.7, 2.2); g.fill(); g.fillStyle = '#3d93d8'; g.beginPath(); g.ellipse(0, -.1, 3.2, .42, 0, 0, TAU); g.fill(); disc(g, 3, 1.4, .46, CREAM); disc(g, 3.1, 1.4, .3, INK); disc(g, 3.2, 1.26, .1, CREAM); leaf(g, .6, 2.6, 2.6, .5, 2.2 + sw * .3, '#2f7fc4'); g.restore();
      if (up > .9) { const h = 1.9 * k * .8 + sq * 5 + pulse() * .5, X = o.x, B = y - .5 * k; g.fillStyle = '#c9f6ff'; g.globalAlpha = .85; g.beginPath(); g.moveTo(X - .45, B); g.quadraticCurveTo(X - .3, B - h * .8, X - 1.5 * k, B - h - .3); g.quadraticCurveTo(X, B - h - 1.1 - sq, X + 1.5 * k, B - h - .3); g.quadraticCurveTo(X + .3, B - h * .8, X + .45, B); g.fill(); g.globalAlpha = 1; for (let i = 0; i < 6; i++) { const q = (time * 1.5 + i / 6) % 1, d = (i - 2.5) * .55 * k; disc(g, X + d * (1 + q), B - h - .8 + q * q * 3 - q * 1.2, .2 * (1 - q) + .08, '#ffffff'); } } },
    // Where to tap: a lantern on the road, and a ring that closes on it as the beat arrives.
    beat(g, o, S, t, time, got) { const d = (o.x - S.x) / U; if (d > 9 || d < -3) return; const y = o.y; if (got) { halo(g, o.x, y - .3, 3.4 + pulse() * 2, '#5ff0d8', .8); disc(g, o.x, y - .25, .42, '#d8fff6'); return; } g.save(); poly(g, [[o.x, y - 1.05], [o.x + .62, y - .3], [o.x, y + .45], [o.x - .62, y - .3]], INK); poly(g, [[o.x, y - .8], [o.x + .42, y - .3], [o.x, y + .2], [o.x - .42, y - .3]], '#5ff0d8'); if (d > 0 && d < 2) { const k = 1 - d / 2; g.globalAlpha = Math.min(1, k * 2); g.strokeStyle = '#5ff0d8'; g.lineWidth = .16 + k * .16; g.beginPath(); g.arc(o.x, y - .3, .75 + d * 2.1, 0, TAU); g.stroke(); } g.restore(); },
    mote(g, o, S, t, time, got) { if (got) return; const p = pulse(), y = o.y + Math.sin(time * 3 + o.x) * .08, r = .44 + p * .1; halo(g, o.x, y, 1.7 + p, LIGHT, .55); g.strokeStyle = INK; g.lineWidth = .3; g.lineCap = 'round'; g.beginPath(); g.moveTo(o.x + r * .8, y); g.lineTo(o.x + r * .8, y - 1.45); g.stroke(); disc(g, o.x, y, r + .12, INK); g.strokeStyle = LIGHT; g.lineWidth = .14; g.beginPath(); g.moveTo(o.x + r * .8, y); g.lineTo(o.x + r * .8, y - 1.45); g.lineTo(o.x + r * .8 + .55, y - 1.05); g.stroke(); disc(g, o.x, y, r, LIGHT); disc(g, o.x - .13, y - .13, r * .34, CREAM); }
  };
}
root.Courses.play({ id: 'whale', name: 'The Whale Song', line: 'One ride, one tune. Every step is on the beat.', theme: 210, song: 'whale', bpm: BPM, swift: 65, played: 1, card: '' }, write, shape);
if (root.Sound) root.Sound.add('whale', { bpm: BPM, key: 62, sc: [0, 2, 4, 5, 7, 9, 11], voice: 'whale', kit: 20, ch: PLAN.slice(4, 12).map(q => q.ch), arp: [0, 4, 7, 9, 7, 4, 2, 4], lead: PLAN.slice(4, 12).map(q => q.lead).join(''), plan: PLAN });
root.Whale = { PLAN, TAPS, BPM, U, V, at, perform };
})(globalThis);
