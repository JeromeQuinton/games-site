// Getaway vehicles: looks only. Each is earned once by any thief, then every thief may leave in it. No rule may read what a thief leaves in.
((root) => {
  // The table. Another vehicle is one more entry: { id, name, full, goal, won(run), note, way, route, draw }, with at: the building it belongs to, if any, and a sound for its id in effects.js (AWAY).
  // won: asked once, when a run that isn't a daily one is banked. way(x, t, e): how high it is on the 400-wide roof picture. route(g, x, t): what it travels on, painted there.
  // draw(g, who, t, w): the vehicle with its thief and w of loot aboard, at 0,5 = the bottom of the wheels, facing right.
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null), INK = '#1c1019', TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, ROOF = 294;
  const D = root.Deco, S = root.Sprites, { grad, gold, oval, box } = D || {}, P = (g, d, c, m = [], w = 1.6) => D.part(g, d, c, m, w), L = (g, d, c, w) => D.stroke(g, d, c, w), rod = (g, d, c, w) => { L(g, d, INK, w + 2); L(g, d, c, w); };
  const at = (g, x, y, a, f) => { g.save(); g.translate(x, y); if (a) g.rotate(a); f(); g.restore(); };
  const goods = r => r.load.filter(i => i.kind !== 'coins');

  // Where each thief's middle is, up from the feet: what is below it goes inside. hand: where they hold on, with a bag on the other arm.
  const BODY = { magpie: { sit: 20, hand: 32 }, velvet: { sit: 27, hand: 38 }, pocket: { sit: 9, hand: 15 }, dapper: { sit: 20, hand: 31 }, biscuit: { sit: 13, hand: 22 }, nan: { sit: 17, hand: 24 }, flourish: { sit: 20, hand: 31 } }, body = who => BODY[who] || BODY.magpie;
  // The thief, sitting in something whose edge is at y. Nothing below the edge is drawn, and the vehicle's near side goes over it.
  function sit(g, who, x, y, t, w, more = 0, lean = 0, low = 4) { g.save(); g.beginPath(); g.rect(-140, -200, 280, 200 + y + low); g.clip(); g.translate(x, y + body(who).sit + more); g.rotate(lean); S.thief(g, who, { face: 'side', m: 0, t, w }); g.restore(); }
  function wheel(g, x, y, r, a, rim, hub, n = 6, thick = 2.4) { oval(g, x, y, r + 0.8, r + 0.8, INK); g.strokeStyle = rim; g.lineWidth = thick; g.beginPath(); g.arc(x, y, r - thick / 2 - 0.4, 0, TAU); g.stroke(); g.strokeStyle = hub; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < n; i++) { const k = a + i * TAU / n; g.moveTo(x, y); g.lineTo(x + cos(k) * (r - thick), y + sin(k) * (r - thick)); } g.stroke(); oval(g, x, y, r * 0.26, r * 0.26, hub); }

  // ---- the bicycle: along the washing line, with the washing still on it
  const line = x => 283 - ((x - 205) / 205) ** 2 * 20, WASH = [
    ['M-15 0 L-7 -1 Q0 5 7 -1 L15 0 L22 12 L14 16 L12 12 V33 H-12 V12 L-14 16 L-22 12Z', '#f3e6c8', 'M-12 12 L-9 5 M12 12 L9 5 M0 5 V32'], ['M-6 -1 H6 V17 Q7 21 13 23 Q18 27 11 30 H2 Q-6 29 -6 20Z', '#c8434f', 'M-6 5 H6 M-6 10 H6'], ['M-13 -1 H13 L17 26 H3 L0 13 L-3 26 H-17Z', '#efc7cf', 'M-14 21 L-3 21 M14 21 L3 21 M0 3 V12'], ['M-14 -1 H14 V30 H-14Z', '#5f9a94', 'M-14 24 H14 M-14 20 H14']];
  function washing(g, x, t) {
    for (const k of [22, 392]) { rod(g, `M${k} 296 V${k < 99 ? 252 : 250}`, '#8a5a34', 4); oval(g, k, k < 99 ? 251 : 249, 4, 4, INK); oval(g, k, k < 99 ? 251 : 249, 2.8, 2.8, '#e3b768'); }
    const rope = 'M-10 262 Q98 283 205 283 Q312 283 410 262'; L(g, rope, INK, 3.6); L(g, rope, '#efe3cb', 1.8);
    WASH.forEach(([d, c, m], i) => at(g, [62, 120, 304, 356][i], line([62, 120, 304, 356][i]) + 1, sin(t * 2.6 + i * 1.7) * 0.07, () => { P(g, d, c, [[m, '#1c101944', 1.4]], 2); for (const k of [-5, 5]) box(g, k - 1.3, -4, 2.6, 7, 1, '#c98f4a'); }));
  }
  function bicycle(g, who, t, w) {
    const ph = t * 9, a = ph * 0.8, b = body(who), foot = -7, seat = foot - b.sit + 4, grip = foot - b.hand; g.rotate(sin(t * 3.1) * 0.025);
    const crank = k => { const x = cos(ph) * 5 * k, y = -6 + sin(ph) * 3.4 * k; L(g, 'M0 0', INK, 0.1); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -6); g.lineTo(x, y); g.stroke(); box(g, x - 4.4, y - 1.4, 8.8, 2.8, 1.2, INK); };
    crank(-1); wheel(g, -29, -11, 15.4, a, '#e9ddc2', '#d9a856', 10, 2.6); wheel(g, 39, -6.5, 11, a * 1.4, '#e9ddc2', '#d9a856', 8, 2.4);
    P(g, 'M-46 -14 A18 18 0 0 1 -16 -24 L-19 -22 A15 15 0 0 0 -43 -13Z', '#7c1a2c'); rod(g, 'M-44 -29 H-14 M-41 -29 L-30 -12 M-17 -29 L-28 -12', '#d9a856', 1.8); // mudguard and rack, for the loot
    rod(g, 'M-29 -11 L0 -6 L22 -31 L-10 -27 L0 -6 M-10 -27 L-29 -11 M20 -37 L27 -18', '#b3283d', 3.4); L(g, 'M-24 -11 L-2 -7.4 M2 -9 L20 -29.6 M-8 -28 L18 -31.4', '#f08a7e', 0.9); rod(g, 'M27 -20 L39 -6.5', '#b3283d', 2.6);
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-10, -26); g.lineTo(-11, seat + 2); g.stroke(); g.strokeStyle = '#d9a856'; g.lineWidth = 2; g.stroke(); at(g, -10, seat, 0, () => P(g, 'M-8 -2 C-4 -4 4 -3 9 -2 C9 1 3 1 0 3 C-4 5 -9 4 -8 -2Z', '#7a4a2a'));
    oval(g, 0, -6, 5.4, 5.4, INK); oval(g, 0, -6, 3.8, 3.8, '#d9a856'); g.save(); g.translate(0, foot); S.thief(g, who, { face: 'side', m: 0.45, t, w }); g.restore(); crank(1);
    // the box in front, then the handlebars that come back to the hand
    P(g, 'M27 -40 H61 L58 -19 H30Z', grad(g, 27, -40, 58, -18, '#d99a55', '#b06c34', '#7a4420'), [['M27 -33.6 H61 M28 -26.6 H60 M38 -40 L39 -18 M50 -40 L49 -18', '#4a2612', 1.3], ['M29 -38.6 H59', '#f3c98c', 1.2]], 2); for (const [x, y, c] of [[34, -44, '#efe3cb'], [54, -43, '#8fb9b2']]) { P(g, x < 40 ? 'M27.6 -40.6 V-50 H41 V-40.6Z' : 'M46 -40.6 V-47 H60 V-40.6Z', c, [[x < 40 ? 'M34 -50 V-40 M27 -46 H41' : 'M53 -47 V-40 M46 -44 H60', '#c8434f', 1.6]], 1.6); }
    const bar = c => { g.beginPath(); g.moveTo(21, -34); g.lineTo(18, Math.min(-37, grip - 3)); g.quadraticCurveTo(16, grip - 5, 6, grip + 2); g.strokeStyle = c; g.stroke(); }; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 4.4; bar(INK); g.lineWidth = 2.4; bar('#e3b768'); g.lineWidth = 4.6; g.strokeStyle = INK; g.beginPath(); g.moveTo(9.4, grip); g.lineTo(5.4, grip + 2.4); g.stroke();
    oval(g, 18, Math.min(-37, grip - 3) - 2, 2.9, 2.9, INK); oval(g, 18, Math.min(-37, grip - 3) - 2, 1.9, 1.9, '#fbe7b2');
  }

  // ---- the bath: down a water chute
  const chute = x => 262 + (x - 205) * 0.13;
  function slide(g, x, t) {
    for (const [k, y] of [[48, 247], [150, 260], [262, 275]]) { rod(g, `M${k} ${y} V296 M${k - 12} 296 L${k + 9} ${y + 4}`, '#8a5a34', 3.4); }
    P(g, 'M-10 232 L410 286.6 V302 L-10 247Z', grad(g, 0, 230, 0, 300, '#d98f5c', '#a85a34', '#6e3420'), [['M-10 235.6 L410 290.2', '#8fd6d8', 6], ['M-10 233.4 L410 288', '#e6fbf6', 1.6], ['M-10 243.6 L410 298.2', '#f3c08a', 1.2]], 2.2);
    for (let i = 0; i < 9; i++) { const k = ((i * 47 + t * 190) % 420) - 10; at(g, k, chute(k) - 26.6 + 20.4, 0.13, () => box(g, -9, 0, 18, 1.8, 0.9, '#f4fffb')); } for (const k of [70, 172, 274, 376]) at(g, k, chute(k) + 3, 0.13, () => { box(g, -1.6, 0, 3.2, 9, 1, '#5a2a1a'); });
  }
  const FOAM = [[-41, -4, 4], [-35, -3, 5.4], [8, 0, 4.6], [16, 0, 5], [23, 1, 4.4], [34, 0, 4.6]];
  function bath(g, who, t, w) {
    const bob = sin(t * 5.2) * 0.9, rim = -35; g.rotate(0.13 + sin(t * 2.6) * 0.025);
    for (let i = 0; i < 6; i++) { const u = (t * 0.42 + i / 6) % 1, r = 2.2 + i % 3 * 1.1, x = -47 - u * (14 + i * 47 % 34) + sin(i * 5 + t * 2) * 3, y = -38 - u * (20 + i * 29 % 38); if (u > 0.96) continue; oval(g, x, y, r + 0.7, r + 0.7, '#7fc4c8'); oval(g, x, y, r, r, '#def6f2'); oval(g, x - r * 0.3, y - r * 0.3, r * 0.34, r * 0.34, '#fff'); }
    P(g, 'M-47 -41 C-30 -45 24 -42 42 -38 L40 -30 H-42Z', '#8d4a34', [['M-46 -39 C-30 -43 24 -40 42 -36', '#c98a62', 2]], 1.8); // the far side
    sit(g, who, 0, rim, t, w, body(who).sit * 0.18, -0.07 + bob * 0.01);
    g.save(); g.beginPath(); g.rect(8, -80, 40, 80 + rim + 4 + bob); g.clip(); g.translate(28, rim - 3 + bob); g.rotate(-1.1); g.beginPath(); g.rect(-4.6, -5.2, 13.4, 7); g.clip(); S.thief(g, who, { face: 'side', m: 0, t: 0, w: 0 }); g.restore(); // the feet, at the tap end
    for (const [x, y, r] of FOAM) oval(g, x, rim - 1 + y + bob, r, r * 0.8, '#cfe9e6'); for (const [x, y, r] of FOAM) oval(g, x - 0.8, rim - 2 + y + bob, r * 0.8, r * 0.6, '#fbfffb');
    for (const x of [-27, 25]) P(g, x < 0 ? 'M-35 -13 C-35 -6 -31 -7 -31 -1 H-23 C-23 -6 -19 -8 -20 -13Z' : 'M18 -13 C17 -8 21 -6 21 -1 H29 C29 -7 33 -6 33 -13Z', gold(g, x - 8, -13, x + 8, 0), [], 1.8);
    for (const x of [-27, 25]) wheel(g, x, -1.4, 6.2, t * 10, '#e9ddc2', '#e3b768', 5, 2.2);
    P(g, 'M-49 -37 C-20 -31 20 -31 43 -34 C43 -18 37 -9 25 -9 H-26 C-40 -9 -47 -20 -49 -37Z', grad(g, 0, -36, 0, -8, '#f0eadb', '#dcd2bf', '#a3978c'), [['M-48 -24 C-20 -19 20 -19 42 -22 L36 -5 H-40Z', '#b3283d'], ['M-48 -24 C-20 -19 20 -19 42 -22', '#e3b768', 1.8], ['M-38 -27 C-34 -17 -28 -13 -20 -12', '#ffffff66', 2.4]], 2);
    L(g, 'M-50 -38 C-20 -31.6 20 -31.6 44 -35', INK, 6); L(g, 'M-50 -38 C-20 -31.6 20 -31.6 44 -35', '#fff8ea', 3.6); // the rolled edge
    rod(g, 'M47 -18 V-41 C47 -48 37 -48 37 -42', '#e3b768', 2.6); rod(g, 'M44 -49 H50 M47 -46 V-49', '#fbe7b2', 1.6); { const u = t * 1.6 % 1; oval(g, 37, -40 + u * 5, 1.5, 2.2, '#8fd6d8'); }
    at(g, 17, rim - 1.6 + bob * 1.4, sin(t * 3) * 0.12, () => { P(g, 'M-6 0 C-8 -4 -5 -5 -3 -3.4 C-3 -9 4.4 -9 4 -4 C5.4 -1 3 1.4 0 1.4 C-3 1.4 -5 1.4 -6 0Z', '#ffd23f', [], 1.2); P(g, 'M3.6 -6 L7.4 -5 L3.8 -3.6Z', '#e8751a', [], 0.8); oval(g, 1.6, -5.8, 0.8, 0.9, INK); });
    for (let i = 0; i < 4; i++) { const u = (t * 2.4 + i / 4) % 1; oval(g, -36 - u * 22, 2 - sin(u * Math.PI) * (7 + i * 2), 2 * (1 - u) + 1.2, 2 * (1 - u) + 1.2, '#bfeeee'); } // what it throws up behind
  }

  // ---- the train: up its own trestle and over the chimneys
  const rail = x => 281 - (x - 205) * 0.1, SLOPE = Math.atan(-0.1);
  function trestle(g, x, t) {
    for (const k of [112, 176, 240, 304, 368]) { const y = rail(k) + 6; g.lineCap = 'round'; for (const [c, lw] of [[INK, 5.4], ['#8a5a34', 3.2]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(k - 9, 296); g.lineTo(k - 4, y); g.moveTo(k + 9, 296); g.lineTo(k + 4, y); if (296 - y > 14) { g.moveTo(k - 7, 291); g.lineTo(k + 6, y + 5); g.moveTo(k + 7, 291); g.lineTo(k - 6, y + 5); } g.stroke(); } }
    at(g, 205, 281, SLOPE, () => { for (let i = -15; i < 15; i++) { box(g, i * 15 - 4.6, 0.6, 9.2, 7, 1.4, INK); box(g, i * 15 - 3.4, 1.8, 6.8, 4.6, 0.8, '#a9713e'); } box(g, -230, -2.2, 460, 4.6, 1, INK); box(g, -230, -1.4, 460, 2.2, 0.6, '#dfe6ec'); });
  }
  function train(g, who, t, w) {
    const ph = t * 8, jog = Math.abs(sin(t * 8)) * 0.7; g.rotate(SLOPE);
    for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1, r = (4 + u * 8) * Math.min(1, (1 - u) * 4), x = 47 - u * 62, y = -56 - u * 76 + sin(i * 4) * 2; oval(g, x, y, r + 0.8, r + 0.8, '#b9a79c'); oval(g, x - 0.8, y - 1, r, r * 0.95, '#fff6e6'); }
    g.translate(0, -jog); for (const x of [-50, -31]) wheel(g, x, -0.6, 5, ph * 1.4, '#c8434f', '#e3b768', 5, 2.2);
    P(g, 'M-58 -27 H-22 V-19 H-58Z', '#4a2612'); sit(g, who, -4, -27, t, w, 0, 0.03, 9);
    P(g, 'M-61 -21.6 H-19 L-21 -7 H-59Z', grad(g, 0, -22, 0, -7, '#c98a4c', '#8a5228'), [['M-60 -14 H-20', '#4a2612', 1.3], ['M-50 -28 V-6 M-32 -28 V-6', '#d9a856', 2.4], ['M-59 -20 H-22', '#f3c98c', 1.2]], 2); rod(g, 'M-23 -9 H-14', '#d9a856', 1.8);
    // the engine: boiler, bands, dome, chimney, lamp
    P(g, 'M14 -34 H50 C55 -33 55 -13 50 -12 H14Z', grad(g, 0, -34, 0, -12, '#4f9a78', '#2a6a52', '#123a32'), [['M20 -35 V-11 M32 -35 V-11 M44 -35 V-11', '#e3b768', 2], ['M15 -30.6 H52', '#a8dcb8', 1.6]], 2);
    P(g, 'M22 -34 V-39 C22 -45 32 -45 32 -39 V-34Z', gold(g, 22, -44, 32, -34), [], 1.8); P(g, 'M43.6 -34 L42 -48 H39 L40.6 -53 H54.4 L56 -48 H52 L50.6 -34Z', grad(g, 40, 0, 55, 0, '#5a4650', '#2a1c26'), [['M39 -48.6 H56', '#e3b768', 2.2]], 1.8);
    oval(g, 56, -25, 4.8, 4.8, INK); oval(g, 56, -25, 3.5, 3.5, '#ffe9a0'); oval(g, 56, -25, 1.6, 1.6, '#fff');
    P(g, 'M-18 -31 H15 V-10 H-18Z', grad(g, 0, -31, 0, -10, '#d0454f', '#8d1c33'), [['M-14.6 -27.6 H11.6 V-13.4 H-14.6Z', '#f0c766', 1.3]], 2); L(g, 'M-20 -31.6 H16', INK, 5); L(g, 'M-20 -31.6 H16', '#f0c766', 2.6);
    at(g, -1.6, -20.4, 0, () => { oval(g, 0, 0, 5, 5, '#f0c766'); g.fillStyle = '#5d1420'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.7 : 3.9, k = i * TAU / 10 - TAU / 4; g.lineTo(cos(k) * r, sin(k) * r); } g.fill(); });
    P(g, 'M-20 -11 H54 L62 -1 H48 L46 -5 H-20Z', '#3a2a34', [['M-20 -9.4 H54', '#d9a856', 1.2]], 1.8); for (const x of [-8, 11, 30]) wheel(g, x, -2.4, 6.8, ph, '#c8434f', '#e3b768', 7, 2.4); wheel(g, 45, -0.4, 4.8, ph * 1.4, '#c8434f', '#e3b768', 5, 2);
    at(g, cos(ph) * 3.4, -2.4 + sin(ph) * 3.4, 0, () => rod(g, 'M-8 0 H30', '#f1ead8', 1.8));
  }

  // ---- the swan: over the rooftops, on a slow leak
  const float = (x, t, e) => 296 - sin(Math.min(1, e * 1.1) * 1.5) * 92 + sin(t * 1.7) * 5;
  function leak(g, x, t) { g.globalAlpha = 0.22; oval(g, x + 4, ROOF, 52, 4, INK); g.globalAlpha = 1; }
  function swan(g, who, t, w) {
    const puff = 1 + sin(t * 3.4) * 0.018, flap = sin(t * 4.6) * 0.16, body0 = () => grad(g, 0, -30, 0, 6, '#ffffff', '#f7e6e4', '#c9a3ae'); g.rotate(-0.06 + sin(t * 1.7) * 0.05);
    for (let i = 0; i < 5; i++) { const u = (t * 1.1 + i / 5) % 1, r = (2 + u * 4.4) * Math.min(1, (1 - u) * 3); oval(g, -58 - u * 32, -7 + u * 9 + sin(i * 4) * 3, r + 0.7, r + 0.7, '#9cc4c8'); oval(g, -58 - u * 32, -7 + u * 9 + sin(i * 4) * 3, r, r, '#eafaf6'); }
    g.scale(puff, 2 - puff); P(g, 'M-46 -18 C-60 -24 -62 -38 -56 -42 C-50 -36 -40 -34 -34 -26Z', '#f3dcdc', [['M-54 -38 C-52 -30 -46 -26 -40 -24', '#d9a3b0', 1.3]], 2);
    P(g, 'M-44 -22 C-30 -33 26 -33 36 -24 L30 -16 H-40Z', '#d9a9b4', [], 2); sit(g, who, -8, -22, t, w, 0, 0.04);
    // neck and head
    P(g, 'M22 -12 C40 -22 32 -34 28 -46 C23 -62 34 -76 47 -73 C57 -71 60 -62 57 -56 C52 -52 47 -56 44 -58 C39 -58 40 -51 42 -45 C48 -28 50 -8 32 0Z', grad(g, 24, 0, 54, 0, '#ffffff', '#f7e6e4', '#cfa6b2'), [['M31 -52 C28 -62 36 -70 44 -69', '#ffffff', 3], ['M36 -44 C41 -32 42 -20 36 -10', '#d9a3b0', 1.4]], 2);
    P(g, 'M55 -66 C63 -65 70 -60 72 -55 C66 -54 58 -54 53 -57Z', '#f0893a', [['M56 -59.4 C62 -59 67 -57 71 -55.4', '#8d4316', 1.2]], 1.8); P(g, 'M43 -68 C49 -71 56 -69 59 -65 C58 -60 53 -59 49 -60 C45 -61 43 -64 43 -68Z', '#2a1c2e', [], 0.6); oval(g, 51.6, -65, 2.6, 2.8, '#fff'); oval(g, 52.6, -64.8, 1.3, 1.5, INK); // in a mask, like everybody
    P(g, 'M-50 -23 C-30 -16 20 -16 38 -25 C50 -14 44 5 24 6 H-30 C-52 6 -60 -10 -50 -23Z', body0(), [['M-48 -8 C-24 2 20 2 42 -8', '#d9a3b0', 1.3], ['M-44 -17 C-34 -13 -20 -12 -12 -12', '#ffffff', 2.6]], 2.2);
    at(g, 14, -14, flap, () => P(g, 'M2 -4 C-8 -11 -30 -13 -46 -21 C-47 -14 -43 -10 -39 -8 C-42 -4 -36 0 -31 0 C-31 4 -22 6 -14 5 C-4 5 6 4 2 -4Z', grad(g, 0, -20, 0, 6, '#ffffff', '#fbeeec', '#d9b2bc'), [['M-38 -9 C-26 -6 -14 -5 -4 -4 M-30 -1 C-20 -1 -12 0 -4 0', '#d9a3b0', 1.3]], 2));
    at(g, 27, -5, 0.5, () => { box(g, -7.4, -3, 14.8, 6, 2.6, INK); box(g, -6.4, -2, 12.8, 4, 1.8, '#e7b98a'); box(g, -2, -2, 4, 4, 0, '#f6dcbc'); }); // a plaster
    rod(g, 'M-52 -8 L-58 -7', '#4f9a94', 3.4);
  }

  // ---- the sedan chair: two corgis, two poles and a carpet that unrolls as they go
  const strut = () => 287;
  function carpet(g, x, t) {
    const end = x + 142; for (const [y, h, c] of [[292.4, 6.6, INK], [293.6, 4.2, '#c22f47'], [293.6, 1.2, '#f0c766'], [296.6, 1.2, '#f0c766']]) box(g, -400, y, end + 400, h, 0, c);
    at(g, end, 286.6, x * 0.09, () => { oval(g, 0, 0, 12, 12, INK); oval(g, 0, 0, 10.6, 10.6, '#8d1c33'); L(g, 'M0 0 C3 -4 7 0 4 4 C0 8 -7 5 -7 -1 C-7 -8 4 -9 8 -5', '#f0a08c', 1.7); });
  }
  // One corgi, at the middle of its paws. k: which step it is on.
  function corgi(g, x, t, k) {
    const s = t * 11 + k, hop = Math.abs(sin(s)) * 1.3, leg = (q, a, c) => at(g, q, -9, a, () => { L(g, 'M0 0 V7', INK, 6.6); L(g, 'M0 0 V7', c, 4.6); oval(g, 1.2, 8.2, 3.7, 2.7, INK); oval(g, 1.2, 8.2, 2.7, 1.8, '#fffaf0'); });
    g.save(); g.translate(x, 5); g.scale(0.8, 0.8); leg(-8, -sin(s) * 0.55, '#b8702e'); leg(9, sin(s) * 0.55, '#b8702e'); g.translate(0, -hop); at(g, -17, -16, sin(s * 2) * 0.35, () => { oval(g, -2, -1, 5, 4, INK); oval(g, -2, -1, 3.9, 2.9, '#fffaf0'); });
    P(g, 'M-18 -12 C-20 -21 -10 -22 -3 -21 C5 -21 13 -24 16 -15 C16 -7 8 -5 -2 -5 C-12 -4 -17 -6 -18 -12Z', grad(g, 0, -22, 0, -5, '#f2b26c', '#e39a52', '#b8702e'), [['M10 -21 C6 -14 8 -8 13 -4 L19 -6 L18 -21Z', '#fffaf0'], ['M-13 -6.4 C-4 -3.4 6 -4 12 -5', '#fffaf0', 2.8]], 1.8);
    P(g, 'M8 -28 L2 -42 L17 -35Z', '#b8702e', [['M9.6 -31 L6 -37.4', '#f6b8b0', 2.6]], 1.7); P(g, 'M17 -34 L23 -45 L26 -30Z', '#e39a52', [['M20 -34 L22.4 -39.6', '#f6b8b0', 2.6]], 1.7); P(g, 'M5 -26 C5 -33 10 -36 17 -36 C24 -36 27 -32 27.4 -28 C32 -27 33 -22 31 -19 C28 -14 20 -14 14 -15 C8 -16 5 -20 5 -26Z', grad(g, 8, -36, 24, -16, '#f2b26c', '#e39a52', '#b8702e'), [['M17.6 -37 C19 -30 19 -28 22 -26.4 L34 -28 V-13 L15 -13 C10 -19 15 -24 16.4 -28Z', '#fffaf0'], ['M23 -18.6 Q26.6 -17 30 -20', '#7a4420', 1.4]], 1.8);
    oval(g, 30.4, -24.6, 2.9, 2.4, INK); oval(g, 14, -27, 2, 2.6, INK); oval(g, 22.6, -28, 1.8, 2.5, INK); oval(g, 14.7, -28, 0.8, 0.8, '#fff'); oval(g, 23.2, -29, 0.7, 0.7, '#fff'); g.translate(0, hop); leg(-5, sin(s) * 0.55, '#e39a52'); leg(12, -sin(s) * 0.55, '#e39a52'); g.restore();
  }
  function sedan(g, who, t, w) {
    const sway = sin(t * 5.5) * 0.02, rim = -34, dip = Math.abs(sin(t * 11)) * 0.9;
    g.save(); g.translate(0, -dip); g.rotate(sway);
    P(g, 'M-27 -20 L-31 -66 C-31 -74 -23 -77 -19 -72 C-15 -68 -17 -60 -16 -54 L-13 -20Z', gold(g, -31, -76, -13, -20), [['M-26.6 -66 C-26 -70 -21 -70 -20.6 -64 L-18 -34 L-24 -34Z', '#a3213a']], 2); oval(g, -25, -78, 3.6, 3.6, INK); oval(g, -25, -78, 2.4, 2.4, '#fbe7b2');
    P(g, 'M-24 -38 H24 V-26 H-24Z', '#6d1426', [], 1.8); sit(g, who, 1, rim, t, w, 5, 0.02, 6); g.restore();
    g.save(); g.translate(0, -dip); g.rotate(sway);
    P(g, 'M-28 -34 C-14 -30 14 -30 28 -36 C30 -24 27 -12 21 -5 C8 -1 -8 -1 -20 -5 C-27 -13 -30 -24 -28 -34Z', gold(g, 0, -36, 0, -2), [['M-21.6 -27 C-10 -24.6 10 -24.6 21.6 -28.4 C22 -20 20 -13 16.4 -9 C6 -6.6 -6 -6.6 -15.6 -9 C-20 -14 -22 -20 -21.6 -27Z', '#a3213a'], ['M-21.6 -27 C-10 -24.6 10 -24.6 21.6 -28.4 C22 -20 20 -13 16.4 -9 C6 -6.6 -6 -6.6 -15.6 -9 C-20 -14 -22 -20 -21.6 -27Z', '#8d5f2a', 1.2]], 2.2);
    L(g, 'M-29 -35 C-14 -30.6 14 -30.6 29 -37', INK, 6); L(g, 'M-29 -35 C-14 -30.6 14 -30.6 29 -37', '#fbe7b2', 3.6);
    P(g, 'M-8.6 -11 L-10 -21 L-4.8 -17 L0 -23.6 L4.8 -17 L10 -21 L8.6 -11Z', '#ffd968', [['M-8 -13 H8', '#a8701c', 1.4]], 1.4);
    rod(g, 'M-65 -25 H62', '#e3b768', 3.4); for (const x of [-65, 62]) { oval(g, x, -25, 4, 4, INK); oval(g, x, -25, 2.8, 2.8, '#fbe7b2'); } g.restore();
    for (const [x, k] of [[-49, 0], [43, 1.6]]) { corgi(g, x, t, k); L(g, `M${x - 6} -25 V-3`, INK, 7.4); L(g, `M${x - 6} -24 V-4`, '#3d5a94', 5); }
  }

  // ---- the wedding cake: loose on its trolley, down the middle of the top table
  const table = () => 262;
  function feast(g, x, t) {
    for (const k of [34, 134, 266, 366]) rod(g, `M${k} 280 V297`, '#8a5a34', 4.4);
    P(g, 'M-10 270 H410 V284 Q387 296 363 284 Q340 296 316 284 Q293 296 269 284 Q246 296 222 284 Q199 296 175 284 Q152 296 128 284 Q105 296 81 284 Q58 296 34 284 Q12 296 -10 284Z', grad(g, 0, 270, 0, 292, '#fffdf4', '#f3e3d6', '#c9a7a4'), [['M-10 281 Q12 292 34 281 Q58 292 81 281 Q105 292 128 281 Q152 292 175 281 Q199 292 222 281 Q246 292 269 281 Q293 292 316 281 Q340 292 363 281 Q387 292 410 281', '#e58aa0', 1.8]], 2.2);
    for (const k of [20, 372]) { rod(g, `M${k} 269 V248 M${k - 8} 248 H${k + 8} M${k - 8} 249 V243 M${k + 8} 249 V243 M${k} 249 V240`, '#e3b768', 2); for (const [q, y] of [[-8, 238], [0, 235], [8, 238]]) { oval(g, k + q, y, 2.4, 3.8, '#e8751a'); oval(g, k + q, y + 0.8, 1.3, 2.4, '#fff0a8'); } }
    for (const k of [56, 338]) { P(g, `M${k - 5} 252 C${k - 5} 262 ${k + 5} 262 ${k + 5} 252Z`, '#bfe6e2', [], 1.4); L(g, `M${k} 260 V268 M${k - 4} 269 H${k + 4}`, INK, 2); }
  }
  function gateau(g, who, t, w) {
    const wob = sin(t * 6.4), rim = -40; g.rotate(sin(t * 3.2) * 0.02);
    for (let i = 0; i < 5; i++) { const u = (t * 0.8 + i / 5) % 1; at(g, -56 - u * 34, -26 + u * 24 + sin(i * 4 + t * 3) * 3, i * 2 + t * 3, () => { oval(g, 0, 0, 3.6, 2.5, '#a83a56'); oval(g, 0, 0, 2.7, 1.7, '#ffc2cf'); }); }
    rod(g, 'M-46 -4 L-57 -34 M-61 -35 H-53', '#d9a856', 2.6); for (const x of [-32, 32]) wheel(g, x, -1.6, 6, t * 10, '#e9ddc2', '#e3b768', 5, 2.2);
    P(g, 'M-53 -10.4 H53 C51 -4 46 -4 44 -4 H-44 C-46 -4 -51 -4 -53 -10.4Z', grad(g, 0, -11, 0, -4, '#ffffff', '#c3ced6', '#7d8b98'), [], 2);
    // bottom tier, then the middle one with somebody in it
    P(g, 'M-46 -27 V-12 C-30 -7.6 30 -7.6 46 -12 V-27 C30 -32 -30 -32 -46 -27Z', grad(g, -46, 0, 46, 0, '#fffdf4', '#fbeedb', '#d3b0a4'), [['M-46 -26 Q-36 -14 -27.6 -23.4 Q-18 -11 -9.2 -22.4 Q0 -10 9.2 -22.4 Q18 -11 27.6 -23.4 Q36 -14 46 -26', '#ee7f98', 2.8]], 2.2);
    for (let i = 0; i < 9; i++) { const x = -44 + i * 11; oval(g, x, -10.6 + (1 - (x / 44) ** 2) * 1.6, 3.2, 2.6, '#fffdf6'); }
    P(g, 'M-39 -41 C-28 -45.6 8 -45.6 19 -41 V-34 H-39Z', '#9c4a34', [], 2); sit(g, who, -9, rim, t, w, body(who).sit * 0.24 + 6, wob * 0.015, 5);
    P(g, 'M-39 -41 C-28 -36.4 8 -36.4 19 -41 V-26.6 C8 -22 -28 -22 -39 -26.6Z', grad(g, -39, 0, 19, 0, '#ffd3da', '#f7a3b4', '#c96a86'), [['M-39 -36 Q-32 -25 -24.6 -33 Q-17.6 -23 -10 -32 Q-2.6 -23 4.6 -33 Q12 -25 19 -36', '#fffaf0', 2.6]], 2.2);
    for (const [x, y, r] of [[-38, -41, 4.2], [-31, -39, 4], [-23, -37.8, 4.4], [-14, -37.2, 4], [-5, -37.4, 4.4], [4, -38, 4], [12, -39.4, 4.2], [18.6, -41, 3.8]]) { oval(g, x, y, r + 1, r * 0.8 + 1, '#b98a8a'); oval(g, x, y, r, r * 0.8, '#fffdf6'); }
    // the top tier has slid to the front, and the couple on it are holding on
    at(g, 34, -27.6, 0.1 + wob * 0.07, () => {
      P(g, 'M-11 -13 V-1 C-6 1.6 6 1.6 11 -1 V-13Z', grad(g, -11, 0, 11, 0, '#fffdf4', '#fbeedb', '#d3b0a4'), [['M-11 -11 Q-6.6 -3 -3.6 -9 Q0 -2 3.6 -9 Q6.6 -3 11 -11', '#ee7f98', 2.2]], 1.9); oval(g, 0, -13, 11.6, 3.4, INK); oval(g, 0, -13, 10.4, 2.4, '#fffdf6');
      P(g, 'M-10 -13 L-7.4 -25 H-3.8 L-1 -13Z', '#ffffff', [], 1.5); oval(g, -5.4, -28, 4, 4, INK); oval(g, -5.4, -28, 2.9, 2.9, '#f0c49a'); L(g, 'M-8.6 -29 Q-10.8 -22 -10.4 -17', '#fff', 2); P(g, 'M2.6 -13 V-24.6 H8.6 V-13Z', '#3a4470', [['M5.6 -24 V-19', '#fff', 1.8]], 1.5); oval(g, 5.6, -28, 4, 4, INK); oval(g, 5.6, -28, 2.9, 2.9, '#c98a62'); box(g, 2.2, -37, 7, 6.4, 0.8, INK); box(g, 0.2, -32, 11, 2.4, 1, INK);
    });
    for (const [x, y] of [[-42, -28], [22, -27.4]]) { oval(g, x, y, 4.6, 4.2, '#6e1526'); oval(g, x, y, 3.6, 3.2, '#d8324c'); oval(g, x - 1, y - 1, 1.6, 1.3, '#ff9db0'); }
  }

  // ---- the library book: open in the middle, and flapping
  const glide = (x, t, e) => 272 - sin(Math.min(1, e * 1.1) * 1.5) * 38 + sin(t * 2.5) * 4;
  function shelves(g, x) { g.globalAlpha = 0.22; oval(g, x + 2, ROOF, 58, 4, INK); g.globalAlpha = 1; } // only its shadow
  function volume(g, who, t, w) {
    const a = sin(t * 5.4) * 0.15 + 0.03, up = -sin(t * 5.4) * 1.4; g.rotate(-0.04 + sin(t * 2.5) * 0.03); g.translate(0, up);
    for (let i = 0; i < 4; i++) { const u = (t * 0.55 + i / 4) % 1; if (u > 0.94) continue; at(g, -58 - u * 30, -26 + u * 26 + sin(i * 5 + t * 2.4) * 4, sin(i * 3 + t * 3) * 0.7, () => { box(g, -6, -4.6, 12, 9.2, 1, INK); box(g, -4.9, -3.5, 9.8, 7, 0.4, '#fff6dc'); box(g, -3.4, -1.8, 6.8, 1, 0, '#b79a6a'); box(g, -3.4, 0.8, 5, 1, 0, '#b79a6a'); }); }
    at(g, -4, 1, sin(t * 4) * 0.12, () => P(g, 'M2 -5 C-8 2 -18 -3 -30 3 L-29 -3 L-35 -6 C-22 -10 -10 -6 2 -11Z', '#2f8f8a', [], 1.8)); // the ribbon
    const half = (s, f) => { g.save(); g.translate(0, -8); g.scale(s, 1); g.rotate(-a); f(s); g.restore(); };
    for (const s of [-1, 1]) half(s, () => P(g, 'M0 0 C12 -15 36 -17 59 -19 L52 -35 C34 -34 13 -32 0 -17Z', grad(g, 0, 0, 58, 0, '#d9c08c', '#fff6dc', '#f3e3bb'), [['M13 -25.6 C24 -29 36 -29.6 48 -30.4 M14 -21.4 C26 -25.4 38 -26 50 -26.8 M15 -17 C28 -21.4 40 -22 52 -23', '#a98d5e', 1.4]], 2));
    sit(g, who, 0, -19, t, w, 1, 0.03, 8);
    for (const s of [-1, 1]) half(s, () => {
      P(g, 'M0 6 C16 -3 40 -5 63 -10 L65 -3 C42 3 18 6 0 14Z', grad(g, 0, 0, 0, 14, '#d0454f', '#a3213a', '#6d1426'), [['M4 9.6 C20 2 42 0.6 62 -4.6', '#f0c766', 1.5]], 2.2);
      P(g, 'M0 0 C12 -15 36 -17 59 -19 L61 -9.6 C38 -5 16 -4 0 8Z', grad(g, 0, -18, 0, 4, '#fffaf0', '#f3e3bb', '#c9a86c'), [['M0 2.8 C13 -11 36 -13.6 60 -15.6 M0 5.4 C14 -7.4 38 -9.6 60 -12.4', '#b79a6a', 1.1]], 2);
    });
    P(g, 'M-7 -5 C-4 -1 4 -1 7 -5 L6 6 C3 8 -3 8 -6 6Z', '#8d1c33', [['M-6 0 C-2 3 2 3 6 0', '#f0c766', 1.6]], 2);
  }

  // ---- the studio camera: on the end of its crane, still running
  const lift = (x, t, e) => 280 - sin(Math.min(1, e) * 1.5) * 44 + sin(t * 1.9) * 3;
  function boom(g, x, t) { // the arm comes up from the street, far behind, and is as long as the picture is wide
    const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, (t - 0.05) / 1.6)), 3), n = 1300;
    at(g, x, lift(x, t, e) + 6, -0.34 + 0.1 * (1 - e) + sin(t * 1.9) * 0.012, () => {
      box(g, -n, -9.4, n, 18.8, 3, INK); box(g, 2 - n, -7, n - 4, 14, 0, '#5a4650'); g.lineCap = 'round'; g.strokeStyle = '#f0c766'; g.lineWidth = 2.6; g.beginPath(); for (let q = -4, i = 0; q > -n; q -= 13, i++) g[i ? 'lineTo' : 'moveTo'](q, i % 2 ? -4 : 4); g.stroke();
      box(g, 2 - n, -7.4, n - 4, 3.6, 0, '#f0c766'); box(g, 2 - n, 3.8, n - 4, 3.6, 0, '#c98a3c');
    });
  }
  function dolly(g, who, t, w) {
    const reel = (x, y, r) => at(g, x, y, t * 3.2, () => { oval(g, 0, 0, r + 1.6, r + 1.6, INK); oval(g, 0, 0, r, r, '#e3b768'); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); oval(g, 0, -r * 0.55, r * 0.27, r * 0.27, INK); } oval(g, 0, 0, r * 0.2, r * 0.2, INK); });
    g.rotate(sin(t * 1.9) * 0.02); L(g, 'M-34 -2 C-46 9 -50 -7 -62 1', INK, 4.4); L(g, 'M-34 -2 C-46 9 -50 -7 -62 1', '#5f9a94', 2); at(g, -63, 1, -0.3, () => { box(g, -6, -4.4, 9, 8.8, 2, INK); box(g, -4.8, -3.2, 6.6, 6.4, 1.2, '#efe3cb'); box(g, -10, -3, 5, 1.8, 0, INK); box(g, -10, 1.2, 5, 1.8, 0, INK); }); // pulled out on the way
    P(g, 'M-8 -2 H12 L8 9 H-4Z', '#c98a3c', [], 2); P(g, 'M-38 -32 H8 V-22 H-38Z', '#4a1626', [], 1.8); sit(g, who, -16, -29, t, w, 0, 0.02, 7);
    rod(g, 'M34 -4 V-28 M24 -5 L34 -16 L44 -5', '#d9a856', 3); P(g, 'M-42 -7 H54 V1 H-42Z', grad(g, 0, -7, 0, 1, '#8a7480', '#5a4650', '#3a2a34'), [['M-41 -5.2 H53', '#c9b0ba', 1.2]], 2);
    P(g, 'M-41 -30 H11 L7 -6 H-37Z', grad(g, 0, -30, 0, -6, '#3fa09a', '#237572', '#124a4c'), [], 2.2); L(g, 'M-43 -30.6 H13', INK, 5.6); L(g, 'M-43 -30.6 H13', '#fbe7b2', 3.2);
    box(g, -33, -24, 36, 14, 3, INK); box(g, -31.4, -22.4, 32.8, 10.8, 2, '#e0263a'); g.fillStyle = '#fff6e2'; g.font = "400 9px 'Lilita One',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('ON AIR', -15, -13.7);
    // the camera: two reels, a lens and a lamp that is lit
    reel(24, -65, 11); reel(45, -62, 8.4); P(g, 'M47 -49 L64 -56 V-27 L47 -34Z', grad(g, 46, 0, 64, 0, '#5a4650', '#2a1c26'), [['M60.6 -54 V-29', '#e3b768', 2.4]], 2); rod(g, 'M17 -36 L6 -40', '#d9a856', 2.4);
    P(g, 'M16 -54 H48 C50 -54 51 -53 51 -51 V-31 C51 -29 50 -28 48 -28 H16 C14 -28 13 -29 13 -31 V-51 C13 -53 14 -54 16 -54Z', grad(g, 0, -54, 0, -28, '#e8963c', '#b9531f', '#6a2a12'), [['M16 -51 H48', '#ffd9a0', 1.4]], 2.2); oval(g, 33, -41, 7.6, 7.6, INK); oval(g, 33, -41, 5.8, 5.8, '#8fd6d8'); oval(g, 31, -43, 2, 2, '#f4fffb');
    oval(g, 19, -47, 3.6, 3.6, INK); oval(g, 19, -47, 2.4, 2.4, t % 1 < 0.6 ? '#ff5a5a' : '#8d1c33');
  }

  const RIDES = [
    { id: 'bicycle', name: 'Bicycle', full: 'Delivery Bicycle', goal: 'Bring home seven things in one run', won: r => goods(r).length >= 7, note: 'Usually it’s the parcels that go missing.', way: line, route: washing, draw: bicycle },
    { id: 'bath', name: 'Bath', full: 'Bath on Wheels', goal: 'Bring home two lost bags in one run', won: r => r.load.filter(i => i.bag).length >= 2, note: 'A clean getaway. The first one.', way: x => chute(x) - 14, route: slide, draw: bath },
    { id: 'train', name: 'Train', full: 'Steam Train', goal: 'Bring home eight different things in one run', won: r => new Set(goods(r).map(i => i.kind)).size >= 8, note: 'A goods train. The goods were somebody else’s.', way: x => rail(x) - 10.4, route: trestle, draw: train },
    { id: 'swan', name: 'Swan', full: 'Inflatable Swan', goal: 'Steal from three owners in one run', won: r => r.load.filter(i => i.treasure).length >= 3, note: 'Runs on a slow leak. So does everyone’s luck.', way: float, route: leak, draw: swan },
    { id: 'sedan', at: 'palace', name: 'Chair', full: 'Royal Sedan Chair', goal: 'Get saluted three times in one run at the Royal Palace', won: r => r.loc === 'palace' && r.stats.saluted >= 3, note: 'Two corgis, one direction. More or less.', way: strut, route: carpet, draw: sedan },
    { id: 'cake', at: 'wedding', name: 'Cake', full: 'Runaway Wedding Cake', goal: 'Dance three times in one run at the Grand Wedding', won: r => r.loc === 'wedding' && r.stats.danced >= 3, note: 'The happy couple have been told it’s on its way.', way: table, route: feast, draw: gateau },
    { id: 'book', at: 'library', name: 'Book', full: 'Flying Library Book', goal: 'Get a chasing guard shushed at the Grand Library', won: r => r.loc === 'library' && r.stats.shushed >= 1, note: 'Due back on Tuesday. It won’t be.', way: glide, route: shelves, draw: volume },
    { id: 'camera', at: 'studio', name: 'Camera', full: 'Camera on a Crane', goal: 'Be on telly three times in one run at the Television Studio', won: r => r.loc === 'studio' && r.stats.lit >= 3, note: 'Smile. Everybody is watching you leave.', way: lift, route: boom, draw: dolly }
  ], byId = id => RIDES.find(o => o.id === id), plain = v => !!v && typeof v === 'object';
  // A run was banked: adds what it earned to rides and returns it.
  const earn = (rides, run) => { const got = RIDES.filter(o => !rides.includes(o.id) && o.won(run)); rides.push(...got.map(o => o.id)); rides.sort((a, b) => RIDES.findIndex(o => o.id === a) - RIDES.findIndex(o => o.id === b)); return got; };
  // The cards for the end of that run. Those earned in the first three runs are kept quiet, and announced at the end of the fourth.
  function news(save, run, who, out = true) { const got = out ? earn(save.rides, run) : []; return save.runs < 4 ? [] : save.runs === 4 ? save.rides.map(byId).filter(o => save.ride[who] !== o.id) : got; }
  // Those the wardrobe may show. One that belongs to a building waits until somebody has been inside.
  const open = (o, save, had) => !o.at || [had, save.keys, save.tried].some((a, i) => Array.isArray(a) && a.includes(i ? o.at : o.id)), shown = save => RIDES.filter(o => open(o, save, save.rides)); // the outfits ask open too
  // Saved progress: rides [earned], ride { thief: vehicle }. Anything missing, unknown or not earned is dropped, and that thief leaves in their own way.
  function load(old) { const had = plain(old) && Array.isArray(old.rides) ? old.rides : [], rides = RIDES.map(o => o.id).filter(id => had.includes(id)), R = plain(old) && plain(old.ride) ? old.ride : {}, ride = {}; for (const { id } of C.THIEVES) if (Object.hasOwn(R, id) && rides.includes(R[id])) ride[id] = R[id]; return { rides, ride }; }
  const using = {}, put = ride => { for (const k in using) delete using[k]; Object.assign(using, ride); }, taken = who => Object.hasOwn(using, who) ? byId(using[who]) || null : null;

  // ---- the hideout row and the end-of-run card. K: what game.js lends { $, el, save, keep, near, calm, unlocked }
  function page(K) {
    const { $, el, save } = K, made = {};
    function pick(who, id) { if (id) save.ride[who] = id; else delete save.ride[who]; put(save.ride); K.keep(); }
    // One small picture, painted when it first comes into view and kept.
    function model(w, h, who, id) {
      const key = [w, who, id, root.Outfits.worn[who] || ''].join(); if (made[key]) return made[key]; const c = made[key] = el('canvas'), o = byId(id), s = w * 3 / (o ? 132 : who === 'velvet' || who === 'dapper' ? 100 : 92); c.width = w * 3; c.height = h * 3; c.setAttribute('aria-hidden', true);
      c.paint = (t = 0.4) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(s, 0, 0, s, c.width * (o ? 0.48 : 0.5), o ? c.height * 0.79 : c.height - (who === 'velvet' ? 26 : 14) * s); g.save(); if (o) o.draw(g, who, t, 0); else S.AWAY[who](g, t, 0); g.restore(); }; K.near.observe(c); return c;
    }
    // Tapped: it runs for a second, also as a dark shape.
    function go(c) { if (K.calm.matches) return; clearInterval(c.going); let i = 0; c.going = setInterval(() => { c.paint(0.4 + ++i * 0.05); if (i > 24) { clearInterval(c.going); c.paint(); } }, 50); }
    function row(t) {
      const box = $('rides'); box.hidden = !t || !(save.runs > 3) || !S.AWAY[t.id] || !K.unlocked(t); if (box.hidden) return box.replaceChildren();
      const todo = el('ul'), rail = el('div', 'rail'), on = () => save.ride[t.id] || '';
      const show = shown(save); rail.append(...[{ id: '', name: 'Usual' }, ...show].map(o => {
        const mine = !o.id || save.rides.includes(o.id), b = el('button', mine ? '' : 'locked'); b.append(model(72, 86, t.id, o.id), el('span', '', o.name));
        if (mine) { b.dataset.ride = o.id; b.setAttribute('aria-label', o.id ? o.full : `${t.name}’s usual getaway`); b.setAttribute('aria-pressed', on() === o.id); b.addEventListener('click', () => { go(b.firstChild); pick(t.id, o.id); for (const x of rail.children) if ('ride' in x.dataset) x.setAttribute('aria-pressed', x.dataset.ride === on()); }); return b; }
        const li = el('li'); li.append(el('b', '', o.name + ':'), ' ' + o.goal); todo.append(li); b.setAttribute('aria-label', `${o.full}, not earned yet. ${o.goal}`); b.addEventListener('click', () => { go(b.firstChild); for (const x of todo.children) x.classList.toggle('lit', x === li); }); return b;
      })); box.replaceChildren(el('h3', '', 'Getaways'), el('p', 'small', todo.children.length ? 'Just for looks. Earn one and every thief can use it.' : show.length < RIDES.length ? 'Just for looks. More turn up in other buildings.' : 'Just for looks. You have them all.'), rail, ...(todo.children.length ? [todo] : []));
      requestAnimationFrame(() => { const b = rail.querySelector('[aria-pressed=true]'); if (b && b.getBoundingClientRect().right > rail.getBoundingClientRect().right) rail.scrollLeft = b.offsetLeft - rail.offsetLeft - (rail.clientWidth - b.offsetWidth) / 2; }); // the row slides: the one in use is always in sight when it opens
    }
    const label = b => { const on = save.ride[b.dataset.who] === b.dataset.hop; b.textContent = on ? 'Using it' : 'Use it'; b.classList.toggle('on', on); };
    function card(o, who) { const d = el('div', 'card hop job done'), b = el('button'); b.dataset.hop = o.id; b.dataset.who = who; label(b); b.addEventListener('click', () => { pick(who, o.id); document.querySelectorAll('[data-hop]').forEach(label); }); d.append(model(76, 90, who, o.id), el('strong', '', `New getaway: ${o.full}`), el('small', '', o.note), b); return d; }
    return { row, card };
  }
  const api = { RIDES, byId, earn, news, open, shown, load, put, taken, page }; if (typeof module !== 'undefined') module.exports = api; root.Rides = api;
})(globalThis);
