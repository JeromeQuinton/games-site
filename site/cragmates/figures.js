// The mates and their statues, copied from the Cragmates climbing game, plus seven who are new here: Toll, Cinder, Twine, Thrum, Lob, Marl and Glimmer.
// Figures are drawn with y down, feet at 0, facing right.
(function (root) {
const TAU = Math.PI * 2;
const LOOKS = [{ name: 'Tuff', what: 'moss golem' }, { name: 'Fern', what: 'overgrown knight' }, { name: 'Pebble', what: 'stone hare' }, { name: 'Pip', what: 'flowerpot robot' }, { name: 'Toll', what: 'temple bell' }, { name: 'Cinder', what: 'fire bowl' }, { name: 'Twine', what: 'rope spool' }, { name: 'Thrum', what: 'drum' }, { name: 'Lob', what: 'frog idol' }, { name: 'Marl', what: 'stone armadillo' }, { name: 'Glimmer', what: 'lantern owl' }];
// Named colours for each climber, then the stone version that replaces them.
const LIVE = [
  { a: '#8a8f86', b: '#666c66', c: '#a9aea2', moss: '#8ec63f', moss2: '#5f9a2e', dark: '#2b332f', eye: '#ffc64a', pop: '#ff9db0' },
  { a: '#b9c4cc', b: '#7f8d99', c: '#e2e9ec', moss: '#7fbf3f', moss2: '#4d8a35', dark: '#26303a', eye: '#a8ffd8', pop: '#e9b949' },
  { a: '#d9d2e0', b: '#aaa0b8', c: '#f4eff6', moss: '#9bcf52', moss2: '#6aa53a', dark: '#2f2740', eye: '#2f2740', pop: '#ff8fb1' },
  { a: '#d9774a', b: '#a9522f', c: '#f0a077', moss: '#7cc04a', moss2: '#4f9440', dark: '#33272a', eye: '#4fe3f0', pop: '#ffe06b' },
  { a: '#e0a43a', b: '#a86f22', c: '#ffd77a', moss: '#7cc04a', moss2: '#4f9440', dark: '#3a2616', eye: '#fff3c4', pop: '#59d9c4' },
  { a: '#8d5a86', b: '#643d62', c: '#c487b4', moss: '#ffb03b', moss2: '#ff6b2e', dark: '#33182f', eye: '#ffe27a', pop: '#fff3b0' },
  { a: '#35b39c', b: '#1f7f74', c: '#8fe6cf', moss: '#ffb8d2', moss2: '#e8719d', dark: '#12403f', eye: '#fff3c4', pop: '#ffd23f' },
  { a: '#e0483f', b: '#a32a34', c: '#ffe9c2', moss: '#ffc14a', moss2: '#d98a1f', dark: '#421521', eye: '#ffe9c2', pop: '#59d9c4' },
  { a: '#4b86e0', b: '#2f5aa8', c: '#a9d0ff', moss: '#a4e04a', moss2: '#5fae38', dark: '#182c55', eye: '#ffd23f', pop: '#ff9db0' },
  { a: '#e56fa8', b: '#ab4179', c: '#ffb3d0', moss: '#ffe3c4', moss2: '#e8b890', dark: '#4a1738', eye: '#4a1738', pop: '#fff0dc' },
  { a: '#3f4fb8', b: '#28337f', c: '#7f8ff0', moss: '#ffe45c', moss2: '#ffb52e', dark: '#161c4a', eye: '#fff6b0', pop: '#fffbd6' }];
const STONES = {
  other: { a: '#b7baa8', b: '#868b7c', c: '#d3d5c5', moss: '#8aa566', moss2: '#6a854f', dark: '#4a5047', eye: '#4a5047', pop: '#cfd2c2', cap: '#e0e2d2' },
  me: { a: '#dcc8a4', b: '#a58d69', c: '#f0e0c2', moss: '#a3b06a', moss2: '#7f8c4e', dark: '#5d4a35', eye: '#5d4a35', pop: '#f0e0c2', cap: '#fff0cf' },
  computer: { a: '#8fb4d8', b: '#5f86ae', c: '#bcd8f0', moss: '#7fb0c8', moss2: '#5c8dab', dark: '#2f4d6e', eye: '#2f4d6e', pop: '#dff0ff', cap: '#dff0ff' }
};
STONES.turning = STONES.me;
// Looks for the player's own stone. They change nothing but the colours.
const STYLES = { plain: STONES.me,
  jade: { a: '#5fc79a', b: '#2f8f6c', c: '#a8f0cc', moss: '#ffd98a', moss2: '#d9a94a', dark: '#14503c', eye: '#14503c', pop: '#d6ffe9', cap: '#d6ffe9' },
  night: { a: '#7f86d8', b: '#4f55a6', c: '#bfc6ff', moss: '#8ff0ff', moss2: '#54b8d6', dark: '#23265c', eye: '#23265c', pop: '#e4e8ff', cap: '#e4e8ff' },
  gold: { a: '#f2b42e', b: '#b87412', c: '#ffe07a', moss: '#fff3c4', moss2: '#ffd98a', dark: '#6b3d00', eye: '#6b3d00', pop: '#fff3c4', cap: '#fff0a8' } };

// Shapes are drawn twice: once as a dark outline, once filled. It keeps figures readable on any background.
let g, line = false, ink = '#1b2422';
const put = c => { if (line) { g.strokeStyle = ink; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); } else { g.fillStyle = c; g.fill(); } };
const oval = (x, y, rx, ry, c, turn = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); put(c); };
const slab = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); put(c); };
const poly = (p, c) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); put(c); };
const wire = (x0, y0, x1, y1, w, c) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineCap = 'round'; g.strokeStyle = line ? ink : c; g.lineWidth = line ? w + 3 : w; g.stroke(); };
const leaf = (x, y, len, w, turn, c) => { g.save(); g.translate(x, y); g.rotate(turn); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -len * .5, 0, -len); g.quadraticCurveTo(-w, -len * .5, 0, 0); put(c); g.restore(); };
const detail = f => { if (!line) f(); };
function daisy(x, y, r, c, heart) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .3; oval(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, r * .55, r * .55, c); } detail(() => oval(x, y, r * .45, r * .45, heart)); }
function eye(x, y, r, c, shut, p) {
  detail(() => {
    if (shut) { g.beginPath(); g.arc(x, y - r * .4, r, .3, Math.PI - .3); g.strokeStyle = p.dark; g.lineWidth = 1.4; g.stroke(); }
    else { oval(x, y, r, r * 1.15, c); oval(x + r * .3, y - r * .4, r * .35, r * .35, '#fff'); }
  });
}

