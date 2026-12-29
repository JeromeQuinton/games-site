// Slapstick: what a knocked guard does until he can act again, and how each owner twitches before they leap up. Reads a run, never changes it.
// Everything is a kept picture tilted, slid or cut in two, with a few small things drawn over it. 0,0 is the feet.
((root) => {
  const { part, stroke: L, oval, box, look } = root.Deco || {}, P = (g, d, c, marks) => part(g, d, c, marks, 0), INK = '#1c1019', { sin, cos, abs, min, max, PI, round, floor } = Math, TAU = PI * 2;
  const clamp = x => max(0, min(1, x)), soft = x => { x = clamp(x); return x * x * (3 - 2 * x); }, num = Number.isFinite, ACTS = ['top', 'sit', 'boat', 'tip'], LEAST = 0.7, SECS = 0.35;
  const runs = new WeakMap(); const of = (run, who) => { let m = runs.get(run); if (!m) runs.set(run, m = new WeakMap()); let s = m.get(who); if (!s) m.set(who, s = { n: 0, all: 0, was: 0, view: null, t: null, quick: 0, trip: 9, rest: 0, wake: null }); return s; };

  // ---- guards
  const pick = (run, i, n) => { const F = run.floor || {}, seed = (num(run.seed) ? run.seed : 0) % 9973 + (num(F.f) ? F.f : num(run.f) ? run.f : 0); return (((seed + max(0, i) + n) % 4) + 4) % 4; };
  // Which looks belong to something else: applause, a cup of tea, the bath, the cannon, the hook, the conga, a party hat.
  const plain = d => !!(d.clap || d.shush && d.dizzy > 0 || d.tea || d.conga || d.odd || d.mode === 'sleep' || d.pose && (d.pose.up || d.pose.spin || d.pose.off));
  // Where an act has got to. all: how long he is out for; left: what is left of it, by the rules' own clock. At left = 0 every number is that of a man standing up.
  function pose(act, all, left, { way = 1, still = false, dog = false } = {}) {
    const o = { act, turn: 0, face: null, rot: 0, px: 0, sx: 1, sy: 1, seat: 0, hatUp: 0, hatRot: 0, hatX: 0, nod: 0, whirl: 0 }; if (!(left > 0) || !(all > 0)) return o;
    const s = min(0.26, all * 0.25), r = min(0.6, all * 0.38), mid = all - s - r, e = max(0, all - left), back = left < r ? soft(1 - (1 - left / r) / 0.6) : 1, k = (still ? left < r ? 0 : 1 : soft(e / s) * back), p = left < r ? 1 - left / r : 0, x = clamp((e - s) / mid);
    if (!still && p > 0.55) { const q = (p - 0.55) / 0.45; o.nod = sin(q * TAU * 1.5) * 2 * sin(q * PI); if (act !== 'sit') o.sy = 1 - 0.035 * sin(q * PI); }
    if (dog) { o.act = 'dog'; o.sat = k; o.px = 8 * way; o.rot = -way * k * (0.4 + (still ? 0 : sin(e * 5) * 0.05)); if (!still && p > 0) { const q = sin(p * PI); o.rot += sin(p * TAU * 3) * 0.1 * q; o.sx = 1 + sin(p * TAU * 3) * 0.06 * q; } return o; }
    if (act === 'top') { const u = clamp(e / (all - r)), n = max(1, round((all - r) * 1.25)); if (!still) o.turn = u < 1 ? TAU * n * (1 - (1 - u) ** 2) : 0; o.whirl = still ? 0 : (1 - u) * min(1, e / 0.08); o.rot = still ? 0.1 * k * way : sin(e * 8) * (0.05 + 0.17 * u) * k; }
    else if (act === 'sit') { const fall = still ? k : left < r ? back : min(1, (e / s) ** 2), b = !still && e > s && e < s + 0.24 ? sin((e - s) / 0.24 * PI) : 0; o.seat = fall * (1 - b * 0.16); o.sy = 1 - b * 0.06; o.sx = 1 + b * 0.06; const h = still ? 1 : (e - s * 0.7) / 0.5; o.hatUp = h > 0 && h < 1 ? sin(h * PI) * 15 : 0; const on = left < r ? 1 - soft((p - 0.55) / 0.35) : 1; o.hatRot = way * (h < 0 ? 0 : h < 1 ? h * 0.3 + sin(h * PI) * 0.5 : 0.3) * on; o.hatX = way * clamp(h) * 2 * on; o.rot = still ? 0 : sin(e * 3.4) * 0.05 * k * x; }
    else if (act === 'boat') { const w = still ? 0.6 : sin(e * 5.4 + 0.5); o.rot = w * 0.3 * k; o.face = k > 0.15 ? w > 0 ? 0 : PI : null; o.sy *= 1 - abs(w) * 0.05 * k; }
    else { const n = max(1, round(mid / 1.4)), c = left < r ? 1 : (x * n) % 1 || (x >= 1 ? 1 : 0), a = still ? 0.3 : left < r ? 0 : c < 0.74 ? (c / 0.74) ** 2 * 0.62 : 0.62 * cos((c - 0.74) / 0.26 * PI * 1.5) * (1 - (c - 0.74) / 0.26); o.face = back > 0.4 ? way > 0 ? 0 : PI : null; o.px = -3 * way; o.rot = -way * a * (still ? k : 1); const st = still ? 0 : e < s ? sin(e / s * PI) : 0; o.sy += st * 0.09; o.sx -= st * 0.06; }
    return o;
  }
  // The guard as he should be drawn: himself, or a stand-in that reads from him and only differs in which way he faces. Nothing is ever put on the guard.
  function shown(run, d, t, still) {
    if (!run || !d) return d; const s = of(run, d), left = num(d.dizzy) ? d.dizzy : 0, dt = s.t === null || !num(t) ? 0 : max(0, min(0.05, t - s.t)); if (num(t)) s.t = t;
    if (left > s.was + 0.02) { if (s.was <= 0 || left > s.was + 0.3) { s.all = left; if (left >= LEAST) s.n++; } else s.all += left - s.was; } s.was = max(0, left); s.trip += dt; s.rest -= dt;
    const m = num(d.moving) ? d.moving : 0; if (d.mode === 'chase' && !(left > 0) && !d.dog && !d.pose && !plain(d)) { if (m < 0.15 && s.quick > 0.35 && s.rest <= 0) { s.trip = 0; s.rest = 2.5; } s.quick = m > 0.6 ? s.quick + dt : 0; } else { s.quick = 0; s.trip = 9; }
    s.pose = null; if (!(left > 0) || s.all < LEAST || plain(d)) { if (!(left > 0) && s.trip < 0.3 && !still) s.pose = { act: 'trip', rot: (cos(num(d.dir) ? d.dir : 0) < 0 ? -1 : 1) * sin(s.trip / 0.3 * PI) * 0.2, px: 0, sx: 1, sy: 1 }; if (!s.pose) return d; }
    const v = s.view = s.view || Object.create(d), way = cos(num(d.dir) ? d.dir : 0) < 0 ? -1 : 1; s.loc = run.loc; if (s.pose) { delete v.dir; delete v.mode; delete v.beat; see.set(v, s); return v; }
    if (d.pose) { s.pose = { act: 'flat', way, rot: 0, all: s.all, left }; delete v.dir; delete v.mode; delete v.beat; see.set(v, s); return v; }
    const i = run.floor && run.floor.guards ? run.floor.guards.indexOf(d) : 0, o = s.pose = pose(ACTS[pick(run, i, s.n - 1)], s.all, left, { way, still, dog: !!d.dog }); see.set(v, s);
    // A turn is in quarters, so four kept pictures do for all of it.
    v.mode = 'dazed'; v.beat = 0; v.dir = o.face !== null ? o.face : o.turn ? d.dir + round(o.turn / (PI / 2)) * PI / 2 : d.dir; return v;
  }
  const see = new WeakMap();
  // Lying flat (see surprise.js): half way through he tries to get up, and thinks better of it.
  const heave = (all, left) => { const e = all - left, a = all * 0.42; return all > 1.5 && e > a && e < a + 0.6 ? sin((e - a) / 0.6 * PI) : 0; };
  // Where a hat ends and a face begins, the hair under it, and the trousers.
  const KIT = { hotel: [-51, '#5a2c1a', '#223240'], museum: [-49.4, '#4a2c1c', '#222c4a'], factory: [-51, '#6a3a1c', '#f6efe0'], ship: [-50.6, '#2a1a14', '#23407a'], theatre: [-51, '#1f1310', '#252040'], palace: [-49, '#4a2c22', '#1c2036'], wedding: [-51, '#3a2420', '#3a4048'], library: [-47.8, '#f0bd94', '#64492f'], studio: [-51, '#6b3418', '#46261a'], hand: [-49.6, '#23151e', '#1c1c28'], sleuth: [-49.8, '#59606e', '#3a3144'] };
  const cut = (g, x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(); g.restore(); };
  function put(g, d, draw, still) {
    const s = see.get(d), o = s && s.view === d && s.pose; if (!o) { draw(g); return; }
    if (o.act === 'flat') { if (!still) g.rotate(o.way * heave(o.all, o.left) * 0.35); draw(g); return; }
    // A dog sits by going down behind: what would be under the floor isn't drawn.
    if (o.sat > 0.02) { g.beginPath(); g.rect(-60, -110, 120, 111.6); g.clip(); }
    if (o.px) g.translate(o.px, 0); g.rotate(o.rot); g.scale(o.sx, o.sy); if (o.px) g.translate(-o.px, 0); const [line, hair, leg] = KIT[d.hand ? 'hand' : d.type === 'sleuth' ? 'sleuth' : s.loc] || KIT.hotel, big = d.type === 'chief' ? 1.15 : 1, Y = line * big, f = look(d.dir), w = f.flip ? -1 : 1;
    if (o.act === 'sit' && o.seat > 0.02) {
      const q = o.seat, dn = 12 * q * big, bk = f.face === 'side' ? -7 * q * w : 0, hip = -12.5 * big; if (f.face !== 'side') for (const k of [-1, 1]) { L(g, `M${k * 3} ${-9} L${k * (5 + 2 * q)} -4`, INK, 8.4); L(g, `M${k * 3} -9 L${k * (5 + 2 * q)} -4`, leg, 6); if (f.face === 'up') oval(g, k * 7.4, -2, 4.4, 3, INK); }
      g.save(); g.translate(bk, dn); cut(g, -60, -110, 120, 110 + hip, () => capped(g, o, draw, Y, hair, big)); g.restore();
      if (f.face === 'side') { g.save(); g.scale(w, 1); for (const [c, z] of [[INK, 8], [leg, 5.8]]) L(g, `M${-3 * q} ${-10 + 4 * q} L5 -4.6`, c, z); shoe(g, 6, -4.4, -1.3 * q); g.restore(); }
      if (f.face === 'down') for (const k of [-1, 1]) { oval(g, k * (4.6 + 3 * q), -3.4, 4.8, 5.4 * (0.5 + 0.5 * q), INK); oval(g, k * (4.6 + 3 * q), -3.2, 3.2, 3.8 * (0.5 + 0.5 * q), '#6b5a50'); L(g, `M${k * (4.6 + 3 * q) - 2} -2 h4`, '#3a2c2c', 1.1); } g.translate(bk, dn); return;
    }
    if (o.whirl > 0.05) { g.save(); g.globalAlpha *= min(0.85, o.whirl * 1.4); swish(g, 0, -4, 17, 5, o.turn); swish(g, 0, -26, 20, 6, o.turn + 2); g.restore(); }
    capped(g, o, draw, Y, hair, big);
  }
  const shoe = (g, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); P(g, 'M-3.6 -3.4 C2 -5 7 -2.6 6.8 1.4 L-3.6 1.4Z', INK); g.restore(); };
  const swish = (g, x, y, a, b, r) => { for (const [c, w] of [[INK, 4], ['#fff6e2', 2]]) for (const q of [0, PI]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, a, b, 0, r + q, r + q + 1); g.stroke(); } };
  // The head shaken, and the hat in the air or on crooked. The hat is the top of the same picture, so it is always the right one.
  function capped(g, o, draw, Y, hair, big) {
    const hat = o.hatUp > 0.1 || abs(o.hatRot || 0) > 0.01; if (!hat && !(abs(o.nod || 0) > 0.05)) { draw(g); return; }
    const neck = -37 * big, n = o.nod || 0; cut(g, -60, neck, 120, -neck + 20, () => draw(g)); g.save(); g.translate(n, 0); if (!hat) { cut(g, -60, -120, 120, 120 + neck + 0.4, () => draw(g)); g.restore(); return; }
    cut(g, -60, Y, 120, neck - Y + 0.4, () => draw(g)); cut(g, -20, Y - 20, 40, 21.4, () => { oval(g, 0, Y + 1, 10.8 * big, 7.4, INK); oval(g, 0, Y + 1.2, 9.6 * big, 6.2, hair); }); g.translate(o.hatX, Y - o.hatUp); g.rotate(o.hatRot); g.translate(0, -Y); cut(g, -60, -120, 120, 120 + Y, () => draw(g)); g.restore();
  }

  // ---- owners
  // Little lines of surprise round the head, there from the first moment and still.
  const start = (g, y, r = 20) => { for (const [c, w] of [[INK, 6.6], ['#ffd95e', 3.6]]) for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * 0.5, x = cos(a), v = sin(a); L(g, `M${x * r} ${y + v * r * 0.8} L${x * (r + 13)} ${y + v * (r * 0.8 + 13)}`, c, w); } };
  const peep = (g, x, y, r = 2.6, gap = 4.4) => { for (const k of [-1, 1]) { oval(g, x + k * gap, y, r, r * 1.15, '#fffdf4'); oval(g, x + k * gap + 0.6, y, r * 0.5, r * 0.6, INK); } }, dome = (g, y, a, b, c) => cut(g, -30, y - 30, 60, 31.2, () => { oval(g, 0, y, a + 1.2, b + 1.2, INK); oval(g, 0, y, a, b, c); }); // the top of a head, down to where the picture was cut
  // The twitches. k swings 1, -1, 1, -1 and lessens; j is a hop: 1 at the very start, and always off the ground, because the leap comes next. f: { s from the side, u from behind, c the middle of the face }.
  // cut: [x, y, w, h, how far across, how far up, tilt, about x, about y, bigger], pieces of the picture that move by themselves; under and over: small things drawn behind and in front of them.
  const ALL = [-70, -130, 140, 160], top = (y, up, tilt = 0, x = -70, w = 140) => [x, -130, w, 130 + y, 0, up, tilt, 0, y];
  const TWITCH = {
    chef: { y: -84, cut: (k, j) => [top(-57, j * 6, k * 0.1)], under: g => dome(g, -57, 11, 5, '#f0b48c'), over: (g, k, j, f) => { if (!f.u) for (const s of [-1, 1]) at(g, f.c, -45.6, s * (k * 0.4 + 0.14), () => { L(g, `M0 0 C${s * 5} -4 ${s * 10} 2 ${s * 15} -5`, INK, 6.4); L(g, `M${s * 2} -0.6 C${s * 5} -3.4 ${s * 9} 1 ${s * 13} -3.6`, '#6a4a5c', 1.4); }); } },
    singer: { y: -80, cut: (k, j) => [[4, -96, 30, 30, 0, 0, k * 0.55, 7, -67, 1 + j * 0.35]], over: (g, k, j, f) => { if (!f.u) { oval(g, f.c, -40.6, 3.4 + j, 3.2 + j * 1.6, '#5a0f1c'); oval(g, f.c, -39, 2, 1.4, '#d8566a'); } } },
    butler: { y: -86, cut: (k, j) => [[10.6, -64, 15.4, 13.2, j * 2, 3 + j * 8, 0.15 + j * 0.4, 25, -51]], under: g => { oval(g, 18, -52.6, 5.6, 4, INK); oval(g, 18, -52.8, 4.6, 3.1, '#e0a04a'); L(g, 'M15.6 -53.6 h4.6', '#fbe0a0', 1.2); } },
    mummy: { y: -64, cut: (k, j) => [top(-37.6, j * 3, k * 0.24)], over: (g, k, j) => { for (const [s, y] of [[1, -56], [-1, -42]]) { const X = s * (22 + 9 * j), Y = y - 6 - k * s * 9, d = `M${s * 9} ${y} Q${s * 16} ${y + k * 9} ${X} ${Y}`; L(g, d, INK, 6.4); L(g, d, '#efe0b8', 4.2); } } },
    rex: { y: -58, side: true, cut: k => [-70, -19, -9, 0, 9, 19].map((x, i, a) => [x, -130, (a[i + 1] ?? 70) - x, 160, 0, (i % 2 ? 4.4 : -4.4) * k, (i % 2 ? 0.07 : -0.07) * k, x + 5, -24]) },
    king: { y: -88, cut: (k, j) => [[-9.6, -100, 22.6, 34.4, 0, 3 + j * 12, k * 0.3, 1, -66]], under: g => { oval(g, 1, -65, 9, 3.4, INK); oval(g, 1, -64.4, 8.4, 3, '#5472c4'); } },
    knight: { y: -84, cut: (k, j) => [top(-40, 2 + j * 8, k * 0.14)], under: g => P(g, 'M-8 -50 H8 V-38 H-8Z', INK) },
    bear: { y: -70, cut: k => [[-70, -130, 62, 74.6, 0, 0, k * 0.6, -10, -54, 1.2], [8, -130, 62, 74.6, 0, 0, -k * 0.6, 10, -54, 1.2]], under: g => { for (const s of [-1, 1]) oval(g, s * 9, -55, 4.6, 4.6, '#c07c3e'); } },
    jack: { y: -96, cut: (k, j) => [top(-54.6, 1 + j * 5, k * 0.42)], under: (g, k) => { for (const [c, w] of [[INK, 6.4], ['#e3b768', 3.4]]) L(g, `M-4 -50 Q${6 + k * 5} -53 ${k * 2} -55 Q${-7 + k * 4} -58 ${k * 5} -61`, c, w); } },
    duck: { y: -82, cut: (k, j) => [[-70, -130, 56.6, 121, 0, 0, k * 0.42, -14, -18, 1.1], [-8, -130, 17, 73.4, 0, 0, -k * 0.5, 2, -57, 1.4]], over: (g, k, j, f) => { if (!f.u) { const x = f.c + (f.s ? 9 : 0); P(g, `M${x - 9} -41.4 H${x + 11} C${x + 9} ${-33 - j * 1} ${x - 6} ${-33 + j * 2} ${x - 9} -41.4Z`, INK); P(g, `M${x - 7} -41 H${x + 8.6} C${x + 7} ${-35 + j} ${x - 4} ${-35 + j * 2} ${x - 7} -41Z`, '#b8490e'); } } },
    captain: { y: -86, cut: (k, j) => [top(-54.6, 2 + j * 12, k * 0.3)], under: (g, k, j, f) => { dome(g, -54.6, 9.8, 6, f.u ? '#f3ede2' : '#edbd95'); L(g, 'M-5 -57 Q-2 -59.4 2 -59', '#fff0dc', 1.6); } },
    pirate: { y: -96, cut: (k, j) => [top(-63.8, 2 + j * 12, -k * 0.26)], under: g => { dome(g, -63.8, 9.6, 4.6, '#8fe6cd'); L(g, 'M-6 -68 q1 -3 -1 -5 M0 -69 q1 -3 0 -5 M6 -68 q0 -3 2 -5', '#1f5c62', 1.8); } },
    walrus: { y: -92, cut: (k, j, f) => [top(-56.2, 1 + j * 9, k * 0.2), ...(f.u ? [] : [[f.c - 19, -45, 38, 13, k * 2.4, 0, k * 0.22, f.c, -39, 1.22]])], under: g => dome(g, -56, 9, 4.4, '#94695a') },
    panto: { y: -78, side: true, cut: k => [[-70, -130, 68, 160, -2.6 - 2 * abs(k), 5 * k, 0.1 * k, -16, 0], [-2, -130, 72, 160, 2.6 + 2 * abs(k), -4 * k, 0.09 * k, 14, 0]], under: g => { P(g, 'M-9 -34 H7 V-14 H-9Z', INK); for (const y of [-30, -25, -20]) L(g, `M-7 ${y} h12`, '#fff6e2', 1.2); } },
    ballerina: { y: -82, cut: (k, j) => [[-70, -32, 140, 22, 0, j * 4, k * 0.2, 0, -21, 1.16], [-10, -90, 20, 33.6, 0, 1 + j * 9, k * 0.3, 0, -57]], under: g => dome(g, -58, 6, 4, '#2f1a26') },
    magician: { y: -102, cut: (k, j) => [top(-57.2, 4 + j * 10, k * 0.16)], under: (g, k, j) => { dome(g, -56.4, 8.6, 5, '#1d1426'); if (j > 0.1) { dome(g, -61 - j * 3, 6.4, 5.6, '#fffaf0'); peep(g, 0, -62.4 - j * 4, 1.6, 2.8); oval(g, 0, -59 - j * 4, 1.3, 1, '#e58aa4'); } } },
    queen: { y: -78, cut: (k, j) => [[14, -96, 40, 58, 0, 0, -0.2 * j - k * 0.3, 13, -64, 1.12]], under: g => { oval(g, 15, -61, 4, 6, '#3f619a'); } , over: (g, k, j, f) => { if (!f.u) for (const s of [-1, 1]) at(g, f.c + s * 4.6, -39.4 - j * 3, 0, () => { for (const [c, w] of [[INK, 3.4], ['#ffd95e', 1.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.stroke(); } }); } },
    ambassador: { y: -88, cut: (k, j) => [top(-63.6, 1 + j * 9, k * 0.18)], under: g => dome(g, -62.6, 8.6, 5, '#e6e0ea'), over: (g, k, j, f) => { if (f.u) return; const x = f.c * 0.85 + 3.7 + 11 * j, y = -58 + 5 * j; L(g, `M${f.c + 2} -40 Q${x + 4} -44 ${x} ${y + 4}`, '#e3b768', 1.2); oval(g, x, y, 5.8, 5.8, INK); oval(g, x, y, 4.8, 4.8, '#e3b768'); oval(g, x, y, 3.2, 3.2, '#dff3f6'); } },
    taster: { y: -90, wide: 0.08, cut: (k, j) => [[-70, -130, 140, 76.6, 0, 1 + j * 9, -k * 0.24, 0, -54, 1 + 0.12 * j]], under: g => dome(g, -53.4, 12, 6, '#8a4f2a'), over: (g, k, j) => { for (const [x, y, z] of [[-24, -62, 3], [25, -66, 3.4], [-19, -80, 2.4], [20, -84, 2.6]]) { const X = x * (1.4 - j * 0.4), Y = y - j * 5; oval(g, X, Y, z + 1.1, z + 0.8, INK); oval(g, X, Y, z, z - 0.3, '#7a4220'); } } },
    bestman: { y: -80, cut: (k, j) => [top(-55, j * 5, k * 0.2)], under: g => dome(g, -55, 9, 4, '#b35a26'), over: (g, k, j) => { const o = 1 - j; for (const [x, y, c] of [[-17, -62, '#8fd0c4'], [-9, -76, '#fbf3e0'], [2, -82, '#f0d27a'], [12, -74, '#f2b8ac'], [19, -60, '#8fd0c4']]) at(g, x * (1 + o * 0.35), y + o * 6, k + x, () => { box(g, -3.2, -2.6, 6.4, 5.2, 0.8, INK); box(g, -2.2, -1.6, 4.4, 3.2, 0.5, c); }); } },
    grandpa: { y: -78, cut: (k, j) => [top(-55, 1 + j * 8, k * 0.24), [-70, -21, 140, 51, k * 2.4, 0, 0, 0, 0]], under: g => dome(g, -55, 9, 4, '#f3ccb0'), over: (g, k, j, f) => { if (f.u) return; const x = f.c + 3 + 15 * j, y = -42 - 5 * j; at(g, x, y, k * 0.3, () => { P(g, 'M-7 -4 H7 V4.6 H-7Z', INK); box(g, -6, -3.2, 12, 2.4, 1, '#e58aa4'); box(g, -5, -1.4, 10, 1.9, 0.4, '#fffdf4'); box(g, -5, 1.2, 10, 1.6, 0.4, '#fffdf4'); box(g, -6, 2.4, 12, 1.6, 0.8, '#e58aa4'); }); } },
    novelist: { y: -78, cut: (k, j) => [[-70, -130, 140, 73, 0, 0, k * 0.1, 0, -57, 1.16 + 0.14 * j]], under: g => dome(g, -56, 13, 4, '#5a3222') },
    cat: { y: -72, cut: k => [[-14, -130, 16, 70, 0, 0, k * 0.5, -1, -60, 1.14], [12, -130, 17, 70, 0, 0, -k * 0.5, 17, -60, 1.14]], under: g => { for (const x of [-2, 17]) oval(g, x, -58.4, 4, 3, '#e8812c'); } },
    professor: { y: -60, cut: (k, j) => [top(-41.2, 2 + j * 10, k * 0.26)], under: g => dome(g, -41, 9.4, 5, '#f6f2ea') },
    quizzer: { y: -82, cut: (k, j) => [top(-65, 2 + j * 11, k * 0.3)], under: (g, k, j, f) => { dome(g, -64.4, 12.4, 6.4, f.u ? '#d99a6c' : '#f0b483'); L(g, 'M-6 -68 Q-2 -70 3 -69', '#fff0dc', 1.6); } },
    soapstar: { y: -88, cut: (k, j) => [[-70, -130, 140, 87, 0, 0, k * 0.1, 0, -43, 1.08 + 0.1 * j]] },
    weatherman: { y: -100, wide: 0.09, cut: (k, j) => [[-70, -28, 140, 58, 0, -1, k * 0.42, 1, -28, 1.06]] }, // the umbrella tugs, the legs kick
    bride: { y: -80, cut: (k, j) => [[-13, -100, 26, 43.6, 0, 1 + j * 9, k * 0.26, 0, -57], [-70, -30, 140, 60, 0, 0, k * 0.05, 0, 0, 1 + 0.1 * j]], under: g => dome(g, -58, 8.4, 6, '#2a1a1c'), over: (g, k, j) => { for (const [x, y] of [[-20, -58], [-12, -76], [13, -78], [21, -60]]) { const X = x * (1.3 - j * 0.3), Y = y + (1 - j) * 8; oval(g, X, Y, 3.6, 2.8, INK); oval(g, X, Y, 2.6, 1.9, '#ffc9c4'); } } }
  };
  // Anybody without a twitch of their own: the top half swells and sways on the lower, joined at the waist so that nobody comes apart.
  const ANY = { y: -72, cut: (k, j) => [[-70, -130, 140, 100, 0, 0, k * 0.05, 0, -30, 1.05 + 0.05 * j]] };
  const at = (g, x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
  const swing = x => ({ k: cos(x * PI * 3) * (1 - x * 0.35), j: (0.65 + 0.35 * cos(x * PI * 3)) * (1 - x * 0.3) });
  // How far through the twitch an owner is: 0 on the very first picture of 'wake', and null when there is none. Whatever the wait, more than half of it is left for the leap.
  function twitch(run, o, t) {
    if (!run || !o) return null; const s = of(run, o); if (o.mode !== 'wake') { s.wake = null; return null; } if (o.pose || o.dizzy > 0 || !num(t)) return null;
    const left = num(o.wait) ? max(0, o.wait) : SECS * 2; if (!s.wake || left > s.wake.left + 0.01) s.wake = { len: min(SECS, left * 0.45), at: 0, t, left }; const w = s.wake; w.at += max(0, min(0.05, t - w.t)); w.t = t; w.left = left; return w.len > 0.05 && w.at < w.len ? w.at / w.len : null;
  }
  // draw(g, mode, t) puts the owner's own kept picture down.
  function owner(g, run, o, t, still, draw) {
    const x = twitch(run, o, t); if (x === null) { draw(g, o.mode, t); return; } const T = Object.hasOwn(TWITCH, o.id) ? TWITCH[o.id] : ANY, { k, j } = swing(still ? 0 : x), dir = num(o.dir) ? o.dir : 0, l = look(dir), w = T.side ? cos(dir) < 0 ? -1 : 1 : l.flip ? -1 : 1, f = { s: l.face === 'side', u: l.face === 'up', c: l.face === 'side' ? 5 : 0 }, one = () => draw(g, 'look', 0);
    const parts = T.cut(k, j, f); g.save(); g.translate(still ? 0 : k * 2.4, -1.5 - 4.5 * abs(k)); const q = T.wide || 0.05; g.scale(1 + q * k, 1 - q * k); g.scale(w, 1);
    start(g, T.y + 12, 24);
    // What stays: the picture less the pieces that move.
    g.save(); g.beginPath(); g.rect(...ALL); for (const [X, Y, W, H] of parts) { const b = max(X, -70), c = max(Y, -130); g.rect(b, c, min(X + W, 70) - b, min(Y + H, 30) - c); } g.clip('evenodd'); g.scale(w, 1); one(); g.restore(); if (T.under) T.under(g, k, j, f);
    for (const [X, Y, W, H, dx, up, a, px, py, z = 1] of parts) { g.save(); g.translate(px + dx, py - up); g.rotate(a); g.scale(z, z); g.translate(-px, -py); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.scale(w, 1); one(); g.restore(); }
    if (T.over) T.over(g, k, j, f); g.restore();
  }

  // The same with the options the drawing is asked for, so scenery.js can hand over whatever a building adds to them.
  function owned(run, o, still, paint, g, id, q) { owner(g, run, o, q.t, still, (g, mode, t) => paint(g, id, { ...q, mode, t })); }
  root.Slapstick = { owned, ACTS, LEAST, SECS, KIT, pick, pose, shown, put, twitch, owner, swing, heave, TWITCH };
  if (typeof module !== 'undefined') module.exports = root.Slapstick;
})(typeof window !== 'undefined' ? window : globalThis);
