// Found gadgets, everything you see of them: two stands of lost property, the zip line, the ghost sheet and the alley cat.
// Reads a run and never changes it. A missing field only means that thing isn't drawn. 0,0 is the feet, or the middle of an icon.
((root) => {
  const D = root.Deco, S = root.Sprites, { part, stroke, oval, box } = D, INK = '#1c1019', TAU = Math.PI * 2, W = 360, H = 560, { sin, cos, abs, min, max, PI } = Math;
  const BODY = "800 12px 'Nunito Sans',sans-serif", BIG = s => `400 ${s}px 'Lilita One',sans-serif`, CREAM = '#fff6e2', MINT = '#8ff0ea', NAME = { zip: 'Zip Line', sheet: 'Ghost Sheet', cat: 'Alley Cat' };
  const clamp = x => max(0, min(1, x)), soft = x => { x = clamp(x); return x * x * (3 - 2 * x); }, num = Number.isFinite, mix = (a, b, u) => a + (b - a) * u, at = (g, x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); };
  function text(g, s, x, y, font, c, edge = 0) { g.font = font; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 3.6; g.strokeStyle = INK; if (edge) x = max(edge, min(W - edge, x)); g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
  // A bending limb, tail or cord, inked. pts: x0,y0, cx,cy, x1,y1 [, cx,cy, x,y]. Drawn straight on, as it is new every frame.
  function limb(g, pts, w, c, edge = 1.3) { g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); if (edge) { g.strokeStyle = INK; g.lineWidth = w + edge * 2; g.stroke(); } g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  // A pool of light, painted once for each colour.
  const pools = new Map(); function pool(g, x, y, r, rgb, a) { let c = pools.get(rgb); if (!c) { c = document.createElement('canvas'); c.width = c.height = 96; const k = c.getContext('2d'), q = k.createRadialGradient(48, 48, 2, 48, 48, 48); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(0.45, `rgba(${rgb},.45)`); q.addColorStop(1, `rgba(${rgb},0)`); k.fillStyle = q; k.fillRect(0, 0, 96, 96); pools.set(rgb, c); } const was = g.globalAlpha; g.globalAlpha = was * a; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = was; }
  function ring(g, x, y, r, u) { g.lineCap = 'butt'; g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#4b3f52'; g.stroke(); g.lineCap = 'round'; g.strokeStyle = MINT; g.beginPath(); g.arc(x, y, r, -PI / 2, -PI / 2 + clamp(u) * TAU); g.stroke(); }

  // ================= the alley cat =================
  // Ginger, one torn ear, white socks and bib, a burglar's mask. Has never once been told off.
  const FUR = '#f2a24c', DARK = '#c56a28', PALE = '#ffd08a', SOCK = '#fff3e0', MASK = '#33263f';
  // The head, face on, turned a little to the right by `turn`. eyes: 'open' | 'shut' | 'wide' | 'smug'.
  function head(g, { turn = 0.7, eyes = 'open', ear = 0, mouth = '', lick = 0 } = {}) {
    const f = turn * 2.4;
    part(g, 'M-8.6 -2 L-9.4 -13.6 L-2.6 -8.4Z', FUR, [['M-7.6 -4 L-8 -10.8 L-4.2 -7.4Z', '#ff9d9a']], 1.4);
    g.save(); g.translate(7, -6); g.rotate(ear * 0.5); g.translate(-7, 6); part(g, 'M2.6 -8.4 L6.2 -11.6 L7 -9.4 L9.6 -12.6 L8.6 -2Z', FUR, [['M4.4 -7.4 L7.4 -9 L7.6 -4Z', '#ff9d9a']], 1.4); g.restore(); // the torn one
    part(g, 'M-9.6 0 C-10.4 -6 -5.6 -9.4 0 -9.4 C5.6 -9.4 10.4 -6 9.6 0 C9.2 5 4.8 7.4 0 7.4 C-4.8 7.4 -9.2 5 -9.6 0Z', FUR, [['M-12 3 C-6 8 6 8 12 -1 L12 10 L-12 10Z', '#dd8638'], ['M-2.6 -10 L-1.8 -5.8 M1 -10 L1 -5.2 M4.4 -9.6 L3.6 -5.8', DARK, 1.7], ['M-7 -6.6 C-4 -8.8 -1 -8.8 0 -8.6', PALE, 1.4]], 1.4);
    g.save(); g.beginPath(); g.ellipse(0, -1, 9, 7.6, 0, 0, TAU); g.clip(); g.translate(f, 0); oval(g, 0, 4, 5.6, 3.9, SOCK); part(g, 'M-14 -4.4 C-7 -5.8 -3 -4.8 0 -3.6 C3 -4.8 7 -5.8 14 -4.4 L14 0 C9 2.6 4 2.2 1.4 0.4 L-1.4 0.4 C-4 2.2 -9 2.6 -14 0Z', MASK, [['M-14 -3.6 C-7 -4.8 -3 -3.8 0 -2.6 C3 -3.8 7 -4.8 14 -3.6', '#6d5a86', 0.9]], 0); g.restore();
    g.save(); g.translate(f, 0);
    for (const k of [-1, 1]) { const x = k * 4 - (k > 0 ? turn * 0.7 : 0); if (eyes === 'shut') stroke(g, k < 0 ? 'M-6.2 -1.8 Q-4 0.6 -1.8 -1.8' : 'M1.2 -1.8 Q3.4 0.6 5.6 -1.8', '#ffe9a8', 1.3); else { const h = eyes === 'wide' ? 3 : 2.4; oval(g, x, -1.6, 2.5, h, '#e9f58c'); oval(g, x + turn * 0.6, -1.5, eyes === 'wide' ? 1.5 : 0.95, h * 0.82, INK); oval(g, x + turn * 0.6 - 0.5, -2.5, 0.55, 0.55, '#fff'); if (eyes === 'smug') { g.fillStyle = MASK; g.fillRect(x - 3, -5, 6, 2.6); } } }
    part(g, 'M-1.5 1.7 L1.5 1.7 L0 3.3Z', '#ff8c94', [], 0.7);
    if (mouth === 'mew') { part(g, 'M-2.2 4 Q0 3 2.2 4 Q2 7.4 0 7.4 Q-2 7.4 -2.2 4Z', '#7a1f33', [['M-1.4 6.8 Q0 5 1.4 6.8 L0 8Z', '#ff8c94']], 1); } else stroke(g, 'M0 3.2 V4 M-2.4 4 Q-1.2 5.4 0 4 Q1.2 5.4 2.4 4', INK, 0.9);
    if (lick) part(g, 'M-1.2 4.6 L1.2 4.6 L1.2 6.6 Q0 8.2 -1.2 6.6Z', '#ff8c94', [], 0.8);
    stroke(g, 'M4.4 3.4 L10.4 2 M4.4 4.6 L10 5.6 M-4.4 3.4 L-9.4 2.4 M-4.4 4.6 L-9 5.8', '#fffaf0', 0.7); g.restore();
  }
  const bandana = g => { part(g, 'M-6.8 -2.6 C-3 0.4 4 0.4 7.4 -2.8 L7.2 0.6 L1.6 7 L-3 2.4 C-5.4 1.6 -6.8 0 -6.8 -2.6Z', '#2f9a9a', [['M-7 1.6 C-2 4 4 3.4 8 -0.6 L8 8 L-6 8Z', '#1f6a70']], 1.3); for (const [x, y] of [[-2.6, 0.6], [1.6, 1.2], [1.4, 4.2], [4.8, -0.2]]) oval(g, x, y, 0.8, 0.8, '#d8f7f0'); };
  // What it is carrying, held by the strap. The game's own picture, smaller.
  function held(g, item, t) { if (!item || !item.kind) return; try { g.save(); g.scale(0.78, 0.78); (root.Scenery.item || root.Scenery.raw)(g, { x: 0, y: 0, kind: item.kind, w: item.w || 1, v: item.v || 0 }, 0); g.restore(); } catch { g.restore(); } }
  // On its feet, facing right. gait: 'trot' | 'run' | 'strut'. u: the stride, in radians.
  function walking(g, gait, u, t, item, mew) {
    const run = gait === 'run', strut = gait === 'strut', bob = run ? abs(sin(u)) * 3.4 : abs(sin(u)) * (strut ? 1.8 : 1.4), reach = run ? 8 : strut ? 4.6 : 4.4, lift = run ? 3.4 : strut ? 4.6 : 2.6, tilt = run ? sin(u * 2) * 0.09 : strut ? -0.1 : 0;
    const legs = far => { for (const [x, ph] of far ? [[-8, 0], [8.6, run ? 0.6 : PI]] : [[-10.4, run ? 0.7 : PI], [6.4, run ? 0 : 0]]) { const s = sin(u + ph + (run && x > 0 ? PI : 0)), up = max(0, cos(u + ph + (run && x > 0 ? PI : 0))) * lift, fx = x + s * reach, fy = -1.5 - up; limb(g, [x, -10 - bob, x + (x < 0 ? -2 : 2) + s, -6 - up * 0.6, fx, fy], 3.4, far ? DARK : FUR); g.lineWidth = 0; oval(g, fx + 1, fy + 0.2, 3.6, 2.5, INK); oval(g, fx + 1, fy + 0.1, 2.5, 1.5, far ? '#d9c6ae' : SOCK); } };
    legs(true);
    // tail up like a flagpole, with the end curling over; streaming out behind at a run
    const w = sin(t * (strut ? 5 : 4)) * 2.4; if (run) limb(g, [-12, -14 - bob, -20, -19 - bob, -26, -16 + w, -30, -14 + w, -33, -18 + w], 4, FUR); else limb(g, [-11.6, -14 - bob, -18, -20 - bob, -15.4 + w * 0.3, -30 - bob, -13.6 + w * 0.6, -39 - bob, -19 + w, -40 - bob], 4, FUR);
    if (run) limb(g, [-28, -14.8 + w, -30.6, -15 + w, -33, -18 + w], 4, SOCK, 0); else limb(g, [-14.2 + w * 0.5, -36 - bob, -14.6 + w * 0.8, -40 - bob, -19 + w, -40 - bob], 4, SOCK, 0);
    g.save(); g.translate(0, -bob); g.rotate(tilt); if (run) g.scale(1.1, 0.93);
    part(g, 'M-13.6 -11 C-15 -18.4 -9 -19.4 -2 -18 C4 -17 10 -20.4 13.4 -16 C15.6 -11 12 -6.6 6 -7 C2 -7.4 -3 -8.4 -7 -6.8 C-11 -5.6 -13 -7.4 -13.6 -11Z', FUR, [['M-16 -8 C-8 -10 2 -11 16 -9 L16 -2 L-16 -2Z', '#dd8638'], ['M8 -18 C16 -18 16 -8 9 -6 C6 -9 6 -14 8 -18Z', SOCK], ['M-9.6 -20 L-9 -14 M-5.4 -20 L-5 -14.4 M-1.2 -19.4 L-1 -14', DARK, 2], ['M-11 -16.6 C-8 -18.2 -4 -17.4 0 -16.6', PALE, 1.3]], 1.4); g.restore();
    legs(false);
    const hy = (strut ? -26.6 : run ? -21 : -24.4) - bob * 0.8, hx = strut ? 13.4 : run ? 17.6 : 14; at(g, hx - 2.6, hy + 7.4, () => { if (run) g.rotate(-0.35); bandana(g); });
    at(g, hx, hy, () => { g.rotate(strut ? -0.12 + sin(u) * 0.04 : run ? 0.1 : sin(u) * 0.05); head(g, { eyes: strut ? 'smug' : run ? 'wide' : sin(t * 1.3) > 0.985 ? 'shut' : 'open', mouth: mew ? 'mew' : '' }); if (item) at(g, 6.6, 8.6, () => { g.rotate(0.1 + sin(u + 0.7) * 0.2); g.translate(0, 5); held(g, item, t); }); });
  }
  // Sitting down. idle: seconds since it stopped. After a while it washes a paw, then behind an ear, then looks about as if nothing happened.
  function sitting(g, t, idle, item, mew, still) {
    const c = still ? 0 : idle > 1.6 ? (idle - 1.6) % 6.4 : 0, wash = !item && c > 0 && c < 3.8, k = wash ? soft(c / 0.35) * soft((3.8 - c) / 0.35) : 0, ear = c > 2 ? 1 : 0, rub = sin(t * 9), br = still ? 0 : sin(t * 2.2) * 0.35, flick = still ? 0 : sin(t * 1.7) * 3 + (sin(t * 0.9) > 0.8 ? sin(t * 11) * 2 : 0);
    limb(g, [-7, -3.4, -19, -1, -18, -8, -17.6, -13, -13.6 - flick * 0.4, -14 - flick * 0.6], 4, FUR); limb(g, [-17.8, -10, -17, -13, -13.6 - flick * 0.4, -14 - flick * 0.6], 4, SOCK, 0);
    part(g, 'M-9.6 -1 C-12.6 -7 -9 -12 -6.6 -17 C-5 -21 6 -21.6 7.4 -17 C9.6 -11 9.4 -5 8.6 -0.6 Z', FUR, [['M-14 -4 C-6 -3 6 -3 12 -8 L12 2 L-14 2Z', '#dd8638'], ['M1 -21 C8 -20 9 -10 4.6 -4 C1 -7 -1 -14 1 -21Z', SOCK], ['M-11 -8 L-5.6 -7.4 M-10 -12 L-5 -11 M-11.4 -4 L-6 -4', DARK, 2]], 1.4);
    oval(g, -5.6, -1.8, 5.2, 2.9, INK); oval(g, -5.2, -1.9, 3.9, 1.7, SOCK); // hind foot
    limb(g, [4.8, -11, 6.4, -6, 6, -2.2], 3.5, FUR); oval(g, 7, -1.7, 3.8, 2.6, INK); oval(g, 7, -1.8, 2.6, 1.5, SOCK);
    if (k < 0.5) { limb(g, [0.8, -10, 1.4, -6, 1.2, -2], 3.5, FUR); oval(g, 2, -1.6, 3.8, 2.6, INK); oval(g, 2, -1.7, 2.6, 1.5, SOCK); }
    at(g, 1, -18.4, () => bandana(g));
    at(g, 2 - (ear ? 1 : 0) * k, -26.4 + br + (ear ? 1.4 : 0.8) * k + (wash ? rub * 0.6 * k : 0), () => { g.rotate(k * (ear ? 0.3 + rub * 0.07 : 0.14) + (item ? -0.1 : 0)); head(g, { turn: wash ? 0.9 : sin(t * 0.7) > 0.3 ? 0.8 : -0.5, eyes: k > 0.3 ? 'shut' : item ? 'smug' : !still && sin(t * 1.3) > 0.97 ? 'shut' : 'open', ear: !still && sin(t * 0.8) > 0.93 ? sin(t * 26) : 0, mouth: mew ? 'mew' : '', lick: wash && !ear }); if (item) at(g, 2, 13, () => held(g, item, t)); });
    if (k >= 0.5) { const px = ear ? 10.6 : 7, py = ear ? -31 + rub * 3 : -21.6 + rub * 1.6; limb(g, [1.6, -11, 12.4, -11, px, py], 3.5, FUR); oval(g, px, py, 3.7, 3.4, INK); oval(g, px, py, 2.6, 2.3, SOCK); }
  }
  const known = new WeakMap(); // when each cat last moved, and when it last picked something up. By the floor's own clock.
  function cat(g, F, t, still) {
    const c = F.cat; let m = known.get(c); if (!m) known.set(c, m = { since: t, u: 0, last: t, had: false, mew: -9, x: c.x, y: c.y, left: cos(num(c.dir) ? c.dir : 0) < 0, sit: 1 });
    const dt = max(0, min(0.1, t - m.last)), gone = Math.hypot(c.x - m.x, c.y - m.y), go = !!c.moving && c.moving !== 0; m.last = t; m.x = c.x; m.y = c.y; if (go || gone > 0.2) m.since = t; m.u += gone > 0.05 && gone < 30 ? gone * (c.mode === 'go' ? 0.17 : 0.27) : go ? dt * 9 : 0; if (c.item && !m.had) m.mew = t; m.had = !!c.item;
    const dx = cos(num(c.dir) ? c.dir : 0); if (abs(dx) > 0.25) m.left = dx < 0; const mew = t - m.mew < 0.75, idle = t - m.since, up = idle < 0.22 || go;
    g.save(); g.translate(c.x, c.y + 6); oval(g, 0, 0, 15, 5, '#00000050'); if (m.left) g.scale(-1, 1); g.scale(1.06, 1.06); if (up) walking(g, c.item || c.mode === 'back' ? 'strut' : c.mode === 'go' ? 'run' : 'trot', still ? 0.6 : m.u, t, c.item, mew); else sitting(g, t, idle, c.item, mew, still); g.restore();
    if (mew) { const u = (t - m.mew) / 0.75, x = c.x + (m.left ? -16 : 16), y = c.y - 46 - (still ? 0 : u * 5); g.save(); g.globalAlpha *= min(1, (1 - u) * 4); g.translate(max(26, min(W - 26, x)), y); g.rotate(m.left ? 0.1 : -0.1); text(g, 'Mew!', 0, 0, BIG(17), '#ffd95e'); g.restore(); }
  }

  // ================= the ghost sheet =================
  const LINEN = '#fdf9ee', FOLD = '#bfc3dd';
  // Two uneven eye holes: one round, one that got away from the scissors.
  const holes = (g, k = 1) => { part(g, 'M-7.4 -3.4 C-7.6 -6.6 -2.6 -7 -2.4 -3.6 C-2.2 -0.4 -7.2 -0.2 -7.4 -3.4Z', INK, [], 0.8); part(g, 'M2 -7.6 C4.6 -10.4 8.8 -7.8 8.2 -3 C7.8 1.6 4 3 2.4 -0.4 C1.4 -2.4 0.8 -5.8 2 -7.6Z', INK, [], 0.8); oval(g, -5.8, -4.4, 0.9, 0.9, '#fff'); oval(g, 4, -5.2, 1.1, 1.1, '#fff'); };
  // A ghost about 40 across. boo: 0 quiet, 1 arms up and mouth open. sway in radians.
  function ghost(g, t, boo = 0, still = false) {
    const w = still ? 0 : sin(t * 3), hem = still ? 0 : sin(t * 4.2) * 1.4; if (boo) for (const k of [-1, 1]) { g.save(); g.scale(k, 1); g.translate(11, 0); g.rotate(-0.35 * boo + w * 0.06); part(g, 'M-4 6 C0 -4 3 -14 10 -17 C15 -18 16 -12 13 -8 C10 -2 9 6 6 13Z', LINEN, [['M2 14 C6 4 10 -4 16 -12 L16 14Z', FOLD]], 1.6); g.restore(); }
    g.save(); g.transform(1, 0, w * 0.03, 1, 0, 0); part(g, 'M-15.6 17 C-16.6 8 -15 -5 -12 -11 C-9 -18 -4.6 -20 0 -20 C5 -20 9.4 -17.6 12 -11 C15 -4 16.4 8 16 16.4 C13 19.6 11 13.4 8 15.6 C5 18.6 3 19.4 0 15.6 C-3 12.6 -5 19.8 -8 18.4 C-11 15.4 -13 13.8 -15.6 17Z', LINEN, [['M6 -20 C9 -8 9 6 6.6 20 L20 20 L20 -20Z', FOLD], ['M-9 0 C-9.6 6 -10 11 -9.4 17 M-1 6 C-0.6 10 -0.6 12 0 15', '#a9aecf', 1.4], ['M-9.6 -10 C-7.6 -15 -4 -17.6 0 -17.8', '#ffffff', 1.8]], 1.7);
    g.save(); g.translate(8.6, 9.4); g.rotate(0.2); part(g, 'M-3.4 -3.4 H3.4 V3.4 H-3.4Z', '#f4c84a', [['M-4 0 H4 M0 -4 V4', '#c8862a', 0.8]], 0.9); g.restore(); // a patch, sewn on
    g.translate(0, hem * 0.2); holes(g); if (boo > 0.3) part(g, 'M-3.4 3.6 C-1 2 2.6 2.2 3.8 4.4 C4.6 9.6 -3.8 10.4 -3.4 3.6Z', '#5a1830', [], 0.8); else stroke(g, 'M-2.4 4.6 Q0.2 6.4 3 4', INK, 1.3); g.restore();
  }
  // Folded over a shoulder, one eye hole still looking out.
  function folded(g, run, t, still) {
    const K = run.look || { h: 0 }, c = cos(num(run.dir) ? run.dir : 0), s = sin(num(run.dir) ? run.dir : 0), side = abs(c) > 0.62, k = side ? (c < 0 ? 1 : -1) : s > 0 ? -1 : 1, sway = still ? 0 : sin(t * 7) * 0.12 * (num(run.moving) ? min(1, run.moving) : 0);
    g.save(); g.translate(run.x, run.y + 6 - max((K.h || 0) + (K.mid || 0), run.aloft || 0)); if (K.lean) g.rotate(K.lean); g.translate(k * (side ? 3 : 8.4), -27); g.scale(k * 0.94, 0.94); g.rotate(sway);
    part(g, 'M-4.6 -3 C-2 -6.4 4 -6 6.6 -2.6 C8.4 3 8.4 9 7.6 14.4 C5.6 16.8 4.6 13 2.8 14.4 C0.8 16.6 -0.6 13 -2.8 14.6 C-4.4 9 -5 2 -4.6 -3Z', LINEN, [['M4 -6 C6 2 6 10 5 18 L12 18 L12 -6Z', FOLD], ['M-3.4 -3 C-1 -5 2 -5 4.6 -3.4', '#fff', 1.4]], 1.5);
    part(g, 'M-1.6 3 C-1.6 0.4 2.4 0.4 2.4 3 C2.4 5.6 -1.6 5.6 -1.6 3Z', INK, [], 0.6); part(g, 'M-0.8 8 C0.8 6.6 3.4 8 3 10.2 C2.4 12.4 -0.6 11.6 -0.8 8Z', INK, [], 0.6); g.restore();
  }
  // Boo! Up it goes over the thief, hangs there, and falls away.
  function boo(g, run, t, still) {
    const l = run.floor.boo.t ?? 0, e = 0.7 - l, up = still ? 1 : e < 0.16 ? 0.35 + 0.8 * soft(e / 0.16) : e < 0.26 ? 1.15 - 0.15 * soft((e - 0.16) / 0.1) : 1, off = clamp((e - 0.52) / 0.18), jolt = still ? 0 : sin(e * 60) * 1.4 * (1 - off) * clamp(1 - e * 2);
    g.save(); g.globalAlpha *= 1 - off; g.translate(run.x + jolt, run.y - 24 - off * 16); pool(g, 0, 0, 52, '225,232,255', 0.5); if (!still) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, r = 40 + 16 * soft(e / 0.3), q = 9 * (1 - off); g.strokeStyle = INK; g.lineCap = 'round'; for (const [c, w] of [[INK, 5], ['#fff', 2.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(cos(a) * r, sin(a) * r * 0.86); g.lineTo(cos(a) * (r + q), sin(a) * (r + q) * 0.86); g.stroke(); } }
    g.save(); g.scale(1.55 * up, 1.7 * up); ghost(g, t * 2, 1, still); g.restore(); g.rotate(-0.06); text(g, 'BOO!', 0, -46 * up, BIG(26 * min(1.1, up)), '#ffffff'); g.restore();
  }
  // A guard who has fainted: flat on his back with his feet up on nothing. True when drawn. Leaves anything it doesn't know to the usual way.
  function faint(g, run, d, t, still) {
    if (!(d.boo > 0) || d.dog || d.pose) return false; const P = root.Scenery.PLACES[run.loc] || {}, was = fell.get(d) || { all: d.boo, way: cos(num(d.dir) ? d.dir : 0) < 0 ? 1 : -1 }; if (d.boo > was.all) was.all = d.boo; fell.set(d, was);
    const e = max(0, was.all - d.boo), down = still ? 1 : soft(e / 0.42), back = still ? 1 : soft(d.boo / 0.5), k = min(down, back), bump = !still && e > 0.42 && e < 0.62 ? sin((e - 0.42) / 0.2 * PI) * 3 : 0, twitch = !still && sin(t * 1.1) > 0.94 ? sin(t * 30) * 0.03 : 0, way = was.way;
    g.save(); g.translate(d.x, d.y + 6); oval(g, way * 21 * k, 1, 12 + 14 * k, 5, '#00000050'); g.save(); g.translate(0, -6 * k - bump); g.rotate(way * (PI / 2 - 0.05) * k + twitch); const q = { key: d, dir: PI / 2, m: 0, t: 0.4, chase: false, asleep: true };
    if (P.guard) P.guard(g, run, { ...d, dir: PI / 2, moving: 0, dizzy: 1, mode: 'sleep' }, 0.4, true); else S.guard(g, run.loc, { ...q, type: d.type }); if (d.type) S.rank(g, { dir: PI / 2, type: d.type, asleep: true }); g.restore();
    if (k > 0.8) { const x = way * 46, wob = still ? 0 : sin(t * 2.4) * 1.5; at(g, x, -24 + wob, () => { g.scale(0.42, 0.42); g.globalAlpha = 0.92; for (let i = 0; i < 1; i++) ghost(g, t, 0, still); }); for (let i = 0; i < 3; i++) { const a = (still ? 0 : t * 3) + i / 3 * TAU; at(g, x + cos(a) * 15, -21 + sin(a) * 5, () => star(g, 4)); } }
    g.restore(); return true;
  }
  const fell = new WeakMap(), star = (g, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, q = i % 2 ? r * 0.42 : r; g[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffd95e'; g.fill(); };

  // ================= the zip line =================
  const ROPE = '#f4e4bd', BRASS = '#ffd257';
  // A wooden coat hanger on a pulley. 0,0 is where the wheel sits on the rope.
  function hanger(g, spin = 0, bent = 0) {
    stroke(g, 'M0 5 V9 C0 13 6 12 5.4 8.6', INK, 4.4); stroke(g, 'M0 5 V9 C0 13 6 12 5.4 8.6', '#dfe6ee', 2); at(g, 0, 15 + bent, () => { part(g, 'M0 -4.6 C2.4 -4.6 3 -3 5.4 -1.6 C10 1 15.4 2.4 18.6 5.4 C20.4 8 18.4 10.4 15.4 9.6 L-15.4 9.6 C-18.4 10.4 -20.4 8 -18.6 5.4 C-15.4 2.4 -10 1 -5.4 -1.6 C-3 -3 -2.4 -4.6 0 -4.6Z M-10.4 6 L10.4 6 L1.6 1.4 L-1.6 1.4Z', '#e39a4e', [['M-20 8.6 H20', '#a8602a', 2.4], ['M-16 5 C-10 1.6 -5 0 -2 -2.6', '#ffd49a', 1.4]], 1.5); });
    oval(g, 0, 0, 6.8, 6.8, INK); oval(g, 0, 0, 5.3, 5.3, BRASS); g.save(); g.rotate(spin); stroke(g, 'M-3.6 0 H3.6 M0 -3.6 V3.6', '#a8672a', 1.3); g.restore(); oval(g, 0, 0, 1.7, 1.7, INK);
  }
  const sock = g => { part(g, 'M-3 0 H3 L3 8 C5.6 9 7.6 11 6.6 13.4 C5 15 0 14.4 -2.4 12.4 C-3.6 10 -3 5 -3 0Z', '#ff6f7d', [['M-4 2.4 H4 M-4 6.4 H4', '#fff3e0', 1.7], ['M3 9 C6 10 8 12 6 15 L4 15 C5 12 4 11 2 10Z', '#fff3e0']], 1.3); }, bloomers = g => { part(g, 'M-7 0 H7 L9 11 C7 13.4 3.6 13.4 1.6 11.4 L0 6.4 L-1.6 11.4 C-3.6 13.4 -7 13.4 -9 11Z', '#9fe3e0', [['M-10 10 H10', '#fff', 2.2], ['M-3.6 4 h.1 M3.4 3.4 h.1 M5 7.4 h.1 M-5.4 7.6 h.1', '#fff', 2]], 1.3); }, peg = g => part(g, 'M-1.3 -3.6 H1.3 V2.8 H-1.3Z', '#e8b56a', [], 0.9);
  const edgy = a => a.x < 60 || a.x > W - 60, mast = a => ({ x: a.x + (a.x > W / 2 ? 1 : -1) * (edgy(a) ? -17 : 17), y: a.y + 7, top: a.y - 112 }), hook = b => ({ x: b.x, y: max(-54, b.y - 86) });
  // The rope's height at u of the way along, hanging free, or drawn down to the hanger where somebody rides it.
  function line(Z, u, t, still) { const p = mast(Z.a), q = hook(Z.b), sag = (Z.used && Z.ride == null ? 16 : 9) + (still ? 0 : sin(t * 1.4) * 1.2); return { x: mix(p.x, q.x, u), y: mix(p.top, q.y, u) + sag * 4 * u * (1 - u) }; }
  function rope(g, run, t, still) {
    const Z = run.floor.zip, p = mast(Z.a), q = hook(Z.b), ride = num(Z.ride) ? clamp(Z.ride) : null, L = u => line(Z, u, t, still), wait = !Z.used && ride === null, load = ride !== null ? { x: run.x, y: run.y + 6 - (run.aloft || 0) - 84 + (still ? 0 : sin(t * 13) * 0.8) } : null; if (load) load.y = max(load.y, q.y + 3);
    const path = () => { g.beginPath(); g.moveTo(p.x, p.top); if (load) { g.lineTo(load.x, load.y); g.lineTo(q.x, q.y); } else { const m = L(0.5); g.quadraticCurveTo(2 * m.x - (p.x + q.x) / 2, 2 * m.y - (p.top + q.y) / 2, q.x, q.y); } }; g.save(); g.lineCap = g.lineJoin = 'round'; const full = g.globalAlpha; g.globalAlpha = full * (Z.used && ride === null ? 0.6 : wait && !ready(run.floor) ? 0.8 : 1); for (const [c, w] of [[INK, 4.4], [ROPE, 2]]) { g.strokeStyle = c; g.lineWidth = w; path(); g.stroke(); } g.setLineDash([2, 5]); g.strokeStyle = '#b98f55'; g.lineWidth = 1; path(); g.stroke(); g.setLineDash([]);
    // somebody's washing, pushed along by whoever comes by
    const on = v => { const s = Z.used && ride === null ? 1 : ride || 0, u = max(v, min(0.985, s + 0.055 + (v - 0.6) * 0.16)); if (load) { const k = clamp((u - s) / max(0.001, 1 - s)); return { x: mix(load.x, q.x, k), y: mix(load.y, q.y, k) }; } return L(min(0.95, u)); };
    for (const [v, f, i] of [[0.62, bloomers, 0], [0.72, sock, 1]]) { const w = on(v); at(g, w.x, w.y + 1, () => { g.rotate(still ? 0 : sin(t * 2.2 + i * 1.7) * 0.13 + (ride !== null ? sin(t * 17 + i) * 0.25 : 0)); f(g); peg(g); }); }
    if (load) { // sparks of speed behind the wheel
      if (!still) for (let i = 0; i < 3; i++) { const k = (t * 5 + i / 3) % 1, x = mix(load.x, p.x, 0.03 + k * 0.1), y = mix(load.y, p.top, 0.03 + k * 0.1); g.globalAlpha = full * (1 - k); at(g, x, y - 3 - i * 2, () => star(g, 3.4 * (1 - k * 0.5))); } g.globalAlpha = full; at(g, load.x, load.y, () => { arms(g, run); g.rotate((run.floor.zip.b.x - run.floor.zip.a.x) / 900 + (still ? 0 : sin(t * 6) * 0.08)); hanger(g, still ? 0 : t * 22); gloves(g); });
    } else { const w = wait ? L(0.075) : L(0.985), heavy = wait && Z.heavy; at(g, w.x, w.y + (heavy ? 5 : 0), () => { g.rotate(still ? 0 : heavy ? sin(t * 20) * 0.09 : sin(t * 1.9) * 0.09); hanger(g, 0, heavy ? 2 : 0); }); }
    g.restore();
  }
  // Hanging on: sleeves up from the shoulders, white gloves over the bar.
  let wearer = null; const arms = (g, run) => { const w = (root.Cake && root.Cake.sleeve && root.Cake.sleeve(wearer) || ['#3d3350'])[0]; for (const k of [-1, 1]) limb(g, [k * 8, 53, k * 17, 40, k * 12, 22], 4.4, w); }, gloves = g => { for (const k of [-1, 1]) { oval(g, k * 11, 21.4, 4.6, 4.2, INK); oval(g, k * 11, 21.4, 3.3, 2.9, CREAM); stroke(g, k < 0 ? 'M-12 19.6 V22.6 M-10 19.6 V22.6' : 'M12 19.6 V22.6 M10 19.6 V22.6', '#a89a88', 0.8); } };
  // The post beside the way in that the rope is tied to: a coat stand, naturally.
  function post(g, Z) { const p = mast(Z.a), h = p.y - p.top; at(g, p.x, p.y, () => { oval(g, 0, 0, 12, 4.4, '#00000050'); stroke(g, 'M-8 0 L0 -7 L8 0', INK, 5.6); stroke(g, 'M-8 0 L0 -7 L8 0', '#a8602a', 2.8); box(g, -3.4, -h - 1, 6.8, h - 3, 3, INK); box(g, -2, -h, 4, h - 5, 2, '#c67a38'); box(g, -1.4, -h, 1.3, h - 8, 0.6, '#ffc98a'); for (const k of [-1, 1]) { stroke(g, k < 0 ? 'M0 -80 C-5 -80 -8 -83 -8 -87' : 'M0 -74 C5 -74 8 -77 8 -81', INK, 4.6); stroke(g, k < 0 ? 'M0 -80 C-5 -80 -8 -83 -8 -87' : 'M0 -74 C5 -74 8 -77 8 -81', '#c67a38', 2.2); } oval(g, 0, -h, 5, 5, INK); oval(g, 0, -h, 3.6, 3.6, BRASS); oval(g, -1, -h - 1, 1.1, 1.1, '#fff3c9'); }); }
  // It only carries you once the stairs are open and you have been away from it.
  const ready = F => { const Z = F.zip; return !Z.used && Z.ride == null && Z.armed !== false && F.open !== false; };
  function mat(g, run, t, still) {
    const Z = run.floor.zip, a = Z.a, live = ready(run.floor), near = live && Math.hypot(run.x - a.x, run.y - a.y) < 70; g.save(); g.translate(a.x, a.y + 5); if (live) pool(g, 0, 0, 40, '255,214,120', near ? 0.42 : 0.26); g.globalAlpha *= live ? 1 : Z.used ? 0.5 : 0.8;
    oval(g, 0, 0.6, 21, 10.6, INK); oval(g, 0, 0, 19.4, 9, live ? '#ffc94d' : '#8b7f92'); oval(g, 0, 0, 15.6, 6.8, live ? '#c0392f' : '#5b5064'); const y = still || !live ? 0 : -((t * 1.3) % 1) * 2; for (const k of [0, 1]) { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = live ? CREAM : '#b9aebd'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-5.6, 3.4 - k * 4 + y); g.lineTo(0, -k * 4 + y); g.lineTo(5.6, 3.4 - k * 4 + y); g.stroke(); } g.restore();
  }
  function zipSigns(g, run, t) {
    const Z = run.floor.zip, a = Z.a; if (Z.used || Z.ride != null) return; const here = Math.hypot(run.x - a.x, run.y - a.y) < 26; if (num(Z.left) && Z.left < 0.5 && !Z.heavy) ring(g, run.x, run.y - 18, 27, 1 - Z.left / 0.5);
    if (Z.heavy && here) text(g, 'Bag too heavy', a.x + (a.x > W / 2 ? -1 : 1) * (edgy(a) ? 76 : 66), a.y + 9, BODY, '#ffb09c', 46); else text(g, 'Zip Line', a.x + (a.x > W / 2 ? -1 : 1) * (edgy(a) ? 58 : 46), a.y + 9, BODY, ready(run.floor) ? '#ffd95e' : CREAM, 34);
  }

  // ================= the stands =================
  // One of the caretaker's crates, stencilled, with a cloth over it.
  const CLOTH = { zip: ['#c0392f', '#8c2230', '#ff8d74'], sheet: ['#5a4aa0', '#3d3178', '#a596ea'], cat: ['#1f8f8c', '#145f64', '#7fe0d4'] };
  function crate(g, id) {
    const [c, d, l] = CLOTH[id]; part(g, 'M-19 -15 H19 V6 H-19Z', '#c98a4a', [['M-20 -8.4 H20 M-20 -1.6 H20', '#7d4a24', 1.4], ['M-20 -7.2 H20 M-20 -0.4 H20', '#eab878', 0.9], ['M10 -16 H20 V8 H10Z', '#8f572c88'], ['M-20 -16 V8', '#8f572c', 9], ['M20 -16 V8', '#7d4a24', 9]], 1.7);
    for (const [x, y] of [[-17, -11], [-17, 2.4], [17, -11], [17, 2.4]]) oval(g, x, y, 1, 1, '#ffe0a8');
    part(g, 'M-21 -17.4 C-20 -22.6 -16 -23 0 -23 C16 -23 20 -22.6 21 -17.4 L20.4 -9.6 L15.4 -12.6 L10.4 -7.8 L5.2 -12.2 L0 -6.6 L-5.2 -12.2 L-10.4 -7.8 L-15.4 -12.6 L-20.4 -9.6Z', c, [['M-22 -15.6 H22 V-4 H-22Z', d], ['M-20 -17 C-10 -15.4 10 -15.4 20 -17', l, 1.4]], 1.7);
  }
  const glows = { zip: '255,214,120', sheet: '214,220,255', cat: '140,240,226' };
  function gadget(g, id, t, still, near) {
    if (id === 'cat') { g.save(); g.translate(1, 21); g.scale(1.18, 1.18); sitting(g, t, near ? 0 : t % 12, null, false, still); g.restore(); }
    else if (id === 'sheet') { g.save(); g.translate(0, still ? 0 : sin(t * 2.4) * 2 - 1); g.scale(1.06, 1.06); ghost(g, t, near && !still ? 0.6 + 0.4 * sin(t * 6) : 0, still); g.restore(); }
    else { const w = still ? 0 : sin(t * 2) * 0.1; stroke(g, 'M-25 -10 L25 -19', INK, 4.8); stroke(g, 'M-25 -10 L25 -19', ROPE, 2.4); g.save(); g.translate(-2, -14.4); g.rotate(w); g.scale(1.12, 1.12); hanger(g, still ? 0 : t * 1.4); g.restore(); at(g, 18.6, -17, () => { g.rotate(-w * 1.6); g.scale(0.86, 0.86); sock(g); peg(g); }); }
  }
  function icon(g, id) { if (!NAME[id]) return; g.save(); if (id === 'cat') { g.translate(1, 19.4); g.scale(1.08, 1.08); sitting(g, 0.4, 0, null, false, true); } else if (id === 'sheet') { g.scale(1.02, 1.02); ghost(g, 0, 0, true); } else { g.translate(0, 2); g.scale(0.86, 0.86); gadget(g, 'zip', 0, true, false); } g.restore(); }
  // The stand is a step behind the spot you stand on, and what is on it rises over your head as you come close, so neither hides the other.
  const BACK = 13, rise = (f, run) => soft((46 - Math.hypot(run.x - f.x, run.y - f.y)) / 24) * 30;
  function stand(g, f, t, still, up = 0, shut = 0, took = false, only = '') {
    const near = !!f.near && !shut, hop = near && !still ? abs(sin(t * 5)) * 2.4 : 0, k = 1 - shut;
    g.save(); g.translate(f.x, f.y - BACK); g.globalAlpha *= min(1, k * 2.2); if (only !== 'top') crate(g, f.id); if (only === 'crate') { g.restore(); return; } g.save(); g.translate(0, -42 - up - hop - (took ? soft(shut * 1.4) * 26 : 0)); pool(g, 0, 0, 36, glows[f.id], (near ? 0.75 : 0.5) * k); if (shut && !took) { g.translate(0, 18 * soft(shut * 2)); const q = max(0.02, 1 - soft(shut * 2)); g.scale(1, q); g.globalAlpha *= q; } else if (took) g.scale(1 + 0.25 * sin(min(1, shut * 1.4) * PI), 1 + 0.25 * sin(min(1, shut * 1.4) * PI)); gadget(g, f.id, t, still, near); g.restore(); g.restore();
  }
  const shows = new WeakMap(); // the stands a floor had, so they can be seen to shut
  function stands(g, add, run, t, still, only) {
    const F = run.floor; let m = shows.get(F); if (F.finds && F.finds.length) { if (!m || m.list !== F.finds) shows.set(F, m = { list: F.finds, at: null }); m.at = null; for (const f of F.finds) if (f && NAME[f.id]) { const up = rise(f, run); add(f.y - BACK + 6, () => stand(g, f, t, still, up, 0, false, only)); if (only !== 'crate') add(H + 1, () => { const l = num(f.left) ? f.left : 0.5; if (l < 0.5) ring(g, f.x, f.y - BACK - 40 - up, 30, 1 - l / 0.5); text(g, NAME[f.id], f.x, f.y + 19, BODY, f.near ? '#ffd95e' : CREAM, 38); }); } return; }
    if (!m || still) return; if (m.at === null) m.at = t; const u = (t - m.at) / 0.6; if (u < 0 || u >= 1) return; for (const f of m.list) if (f && NAME[f.id]) add(f.y - BACK + 6, () => stand(g, f, t, still, f.id === run.found ? 30 : 0, u + 0.001, f.id === run.found, only));
  }

  // ================= hooks =================
  function under(g, run, t, still) {
    const F = run && run.floor; if (!F) return; if (F.finds) for (const f of F.finds) if (f && NAME[f.id]) { pool(g, f.x, f.y + 2, 46, glows[f.id], f.near ? 0.5 : 0.28); oval(g, f.x, f.y - BACK + 6.4, 23, 7, '#00000050'); if (f.near) { g.strokeStyle = MINT; g.lineWidth = 2.5; const was = g.globalAlpha; g.globalAlpha = was * (still ? 0.8 : 0.55 + 0.35 * sin(t * 5)); g.beginPath(); g.ellipse(f.x, f.y + 3, 25, 10, 0, 0, TAU); g.stroke(); g.globalAlpha = was; } }
    if (F.zip && F.zip.a && F.zip.b) mat(g, run, t, still);
  }
  // late: on the moonlit floor the night is laid over everything, so what must be seen is drawn again on top of it, by over(). Until over() is called once, nothing is held back.
  let late = false; const moonlit = F => late && !!F.moon;
  function draw(g, add, run, t, still, who) {
    wearer = who || wearer;
    const F = run && run.floor; if (!F) return; if (moonlit(F)) { stands(g, add, run, t, still, 'crate'); if (F.zip && F.zip.a && F.zip.b) add(mast(F.zip.a).y, () => post(g, F.zip)); } else things(g, add, run, t, still);
  }
  function over(g, run, t, still) {
    const F = run && run.floor; if (!F || !F.moon) return; late = true; const l = [], add = (y, f) => l.push([y, f]); g.save(); g.globalAlpha *= 0.86; things(g, add, run, t, still, 'top'); if (F.zip && F.zip.a && F.zip.b) mat(g, run, t, still); l.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); g.restore();
  }
  function things(g, add, run, t, still, only) {
    const F = run.floor; stands(g, add, run, t, still, only); if (F.cat && num(F.cat.x)) add(F.cat.y, () => { const was = g.globalAlpha; if (only && F.blocks.some(b => b.high && b.y > F.cat.y && b.y - 56 < F.cat.y && F.cat.x > b.x - 8 && F.cat.x < b.x + b.w + 8)) g.globalAlpha = was * 0.45; cat(g, F, t, still); g.globalAlpha = was; });
    if (F.zip && F.zip.a && F.zip.b) { if (!only) add(mast(F.zip.a).y, () => post(g, F.zip)); add(H + 0.5, () => rope(g, run, t, still)); add(H + 1, () => zipSigns(g, run, t)); }
    if (!run.gone) { if (F.boo && F.boo.t > 0) add(run.y + 61, () => boo(g, run, t, still)); else if (run.found === 'sheet' && !run.posed && !run.framed && !(run.wrapped > 0)) add(run.y + (run.leap ? 60 : 0) + 0.01, () => folded(g, run, t, still)); }
  }
  // The hanger, gloves and rope are drawn together in draw(), over everybody's heads, so there is nothing left to do here.
  const rider = () => {};
  function lit(F, run) { const l = []; if (!F || moonlit(F)) return l; for (const f of F.finds || []) l.push({ x: f.x, y: f.y - 24, r: 80 }); if (F.cat) l.push({ x: F.cat.x, y: F.cat.y - 14, r: 44 }); if (F.zip && F.zip.a && !F.zip.used) { l.push({ x: F.zip.a.x, y: F.zip.a.y - 20, r: 60 }); } for (const d of F.guards || []) if (d.boo > 0) l.push({ x: d.x, y: d.y - 6, r: 56 }); return l; }
  root.FoundArt = { under, draw, over, rider, icon, lit, faint, NAME };
})(globalThis);