// s: walk (radians), go (0 to 1), rise (vertical speed, -1 falling to 1 rising), air, blink, sway
const FIG = [
  (p, s) => { // golem: heavy, sways from foot to foot
    const w = Math.sin(s.walk) * s.go, tip = w * .07, arm = s.air ? -9 : 0;
    oval(-17, -13 + arm + w * 4, 6, 7.5, p.b);
    slab(-12, -9 - Math.max(0, w) * 5, 10, 9, 3.5, p.b); slab(2, -9 - Math.max(0, -w) * 5, 10, 9, 3.5, p.b);
    g.save(); g.rotate(tip); g.translate(0, s.air ? -s.rise * 2 : Math.sin(s.sway) * .5);
    wire(-2, -38, -1 - s.rise * 2, -46, 2, p.moss2); leaf(-1 - s.rise * 2, -44, 9, 4, -1 - s.rise * .4, p.moss); leaf(-1 - s.rise * 2, -44, 9, 4, .9 + s.rise * .4, p.moss);
    oval(0, -21, 17, 15.5, p.a); detail(() => { oval(-6, -14, 7, 4, p.b, .3); });
    oval(-9, -31, 9, 6, p.moss2, -.4); oval(3, -34, 12, 6.5, p.moss, .1); oval(12, -29, 6, 4.5, p.moss, .6);
    detail(() => { oval(6, -21, 10, 7, p.dark); }); eye(2, -21, 2.6, p.eye, s.blink, { dark: p.eye }); eye(10.5, -21, 2.6, p.eye, s.blink, { dark: p.eye });
    detail(() => oval(-10, -33, 2, 2, p.pop));
    g.restore();
    oval(16, -12 + arm - w * 4, 6.5, 8, p.c);
  },
  (p, s) => { // knight: upright, quick thin-legged march
    const w = Math.sin(s.walk) * s.go * 6;
    leaf(-5, -24, 21 + s.go * 3, 9, Math.PI + .5 + s.go * .5 + (s.air ? s.rise * -.5 : 0) + Math.sin(s.sway) * .05, p.moss2);
    if (s.air) { wire(-4, -11, -8, -4 - s.rise * 2, 3.4, p.b); wire(4, -11, 8, -3 + s.rise * 2, 3.4, p.b); }
    else { wire(-4, -11, -4 + w, -2, 3.4, p.b); wire(4, -11, 4 - w, -2, 3.4, p.b); slab(-7 + w, -4, 8, 4, 2, p.b); slab(1 - w, -4, 8, 4, 2, p.b); }
    slab(-9, -25, 18, 15, 5, p.a); detail(() => { slab(-9, -15, 18, 3, 1, p.b); });
    oval(-10, -22, 5, 5, p.moss);
    const bob = s.air ? -s.rise : Math.abs(Math.sin(s.walk)) * s.go * -1.5; g.save(); g.translate(0, bob);
    for (const [a, l] of [[-1.35, 13], [-.95, 16], [-.5, 14]]) leaf(-3, -42, l, 5, a - s.go * .2 - s.rise * .2, a === -.95 ? p.moss : p.moss2);
    g.beginPath(); g.moveTo(-10, -24); g.lineTo(-10, -37); g.quadraticCurveTo(-9, -46, 1, -46); g.quadraticCurveTo(11, -46, 11, -36); g.lineTo(9, -24); g.closePath(); put(p.a);
    detail(() => { g.beginPath(); g.moveTo(-10, -24); g.lineTo(-10, -37); g.quadraticCurveTo(-9, -45, -4, -46); g.lineTo(-5, -24); g.fillStyle = p.b; g.fill(); slab(-3, -38, 14, 6, 2, p.dark); slab(3, -30, 6, 1.6, .8, p.b); slab(3, -27, 6, 1.6, .8, p.b); });
    eye(1.5, -35, 1.9, p.eye, s.blink, { dark: p.eye }); eye(7.5, -35, 1.9, p.eye, s.blink, { dark: p.eye });
    g.restore();
    oval(11, -17 - (s.air ? 5 : 0), 6.5, 7.5, p.c); detail(() => { leaf(11, -12.5 - (s.air ? 5 : 0), 9, 3.4, 0, p.moss2); });
  },
  (p, s) => { // hare: low and long, bounds along
    const hop = s.air ? 0 : Math.abs(Math.sin(s.walk * .8)) * s.go * 6, lean = s.air ? -s.rise * .35 : -hop * .02, reach = s.air ? 5 : hop;
    g.save(); g.translate(0, -hop); g.rotate(lean);
    oval(-17, -15, 5, 5, p.moss); oval(-14, -18, 3.5, 3.5, p.moss2);
    slab(-15 - reach, -5, 13, 5, 2.5, p.b); slab(6 + reach, -9, 5, 9, 2.5, p.b);
    oval(-2, -14, 14, 9.5, p.a, -.18); oval(-8, -12, 8, 8, p.c);
    detail(() => { oval(-3, -21, 8, 3, p.moss, -.15); });
    const back = -.35 - s.go * .6 - (s.air ? s.rise * .5 : 0) + Math.sin(s.sway) * .05;
    for (const [x, d, c] of [[6, -.28, p.b], [10, 0, p.a]]) { g.save(); g.translate(x, -28); g.rotate(back + d); oval(0, -10, 4, 11.5, c); detail(() => oval(.6, -9, 1.8, 7.5, p.pop)); g.restore(); }
    oval(10, -23, 9, 8.2, p.a); oval(15, -20, 4.5, 3.8, p.c);
    detail(() => { oval(18, -21.5, 1.5, 1.2, p.pop); }); eye(11, -24, 2.5, p.eye, s.blink, p);
    daisy(4, -29, 3, p.c === '#f4eff6' ? '#fff' : p.c, p.pop);
    g.restore();
  },
  (p, s) => { // robot: rolls on one wheel, flowers trail behind
    const roll = s.walk * .8, lean = s.go * .12 + (s.air ? -s.rise * .08 : 0), sw = Math.sin(s.sway) * .06 - s.go * .22 - (s.air ? s.rise * .12 : 0);
    oval(0, -7, 7.5, 7.5, p.dark); detail(() => { oval(0, -7, 4.6, 4.6, p.b); for (let i = 0; i < 3; i++) wire(Math.cos(roll + i * 2.09) * 4.5, -7 + Math.sin(roll + i * 2.09) * 4.5, 0, -7, 1.3, p.dark); });
    g.save(); g.translate(0, -8); g.rotate(lean); g.translate(0, 8);
    wire(-12, -22, -18, s.air ? -29 : -15, 3, p.dark); oval(-18, s.air ? -30 : -14, 3.4, 3.4, p.b);
    for (const [x, len, c, r] of [[-8, 13, p.pop, 4.4], [8, 12, '#ff9db0', 4.2], [0, 18, '#fff', 5]]) { g.save(); g.translate(x, -31); g.rotate(sw * (1 + len / 30) + x * .025); wire(0, 0, 0, -len, 2, p.moss2); leaf(0, -len * .35, 8, 3.5, x < 0 ? -1.1 : 1.1, p.moss); daisy(0, -len, r, p.cap ? p.c : c, p.cap ? p.b : '#e58a2b'); g.restore(); }
    poly([[-13, -30], [13, -30], [9.5, -11], [-9.5, -11]], p.a); detail(() => poly([[-13, -30], [-7, -30], [-5, -11], [-9.5, -11]], p.b));
    slab(-15.5, -33, 31, 6.5, 3, p.c); oval(-9, -34, 5, 3, p.moss); oval(7, -34, 6, 3, p.moss);
    detail(() => { oval(4, -20, 7.4, 7.4, p.dark); oval(4, -20, 5.8, 5.8, p.cap ? p.a : '#12343b'); }); eye(4.5, -20, 3.6, p.eye, s.blink, p.cap ? p : { dark: p.eye });
    wire(12, -21, 18, s.air ? -30 : -16, 3, p.dark); oval(18.5, s.air ? -31 : -15, 3.4, 3.4, p.b);
    g.restore();
  },
  (p, s) => { // bell: swings its whole body when it rings
    slab(-9, -5, 8, 5, 2, p.b); slab(1, -5, 8, 5, 2, p.b);
    g.save(); g.translate(0, -40); g.rotate(Math.sin(s.walk) * s.go * .35); g.translate(0, 40);
    oval(Math.sin(s.walk) * s.go * -6, -7, 5, 5, p.dark); oval(0, -44, 5, 4.5, p.b);
    g.beginPath(); g.moveTo(-17, -8); g.quadraticCurveTo(-11, -14, -11, -27); g.quadraticCurveTo(-10, -42, 0, -42); g.quadraticCurveTo(10, -42, 11, -27); g.quadraticCurveTo(11, -14, 17, -8); g.closePath(); put(p.a);
    detail(() => { g.beginPath(); g.moveTo(-17, -8); g.quadraticCurveTo(-11, -14, -11, -27); g.quadraticCurveTo(-10, -42, -3, -42); g.quadraticCurveTo(-7, -30, -7, -8); g.fillStyle = p.b; g.fill(); slab(-13, -16, 26, 2.5, 1, p.pop); oval(3, -25, 7.5, 5.5, p.dark); });
    slab(-18, -10, 36, 4.5, 2, p.c); eye(0, -25, 2.1, p.eye, s.blink, { dark: p.eye }); eye(6.5, -25, 2.1, p.eye, s.blink, { dark: p.eye }); oval(-7, -38, 6, 3.4, p.moss, -.5);
    g.restore();
  },
  (p, s) => { // fire bowl: three stubby legs and a flame that leans as it moves
    const w = Math.sin(s.walk) * s.go * 3, f = Math.sin(s.sway * 3) * .12, hot = !p.cap, up = 1 + Math.sin(s.sway * 5) * .06 + s.rise * .2;
    slab(-13, -8, 7, 8, 3, p.b); slab(6, -8, 7, 8, 3, p.b); slab(-3.5, -6, 7, 6, 3, p.b);
    if (hot) { leaf(-8, -24, 17 * up, 8, -.35 + f, p.moss2); leaf(8, -24, 18 * up, 8, .35 + f, p.moss2); leaf(0, -23, 29 * up, 13, f, p.moss2); detail(() => { leaf(0, -23, 20 * up, 9, f, p.moss); leaf(0, -23, 11 * up, 6, f, p.pop); }); }
    g.save(); g.translate(w, 0); g.beginPath(); g.moveTo(-17, -25); g.lineTo(17, -25); g.quadraticCurveTo(16, -6, 0, -5); g.quadraticCurveTo(-16, -6, -17, -25); g.closePath(); put(p.a);
    detail(() => { g.beginPath(); g.moveTo(-17, -25); g.lineTo(-8, -25); g.quadraticCurveTo(-9, -10, 0, -5); g.quadraticCurveTo(-16, -6, -17, -25); g.fillStyle = p.b; g.fill(); oval(3, -16, 9, 6, p.dark); });
    slab(-19, -28, 38, 5.5, 2.5, p.c); eye(-.5, -16, 2.4, p.eye, s.blink, { dark: p.eye }); eye(7, -16, 2.4, p.eye, s.blink, { dark: p.eye }); g.restore();
  },
  (p, s) => { // spool: a fat ball of rope on a wooden reel, one hand swinging a loop
    const w = Math.sin(s.walk) * s.go * 3, a = s.sway * 1.6, k = s.rise;
    slab(-10, -5, 8, 5, 2, p.b); slab(3, -5, 8, 5, 2, p.b); slab(-15, -10, 30, 5.5, 2.5, p.moss2);
    const hx = 17 + k * 11, hy = -31 - k * 3; wire(11, -20, hx, hy, 3.4, p.c);
    g.save(); g.translate(hx, hy - 7); g.rotate(Math.sin(a) * .35); for (const c of line ? [ink] : [p.c]) { g.beginPath(); g.ellipse(0, 0, 9 + k * 4, 6, 0, 0, TAU); g.strokeStyle = c; g.lineWidth = line ? 6 : 3; g.stroke(); } g.restore();
    oval(w, -22, 16.5, 14, p.a); detail(() => { for (const [y, h] of [[-31, 3], [-26, 5], [-20, 5.5], [-14, 4]]) { g.beginPath(); g.ellipse(w, y, 15.5 * Math.sqrt(Math.max(.1, 1 - ((y + 22) / 14.5) ** 2)), h, -.12, .15, Math.PI - .15); g.strokeStyle = p.b; g.lineWidth = 2; g.stroke(); } });
    slab(-14 + w, -39, 28, 5.5, 2.5, p.moss2); oval(-6 + w, -41, 5, 4, p.moss); oval(4 + w, -42, 6, 4.4, p.moss);
    wire(-14, -20, -19, -13, 3.4, p.c); detail(() => oval(3 + w, -23, 9.5, 6.4, p.dark)); eye(-.5 + w, -23, 2.5, p.eye, s.blink, { dark: p.eye }); eye(7 + w, -23, 2.5, p.eye, s.blink, { dark: p.eye });
  },
  (p, s) => { // drum: beats its own skin with two sticks
    const hit = s.rise * 9, b = Math.sin(s.sway * 2) * 1.2;
    slab(-11, -5, 8, 5, 2, p.b); slab(3, -5, 8, 5, 2, p.b);
    poly([[-17, -32], [17, -32], [13, -5], [-13, -5]], p.a);
    detail(() => { poly([[-17, -32], [-9, -32], [-7, -5], [-13, -5]], p.b); for (let i = 0; i < 4; i++) { wire(-15 + i * 8, -29, -11.5 + i * 7.4, -8, 1.8, p.moss); wire(-7.5 + i * 7.6, -29, -11.5 + i * 7.4, -8, 1.8, p.moss); } oval(2, -17, 9.5, 6.6, p.dark); });
    slab(-15, -9, 30, 4.5, 2, p.moss); oval(0, -33, 18.5, 6.5, p.moss2); oval(0, -34.5, 16, 5, p.c); detail(() => { if (s.rise > .3) oval(0, -34.5, 9, 2.6, p.moss); });
    for (const d of [-1, 1]) { wire(d * 15, -20, d * 21, -30 + b * d, 3.4, p.b); wire(d * 21, -30 + b * d, d * 9, -45 + hit + b * d, 3, p.moss2); oval(d * 8, -46 + hit + b * d, 4, 4, p.c); }
    eye(-1.5, -17, 2.4, p.eye, s.blink, { dark: p.eye }); eye(5.5, -17, 2.4, p.eye, s.blink, { dark: p.eye });
  },
  (p, s) => { // frog idol: squat, with one huge kicking leg
    const k = s.rise, y = -k * 3;
    oval(-13, -8, 8, 7.5, p.b, -.3); slab(-20, -4.5, 14, 4.5, 2, p.b);
    if (k > .15) { wire(8, -10, 17 + k * 5, -15 - k * 5, 7, p.b); oval(23 + k * 6, -17 - k * 7, 6, 8.5, p.c, .3); } else { oval(12, -8, 8.5, 7.5, p.b, .3); slab(6, -4.5, 17, 4.5, 2, p.c); }
    oval(0, -16 + y, 17, 13.5, p.a); detail(() => { oval(3, -10 + y, 11, 7, p.c); g.beginPath(); g.moveTo(-8, -17 + y); g.quadraticCurveTo(4, -9 + y, 15, -18 + y); g.strokeStyle = p.dark; g.lineWidth = 2.4; g.stroke(); oval(-9, -15 + y, 2.6, 1.8, p.pop); });
    for (const x of [-6, 9]) { oval(x, -30 + y, 7, 7, p.a); detail(() => oval(x + .5, -30 + y, 5, 5, p.cap ? p.b : '#fff')); eye(x + 1.4, -30 + y, 3, p.cap ? p.eye : p.dark, s.blink, p); }
    slab(-6, -39.5 + y, 14, 4, 2, p.eye); oval(-13, -23 + y, 6, 3.6, p.moss, -.7); wire(-13, -14 + y, -17, -20 - k * 6, 3.6, p.b);
  },
  (p, s) => { // armadillo: a round banded shell on short legs, with a long nose
    const w = Math.sin(s.walk) * s.go * 3, up = s.rise * 4;
    slab(-12, -6 + w, 8, 6, 2.5, p.b); slab(5, -6 - w, 8, 6, 2.5, p.b); wire(-15, -10, -25, -5 - up, 4, p.moss2);
    oval(13, -14 - up, 10, 8.5, p.moss); poly([[17, -20 - up], [29, -12 - up], [17, -8 - up]], p.moss); oval(28, -12.4 - up, 2.6, 2.4, p.dark); oval(9, -25 - up, 3.4, 6.5, p.moss2, -.3); oval(15, -25 - up, 3.4, 6.5, p.pop, .2);
    oval(-3, -20, 17.5, 16.5, p.a); detail(() => { for (const [x, k] of [[-13, 7], [-7, 12], [0, 14.5], [7, 12.5]]) { g.beginPath(); g.moveTo(x, -20 - k); g.quadraticCurveTo(x + 6, -20, x, -20 + k); g.strokeStyle = p.b; g.lineWidth = 2.2; g.stroke(); } oval(-8, -29, 5, 3, p.c, -.5); });
    eye(17.5, -15.5 - up, 2.5, p.eye, s.blink, p);
  },
  (p, s) => { // lantern owl: a glowing window in its tummy, wings that lift when it lights something up
    const k = s.rise, f = Math.sin(s.sway * 1.4) * 1.5, lift = s.air ? 6 : k * 13;
    slab(-9, -4, 7, 4, 2, p.moss2); slab(2, -4, 7, 4, 2, p.moss2);
    leaf(-13, -22, 21, 8, Math.PI + .35 + lift * .09, p.b); leaf(13, -22, 21, 8, Math.PI - .35 - lift * .09, p.b);
    oval(0, -20, 15.5, 17.5, p.a); oval(1, -14, 9.5, 10.5, p.moss2); detail(() => { oval(1, -14, 7.4 + k * 1.4, 8.4 + k * 1.4, p.moss); oval(1, -13, 4 + k * 2, 4.6 + k * 2, p.pop); slab(.1, -24, 1.8, 20, .9, p.b); });
    poly([[-15, -33], [-15, -49 + f], [-4, -39]], p.a); poly([[15, -33], [15, -49 - f], [4, -39]], p.a);
    for (const x of [-6.5, 7]) { oval(x, -32, 7.8, 7.8, p.c); detail(() => oval(x, -32, 5.6, 5.6, p.eye)); eye(x + 1, -32, 3, p.dark, s.blink, p); }
    poly([[-2.4, -28], [3, -28], [.3, -22.5]], p.moss2);
  }];
