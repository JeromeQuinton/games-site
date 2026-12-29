// The Television Studio's people in motion: guards at the telly, what they do when a thief walks on, the end of a show, the floor manager, the Host and the rubber monster.
// Looks only: reads a run, never changes it. Kept pictures of a body, a head and a cap, put together with arms drawn fresh, so nothing has to jump from pose to pose. 0,0 is the feet, facing right.
((root) => {
  const D = root.Deco, Telly = root.Telly, Studio = root.Studio, PL = root.Scenery && root.Scenery.PLACES.studio; if (!D || !Telly || !Studio || !Studio.bits || !PL) return;
  const { part, stroke: L, oval, box, look, put } = D, P = (g, d, c, marks) => part(g, d, c, marks, 0), { shade, dock, frame, arms } = Studio.bits, Sprites = root.Sprites, C = root.Core, W = C.W;
  const INK = '#1c1019', PALE = '#fff6e2', SLIME = '#a6d62e', TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, exp, hypot, PI } = Math, num = (v, or = 0) => Number.isFinite(v) ? v : or;
  const clamp = x => max(0, min(1, x)), soft = x => { x = clamp(x); return x * x * (3 - 2 * x); }, bump = (x, a, b) => x > a && x < b ? sin((x - a) / (b - a) * PI) : 0, dice = n => { const s = sin(n * 127.1 + 3.7) * 43758.5; return s - floor(s); };
  const rich = () => !(root.Feel && root.Feel.spare === false), STARE = 0.7;
  // One value on a spring: w how quick, z how soon it stops swinging. Safe whatever the step.
  const pull = (p, v, k, to, w, z, dt) => { v[k] = (num(v[k]) + w * w * (to - p[k]) * dt) / (1 + 2 * z * w * dt + w * w * dt * dt); p[k] += v[k] * dt; };
  const kept = new WeakMap(), state = (key, make) => { let s = kept.get(key); if (!s) kept.set(key, s = make()); return s; }, tick = (S, t) => { t = num(t); const gap = S.t === undefined ? 0 : t - S.t; S.t = t; const dt = max(0, min(0.05, gap)); S.c = num(S.c) + dt; S.jump = gap < 0 || gap > 0.3; return dt; };
  // An arm: sleeve and glove, with the ink the pictures have.
  const limb = (g, a, b, cx, cy, x, y, sleeve, hand, w = 5, r = 2.8) => { g.lineCap = 'round'; for (const [c, k] of [[INK, w + 2.2], [sleeve, w]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(cx, cy, x, y); g.stroke(); } if (hand) { oval(g, x, y, r + 1.1, r + 1.1, INK); oval(g, x, y, r, r, hand); } };

  // ---- a commissionaire's head, bare or under his cap
  const FACES = { // eyes: 'wide' at the telly, 'pin' (shock), 'shut', 'glad', 'wet', 'peek'; brows: up at the outside, at the inside, down; mouth
    watch: ['wide', 1, 'part'], chew: ['wide', 1, 'chew'], shut: ['shut', 0, 'rest'], bliss: ['shut', 2, 'smile'], glee: ['glad', 2, 'laugh'], gasp: ['pin', 3, 'oh'], aww: ['wet', 4, 'wobble'], sob: ['shut', 4, 'wail'], gape: ['pin', 5, 'drop'], cross: ['wide', -1, 'shh'], yawn: ['shut', 3, 'yawn'], wince: ['squeeze', -1, 'teeth'], plain: ['open', 0, 'rest']
  };
  function head(g, o) {
    const { face, flip } = look(o.dir), s = face === 'side', u = face === 'up', c = s ? 5 : 0, big = o.type === 'chief', S = '#f0bf98', SH = '#c98a62', HR = big ? '#8f8a90' : '#6b3418'; if (flip) g.scale(-1, 1); if (big) g.scale(1.2, 1.15);
    if (o.part === 'cap') { Telly.cap(g, s, u, c); return; } const [E, B, M] = FACES[o.face] || FACES.plain, drop = M === 'drop' ? 5 : M === 'yawn' || M === 'wail' ? 2 : 0;
    P(g, `M-10 -47 C-11 -40 -6 ${-36.6 + drop} 0 ${-36.6 + drop} C6 ${-36.6 + drop} 11 -40 10 -47 C10 -56 -10 -56 -10 -47Z`, u ? HR : S, u ? [] : [[`M-10 ${-43 + drop} C-5 ${-38 + drop} 5 ${-38 + drop} 10 ${-42 + drop} L8 ${-33 + drop} L-8 ${-33 + drop}Z`, SH]]); P(g, 'M-10 -48.6 C-10.6 -58.6 10.6 -58.6 10 -48.6 C5 -52.6 -5 -52.6 -10 -48.6Z', HR, [['M-6 -54 q5 -2.4 10 -0.6', big ? '#c9c4ca' : '#a5603a', 1.3]]); if (u) return;
    for (const k of s ? [-1] : [-1, 1]) { oval(g, k * (s ? 3 : 10), -45.6, 2.2, 3, SH); L(g, `M${k * (s ? 1.6 : 10)} -51 v4`, HR, 2.4); } if (M === 'chew') for (const k of s ? [1] : [-1, 1]) oval(g, c + k * (s ? 1.6 : 6), -40.6, 3.4, 2.8, '#eaa684');
    for (const k of [-1, 1]) {
      const x = c + k * (s ? 2.8 : 4.2), y = -46.4, l = s ? 0.9 : 0; if (E === 'shut') L(g, `M${x - 2.4} ${y + 0.4} q2.4 2 4.8 0`, INK, 1.6); else if (E === 'glad') L(g, `M${x - 2.6} ${y + 1} q2.6 -3.8 5.2 0`, INK, 1.8); else if (E === 'squeeze') L(g, k < 0 ? `M${x - 2} ${y - 1.8} L${x + 1.6} ${y} L${x - 2} ${y + 1.8}` : `M${x + 2} ${y - 1.8} L${x - 1.6} ${y} L${x + 2} ${y + 1.8}`, INK, 1.5);
      else { const r = E === 'pin' ? 3.9 : E === 'open' ? 2.5 : 3.1; oval(g, x, y, r + 0.5, r * 1.12 + 0.5, '#8a5a3c'); oval(g, x, y, r, r * 1.12, '#fffdf4'); if (E === 'pin') oval(g, x + l, y - 0.2, 1, 1.2, INK); else { oval(g, x + l, y + 0.2, r * 0.5, r * 0.6, INK); oval(g, x + l + 0.5, y - 0.7, 0.6, 0.6, '#fff'); } if (E === 'wet') { oval(g, x, y + 2.3, 2.3, 1.1, '#8fdcf4'); oval(g, x + l - 0.7, y + 0.6, 0.5, 0.5, '#fff'); } }
      const X = c + k * 6.6, Y = c + k * 1.9, lift = [0, 1.6, 1.4, 2.4, 0, 3.2][max(0, B)]; L(g, B < 0 ? `M${X} -52 L${Y} -49.4` : B === 4 ? `M${X} -48.8 Q${c + k * 4} -51.6 ${Y} -52.2` : `M${X} ${-50.4 - lift} Q${c + k * 4.2} ${-52.2 - lift} ${Y} ${-50.8 - lift}`, HR, 1.7);
    }
    oval(g, c + (s ? 5 : 0), -43.4, 2.4, 2, '#e08a66'); const m = c + (s ? 0.6 : 0), y = big ? -38.6 : -39.8, dark = '#5a0f1c', tongue = '#d8566a';
    const mouth = () => { if (M === 'part') { oval(g, m, y, 2, 1.5, dark); } else if (M === 'chew') L(g, `M${m - 2.8} ${y - 0.4} q1.6 1.8 2.8 0.4 t2.8 -0.4`, HR, 1.6); else if (M === 'rest') L(g, `M${m - 3} ${y - 0.2} Q${m} ${y + 1} ${m + 3} ${y - 0.2}`, HR, 1.5); else if (M === 'smile') L(g, `M${m - 3.6} ${y - 1} Q${m} ${y + 2.4} ${m + 3.6} ${y - 1}`, dark, 1.7);
      else if (M === 'laugh') { P(g, `M${m - 5} ${y - 1.6} H${m + 5} Q${m + 3.6} ${y + 4.4} ${m} ${y + 4.4} Q${m - 3.6} ${y + 4.4} ${m - 5} ${y - 1.6}Z`, dark, [[`M${m - 3} ${y + 3.6} q3 -2.6 6 0`, tongue, 2.4]]); } else if (M === 'oh') oval(g, m, y + 0.4, 2.8, 3.4, dark); else if (M === 'wobble') L(g, `M${m - 3.4} ${y + 1} q1.2 -1.8 2.3 -0.4 t2.3 -0.2 t2.2 0.4`, dark, 1.6);
      else if (M === 'wail') { oval(g, m, y + 0.8, 4, 3, dark); oval(g, m, y + 2.4, 2.4, 1.2, tongue); } else if (M === 'yawn') { oval(g, m, y + 0.8, 3.2, 4.2, dark); oval(g, m, y + 3.4, 2, 1.4, tongue); } else if (M === 'drop') { oval(g, m, y + 2.8, 4.6, 6.2, dark); oval(g, m, y + 6.4, 3, 2.2, tongue); box(g, m - 2.8, y - 2.8, 5.6, 1.6, 0.6, '#fffdf4'); } else if (M === 'shh') oval(g, m + 0.6, y, 1.4, 1.5, dark); else if (M === 'teeth') { box(g, m - 3.4, y - 1.4, 6.8, 3, 1.2, '#fffdf4'); L(g, `M${m - 3} ${y} h6 M${m - 1.1} ${y - 1.2} v2.6 M${m + 1.1} ${y - 1.2} v2.6`, HR, 0.8); } };
    const up = M === 'drop' ? 1.4 : M === 'laugh' || M === 'yawn' || M === 'wail' ? 0.6 : 0; mouth(); if (big) P(g, `M${c} ${-42.4 - up} C${c - 4} ${-44.4 - up} ${c - 8} ${-42.6 - up * 2} ${c - 12} ${-45 - up * 2} C${c - 11} ${-39 - up * 2} ${c - 4} ${-38 - up} ${c} ${-40.6 - up} C${c + 4} ${-38 - up} ${c + 11} ${-39 - up * 2} ${c + 12} ${-45 - up * 2} C${c + 8} ${-42.6 - up * 2} ${c + 4} ${-44.4 - up} ${c} ${-42.4 - up}Z`, '#e9e2dc', [[`M${c - 9} ${-41.8 - up * 2} q4 1.4 7 0 M${c + 9} ${-41.8 - up * 2} q-4 1.4 -7 0`, '#b3aab0', 1]]);
  }
  Studio.piece = (g, o) => { g.save(); head(g, o); g.restore(); }; Studio.moves = true;

  // Where hands go, for each way of facing. r: the right hand's places, l: the left's.
  const SPOT = {
    side: { tub: [11, -31], hold: [14.6, -21], mouth: [11.6, -38], eye: [9.6, -45.6], high: [-10, -64], point: [24, -37], palm: [21, -33], chin: [9, -35.4], cap: [-12, -57], belly: [9, -17], rest: [12, -27], hang: [1, -22], lhigh: [13, -64], leye: [12, -46], lcap: [2, -57], lcheek: [12, -40], cheek: [7, -39] },
    down: { tub: [4.4, -30], hold: [-6, -20.6], mouth: [3, -38], eye: [5, -45.6], high: [14.6, -64], point: [17, -47], palm: [20, -32], chin: [4, -35], cap: [10.6, -56], belly: [6, -17], rest: [12, -23], hang: [-12.6, -20], lhigh: [-14.6, -64], leye: [-5, -45.6], lcap: [-10.6, -56], lcheek: [-9, -40], cheek: [9, -40] },
    up: { tub: [7, -28], hold: [-7, -24], mouth: [8, -39], eye: [8, -45], high: [14.6, -65], point: [16, -48], palm: [20, -34], chin: [8, -36], cap: [10.6, -56], belly: [8, -18], rest: [12, -28], hang: [-12.6, -20], lhigh: [-14.6, -65], leye: [-8, -45], lcap: [-10.6, -56], lcheek: [-9, -40], cheek: [9, -40] }
  };
  const KEYS = [['lean', 13, 0.42], ['sq', 17, 0.4], ['hop', 20, 0.6], ['hx', 16, 0.5], ['hy', 17, 0.45], ['hr', 14, 0.42], ['hat', 15, 0.32], ['hatr', 11, 0.28], ['rx', 19, 0.72], ['ry', 19, 0.72], ['lx', 17, 0.75], ['ly', 17, 0.75], ['tub', 17, 0.5], ['tubr', 12, 0.35]];
  const wish = v => { const s = SPOT[v]; return { lean: 0, sq: 0, hop: 0, hx: 0, hy: 0, hr: 0, hat: 0, hatr: 0, rx: s.rest[0], ry: s.rest[1], lx: s.hang[0], ly: s.hang[1], tub: 0, tubr: 0, face: 'plain', turn: '', torch: 1, hank: 0, bit: 0, finger: 0 }; };
  const R = (T, p) => { T.rx = p[0]; T.ry = p[1]; }, Lh = (T, p) => { T.lx = p[0]; T.ly = p[1]; }, side = v => v === 'side';
  const toward = (T, v, k) => { if (side(v)) { T.lean += 0.11 * k; T.hx += 1.8 * k; } else { T.hy += (v === 'down' ? 1.8 : -1.4) * k; T.sq += 0.035 * k; } }, nod = (T, v, k) => { if (side(v)) T.hr += k; else T.hy += k * 7; }, holding = (T, s) => { T.tub = 1; T.torch = 0; Lh(T, s.hold); R(T, s.tub); };
  // Popcorn, one handful in a second and a half: a dip, up to the mouth, and chewing.
  function munch(T, s, v, x) { const u = x / 1.5 - floor(x / 1.5); T.face = 'watch'; if (u < 0.18) { T.ry += 3; T.tubr = 0.1; } else if (u < 0.44) { R(T, s.mouth); T.bit = 1; T.face = u > 0.34 ? 'gasp' : 'watch'; nod(T, v, -0.07); } else { T.face = 'chew'; T.sq += 0; T.hy += abs(sin(u * PI * 7)) * 1.1; } }
  // Each show, s seconds in. x: this guard's own clock, a little out of step with the next man's. odd: every other guard has a habit of his own.
  const SHOWS = {
    cook(T, s, v, x, odd, extra) {
      holding(T, s); toward(T, v, 0.6); if (x < 1.7) return munch(T, s, v, x);
      if (x < 2.9) { T.face = 'bliss'; nod(T, v, -0.17); T.hop = 1.4; T.hx += side(v) ? 2 : sin(x * 4) * 1.4; R(T, odd ? s.belly : s.tub); if (odd) T.rx += sin(x * 9) * 2.4; return; } // what a smell
      if (!extra) { if (x < 4.4) return munch(T, s, v, x - 0.2); T.face = 'glee'; T.sq = 0.03 * sin(x * 12); R(T, s.belly); T.rx += sin(x * 9) * 2.4; return; }
      if (x < 4) { T.face = 'gasp'; toward(T, v, -1.2); T.sq = -0.05; T.hat = 3; R(T, odd ? s.cheek : s.point); return; } T.face = x % 1.1 < 0.62 ? 'wince' : 'gasp'; nod(T, v, 0.08); toward(T, v, -0.4); R(T, x % 1.1 < 0.62 ? s.eye : s.cheek); // smoke
    },
    quiz(T, s, v, x, odd) {
      holding(T, s); toward(T, v, 0.8); if (x < 1.1) return munch(T, s, v, x);
      if (x < 2.3) { T.face = 'glee'; R(T, s.high); T.rx += sin(x * 13) * 3.4; T.hop = abs(sin(x * 8)) * 4; T.sq = -0.04; toward(T, v, -0.6); return; } // me, me, I know this one
      if (x < 3.3) { T.face = 'watch'; R(T, s.chin); toward(T, v, 0.8); T.hr += odd ? 0.08 : 0; return; } if (x < 4.2) { T.face = odd ? 'wince' : 'shut'; R(T, s.eye); nod(T, v, 0.2); T.sq = 0.06; T.hx += sin((x - 3.3) * 9) * 1.4; return; } // it was Belgium
      const b = abs(sin((x - 4.2) * 7)); T.face = 'glee'; R(T, s.high); T.ry += (1 - b) * 14; T.hop = b * 5; T.sq = 0.05 - b * 0.09; T.hat = b * 2;
    },
    weather(T, s, v, x, odd, extra) {
      holding(T, s); toward(T, v, 0.4); if (x < 1.2) return munch(T, s, v, x);
      if (x < 2.7) { T.face = x < 1.9 ? 'watch' : 'cross'; R(T, s.palm); T.ry += sin(x * 6) * 1.2; nod(T, v, -0.24); T.hx -= 1; return; } // rain, does he say?
      if (!extra || odd && x < 4) { if (x < 4.2) return munch(T, s, v, x); T.face = 'glee'; T.sq = 0.03 * sin(x * 12); T.hy = abs(sin(x * 6)) * 1.6; R(T, s.tub); return; }
      T.face = x % 1.7 < 0.4 ? 'wince' : 'gasp'; R(T, s.cap); T.hat = -0.6; toward(T, v, 1.1); T.lean += sin(x * 3.6) * 0.07 + (side(v) ? 0.05 : 0); T.hr += sin(x * 3.6 + 1) * 0.05; T.sq = 0.05; // and hold on to your hat
    },
    soap(T, s, v, x, odd) {
      holding(T, s); if (x < 1.4) { toward(T, v, soft(x) * 1.3); if (odd) return munch(T, s, v, x + 0.3); T.face = 'watch'; R(T, s.mouth); T.bit = 1; T.rx += 2; T.ry += 4; return; } // the handful never gets there
      if (x < 2.3) { T.face = 'gasp'; toward(T, v, -1.3); T.sq = -0.06; T.hat = 3; R(T, s.mouth); return; }
      if (x < 4.1) { T.face = x < 2.9 ? 'aww' : 'shut'; T.hr += 0.13; T.hank = 1; R(T, x < 2.9 ? s.chin : s.eye); T.ry += x > 2.9 ? sin(x * 10) * 1.6 : 0; toward(T, v, 0.4); return; }
      const b = abs(sin(x * 5)); T.face = odd ? 'aww' : 'sob'; T.hank = 1; R(T, odd ? s.eye : s.mouth); T.hy = b * 2.2; T.sq = 0.03 + b * 0.04; T.hr += 0.08;
    }
  };
  const STILL = { cook: 3.4, quiz: 1.6, weather: 1.7, soap: 3.4 }; // the most telling moment of each
  function ready(T, s, v, x) { holding(T, s); toward(T, v, 0.7); T.face = 'watch'; T.hop = abs(sin(x * 7)) * 1.6; if (x > 0.7 && x < 1.2) T.tubr = sin(x * 40) * 0.12; }
  // The first half second at his mark: the torch goes into the coat and the popcorn comes out.
  function settle(T, s, v, a) { T.face = 'watch'; T.sq = 0.03; R(T, s.belly); Lh(T, [side(v) ? 6 : -5, -17]); T.torch = a < 0.16 ? 1 : 0; T.tub = a > 0.3 ? 1 : 0; if (a > 0.3) { Lh(T, s.hold); R(T, s.tub); } }
  // A thief, on the telly! e: seconds since. First everything stops, then jaw, cap and popcorn go; a look away, to see if anybody else saw it, and back; and he gathers himself to run.
  function gape(T, s, v, e) {
    T.torch = 0; T.tub = e < 0.1 ? 1 : 0; T.face = 'gape'; Lh(T, s.hold); R(T, s.tub);
    if (e < 0.1) { T.sq = 0.1; toward(T, v, 0.9); return; } if (e < 0.29) { T.sq = -0.11; T.hop = 5; T.hat = 12; T.hatr = -0.3; toward(T, v, -1.2); R(T, s.high); T.ry += 7; Lh(T, s.lhigh); T.ly += 7; return; }
    if (e < 0.43) { T.face = 'gasp'; T.turn = side(v) ? 'down' : 'side'; T.hat = 2; R(T, s.palm); Lh(T, side(v) ? s.hang : [-20, -32]); return; } if (e < 0.56) { T.face = 'gape'; T.hat = 5; R(T, s.point); Lh(T, s.lcap); toward(T, v, 1); T.sq = -0.05; return; }
    T.face = 'gasp'; T.sq = 0.15; T.torch = 1; R(T, s.rest); Lh(T, s.hang); T.lean = side(v) ? -0.13 : 0; // down, ready to spring
  }
  // The show is over. left: what the rules have left of his pause; all of it is 1.8.
  function after(T, s, v, a, odd, left) {
    T.torch = 0; T.tub = a < 0.45 ? 1 : 0; Lh(T, s.hold); R(T, s.tub); if (left < 0.34) { T.tub = 0; T.torch = left < 0.22 ? 1 : 0; R(T, s.rest); Lh(T, s.hang); T.face = 'plain'; return; }
    if (a < 0.45) { T.face = a < 0.12 || a > 0.2 && a < 0.32 ? 'shut' : 'watch'; T.hr = 0.03; return; } // blinks: where am I?
    if (a < 1.08) { const k = soft((a - 0.45) / 0.3); T.face = 'yawn'; R(T, s.high); Lh(T, odd ? s.leye : s.lhigh); T.sq = -0.09 * k; T.hop = 1.5 * k; nod(T, v, -0.16); T.lean = side(v) ? -0.07 : sin(a * 5) * 0.05; T.hat = 1.6; return; }
    T.face = 'shut'; R(T, s.eye); Lh(T, odd ? s.belly.map((n, i) => i || side(v) ? n : -n) : s.leye); T.rx += sin(a * 17) * 1.7; T.sq = 0.05; nod(T, v, 0.1);
  }
  // It was the sad one. Shoulders go, and every so often a good loud blow into the hankie.
  function weeping(T, s, v, x, walking) {
    const u = x / 1.6 - floor(x / 1.6), b = abs(sin(x * 5.4)); T.torch = 0; T.tub = 0; T.hank = 1; T.face = 'sob'; R(T, s.mouth); Lh(T, walking ? s.hang : s.lcheek);
    if (u > 0.66) { const k = (u - 0.66) / 0.34; T.face = 'wince'; T.hy = k < 0.4 ? -2.5 : 3; T.hr = k < 0.4 ? -0.12 : 0.16; T.sq = k < 0.4 ? -0.05 : 0.1; T.hat = k < 0.4 ? 0 : 3; return; } if (u < 0.3) { T.face = 'aww'; R(T, s.eye); } T.hy = b * 2.2; T.sq = b * 0.05; T.hr = 0.1;
  }

  const tubArt = g => { for (const [x, y, r] of [[-4, -1, 2.8], [0, -3.4, 3], [4, -1, 2.8]]) { oval(g, x, y, r, r * 0.9, '#fff0b0'); oval(g, x - 0.6, y - 0.6, r * 0.5, r * 0.4, '#ffffff'); } P(g, 'M-6.6 0 H6.6 L4.6 11 H-4.6Z', PALE, [['M-3.6 -1 l0.8 13 M3.6 -1 l-0.8 13', '#e8762c', 2.6]]); }, tub = g => put(g, 'sm-tub', 0, 0, -12, -10, 24, 26, tubArt, 1.05);
  const hankArt = g => P(g, 'M-3 -5 L5 -6 L8 0 L6 8 L1 5 L-4 8 L-7 1Z', '#ffffff', [['M-2 -2 L4 5 M4 -4 L1 4', '#b9d2e0', 1.2]]), hank = g => put(g, 'sm-hank', 0, 0, -12, -11, 24, 24, hankArt, 1.05);
  const grain = (g, x, y, r = 2.2) => { oval(g, x, y, r + 1, r + 0.9, INK); oval(g, x, y, r, r * 0.9, '#fff0b0'); oval(g, x - r * 0.3, y - r * 0.3, r * 0.45, r * 0.4, '#fff'); };
  const torch = (g, v, x, y) => { if (side(v)) { box(g, x - 2, y - 3.6, 11, 6.6, 2, INK); box(g, x - 1, y - 2.6, 9, 4.6, 1.5, '#2c2c36'); oval(g, x + 8.6, y - 0.3, 1.8, 3, '#fff2b0'); } else { const Y = v === 'up' ? y - 8 : y; box(g, x - 3.2, Y - 1, 6.8, 11, 2, INK); box(g, x - 2.2, Y, 4.8, 9, 1.5, '#2c2c36'); if (v === 'down') oval(g, x + 0.2, Y + 9.4, 2.8, 1.8, '#fff2b0'); } };
  const DIR = { side: 0, down: PI / 2, up: -PI / 2 }, SLEEVE = '#9c5c26', kind = type => type === 'chief' ? 'c' : '', chief = type => type === 'chief' ? type : null;
  // Pieces that never move are kept as small cut-outs, which copy faster than a whole frame; only a body that walks has frames of its own.
  const face = (g, v, f, type) => put(g, `sm-face-${v}${kind(type)}${v === 'up' ? '' : f}`, 0, 0, -26, -78, 52, 58, k => head(k, { part: 'head', dir: DIR[v], face: f, type: chief(type) }), 1.05), hat = (g, v, type) => put(g, `sm-cap-${v}${kind(type)}`, 0, 0, -28, -86, 56, 48, k => head(k, { part: 'cap', dir: DIR[v], type: chief(type) }), 1.05);
  const coat = (g, S, v, m, t, type) => m > 0 ? Sprites.guard(g, 'studio', { key: S.keys[0], dir: DIR[v], m, t, part: 'body', type: chief(type) }) : put(g, `sm-coat-${v}${kind(type)}`, 0, 0, -44, -104, 88, 118, k => Telly.guard(k, { dir: DIR[v], m: 0, t: 0, part: 'body', type: chief(type) }), 1.05);
  const ahead = g => !!g.canvas && g.canvas.width === 1; // a floor drawn nowhere, only to hear what it will need: asked for then, it is painted while the stairwell is read
  // Otherwise one of them painted ahead every few pictures, before anybody sits down to watch.
  const FIRST = ['side', 'down', 'up'].flatMap(v => ['coat', 'cap', ...v === 'up' ? ['plain'] : Object.keys(FACES)].map(n => [v, n])); const done = { '': 0, c: 0 }; let slip = null, wait = 0;
  const warm = (S, type, t) => { const c = kind(type); if (done[c] >= FIRST.length || abs(t - wait) < 0.09) return; wait = t; slip = slip || Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); one(slip, FIRST[done[c]++], S, type); }, one = (g, [v, n], S, type) => { if (n === 'coat') coat(g, S, v, 0, 0, type); else if (n === 'cap') hat(g, v, type); else face(g, v, n, type); };
  let medals = true; { const was = Sprites.rank; if (was) Sprites.rank = (g, o) => { if (medals) was(g, o); medals = true; }; }

  // Everything put together. p: where each part is now, T: what goes in the hands and on the face. m, beat: the walk, when he walks.
  function puppet(g, S, p, T, dir, type, m = 0, beat = 0) {
    const f = look(dir), v = f.face, w = f.flip ? -1 : 1, big = type === 'chief', bx = big ? 1.2 : 1, by = big ? 1.15 : 1, bob = abs(sin(beat * 8)) * 1.6 * m, u = v === 'up', s = side(v), plain = () => g.scale(1 / bx, 1 / by);
    medals = false; g.save(); g.scale(w * bx, by); g.translate(0, -max(0, p.hop)); g.rotate(p.lean); g.scale(1 + p.sq * 0.7, 1 - p.sq); const Y = -bob;
    const right = () => { const x = p.rx, y = p.ry + Y, a = s ? -1 : 9.4, b = -33.6 + Y; limb(g, a, b, (a + x) / 2 + (s ? 0.5 : 6), (b + y) / 2 + (y < -48 ? 0 : 5), x, y, SLEEVE, T.glove || PALE); if (T.torch) torch(g, v, x, y); if (T.hank && !u) { g.save(); g.translate(x + (s ? 0.5 : -1), y + 5); g.rotate(p.hr * 2); g.scale(0.85, 0.85); hank(g); g.restore(); } if (T.bit && !u && rich()) grain(g, x + 1.6, y - 2.6); if (T.finger && !u) { g.lineCap = 'round'; for (const [c, k] of [[INK, 4.2], [PALE, 2.4]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.4, y - 6); g.stroke(); } } };
    const left = () => { const x = p.lx, y = p.ly + Y, a = s ? 3 : -9.4, b = -33.6 + Y; limb(g, a, b, (a + x) / 2 + (s ? 2 : -6), (b + y) / 2 + (y < -48 ? 0 : 5), x, y, SLEEVE, PALE); };
    const corn = () => { if (p.tub < 0.08) return; g.save(); g.translate(p.lx + (s ? -2 : 6), p.ly - 5 + Y); g.rotate(p.tubr + p.lean * 0.5); g.scale(p.tub, p.tub); tub(g); g.restore(); };
    const lower = abs(p.rx) < 11 || p.ry < -30, llow = abs(p.lx) < 11 || p.ly < -30; if (u) { if (llow) left(); corn(); if (lower) right(); } else if (s) left();
    g.save(); plain(); coat(g, S, v, m, beat, type); if (big && !u) { g.save(); g.scale(1.2, 1.15); for (const [i, c] of [[0, '#ffd23f'], [1, '#e8edf5'], [2, '#ffd23f']]) oval(g, (s ? 5.5 : 0) - 7 + i * 3.6, -22 + Y, 1.9, 1.9, c); g.restore(); } g.restore();
    if (u) { if (!llow) left(); if (!lower) right(); } else { if (!s) left(); corn(); if (s ? p.tub > 0.3 : p.tub > 0.3) { oval(g, p.lx, p.ly + Y, 3.9, 3.9, INK); oval(g, p.lx, p.ly + Y, 2.8, 2.8, PALE); } }
    const hd = T.turn || v; g.save(); g.translate(p.hx, -37 + p.hy + Y); g.rotate(p.hr); g.translate(0, 37); plain(); face(g, hd, T.face, type); g.translate(0, -52 * by - max(-1, p.hat) * by); g.rotate(p.hatr); g.translate(0, 52 * by); hat(g, hd, type); g.restore();
    if (T.over) T.over(); if (!u) right(); g.restore();
  }

  // ---- gunge and pies. Slime sits on the cap and creeps down; the last thing he does before he is himself again is wipe his face.
  const goop = (g, face) => { P(g, 'M-15 -57 C-17 -66 -8 -68.6 0 -68.6 C8 -68.6 17 -66 15.4 -57 C16 -51 12.6 -50 12 -54 C11 -58 8.6 -56 8 -52 C7 -47 3 -49 3 -53 C2 -57 -1.6 -56 -2.4 -52 C-3.6 -46 -8 -48 -8 -53 C-8.6 -57 -11 -56 -11.6 -51 C-12.6 -48 -16 -51 -15 -57Z', SLIME, [['M-10 -62 C-5 -65.6 3 -66 9 -63', '#e4f79a', 2.6]]); if (face) P(g, 'M-9 -51 C-12 -42 -7 -36 -5 -38 C-4 -33 1 -34 1 -38 C4 -33 8 -36 8 -40 C12 -43 10 -50 7 -52Z', SLIME, [['M-5 -47 q3 -2 6 0', '#e4f79a', 2]]); };
  const custard = g => { P(g, 'M-10 -50 C-14 -44 -10 -36 -5 -35.6 C-2 -31.6 4 -32.6 5 -35.6 C11 -36 13 -44 9.6 -49 C7 -54.6 -6 -55 -10 -50Z', '#fffaf0', [['M-7 -48 q5 -4 10 -1 M-6 -39 q4 3 9 0', '#e3d3b2', 1.6]]); for (const k of [-1, 1]) { oval(g, k * 4, -45.6, 2.9, 3.1, '#c98a62'); oval(g, k * 4, -45.6, 2.2, 2.4, '#fffdf4'); oval(g, k * 4, -45.2, 1, 1.2, INK); } oval(g, 2, -36, 2.6, 2, '#f07a4a'); };
  function messy(g, S, d) {
    const M = S.mess; if (!M) return; const e = S.c - M.at, left = d.dizzy > 0 ? d.dizzy : 0, f = look(num(d.dir)), u = f.face === 'up', w = f.flip ? -1 : 1, wipe = left > 0 && left < 0.62 ? 1 - left / 0.62 : left > 0 ? 0 : 1, clean = wipe > 0.6, x0 = f.face === 'side' ? 4 : 0, big = d.type === 'chief' ? 1.17 : 1; g.save(); g.scale(w * big, big);
    if (M.kind === 'pie') { if (!u && !clean) { g.save(); g.translate(x0, min(4, e * 1.8)); g.scale(1 + 0.25 * exp(-e * 12), 1 + 0.25 * exp(-e * 12)); put(g, 'sm-pie', 0, 0, -18, -60, 36, 34, custard, 1); g.restore(); } else if (u && !clean) for (const k of [-1, 1]) grain(g, k * 11, -45, 3); }
    else { const go = left > 0 ? 1 : 1 - soft(M.dry); g.globalAlpha *= min(1, go * 4); g.translate(0, -62); g.scale(1, 0.2 + 0.8 * go); g.translate(0, 62); for (let i = 0; i < 6; i++) { const x = [-12, -7, -2.4, 4, 8.6, 13][i], y = i % 5 ? -51 : -53, l = min([16, 27, 13, 24, 17, 21][i], 3 + e * [15, 22, 9, 18, 12, 20][i]) * (clean && i % 5 ? 0.25 : 1); g.lineCap = 'round'; for (const [c, k] of [['#4f7a14', 5.6], [SLIME, 3.4]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + l); g.stroke(); } oval(g, x, y + l + 1, 2.4, 3, SLIME); } const sq = 0.3 * exp(-e * 10); g.save(); g.translate(0, -50); g.scale(1 + sq, 1 - sq); g.translate(0, 50); put(g, clean || u ? 'sm-goo' : 'sm-goof', 0, 0, -22, -74, 44, 46, k => goop(k, !(clean || u)), 0.6); g.restore(); }
    g.restore();
  }
  // The last of it: one sleeve across the face, a flick of the glove, and the torch out again.
  function wiping(g, S, d) {
    const v = look(num(d.dir)).face, s = SPOT[v], T = wish(v), a = 1 - d.dizzy / 0.62, up = soft(a / 0.18), k = soft((a - 0.16) / 0.44), b = soft((a - 0.68) / 0.28), x = side(v) ? 16 - 17 * k : 11 - 21 * k; T.face = a < 0.66 ? 'shut' : 'plain'; T.torch = b > 0.6 ? 1 : 0;
    const mix = (n, m, q) => n + (m - n) * q; R(T, [mix(mix(s.rest[0], x, up), s.rest[0], b), mix(mix(s.rest[1], -45 + sin(k * PI) * 4, up), s.rest[1], b)]); T.hr = 0.13 * sin(k * PI) - 0.1 * bump(a, 0.6, 0.86); T.sq = 0.05 * sin(k * PI); T.glove = a > 0.3 && b < 0.5 ? S.mess.kind === 'pie' ? '#fffaf0' : SLIME : ''; T.over = () => messy(g, S, { dizzy: d.dizzy, dir: side(v) ? 0 : num(d.dir) }); puppet(g, S, T, T, num(d.dir), d.type);
  }
  const by = (a, d, r) => !!a && hypot(num(a.x) - d.x, num(a.y) - d.y) < r;
  const hitBy = (F, d) => { const A = F.air, G = A && A.gunge, B = F.boss; if (G && (G.mode === 'fall' || G.mode === 'wet') && by(G, d, num(G.r, 27) + 8)) return 'gunge'; if (B) { if ((B.drops || []).some(p => p.down && by(p, d, num(p.r, 30) + 8))) return 'gunge'; if ((B.pies || []).some(p => p.hit && by(p, d, 30))) return 'pie'; } return ''; };

  // The popcorn he threw: up, out and all over the floor, and swept away by nobody.
  function spill(g, S, d) {
    const o = S.toss, a = o ? S.c - o.at : 9; if (a > 1.7) { S.toss = null; return; } g.save(); g.translate(o.x - d.x, o.y - d.y); g.globalAlpha *= min(1, (1.7 - a) * 2.5); const fly = (vx, vz, h) => { const T = (vz + Math.sqrt(vz * vz + 600 * h)) / 300; if (a < T) return [vx * a, h + vz * a - 150 * a * a]; const b = a - T, q = min(1, b / 0.24); return [vx * T + vx * 0.12 * q, 7 * sin(q * PI)]; };
    { const [x, z] = fly(o.w * -52, 135, 26); g.save(); g.translate(x, -z - 4); g.rotate(o.w * -min(a * 9, 1.55 + TAU)); g.translate(0, -5); tub(g); g.restore(); } if (rich()) for (let i = 0; i < 9; i++) { const [x, z] = fly(o.w * -14 + (i - 4) * 21 + dice(i + o.n) * 12, 95 + dice(i * 3 + o.n) * 85, 30); grain(g, x, -z - 1 + (i % 3) * 2, 1.9); } g.restore();
  }

  const make = () => ({ keys: [{}, {}], p: null, v: {}, act: '', at: 0, was: 0, trip: 9, stiff: 0, legs: 0, touch: 9, near: false, dz: 9, mess: null, toss: null, face: '', out: 0 }), real = d => Object.hasOwn(d, 'x') || !Object.getPrototypeOf(d) || Object.getPrototypeOf(d) === Object.prototype ? d : Object.getPrototypeOf(d);
  // What he is up to: '' for anything the ordinary pictures do.
  function doing(F, d) {
    const A = F.air; if (!A || d.dizzy > 0 || d.pose || d.hand || d.tea || d.odd || d.clap || d.shush || d.mode === 'sleep' || d.mode === 'chase') return ''; if (A.weep > 0) return 'weep'; if (d.mode !== 'patrol') return ''; const m = num(d.moving);
    if (d.tv && m < 0.15) return F.caught ? 'gape' : 'watch'; return d.rub > 0 && m < 0.15 ? 'after' : '';
  }
  const ordinary = (g, F, d, t, m) => { const q = { key: d, dir: d.dir, m, t, chase: d.mode === 'chase', type: d.type, asleep: d.mode === 'sleep', wary: F.stage > 0 && (d.mode === 'patrol' || d.mode === 'look') }; if (d.dizzy > 0) q.dizzy = 1; Sprites.guard(g, 'studio', q); };
  const goal = (F, d, act, S, v, i, still) => {
    const T = wish(v), s = SPOT[v], A = F.air, now = airOf(F), a = still ? 9 : S.at;
    if (act === 'gape') gape(T, s, v, still ? 0.2 : STARE - max(0, num(F.caught && F.caught.left))); else if (act === 'after') { if (still) after(T, s, v, 0.8, i % 2, 1); else after(T, s, v, a, i % 2, num(d.rub)); } else if (act === 'weep') weeping(T, s, v, still ? 0.8 : S.c + i * 0.4, num(d.moving) > 0.15);
    else if (act === 'watch') { if (a < 0.55) settle(T, s, v, a); else if (now.phase === 'live') (SHOWS[A.show] || SHOWS.quiz)(T, s, v, still ? num(STILL[A.show], 1) : max(0, num(now.u) * 6 - 0.13 * (i % 4)), i % 2 === 1, !!A.extra); else ready(T, s, v, a); if (!still && S.touch < 0.95) { T.face = 'cross'; T.finger = 1; T.hank = T.bit = 0; R(T, s.mouth); T.rx += side(v) ? 3 : 0.5; T.ry += 4; T.hop = 0; T.hr = 0.05; T.hat = 0; T.lean = S.touch < 0.3 ? 0.06 : 0; } }
    if (act === 'watch' || act === 'weep' || act === 'gape') { T.hat += 2.4; if (side(v)) T.hatr -= 0.1; } return T; // the cap goes back, to see better
  };
  const airOf = F => { const f = C.plug ? C.plug('studio').airAt : C.airAt; return f && f(F) || clock(F); };
  const clock = F => { const A = F.air, k = ((num(F.t) + num(A.t0)) % 13 + 13) % 13; return k < 5.5 ? { phase: 'off', u: k / 5.5 } : k < 7 ? { phase: 'ready', u: (k - 5.5) / 1.5 } : { phase: 'live', u: (k - 7) / 6 }; };

  function guard(g, run, d, t, still) {
    const F = run.floor, who = real(d), i = max(0, (F.guards || []).indexOf(who)), act = doing(F, d), dir = num(d.dir), f = look(dir), v = f.face, w = f.flip ? -1 : 1, now = num(F.t, num(t)), m = num(d.moving); medals = true; if (ahead(g) && F.air) { const S = state(who, make); for (const f of FIRST) one(g, f, S, d.type); tub(g); hank(g); }
    if (still) { if (!act) return ordinary(g, F, d, t, m); const S = state(who, make), T = goal(F, d, act, S, v, i, true); S.p = null; S.act = ''; puppet(g, S, T, T, dir, d.type); return; }
    const S = state(who, make), dt = tick(S, now); if (S.jump) { S.p = null; S.act = ''; S.toss = null; S.trip = 9; S.stiff = 0; S.mess = null; } S.at += dt; S.trip += dt; S.dz += dt; S.touch += dt; S.stiff = max(0, S.stiff - dt);
    const hurt = d.dizzy > 0 ? num(d.dizzy) : 0; if (hurt > S.was + 0.02 && S.was <= 0) { S.dz = 0; const k = hitBy(F, who); S.mess = k ? { kind: k, at: S.c, dry: 0 } : null; } S.was = hurt; if (S.mess && !hurt && (S.mess.dry += dt * 0.8) >= 1) S.mess = null;
    { const near = act === 'watch' && run.grace <= 0 && !run.leap && hypot(run.x - d.x, run.y - d.y) < 18; if (near && !S.near && S.touch > 1.4) { S.touch = 0; S.v.lean = (S.v.lean || 0) + (run.x > d.x ? -1 : 1) * w * 2.2; } S.near = near; }
    if (dt && F.air) warm(S, d.type, now); if (act !== S.act) { if (S.act === 'gape' && !act) { S.trip = 0; S.p = null; } if (S.act === 'after' || S.act === 'weep') S.stiff = act ? 0 : 1.3; S.out = act || !S.p || hurt || d.pose || d.mode !== 'patrol' ? 0 : 0.2; if (!S.out && !act) S.p = null; const fresh = !S.p; S.act = act; S.at = 0; if (fresh && act) { const n = wish(v); S.p = {}; for (const [k] of KEYS) { S.p[k] = n[k]; S.v[k] = 0; } if (S.seen) { S.v.lean = side(v) ? 2.4 : 0; S.v.sq = 1.4; S.v.hatr = side(v) ? 2 : 1; } else { S.at = 1; S.p = null; } } } S.seen = true; S.out = max(0, S.out - dt);
    if (act || S.p && S.out > 0) {
      const T = act ? goal(F, d, act, S, v, i) : wish(v), q = m > 0.7 ? 1 : m > 0.15 ? 0.5 : 0; if (act === 'gape' && T.tub === 0 && !S.toss && S.p && S.p.tub > 0.4) { S.toss = { x: d.x, y: d.y, w: d.x > num(F.air.set && F.air.set.x + num(F.air.set.w) / 2, W / 2) ? -1 : 1, at: S.c, n: i * 11 + num(F.f) }; S.p.tub = 0; } if (!S.p) { S.p = {}; for (const [k] of KEYS) { S.p[k] = T[k]; S.v[k] = 0; } }
      if (S.face !== v) { if (S.face) for (const k of ['rx', 'ry', 'lx', 'ly', 'hx']) { S.p[k] = T[k]; S.v[k] = 0; } S.face = v; } const brisk = act === 'gape' ? 2 : 1; for (const [k, a, z] of KEYS) pull(S.p, S.v, k, T[k], a * brisk, z, dt); if (T.tub === 0 && act === 'gape') S.p.tub = 0; puppet(g, S, S.p, T, dir, d.type, q, q ? num(t) : 0); if (S.toss) spill(g, S, d); return;
    }
    S.face = ''; g.save(); let pace = num(t);
    if (hurt && d.pose && d.pose.flat && S.dz < 0.75 && F.stunt && F.stunt.id === 'monster') { const k = cos(dir) < 0 ? 1 : -1, e = S.dz, b = e < 0.16 ? -0.05 * sin(e / 0.16 * PI) : e < 0.46 ? ((e - 0.16) / 0.3) ** 2 : 1 - 0.09 * bump(e, 0.46, 0.72); g.rotate(-k * 1.42); g.translate(k * 16 * (1 - b), 5 * (1 - b)); g.rotate(k * 1.42 * b); const q = 0.09 * bump(e, 0, 0.22); g.scale(1 - q, 1 + q); }
    else if (!hurt && !d.pose) {
      if (S.trip < 0.5) { const e = S.trip, k = sin(min(1, e / 0.3) * PI) * 0.34 - bump(e, 0.3, 0.5) * 0.09; g.translate(0, bump(e, 0.02, 0.24) * 2.4 - bump(e, 0.2, 0.42) * 4); g.rotate(w * k * (side(v) ? 1 : 0.35)); g.scale(1, 1 - 0.1 * bump(e, 0, 0.2)); } // off so fast that his feet are late
      else if (d.mark && d.mode === 'patrol' && !d.tv && m > 0.15) { S.legs += dt; pace = S.legs * 1.7; if (side(v)) g.rotate(w * 0.1); else g.rotate(sin(pace * 8) * 0.045); g.translate(0, -abs(sin(pace * 8)) * 1.4); } // hurrying to his mark, before it starts
      else if (S.stiff > 0 && m > 0.15) { const k = min(1, S.stiff); g.rotate(sin(num(t) * 8) * 0.075 * k); g.scale(1, 1 - 0.03 * k); }
    }
    if (S.mess && hurt && hurt < 0.62 && !d.pose) wiping(g, S, who); else { ordinary(g, F, d, hurt ? t : pace, m); messy(g, S, d); } g.restore(); if (S.toss) spill(g, S, d);
  }

  // ---- the sausage dog, in two pieces and a tail. It has seen every episode.
  function dog(g, run, d, t, still) {
    const F = run.floor, q = { key: d, dir: d.dir, m: num(d.moving), t: num(t), chase: d.mode === 'chase' }, act = doing(F, d); if (!act || still) { Sprites.dog(g, 'studio', q); return; }
    const who = real(d), i = max(0, (F.guards || []).indexOf(who)), S = state(who, make), dt = tick(S, num(F.t, num(t))), w = cos(num(d.dir)) < 0 ? -1 : 1, x = S.c + i * 0.3, A = F.air, T = { sq: 0, hop: 0, hr: 0, hy: 0, tail: 0, lean: 0 }; let wag = 7, now = airOf(F), k = now.phase === 'live' ? num(now.u) * 6 : 0;
    if (act === 'gape') { const e = STARE - max(0, num(F.caught && F.caught.left)); T.hop = e > 0.1 && e < 0.35 ? 9 : 0; T.hr = -0.35; T.lean = -0.1; T.tail = -0.7; wag = 0; } else if (act === 'weep') { T.hr = 0.4; T.hy = 3; wag = 1; T.tail = 0.5; } else if (act === 'after') { T.lean = 0.12; T.hr = -0.3; T.sq = 0.06; wag = 4; }
    else { T.lean = -0.13; T.hr = -0.06 + (sin(x * 1.5) > 0 ? 0.24 : -0.16); if (A.show === 'cook') { T.hr = -0.25 + sin(x * 9) * 0.05; T.hy = -1.5; wag = 11; } if (A.show === 'soap' && k > 3) { T.hr = -0.75; T.hy = -2; wag = 0; T.tail = 0.4; } if (A.show === 'quiz' && k > 4) { T.hop = abs(sin(x * 7)) * 4; wag = 12; } }
    if (!S.p || S.p.tail === undefined) { S.p = { ...T }; S.v = {}; } for (const [n, a, z] of [['sq', 15, 0.4], ['hop', 18, 0.6], ['hr', 12, 0.42], ['hy', 14, 0.5], ['tail', 11, 0.4], ['lean', 12, 0.5]]) pull(S.p, S.v, n, T[n], a, z, dt); const p = S.p;
    S.wag = num(S.wag) + dt * wag; g.save(); g.scale(w, 1); g.translate(0, -max(0, p.hop)); g.translate(16, 0); g.rotate(p.lean); g.scale(1 + p.sq, 1 - p.sq); g.translate(-16, 0); { const a = -1.9 - p.tail + sin(S.wag) * 0.32, X = -25 + cos(a) * 11, Y = -13 + sin(a) * 11; limb(g, -24, -13, -31, -13, X, Y, '#7a4024', '', 3); }
    g.scale(w, 1); const o = { dir: w < 0 ? PI : 0, m: 0, t: 0, chase: false }; Sprites.dog(g, 'studio', { key: S.keys[0], ...o, part: 'body' }); g.scale(w, 1); g.translate(15, -16 + p.hy); g.rotate(p.hr - p.lean); g.translate(-15, 16); g.scale(w, 1); Sprites.dog(g, 'studio', { key: S.keys[1], ...o, part: 'head' }); g.restore();
  }
  PL.dogs = true; PL.guard = (g, run, d, t, still) => d.dog ? dog(g, run, d, t, still) : guard(g, run, d, t, still);

  // ---- the floor manager. The board has a life of its own: up and open when it can be snapped, bang, and back under the arm.
  const slate = (g, lit) => { if (lit) P(g, 'M-15 -8 H15 V14 H-15Z', '#ffcf4a'); P(g, 'M-12.6 -4 H12.6 V11.6 H-12.6Z', '#2c2434', [['M-9 1.6 H9 M-9 5 H4 M-9 8.4 H7', PALE, 1.4]]); P(g, 'M-12.6 -8.4 H12.6 V-3.4 H-12.6Z', PALE, [['M-10 -9 l-4 6 M-3 -9 l-4 6 M4 -9 l-4 6 M11 -9 l-4 6', INK, 3]]); }, stick = (g, lit) => P(g, 'M-12.6 -13.6 H12.6 V-8.6 H-12.6Z', lit ? '#fff3b8' : PALE, [['M-6 -14.4 l-4 7 M1 -14.4 l-4 7 M8 -14.4 l-4 7 M15 -14.4 l-4 7', lit ? '#e8762c' : INK, 3]]);
  const bang = g => { for (const [c, k] of [[INK, 5], ['#ffd23f', 2.8]]) L(g, 'M-15 -12 L-21 -18 M-17 -5 L-25 -6 M15 -12 L21 -18 M17 -5 L25 -6 M0 -15 L0 -23', c, k); };
  const SLATE = [0, 0, -20, -14, 40, 34], STICK = [0, 0, -18, -20, 36, 18], bangs = g => put(g, 'sm-bang', 0, 0, -30, -28, 60, 34, bang, 0.4), slates = (g, k) => { put(g, 'sm-slate' + k, ...SLATE, q => slate(q, !!k), 1.05); put(g, 'sm-stick' + k, ...STICK, q => stick(q, !!k), 1.05); };
  function manager(g, run, o, t, still) {
    const F = run.floor, snap = o.snap > 0, open = !snap && !(o.ready > 0) && !(F.air && F.air.phase === 'ready'), dir = num(o.dir, PI / 2), draw = more => Sprites.folk(g, 'manager', 0, { key: o, dir, m: snap ? 0 : 1, t, snap: snap ? 1 : 0, ready: open ? 1 : 0, ...more }); if (ahead(g)) { for (const k of [0, 1]) slates(g, k); bangs(g); } if (still) return draw();
    const S = state(o, () => ({ p: null, v: {}, was: 0, head: {}, nod: { r: 0 } })), dt = tick(S, num(F.t, num(t))), f = look(dir), v = f.face, w = f.flip ? -1 : 1, s = side(v), T = snap ? { x: s ? 12 : 0, y: -23, k: 1.05, r: 0, open: 0, lean: 0, sq: 0 } : open ? { x: s ? 13 : 0, y: s ? -21 : -17, k: 1.05, r: 0, open: 0.4 + 0.12 * sin(S.c * 5), lean: 0, sq: 0 } : { x: s ? -3 : 13, y: s ? -17 : -14, k: 0.62, r: s ? 0.12 : 0.06, open: 0, lean: 0, sq: 0 };
    if (!S.p || S.jump) { S.p = { ...T }; S.v = {}; } if (S.face !== v) { if (S.face) { S.p.x = T.x; S.p.y = T.y; } S.face = v; } if (snap && !(S.was > 0)) { S.at = S.c; Object.assign(S.p, T); Object.assign(S.v, { y: 150, x: s ? -90 : 0, lean: s ? -4.4 : 3, sq: 3.4 }); } S.was = num(o.snap); for (const [k, a, z] of [['x', 15, 0.6], ['y', 17, 0.42], ['k', 15, 0.5], ['r', 15, 0.35], ['open', 17, 0.4], ['lean', 13, 0.32], ['sq', 17, 0.32]]) pull(S.p, S.v, k, T[k], a, z, dt); if (snap) S.p.open = 0;
    const p = S.p, a = sin(num(t) * 8) * (snap ? 0 : 1), b = -abs(a) * 1.4, cuff = '#fff0d2', skin = '#8a5a3c', hand = (x0, y0, cx, cy, x, y) => limb(g, x0, y0, cx, cy, x, y, cuff, skin, 4.8, 2.6);
    const board = () => { g.save(); g.translate(p.x, p.y + b); g.rotate(p.r); g.scale(p.k, p.k); put(g, open ? 'sm-slate1' : 'sm-slate0', ...SLATE, k => slate(k, open), 1.05); g.translate(-12, -8.6); g.rotate(-max(0, p.open)); g.translate(12, 8.6); put(g, open ? 'sm-stick1' : 'sm-stick0', ...STICK, k => stick(k, open), 1.05); g.restore(); if (snap) { const e = S.c - S.at, q = 0.95 + 0.4 * soft(e / 0.3); g.save(); g.globalAlpha *= clamp(1.4 - e * 2.2); g.translate(T.x, -23); g.scale(q, q); bangs(g); g.restore(); } };
    g.save(); g.scale(w, 1); g.rotate(p.lean * 0.3 + (s && !snap ? 0.03 : 0)); g.scale(1 + p.sq * 0.6, 1 - p.sq * 0.8); const up = v === 'up', near = clamp((p.k - 0.62) / 0.43);
    const hold = () => { if (s) { hand(1, -28 + b, 4, -21 + b, p.x - 8, p.y + 5 + b); if (near < 0.5) hand(2, -28 + b, 7, -22, 8 + a * 3, -20 + b); } else { hand(8, -28 + b, 16, -22 + b, min(13, p.x + 13 * near), p.y + 7 * near - 2 + b); hand(-8, -28 + b, -15, -22 + b, -11.4 - 1.6 * near, (-14.6 + a * 2) * (1 - near) + (p.y + 5) * near + b); } };
    if (up) { hold(); board(); } if (s && near >= 0.5) hand(-1, -28 + b, 2, -20, p.x - 6, p.y + 9 + b); g.scale(w, 1); draw({ bare: 1, snap: 0, ready: 0 }); g.scale(w, 1); if (!up) { board(); hold(); } pull(S.nod, S.v, 'r', p.lean * 1.4, 11, 0.3, dt); g.translate(0, -31 + b); g.rotate(S.nod.r); g.translate(0, 31); g.scale(w, 1); draw({ key: S.head, bare: 2, t: 0, m: 0, ready: 0 }); g.restore();
  }
  PL.folk = { ...PL.folk, manager(g, add, run, o, t, still) { add(o.y, () => { g.save(); g.translate(o.x, o.y + 6); oval(g, 0, 0, 12, 5, '#00000045'); manager(g, run, o, t, still); g.restore(); }); } };

  // ---- the Host. He heaves the wheel round, waits, points, and is always more pleased than anybody. The cape comes after him.
  const poseOf = o => ['sleep', 'spin', 'tell'].includes(o.mode) ? o.mode : o.mode === 'do' ? 'laugh' : 'idle', host0 = Studio.host;
  Studio.host = (g, o = {}) => {
    if (o.still || !o.key) return host0(g, o); const S = state(o.key, () => ({ p: { lean: 0, sq: 0, hop: 0, cape: 0 }, v: {}, pose: '' })), t = num(o.t), dt = tick(S, t), pose = poseOf(o), T = { lean: 0, sq: 0, hop: 0, cape: 0 }; let i = 0, u = num(o.u); if (S.pose !== pose) { if (S.pose) { S.v.sq = pose === 'sleep' ? 1 : 2.6; S.v.lean = pose === 'tell' ? 2.6 : 0; } S.pose = pose; }
    if (pose === 'sleep') { T.sq = 0.02 * sin(t * 2); T.lean = 0.02; } else if (pose === 'spin') { i = u > 0.16 ? 1 : 0; if (u < 0.16) { T.sq = -0.1; T.lean = -0.13; } else if (u < 0.42) { T.sq = 0.17; T.lean = 0.2; } else { T.hop = abs(sin(t * 8)) * 2; T.lean = 0.05; } } // up on his toes, and heave
    else if (pose === 'tell') { T.lean = 0.07; T.sq = 0.025 * sin(t * 6); } else if (pose === 'laugh') { const b = abs(sin(t * 7)); i = b > 0.5 ? 1 : 0; T.hop = b * 3.4; T.sq = 0.045 - b * 0.09; T.lean = -0.06; } else { T.lean = 0.05 * sin(t * 2.6); T.hop = abs(sin(t * 2.6)) * 1.2; i = sin(t * 5) > 0 ? 1 : 0; }
    for (const [k, a, z] of [['lean', 15, 0.36], ['sq', 18, 0.36], ['hop', 22, 0.6]]) pull(S.p, S.v, k, T[k], a, z, dt); pull(S.p, S.v, 'cape', -(S.v.lean || 0) * 0.09 - S.p.lean * 1.2, 9, 0.3, dt); const p = S.p, c = max(-0.4, min(0.4, p.cape));
    g.save(); if (o.flip) g.scale(-1, 1); g.translate(0, -max(0, p.hop)); g.rotate(p.lean * 0.5); g.scale(1 + p.sq * 0.8, 1 - p.sq); g.save(); g.translate(0, -46); g.transform(1, 0, c, 1 + max(0, p.hop) * 0.012 + abs(c) * 0.08, 0, 0); g.translate(0, 46); put(g, 'sm-cape', 0, 0, -44, -96, 88, 102, k => Telly.host1(k, 'idle', 0, 'cape'), 1.05); g.restore();
    put(g, `sm-host-${pose}${i}`, 0, pose === 'laugh' && i ? 3 : 0, -44, -96, 88, 102, k => Telly.host1(k, pose, i, 'man'), 1.05); if (pose !== 'sleep' && rich()) twinkle(g, t); g.restore();
  };
  function twinkle(g, t) { const u = t * 1.3; g.fillStyle = '#ffffff'; for (let n = 0; n < 3; n++) { const v = (u + n / 3) % 1, x = [-12, 10, 3][n] + sin(floor(u + n / 3) * 7 + n) * 8, y = -30 - n * 17, r = 5.5 * sin(v * PI); if (r <= 1) continue; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * 0.31 : r; g.lineTo(x + sin(a) * q, y - cos(a) * q); } g.closePath(); g.fill(); } }

  // ---- the rubber monster: two feet inside that can't see where they are going, and a great deal of rubber catching up with them.
  const STEP = 34, EYES = [[-12, -72, 6.4, -6], [2, -80, 7.4, 0], [17, -68, 6.2, 9]], beast = Telly.beast;
  const cut = (g, name, only) => put(g, 'sm-' + name, 0, 0, -48, -94, 98, 104, k => beast(k, 0, false, only), 1.1);
  const shoeArt = g => { L(g, 'M-1 -11 V-5', '#e8b88a', 5); L(g, 'M-2.4 -7 h4.6', PALE, 4); P(g, 'M-5 -5 C2 -7 10 -4 9 1 H-5Z', '#fffaf0', [['M-6 0.4 H10', '#e8762c', 2], ['M0 -5 l3 3 M3 -5 l3 3', '#2f78c0', 1.2]]); };
  const ball = (g, i, x, y) => put(g, 'sm-eye' + i, x, y, -11, -11, 22, 22, k => { const r = EYES[i][2]; oval(k, 0, 0, r + 0.8, r + 0.8, '#7a4ab0'); oval(k, 0, 0, r, r, '#fffdf4'); }, 1), shoe = g => put(g, 'sm-shoe', 0, 0, -12, -16, 28, 22, shoeArt, 1.05);
  const PARTS = ['tail', 'bulk', 'wave', 'reach'].map(k => g => cut(g, k, k)).concat([0, 1, 2].map(i => g => ball(g, i, 0, 0)), shoe); let part1 = 0; // painted one a picture while he is still behind his door
  function rubber(g, S, dt) {
    const hug = S.hug > 0, way = S.way > 0 ? 1 : -1, far = max(0, way > 0 ? S.x + 22 : W + 22 - S.x), st = state(S, () => ({ p: { ex: 0, ey: 0, tail: 0, lean: 0, sq: 0 }, v: {}, x: S.x, hug: 0 })), v = dt > 0 ? abs(S.x - st.x) / dt : st.speed || 165; st.x = S.x; st.speed = min(200, v); if (hug && !st.hug) { st.v.lean = 2.4; st.v.sq = 2.2; } st.hug = hug;
    const on = hug ? 0 : 1, a = far / STEP * PI, roll = sin(a) * on, plant = cos(2 * a) * on, e = hug ? 0.5 - S.hug : 0, squeeze = hug ? abs(sin(e * TAU * 2)) : 0, T = { ex: hug ? 9 : -5, ey: hug ? 9 : 0, tail: hug ? -0.25 : 0, lean: hug ? -0.13 : 0.05, sq: hug ? 0.05 + squeeze * 0.07 : 0 }; for (const [k, w, z] of [['ex', 12, 0.24], ['ey', 12, 0.24], ['tail', 9, 0.3], ['lean', 13, 0.4], ['sq', 20, 0.4]]) pull(st.p, st.v, k, T[k], w, z, dt); const p = st.p;
    // squeezed thin by the doorway, and out with a pop
    const o = clamp(far / 52), pop = far < 52 ? -0.3 * (1 - soft(o)) : 0.2 * exp(-(far - 52) / 38) * cos((far - 52) / 24), sq = p.sq + plant * 0.065 + pop, lift = (1 - plant) * 0.5 * 3.4 * on;
    shade(g, S.x, S.y + 8, 26 + plant * 1.6, 8, 0.32); g.save(); g.translate(S.x, S.y + 8); g.scale(way, 1);
    const foot = k => { const c = hug ? 0.1 + k * 0.3 : (far / STEP / 2 + k / 2) % 1, up = c > 0.6 ? sin((c - 0.6) / 0.4 * PI) : 0, x = c < 0.6 ? 18 - c * STEP * 2 : -22.8 + 40.8 * soft((c - 0.6) / 0.4); g.save(); g.translate(x, -up * 5 - (k ? 0 : 2)); g.rotate(c > 0.6 ? up * (c < 0.8 ? 0.5 : -0.35) : 0); shoe(g); g.restore(); }; foot(0); foot(1);
    g.translate(0, -lift); g.rotate(p.lean + roll * 0.06); g.scale(1 + sq * 0.85, 1 - sq);
    g.save(); g.translate(-16, -13); g.rotate(p.tail + sin(a - 1.1) * 0.2 * on); g.translate(16, 13); cut(g, 'tail', 'tail'); g.restore();
    cut(g, 'bulk', 'bulk'); { const q = sin(a * 0.5) * 1.5; for (const [x, y] of [[-1.6, 0], [8, 0.4]]) oval(g, x + (hug ? 1.4 : q), -38.4 + y, 1.7, 1.9, INK); }
    // eyes on springs: each a little later than the body, and later than the one before
    EYES.forEach(([x, y, r, bend], i) => { const late = a - 0.8 - i * 0.55, X = x + p.ex + sin(late) * 4.6 * on, Y = y + p.ey * (i === 1 ? 1.2 : 0.8) + cos(late * 2) * 2.2 * on, z = p.ex * 0.4; g.lineCap = 'round'; for (const [c, w] of [[INK, 7.2], ['#5aa03a', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x * 0.7, -53); g.quadraticCurveTo(x + bend * 0.4 + z, (-53 + Y) / 2, X, Y + 4); g.stroke(); } ball(g, i, X, Y); const ga = hug ? 0.9 : a * [0.23, -0.31, 0.19][i] + i * 2.1; oval(g, X + cos(ga) * r * 0.42, Y + sin(ga) * r * 0.42, r * 0.46, r * 0.5, INK); });
    if (!hug) { g.save(); g.translate(20, -46); g.rotate(sin(a - 0.7) * 0.2 - 0.05); g.translate(-20, 46); cut(g, 'wave', 'wave'); g.restore(); g.save(); g.translate(6, -23); g.rotate(sin(a + 0.6) * 0.13); g.translate(-6, 23); cut(g, 'reach', 'reach'); g.restore(); } g.restore(); return squeeze;
  }
  let held = 0; const M = Studio.monster, calm = M && M.draw;
  if (M) M.draw = (g, add, S, t, still) => {
    if (ahead(g)) for (const f of PARTS) f(g); else if (!still && S.mode !== 'go' && part1 < PARTS.length) { slip = slip || Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); PARTS[part1++](slip); }
    if (still || S.mode !== 'go' && S.mode !== 'gone') return calm(g, add, S, t, still); const X = S.way > 0 ? 15 : W - 15, st = state(S, () => ({ p: { ex: 0, ey: 0, tail: 0, lean: 0, sq: 0 }, v: {}, x: S.x, hug: 0 })), dt = tick(st, t); st.door = num(st.door) + dt;
    if (S.mode === 'gone') return calm(g, add, S, t, still); wrap(); const hug = S.hug > 0, far = S.way > 0 ? S.x + 22 : W + 22 - S.x, b = far < 180 ? 0.35 - 0.3 * exp(-far / 26) * cos(far / 15) : 0.35; // the door is thrown back, and shivers
    add(S.y - 8, () => { g.save(); g.translate(X, S.y + 14); g.scale(S.way, 1); put(g, 'tv-frame', 0, 0, -22, -70, 44, 76, frame, 1); g.transform(b, -0.24, 0, 1, -13, 0); put(g, 'tv-dock', 13, 0, -22, -70, 44, 76, dock, 1); g.restore(); });
    if (!hug) held = 0; add(hug ? (held || S.y - 19.5) - 0.5 : S.y + 6, () => { rubber(g, S, dt); }); if (hug) add(S.y + 40, () => { const e = 0.5 - S.hug, k = abs(sin(e * TAU * 2)); g.save(); g.translate(S.x, S.y + 8 - squash(S)); g.scale(S.way, 1); g.translate(0, -28); g.rotate(-0.07 * k); g.scale(1.06 - 0.12 * k, 1 + 0.05 * k); g.translate(0, 28); put(g, 'tv-arms', 0, 0, -16, -54, 66, 54, arms, 1.1); g.restore(); });
  };
  // Whoever is hugged is picked up off the floor, squeezed, and put down.
  const squash = S => S && S.id === 'monster' && S.hug > 0 ? 7 * soft((0.5 - S.hug) / 0.14) * soft(S.hug / 0.12) : 0;
  const wrap = () => { const A = root.Antics, was = A && A.lean; if (!was || A.hugged) return; A.hugged = true; A.lean = (g, run, t, still, who) => { const S = run && run.floor && run.floor.stunt, h = still ? 0 : squash(S); if (h) { held = run.y; const k = abs(sin((0.5 - S.hug) * TAU * 2)); g.translate(0, -h); g.rotate(sin((0.5 - S.hug) * 13) * 0.09); g.scale(1 - 0.1 * k, 1 + 0.07 * k); } was(g, run, t, still, who); }; }; // antics.js loads after this file

  Studio.motion = { guard, dog, manager, rubber, puppet, goal, wish, SHOWS, FACES, SPOT, KEYS, stateOf: d => kept.get(d) || null };
  if (typeof module !== 'undefined') module.exports = Studio.motion;
})(typeof window !== 'undefined' ? window : globalThis);
