// Ladders and rams in the carved look: the Rungler ('l') in a bucket, the Thudder ('u') in a cooking pot, what they carry, and the marks that show how full a ladder is and when a log will strike. Drawing only; the rules are in siege.js. Loads after shoves.js.
(function (root) {
const C = root.Carved, S = root.Scene, { solid, hew, egg, lump, part, set, hollow, mix, INK, TAU } = C, { LAYER } = root.Beasts, T = () => C.t, W = S.W, H = S.H;
const DARK = '#1c1430', GOLD = '#ffd23f', WOOD = '#e0a052', PALE = '#fff0c9', RED = '#ff4a2e', SAFE = '#2ff0c8';
const line = (w, c, ...L) => { const t = T(); t.strokeStyle = c; t.lineWidth = w; t.lineCap = t.lineJoin = 'round'; for (const [a, q, b] of L) { t.beginPath(); t.moveTo(...a); t.quadraticCurveTo(...q, ...b); t.stroke(); } };
const dot = (x, y, a, b, c) => { const t = T(); t.fillStyle = c; t.beginPath(); t.ellipse(x, y, a, b, 0, 0, TAU); t.fill(); };
const eye = (x, y, r, px = 0, py = 0) => { dot(x, y, r + 1.2, r * 1.1 + 1.2, INK); dot(x, y, r, r * 1.1, '#fffbe2'); dot(x + px, y + py, r * .46, r * .58, '#2a0c14'); dot(x + px - r * .16, y + py - r * .24, r * .16, r * .16, '#ffffff'); };
const grin = (x, y, w, h, n) => { const s = hew([[x - w, y - h * .5], [x + w, y - h * .5], [x + w * .7, y + h * .6], [x - w * .7, y + h * .6]], h * .4), t = T(); hollow(s); t.save(); t.clip(s.p); t.fillStyle = '#fffaf0'; for (let i = 0; i < n; i++) { t.beginPath(); t.roundRect(x - w * .8 + i * w * 1.6 / n + .5, y - h * .6, w * 1.6 / n - 1, h * .62, .8); t.fill(); } t.restore(); };
const limb = (name, col, len, w) => Object.assign(part(name, [-4, -9, len + 12, 18], () => { solid(hew([[-2, -w * .6], [len * .6, -w * .7], [len * .6, w * .6], [-2, w * .7]], 2), mix(col, '#1a1020', .25), 'clay', { ink: 2.4 }); for (const d of [-.7, 0, .7]) solid(egg(len * .8 + Math.cos(d) * w * .9, Math.sin(d) * w * 1.05, w * .62, w * .44, d), col, 'clay', { ink: 2 }); solid(lump(len * .76, 0, w * .95, w * .95, 7), col, 'clay', { ink: 0 }); }), { grip: len * .76 + w * .6 });
const LIMB = { l: limb('rung-limb', '#fff0b8', 13, 4), u: limb('thud-limb', '#c98050', 13, 5.4) };
const BODY = {
  l: part('rung-body', [-20, -42, 40, 66], nap => {
    solid(hew([[-9, -14], [9, -14], [13, 2], [9, 19], [-9, 19], [-13, 2]], 6), '#fff0b8', 'stone', { cracks: 0 }); solid(hew([[-12, 3], [12, 3], [11, 9], [-11, 9]], 1.6), '#7a4a26', 'clay', { ink: 2 }); solid(hew([[-3, 2], [3, 2], [3, 10], [-3, 10]], 1), GOLD, 'metal', { ink: 1.4 });
    if (nap === 'nap') LAYER.nap(5, -13, 3.6, INK); else { eye(-5.2, -13, 4.2, .6, -1); eye(5.4, -13, 4.8, .4, -1.2); } grin(1, -3.4, 6, 5, 3);
    solid(hew([[-12, -19], [12, -19], [9.4, -34], [-9.4, -34]], 1.6), '#e8483a', 'metal', { ink: 2.6 }); solid(hew([[-14, -21], [14, -21], [13.4, -17], [-13.4, -17]], 1.6), '#ff7a5c', 'metal', { ink: 2 }); line(1.6, '#ffe0d0', [[-6, -31], [-7, -27], [-7.4, -23]]); line(2.2, '#5a2018', [[-10, -34], [0, -42], [10, -34]]);
  }),
  u: part('thud-body', [-24, -38, 48, 62], nap => {
    solid(hew([[-14, -11], [14, -11], [20, 4], [12, 21], [-12, 21], [-20, 4]], 7), '#a8623a', 'stone', { cracks: 1 }); solid(hew([[-10, 4], [10, 4], [12, 12], [7, 18], [-7, 18], [-12, 12]], 4), '#f0c08a', 'clay', { ink: 1.4 });
    if (nap === 'nap') LAYER.nap(6, -10, 3.4, INK); else { eye(-6.4, -10, 3.7, .6, -.4); eye(6.4, -10, 3.7, -.4, -.4); } for (const d of [-1, 1]) solid(hew([[d * 12, -16], [d * 2, -12.6], [d * 2, -15.6], [d * 11, -19]], 1), '#5a2c16', 'clay', { ink: 1.4 }); grin(0, -.6, 9, 6, 4);
    solid(hew([[-15, -17], [15, -17], [13, -28], [7, -33], [-7, -33], [-13, -28]], 4), '#8d9bb4', 'metal', { ink: 2.6 }); solid(hew([[-18, -19], [18, -19], [17, -15], [-17, -15]], 1.6), '#c3cede', 'metal', { ink: 2 }); solid(egg(0, -34, 3, 2.6), '#c3cede', 'metal', { ink: 1.8 });
  })
};
const REACH = { l: [[9, -6, -.8], [9, 14, .7]], u: [[14, -4, -.65], [12, 16, .6]] }, was = S.critter;
S.critter = (c, k, s, aim, p) => {
  if (!BODY[k]) return was(c, k, s, aim, p); C.scale(c); const R = REACH[k];
  if (p) { const M = root.Gait; for (let i = 0; i < 2; i++) for (let d = -1; d < 2; d += 2) M.put(c, LIMB[k], p, i, d, R[i][0], R[i][1], R[i][2]); M.on(c, p); set(c, BODY[k]); return M.off(c); }
  R.forEach(([x, y, a], i) => { for (const d of [-1, 1]) { const q = Math.sin(s + i * 2 + (d > 0 ? 0 : Math.PI)); c.save(); c.scale(d, 1); set(c, LIMB[k], x, y + q * 2.2, a + q * .16); c.restore(); } }); set(c, BODY[k], 0, 0, 0, 0, 0, 1, 1, aim === 'nap' ? 'nap' : '');
};
// ---------- what they carry, standing up with its foot at 0,0 ----------
const TALL = Math.round(H * 1.75), LOG = Math.round(H * 1.15), RUNGS = 9;
const LADDER = part('siege-ladder', [-38, -TALL - 8, 76, TALL + 16], () => {
  for (let i = 0; i < RUNGS; i++) { const y = -TALL + 12 + i * (TALL - 20) / (RUNGS - 1); solid(hew([[-29, y - 2.8], [29, y - 2.8 + (i % 2)], [29, y + 3 + (i % 2)], [-29, y + 3]], 1.4), i === 2 ? '#c98a40' : '#f2bd72', 'clay', { ink: 2.2 }); }
  for (const d of [-1, 1]) { solid(hew([[d * 25, 3], [d * 32.4, 3], [d * 31, -TALL], [d * 25, -TALL - 2]], 1.8), WOOD, 'clay', { ink: 2.8 }); for (const y of [-TALL * .2, -TALL * .75]) solid(hew([[d * 23.4, y - 3], [d * 33.8, y - 4], [d * 33.8, y + 3], [d * 23.4, y + 4]], 1), '#e8483a', 'clay', { ink: 1.6 }); }
});
const RAM = part('siege-log', [-31, -LOG - 26, 62, LOG + 36], () => {
  solid(hew([[-16, 4], [16, 4], [17, -LOG + 8], [-17, -LOG + 8]], 3), '#b06a38', 'clay', { ink: 3 }); for (const x of [-6, 0, 6]) line(1.4, '#6e3c1c', [[x, -4], [x + 1.4, -LOG * .4], [x - .6, -LOG + 14]]); for (const y of [-LOG * .28, -LOG * .62]) solid(hew([[-20, y - 4], [20, y - 4], [20, y + 4], [-20, y + 4]], 1.4), '#8d9bb4', 'metal', { ink: 2.2 });
  solid(hew([[-24, -LOG + 17], [24, -LOG + 17], [21, -LOG - 5], [9, -LOG - 15], [-9, -LOG - 15], [-21, -LOG - 5]], 4), '#8d9bb4', 'metal', { ink: 3 }); for (const d of [-1, 1]) { solid(egg(d * 9, -LOG + 3, 3.2, 4), '#2a1c30', 'clay', { ink: 0 }); } solid(hew([[-5, -LOG - 4], [5, -LOG - 4], [0, -LOG - 20]], 1.4), PALE, 'clay', { ink: 2.2 });
});
const lay = (x, draw, coats) => { for (const [c, w] of coats) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); draw(); x.stroke(); } };
const strike = u => u < .8 ? -26 * Math.sin(u / .8 * 1.571) : -26 + 44 * ((u - .8) / .2) ** 2;   // drawn back slowly, then up all at once
// Behind the climbers: the ladders and the logs. "e" has px, py, feet, now and calm.
function under(x, g, R, e) {
  const Q = R.siege; for (const L of Q.crews(g)) {
    const log = L.kind === 'log', P = log ? RAM : LADDER, u = Q.wound(L); x.save(); C.scale(x);
    if (L.state === 'fall') { const t = Math.min(1, (g.time - L.at) / .16), X = e.px(L.x), Y = e.py(L.y), way = L.x > 2 ? -1 : 1; if (!e.calm) for (const s of [-24, 0, 24]) { x.globalAlpha = .45; lay(x, () => { x.moveTo(X + s, Y - 16); x.lineTo(X + s, Y - 28 - L.v * 6); }, [['#ffffff', 5]]); } x.globalAlpha = 1; x.translate(X, Y); x.rotate(way * t * 1.42 + (e.calm ? 0 : Math.sin(g.time * 26) * .07)); set(x, P, 0, (log ? LOG : TALL) / 2); }
    else if (L.state === 'carry') { const [a, b] = L.ids.map(id => Q.who(g, id)); if (a) { const X = e.px(a.x), Y = e.py(a.y), lone = !b, X2 = b ? e.px(b.x) : X, Y2 = b ? e.py(b.y) : Y + 40, turn = Math.max(-.7, Math.min(.7, Math.atan2(X - X2, Math.max(20, Y2 - Y)))) + (lone ? .32 : 0) + (e.calm ? 0 : Math.sin(a.y * 11) * .035); x.translate((X + X2) / 2, (Y + Y2) / 2); x.rotate(turn); set(x, P, 0, log ? LOG * .5 - H * .34 : TALL / 2); } }
    else { const X = e.px(L.c), Y = e.py(L.r - R.SIEGE.foot) + 20, way = L.c > 2 ? -1 : 1; if (log) { x.translate(X, Y + 6 - strike(u) - LOG * .12); set(x, P, 0, 0); } else { const v = u * u * (3 - 2 * u), jig = e.calm || L.state !== 'up' ? 0 : Math.sin(e.now / 90) * .012; x.translate(X, Y); x.rotate(way * (1 - v) * 1.25 + jig + (L.state === 'up' && L.ids.length < 2 && !e.calm ? Math.sin(e.now / 70) * .05 : 0)); set(x, P, 0, 0, 0, 0, 0, 1, 1); } }
    x.restore();
  }
}
// In front of them: how many a ladder would sweep away, and where a log is about to strike.
function over(x, g, R, e) {
  const Q = R.siege; x.save(); x.lineCap = x.lineJoin = 'round';
  for (const L of Q.crews(g)) {
    if (L.state !== 'set' && L.state !== 'up') continue; const q = R.cell(g, L.c, L.r), X = e.px(L.c), Y = -e.feet(L.r); if (!q || !q.stone) continue;
    if (L.kind === 'log') { if (q.stone.level < 2) continue;   // weight.js already frames a stone about to break. A ring on the stone that closes as the blow comes, green when the stone will throw it back
      const u = Q.wound(L), safe = q.stone.level >= 3, col = safe ? SAFE : RED, y = Y - 20, z = 25 + (e.calm ? 0 : (1 - u) * 7); lay(x, () => x.arc(X, y, z, 0, TAU), [[DARK, 8], ['#ffffff', 3]]); lay(x, () => x.arc(X, y, z, -1.571, -1.571 + TAU * u), [[col, 6]]);
      if (safe) lay(x, () => { x.moveTo(X - 9, y); x.lineTo(X - 2, y + 7); x.lineTo(X + 10, y - 8); }, [[DARK, 9], [SAFE, 5]]); else lay(x, () => { x.moveTo(X - 4, y - 14); x.lineTo(X + 4, y - 4); x.lineTo(X - 4, y + 3); x.lineTo(X + 5, y + 13); }, [[DARK, 8], ['#fff', 4]]); continue;
    }
    if (L.state !== 'up') continue; const n = Q.below(g, L).length, side = L.c > 2 ? -1 : 1, bx = X + side * 50, by = Math.max(e.py(L.r - R.SIEGE.foot + R.SIEGE.tall), -5.45 * H), full = n >= 4, z = (full ? 17 : 14) + (full && !e.calm ? Math.abs(Math.sin(e.now / 170)) * 3 : 0);
    x.fillStyle = full ? GOLD : '#ffffff'; x.beginPath(); x.arc(bx, by, z, 0, TAU); x.fill(); lay(x, () => x.arc(bx, by, z, 0, TAU), [[DARK, 5]]); lay(x, () => x.arc(bx, by, z + 4, -1.571, -1.571 + TAU * Math.max(0, L.t / R.SIEGE.stand)), [[full ? '#fff' : GOLD, 3.4]]);
    x.fillStyle = DARK; x.font = `800 ${full ? 23 : 19}px Grandstander, "Trebuchet MS", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, bx, by + 1.5);
  }
  x.restore();
}
const warm = c => { set(c, LADDER); set(c, RAM); };
root.Sieges = { under, over, warm };
})(globalThis);