// What each mate wears at level 3, one outfit for each choice, so a tower can be read at a glance. Each is [behind the mate, in front of it].
const none = () => { }, spike = (x, y, len, w, turn, c) => { g.save(); g.translate(x, y); g.rotate(turn); poly([[-w, 0], [0, -len], [w, 0]], c); g.restore(); }, ball = (x, y, r, c, d) => { oval(x, y, r, r, c); detail(() => { oval(x - r * .3, y - r * .35, r * .35, r * .25, '#ffffff66'); oval(x + r * .3, y + r * .35, r * .3, r * .22, d); }); };
const ring = (x, y, rx, ry, w, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.strokeStyle = line ? ink : c; g.lineWidth = line ? w + 3 : w; g.stroke(); };
const lampOn = (x, y) => { slab(x - 6, y - 13, 12, 3, 1.5, '#5a3b12'); slab(x - 5, y - 10, 10, 13, 3, '#ffe45c'); detail(() => oval(x, y - 4, 2.6, 4, '#fffbd6')); };
const GEAR = [
  [[p => { wire(-24, -38, 24, -38, 4, '#7a4f2a'); }, p => { ball(-24, -31, 9, p.c, p.b); ball(24, -31, 9, p.c, p.b); }],   // Tuff: a yoke of two rocks, or one enormous boulder
    [p => { wire(-16, -14, -20, -46, 6, p.b); wire(16, -14, 20, -46, 6, p.c); }, (p, s) => { ball(0, -53 - s.rise * 5, 17, '#7d6f8f', '#5b4f6b'); }]],
  [[(p, s) => { for (let i = 0; i < 7; i++) leaf(0, -30, 32, 9, -1.5 + i * .5 + Math.sin(s.sway) * .03, i % 2 ? '#a6e05a' : '#5fae38'); }, () => { daisy(-13, -44, 6, '#fff', '#ffc14a'); daisy(9, -51, 6, '#ffd1e3', '#ff6f91'); }],   // Fern: in full bloom, or all thorns
    [p => { for (let i = 0; i < 9; i++) spike(Math.cos(3.6 + i * .33) * 12, -26 + Math.sin(3.6 + i * .33) * 12, 22, 4.5, -1.35 + i * .335, '#c2314f'); for (const d of [-1, 1]) spike(d * 9, -14, 16, 4, d * 1.75, '#c2314f'); }, () => { spike(-6, -44, 17, 4, -.45, '#ffe9c2'); spike(8, -44, 17, 4, .45, '#ffe9c2'); }]],
  [[(p, s) => { for (const [x, y] of [[-24, -34], [-13, -45], [1, -52]]) ball(x, y + Math.sin(s.sway * 2 + x) * 2, 6.5, '#ffb03b', '#d9741f'); }, () => { wire(-9, -22, 4, -7, 4, '#d9741f'); }],   // Pebble: three stones in the air, or a long barrel and an eyepiece
    [() => { }, () => { wire(-6, -18, 33, -27, 8, '#4d6f9f'); wire(27, -25.6, 35, -27.4, 11, '#ffd23f'); ring(11, -24, 5.5, 5.5, 2.6, '#ffd23f'); }]],
  [[() => { }, (p, s) => { g.save(); g.translate(0, -52); g.rotate(Math.sin(s.sway) * .06); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; oval(Math.cos(a) * 14, Math.sin(a) * 14, 6.5, 6.5, '#ffd23f'); } oval(0, 0, 10, 10, '#8a5a24'); detail(() => { for (const [x, y] of [[-4, -3], [3, -4], [0, 3], [5, 3], [-5, 4]]) oval(x, y, 1.3, 1.3, '#5a3300'); }); g.restore(); }],   // Pip: one giant sunflower, or a jar of lightning
    [() => { }, (p, s) => { slab(-12, -64, 24, 30, 7, '#8f6bff'); detail(() => slab(-9, -61, 18, 24, 5, '#d8c9ff')); slab(-9, -69, 18, 7, 2, '#4a3391'); poly([[3, -61], [-6, -48], [0, -48], [-3, -39], [7, -52], [1, -52]], Math.sin(s.sway * 6) > 0 ? '#ffe45c' : '#ffb52e'); }]],
  [[() => { }, (p, s) => { const k = Math.sin(s.walk) * s.go * 6; wire(9, -18, 24 + k, -18, 6, '#7a4f2a'); slab(20 + k, -32, 14, 28, 4, '#8a5aa8'); detail(() => slab(30 + k, -29, 3, 22, 1.5, '#c79be0')); }],   // Toll: a ram for shoving, or a rack of small bells
    [() => { wire(-29, -47, 29, -47, 4, '#7a4f2a'); wire(0, -47, 0, -40, 4, '#7a4f2a'); }, (p, s) => { for (const d of [-1, 1]) { const x = d * 26 + Math.sin(s.walk) * s.go * 3; poly([[x - 4, -45], [x + 4, -45], [x + 8, -30], [x - 8, -30]], '#59d9c4'); oval(x, -28, 2.8, 2.8, '#fff3c4'); } }]],
  [[(p, s) => { const f = Math.sin(s.sway * 3) * .1; for (const [x, l, a] of [[-17, 26, -.55], [17, 26, .55], [-9, 40, -.18], [9, 40, .18]]) { leaf(x, -22, l, 11, a + f, '#ff4f2e'); detail(() => leaf(x, -22, l * .65, 7, a + f, '#ffb03b')); } }, () => { wire(-20, -3, 20, -9, 5, '#7a4f2a'); wire(-20, -9, 20, -3, 5, '#a8713d'); }],   // Cinder: a bonfire on logs, or a lidded stove with a blue flame
    [() => { }, (p, s) => { const f = Math.sin(s.sway * 3) * .12; slab(-16, -36, 32, 9, 4, '#33475c'); slab(-6, -51, 12, 16, 3, '#33475c'); leaf(0, -50, 17, 8, f, '#3f8cff'); detail(() => leaf(0, -50, 10, 5, f, '#c9f0ff')); for (const x of [-11, 11]) wire(x, -28, x, -17, 4, '#3f8cff'); }]],
  [[() => { }, (p, s) => { for (const [x, a] of [[-19, -.5], [0, 0], [19, .5]]) { const y = -54 + Math.abs(x) * .35 + Math.sin(s.sway * 2 + x) * 1.5; wire(x * .4, -42, x, y + 6, 3, p.c); wire(x, y + 7, x, y - 2, 3.4, '#ffd23f'); g.beginPath(); g.arc(x, y - 2, 6.5, .2, Math.PI - .2, false); g.strokeStyle = line ? ink : '#ffd23f'; g.lineWidth = line ? 6.4 : 3.4; g.stroke(); } }],   // Twine: three hooks, or one great knot
    [() => { }, () => { for (const d of [-1, 1]) { oval(d * 13, -47, 12, 7.5, '#ff7a4a', d * -.35); detail(() => oval(d * 13, -47, 6, 3, '#b3421c', d * -.35)); wire(d * 3, -43, d * 11, -31, 4.5, '#ff7a4a'); } oval(0, -46, 6, 6, '#ffb08a'); }]],
  [[() => { for (const d of [-1, 1]) { poly([[d * 11, -27], [d * 28, -44], [d * 28, -10], [d * 11, -20]], '#ffd23f'); oval(d * 28, -27, 4, 17, '#c98312'); } }, none],   // Thrum: two great horns, or iron spikes
    [() => { for (let i = 0; i < 4; i++) for (const d of [-1, 1]) spike(d * 14, -8 - i * 7, 14, 4, d * 1.57, '#8f9bb0'); }, () => { slab(-19, -30, 38, 5, 2, '#5b6680'); slab(-15, -10, 30, 5, 2, '#5b6680'); }]],
  [[() => { }, (p, s) => { const k = s.rise * 7; for (const x of [-15, 15]) { slab(x - 6, -15 - (x > 0 ? k : 0), 12, 12, 3, '#ff4f5e'); slab(x - 6, -7 - (x > 0 ? k : 0), 19, 8, 3.5, '#ff4f5e'); detail(() => slab(x - 6, -2 - (x > 0 ? k : 0), 19, 2.6, 1, '#fff')); } slab(-12, -42, 25, 5, 2, '#ff4f5e'); }],   // Lob: a pair of red boots, or an iron ball and a helmet
    [() => { }, (p, s) => { const k = s.rise * 10; wire(10, -6, 22 + k, -9 - k, 3, '#8f9bb0'); ball(27 + k, -11 - k, 10, '#4a5468', '#2c3444'); spike(27 + k, -20 - k, 8, 3, 0, '#8f9bb0'); spike(36 + k, -11 - k, 8, 3, 1.57, '#8f9bb0'); poly([[-13, -34], [-9, -46], [12, -46], [16, -34]], '#4a5468'); spike(1.5, -45, 14, 4.5, 0, '#8f9bb0'); }]],
  [[(p, s) => { ball(-24, -11, 10.5, '#ffb03b', '#d9741f'); }, (p, s) => { ball(26, -10, 10.5, '#ffb03b', '#d9741f'); wire(-22, -38, 14, -38, 4, '#7a4f2a'); }],   // Marl: a rock at each end, or a plough
    [() => { wire(8, -10, 27, -14, 6, '#7a4f2a'); }, (p, s) => { const k = s.rise * 5; poly([[25 + k, -34], [32 + k, -30], [30 + k, -14], [37 + k, 0], [24 + k, 0]], '#4fc3d9'); detail(() => wire(28 + k, -29, 27 + k, -4, 2.4, '#c9f6ff')); slab(-15, -42, 20, 6, 2.5, '#4fc3d9'); }]],
  [[() => { wire(-24, -52, 24, -52, 4, '#7a4f2a'); }, (p, s) => { for (const d of [-1, 1]) { const x = d * 23 + Math.sin(s.sway + d) * 1.5; wire(x, -52, x, -44, 2, '#5a3b12'); lampOn(x, -33); } }],   // Glimmer: a lamp on each end of a pole, or a crown and coins
    [() => { }, () => { poly([[-13, -43], [-16, -60], [-7, -51], [0, -64], [7, -51], [16, -60], [13, -43]], '#ffd23f'); detail(() => { oval(0, -47, 2.6, 2.6, '#ff4f5e'); oval(-8, -46.5, 1.8, 1.8, '#4fc3d9'); oval(8, -46.5, 1.8, 1.8, '#4fc3d9'); }); for (const x of [-19, 19]) { oval(x, -7, 6.5, 6.5, '#ffd23f'); detail(() => slab(x - 1, -10.5, 2, 7, 1, '#a8660c')); } }]]];
