// The carved look: every body part is painted once, with stone, moss, light and shadow, and then moved about as a picture.
// Painting once and moving pictures is also quicker than drawing the old shapes afresh each frame.
(function (root) {
const A = root.Art, TAU = Math.PI * 2, INK = '#241a1c';
let t, rnd;   // the canvas being painted on, and this part's own dice
const dice = n => () => { n = n + 0x6D2B79F5 | 0; let k = Math.imul(n ^ n >>> 15, 1 | n); k = k + Math.imul(k ^ k >>> 7, 61 | k) ^ k; return ((k ^ k >>> 14) >>> 0) / 4294967296; };
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

// ---------- shapes: a path and the box round it ----------
const box = pts => { const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y); return [x, y, Math.max(...X) - x, Math.max(...Y) - y]; };
function hew(pts, r = 2) { // a hewn block: straight sides, softened corners
  const p = new Path2D(), n = pts.length; for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], q = (u, v) => { const d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, k = Math.min(.5, r / d); return [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k]; }, s = q(b, a), e = q(b, c); i ? p.lineTo(...s) : p.moveTo(...s); p.quadraticCurveTo(b[0], b[1], ...e); } p.closePath(); return { p, b: box(pts) };
}
const lump = (x, y, rx, ry, n = 9, rough = .1, turn = 0) => { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + turn, k = 1 + (rnd() - .5) * 2 * rough; pts.push([x + Math.cos(a) * rx * k * 1.06, y + Math.sin(a) * ry * k * 1.06]); } return hew(pts, Math.min(rx, ry) * .42); };
const egg = (x, y, rx, ry, turn = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, turn, 0, TAU); const R = Math.max(rx, ry); return { p, b: turn ? [x - R, y - R, R * 2, R * 2] : [x - rx, y - ry, rx * 2, ry * 2] }; };
const slab = (x, y, w, h, r = 2) => hew([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const blade = (x, y, len, w, turn, bend = .15) => { const q = (u, v) => [x + Math.cos(turn) * u - Math.sin(turn) * v, y + Math.sin(turn) * u + Math.cos(turn) * v], p = new Path2D(), k = len * bend; p.moveTo(...q(0, 0)); p.quadraticCurveTo(...q(len * .4, -w + k), ...q(len, k)); p.quadraticCurveTo(...q(len * .45, w + k), ...q(0, 0)); p.closePath(); return { p, b: box([q(0, -w), q(0, w), q(len, k - w), q(len, k + w)]), mid: [q(0, 0), q(len * .45, k), q(len * .92, k)] }; };

// ---------- paint ----------
const crack = (x, y, a, len) => { const pts = [[x, y]]; for (let i = 0; i < 4; i++) { a += (rnd() - .5) * 1.3; x += Math.cos(a) * len / 4; y += Math.sin(a) * len / 4; pts.push([x, y]); } for (const [d, w, c] of [[.55, .8, '#ffffff66'], [0, .9, '#2a1f2288']]) { t.beginPath(); pts.forEach(([u, v], i) => i ? t.lineTo(u + d, v + d) : t.moveTo(u + d, v + d)); t.lineWidth = w; t.strokeStyle = c; t.stroke(); } };
// one solid thing, lit from the top left. "kind" decides its grain.
function solid(s, col, kind = 'stone', o = {}) {
  const [x, y, w, h] = s.b, big = Math.max(w, h), e = o.edge ?? Math.max(.9, Math.min(2.6, big * .09)); t.lineJoin = t.lineCap = 'round';
  if (o.ink !== 0) { t.strokeStyle = INK; t.lineWidth = o.ink || 2.7; t.stroke(s.p); }
  t.save(); t.clip(s.p); t.fillStyle = col; t.fillRect(x - 2, y - 2, w + 4, h + 4);
  const v = Math.max(...[1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16))) - Math.min(...[1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16))) > 70, dark = mix(col, '#2a1030', .72);   // bright colours stay bright: their shadows are a deeper shade of the same colour
  let G = t.createLinearGradient(x, y, x + w * .55, y + h); G.addColorStop(0, v ? '#fff3cf80' : '#fff3cfaa'); G.addColorStop(.42, '#fff3cf00'); G.addColorStop(.55, dark + '00'); G.addColorStop(1, dark + (v ? '90' : '70')); 
  if (kind === 'stone' || kind === 'clay') for (let i = 0; i < Math.min(26, 4 + w * h / 28); i++) { // chipped faces
    const a = x + rnd() * w, b = y + rnd() * h, r = (.12 + rnd() * .2) * big; t.fillStyle = (rnd() < .5 ? '#ffffff' : '#30283a') + (kind === 'clay' || v ? '10' : '1e'); t.beginPath(); for (let k = 0; k < 4; k++) { const q = k * 1.571 + rnd(); t.lineTo(a + Math.cos(q) * r, b + Math.sin(q) * r); } t.fill(); }
  t.fillStyle = G; t.fillRect(x - 2, y - 2, w + 4, h + 4);
  if (kind === 'stone' || kind === 'clay') for (let i = 0; i < w * h / 22; i++) { t.fillStyle = rnd() < .5 ? '#ffffff38' : '#2a1f2238'; const r = .25 + rnd() * .45; t.fillRect(x + rnd() * w, y + rnd() * h, r * 1.6, r); }
  if (kind === 'metal') { G = t.createLinearGradient(x, y, x + w, y + h * .3); G.addColorStop(.12, '#ffffff00'); G.addColorStop(.26, '#ffffffb0'); G.addColorStop(.38, '#ffffff10'); G.addColorStop(.8, '#ffffff00'); G.addColorStop(.92, '#ffffff50'); G.addColorStop(1, '#ffffff00'); t.fillStyle = G; t.fillRect(x, y, w, h); }
  for (const [k, c] of [[1.5, dark + '55'], [.8, dark + '80']]) { t.strokeStyle = c; t.lineWidth = e * 2 * k; t.save(); t.translate(-e * .45, -e * .6); t.stroke(s.p); t.restore(); }   // the dark side
  for (const [k, c] of [[1.2, '#fff6d655'], [.55, '#fffbe8c0']]) { t.strokeStyle = c; t.lineWidth = e * k; t.save(); t.translate(e * .5, e * .62); t.beginPath(); t.rect(x - 4, y - 4, w * .86 + 4, h * .74 + 4); t.clip(); t.stroke(s.p); t.restore(); }   // the lit edge
  if (o.cracks ?? (kind === 'stone' && big > 12)) for (let i = 0; i < (o.cracks || 2); i++) crack(x + rnd() * w, y + rnd() * h, rnd() * 6, big * (.25 + rnd() * .3));
  t.restore();
}
const leafy = (x, y, len, w, turn, col = '#6fae3a', bend) => { const s = blade(x, y, len, w, turn, bend); solid(s, col, 'leaf', { ink: 2.2, edge: .9 }); t.strokeStyle = '#1f3a1a77'; t.lineWidth = .7; t.beginPath(); t.moveTo(...s.mid[0]); t.quadraticCurveTo(...s.mid[1], ...s.mid[2]); t.stroke(); };
// a cushion of moss: dark clumps underneath, bright ones on top, a few blades and sometimes a flower
function moss(x, y, w, h, o = {}) {
  const c = o.c || ['#2f5a24', '#4d8a2c', '#7dbb35', '#b7e052'], n = Math.max(5, Math.round(w * 1.1)); t.fillStyle = INK; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1; t.beginPath(); t.arc(x + u * w / 2, y - Math.sqrt(1 - u * u) * h * .5 + rnd(), h * .3 + 1.4, 0, TAU); t.fill(); }
  c.forEach((k, j) => { t.fillStyle = k; for (let i = 0; i < n * (j === 3 ? .8 : 1.3); i++) { const u = rnd() * 2 - 1, v = Math.sqrt(1 - u * u), r = h * (.3 - j * .055) * (.7 + rnd() * .6); t.beginPath(); t.ellipse(x + u * w / 2 - j * .25, y - v * h * .5 * (.4 + rnd() * .75) - j * h * .07, r * 1.15, r, 0, 0, TAU); t.fill(); } });
  for (let i = 0; i < w / 5; i++) { const u = (rnd() * 2 - 1) * .8, a = x + u * w / 2, b = y - h * .75 * Math.sqrt(1 - u * u); t.strokeStyle = c[3]; t.lineWidth = .8; t.beginPath(); t.moveTo(a, b + 1); t.quadraticCurveTo(a + u, b - 1.5, a + u * 3 + (rnd() - .5) * 2, b - 2.6 - rnd() * 1.6); t.stroke(); }
}
const drip = (x, y, len, c = '#5d9a30') => { for (const [k, w] of [[INK, 3], [c, 1.5]]) { t.strokeStyle = k; t.lineWidth = w; t.lineCap = 'round'; t.beginPath(); t.moveTo(x, y); t.quadraticCurveTo(x + 1.6, y + len * .5, x - .6, y + len); t.stroke(); } for (let i = 0; i < len / 2.6; i++) { t.fillStyle = i % 2 ? '#8cc63f' : c; t.beginPath(); t.ellipse(x + (i % 2 ? 1.6 : -1.4), y + 1.5 + i * 2.6, 1.5, 1, i % 2 ? .6 : -.6, 0, TAU); t.fill(); } };
const flower = (x, y, r, c = '#ff7fb0', heart = '#ffd23f') => { for (const [k, q] of [[INK, 1.3], [c, 0]]) { t.fillStyle = k; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .4; t.beginPath(); t.arc(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .5 + q, 0, TAU); t.fill(); } } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .4; t.fillStyle = '#ffffff70'; t.beginPath(); t.arc(x + Math.cos(a) * r * .62 - r * .12, y + Math.sin(a) * r * .62 - r * .15, r * .24, 0, TAU); t.fill(); } t.fillStyle = heart; t.beginPath(); t.arc(x, y, r * .34, 0, TAU); t.fill(); };
const shine = (x, y, r, col, a = 'cc') => { const G = t.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, col + a); G.addColorStop(.35, col + '66'); G.addColorStop(1, col + '00'); t.fillStyle = G; t.beginPath(); t.arc(x, y, r, 0, TAU); t.fill(); };
const rune = (col, w, ...lines) => { for (const [c, k] of [[col + '40', w * 3.4], [col + '88', w * 2], [col, w], ['#ffffffcc', w * .42]]) { t.strokeStyle = c; t.lineWidth = k; t.lineCap = t.lineJoin = 'round'; for (const L of lines) { t.beginPath(); L.forEach(([x, y], i) => i ? t.lineTo(x, y) : t.moveTo(x, y)); t.stroke(); } } };
const coil = (x, y, r, turn = 0, way = 1) => { const L = []; for (let i = 0; i < 17; i++) { const a = turn + way * i * .5, k = r * (1 - i / 21); L.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } return L; };
// eyes that glow from inside a dark hollow
const look = (list, col, shut) => { for (const [x, y, r, k = 1.15] of list) { if (shut) { rune(col, r * .5, [[x - r, y], [x, y + r * .5], [x + r, y]]); continue; } shine(x, y, r * 3.1, col); t.fillStyle = mix(col, '#ffffff', .1); t.beginPath(); t.ellipse(x, y, r, r * k, 0, 0, TAU); t.fill(); t.fillStyle = '#ffffff'; t.beginPath(); t.ellipse(x - r * .12, y - r * .15, r * .55, r * .6 * k, 0, 0, TAU); t.fill(); } };
const hollow = s => { t.strokeStyle = INK; t.lineWidth = 1.6; t.stroke(s.p); t.save(); t.clip(s.p); t.fillStyle = '#1a1418'; t.fillRect(...s.b); t.strokeStyle = '#00000090'; t.lineWidth = 4; t.save(); t.translate(1, 1.4); t.stroke(s.p); t.restore(); t.restore(); t.strokeStyle = '#ffffff50'; t.lineWidth = .7; t.save(); t.translate(.5, 1); t.stroke(s.p); t.restore(); };

