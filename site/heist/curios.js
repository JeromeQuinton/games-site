// The case in the Museum with one prize from each of the lift's odd rooms. The first half is rules, the second half is drawing. For show only.
((root) => {
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null);
  // room: the odd room. kind: its star prize in the bag. hint: what an empty place says, without giving the room or the prize away.
  const LIST = [
    { room: 'pinball', kind: 'pinball', name: 'Golden pinball', note: 'Nobody said you couldn’t keep the ball.', hint: 'It was here a moment ago.' },
    { room: 'puppies', kind: 'bone', name: 'Golden bone', note: 'Seven puppies would like a word. The word is ‘fetch’.', hint: 'Dusted weekly, just in case.' },
    { room: 'party', kind: 'gateau', name: 'The night shift’s cake', note: 'Best before Tuesday. Not this Tuesday.', hint: 'This shelf has been reinforced.' },
    { room: 'giant', kind: 'tooth', name: 'The giant’s gold tooth', note: 'The tooth fairy has asked for a meeting.', hint: 'Somebody is going to miss it.' },
    { room: 'ice', kind: 'skate', name: 'Golden skate', note: 'You only took the left one. Mind how you go.', hint: 'The cushion is getting lonely.' },
    { room: 'contest', kind: 'cup', name: 'Lookalike cup', note: 'For looking exactly like you. You came second.', hint: 'You’ll know it when you see it.' }
  ];
  const tidy = a => LIST.map(o => o.room).filter(id => a.includes(id));
  // Saves from before the case: a front page about getting out with a star prize proves it. Anything damaged is dropped.
  function load(old) {
    const o = old && typeof old === 'object' ? old : {}, had = Array.isArray(o.curios) ? o.curios : [], pages = Array.isArray(o.papers) ? o.papers.filter(p => p && p.how === 'out').map(p => p.got) : [];
    return { curios: tidy([...had, ...LIST.filter(l => pages.includes(l.kind)).map(l => l.room)]) };
  }
  // Got out with this bag. Adds to the list and gives back what is new in the case.
  function add(curios, bag) { const news = LIST.filter(o => !curios.includes(o.room) && bag.some(i => i.kind === o.kind)); curios.splice(0, 99, ...tidy([...curios, ...news.map(o => o.room)])); return news; }
  // The case stays out of sight until a lift has been taken.
  const known = save => save.curios.length > 0 || save.seen.includes('lift');
  const line = k => k >= LIST.length ? 'All six are here. The strange old lift has nothing left to hide.' : `Each room behind the strange old lift has one star prize. Get out with it and it goes in here. ${k} of ${LIST.length} so far.`;
  const api = { LIST, load, add, known, line }; if (typeof module !== 'undefined') module.exports = api; root.Curios = api; if (!root.Deco) return;

  // ---- the drawing. A place in the case runs from -70,-60 to 70,60. The prize is the game's own drawing of it, bigger and better lit.
  const { part, stroke: L, grad, gold, glow, grain, fan, box, oval, ink } = root.Deco, INK = '#1c1019', TAU = Math.PI * 2, ARCH = 'M-52 44 V-12 A52 42 0 0 1 52 -12 V44Z', SEAT = 28;
  const SIZE = { pinball: [1.95, 10, -5, 19], bone: [1.85, 8, -7, 26], gateau: [1.12, 13, -20, 52], tooth: [1.85, 14, -4, 34], skate: [1.7, 13, -7, 28], cup: [1.65, 9, -11, 29] }; // how big, where its foot is, its middle, and how far the light spreads
  function prize(g, kind) {
    const [k, foot, mid, reach] = SIZE[kind], z = 3 * k, w = Math.ceil(84 * z), h = Math.ceil(90 * z), sheet = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, raw = sheet(), out = sheet(), q = raw.getContext('2d');
    q.setTransform(z, 0, 0, z, w / 2, 66 * z); root.Lift.loot(q, kind);
    // light from the lamp above on the left, warm shade below on the right, on the paint only
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; const a = q.createRadialGradient(w / 2 - 6 * z, (59 + mid) * z, z, w / 2 - 3 * z, (63 + mid) * z, reach * z); a.addColorStop(0, '#fff8dc4d'); a.addColorStop(0.45, '#fff8dc00'); a.addColorStop(0.7, '#5a1c1400'); a.addColorStop(1, '#5a1c1488'); q.fillStyle = a; q.fillRect(0, 0, w, h);
    ink(out, raw, 1.1, '#ffe9b8', z / k * 0.9); g.drawImage(out, -42 * k, SEAT - (66 + foot) * k, 84 * k, 90 * k);
  }
  const glint = (g, x, y, r) => { g.fillStyle = '#fffdf0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, d = i % 2 ? r * 0.2 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); };
  const SHINE = { pinball: [17, -18], bone: [30, -13], gateau: [24, -6], skate: [-14, -29], cup: [17, -33] };
  function place(g, kind) {
    const on = !!SIZE[kind];
    // the case round it: polished wood with a brass line
    g.fillStyle = grad(g, -70, -60, 70, 60, '#7d4429', '#5b2d1c', '#3c1a12'); g.fillRect(-72, -64, 144, 128); for (const [y, c] of [[-52, '#9a5f38'], [-31, '#3f2214'], [-8, '#8a4f2f'], [17, '#3f2214'], [39, '#7a4228']]) L(g, `M-72 ${y} Q-30 ${y - 5} 0 ${y + 1} T72 ${y - 2}`, c + '66', 1);
    for (const k of [-1, 1]) { g.save(); g.translate(k * 60, -50); g.scale(k, 1); part(g, 'M7 -7 V13 C-3 11 -10 3 -12 -7Z', gold(g, -12, -8, 8, 12), [['M4 -4 L4 8 M4 -4 L-1 5 M4 -4 L-7 0', '#7a4a1e', 1.2]], 1.4); g.restore(); }
    // the alcove
    L(g, ARCH, INK, 9); L(g, ARCH, '#a87434', 6); L(g, 'M-53.4 44 V-12 A53.4 43.4 0 0 1 30 -47', '#fbe7b2', 1.6);
    g.save(); g.beginPath(); g.clip(new Path2D(ARCH)); const back = g.createRadialGradient(0, -14, 6, 0, 0, 72); (on ? ['#3f9496', '#1c5a62', '#0a2630'] : ['#24555c', '#123c45', '#081c25']).forEach((c, i) => back.addColorStop(i / 2, c)); g.fillStyle = back; g.fillRect(-60, -60, 120, 110);
    g.globalAlpha = on ? 0.5 : 0.28; fan(g, 0, 26, 74, '#e3b768', 1.1, 7); g.globalAlpha = 1; // a painted sunburst on the back wall
    if (on) { const beam = g.createLinearGradient(0, -54, 0, 34); beam.addColorStop(0, '#fff0b85c'); beam.addColorStop(1, '#fff0b800'); g.fillStyle = beam; g.beginPath(); g.moveTo(-9, -56); g.lineTo(9, -56); g.lineTo(46, 34); g.lineTo(-46, 34); g.fill(); glow(g, 0, -4, 52, '255,214,140', 0.5); }
    // the shelf
    g.fillStyle = grad(g, 0, 32, 0, 46, '#c98a4a', '#8a4f2f', '#4a2418'); g.fillRect(-60, 33, 120, 14); g.fillStyle = '#ffe0a0'; g.fillRect(-60, 33, 120, 1.1); g.fillStyle = '#04090f66'; g.beginPath(); g.ellipse(0, 40, 42, 4.6, 0, 0, TAU); g.fill();
    // a velvet cushion with brass tassels
    part(g, 'M-34 27 C-20 23 20 23 34 27 C39 26 41 28 39 31 C40 35 41 39 37 41 C20 43 -20 43 -37 41 C-41 39 -40 35 -39 31 C-41 28 -39 26 -34 27Z', grad(g, -20, 22, 16, 44, on ? '#c43a53' : '#8a2c40', on ? '#8d1c33' : '#641627', '#430a18'), [['M-34 29.4 C-14 26.4 14 26.4 34 29.4', '#f08a9a88', 1.7], ['M-38 37.6 C-14 40 14 40 38 37.6', '#e3b768', 1.4], ['M-22 27 Q-24 34 -30 39 M22 27 Q24 34 30 39', '#4d0f1d88', 1.4]], 1.7);
    for (const k of [-1, 1]) { part(g, `M${k * 38} 38 L${k * 41} 45 L${k * 35} 45Z`, gold(g, k * 38 - 3, 37, k * 38 + 3, 46), [], 1.1); oval(g, k * 38, 38, 2, 2, INK); oval(g, k * 38, 38, 1.3, 1.3, '#fbe7b2'); }
    if (on) { g.fillStyle = '#2a040c88'; g.beginPath(); g.ellipse(2, 29, kind === 'gateau' ? 31 : 21, 3.4, 0, 0, TAU); g.fill(); g.restore(); prize(g, kind); if (SHINE[kind]) glint(g, ...SHINE[kind], 5.4); }
    else {
      oval(g, 0, 28.6, 14, 2.6, '#3a0713aa'); // the dent where something ought to be, a cobweb and a blank ticket
      L(g, 'M50 -26 L18 -53 M50 -26 L30 -51 M50 -26 L41 -44 M50 -26 L26 -30 M46 -31 Q42 -29 39 -27.6 M46 -31 Q42 -33 39 -36 M39 -36 Q35 -31 31 -28.6 M39 -36 Q35 -38 32 -42', '#d9e8e655', 0.8);
      g.save(); g.translate(0, 14); g.rotate(-0.07); part(g, 'M-13 -15 H13 V14 H-13Z', grad(g, -12, -14, 12, 14, '#fff6dc', '#ecd6a4', '#c9ac72'), [['M-10.4 -12.4 H10.4 V11.4 H-10.4Z', '#a8743488', 0.9]], 1.6); g.font = '900 23px Alegreya,Georgia,serif'; g.textAlign = 'center'; g.fillStyle = '#7a1730'; g.fillText('?', 0, 7); g.restore(); g.restore();
    }
    // glass: two soft streaks
    g.save(); g.clip(new Path2D(ARCH)); g.fillStyle = '#ffffff12'; for (const [x, w] of [[-46, 13], [-28, 5]]) { g.beginPath(); g.moveTo(x, 46); g.lineTo(x + w, 46); g.lineTo(x + w + 40, -60); g.lineTo(x + 40, -60); g.fill(); } g.restore();
    grain(g, -72, -64, 144, 128, 0.55);
  }
  // The top of the case: the old lift's brass dial, with a lamp lit for each prize. Runs from -140,-27 to 140,27.
  function crest(g, lit) {
    part(g, 'M-136 27 V16 C-96 16 -74 8 -58 -4 C-40 -20 -20 -25 0 -25 C20 -25 40 -20 58 -4 C74 8 96 16 136 16 V27Z', grad(g, 0, -25, 0, 27, '#9a5a34', '#6b3522', '#3c1a12'), [['M-134 19.6 C-94 19 -72 11 -56 -1 C-39 -16 -19 -21.4 0 -21.4 C19 -21.4 39 -16 56 -1 C72 11 94 19 134 19.6', '#e3b768', 1.5]], 2);
    for (const k of [-1, 1]) { part(g, `M${k * 128 - 6} 16 V8 H${k * 128 + 6} V16Z`, gold(g, k * 128 - 6, 8, k * 128 + 6, 16), [], 1.4); oval(g, k * 128, 4, 5.6, 5.6, INK); oval(g, k * 128, 4, 4.5, 4.5, '#d9a856'); oval(g, k * 128 - 1.4, 2.4, 1.7, 1.7, '#fff6cf'); }
    part(g, 'M-41 25 A41 41 0 0 1 41 25Z', gold(g, -41, -16, 41, 25), [], 1.8); part(g, 'M-35.6 25 A35.6 35.6 0 0 1 35.6 25Z', grad(g, 0, -10, 0, 25, '#fff6dc', '#e6cd98'), [], 1.2);
    LIST.forEach((o, i) => { const a = Math.PI + (i + 0.5) * Math.PI / 6, x = Math.cos(a) * 27, y = 25 + Math.sin(a) * 27, on = lit.includes(o.room); if (on) glow(g, x, y, 11, '255,190,80', 0.6); oval(g, x, y, 5, 5, INK); oval(g, x, y, 4, 4, on ? '#ffb52e' : '#5c4a3a'); oval(g, x - 1.1, y - 1.2, 1.5, 1.5, on ? '#fff6cf' : '#8a7660'); });
    const a = Math.PI + lit.length / LIST.length * Math.PI, d = lit.length === 0 ? 0.12 : lit.length === LIST.length ? -0.12 : 0, x = Math.cos(a + d), y = Math.sin(a + d); part(g, `M${x * 19} ${25 + y * 19} L${-y * 3} ${24 + x * 3} L${y * 3} ${24 - x * 3}Z`, '#8d1c33', [], 1.2); oval(g, 0, 24, 5, 5, INK); oval(g, 0, 24, 3.8, 3.8, '#d9a856'); g.fillStyle = grad(g, 0, 25, 0, 28, '#4a2418', '#3c1a12'); g.fillRect(-136, 25, 272, 3); grain(g, -140, -27, 280, 54, 0.4);
  }
  Object.assign(api, { place, crest });
})(globalThis);
