// What the giants left behind, and one who swims by: eight places where the road runs through something enormous, half of it nearer than you. Drawing only; nothing here can be touched.
(function (root) {
const A = root.Art, { leaf, disc, halo, mix, CREAM, INK, LIGHT } = A, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Each sits in the middle of a long clear stretch: no edge, thorn, bell or ring while its near side passes. test/giants.test.js checks this.
const AT = { fork: ['whale', 393], bough: ['whale', 495, 5], wind: ['skin', 628], glass: ['skin', 276], belt: ['pipe', 464], boom: ['pipe', 408], chime: ['antler', 706], pale: ['antler', 634] };
// At night Glass has a thorn just there, so nothing stands in front of it.
const find = C => C.id === 'glass-night' ? null : C.long && !(AT[C.id] && AT[C.id][1] < C.half + 20) ? null : AT[C.day || C.id], NEAR = .3;
let eye = 0;
// Nearer things slide faster than the road and farther ones slower. z runs from -1, behind, to 1, in front.
const sx = (x, z) => eye + (x - eye) * (1 + z * NEAR);
// A hoop over the road: its left foot stands behind, its right foot in front. Points from u0 to u1.
const hoop = (x, y, r, top, u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => { const u = u0 + (u1 - u0) * i / n, a = Math.PI * u; return [sx(x - r * Math.cos(a), -Math.cos(a)), y + 15 - (top + 15) * Math.pow(Math.sin(a), .55), u]; });
const line = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
const normal = (P, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; };
const DRAW = {
  // Mossback, swimming over: his belly above the road, one fin behind it and one in front.
  whale(g, x, y, t, time, front, up = 0) {
    const s = Math.sin(time * .9), by = y - 19 - up + s * .5, fin = (z, tip, c, rim) => { const a = sx(x + 3, z * .3), b = sx(x + 4.6, z), e = sx(x - 1 + s * .8, z), ey = y + tip + s * .6; for (const [k, col] of [[.32, INK], [0, c]]) { g.fillStyle = col; g.beginPath(); g.moveTo(a - 3.4 - k, by + 4); g.bezierCurveTo(b - 3.2 - k, y - 10 - up, b - 2.2 - k, y - 4, e - k, ey + k); g.bezierCurveTo(b + .2 + k, y - 3.6, b + 1.4 + k, y - 9 - up, a + 3.6 + k, by + 4); g.closePath(); g.fill(); } g.strokeStyle = rim; g.lineWidth = .24; for (const q of [-.7, .5]) { g.beginPath(); g.moveTo(a + q * 2, by + 5.4); g.quadraticCurveTo(b + q, y - 8, e + .4 + q * .5, ey - 3.4); g.stroke(); } };
    if (front) return fin(1, 1.4, '#2f7590', '#8fd3d8'); fin(-1, -3, '#1f4d6b', '#3a7891'); const X = v => sx(x + v, -.15);
    g.fillStyle = INK; g.beginPath(); g.ellipse(X(0), by, 27.4, 8.9, .02, 0, TAU); g.fill(); g.fillStyle = '#2f6f8f'; g.beginPath(); g.ellipse(X(0), by, 27, 8.5, .02, 0, TAU); g.fill(); g.save(); g.clip(); g.fillStyle = '#bfe8e0'; g.beginPath(); g.ellipse(X(5), by + 9.4, 25, 7.6, -.03, 0, TAU); g.fill(); g.strokeStyle = '#8cc6c6'; g.lineWidth = .28; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(X(8 + i * .8), by + 9.6, 22 - i * 2.6, 7 - i * .8, -.03, Math.PI * 1.02, Math.PI * 1.96); g.stroke(); } g.fillStyle = '#5aa84a'; g.beginPath(); g.ellipse(X(-2), by - 8, 25, 3.6, 0, 0, TAU); g.fill(); g.restore();
    disc(g, X(20), by + .6, 1.3, CREAM); disc(g, X(20.3), by + .9, .85, INK); disc(g, X(20.6), by + .6, .26, CREAM); g.fillStyle = '#2f6f8f'; g.beginPath(); g.moveTo(X(-24), by - 3); g.quadraticCurveTo(X(-34), by - 2, X(-41), by - 7 + s * 2.4); g.quadraticCurveTo(X(-38), by, X(-42), by + 5 + s * 2.4); g.quadraticCurveTo(X(-33), by + 2.4, X(-24), by + 3.4); g.fill();
  },
  // A skin Isinglass has shed: two loops of clear scales, still catching the light.
  skin(g, x, y, t, time, front) {
    for (const [o, r, top] of front ? [[0, 5, 17], [11, 4.4, 14.5]] : [[11, 4.4, 14.5], [0, 5, 17]]) { const P = hoop(x + o - 5, y, r, top, front ? .5 : 0, front ? 1 : .5, 18), hue = i => ['#8fe8ff', '#b9a4ff', '#ff9ac8', '#8ff5d0'][i % 4];
      g.globalAlpha = front ? .96 : .8; line(g, P, 2.1, '#12324f'); line(g, P, 1.6, front ? '#4fa9c4' : '#2f7d9c'); g.globalAlpha = 1; P.forEach((p, i) => { if (i % 2) return; const [nx, ny] = normal(P, i); g.strokeStyle = hue(i / 2 + (time * .8 | 0)); g.lineWidth = .3; g.beginPath(); g.moveTo(p[0] - nx * .7, p[1] - ny * .7); g.lineTo(p[0] + nx * .7, p[1] + ny * .7); g.stroke(); if (i % 4 === 0 && p[1] < y - 6) leaf(g, p[0] + nx * .9, p[1] + ny * .9, 2.5, .62, Math.atan2(ny, nx) + .35 + Math.sin(time * 1.6 + i) * .08, hue(i / 4), '#ffffff88'); }); }
  },
  // One of Old Thrum's spare arms: riveted pipe, warm at the joints.
  pipe(g, x, y, t, time, front) {
    const P = hoop(x, y, 6.4, 17.5, front ? .5 : 0, front ? 1 : .5, 20); line(g, P, 2.5, INK); line(g, P, 1.95, front ? '#1f8a80' : '#17635f'); line(g, P.map(p => [p[0] - .45, p[1]]), .3, front ? '#7fe0cc' : '#3b8f86');
    P.forEach((p, i) => { if (i % 5 !== (front ? 0 : 1)) return; const [nx, ny] = normal(P, i), hot = .5 + .3 * Math.sin(time * 2 + i); if (p[1] < y - 4) halo(g, p[0], p[1], 3, '#ff9d3c', hot); g.lineCap = 'butt'; for (const [w, c, l] of [[1.5, INK, 1.75], [1, '#c8662f', 1.5], [.28, '#ffd98a', 1.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0] - nx * l, p[1] - ny * l); g.lineTo(p[0] + nx * l, p[1] + ny * l); g.stroke(); } g.lineCap = 'round'; });
  },
  // An antler Hollow dropped, long ago. Fireflies have moved in.
  antler(g, x, y, t, time, front) {
    const P = hoop(x, y, 6.2, 16.5, front ? .5 : 0, front ? 1 : .5, 18), T = front ? [[2, 6, .5], [7, 5, .9]] : [[7, 4.6, -.7], [12, 6.4, -.45], [16, 5.4, -.1]], tip = [];
    for (const [k, c] of [[.6, INK], [0, front ? '#f2dfb0' : '#b9a67c']]) { for (const [i, l, b] of T) { const p = P[i], ex = p[0] + b * l + b * 1.6, ey = p[1] - l; g.strokeStyle = c; g.lineWidth = 1 + k; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + b * l * 1.3, p[1] - l * .3, ex, ey); g.stroke(); if (!k) tip.push([ex, ey]); } line(g, P, 1.7 + k, c); }
    line(g, P.map(p => [p[0] - .35, p[1]]), .24, front ? '#fff6d8' : '#d8c696'); tip.forEach(([a, b], i) => { const q = time * .9 + i * 2; halo(g, a, b, 2.4, '#d8ff8a', .7); disc(g, a + Math.sin(q) * .7, b - .6 + Math.cos(q * 1.3) * .5, .24, '#f4ffc8'); });
  }
};
function pass(g, S, C, t, time, front) { const q = find(C); if (!q || Math.abs(S.x - q[1]) > 58) return; eye = S.x; g.save(); g.lineCap = g.lineJoin = 'round'; DRAW[q[0]](g, q[1], Core.mainY(C, q[1]), t, time, front, q[2]); g.restore(); }
// Room to see it whole: the view eases out as you come near.
const view = (S, C) => { const q = find(C); return q ? 5 * clamp((30 - Math.abs(S.x - q[1] + 6)) / 14, 0, 1) : 0; };
root.Giants = { AT, find, pass, view, NEAR };
})(globalThis);
