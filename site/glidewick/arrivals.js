// Who meets you after the finish line, what their place looks like, and what they do with the light. Pictures only: no rule, time or save is touched.
// A scene is drawn in units measured from the finish line, ground at G(x), and has to fit between 5 and 20 (see K below) so every screen sees all of it.
(function (root) {
const A = root.Art, { disc, poly, halo, folk, mix, CREAM, INK, LIGHT } = A, TAU = Math.PI * 2, HUSH = '#8f7fb0';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => (u = clamp(u), u * u * (3 - 2 * u)), pop = u => (u = clamp(u), u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 7));
// ---- small tools
const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const slab = (g, x, y, w, h, c, r = .2) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
// A shape with the cream edge everything in the game has. draw makes the path.
const cut = (g, c, draw, w = .4) => { g.beginPath(); draw(); g.strokeStyle = CREAM; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); g.fillStyle = c; g.fill(); };
const shape = (g, c, pts, w) => cut(g, c, () => { pts.forEach((p, i) => p.length > 2 ? g.quadraticCurveTo(p[0], p[1], p[2], p[3]) : i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }, w);
const box = (g, x, y, w, h, c, r = .2) => cut(g, c, () => g.roundRect(x, y, w, h, r));
const lamp = (g, x, y, r, on, c = LIGHT) => { if (on) halo(g, x, y, r * 5, c, .75 * on); disc(g, x, y, r, on ? mix('#4a5078', c, on) : '#4a5078'); if (on > .5) disc(g, x - r * .25, y - r * .25, r * .4, '#ffffff'); };
// A doorway from x to x + w, h tall. The door swings back and the light inside spills out.
function door(g, x, y, w, h, open, c, inside = '#ffcf6a') {
  const arch = q => { g.beginPath(); g.moveTo(x - q, y); g.lineTo(x - q, y - h + w / 2); g.arc(x + w / 2, y - h + w / 2, w / 2 + q, Math.PI, 0); g.lineTo(x + w + q, y); g.closePath(); };
  arch(.18); g.fillStyle = CREAM; g.fill(); arch(0); g.fillStyle = mix(INK, inside, open); g.fill(); if (open > .02) halo(g, x + w / 2, y - h * .45, h * 1.15, inside, .55 * open);
  const k = w * (1 - open * .8); g.save(); arch(0); g.clip(); g.fillStyle = c; g.fillRect(x, y - h, k, h); g.fillStyle = '#00000022'; g.fillRect(x + k * .47, y - h, k * .08, h); disc(g, x + k * .82, y - h * .42, .12, LIGHT); g.restore();
}
// One of the customers, standing. The face is the one on their job card.
function person(g, name, x, y, o = {}) {
  const { s = .62, t = 0, arms = 'wave', look = -1, hop = 0, happy = true } = o, c = root.Faces.WHO[name][0], b = Math.sin(t * 3.2) * .03, up = Math.abs(Math.sin(t * 6.2)) * hop; g.save(); g.translate(x, y - up); g.scale(s * look, s);
  for (const q of [-.55, .55]) oval(g, q, -.12, .42, .2, INK); g.translate(0, -2.5); g.scale(1 - b, 1 + b); const w = Math.sin(t * 9) * .3, L = { wave: [[-.95, .95, -1.5, 1.5], [.95, .8, 2, -.5 + w]], up: [[-.95, .8, -1.9, -.5 - w], [.95, .8, 1.9, -.5 + w]], hold: [[-.95, .9, -1.5, .2], [.95, .9, 1.5, .2]], hush: [[-.95, .95, -1.5, 1.5], [1, .95, .16, .44]], show: [[-.95, .95, -1.4, 1.6], [.95, .85, 2.3, .1 + w * .4]] }[arms];
  const limbs = () => { for (const [a, e, i, j] of L) { line(g, [[a, e], [i, j]], CREAM, .62); line(g, [[a, e], [i, j]], c, .38); } }; if (arms !== 'hush') limbs(); g.save(); g.scale(look, 1); root.Faces.body(g, name, happy); g.restore(); if (arms === 'hush') limbs(); g.restore();
}
// Where somebody has got to between two places, and the little bounce in their step.
const walk = (u, a, b) => ({ x: a + (b - a) * ease(u), hop: u > 0 && u < 1 ? .22 : 0 });
// People and creatures of the place, watching.
const crowd = (g, o, xs, s = .9) => xs.forEach(([x, k], i) => { g.save(); g.translate(x, o.G(x) + .1); g.scale(s, s); folk(g, 0, 0, k, o.time * (o.calm ? .5 : 1) + i, o.t < 0 ? 0 : 1); g.restore(); });
const mote = (g, x, y, r = .16) => { disc(g, x, y, r * 2.1, '#ffd84f55'); disc(g, x, y, r, '#fff3b0'); };
const steam = (g, x, y, t, a = .8) => { g.globalAlpha = a; for (const k of [0, 1]) { const u = (t * .5 + k * .5) % 1; g.globalAlpha = a * Math.sin(u * 3.14); line(g, [[x + Math.sin(u * 5 + k) * .15, y - u * 1.3], [x + Math.sin(u * 5 + 1.2 + k) * .18, y - u * 1.3 - .35], [x + Math.sin(u * 5 + 2.4 + k) * .15, y - u * 1.3 - .7]], CREAM, .13); } g.globalAlpha = 1; };

// ---- the scenes. draw(g, o): G ground height, t seconds since the line (-1 before it), hit when the music lands, n lights home, in(i) how far light i has settled,
// open the door, come somebody walking out, joy the moment the music lands, time for anything that sways. at(i, G) is where light i flies to.
const SCENES = {
  // Marnie, who is brave about the dark. Each light goes in a jar on the line, and when the music lands she lets the fireflies dance.
  light: { at: (i, G) => [13.5 + i % 6 * 1.12, G(16) - 3.05 + Math.sin((i % 6 + .7) / 6.4 * 3.14) * .55], draw(g, o) {
    const { G, t, time, joy, open } = o, y = G(10) + .1;
    shape(g, '#f7a072', [[8.3, y], [7.9, y - 5.2], [12.2, y - 5.2], [12, y]]); shape(g, '#c23b5e', [[7, y - 4.9], [8.6, y - 5.5, 10.6, y - 8.3], [11.6, y - 5.8, 13.2, y - 4.9]]); shape(g, '#ff8fa8', [[7.9, y - 2.75], [12.3, y - 2.75], [12.7, y - 2.3], [7.5, y - 2.3]], .25);
    const w = clamp((o.n + 1) / 4) * (t < 0 ? 0 : 1) * ease(t); if (w) halo(g, 10.1, y - 4.1, 2.6, LIGHT, .7 * w); disc(g, 10.1, y - 4.1, .95, CREAM); disc(g, 10.1, y - 4.1, .76, mix('#3a3f7a', LIGHT, w)); line(g, [[9.35, y - 4.1], [10.85, y - 4.1]], CREAM, .13); line(g, [[10.1, y - 4.85], [10.1, y - 3.35]], CREAM, .13);
    door(g, 8.9, y, 1.5, 2.1, open, '#7a4fc0');
    const P = o.G(20) + .1; line(g, [[20, P], [20, P - 4.3]], CREAM, .42); line(g, [[20, P], [20, P - 4.3]], '#7a4fc0', .2); g.strokeStyle = CREAM; g.lineWidth = .12; g.beginPath(); g.moveTo(12.4, y - 4.4); g.quadraticCurveTo(16.4, y - 2.95, 20, P - 4.2); g.stroke();
    for (let i = 0; i < 6; i++) { const [x, q] = this.at(i, G), on = o.in(i), s = o.calm ? 0 : Math.sin(time * 1.7 + i) * .1; g.save(); g.translate(x, q - .75); g.rotate(s); line(g, [[0, 0], [0, .3]], CREAM, .1); if (on) halo(g, 0, .75, 1.9, LIGHT, .8 * on); slab(g, -.42, .3, .84, 1.02, CREAM, .22); slab(g, -.31, .42, .62, .8, on ? '#ffe98a' : '#5a6aa8', .16); if (joy < .3) slab(g, -.3, .2, .6, .2, '#c23b5e', .08); if (on) for (let k = 0; k < 3; k++) disc(g, Math.sin(time * 3 + k * 2.1 + i) * .17, .8 + Math.cos(time * 2.3 + k * 2.4) * .22, .08, '#ffffff'); g.restore();
      if (on && joy) for (let k = 0; k < 3; k++) { const a = time * (o.calm ? .6 : 1.5) + i * 1.7 + k * 2.1, r = joy * (1.1 + k * .55); mote(g, x + Math.cos(a) * r, q - joy * (1.5 + k * .5) + Math.sin(a * 1.6) * .7 * joy); } }
    crowd(g, o, [[14.2, 1], [16.4, 0], [18.3, 4]], .8); if (t >= .3) person(g, 'Marnie', o.come.x, G(o.come.x) + .1, { s: .5, t: time, hop: o.come.hop || joy * .35, arms: joy ? 'up' : 'wave' });
  } },
  // Old Fennick's tea table. Each light is poured into a cup. Eleven cups, and a place still laid for the twelfth.
  dew: { at: (i, G) => [13.65 + i % 6 * 1.12, G(16) - 2.95], draw(g, o) {
    const { G, t, time, joy, open } = o, y = G(10) + .1, tale = root.Tales && root.Tales.of('dew'), twelve = !!tale && root.Tales.ended(tale, o.jobs);
    cut(g, '#2fa89a', () => { g.moveTo(12, y - 2.2); g.quadraticCurveTo(13.7, y - 2.4, 13.3, y - 4.9); g.lineTo(12.5, y - 4.7); g.quadraticCurveTo(12.6, y - 3.6, 11.6, y - 3.4); }); g.beginPath(); g.arc(7.7, y - 2.5, 1.05, 1.2, 5.1); g.strokeStyle = CREAM; g.lineWidth = .85; g.stroke(); g.strokeStyle = '#2fa89a'; g.lineWidth = .5; g.stroke();
    cut(g, '#3fc0ae', () => { g.moveTo(8.2, y); g.bezierCurveTo(6.6, y - 2.4, 7.7, y - 4.9, 10, y - 4.9); g.bezierCurveTo(12.3, y - 4.9, 13.4, y - 2.4, 11.8, y); g.closePath(); }); shape(g, '#ff8a5c', [[7.7, y - 4.5], [10, y - 6.7, 12.3, y - 4.5]]); disc(g, 10, y - 6, .48, CREAM); disc(g, 10, y - 6, .3, LIGHT); for (const x of [8.35, 11.7]) disc(g, x, y - 2.9, .22, '#e6ff7a');
    door(g, 9.2, y, 1.6, 2.4, open, '#7a3f1d'); if (t >= 0) steam(g, 13, y - 5, time, .7);
    const Y = G(16) + .1; slab(g, 13.2, Y - 2.3, 6.8, .34, CREAM, .1); slab(g, 13.35, Y - 2.2, 6.5, 2.2, '#8a5a34', .1); slab(g, 12.95, Y - 1.35, 7.3, 1.4, CREAM, .15); slab(g, 13.1, Y - 1.15, 7, 1.1, '#ff8fb4', .12); for (let k = 0; k < 7; k++) disc(g, 13.6 + k, Y - .1, .5, k % 2 ? '#ff8fb4' : '#ffc0d4');
    const cup = (x, q, on, k) => { if (on) halo(g, x, q - .3, 1.5, LIGHT, .85 * on); oval(g, x, q, .52, .12, CREAM); g.strokeStyle = CREAM; g.lineWidth = .13; g.beginPath(); g.arc(x + .4, q - .36, .16, -1.6, 1.6); g.stroke(); g.fillStyle = ['#4ab8ff', '#ff6f91', '#c77dff', '#4fc77a'][k % 4]; g.beginPath(); g.moveTo(x - .4, q - .62); g.lineTo(x + .4, q - .62); g.quadraticCurveTo(x + .34, q, x, q - .04); g.quadraticCurveTo(x - .34, q, x - .4, q - .62); g.fill(); oval(g, x, q - .62, .4, .13, on ? '#fff3b0' : '#5b3a22'); if (on) { disc(g, x, q - .86, .27, CREAM); disc(g, x, q - .86, .19, LIGHT); } };
    for (let i = 0; i < 6; i++) { const [x] = this.at(i, G), on = o.in(i), up = joy * (o.calm ? .1 : .28) * Math.abs(Math.sin(time * 5 + i)); cup(x, Y - 2.38 - up, on, i); if (on && joy) steam(g, x, Y - 3.2 - up, time + i * .37, joy * .9); }
    for (let i = 0; i < 6; i++) { const x = 13.65 + i * 1.12; if (i === 5 && !twelve) { oval(g, x, Y - 1.36, .52, .14, CREAM); oval(g, x, Y - 1.37, .28, .07, '#d9c9a8'); } else cup(x, Y - 1.36, 0, i + 2); }
    if (t >= .3) person(g, 'Old Fennick', o.come.x, G(o.come.x) + .1, { t: time, hop: o.come.hop * .6, arms: joy ? 'show' : 'wave', look: joy ? 1 : -1 });
  } },
  // Ollo, who promised everyone tricks. The tent opens, and Ollo juggles whatever you brought.
  fork: { at: (i, G) => { const a = Math.PI * (1.08 + (i % 6) / 5 * .84); return [15.6 + Math.cos(a) * 2.5, G(15) - 4.5 + Math.sin(a) * 1.9]; }, draw(g, o) {
    const { G, t, time, joy, open } = o, y = G(10) + .1, S = ['#ff5a4f', '#fff0d0'];
    line(g, [[10, y - 6], [10, y - 7.7]], CREAM, .3); shape(g, '#ffd23f', [[10, y - 7.8], [11.7 + Math.sin(time * 4) * .15, y - 7.35], [10, y - 6.9]], .25);
    cut(g, S[1], () => { g.moveTo(7.1, y); g.lineTo(7.5, y - 3.5); g.lineTo(12.5, y - 3.5); g.lineTo(12.9, y); g.closePath(); }); for (let k = 0; k < 5; k += 2) poly(g, [[7.1 + k * 1.16, y], [7.5 + k, y - 3.5], [8.5 + k, y - 3.5], [8.26 + k * 1.16, y]], S[0]);
    shape(g, S[0], [[6.7, y - 3.3], [9, y - 4.3, 10, y - 6.5], [11, y - 4.3, 13.3, y - 3.3]]); poly(g, [[8.9, y - 3.5], [10, y - 6.2], [11.1, y - 3.5]], S[1]); for (let k = 0; k < 6; k++) disc(g, 7.25 + k * 1.1, y - 3.25, .55, k % 2 ? S[0] : S[1]);
    g.save(); g.beginPath(); g.moveTo(8.7, y); g.quadraticCurveTo(8.9, y - 3.4, 10, y - 3.4); g.quadraticCurveTo(11.1, y - 3.4, 11.3, y); g.closePath(); g.clip(); g.fillStyle = mix(INK, '#ffcf6a', open); g.fillRect(8.6, y - 3.5, 2.8, 3.5); for (const d of [-1, 1]) { const a = 10 + d * 1.35, b = 10 + d * 1.1 * open; g.fillStyle = '#7a4fc0'; g.beginPath(); g.moveTo(a, y - 3.6); g.lineTo(b, y - 3.6); g.quadraticCurveTo(b + d * .15, y - 1.5, b + d * .3 * open, y); g.lineTo(a, y); g.fill(); } g.restore();
    const D = G(15.6) + .1; box(g, 14.4, D - 1.2, 2.4, 1.2, '#4ab8ff', .15); poly(g, [[14.5, D - 1.1], [15.1, D - .1], [15.6, D - 1.1], [16.1, D - .1], [16.7, D - 1.1], [16.7, D - .1], [14.5, D - .1]], '#ffd23f'); slab(g, 14.2, D - 1.42, 2.8, .32, CREAM, .1);
    crowd(g, o, [[13.3, 3], [18, 2], [19.4, 1]], .85);
    const u = ease((t - .45) / .55), h = Math.sin(clamp((t - .45) / .55) * 3.14) * 1.4; if (t >= .3) person(g, 'Ollo', 10 + 5.6 * u, y + (D - 1.4 - y) * u - h, { s: .52, t: time, arms: t > 1 && o.n ? 'up' : 'wave', hop: joy * .2 });
    for (let i = 0; i < 6; i++) { const on = o.in(i); if (!on) continue; const [x, q] = this.at(i, G), a = time * (o.calm ? 1.2 : 3.2) + i * TAU / 6, k = joy, X = x + (15.6 + Math.cos(a) * 1.9 - x) * k, Q = q + (D - 5.1 + Math.sin(a) * 1.75 - q) * k; halo(g, X, Q, 1.3, LIGHT, .8 * on); disc(g, X, Q, .4, CREAM); disc(g, X, Q, .28, LIGHT); }
  } },
  // Nurse Sorrel's night ward in the Moth Garden. Lights become night lamps, and the three small patients go to sleep at last.
  moth: { at: (i, G) => [13.35 + i % 3 * 2.45 + (i % 6 > 2 ? .55 : -.55), G(16) - 3.05], draw(g, o) {
    const { G, t, time, joy, open } = o, y = G(10) + .1, Y = G(16) + .1;
    slab(g, 11.7, Y - 4.2, 8.3, 4.2, CREAM, .3); slab(g, 11.9, Y - 4, 7.9, 4, '#5b4bb8', .2); cut(g, '#ff6fae', () => { g.moveTo(11, Y - 3.9); g.quadraticCurveTo(15.8, Y - 7.4, 20.6, Y - 3.9); g.closePath(); }); for (const [x, q, r] of [[13.4, 4.45, .3], [15.4, 5.05, .42], [17.6, 4.6, .32]]) disc(g, x, Y - q, r, '#ffc4dd');
    shape(g, '#8a7be0', [[8, y], [8, y - 3.7], [11.7, y - 3.7], [11.7, y]]); cut(g, '#a9fff0', () => { g.moveTo(7.2, y - 3.5); g.quadraticCurveTo(9.9, y - 6.8, 12.5, y - 3.5); g.closePath(); }); door(g, 8.9, y, 1.7, 2.5, open, '#2fb5a8', '#ffe2a0');
    for (let k = 0; k < 3; k++) { const x = 13.35 + k * 2.45, on = Math.max(o.in(k), o.in(k + 3)), soft = 1 - joy * .35; g.fillStyle = mix('#2a2166', '#c98a5a', on * .75 * soft); g.beginPath(); g.moveTo(x - 1.05, Y); g.lineTo(x - 1.05, Y - 2.5); g.arc(x, Y - 2.5, 1.05, Math.PI, 0); g.lineTo(x + 1.05, Y); g.fill();
      for (const d of [0, 3]) { const L = o.in(k + d), q = x + (d ? .55 : -.55); line(g, [[q, Y - 3.5], [q, Y - 3.15]], CREAM, .09); lamp(g, q, Y - 3.05, .24, L, '#ffd9a0'); }
      const z = joy, a = .35 * z; g.save(); g.translate(x - .3, Y - .95 + z * .14); g.rotate(-a); if (!z && !o.calm && t >= 0) g.translate(0, -Math.abs(Math.sin(time * 6 + k)) * .15); oval(g, 0, -.35, .56, .62, CREAM); oval(g, 0, -.33, .45, .5, ['#ffb07a', '#8fe0c0', '#ffd66e'][k]); for (const d of [-.17, .17]) z > .5 ? line(g, [[d - .1, -.42], [d, -.36], [d + .1, -.42]], INK, .07) : disc(g, d, -.42, .08, INK); g.restore();
      slab(g, x - .95, Y - 1.05, 1.9, .75, CREAM, .25); slab(g, x - .85, Y - .95, 1.7, .6, ['#4ab8ff', '#ff8fb4', '#5ad1c0'][k], .2); line(g, [[x - .95, Y - .2], [x - .95, Y - 1.25]], CREAM, .16); line(g, [[x + .95, Y - .2], [x + .95, Y - .9]], CREAM, .16);
      if (z) for (let j = 0; j < 2; j++) { const v = (time * .45 + j * .5 + k * .3) % 1, q = .1 + v * .13, X = x + .2 + v * .55, W = Y - 1.75 - v * 1; g.globalAlpha = Math.sin(v * 3.14) * z; line(g, [[X - q, W - q], [X + q, W - q], [X - q, W + q], [X + q, W + q]], CREAM, .09); g.globalAlpha = 1; } }
    for (let k = 0; k < 4; k++) { const a = time * (.35 + k * .05) + k * 1.9, r = 1 + k * .25, x = 15.8 + Math.cos(a) * (3.4 - joy * .8) * (k % 2 ? 1 : -1), q = Y - 6.6 + Math.sin(a * 1.7) * .9, f = .35 + Math.abs(Math.sin(time * (o.calm ? 2 : 6) + k)) * .65; for (const d of [-1, 1]) oval(g, x + d * .34 * f, q, .36 * f, .3, '#e9dcff', d * .5); oval(g, x, q, .09, .28, '#7a5fc0'); }
    if (t >= .3) person(g, 'Nurse Sorrel', o.come.x, G(o.come.x) + .1, { t: time, hop: o.come.hop * .7, arms: t > .9 ? 'hush' : 'wave' });
  } },
  // The Bell Keeper's window in the Pod Tree. Each light wakes one pane, and then you look at the floor.
  bough: { at: (i, G) => { const a = -Math.PI / 2 + (i % 6) * TAU / 6; return [16 + Math.cos(a) * 1.15, G(16) - 4.7 + Math.sin(a) * 1.15]; }, draw(g, o) {
    const { G, t, time, joy, open } = o, Y = G(16) + .1, y = G(9) + .1;
    for (const [x, q, r, c] of [[12.6, 7.3, 2, '#0c6b47'], [19.4, 7.2, 2.1, '#0c6b47'], [16, 8.6, 2.4, '#0c6b47']]) disc(g, x, Y - q, r, c);
    line(g, [[14, Y - 5.6], [11.4, y - 6.3], [8.4, y - 5.9]], CREAM, .95); line(g, [[14, Y - 5.6], [11.4, y - 6.3], [8.4, y - 5.9]], '#7a4a26', .6);
    cut(g, '#8a5530', () => { g.moveTo(12.1, Y); g.quadraticCurveTo(13.7, Y - 1.5, 13.5, Y - 4); g.quadraticCurveTo(13.4, Y - 6, 13.9, Y - 7.2); g.lineTo(18.2, Y - 7.2); g.quadraticCurveTo(18.6, Y - 6, 18.5, Y - 4); g.quadraticCurveTo(18.3, Y - 1.5, 19.9, Y); g.closePath(); }); for (const [x, q, r, c] of [[14, 7.7, 1.15, '#159157'], [16, 8, 1.35, '#1ea35f'], [18, 7.7, 1.15, '#159157'], [14.9, 8.3, .6, '#e2a11f'], [17.6, 8.1, .5, '#5cc93a']]) disc(g, x, Y - q, r, c); for (const x of [14.1, 18]) line(g, [[x, Y - .7], [x + (16 - x) * .1, Y - 2.6]], '#6a3f22', .2);
    let lit = 0; for (let i = 0; i < 6; i++) lit += o.in(i); if (lit) halo(g, 16, Y - 4.8, 4.2, '#8ff06a', .16 * lit);
    if (joy && lit) { const k = joy * clamp(lit / 6 + .25); g.globalAlpha = .45 * k; poly(g, [[14.6, Y - 5.6], [14.9, Y - 3.6], [12.6, y - .05], [7.4, y - .05]], '#b8ff7a'); for (let i = 0; i < 6; i++) if (o.in(i)) { g.globalAlpha = .9 * k; oval(g, 7.75 + i * .92, y + .12, .42, .17, i % 2 ? '#d8ff7a' : '#7af07a'); } g.globalAlpha = 1; }
    disc(g, 16, Y - 4.8, 2, CREAM); disc(g, 16, Y - 4.8, 1.78, '#3b2413'); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * TAU / 6, on = o.in(i); g.fillStyle = mix('#1d4a3a', i % 2 ? '#c8ff6a' : '#5fe06a', on); g.beginPath(); g.moveTo(16 + Math.cos(a) * .2, Y - 4.8 + Math.sin(a) * .2); g.arc(16, Y - 4.8, 1.7, a - .47, a + .47); g.fill(); if (on) disc(g, 16 + Math.cos(a) * 1.15, Y - 4.8 + Math.sin(a) * 1.15, .2 + .06 * Math.sin(time * 5 + i), '#ffffcc'); } disc(g, 16, Y - 4.8, .34, CREAM); disc(g, 16, Y - 4.8, .2, LIGHT);
    door(g, 15.2, Y, 1.6, 2.2, open, '#3c8a4e');
    g.save(); g.translate(9.2, y - 5.7); g.rotate(joy * Math.sin((t - o.hit) * 6) * .5 * Math.exp(-Math.max(0, t - o.hit) * .8) * (o.calm ? .4 : 1)); line(g, [[0, -.2], [0, .3]], CREAM, .14); disc(g, 0, 1.55, .2, INK); shape(g, '#ffc23f', [[-.8, 1.4], [-.55, .2, 0, .2], [.55, .2, .8, 1.4]], .3); slab(g, -.95, 1.28, 1.9, .24, '#d98a32', .1); g.restore();
    crowd(g, o, [[14.2, 4], [18.6, 0]], .8); const w = walk((t - .45) / .95, 16, 6.7); if (t >= .3) person(g, 'The Bell Keeper', w.x, G(w.x) + .1, { t: time, hop: w.hop, arms: joy && lit ? 'show' : 'wave', look: joy && lit ? 1 : -1 });
  } },
  // The canopy crew's camp, still grey with the Hush. Every light feeds the stove, the haze thins, and the crew sit up and complain.
  fall: { at: (i, G) => [15.2 + (i % 6 - 2.5) * .34, G(15) - 1.95 - (i % 2) * .3], draw(g, o) {
    const { G, t, time, joy, open } = o, y = G(9.5) + .1, Y = G(15.2) + .1; let fire = 0; for (let i = 0; i < 6; i++) fire += o.in(i); const well = clamp(joy * (.45 + fire / 8));
    line(g, [[12.4, Y], [12.9, Y - 6]], CREAM, .75); line(g, [[12.4, Y], [12.9, Y - 6]], '#5a2a1c', .45); line(g, [[20, G(20) + .1], [19.5, G(20) - 6]], CREAM, .75); line(g, [[20, G(20) + .1], [19.5, G(20) - 6]], '#5a2a1c', .45); cut(g, '#c92452', () => { g.moveTo(12.4, Y - 5.6); g.quadraticCurveTo(16.2, Y - 7.6, 20, Y - 5.7); g.quadraticCurveTo(19, Y - 5.1, 18.2, Y - 5.3); g.quadraticCurveTo(17.3, Y - 4.8, 16.2, Y - 5.3); g.quadraticCurveTo(15.2, Y - 4.8, 14.2, Y - 5.2); g.quadraticCurveTo(13.3, Y - 5, 12.4, Y - 5.6); }); poly(g, [[14.6, Y - 6.35], [16.2, Y - 6.65], [17.7, Y - 6.35], [16.2, Y - 5.6]], '#ff7038');
    shape(g, '#5ff0d8', [[6.9, y], [9.6, y - 5.2], [12.3, y]]); poly(g, [[8.9, y], [9.6, y - 4.6], [10.3, y]], '#2fb5a8'); g.fillStyle = mix(INK, '#ffcf6a', open); g.beginPath(); g.moveTo(9.6, y - 3.3); g.lineTo(9.6 - .95 * (.35 + open * .65), y); g.lineTo(9.6 + .95 * (.35 + open * .65), y); g.fill(); if (open) halo(g, 9.6, y - 1.2, 2.4, '#ffcf6a', .5 * open); poly(g, [[9.6, y - 3.4], [10.55, y], [10.55 + open * .9, y - .4 * open], [10.3, y - 2]], '#bffbf0'); line(g, [[9.6, y - 5.2], [9.6, y - 6]], CREAM, .2); shape(g, '#ff9b8a', [[9.6, y - 6.1], [10.6 + Math.sin(time * 4) * .12, y - 5.75], [9.6, y - 5.4]], .2);
    crew: for (const [k, x, d] of [[0, 13.4, 1], [3, 17.3, -1], [4, 18.8, -1]]) { const q = G(x) + .1; slab(g, x - .75, q - .5, 1.5, .5, '#7a3f1d', .24); disc(g, x - .55, q - .25, .22, '#d99a5a'); g.save(); g.translate(x, q - .42); g.rotate((1 - well) * .3 * d); g.scale(.85, .85); folk(g, 0, 0, k, time * (o.calm ? .5 : 1), well > .5 ? 1 : 0); if (well < 1) { g.globalAlpha = .6 * (1 - well); oval(g, 0, -.95, .7, 1, HUSH); g.globalAlpha = 1; } g.restore(); }
    line(g, [[14.4, Y], [14.7, Y - 1]], INK, .22); line(g, [[16, Y], [15.7, Y - 1]], INK, .22); if (fire) halo(g, 15.2, Y - 1.9, 1.6 + fire * .45, '#ffb03a', .85); for (let k = 0; k < 3 && fire; k++) { const f = (.7 + fire * .15 + joy * .35) * [1, .72, .46][k], w = [.85, .6, .34][k], s = o.calm ? 0 : Math.sin(time * 9 + k) * .16; g.fillStyle = ['#ff5a3a', '#ffb03a', '#fff3b0'][k]; g.beginPath(); g.moveTo(15.2 - w, Y - 1.4); g.quadraticCurveTo(15.2 - w, Y - 1.4 - f, 15.2 + s, Y - 1.4 - f * 1.5); g.quadraticCurveTo(15.2 + w, Y - 1.4 - f, 15.2 + w, Y - 1.4); g.fill(); }
    cut(g, '#4a5078', () => { g.moveTo(14.05, Y - 1.6); g.lineTo(16.35, Y - 1.6); g.quadraticCurveTo(16.2, Y - .6, 15.2, Y - .6); g.quadraticCurveTo(14.2, Y - .6, 14.05, Y - 1.6); g.closePath(); }, .3); for (let i = 0; i < 6; i++) disc(g, 14.35 + i * .34, Y - 1.35, .12, o.in(i) ? LIGHT : '#2a2f50');
    const haze = 1 - clamp(fire / 9 + joy * .7); if (haze > .02) for (let k = 0; k < 5; k++) { g.globalAlpha = .5 * haze; oval(g, 13.2 + k * 1.5 + Math.sin(time * .5 + k) * .4, Y - 2.4 - k % 2 * 1.1 - joy * 1.5, 1.7, .5, HUSH); } g.globalAlpha = 1;
    if (t >= .3) person(g, 'Nurse Sorrel', o.come.x, G(o.come.x) + .1, { t: time, hop: o.come.hop || joy * .25, arms: joy ? 'up' : 'wave' });
  } }
};