const REST = { walk: 0, go: 0, rise: 0, air: false, blink: false, sway: 0 };
function twice(draw) { line = true; draw(); line = false; draw(); }
function figure(ctx, look, state, palette, choice) { // choice: 0 or 1 at level 3
  g = ctx; const p = palette || LIVE[look], s = { ...REST, ...state }, gear = choice === undefined ? null : GEAR[look][choice]; if (gear) twice(() => gear[0](p, s)); twice(() => FIG[look](p, s)); if (gear) twice(() => gear[1](p, s));
}

// ---------- statues ----------
// The top edge drawn here is exactly the surface climbers land on.
function pose(look, shape, by) {
  const p = STONES[by], bridge = shape === 'bridge', w = bridge ? 64 : 38, h = bridge ? 18 : 30;
  if (!bridge) {
    g.save();
    if (look === 0) { slab(-12, -8, 10, 8, 3, p.b); slab(2, -8, 10, 8, 3, p.b); oval(0, -14, 15, 11, p.a); oval(-16, -19, 4.5, 8, p.b); oval(16, -19, 4.5, 8, p.c); detail(() => oval(3, -14, 9, 5.5, p.b)); eye(-1, -13, 2.4, '', true, p); eye(7, -13, 2.4, '', true, p); }
    if (look === 1) { slab(-12, -5, 13, 5, 2, p.b); slab(1, -9, 6, 9, 2, p.b); slab(-9, -13, 16, 9, 3, p.a); slab(-8, -25, 17, 14, 4, p.a); detail(() => { slab(-1, -20, 10, 4.5, 1.5, p.dark); }); wire(-10, -10, -15, -24, 3.6, p.b); wire(9, -10, 15, -24, 3.6, p.c); }
    if (look === 2) { oval(-15, -8, 4, 4, p.moss); slab(-14, -4, 12, 4, 2, p.b); slab(6, -7, 5, 7, 2, p.b); oval(-3, -11, 13, 9.5, p.a); oval(-8, -9, 7, 7, p.c); oval(9, -14, 8, 7.4, p.a); oval(14, -11.5, 4, 3.3, p.c); oval(-3, -22, 12, 3.4, p.b, .08); eye(10, -14, 2.3, '', true, p); }
    if (look === 3) { slab(-9, -5, 18, 5, 2.5, p.dark); poly([[-13, -24], [13, -24], [9.5, -4], [-9.5, -4]], p.a); detail(() => { poly([[-13, -24], [-7, -24], [-5, -4], [-9.5, -4]], p.b); oval(3, -14, 7, 7, p.b); oval(3, -14, 5, 5, p.a); }); eye(3, -13, 3, '', true, p); wire(-12, -12, -16, -24, 3, p.dark); wire(12, -12, 16, -24, 3, p.dark); }
    if (look === 4) { slab(-10, -5, 8, 5, 2, p.b); slab(2, -5, 8, 5, 2, p.b); poly([[-10, -25], [10, -25], [16, -5], [-16, -5]], p.a); detail(() => { slab(-13, -10, 26, 2.5, 1, p.b); oval(2, -16, 7, 4.5, p.b); }); eye(-1, -16, 2, '', true, p); eye(5, -16, 2, '', true, p); }
    if (look === 5) { slab(-12, -6, 7, 6, 2.5, p.b); slab(5, -6, 7, 6, 2.5, p.b); poly([[-17, -24], [17, -24], [9, -4], [-9, -4]], p.a); detail(() => { poly([[-17, -24], [-8, -24], [-4, -4], [-9, -4]], p.b); oval(3, -14, 8, 4.5, p.b); }); eye(0, -14, 2, '', true, p); eye(7, -14, 2, '', true, p); }
    if (look === 6) { slab(-15, -6, 30, 5.5, 2.5, p.b); oval(0, -14, 15, 9.5, p.a); detail(() => { for (const y of [-19, -14, -9]) wire(-12, y, 12, y - 2, 1.8, p.b); oval(3, -14, 8, 4.4, p.c); }); eye(0, -14, 2, '', true, p); eye(6.5, -14, 2, '', true, p); }
    if (look === 7) { slab(-10, -5, 8, 5, 2, p.b); slab(2, -5, 8, 5, 2, p.b); poly([[-16, -24], [16, -24], [12, -4], [-12, -4]], p.a); detail(() => { for (let i = 0; i < 4; i++) wire(-14 + i * 8, -22, -8 + i * 6, -6, 1.8, p.b); oval(2, -14, 8, 5, p.c); }); eye(-1, -14, 2, '', true, p); eye(5.5, -14, 2, '', true, p); }
    if (look === 8) { oval(-13, -7, 7, 6.5, p.b); oval(13, -7, 7, 6.5, p.b); oval(0, -13, 14, 10, p.a); detail(() => { oval(1, -7, 9, 5, p.c); wire(-7, -11, 9, -11, 2, p.dark); }); oval(-6, -20, 5.5, 5, p.a); oval(7, -20, 5.5, 5, p.a); eye(-6, -19, 2.6, '', true, p); eye(7, -19, 2.6, '', true, p); }
    if (look === 9) { slab(-11, -5, 8, 5, 2, p.b); slab(4, -5, 8, 5, 2, p.b); oval(12, -9, 7, 6, p.c); oval(-1, -14, 15, 11, p.a); detail(() => { for (const x of [-9, -3, 3]) wire(x, -22, x + 3, -7, 2, p.b); }); eye(14, -10, 2, '', true, p); }
    if (look === 10) { slab(-9, -4, 7, 4, 2, p.b); slab(2, -4, 7, 4, 2, p.b); oval(0, -14, 14, 11, p.a); poly([[-13, -20], [-12, -27], [-4, -23]], p.a); poly([[13, -20], [12, -27], [4, -23]], p.a); detail(() => { oval(0, -8, 6.5, 5, p.cap); }); eye(-5, -16, 3, '', true, p); eye(6, -16, 3, '', true, p); }
    g.restore();
  } else {
    if (look !== 3) { slab(-31, -8, 9, 8, 3, p.b); slab(-20, -7, 9, 7, 3, p.b); } else { oval(-24, -8, 7, 7, p.dark); detail(() => oval(-24, -8, 3.6, 3.6, p.b)); }
    slab(-27, -14, 44, 11, 5, p.a); detail(() => slab(-24, -7, 38, 4, 2, p.b));
    if (look === 0) { oval(20, -8, 11, 8, p.a); detail(() => oval(22, -7, 7, 4.4, p.b)); eye(19, -7, 2, '', true, p); eye(25, -7, 2, '', true, p); }
    if (look === 1) { slab(11, -15, 19, 14, 4, p.a); detail(() => { slab(19, -10, 11, 4, 1.5, p.dark); }); oval(-2, -8, 6, 6, p.c); }
    if (look === 2) { oval(3, -13, 14, 3, p.b); oval(21, -8, 8.5, 7, p.a); oval(27, -5.5, 4, 3.2, p.c); eye(22, -8, 2.2, '', true, p); }
    if (look === 3) { poly([[12, -14], [30, -15], [30, -1], [12, -3]], p.a); detail(() => oval(22, -8, 5, 5, p.b)); eye(22, -7, 2.6, '', true, p); }
  }
  slab(-w / 2, -h, w, 5, 2, p.cap);
  detail(() => {
    for (let i = 0; i < (bridge ? 5 : 3); i++) { const x = -w / 2 + 6 + i * (w - 12) / (bridge ? 4 : 2); oval(x, -h + 4.5, 4, 2.4, i % 2 ? p.moss : p.moss2); }
    slab(-w / 2 + 1, -h, w - 2, 1.8, .9, p.cap);
    if (by === 'me') { slab(bridge ? -10 : -11, bridge ? -11 : -8, bridge ? 7 : 22, bridge ? 9 : 3.6, 1.5, '#e8412f'); }
    if (by === 'computer') { const y = bridge ? -8 : -7; poly([[0, y - 5], [5, y], [0, y + 5], [-5, y]], '#fff'); poly([[0, y - 3], [3, y], [0, y + 3], [-3, y]], '#2f7fd0'); }
  });
}
let sheet = new Map(), res = 2;
function statue(ctx, k, by) {
  const look = k.look || 0, id = look + k.shape + by + res; let c = sheet.get(id);
  if (!c) { c = document.createElement('canvas'); c.width = 76 * res; c.height = 44 * res; const keep = g; g = c.getContext('2d'); g.scale(res, res); g.translate(38, 38); twice(() => pose(look, k.shape, by)); g = keep; sheet.set(id, c); }
  ctx.drawImage(c, k.x - 38, -k.y - 38, 76, 44);
}
const setScale = s => { s = Math.min(6, Math.ceil(s)); if (s !== res) { res = s; sheet = new Map(); } };

const style = id => { STONES.me = STYLES[id] || STYLES.plain; sheet = new Map(); };
root.document && document.addEventListener('repaint', () => { sheet = new Map(); });
root.Art = { style, LOOKS, LIVE, STONES, figure, statue, setScale, twice: (ctx, f) => { g = ctx; twice(f); }, use: ctx => { g = ctx; }, oval, slab, poly, wire, leaf, detail, eye, daisy, TAU };
})(globalThis);
