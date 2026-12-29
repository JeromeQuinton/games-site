// The street at night: small painted signs of what the player has done, beside the building or on it. Looks only: nothing here changes a run, a floor, the money or the daily heist.
// One saved key, `night`: { run: number of the run, loc: where it was, signs: up to two of LAST, the most telling first }. The admirer comes from `fans` and the board from `rooms`, which are only read.
((root) => {
  // first: runs before anything shows. chase: seconds. din: things that woke or bumped somebody. haul: money. calm: floors robbed with neither.
  const RULE = { first: 3, chase: 4, din: 3, haul: 2500, calm: 2, shut: 5, most: 2 }, LAST = ['story', 'sweep', 'hedge', 'nap'];
  const num = v => Number.isFinite(v) && v > 0 ? v : 0, plain = o => !!o && typeof o === 'object' && !Array.isArray(o), name = k => typeof k === 'string' && /^[a-z][a-z0-9]{1,23}$/i.test(k);

  // ---- which signs. Anything damaged is dropped, so the street is simply bare.
  const load = old => { const o = plain(old) && plain(old.night) ? old.night : {}; return { night: name(o.loc) && num(o.run) && Array.isArray(o.signs) ? { run: Math.floor(num(o.run)), loc: o.loc, signs: [...new Set(o.signs.filter(s => LAST.includes(s)))].slice(0, RULE.most) } : { run: 0, loc: '', signs: [] } }; };
  // The end of a run that isn't daily. How far each thing went past its mark says how telling it is; a sign that led last time counts half, so the street changes.
  function after(was, run, how, total, runs) {
    const k = plain(run.stats) ? run.stats : {}, chase = num(k.chase), din = ['bonks', 'screams', 'woken', 'stirred', 'splash', 'coughs', 'squeaks'].reduce((s, q) => s + num(k[q]), 0), out = how === 'banked' && num(total) > 0;
    const far = { story: chase / RULE.chase, sweep: din / RULE.din, hedge: out ? num(total) / RULE.haul : 0, nap: out && !din && !num(k.chased) && chase < 1 ? num(k.raided) / RULE.calm : 0 }, led = plain(was) && Array.isArray(was.signs) ? was.signs[0] : '';
    return { run: runs, loc: run.loc, signs: LAST.filter(s => far[s] >= 1).sort((a, b) => far[b] * (b === led ? 0.5 : 1) - far[a] * (a === led ? 0.5 : 1)).slice(0, RULE.most) };
  }
  // What to show now, two at most, always the same for the same save. free: floors on show with no name and no bag on them.
  function choose(save, free) {
    if (!(save.runs > RULE.first)) return []; const loc = save.loc, N = save.night, F = plain(save.fans) && Array.isArray(save.fans.in) ? save.fans.in : [], rooms = plain(save.rooms) && Array.isArray(save.rooms[loc]) ? save.rooms[loc] : [];
    const last = plain(N) && N.loc === loc && Array.isArray(N.signs) ? N.signs.filter(s => LAST.includes(s)) : [], fan = F.filter(e => plain(e) && e.loc === loc && name(e.id)).slice(-1).map(e => 'fan:' + e.id);
    const f = free.filter(f => num(rooms[f - 1]) >= RULE.shut).sort((a, b) => rooms[b - 1] - rooms[a - 1] || a - b)[0], shut = f ? ['shut:' + f] : [];
    return [...fan, ...last.slice(0, 1), ...(save.runs % 2 ? [...last.slice(1), ...shut] : [...shut, ...last.slice(1)])].slice(0, RULE.most);
  }

  // ---- drawing. Painted once into the picture the street keeps. Feet at 0,0, about 60 tall.
  const D = root.Deco, INK = '#140d16', P = (g, d, c, m = [], w = 2.2) => D.part(g, d, c, m, w, INK), L = (g, d, c, w) => D.stroke(g, d, c, w), O = (g, x, y, a, b, c) => D.oval(g, x, y, a, b, c), rod = (g, d, c, w) => { L(g, d, INK, w + 2.6); L(g, d, c, w); };
  const ART = {
    // Somebody has to clear up: flat cap, big moustache, bigger broom, and a heap of bits of vase.
    sweep(g) {
      O(g, 2, 0, 30, 4, '#00000066'); P(g, 'M-9 -14 L-10 -1 H-2 L0 -12 L3 -1 H11 L9 -14Z', '#4b4038'); P(g, 'M-13 -13 C-14 -30 -9 -38 0 -38 C9 -38 14 -30 13 -13Z', D.grad(g, -12, -38, 12, -12, '#c9a468', '#8d6a38'), [['M0 -37 V-13', '#5f4522', 1.4], ['M-9 -21 h5 M4 -21 h5', '#5f4522', 1.6]]);
      rod(g, 'M-3 -34 L31 -14', '#f2dcae', 3.4); g.save(); g.translate(31, -14); g.rotate(-0.5); P(g, 'M-6 -3 L6 -3 L11 17 L-11 17Z', '#f0c02f', [['M-3 3 L-5 16 M0 3 V16 M3 3 L5 16', '#a8641a', 1.6], ['M-7 1 H7', '#c23a4c', 3]]); g.restore();
      rod(g, 'M-11 -32 Q-14 -22 0 -31', '#b08a50', 5.4); rod(g, 'M10 -34 Q19 -32 17 -23', '#b08a50', 5.4); for (const [x, y] of [[2, -31], [17, -22]]) { O(g, x, y, 4.4, 4.4, INK); O(g, x, y, 3.2, 3.2, '#e9b48c'); }
      P(g, 'M-10 -46 C-10 -56 10 -56 10 -46 C10 -36 -10 -36 -10 -46Z', '#e9b48c'); P(g, 'M-10 -42 Q-4 -46 0 -43 Q4 -46 10 -42 Q5 -36 0 -39 Q-5 -36 -10 -42Z', '#efe8da', [], 1.6); L(g, 'M-7 -51 L-2 -49 M7 -51 L2 -49', INK, 1.8); O(g, -4, -47, 1.4, 1.6, INK); O(g, 4, -47, 1.4, 1.6, INK); P(g, 'M-13 -51 C-12 -62 11 -63 12 -52 L16 -50 Q2 -54 -13 -51Z', '#5d7a70');
      P(g, 'M39 0 Q43 -13 50 -12 Q59 -13 64 0Z', '#8f8478', [], 1.8); P(g, 'M44 -5 L45 -17 L53 -9Z', '#4fb0c0', [], 1.4); P(g, 'M53 -3 L58 -14 L62 -3Z', '#f4ead2', [], 1.4);
    },
    // Straight through the hedge, sack and all. Where nothing grows it was something else: a fence on the quay, painted scenery at the studio, a wall of books at the library.
    hedge(g, L0, loc) {
      const quay = loc === 'ship', flat = loc === 'studio', books = loc === 'library';
      const lumps = 'M-33 0 C-41 -8 -38 -19 -32 -22 C-36 -34 -26 -43 -17 -41 C-13 -53 5 -54 10 -46 C20 -51 31 -42 29 -32 C39 -28 40 -8 33 0Z'; O(g, 0, 0, 38, 4, '#00000066');
      if (quay) for (let i = -3; i < 4; i++) P(g, `M${i * 11 - 5.4} 0 V${-43 + i * i % 5} L${i * 11} ${-49 + i * i % 5} L${i * 11 + 5.4} ${-43 + i * i % 5} V0Z`, D.grad(g, 0, -49, 0, 0, '#d7a868', '#946132'), i % 2 ? [[`M${i * 11 - 1} -34 V-4`, '#7b4c25', 1.1]] : [], 1.8);
      else if (flat) { rod(g, 'M-26 -30 L-40 0 M26 -30 L40 0', '#b9793e', 3); P(g, 'M-34 0 V-52 H34 V0Z', '#a8683a'); P(g, 'M-31 -3 V-49 H31 V-3Z', D.grad(g, 0, -49, 0, -3, '#2f8fc4', '#a8e4ee'), [['M-31 -16 Q-18 -26 -4 -17 Q12 -29 31 -18 V-3 H-31Z', '#5fae4c'], ['M-31 -9 Q-10 -17 8 -9 Q20 -14 31 -9 V-3 H-31Z', '#3d8a44']], 1.2); O(g, 21, -39, 6.4, 6.4, '#ffd23f'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; L(g, `M${21 + Math.cos(a) * 8} ${-39 + Math.sin(a) * 8} L${21 + Math.cos(a) * 10.4} ${-39 + Math.sin(a) * 10.4}`, '#ffd23f', 1.8); } P(g, 'M-28 -36 C-30 -42 -23 -44 -21 -41 C-19 -46 -12 -44 -13 -39 C-9 -39 -9 -35 -13 -35 H-25Z', '#fff6e2', [], 1.2); }
      else if (books) [[-33, 33, '#a3233a'], [-29, 34, '#1f7f7f'], [-35, 30, '#d9964a'], [-31, 33, '#4a5f9a'], [-34, 29, '#7d3a6b'], [-28, 31, '#c9a23f'], [-22, 25, '#a3233a']].forEach(([a, b, c], i) => { const y = -i * 7.4, r = i % 2; P(g, `M${a} ${y} V${y - 7.4} H${b} V${y}Z`, c, [[r ? `M${a} ${y - 3.7} h7` : `M${b} ${y - 3.7} h-7`, '#fff3d6', 4], [r ? `M${b - 5} ${y - 7} v7` : `M${a + 5} ${y - 7} v7`, '#ffd98a', 1.6]], 1.6); });
      else P(g, lumps, D.grad(g, -20, -48, 20, 0, '#3f8a55', '#1f5a3e', '#123a2c'), [['M-28 -26 q5 -5 9 -1 M-16 -45 q6 -5 11 -1 M13 -44 q6 -3 10 2 M25 -20 q5 -2 8 2 M-32 -8 q4 -4 7 0', '#7cc07a', 2]]);
      P(g, 'M-7 -1 L-6 -9 C-19 -11 -20 -28 -7 -33 L-12 -40 L-5 -38 L0 -42 L5 -38 L12 -40 L7 -33 C20 -28 19 -11 6 -9 L8 -1 L1 -1 L0 -7 L-1 -1Z', D.grad(g, 0, -40, 0, 0, '#0a1016', '#1b2a33'), [], 1.8); L(g, 'M-7 -33 L-12 -40 L-5 -38 L0 -42 L5 -38 L12 -40 L7 -33 C20 -28 19 -11 6 -9 M-7 -33 C-20 -28 -19 -11 -6 -9', quay ? '#ffe0a0' : flat || books ? '#fff6dc' : '#a9dc8e', flat || books ? 2 : 1.5);
      for (const [x, y, a] of [[-25, 3, 0.5], [16, 4, -0.4], [40, -3, 0.9], [27, 2, 0]]) { g.save(); g.translate(x, y); g.rotate(a); P(g, quay ? 'M-6 -1.4 H5 L6 1.6 H-5Z' : flat || books ? 'M-5 2 L-4 -3 L4 -2 L5 2.4Z' : 'M-5 0 Q0 -5 5 0 Q0 4 -5 0Z', quay ? '#c99655' : flat ? '#7cc8e4' : books ? '#fff6dc' : '#6db56a', [], 1.2); g.restore(); }
    },
    // Nobody heard a thing. The dog least of all: it has a slipper.
    nap(g) {
      O(g, 0, 0, 38, 4, '#00000066'); P(g, 'M-30 -10 L34 -10 C39 -9 39 -1 33 0 L-38 0Z', '#7c1a2c');
      P(g, 'M27 -14 C41 -16 40 -30 34 -31 C38 -24 32 -21 25 -21Z', '#a56a34'); P(g, 'M-14 -13 C-12 -36 24 -40 30 -20 C32 -10 24 -9 14 -9 L-8 -9Z', D.grad(g, 0, -34, 6, -8, '#d99a52', '#a4652c'), [['M12 -11 C10 -22 22 -24 26 -15', '#7b4a1e', 1.7]]);
      P(g, 'M-27 -14 C-28 -20 -20 -22 -16 -29 C-8 -36 5 -31 4 -20 C3 -10 -10 -9 -18 -9 C-24 -9 -27 -11 -27 -14Z', '#d99a52'); P(g, 'M-4 -31 C6 -35 12 -22 7 -11 C2 -9 -3 -20 -4 -31Z', '#7b4a1e'); O(g, -26, -16, 3.6, 3, INK); L(g, 'M-17 -22 q3 3 6 0', INK, 2); L(g, 'M-24 -11 q5 2 8 -1', INK, 1.4);
      P(g, 'M-44 -2 C-49 -20 -36 -27 -27 -17 C-22 -11 -12 -9 0 -9 L32 -8 V-1 L-40 0Z', '#d8354a', [['M-38 -21 L-32 -1 M-28 -16 L-22 -1 M-46 -11 L-24 -14 M-47 -5 H32', '#f7cf5e', 1.6]]); O(g, -37, -22, 6.4, 6, INK); O(g, -37, -22, 5, 4.6, '#fff3dc');
    },
    // Two enormous arms in a lit window, and an audience. Drawn from the sill up, 76 wide and 46 tall.
    story(g, L0) {
      g.fillStyle = INK; g.fillRect(-41, -49, 82, 52); g.fillStyle = L0.trim; g.fillRect(-39.4, -47.4, 78.8, 49); g.fillStyle = INK; g.fillRect(-36, -44.4, 72, 43.6); g.save(); g.beginPath(); g.rect(-34.6, -43, 69.2, 41); g.clip(); g.fillStyle = D.grad(g, 0, -44, 0, 0, '#fff0b4', '#f6b24a'); g.fillRect(-36, -44, 72, 44);
      for (const k of [-1, 1]) { rod(g, `M${k * 6} -14 Q${k * 16} -16 ${k * 25} -29`, '#2f4f86', 6.4); O(g, k * 26, -32, 6, 6, INK); O(g, k * 26, -32, 4.6, 4.6, '#fff3dc'); L(g, `M${k * 24} -36 L${k * 22} -40 M${k * 27} -37 V-41 M${k * 30} -35 L${k * 33} -38`, INK, 3.4); L(g, `M${k * 24} -36 L${k * 22} -39 M${k * 27} -37 V-40 M${k * 30} -35 L${k * 32} -37`, '#fff3dc', 1.8); }
      P(g, 'M-11 2 C-12 -14 -8 -18 0 -18 C8 -18 12 -14 11 2Z', '#2f4f86', [['M0 -17 V0', '#f0c860', 2]]); P(g, 'M-9 -25 C-9 -35 9 -35 9 -25 C9 -14 -9 -14 -9 -25Z', '#d99a72'); O(g, 0, -20.4, 3.6, 3.4, '#5a1420'); for (const k of [-1, 1]) { O(g, k * 3.8, -26.4, 2.6, 2.9, '#fff'); O(g, k * 3.8, -26.2, 1.3, 1.5, INK); } P(g, 'M-11 -30 C-13 -42 13 -42 11 -30 Q0 -34 -11 -30Z', '#2f4f86', [['M-10 -32 Q0 -36 10 -32', '#f0c860', 2.2]]);
      for (const [x, c] of [[-23, '#6b2f3c'], [22, '#3d5a48']]) { P(g, `M${x - 10} 4 C${x - 9} -7 ${x + 9} -7 ${x + 10} 4Z`, c); P(g, `M${x - 6} -9 C${x - 6} -17 ${x + 6} -17 ${x + 6} -9 C${x + 6} -2 ${x - 6} -2 ${x - 6} -9Z`, '#4a2a1c'); } g.restore(); g.fillStyle = INK; g.fillRect(-44, 0, 88, 6); g.fillStyle = L0.ledge; g.fillRect(-42.6, 1.2, 85.2, 3.4);
    }
  };
  // A bare plank, nailed up askew. The words are the building's, not a button's.
  function shut(g, x, y, h) {
    const s = h / 25; g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.022); g.lineJoin = 'round'; P(g, 'M-61 -7 L-58 -8 L60 -7.4 L58 -3 L61 1 L59 8 L-59 7.4 L-61 4 L-58 0Z', D.grad(g, 0, -8, 0, 8, '#e6bd7c', '#c08f4e'), [['M-56 -4.6 Q-20 -6.4 8 -5 T57 -5 M-56 5.4 Q-10 4 20 5.6 T56 5', '#94652e', 0.8]], 1.6);
    for (const k of [-1, 1]) { g.save(); g.beginPath(); g.rect(k < 0 ? -58 : 48, -7, 10, 13.8); g.clip(); for (let i = -3; i < 6; i++) L(g, `M${k * 53 - 14 + i * 7} 9 L${k * 53 - 2 + i * 7} -9`, i % 2 ? '#241a1c' : '#f2c53a', 4.6); g.restore(); }
    g.font = '900 14.5px Alegreya,Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a130e'; g.fillText('Not again!', 0, 0.4, 92); g.restore();
  }
  // o: w, H, R, n, h as the street has them, y where the ground floor starts, G the pavement line, look the building's colours. Returns where each sign was put.
  function paint(g, signs, o) {
    const at = [], S = o.H - o.y, z = Math.max(0.56, Math.min(1.05, S * 0.72 / 62)); let side = -1;
    for (const id of signs) { const [k, v] = id.split(':'); g.save();
      if (k === 'shut') { const y = o.R + (o.n - v + 0.5) * o.h - 2.2; if (v >= 1 && v <= o.n) { const q = Math.min(o.h, o.w * 0.5 * 25 / 122); shut(g, o.w * 0.56, y, q); at.push({ id, x: o.w * 0.56 - q * 2.5, y: y - q * 0.42, w: q * 5, h: q * 0.84 }); } g.restore(); continue; }
      const x = o.w * (0.5 + side * 0.3); side = 1;
      if (k === 'story') { const s = Math.min(Math.max((o.G - o.y) * 0.84, Math.min(34, S * 0.8)) / 55, o.w * 0.24 / 88), y = Math.max(o.y + 50 * s, o.y + (o.G - o.y) * 0.5 + 21 * s); g.translate(x, y); g.scale(s, s); ART.story(g, o.look); at.push({ id, x: x - 44 * s, y: y - 49 * s, w: 88 * s, h: 55 * s }); }
      else { const y = o.H - 4 * z, A = root.Fans && root.Fans.art; g.translate(x, y); if (k === 'fan') { if (A && A.WHO[v]) { const s = z * 0.6; g.scale(s, s); A.put(g, 'who', v, s * Math.min(2.5, root.devicePixelRatio || 1)); for (const [a, b, q] of [[50, -114, 1], [66, -94, 0.6]]) { g.save(); g.translate(a, b); g.scale(q, q); P(g, 'M0 13 C-22 0 -13 -16 0 -5 C13 -16 22 0 0 13Z', '#e8405a', [['M-8 -4 q1 -4 4 -4', '#ffc2c8', 2.4]], 3); g.restore(); } at.push({ id, x: x - 58 * s, y: y - 128 * s, w: 134 * s, h: 128 * s }); } } else if (ART[k]) { g.scale(z, z); if (k === 'nap') g.translate(4, 0); if (k === 'sweep') g.translate(-18, 0); ART[k](g, o.look, o.loc); at.push({ id, x: x - 41 * z, y: y - 62 * z, w: 86 * z, h: 66 * z }); } }
      g.restore(); }
    return at;
  }
  root.Night = { RULE, LAST, load, after, choose, paint };
  if (typeof module !== 'undefined') module.exports = root.Night;
})(globalThis);
