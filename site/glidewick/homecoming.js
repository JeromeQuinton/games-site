// Homecoming: once Homeward is back, each village sends a little of itself down the other villages' roads.
// Looks only: drawn behind the road, the pickups and the runner. Nothing is saved, and it never touches a rule or a time.
(function (root) {
const TAU = Math.PI * 2, SIZE = 64;
const GIFTS = [
  { id: 'leaves', glow: '#a8e07a', from: 'Sunleaf' },
  { id: 'glass', glow: '#8fe3ff', from: 'Highglass' },
  { id: 'lanterns', glow: '#ff9a5c', from: 'Cinderwick' },
  { id: 'notes', glow: '#c9a4ff', from: 'Candlemere' }
];
const COUNT = 16, FEW = 8;

// A road never gets its own village's gift, and a region's roads take turns between the other three.
function gift(zone, n) { return (zone + 1 + n % 3) % 4; }
// Which gift this ride carries, or -1 for none.
function ask(o) { return o.home && !o.calm && !o.weather && !o.rush && (o.kind === 'day' || o.kind === 'night' || o.kind === 'trip') && o.zone >= 0 && o.n >= 0 ? gift(o.zone, o.n) : -1; }

// Where piece i is, in shares of the screen. `far` is 0 for the furthest and 1 for the nearest.
const frac = v => v - Math.floor(v), pick = (i, k) => frac(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
function piece(i, time, camX) {
  const far = pick(i, 1), x = frac(pick(i, 2) - time * (.012 + far * .02) - camX * (.0025 + far * .0045)) * 1.2 - .1;
  const y = .16 + pick(i, 3) * .5 + Math.sin(time * (.5 + far * .5) + i * 2.4) * .035;
  return { x, y, far, turn: Math.sin(time * (.7 + pick(i, 4) * .8) + i) * .7 + i, look: i % 2 };
}

const paint = [
  (g, k) => { g.fillStyle = k ? '#ffc56b' : '#8fd46a'; g.beginPath(); g.moveTo(8, 32); g.quadraticCurveTo(26, 8, 56, 30); g.quadraticCurveTo(30, 54, 8, 32); g.fill(); g.strokeStyle = '#ffffff88'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(12, 32); g.quadraticCurveTo(30, 28, 50, 30); g.stroke(); },
  (g, k) => { const p = k ? [[32, 4], [46, 30], [34, 60], [22, 26]] : [[20, 10], [48, 22], [40, 50], [16, 38]]; g.fillStyle = k ? '#c8f4ff' : '#8fdcf5'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.fill(); g.fillStyle = '#ffffffaa'; g.beginPath(); g.moveTo(...p[0]); g.lineTo(...p[1]); g.lineTo(32, 32); g.fill(); },
  (g, k) => { const h = g.createRadialGradient(32, 34, 2, 32, 34, 30); h.addColorStop(0, '#ffb060aa'); h.addColorStop(1, '#ffb06000'); g.fillStyle = h; g.fillRect(0, 0, 64, 64); g.fillStyle = k ? '#ff8a5c' : '#f2745f'; g.beginPath(); g.ellipse(32, 33, 12, 16, 0, 0, TAU); g.fill(); g.fillStyle = '#ffe0a8'; g.beginPath(); g.ellipse(32, 35, 6, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#6b3a4a'; g.fillRect(25, 14, 14, 4); g.fillRect(25, 47, 14, 3); },
  (g, k) => { g.fillStyle = g.strokeStyle = k ? '#e6d2ff' : '#c39bff'; g.lineWidth = 5; g.beginPath(); g.ellipse(22, 48, 10, 7.5, -.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(30, 46); g.lineTo(30, 12); if (k) g.quadraticCurveTo(34, 24, 47, 26); else { g.lineTo(52, 8); g.lineTo(52, 40); } g.stroke(); if (!k) { g.beginPath(); g.ellipse(44, 42, 10, 7.5, -.4, 0, TAU); g.fill(); } }
];
const kept = {};
function sprite(id, k) { const key = id * 2 + k; if (!kept[key]) { const c = document.createElement('canvas'); c.width = c.height = SIZE; paint[id](c.getContext('2d'), k); kept[key] = c; } return kept[key]; }

function draw(g, W, H, id, o) {
  if (id < 0) return;
  const n = o.lite ? FEW : COUNT; g.save();
  root.Art.halo(g, W * .62, H * .62, H * .75, GIFTS[id].glow, .2);
  for (let i = 0; i < n; i++) {
    const p = piece(i, o.time, o.x), r = H * (.026 + p.far * .03), a = p.turn * (id > 1 ? .3 : 1) - (id > 1 ? i * .3 : 0);
    g.globalAlpha = .4 + p.far * .35; g.save(); g.translate(p.x * W, p.y * H); g.rotate(a); g.drawImage(sprite(id, p.look), -r, -r, r * 2, r * 2); g.restore();
  }
  g.restore();
}
root.Homecoming = { GIFTS, COUNT, FEW, gift, ask, piece, draw };
})(typeof window === 'undefined' ? globalThis : window);
