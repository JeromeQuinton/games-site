// The bidders at the Emergency Auction: four benches of three, seen from behind, and the paddles nobody can see past.
// Reads a run, never changes it. Every person, pose and row of paddles is inked once and kept (Deco.put). Heads turn right; left is the same picture turned over.
((root) => {
  const D = root.Deco, { part, stroke: L, oval, grad, put, box } = D, P = (g, d, c, marks) => part(g, d, c, marks, 0), { sin, abs, max, min, floor } = Math;
  const INK = '#1c1019', CREAM = '#fff3d6', GOLD = '#e9b94a';
  const at = (g, x, y, a, f) => { g.save(); g.translate(x, y); if (a) g.rotate(a); f(); g.restore(); };
  const dot = (g, x, y, a, b, c, e = 1.1) => { oval(g, x, y, a + e, b + e, INK); oval(g, x, y, a, b, c); };

  // Front row first. ear, hat and nose pick a shape below.
  const WHO = [
    { fur: '#dbb287', dark: '#5b4038', coat: '#b34f69', ear: 'flop', hat: 'tiara', nose: 'pug', pearls: true },
    { fur: '#a98072', dark: '#6d4c45', coat: '#55684f', ear: '', hat: 'bowler', nose: 'walrus' },
    { fur: '#efe6d8', dark: '#e2a4a0', coat: '#7d4b8a', ear: 'point', hat: 'plume', nose: 'cat' },
    { fur: '#a98559', dark: '#6b4a2c', coat: '#b87334', ear: 'tuft', hat: '', nose: 'beak', specs: true },
    { fur: '#f2dcdc', dark: '#d9b3b8', coat: '#8f3e4c', ear: 'puff', hat: 'bow', nose: 'dog' },
    { fur: '#86a75d', dark: '#55753c', coat: '#443a52', ear: '', hat: 'topper', nose: 'croc' },
    { fur: '#dc7e3d', dark: '#4a2a22', coat: '#66763f', ear: 'point', hat: 'fez', nose: 'fox' },
    { fur: '#f6ecd4', dark: '#d8c59c', coat: '#a4668f', ear: 'comb', hat: '', nose: 'beak', pearls: true },
    { fur: '#a69fae', dark: '#776f82', coat: '#c48d36', ear: 'small', hat: 'tiny', nose: 'hippo' },
    { fur: '#bfb6b0', dark: '#e8a9a3', coat: '#c4605a', ear: 'big', hat: '', nose: 'mouse', specs: true },
    { fur: '#efb3a6', dark: '#d1857b', coat: '#7b6894', ear: 'point', hat: 'bonnet', nose: 'pig' },
    { fur: '#93ae62', dark: '#637d3e', coat: '#6b4638', ear: 'eyes', hat: '', nose: 'toad', pearls: true }
  ];
  const RIM = ['#a8364a', '#2f6b5a', '#8a5a1e', '#5b3f86'];

  const EAR = {
    flop(g, w, back) { for (const k of [-1, 1]) at(g, k * 7.4, -3, k * -0.25, () => { oval(g, 0, 1.4, 3.4, 5.4, INK); oval(g, 0, 1.4, 2.5, 4.5, w.dark); }); },
    point(g, w, back) { for (const k of [-1, 1]) { P(g, `M${k * 1.6} -6 L${k * 8.4} -13.4 L${k * 8.8} -2Z`, INK); P(g, `M${k * 3.2} -6.4 L${k * 7.4} -11 L${k * 7.8} -3Z`, back ? w.fur : w.dark); } },
    tuft(g, w) { for (const k of [-1, 1]) { P(g, `M${k * 2} -6 L${k * 10} -11.6 L${k * 8.4} -1Z`, INK); P(g, `M${k * 3.4} -6 L${k * 8.4} -9.8 L${k * 7.4} -2Z`, w.dark); } },
    puff(g, w) { for (const k of [-1, 1]) dot(g, k * 8, 1, 4.2, 5, w.dark); dot(g, 0, -8, 5.8, 4.8, w.dark); },
    comb(g) { for (const [x, y] of [[-3.4, -8.4], [0, -10], [3.4, -8.4]]) dot(g, x, y, 2.3, 2.7, '#cf4034'); },
    small(g, w) { for (const k of [-1, 1]) dot(g, k * 6.6, -6.4, 2.4, 2.4, w.dark); },
    big(g, w, back) { for (const k of [-1, 1]) { dot(g, k * 8, -7, 5.4, 5.4, w.fur); if (!back) oval(g, k * 8, -6.6, 3.4, 3.6, w.dark); } },
    eyes(g, w) { for (const k of [-1, 1]) dot(g, k * 4.8, -6.6, 3.4, 3.2, w.fur); }
  };
  const HAT = {
    tiara(g) { P(g, 'M-6.4 -5 L-7 -10 L-3.4 -7.6 L0 -12.6 L3.4 -7.6 L7 -10 L6.4 -5 Q0 -7.4 -6.4 -5Z', GOLD, [['M-6.4 -5 L-7 -10 L-3.4 -7.6 L0 -12.6 L3.4 -7.6 L7 -10 L6.4 -5', INK, 1]]); oval(g, 0, -8.6, 1.2, 1.4, CREAM); },
    bowler(g) { P(g, 'M-6.6 -5.4 C-7 -14 7 -14 6.6 -5.4Z', INK); P(g, 'M-5.4 -6.4 C-5.6 -12.4 5.6 -12.4 5.4 -6.4Z', '#5a4a48'); box(g, -5.6, -8, 11.2, 2, 0.6, '#c39a56'); box(g, -10, -6.4, 20, 3, 1.5, INK); box(g, -9, -5.8, 18, 1.6, 0.8, '#6b5956'); },
    topper(g) { P(g, 'M-5.6 -5 L-6.4 -15 H6.4 L5.6 -5Z', INK); P(g, 'M-4.6 -6 L-5.2 -14 H5.2 L4.6 -6Z', '#5d5168'); box(g, -5, -8.6, 10, 2.2, 0.4, '#c94f55'); box(g, -9.4, -6.4, 18.8, 3, 1.5, INK); box(g, -8.4, -5.8, 16.8, 1.6, 0.8, '#6e617a'); },
    tiny(g) { at(g, 2, -3, 0.2, () => { g.scale(0.62, 0.62); HAT.topper(g); }); },
    fez(g) { P(g, 'M-5.8 -5 L-4.4 -13 H4.4 L5.8 -5 Q0 -3.6 -5.8 -5Z', INK); P(g, 'M-4.7 -5.8 L-3.5 -12 H3.5 L4.7 -5.8 Q0 -4.8 -4.7 -5.8Z', '#b23a3f'); L(g, 'M0 -12.4 Q5 -12.6 6.4 -7.6', GOLD, 1.4); },
    plume(g) { L(g, 'M3 -7 Q12 -11 11 -2', INK, 5); L(g, 'M3 -7 Q12 -11 11 -2', '#f0c0cb', 3); P(g, 'M-7 -5 C-6 -11.4 6 -11.4 7 -5Z', INK); P(g, 'M-5.8 -5.8 C-5 -10.2 5 -10.2 5.8 -5.8Z', '#9b62a8'); box(g, -9, -6.6, 18, 3, 1.5, INK); box(g, -8, -6, 16, 1.7, 0.8, '#b57cc2'); },
    bow(g) { for (const k of [-1, 1]) { P(g, `M0 -9 L${k * 6.4} -13 V-5.4Z`, INK); P(g, `M${k * 1.4} -9.1 L${k * 5.4} -11.4 V-7Z`, '#d6545e'); } dot(g, 0, -9.1, 1.4, 1.5, '#f08a8c', 0.7); },
    bonnet(g) { P(g, 'M-9.4 -1 C-10.4 -12.6 10.4 -12.6 9.4 -1 Q0 -8.6 -9.4 -1Z', INK); P(g, 'M-8.2 -3 C-8.4 -11 8.4 -11 8.2 -3 Q0 -9 -8.2 -3Z', '#f4e3b4'); oval(g, 5, -8.2, 1.9, 1.9, '#d6545e'); }
  };
  // The face. s: seen from the side, turned right. gasp: eyes wide, mouth open.
  function face(g, w, s, gasp) {
    const c = s ? 5.6 : 0, n = w.nose, X = s ? [3] : [-3.5, 3.5], ey = n === 'toad' ? -6.6 : -1.4, mouth = (y, c2 = c) => gasp ? (oval(g, c2, y + 1, 2.1, 2.7, INK), oval(g, c2, y + 1.8, 1.1, 1.2, '#c4545a')) : L(g, `M${c2 - 2} ${y} q2 1.6 4 0`, INK, 1.1);
    if (n === 'croc') { if (s) { P(g, 'M3 -1 L15 1 Q17 3 15 5.6 L3 6.6Z', INK); P(g, 'M3 0.2 L14.4 2 Q15.4 3.2 14.2 4.4 L3 5.4Z', w.fur); L(g, 'M6 4.2 l1.4 -1.4 l1.4 1.4 l1.4 -1.4 l1.4 1.4 l1.4 -1.4', CREAM, 1); oval(g, 14, 2, 0.8, 0.7, INK); if (gasp) oval(g, 6, 7, 2.2, 2.2, INK); } else { dot(g, 0, 4, 5.4, 4.4, w.fur); for (const k of [-1, 1]) oval(g, k * 2, 1.8, 0.8, 0.8, INK); mouth(5); } }
    else if (n === 'hippo' || n === 'pig') { dot(g, c, 3, n === 'pig' ? 3.8 : 6, n === 'pig' ? 3 : 4, n === 'pig' ? w.dark : '#beb6c4', 0.9); for (const k of [-1, 1]) oval(g, c + k * (n === 'pig' ? 1.4 : 2.6), 2.2, 0.8, 1, INK); mouth(n === 'pig' ? 6.4 : 5); }
    else if (n === 'beak') { if (gasp) oval(g, c, 5, 2.4, 2.8, INK); P(g, s ? 'M5 -1 L13 2.4 L5 5Z' : 'M-3 0 H3 L0 5.4Z', INK); P(g, s ? 'M5.6 0.4 L10.8 2.4 L5.6 3.8Z' : 'M-1.7 0.9 H1.7 L0 3.8Z', '#f0b03c'); }
    else if (n === 'toad') { L(g, gasp ? 'M0 0' : s ? 'M1 3 Q6 4.4 8 1.6' : 'M-6 2 Q0 5 6 2', INK, 1.3); if (gasp) mouth(3, s ? 5 : 0); }
    else if (n === 'walrus') { mouth(6, s ? 5 : 0); for (const k of s ? [1] : [-1, 1]) { P(g, `M${c + k * 1} 4 h${k * 2.8} l${k * -0.6} 7Z`, INK); P(g, `M${c + k * 1.6} 4 h${k * 1.6} l${k * -0.4} 5.4Z`, CREAM); } for (const k of [-1, 1]) dot(g, c + k * 2.7, 3, 3, 2.4, '#d2ab96', 0.8); oval(g, c, 0.8, 1.7, 1.2, INK); }
    else { const long = n === 'fox' || n === 'mouse' || n === 'dog', pale = n === 'pug' ? w.dark : n === 'fox' ? CREAM : '#ffffff'; if (s && long) { P(g, 'M3 -1 Q9 0 13 2.6 Q9 6.4 3 6Z', INK); P(g, 'M3 0.2 Q8 1 11.6 2.8 Q8 5.2 3 4.8Z', pale); oval(g, 12, 2.4, 1.5, 1.3, INK); if (gasp) mouth(5.4, 5); } else { oval(g, c, 3, n === 'pug' ? 4.8 : 4, 3.2, pale); oval(g, c, 1.2, 1.6, 1.1, INK); mouth(4, c); } }
    for (const x of X) { const u = n === 'toad' ? (s ? 4.8 : x * 1.37) : x; if (gasp) { dot(g, u, ey, 2.7, 3, '#ffffff', 0.8); oval(g, u + (s ? 0.8 : 0), ey + 0.3, 1.1, 1.3, INK); } else { oval(g, u, ey, 1.3, 1.6, INK); L(g, `M${u - 2} ${ey - 2.6} h4`, INK, 1); } if (w.specs) { g.strokeStyle = GOLD; g.lineWidth = 1.2; g.beginPath(); g.arc(u, ey, 3.5, 0, 7); g.stroke(); } }
  }
  function head(g, w, view, gasp) {
    const back = view === 'back', s = view === 'side'; if (w.ear) at(g, s ? -1.6 : 0, 0, 0, () => EAR[w.ear](g, w, back)); dot(g, 0, 0, 8.4, 7.8, w.fur);
    P(g, 'M-7.4 -1 C-7 -6.4 -3 -7.6 0 -7.4 C-3.6 -5.6 -5.4 -3.4 -5.6 0.6Z', '#ffffff55');
    if (back) { if (w.nose === 'croc') L(g, 'M0 -5 V6', w.dark, 2.6); } else face(g, w, s, gasp);
    if (w.hat) at(g, s ? -0.8 : 0, 0, s ? 0.06 : 0, () => HAT[w.hat](g));
  }
  const arm = (g, w, d, x, y) => { L(g, d, INK, 7.4); L(g, d, w.coat, 5.2); dot(g, x, y, 2.9, 2.9, w.fur); };
  function body(g, w, front, tall = 0) {
    const d = `M-9 2 C-11 -9 -8 -16.6 0 -16.6 C8 -16.6 11 -9 9 2 V${tall} H-9Z`; P(g, d, INK); at(g, 0, 0, 0, () => P(g, `M-7.8 ${1 + tall} C-9.6 -9 -7 -15.4 0 -15.4 C7 -15.4 9.6 -9 7.8 ${1 + tall}Z`, w.coat, [['M-6 -8 C-5.6 -12 -4 -14 -1 -14.4', '#ffffff50', 1.8]]));
    if (front) { P(g, `M-3.4 -15 L0 -5 L3.4 -15Z`, CREAM); dot(g, 0, -11.6, 1.5, 1.4, '#d0474f', 0.6); } else { L(g, `M0 -13 V${tall}`, '#0000003a', 1.2); L(g, 'M-4.6 -14.4 Q0 -11.8 4.6 -14.4', w.pearls ? CREAM : '#0000004a', w.pearls ? 2.2 : 1.6); }
  }

  // 0,0 is the middle of the seat. Everybody sits low.
  const HY = -22, POSE = {
    sit(g, w, v) { body(g, w); at(g, 0, HY, 0, () => head(g, w, v)); },
    // One arm up to a paddle; the paddles are drawn after, in front of the lot of them.
    up(g, w, v) { arm(g, w, 'M7 -11 L9.6 -26', 9.6, -29); body(g, w, v === 'front'); at(g, -1, HY, -0.05, () => head(g, w, v, v !== 'back')); },
    clap(g, w, v, n) { for (const k of [-1, 1]) arm(g, w, `M${k * 6} -12 Q${k * 14} -20 ${k * (n ? 3 : 10)} -34`, k * (n ? 2.6 : 9.6), n ? -37 : -36); if (n) L(g, 'M-7 -41 l-3 -3 M7 -41 l3 -3 M0 -43 v-3.6', CREAM, 1.6); body(g, w); at(g, 0, HY, 0, () => head(g, w, v)); },
    cheeks(g, w, v) { const b = v === 'back', arms = () => { for (const k of v === 'side' ? [1] : [-1, 1]) arm(g, w, v === 'side' ? 'M-1 -10 Q3 -9 0.6 -16' : `M${k * 7} -10 Q${k * 15} -12 ${k * 9} -18`, v === 'side' ? 0 : k * 8, -19); }; if (b) arms(); body(g, w, v === 'front'); at(g, 0, HY - 1, 0, () => head(g, w, v, true)); if (!b) arms(); },
    // On their feet, on the bench, arms everywhere.
    panic(g, w, v, n) { for (const k of [-1, 1]) arm(g, w, `M${k * 7} -20 Q${k * 13} -24 ${k * (k > 0 === !!n ? 14 : 9)} ${k > 0 === !!n ? -31 : -40}`, k * (k > 0 === !!n ? 14.4 : 8.6), k > 0 === !!n ? -34 : -43); at(g, 0, -8, 0, () => body(g, w, true, 8)); at(g, 0, HY - 9, n ? 0.12 : -0.12, () => head(g, w, 'front', true)); },
    // Behind the bench, with only eyes and hat over the top. The bench is drawn after.
    hide(g, w) { at(g, 0, -13.5, 0, () => head(g, w, 'front', true)); }
  };
  const show = (g, id, pose, view = 'back', n = 0) => put(g, `sale-who${id}${pose}${view}${n}`, 0, 0, -21, -54, 42, 62, k => POSE[pose](k, WHO[id], view, n), 1);

  // The bench: gilt legs, a low buttoned back, nothing to hide a guard's torch.
  const bench = (g, row) => put(g, 'sale-bench' + row, 0, 0, -40, -20, 80, 26, k => {
    for (const x of [-31, 31]) { box(k, x - 3, -5, 6, 6.6, 1.4, INK); box(k, x - 1.8, -5, 3.6, 5.4, 1, GOLD); }
    box(k, -36, -13, 72, 11, 4, INK); k.fillStyle = grad(k, 0, -12, 0, -3, RIM[row], RIM[row], '#2a1420'); k.beginPath(); k.roundRect(-34.8, -11.8, 69.6, 8.6, 3); k.fill(); L(k, 'M-32 -11.4 H32', GOLD, 1.5); for (let x = -28; x <= 28; x += 8) oval(k, x, -7.2, 1, 1, '#ffe6a4');
    for (const s of [-1, 1]) dot(k, s * 34.4, -11, 2.6, 2.6, GOLD);
  }, 0.8);
  const grips = (g, id) => put(g, 'sale-grip' + id, 0, 0, -12, -18, 24, 10, k => { for (const s of [-1, 1]) dot(k, s * 7.4, -12.4, 2.6, 2.2, WHO[id].fur); }, 0.6);

  // Numbers, drawn, so they never wait for a typeface. Each about 5 wide and 9 high.
  const DIGIT = ['M0 -4 Q0 -4.5 2.5 -4.5 Q5 -4.5 5 0 Q5 4.5 2.5 4.5 Q0 4.5 0 0Z', 'M0.8 -2.8 L2.8 -4.5 V4.5', 'M0.2 -2.6 Q0.6 -4.5 2.6 -4.5 Q5 -4.4 4.8 -2 Q4.6 -0.4 0 4.5 H5', 'M0.2 -4.5 H4.8 L2.2 -1 Q5 -0.8 5 1.8 Q5 4.5 2.4 4.5 Q0.6 4.5 0 3.2', 'M3.8 4.5 V-4.5 L0 1.8 H5', 'M4.6 -4.5 H0.6 L0.4 -0.6 Q5 -1.6 5 1.8 Q5 4.5 2.4 4.5 Q0.6 4.5 0 3.4', 'M4.4 -4.5 Q0 -3 0 1.6 Q0 4.5 2.5 4.5 Q5 4.5 5 1.8 Q5 -0.6 2.6 -0.6 Q0.6 -0.6 0 1.4', 'M0 -4.5 H5 L1.8 4.5'];
  const NUMBERS = [[12, 7, 31], [24, 53, 6], [17, 40, 65], [36, 2, 71]];
  function paddle(g, row, n, long) {
    if (long) { box(g, -3, 10, 6, 14, 2, INK); box(g, -1.8, 10, 3.6, 12.8, 1.4, '#b98145'); } oval(g, 0, 0, 14.6, 14.6, INK); oval(g, 0, 0, 13.4, 13.4, RIM[row]); oval(g, 0, 0, 10.8, 10.8, CREAM);
    const s = String(n); g.lineCap = g.lineJoin = 'round'; [...s].forEach((c, i) => at(g, (i - (s.length - 1) / 2) * 7.4 - 2.6, 0, 0, () => L(g, DIGIT[+c], INK, 2.2)));
  }
  // mode 1: all three high, one solid screen 72 wide. mode 0: half up, tilted, peeping over shoulders.
  const wall = (g, row) => put(g, 'sale-wall' + row, 0, 0, -40, -18, 80, 46, k => { for (const i of [0, 2, 1]) at(k, (i - 1) * 21, i === 1 ? 1 : 0, 0, () => { k.scale(1.07, 1.07); paddle(k, row, NUMBERS[row][i]); }); }, 1.2);
  const single = (g, row, i) => put(g, `sale-paddle${row}${i}`, 0, 0, -17, -17, 34, 44, k => paddle(k, row, NUMBERS[row][i], true), 1);

  function all(g) {
    for (let id = 0; id < 12; id++) { for (const v of ['back', 'side']) { show(g, id, 'sit', v); show(g, id, 'cheeks', v); } show(g, id, 'cheeks', 'front'); show(g, id, 'up'); show(g, id, 'up', 'front'); for (const n of [0, 1]) { show(g, id, 'clap', 'back', n); show(g, id, 'panic', 'front', n); } show(g, id, 'hide'); grips(g, id); }
    for (let r = 0; r < 4; r++) { bench(g, r); wall(g, r); for (let i = 0; i < 3; i++) single(g, r, i); }
  }
  function base(k, F) { for (const r of F.sale.rows) { k.save(); k.globalAlpha = 0.34; oval(k, r.x, r.y + 13, 41, 7, '#000000'); k.restore(); } }
  function under(g) { if (g.canvas.width === 1) all(g); } // the floor is being painted ahead: have everybody ready

  function row(g, run, S, r, t, still) {
    const y = r.block.y + r.block.h, lot = S.lots[S.i], up = r.mode === 'up', ph = S.phase, live = lot && (ph === 'call' || ph === 'bid' || ph === 'once' || ph === 'twice');
    // How high the paddles are, 0 to 1: up at once, down in the last fifth of a second.
    const lift = !up ? 0 : still ? 1 : min(1, r.t / 0.1, max(0, (1 - r.k) * 11.5));
    const dx = run.x - r.x, thief = run.y > r.y + 14 && abs(dx) < 90 ? 'front' : abs(dx) > 30 ? 'side' : run.y > r.y ? 'front' : 'back';
    g.save(); g.translate(r.x, y);
    if (r.mode === 'warn') for (let i = 0; i < 3; i++) at(g, (i - 1) * 22 + 8, -43 + (still ? 0 : sin(t * 22 + i * 2) * 1.4), 0.22 + (still ? 0 : sin(t * 16 + i) * 0.07), () => { g.scale(0.84, 0.84); single(g, r.n, i); });
    for (let i = 0; i < 3; i++) {
      const id = r.n * 3 + i, px = (i - 1) * 22, look = still ? 0 : t * 0.55 + id * 0.37; let pose = 'sit', view = 'back', n = 0, left = false, dy = 0;
      const turn = x => { const d = x - r.x - px; left = d < 0; };
      if (up) { pose = 'up'; if (ph === 'snatched' && thief === 'front') view = 'front'; }
      else if (r.mode === 'warn') pose = 'up';
      else if (ph === 'snatched') { pose = 'cheeks'; view = thief; if (view === 'side') turn(run.x); }
      else if (ph === 'over') { pose = (id * 5) % 4 === 3 ? 'hide' : 'panic'; n = still ? id % 2 : floor(t * 4 + id * 0.5) % 2; }
      else if (ph === 'lights') { pose = 'hide'; if (!still) dy = max(0, sin(t * 1.7 + id * 2.1)) * 3; }
      else if (ph === 'sold' && id % 3 !== 1) { pose = 'clap'; n = still ? 1 : floor(t * 6 + id * 0.4) % 2; }
      else if (live && abs(lot.x - r.x) > 30 && (ph === 'call' || look % 1 < 0.6)) { view = 'side'; turn(lot.x); }
      else if (ph === 'doors' && id % 3 !== 1) { view = 'side'; left = id % 3 === 2; } // a word with the neighbour
      g.save(); g.translate(px, -5 + dy); if (left) g.scale(-1, 1); show(g, id, pose, pose === 'panic' ? 'front' : pose === 'hide' ? 'back' : view, n); g.restore();
    }
    bench(g, r.n);
    if (!up && (ph === 'over' || ph === 'lights')) for (let i = 0; i < 3; i++) { const id = r.n * 3 + i; if (ph === 'lights' || (id * 5) % 4 === 3) { g.save(); g.translate((i - 1) * 22, 0); grips(g, id); g.restore(); } }
    if (up) { // when the thief is close behind, they can still be made out
      const near = max(0, 1 - max(0, abs(dx) - 34) / 16) * max(0, 1 - max(0, abs(y - 40 - run.y) - 24) / 12); g.globalAlpha = 1 - 0.45 * near; g.translate(0, -30 - 18 * lift); wall(g, r.n);
    }
    g.restore();
  }
  function draw(g, add, run, t, still) { const S = run.floor.sale; for (const r of S.rows) add(r.block.y + r.block.h, () => row(g, run, S, r, t, still)); }
  root.AuctionBidders = { show, wall, bench, row, WHO };
  root.SaleArt.push({ base, under, draw });
})(globalThis);