// ---------- pictures of parts ----------
const shelf = new Map(), M = 6; let seed = 1;
// Parts are painted on an easel, then the empty border is cut off. The border costs a phone as much to draw as the part itself.
const easel = (w, h) => { const e = document.createElement('canvas'); e.width = w; e.height = h; return e.getContext('2d', { willReadFrequently: true }); };
function trim(q) { // { c: the picture, x, y: where its corner was on the easel }
  const e = q.canvas, w = e.width, h = e.height, d = new Uint32Array(q.getImageData(0, 0, w, h).data.buffer); let top = 0, foot = h - 1, left = w, right = -1; const bare = y => { for (let i = y * w, n = i + w; i < n; i++) if (d[i]) return false; return true; };
  while (top < h && bare(top)) top++; while (foot > top && bare(foot)) foot--; for (let y = top; y <= foot; y++) { const o = y * w; for (let x = 0; x < left; x++) if (d[o + x]) { left = x; break; } for (let x = w - 1; x > right; x--) if (d[o + x]) { right = x; break; } }
  if (right < 0) { left = top = 0; right = foot = 0; } left = Math.max(0, left - 1); top = Math.max(0, top - 1); right = Math.min(w - 1, right + 1); foot = Math.min(h - 1, foot + 1);   // one clear pixel all round keeps the edges soft
  const c = document.createElement('canvas'); c.width = right - left + 1; c.height = foot - top + 1; c.getContext('2d').drawImage(e, -left, -top); return { c, x: left, y: top };
}
function part(name, [x, y, w, h], paint) { return { name, x: x - M, y: y - M, w: w + M * 2, h: h + M * 2, paint, id: seed++ }; }
function picture(p, res, tag = '') { const key = p.name + tag + '@' + res; let c = shelf.get(key); if (!c) { painted++; const keep = [t, rnd]; t = easel(Math.ceil(p.w * res), Math.ceil(p.h * res)); rnd = dice(p.id * 7919); t.scale(res, res); t.translate(-p.x, -p.y); try { p.paint(tag); c = trim(t); } finally { [t, rnd] = keep; } shelf.set(key, c); } return c; }
// The game's own canvas paints every part at one fixed size, so a character that grows for a moment never has to be painted again mid-fight.
let res = 4, painted = 0; const fixed = new Map(), scaleOf = ctx => { if (fixed.has(ctx)) return fixed.get(ctx); const m = ctx.getTransform(); return Math.max(2, Math.min(9, Math.ceil(Math.hypot(m.a, m.b) - .05))); };
// put a part down: moved by dx, dy and turned about a joint
let bent = null, flat = null;   // how the mate being drawn leans, from poise.js. Its feet stay where they are
function lean(ctx, b) { ctx.translate(b.x, b.hip); ctx.rotate(b.a); ctx.scale(b.w, b.h); ctx.translate(0, -b.hip); }
function set(ctx, p, dx = 0, dy = 0, turn = 0, jx = 0, jy = 0, sx = 1, sy = 1, tag) {
  if (bent && p.foot) { const b = bent; bent = null; ctx.save(); ctx.setTransform(flat); set(ctx, p, dx, dy, turn, jx, jy, sx, sy, tag); ctx.restore(); bent = b; return; }
  if (bent && turn < .02 && turn > -.02) turn = 0;   // too small to see, and any turn is painted the slow way
  const c = picture(p, res, tag), w = c.c.width / res, h = c.c.height / res; if (!turn && sx === 1 && sy === 1) return ctx.drawImage(c.c, p.x + dx + c.x / res, p.y + dy + c.y / res, w, h);
  ctx.save(); ctx.translate(jx + dx, jy + dy); ctx.rotate(turn); ctx.scale(sx, sy); ctx.drawImage(c.c, p.x - jx + c.x / res, p.y - jy + c.y / res, w, h); ctx.restore();
}