// ---- for the game: has, spot and draw. Anything without a scene keeps the six houses.
const last = new WeakMap(), flat = C => { if (!last.has(C)) last.set(C, C.pieces.filter(p => p.main).pop()); return last.get(C); }, of = C => C.daily ? null : SCENES[C.day || C.id], G = C => { const p = flat(C); return x => A.yAt(p, C.end + x); };
const has = C => !!(of(C) && root.Faces);
// Drawn a little smaller, towards the courier, so that a nearly square screen sees the far end too.
const K = .92, X0 = 5.5, spot = (C, i) => { const q = G(C), b = q(X0), [x, y] = of(C).at(i, q); return [C.end + X0 + (x - X0) * K, b + (y - b) * K]; };
// q: t seconds since the line or -1, hit when the music lands, home the lights sent (each in when it has landed), jobs done, calm.
function draw(g, C, time, x1, q) {
  if (x1 < C.end + 5) return; const { t, hit } = q, home = q.home, n = home.filter(h => h.in).length;
  const b = G(C)(X0); g.save(); g.translate(C.end + X0, b); g.scale(K, K); g.translate(-X0, -b); of(C).draw(g, { g, G: G(C), t, hit, n, time, calm: q.calm, jobs: q.jobs, in: i => home.some(h => h.in && h.home % 6 === i) ? 1 : 0, open: ease((t - DOOR) / .4), come: walk((t - .4) / .8, 9.7, 6.6), joy: t < 0 ? 0 : ease((t - hit) / .45) }); g.restore();
}
// Two moments a scene can be heard: the door, and what they do with the light. Each once, as the clock passes it, whatever the frame rate.
const DOOR = .15, cue = (C, was, now, hit, lights) => { const q = root.Sound; if (!has(C) || !q || !q.arrive) return; const id = C.day || C.id; if (was < DOOR && now >= DOOR) q.arrive(id, 'door', lights); if (lights && was < hit && now >= hit) q.arrive(id, 'light', lights); };
root.Arrivals = { SCENES, has, spot, draw, cue, person, tools: { line, oval, slab, cut, shape, box, lamp, door, walk, crowd, mote, steam, clamp, ease, pop } };
})(typeof window === 'undefined' ? globalThis : window);
