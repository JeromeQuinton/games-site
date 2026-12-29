// The Emergency Auction, drawn: the saleroom, the stage and its auctioneer, the plinths and lots, the spotlight, the countdown and the price.
// Rules are in auction.js. Reads a run, never changes it. Still pieces are inked once and kept (Deco.put); only what moves is drawn again. 0,0 of a piece is the middle of its footprint.
((root) => {
  if (!root.Auction) return; // no rules, no pictures
  const { part, stroke: L, grad, gold, box, oval, put, finish } = root.Deco, A = root.Auction.T, INK = '#1c1019', G = '#e3b768', PALE = '#fff6e2', AMBER = '#ffc04d', W = 360, H = 560, Z = 16, TAU = Math.PI * 2, { sin, cos, abs, min, max, PI } = Math;
  const P = (g, d, c, marks) => part(g, d, c, marks, 0), clamp = u => max(0, min(1, u)), mix = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u), FULL = A.call + A.bids * A.beat + A.once + A.twice, ARM = A.arm;
  const at = (g, x, y, f, a = 0, kx = 1, ky = kx) => { g.save(); g.translate(x, y); if (a) g.rotate(a); if (kx !== 1 || ky !== 1) g.scale(kx, ky); f(); g.restore(); };
  const print = (g, s, x, y, size, c, font = 'Alegreya,Georgia,serif', w = 900, most = 200) => { g.font = `${w} ${size}px ${font}`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(s, x, y, most); }, LILITA = "'Lilita One',sans-serif"; let inked = ''; // lettered pieces are painted again once the lettering has loaded
  if (root.document && document.fonts) document.fonts.load(`400 14px ${LILITA}`).then(() => { inked = 'l'; }).catch(() => {});
  const shade = (g, x, y, a, b, k = 0.34) => { g.save(); g.globalAlpha *= k; oval(g, x, y, a, b, '#0a0408'); g.restore(); };
  const arc = (g, x, y, r, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  const two = (g, d, w = 2.4, c = PALE) => { L(g, d, INK, w + 3); L(g, d, c, w); };

  // ---- the saleroom: oak blocks, one long wine carpet under the benches, and a banner on whichever side of the wall is free
  function base(g, F) {
    g.save(); g.lineCap = 'butt'; g.beginPath(); g.rect(0, 0, W, H); g.clip(); box(g, 0, 0, W, H, 0, '#553a28');
    for (let y = -1; y < 15; y++) for (let x = -1; x < 10; x++) { const X = x * 40, Y = y * 40, up = (x + y) % 2; for (let i = 0; i < 4; i++) { const c = ['#7b5840', '#6e4d37', '#765439', '#704f3b'][(i + x * 3 + y * 5 + 40) % 4]; if (up) box(g, X + i * 10, Y, 9.4, 39.4, 0, c); else box(g, X, Y + i * 10, 39.4, 9.4, 0, c); } }
    box(g, 104, 104, 156, 424, 4, '#0a040855'); box(g, 102, 100, 156, 424, 4, '#6a4a2c'); box(g, 104, 102, 152, 420, 3, '#5a2534'); g.strokeStyle = '#b98f4c88'; g.lineWidth = 1.6; g.strokeRect(110, 108, 140, 408); g.lineWidth = 0.8; g.strokeRect(114, 112, 132, 400);
    for (let y = 0; y < 13; y++) for (const x of [128, 180, 232]) at(g, x, 130 + y * 30, () => { g.fillStyle = '#6d3141'; g.beginPath(); g.moveTo(0, -8); g.lineTo(5, 0); g.lineTo(0, 8); g.lineTo(-5, 0); g.fill(); });
    for (let x = 105; x < 257; x += 5) L(g, `M${x} 524 v4`, '#b98f4c99', 1.2);
    g.strokeStyle = '#1f120e'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.strokeStyle = '#b98f4c'; g.lineWidth = 1.8; g.strokeRect(14, 14, W - 28, H - 28); finish(g, F, '255,196,120', [75, 285], 0.24); g.restore();
    const x = { 22: 250, 128: 49, 232: 311, 338: 110 }[F.stairs.x] || 311; // clear of the stairs and of the alert's two triangles
    at(g, x, -25, () => { L(g, 'M-40 -19 H40', INK, 6); L(g, 'M-40 -19 H40', G, 3); for (const s of [-1, 1]) oval(g, s * 41, -19, 3, 3, G); part(g, 'M-36 -18 H36 V19 L24 14 L12 19 L0 14 L-12 19 L-24 14 L-36 19Z', grad(g, 0, -18, 0, 18, '#b8344a', '#8f2438'), [['M-36 -18 H36 V-15 H-36Z', G]], 2, INK); print(g, 'SALE', 0, 0, 18, PALE, LILITA, 400); print(g, 'TODAY', 0, 12, 12, '#ffd98a', LILITA, 400); });
  }

  // ---- the auctioneer: a very grand hippo in a wig. 0,0 is the top of the desk
  const SKIN = ['#b9a6c6', '#9883aa', '#6f5c84'], coat = g => { P(g, 'M-21 8 C-23 -10 -16 -17 -7 -18 H7 C16 -17 23 -10 21 8Z', grad(g, -20, 0, 20, 0, '#2f7a6c', '#235f56', '#163f3c')); P(g, 'M-8 -18 L0 4 L8 -18Z', PALE); P(g, 'M-9 -18 L-1 6 L-13 2Z', '#3f9484'); P(g, 'M9 -18 L1 6 L13 2Z', '#1a4c46'); };
  const HEAD = mood => g => { // 0,0 is between the eyes
    for (const s of [-1, 1]) { oval(g, s * 13, -12, 4.6, 5, SKIN[1]); oval(g, s * 13, -11.6, 2.4, 2.8, '#d79aa8'); }
    P(g, 'M-13 6 C-16 -14 -8 -17 0 -17 C8 -17 16 -14 13 6Z', grad(g, -14, 0, 14, 0, SKIN[0], SKIN[0], SKIN[1], SKIN[2]));
    for (const [x, y] of [[-7, -16], [0, -18], [7, -16], [-14.4, -5], [14.4, -5], [-15.4, 1.6], [15.4, 1.6]]) { oval(g, x, y, 5, 4, '#cdbfa2'); oval(g, x - 0.6, y - 0.8, 4, 2.9, PALE); L(g, `M${x - 2} ${y} q2 1.6 3.6 -0.4`, '#b7a88a', 0.9); }
    if (mood === 'talk' || mood === 'gasp') { const b = mood === 'gasp' ? 13 : 8; P(g, `M-14 13 H14 C14 ${17 + b} 8 ${19 + b} 0 ${19 + b} C-8 ${19 + b} -14 ${17 + b} -14 13Z`, SKIN[1]); P(g, `M-11.6 14 H11.6 C11.6 ${14 + b} 7 ${16 + b} 0 ${16 + b} C-7 ${16 + b} -11.6 ${14 + b} -11.6 14Z`, '#3a1326'); oval(g, 0, 13.4 + b, 6.6, 3, '#d9667c'); for (const s of [-1, 1]) box(g, s * 7.4 - 2, 11.4 + b, 4, 4.4, 1.2, '#fffdf4'); }
    const y = mood === 'gasp' ? 9 : 11; oval(g, 0, y, 19, 9.6, SKIN[2]); oval(g, 0, y - 0.8, 18.4, 9, grad(g, -18, 0, 18, 0, SKIN[0], '#c9b8d4', SKIN[1])); for (const s of [-1, 1]) { oval(g, s * 8, y - 4.6, 2.9, 2, '#4a3a5c'); oval(g, s * 13.4, y + 2, 2.6, 1.6, '#d79aa888'); }
    if (mood === 'shut') L(g, 'M-12 16 q12 5 24 0', '#4a3a5c', 1.8); if (mood === 'proud') L(g, 'M-13 13.4 q13 9 26 0', '#4a3a5c', 2);
  };
  const bow = g => { P(g, 'M0 0 L-11 -6 V6Z M0 0 L11 -6 V6Z', '#e0394a'); box(g, -3, -3.4, 6, 6.8, 2, '#a8202f'); };
  const gavel = g => { box(g, -1.8, -22, 3.6, 26, 1.6, '#c98a4c'); box(g, -10, -31, 20, 12, 3, grad(g, 0, -31, 0, -19, '#a8683a', '#6b3a1e')); for (const x of [-8, 5]) box(g, x, -31, 3, 12, 1, G); };
  const stage = g => {
    box(g, -33, -31, 66, 38, 3, grad(g, 0, -31, 0, 6, '#6a3a26', '#94603a')); box(g, -30, -28, 60, 32, 2, '#7a2a3c'); g.strokeStyle = '#d9a856'; g.lineWidth = 1; g.strokeRect(-27.5, -25.5, 55, 27); box(g, -33, 5, 66, 13, 2, grad(g, 0, 5, 0, 18, '#8a5230', '#4a2818')); box(g, -33, 4.4, 66, 2.4, 1, G); for (let i = 0; i < 5; i++) box(g, -29 + i * 12, 9, 10, 6, 1, '#3a1e14');
  };
  const desk = g => { box(g, -19, -40, 38, 32, 2, grad(g, -19, 0, 19, 0, '#a86a3e', '#8a5230', '#5a3018')); box(g, -15, -35, 30, 23, 1.6, '#5a3018'); box(g, -13.6, -33.6, 27.2, 20.2, 1, '#96603a'); box(g, -23, -46, 46, 8, 2.4, grad(g, 0, -46, 0, -38, '#d09a5c', '#8a5230')); box(g, -23, -39.6, 46, 1.8, 0.6, G); box(g, 8, -48.6, 12, 4, 1.4, '#4a2818'); }; // the sounding block is on the right
  const limb = (g, d, c = '#2b7064') => { L(g, d, INK, 11.4); L(g, d, c, 8); }, hand = (g, x, y) => { oval(g, x, y, 5.4, 5, INK); oval(g, x - 0.2, y - 0.2, 4.1, 3.8, SKIN[0]); };
  function boss(g, S, l, t, still) { // 0,0 is the top of the desk again
    const ph = S.phase, k = S.k, fast = still ? 0 : t, to = l ? l.star ? 0 : l.x < 180 ? -1 : 1 : 0, look = ph === 'doors' ? 0 : to, shock = ph === 'snatched' || ph === 'over' || ph === 'lights', talk = ph === 'bid' || ph === 'call';
    const mood = shock ? 'gasp' : talk ? still || (fast * 5 % 1) < 0.55 ? 'talk' : 'shut' : ph === 'sold' ? 'proud' : 'shut', bob = still ? 0 : ph === 'bid' ? sin(t * 11) * 0.9 : sin(t * 2) * 0.5, up = ph === 'twice' ? 7 : shock ? 5 : ph === 'once' ? 3 : 0, hy = -34 - up + bob;
    put(g, 'sale-coat', 0, 0, -30, -26, 60, 40, coat, 1.2); const right = () => {
      if (shock) { limb(g, `M17 -10 Q32 -14 24 ${hy + 9}`); return hand(g, 21, hy + 10); } // both hands to the cheeks
      const [x, y, a] = ph === 'once' ? [27, -32, 0.25] : ph === 'twice' ? [27, -52, -0.35] : ph === 'sold' ? [mix(27, 22, clamp(k * 9 + (still ? 1 : 0))), mix(-52, -17, clamp(k * 9 + (still ? 1 : 0))), mix(-0.35, 2.35, clamp(k * 9 + (still ? 1 : 0)))] : [25, -8, 0.5];
      limb(g, `M17 -10 Q${27 + (y > -20 ? 4 : 0)} ${-8 + (y < -40 ? -8 : 0)} ${x} ${y}`); at(g, x, y, () => put(g, 'sale-gavel', 0, 0, -16, -38, 32, 48, gavel, 1.2), a); hand(g, x, y);
    }, left = () => {
      if (shock) { limb(g, `M-17 -10 Q-32 -14 -24 ${hy + 9}`); return hand(g, -21, hy + 10); }
      if (ph === 'call' && to >= 0 && to) { limb(g, 'M-17 -10 Q-26 -4 -14 -2'); return hand(g, -14, -2); }
      if (ph === 'call') { const [x, y] = to ? [-42, -12] : [-12, 10]; limb(g, `M-17 -10 L${x} ${y}`); hand(g, x, y); return two(g, `M${x} ${y} l${to ? -9 : 5} ${to ? 3 : 8}`, 3, SKIN[0]); }
      if (ph === 'bid') { const s = still ? 0 : sin(t * 7) * 3; limb(g, `M-17 -10 Q-30 -10 -30 ${-26 + s}`); return hand(g, -30, -27 + s); }
      limb(g, 'M-17 -10 Q-26 -4 -14 -2'); hand(g, -14, -2);
    };
    const across = ph === 'call' && to > 0; at(g, 0, hy, () => { put(g, 'sale-head-' + mood, 0, 0, -28, -28, 56, 66, HEAD(mood), 1.2); const wide = shock ? 1.35 : ph === 'twice' ? 1.2 : 1; for (const s of [-1, 1]) { oval(g, s * 6, -2, 3.9 * wide, 4.1 * wide, INK); oval(g, s * 6, -2, 3 * wide, 3.2 * wide, '#ffffff'); oval(g, s * 6 + look * 1.3, -1.4 + (l && l.star && !shock ? 1.2 : 0), 1.4, 1.7, INK); }
      if (!shock) { arc(g, 6, -2, 5.4, 0, TAU, INK, 3); arc(g, 6, -2, 5.4, 0, TAU, '#ffd95e', 1.5); L(g, 'M11 0 Q17 8 14 20', '#ffd95e', 1); for (const s of [-1, 1]) L(g, `M${s * 3} ${-8 + (ph === 'bid' ? -1 : 0)} L${s * 9.6} -9.4`, '#4a3a5c', 2); } else { for (const s of [-1, 1]) L(g, `M${s * 2.6} -10.6 L${s * 9} -7.8`, '#4a3a5c', 2); L(g, 'M14 2 Q26 6 24 22', '#ffd95e', 1); oval(g, 24, 25, 5.2, 5.2, INK); oval(g, 24, 25, 4.2, 4.2, '#ffd95e'); oval(g, 24, 25, 2.8, 2.8, '#cfeef5'); } });
    if (!shock) put(g, 'sale-bow', 0, -14, -16, -10, 32, 20, bow, 1); left(); if (across) { limb(g, 'M17 -10 L42 -12'); hand(g, 42, -12); two(g, 'M42 -12 l9 3', 3, SKIN[0]); at(g, 14, -4, () => put(g, 'sale-gavel', 0, 0, -16, -38, 32, 48, gavel, 1.2), 1.5); } else right();
    if (talk) for (const [a, b] of [[-26, -8], [-28, 0], [-26, 8]]) if (!still || a) two(g, `M${a} ${hy + 14 + b} l-6 ${b * 0.4}`, 1.8);
    if (ph === 'sold' && k < 0.7 && (still || k > 0.1)) for (let i = 0; i < 6; i++) { const a = -PI + i * PI / 5, r = 11, q = 19; two(g, `M${14 + cos(a) * r} ${-3 + sin(a) * r * 0.9} L${14 + cos(a) * q} ${-3 + sin(a) * q * 0.9}`, 2.4, AMBER); }
  }

  // ---- plinths and lots. The top is Z above the floor.
  const plinth = g => { box(g, -16, -13 - Z, 32, 28, 2, grad(g, 0, -29, 0, -3, '#c9bfae', '#f3ead8')); box(g, -13, -26, 26, 20, 2, '#8f2f45'); box(g, -13, -26, 26, 4, 2, '#702236'); box(g, -16, -3, 32, 16, 2, grad(g, -16, 0, 16, 0, '#efe6d4', '#cfc4b0', '#978b7c')); box(g, -16, -3, 32, 2.4, 1, '#fffaf0'); box(g, -16, 10.4, 32, 2.6, 1, '#7d7264'); };
  const plate = n => g => { box(g, -9, -6.6, 18, 13, 2.4, INK); print(g, String(n), 0, 4.8, 14, PALE, LILITA, 400); };
  const dome = g => { g.fillStyle = '#cfeef52c'; g.fill(root.Deco.path('M-13.6 0 V-20 C-13.6 -38 13.6 -38 13.6 -20 V0 C8 4 -8 4 -13.6 0Z')); L(g, 'M-13.6 0 V-20 C-13.6 -38 13.6 -38 13.6 -20 V0', INK, 3.4); L(g, 'M-13.6 0 V-20 C-13.6 -38 13.6 -38 13.6 -20 V0', '#dff3f5', 1.5); L(g, 'M-9 -5 V-19 C-9 -25 -6 -28 -3 -29.4', '#ffffffc0', 2.4); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 14, 4, 0, 0, PI); g.stroke(); g.strokeStyle = G; g.lineWidth = 2.6; g.stroke(); oval(g, 0, -35, 3.8, 3.8, INK); oval(g, 0, -35, 2.6, 2.6, G); };
  const card = g => { P(g, 'M-17 8 L-14 -9 H15 L18 8Z', INK); P(g, 'M-14.6 6 L-12.2 -7 H13 L15.6 6Z', PALE); print(g, 'SOLD', 0.6, 4, 13, '#8f1f30', LILITA, 400, 25); };
  const flag = g => { box(g, -1.6, -26, 3.2, 40, 1, INK); box(g, -0.7, -25, 1.4, 38, 0.5, G); P(g, 'M0 -27 H42 L35 -19 L42 -11 H0Z', INK); P(g, 'M1.6 -25 H37.6 L32 -19 L37.6 -13 H1.6Z', AMBER); print(g, 'NEXT', 17, -14.4, 13, INK, LILITA, 400, 29); };
  const goods = (g, l, x, y, z, t, still) => at(g, x, y - 8 * z, () => root.Scenery.item(g, { kind: l.kind, x: 0, y: 0, w: l.w, v: 0 }, still ? 0 : t), 0, z);
  const TALL = { salestar: 26, statue: 30, vase: 24 };
  function lot(g, S, l, now, t, still) { // drawn from the middle of its plinth; the star's is a cushion on the stage
    const top = -Z, ph = S.phase, k = S.k; if (l.star) { P(g, `M-17 ${top - 2} C-14 ${top - 8} 14 ${top - 8} 17 ${top - 2} C19 ${top + 6} -19 ${top + 6} -17 ${top - 2}Z`, INK); P(g, `M-15 ${top - 2} C-12 ${top - 6} 12 ${top - 6} 15 ${top - 2} C16 ${top + 4} -16 ${top + 4} -15 ${top - 2}Z`, '#4a5fb0'); }
    if (l.state === 'shut') { goods(g, l, 0, top, l.star ? 0.58 : 0.92, 0, true); const u = now && ph === 'call' ? ease(clamp((k - 0.55) / 0.45)) : 0; if (u < 1) { g.save(); g.globalAlpha = 1 - u * 0.75; put(g, 'sale-dome', 0, top + 1 - u * 34, -20, -44, 40, 52, dome, 0); g.restore(); } if (u > 0) for (const s of [-1, 1]) two(g, `M${s * 20} ${top - 8 - u * 14} v-9 m-3.4 3.6 l3.4 -3.8 l3.4 3.8`, 2); }
    if (l.state === 'live') goods(g, l, 0, top + 1, 1.45, t, still);
    if (l.state === 'sold' && !(now && ph === 'sold')) put(g, 'sale-card' + inked, 0, top - (l.star ? 6 : 4), -24, -16, 48, 32, card, 0);
  }
  function hoist(g, l, k, still) { // up on a rope, and gone
    const u = still ? 0.2 : k * k, y = l.y - Z - u * (l.y + 110), z = 1.45, h = (TALL[l.kind] || 20) * z; if (still && k > 0.8) return; L(g, `M${l.x} -60 V${y - h}`, INK, 4.6); L(g, `M${l.x} -60 V${y - h}`, '#e8cf9a', 2.4); goods(g, l, l.x, y, z, 0, true); two(g, `M${l.x} ${y - h - 3} L${l.x - 17} ${y - 4} M${l.x} ${y - h - 3} L${l.x + 17} ${y - 4}`, 2, '#e8cf9a'); for (const s of [-1, 1]) two(g, `M${l.x + s * 26} ${y - 6} v-13 m-4 4.4 l4 -4.6 l4 4.6`, 2.2);
  }
  function tag(g, S, l, still) {
    const s = l.price.toLocaleString('en-GB'), up = l.bids ? min(9, ...S.rows.filter(r => r.mode === 'up').map(r => r.t)) : 9, hop = still || up > 0.36 ? 0 : sin(up / 0.36 * PI), z = 1 + min(5, l.bids) * 0.05 + hop * 0.12; g.font = `400 19px ${LILITA}`; const w = g.measureText(s).width / 2 + 9, wide = (w + 9) * z;
    const x = l.star ? l.x + 27 + wide : max(wide + 6, min(W - wide - 6, l.x)), y = l.star ? 58 - hop * 6 : max(22, l.y - 74 - hop * 8);
    at(g, x, y, () => { const d = (e) => `M${-w - 9 - e} 0 L${-w - e * 0.4} ${-12 - e} H${w + e} V${12 + e} H${-w - e * 0.4}Z`; P(g, d(2.6), INK); P(g, d(0), PALE); if (S.phase === 'once' || S.phase === 'twice') { L(g, `M${-w + 1} 9.6 H${w - 2}`, '#c2324a', S.phase === 'twice' ? 3.4 : 1.8); } oval(g, -w - 2, 0, 2.4, 2.4, INK); print(g, s, 1, 6.6, 19, INK, LILITA, 400); }, 0, z);
  }

  // ---- on the floor: the pool of light, how far you can reach, and how long is left
  const pool = g => { const q = g.createRadialGradient(0, 0, 6, 0, 0, 58); q.addColorStop(0, '#fff0c0b0'); q.addColorStop(0.68, '#ffe2a068'); q.addColorStop(0.86, '#ffe2a040'); q.addColorStop(0.9, '#ffe2a000'); g.fillStyle = q; g.fillRect(-60, -60, 120, 120); };
  function ring(g, S, l, still) {
    const { x, y } = l, ph = S.phase, r = ARM, R = ARM + 6; arc(g, x, y, r, 0, TAU, INK, 5); g.setLineDash(l.state === 'live' ? [] : [6, 6]); arc(g, x, y, r, 0, TAU, PALE, 2.2); g.setLineDash([]); if (l.state === 'live') for (const a of [0.12, 0.5, 0.88]) at(g, x + cos(a * PI) * (r - 7), y + sin(a * PI) * (r - 7), () => two(g, 'M4 -5 L-2 0 L4 5', 2.2), a * PI); // reach in from here
    const f = clamp(S.left / FULL), a0 = PI / 2, a1 = a0 + TAU * f, w = ph === 'twice' ? 10 : ph === 'once' ? 7.5 : 4.4, n = ph === 'twice' ? 0.13 : ph === 'once' ? 0.24 : 0, o = R + w / 2; if (f <= 0) return; arc(g, x, y, R + 4, 0, TAU, '#1c1019a0', 9); // it runs down to the block at the foot of the ring
    if (!n) { arc(g, x, y, o, a0, a1, INK, w + 3.4); arc(g, x, y, o, a0, a1, AMBER, w); } else for (let a = a0; a < a1 - 0.02; a += n + 0.09) { const b = min(a1, a + n); arc(g, x, y, o, a - 0.03, b + 0.03, INK, w + 3.6); arc(g, x, y, o, a, b, PALE, w); }
    box(g, x - 7, y + R - 1, 9, 13, 2, INK); box(g, x - 5, y + R + 1, 5, 9, 1, G); at(g, x + cos(a1) * o, y + sin(a1) * o, () => { box(g, -8, -6, 16, 12, 3, INK); box(g, -6.2, -4.2, 12.4, 8.4, 2, '#c98a4c'); for (const s of [-1, 1]) box(g, s * 4.6 - 1.2, -4.2, 2.4, 8.4, 0.6, '#ffe2a0'); }, a1 + PI / 2);
  }
  function under(g, run, t = 0, still = false) {
    const S = run.floor.sale, l = S.lots[S.i]; if (!l || S.phase === 'over' || S.phase === 'lights') return; let { x, y } = l;
    if (S.phase === 'call' && !still) { const a = S.lots[S.i - 1] || S.boss, u = ease(clamp(S.k / 0.6)); x = mix(a.x, l.x, u) + sin(u * PI) * 24 * (a.x > 180 ? -1 : 1); y = mix(a.y, l.y, u); }
    put(g, 'sale-pool', x, y, -60, -60, 120, 120, pool, 0); if (S.phase === 'call' || l.state === 'live') ring(g, S, l, still);
  }
  function draw(g, add, run, t = 0, still = false) {
    const F = run.floor, S = F.sale, live = S.lots[S.i];
    for (const b of F.blocks) if (b.art === 'sale' && b.piece !== 'bench') {
      const x = b.x + b.w / 2, y = b.y + b.h / 2, l = S.lots[b.lot]; if (b.piece === 'stage') add(b.y + b.h, () => { put(g, 'sale-stage', x, y, -42, -40, 84, 68, stage, 1.2, q => shade(q, 3, 16, 38, 8)); at(g, x, y - 46, () => boss(g, S, S.phase === 'over' ? null : live, t, still)); put(g, 'sale-desk', x, y, -32, -58, 64, 60, desk, 1.2); });
      add(b.y + b.h + 0.1, () => at(g, l.x, l.y, () => { if (!l.star) put(g, 'sale-plinth', 0, 0, -26, -38, 52, 62, plinth, 1.2, q => shade(q, 2, 12, 20, 6)); lot(g, S, l, l === live, t, still); put(g, 'sale-no' + l.n + inked, 0, l.star ? 0 : 4.4, -12, -10, 24, 20, plate(l.n), 0); }));
      if (S.next === l && l.state === 'shut') add(b.y + b.h + 0.2, () => put(g, 'sale-flag' + inked, l.x + (l.star ? 24 : 15), l.y - 22, -6, -32, 54, 50, flag, 0));
    }
    if (live && live.state === 'sold' && S.phase === 'sold') add(live.block.y + live.block.h + 0.3, () => hoist(g, live, S.k, still));
    if (live && live.state === 'live') add(H + 2, () => tag(g, S, live, still));
  }
  // The star of the sale is a diamond by another name, wherever it is carried.
  { const gem = l => ({ ...l, kind: 'diamond' }), raw = root.Scenery.raw, item = root.Scenery.item, was = root.Deco.loot2; root.Scenery.item = (g, l, t) => item(g, l.kind === 'salestar' ? gem(l) : l, t); root.Scenery.raw = (g, l, t) => raw(g, l.kind === 'salestar' ? gem(l) : l, t); if (was) root.Deco.loot2 = (g, l, t, paint) => was(g, l.kind === 'salestar' ? gem(l) : l, t, paint); if (root.Lift && root.Lift.TALL && root.Lift.TALL.diamond) root.Lift.TALL.salestar = root.Lift.TALL.diamond; }
  { const p = root.Scenery.PLACES.museum; if (p && p.rugs) p.rugs.sale = p.rugs.plain; } // what lies under the saleroom's own floor
  root.AuctionArt = { boss, plinth, dome, goods, HEAD, tag };
  root.SaleArt.push({ base, under, draw });
})(globalThis);