// ---------- the mates ----------
const S = { tuff: '#96978a', tuffd: '#74776d', knight: '#a3b3b0', knightd: '#76898a', hare: '#d6c9b0', hared: '#b3a58c', clay: '#cf6e3c', clayd: '#a44f2a', bronze: '#d99a35', bronzed: '#a4691f', owl: '#5567b8', owld: '#3c4a90' };
const P = {
  tuffLegs: part('tuffLegs', [-15, -12, 32, 13], () => { solid(hew([[-14, -10], [-2, -11], [-1, 0], [-15, 0]], 3), S.tuffd); solid(hew([[3, -11], [14, -10], [16, 0], [2, 0]], 3), S.tuffd); }),
  tuffBody: part('tuffBody', [-20, -48, 42, 42], () => { solid(hew([[-14, -36], [0, -41], [15, -36], [19, -22], [14, -8], [-12, -7], [-19, -20]], 7), S.tuff, 'stone', { cracks: 3 }); solid(lump(-15, -29, 7, 6, 7), S.tuffd); solid(lump(16, -29, 6, 6, 7), S.tuff);
    hollow(hew([[-6, -28], [15, -29], [16, -18], [-4, -17]], 4)); solid(hew([[-4, -16], [15, -17], [12, -9], [-1, -8]], 3), mix(S.tuff, '#ffffff', .12), 'stone', { cracks: 1 }); solid(hew([[-8, -32], [16, -33], [18, -27], [-7, -26]], 3), S.tuff, 'stone', { cracks: 1 });
    moss(-13, -31, 15, 9); moss(3, -35, 25, 12); drip(-17, -28, 9); drip(17, -32, 6); leafy(1, -42, 9, 3, -2.2, '#7dbb35'); leafy(2, -42, 9, 3, -.8, '#8fd044'); flower(-10, -36, 3.3, '#fff6e0'); }),
  tuffEyes: part('tuffEyes', [-8, -32, 28, 18], shut => look([[1, -22.5, 2.7], [10, -22.8, 2.7]], '#ffb52e', shut)),
  tuffArm: part('tuffArm', [-9, -9, 18, 18], () => { solid(lump(0, 0, 8.4, 8, 8, .08), S.tuff, 'stone', { cracks: 1 }); solid(lump(3.4, -3, 3.2, 3, 6), mix(S.tuff, '#ffffff', .2)); solid(lump(4.6, 2, 3.2, 3, 6), S.tuff); moss(-3, -4.5, 9, 5); }),
  fernCape: part('fernCape', [-24, -32, 26, 34], () => { for (const [l, w, a, c] of [[27, 5, 2.35, '#2f6a35'], [28, 5, 2.05, '#3f8a35'], [26, 5, 1.78, '#59a83a']]) leafy(-3, -27, l, w, a, c, -.05); }),
  fernLegs: part('fernLegs', [-10, -13, 22, 14], () => { for (const x of [-9, 2]) { solid(hew([[x + 1, -12], [x + 7, -12], [x + 7, -3], [x + 1, -3]], 1.5), S.knightd); solid(hew([[x - 1, -5], [x + 8, -5], [x + 10, 0], [x - 1, 0]], 2), S.knight, 'stone', { cracks: 0 }); } }),
  fernBody: part('fernBody', [-14, -30, 28, 22], () => { solid(hew([[-10, -27], [10, -27], [9, -10], [-8, -10]], 4), S.knight); solid(slab(-9, -13, 18, 4, 1.4), '#8b6a34', 'metal', { ink: 1.8 }); solid(lump(-11, -24, 5.4, 5, 7), S.knight); moss(-11, -26, 11, 6); }),
  fernHead: part('fernHead', [-20, -62, 36, 40], () => { for (const [l, a, c] of [[17, -2.75, '#3f8a35'], [21, -2.3, '#59a83a'], [20, -1.85, '#7dbb35']]) leafy(-2, -43, l, 4, a, c); solid(hew([[-11, -25], [-12, -38], [-6, -47], [5, -48], [12, -41], [12, -25]], 5), S.knight, 'stone', { cracks: 2 }); hollow(hew([[-3, -39], [13, -39], [13, -31], [-3, -31.5]], 2)); solid(hew([[-1, -29.5], [13, -29], [12, -25], [0, -25]], 1), S.knightd, 'stone', { cracks: 0 }); solid(hew([[2, -49], [6, -49], [7, -38], [3, -38]], 1.4), '#d9a441', 'metal', { ink: 1.8 }); moss(-7, -44, 10, 5); }),
  fernEyes: part('fernEyes', [-6, -42, 22, 14], shut => look([[1.5, -35, 2, 1.1], [8.6, -35, 2, 1.1]], '#5dffb0', shut)),
  fernShield: part('fernShield', [1, -29, 20, 26], () => { solid(hew([[2, -26], [11, -28], [20, -26], [19, -14], [11, -5], [3, -14]], 3.5), '#3f7f5a', 'metal', { cracks: 0 }); rune('#ffe27a', 1.1, [[11, -24], [11, -10]], [[11, -13], [6.5, -18], [7, -22]], [[11, -13], [15.5, -18], [15, -22]]); }),
  hareTail: part('hareTail', [-24, -22, 14, 14], () => solid(lump(-17, -14, 5, 5, 8), '#f4ead6')),
  hareLegs: part('hareLegs', [-15, -13, 32, 14], () => { solid(hew([[-14, -9], [-5, -13], [2, -6], [1, 0], [-15, 0]], 4), S.hared); solid(hew([[6, -10], [13, -10], [16, 0], [6, 0]], 2.5), S.hared); }),
  hareBody: part('hareBody', [-17, -30, 34, 26], () => { solid(hew([[-14, -21], [-5, -27], [9, -26], [14, -16], [10, -6], [-10, -5], [-16, -12]], 7), S.hare, 'stone', { cracks: 1 }); rune('#4fe3ff', .9, coil(-6, -14, 5, 1)); moss(-7, -25, 14, 6); }),
  hareHead: part('hareHead', [-4, -45, 30, 28], () => { solid(hew([[0, -36], [9, -42], [19, -37], [23, -28], [17, -21], [4, -21], [-2, -28]], 7), S.hare, 'stone', { cracks: 1 }); solid(egg(21, -29, 2.2, 1.7), '#e88f9d', 'leaf', { ink: 1.4 }); hollow(egg(12, -31.5, 4.8, 4.6)); rune('#4fe3ff', .8, [[3, -37], [7, -39], [11, -38]]); t.strokeStyle = INK; t.lineWidth = 1; t.beginPath(); t.moveTo(16, -24.5); t.quadraticCurveTo(19, -23.5, 21, -26); t.stroke(); flower(3, -39, 3, '#fff6e0'); }),
  hareEye: part('hareEye', [3, -41, 18, 18], shut => look([[12.6, -31.5, 2.7]], '#4fe3ff', shut)),
  hareEar: part('hareEar', [-7, -27, 14, 28], () => { solid(hew([[-3.6, 0], [-6, -14], [-2, -26], [3, -24], [4.6, -12], [3.6, 0]], 4), S.hare, 'stone', { cracks: 0 }); const s = hew([[-1.6, -3], [-3, -14], [-.6, -21], [1.4, -14], [1.4, -3]], 2); t.save(); t.clip(s.p); t.fillStyle = '#c98f86'; t.fillRect(...s.b); t.restore(); }),
  hareSling: part('hareSling', [9, -26, 20, 26], () => { t.strokeStyle = INK; t.lineWidth = 6; t.lineCap = 'round'; const Y = new Path2D('M19 -2 L19 -11 M19 -11 Q13 -14 13 -21 M19 -11 Q25 -14 25 -21'); t.stroke(Y); t.strokeStyle = '#9a6233'; t.lineWidth = 3.4; t.stroke(Y); t.strokeStyle = '#e0a765'; t.lineWidth = 1; t.translate(-.8, -.4); t.stroke(Y); }),
  pipLegs: part('pipLegs', [-12, -11, 26, 12], () => { for (const x of [-9, 3]) { solid(slab(x + 1, -10, 5, 8, 1), '#6d6a66', 'metal', { ink: 2 }); solid(hew([[x - 1, -4], [x + 8, -4], [x + 9, 0], [x - 1.5, 0]], 2), S.clayd, 'clay'); } }),
  pipPot: part('pipPot', [-17, -36, 36, 30], () => { solid(hew([[-13, -29], [14, -29], [10, -7], [-9, -7]], 3), S.clay, 'clay'); solid(slab(-16, -34, 33, 8, 2.6), mix(S.clay, '#ffcf9a', .2), 'clay'); hollow(hew([[-5, -24], [12, -24], [10.5, -11.5], [-3.5, -11.5]], 3)); moss(-11, -30, 9, 4); }),
  pipEyes: part('pipEyes', [-8, -26, 24, 18], shut => { look([[0, -19, 1.9, 1.5], [7.4, -19, 1.9, 1.5]], '#ffc64a', shut); rune('#ffc64a', .9, [[1.4, -14.6], [3.7, -13.6], [6, -14.6]]); }),
  pipHair: part('pipHair', [-20, -58, 40, 28], () => { for (const [x, l, a, c] of [[-8, 15, -2.7, '#3f8a35'], [9, 15, -.45, '#3f8a35'], [-5, 16, -2.1, '#59a83a'], [6, 16, -1, '#59a83a'], [0, 18, -1.6, '#7dbb35']]) leafy(x, -33, l, 4, a, c); moss(0, -32, 28, 8); flower(-9, -41, 5.6, '#ff7fb0'); flower(9, -42, 5.4, '#ff9fc4'); flower(0, -48, 6.4, '#fff1d0', '#ff9f2e'); }),
  pipArm: part('pipArm', [-5, -5, 14, 18], () => { solid(slab(-2, -2, 4.4, 9, 1.6), '#6d6a66', 'metal', { ink: 2.2 }); solid(lump(.6, 9, 4, 3.8, 7), S.clay, 'clay'); }),
  tollLegs: part('tollLegs', [-12, -8, 26, 9], () => { for (const x of [-10, 3]) solid(slab(x, -7, 8, 7, 2.4), S.bronzed, 'metal'); }),
  tollBell: part('tollBell', [-20, -48, 40, 44], () => { solid(egg(0, -42, 4.6, 4.2), S.bronzed, 'metal'); solid(hew([[-8, -39], [8, -39], [12, -22], [18, -8], [18, -5], [-18, -5], [-18, -8], [-12, -22]], 5), S.bronze, 'metal'); for (const y of [-31, -11]) rune('#ffe9a0', .8, [[-(13 + y * .13) - 1, y], [13 + y * .13 + 1, y]]); hollow(hew([[-4, -27], [12, -27], [13, -16], [-5, -16]], 4)); moss(-10, -37, 10, 5); drip(-13, -29, 8); }),
  tollEyes: part('tollEyes', [-6, -29, 24, 16], shut => look([[.6, -21.6, 2.2], [8.2, -21.6, 2.2]], '#ffe27a', shut)),
  owlFeet: part('owlFeet', [-9, -4, 20, 5], () => { for (const x of [-7, 3]) solid(slab(x, -4, 7, 4, 1.6), '#f0a030', 'metal', { ink: 2 }); }),
  owlWing: part('owlWing', [-6, -2, 13, 26], () => { solid(hew([[-4, -1], [4, 0], [6, 12], [0, 23], [-5, 14]], 4), S.owld, 'stone', { cracks: 0 }); for (const y of [7, 12, 17]) { t.strokeStyle = '#1a204a88'; t.lineWidth = 1; t.beginPath(); t.arc(0, y - 3, 4.4, .4, 2.7); t.stroke(); } }),
  owlBody: part('owlBody', [-18, -52, 38, 50], () => { solid(hew([[-14, -36], [-15, -50], [-5, -43], [7, -43], [17, -50], [16, -36], [17, -18], [11, -3], [-9, -3], [-15, -18]], 6), S.owl, 'stone', { cracks: 2 }); solid(egg(1, -13, 9, 10.5), '#ffcf5a', 'clay', { ink: 1.6 }); t.strokeStyle = '#a86a1a99'; t.lineWidth = 1; for (const [x, y] of [[-3, -17], [3, -17], [0, -12], [6, -12], [-5, -12], [-2, -7], [4, -7]]) { t.beginPath(); t.arc(x, y, 2.6, .3, 2.8); t.stroke(); } for (const x of [-6.5, 8]) solid(egg(x, -31, 7.4, 7.6), '#e9e0c8', 'stone', { ink: 1.8, cracks: 0 }); solid(hew([[-1.6, -28], [3.4, -28], [1, -21]], 1), '#f0a030', 'metal', { ink: 1.6 }); moss(-9, -44, 9, 4); }),
  owlEyes: part('owlEyes', [-15, -40, 32, 18], shut => { look([[-6, -31, 4], [8, -31, 4]], '#ffcf3d', shut); if (!shut) { t.fillStyle = INK; for (const x of [-5.4, 8.6]) { t.beginPath(); t.arc(x, -30.6, 1.9, 0, TAU); t.fill(); } } }),
  owlLamp: part('owlLamp', [10, -40, 22, 40], () => { t.strokeStyle = INK; t.lineWidth = 4.4; t.lineCap = 'round'; const C = new Path2D('M15 -1 L15 -30 Q15 -37 21 -37 Q25 -37 25 -32'); t.stroke(C); t.strokeStyle = '#a06a34'; t.lineWidth = 2; t.stroke(C); shine(25, -24, 13, '#ffcf3d'); solid(slab(21, -30, 8, 11, 2), '#fff0a8', 'leaf', { ink: 2.4 }); solid(hew([[20, -30], [25, -34], [30, -30]], 1), '#7a4a26', 'metal', { ink: 1.8 }); })
};
const old = A.figure, face = s => s.blink ? 'shut' : '';
const RIG = {
  0(c, s) { const up = s.air ? 9 * s.rise : 0, b = Math.sin(s.sway) * .7; set(c, P.tuffArm, -19, -12 + b - up, -.2 - up * .03); set(c, P.tuffLegs); set(c, P.tuffBody, 0, b - up * .25, Math.sin(s.sway * .5) * .02, 0, -6); set(c, P.tuffEyes, 0, b - up * .25, 0, 0, 0, 1, 1, face(s)); set(c, P.tuffArm, 20, -10 + b * 1.4 - up, .2 + up * .03); },
  1(c, s) { const k = s.air ? s.rise : 0, b = Math.sin(s.sway) * .5; set(c, P.fernCape, 0, b, Math.sin(s.sway) * .05 + k * .2, -3, -27); set(c, P.fernLegs); set(c, P.fernBody, 0, b * .5); set(c, P.fernHead, 0, b, k * -.08, 0, -26); set(c, P.fernEyes, 0, b, 0, 0, 0, 1, 1, face(s)); set(c, P.fernShield, k * 5, b * .7 - k * 2, k * .1, 11, -16); },
  2(c, s) { const k = s.air ? s.rise : 0, b = Math.sin(s.sway) * .6; set(c, P.hareTail); set(c, P.hareEar, 4 - k * 2, -36 + b, -.42 - k * .5 + Math.sin(s.sway) * .06); set(c, P.hareLegs); set(c, P.hareBody, -k * 2, b * .5); set(c, P.hareEar, 9 - k * 2, -38 + b, -.12 - k * .5 - Math.sin(s.sway) * .05); set(c, P.hareHead, -k * 2, b); set(c, P.hareEye, -k * 2, b, 0, 0, 0, 1, 1, face(s)); set(c, P.hareSling, k * 3, 2 + b * .5, k * .25, 19, -2); },
  3(c, s) { const b = Math.sin(s.sway) * .7, k = Math.max(0, s.rise || 0); set(c, P.pipArm, -14, -21 + b, .5 + Math.sin(s.sway) * .1); set(c, P.pipLegs); set(c, P.pipHair, 0, b, Math.sin(s.sway * .8) * .04, 0, -32, 1, 1 + Math.sin(s.sway) * .02 + k * .1); set(c, P.pipPot, 0, b); set(c, P.pipEyes, 0, b, 0, 0, 0, 1, 1, face(s)); set(c, P.pipArm, 15, -21 + b, -.7 - Math.sin(s.sway) * .16); },
  4(c, s) { const a = Math.sin(s.walk) * s.go * .28; set(c, P.tollLegs); set(c, P.tollBell, 0, Math.sin(s.sway) * .4, a, 0, -40); set(c, P.tollEyes, 0, Math.sin(s.sway) * .4, a, 0, -40, 1, 1, face(s)); },
  10(c, s) { const b = Math.sin(s.sway) * .6, k = Math.max(0, s.rise || 0); set(c, P.owlWing, -14, -28 + b, .2 + k * .7); set(c, P.owlFeet); set(c, P.owlBody, 0, b); set(c, P.owlEyes, 0, b, 0, 0, 0, 1, 1, face(s)); set(c, P.owlLamp, 0, b * .5, k * -.12, 15, 0); set(c, P.owlWing, 15, -25 + b, -.25 - k * .5); }
};
const REST = { walk: 0, go: 0, rise: 0, air: false, blink: false, sway: 0 };
A.figure = (ctx, k, state, palette, choice) => { if (!RIG[k] || (palette && choice === undefined)) return old(ctx, k, state, palette, choice); res = scaleOf(ctx); const s = { ...REST, ...state }, gear = choice !== undefined && root.Carved.GEAR ? root.Carved.GEAR[k][choice] : null; if (s.p) { ctx.save(); if (s.p.up) ctx.translate(0, -s.p.up); flat = ctx.getTransform(); lean(ctx, bent = s.p); } if (gear) gear[0](ctx, s); RIG[k](ctx, s); if (gear) gear[1](ctx, s); if (s.p) { bent = null; ctx.restore(); } };
root.document && document.addEventListener('repaint', () => shelf.clear());   // the phone threw the pictures away while it slept: see game.js
root.Carved = { solid, moss, drip, flower, leafy, shine, rune, coil, hollow, look, hew, lump, egg, slab, blade, part, set, picture, easel, trim, mix, dice, INK, TAU, P, RIG, on: (c, n, f) => { const k = [t, rnd]; t = c; rnd = typeof n === 'function' ? n : dice(n); f(); [t, rnd] = k; }, fix: (ctx, size) => { fixed.set(ctx, Math.max(2, Math.min(5, Math.ceil(size)))); }, get painted() { return painted; }, get res() { return res; }, rnd: () => rnd(), get t() { return t; }, scale: c => { res = scaleOf(c); } };
})(globalThis);
