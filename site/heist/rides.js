// Getaway vehicles: looks only. Each is earned once by any thief, then every thief may leave in it. No rule may read what a thief leaves in.
((root) => {
  // The table. Another vehicle is one more entry: { id, name, full, goal, won(run), note, way, route, draw }, and a sound for its id in effects.js (AWAY).
  // won: asked once, when a run that isn't a daily one is banked. way(x, t, e): how high it is on the 400-wide roof picture. route(g, x, t): what it travels on, painted there.
  // draw(g, who, t, w): the vehicle with its thief and w of loot aboard, at 0,5 = the bottom of the wheels, facing right.
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null), INK = '#1c1019', TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, ROOF = 294;
  const D = root.Deco, S = root.Sprites, { grad, gold, oval, box } = D || {}, P = (g, d, c, m = [], w = 1.6) => D.part(g, d, c, m, w), L = (g, d, c, w) => D.stroke(g, d, c, w), rod = (g, d, c, w) => { L(g, d, INK, w + 2); L(g, d, c, w); };
  const at = (g, x, y, a, f) => { g.save(); g.translate(x, y); if (a) g.rotate(a); f(); g.restore(); };
  const things = r => r.load.filter(i => i.kind !== 'coins').length, floors = r => r.took ? r.took.length : C.robbed(r);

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

  const RIDES = [
    { id: 'bicycle', name: 'Bicycle', full: 'Delivery Bicycle', goal: 'Bring home eight things in one run', won: r => things(r) >= 8, note: 'Usually it’s the parcels that go missing.', way: line, route: washing, draw: bicycle },
    { id: 'bath', name: 'Bath', full: 'Bath on Wheels', goal: 'Get out with a Very heavy bag', won: r => Math.max(C.weight(r.load), C.feel(r).w) > 20, note: 'A clean getaway. The first one.', way: x => chute(x) - 14, route: slide, draw: bath },
    { id: 'train', name: 'Train', full: 'Steam Train', goal: 'Rob six floors in one run', won: r => floors(r) >= 6, note: 'Stops at every floor. So did you.', way: x => rail(x) - 10.4, route: trestle, draw: train },
    { id: 'swan', name: 'Swan', full: 'Inflatable Swan', goal: 'Steal from three owners in one run', won: r => r.load.filter(i => i.treasure).length >= 3, note: 'Runs on a slow leak. So does everyone’s luck.', way: float, route: leak, draw: swan }
  ], byId = id => RIDES.find(o => o.id === id), plain = v => !!v && typeof v === 'object';
  // A run was banked: adds what it earned to rides and returns it.
  const earn = (rides, run) => { const got = RIDES.filter(o => !rides.includes(o.id) && o.won(run)); rides.push(...got.map(o => o.id)); rides.sort((a, b) => RIDES.findIndex(o => o.id === a) - RIDES.findIndex(o => o.id === b)); return got; };
  // The cards for the end of that run. Those earned in the first three runs are kept quiet, and announced at the end of the fourth.
  function news(save, run, who, out = true) { const got = out ? earn(save.rides, run) : []; return save.runs < 4 ? [] : save.runs === 4 ? save.rides.map(byId).filter(o => save.ride[who] !== o.id) : got; }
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
      rail.append(...[{ id: '', name: 'Usual' }, ...RIDES].map(o => {
        const mine = !o.id || save.rides.includes(o.id), b = el('button', mine ? '' : 'locked'); b.append(model(72, 86, t.id, o.id), el('span', '', o.name));
        if (mine) { b.dataset.ride = o.id; b.setAttribute('aria-label', o.id ? o.full : `${t.name}’s usual getaway`); b.setAttribute('aria-pressed', on() === o.id); b.addEventListener('click', () => { go(b.firstChild); pick(t.id, o.id); for (const x of rail.children) if ('ride' in x.dataset) x.setAttribute('aria-pressed', x.dataset.ride === on()); }); return b; }
        const li = el('li'); li.append(el('b', '', o.name + ':'), ' ' + o.goal); todo.append(li); b.setAttribute('aria-label', `${o.full}, not earned yet. ${o.goal}`); b.addEventListener('click', () => { go(b.firstChild); for (const x of todo.children) x.classList.toggle('lit', x === li); }); return b;
      })); box.replaceChildren(el('h3', '', 'Getaways'), el('p', 'small', todo.children.length ? 'Just for looks. Earn one and every thief can use it.' : 'Just for looks. You have them all.'), rail, ...(todo.children.length ? [todo] : []));
    }
    const label = b => { const on = save.ride[b.dataset.who] === b.dataset.hop; b.textContent = on ? 'Using it' : 'Use it'; b.classList.toggle('on', on); };
    function card(o, who) { const d = el('div', 'card hop job done'), b = el('button'); b.dataset.hop = o.id; b.dataset.who = who; label(b); b.addEventListener('click', () => { pick(who, o.id); document.querySelectorAll('[data-hop]').forEach(label); }); d.append(model(76, 90, who, o.id), el('strong', '', `New getaway: ${o.full}`), el('small', '', o.note), b); return d; }
    return { row, card };
  }
  const api = { RIDES, byId, earn, news, load, put, taken, page }; if (typeof module !== 'undefined') module.exports = api; root.Rides = api;
})(globalThis);
