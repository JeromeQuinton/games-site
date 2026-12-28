// The vanishing cabinet in the parlour, and the thief who came with it: Flourish, whose top half is in one box and whose feet are in another.
// Den hands over its brushes and gets back pictures in the same form as its own, in room units (400 by 420).
((root) => {
  const ID = root.Parlour.LATE.id, INK = '#1c1019', TAU = Math.PI * 2;
  // Colours of the body and feet, taken from the thief's drawing in cast.js. The head is that drawing itself.
  const LOOK = {
    cape: ['#4a43a6', '#262063'], lime: ['#b6f36a', '#7cc23e', '#5a9a28'], suit: ['#fffaf0', '#d9ceb8'], line: '#a89c84', shirt: '#d92f45', gold: '#e3a72e', star: '#ffd666', glove: '#fffdf6', sock: ['#fff3dc', '#d92f45'], shoe: ['#5146ae', '#322a78'],
    head: { chin: -40, room: [-34, -92, 68, 52] } // where the chin is in a standing drawing with its feet on 0,0, and the part of that drawing used as the head
  };
  const star = (g, x, y, r, c, a = 0) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const q = a - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.44 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); g.fill(); };

  root.Cabinet = ({ P, L, LL, soft, ball, box, oval, grad, gold, eye, as, S }) => {
    const known = () => !!(S.LOOK && S.LOOK[ID] || root.Cast && root.Cast.thieves[ID]);
    const card = (g, x, y, a, k, red) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); box(g, -4.6, -13, 9.2, 13, 1.4, INK); box(g, -3.8, -12.2, 7.6, 11.4, 0.9, '#fffaf0'); g.fillStyle = red ? '#d92f45' : '#241a30'; if (red) { g.beginPath(); g.moveTo(0, -10); g.lineTo(2.6, -6.5); g.lineTo(0, -3); g.lineTo(-2.6, -6.5); g.fill(); } else { oval(g, -1.4, -5.8, 1.6, 1.6, '#241a30'); oval(g, 1.4, -5.8, 1.6, 1.6, '#241a30'); oval(g, 0, -8.2, 1.6, 1.6, '#241a30'); g.fillRect(-0.5, -6, 1, 3); } g.restore(); };

    // ---- the boxes. The cabinet stands at 206,332; the feet are in the small one at 134,328.
    const paintwork = (g, x0, x1) => grad(g, x0, 0, x1, 0, '#4a3aa0', '#33277c', '#1d1650'), W = 206;
    const hilts = (g, k) => { for (const [y, a] of [[293, 0.115], [322, -0.115]]) { g.save(); g.translate(180, y); g.rotate(a); g.scale(k, k); L(g, 'M2 0 H-8', INK, 4); L(g, 'M2 0 H-8', '#dfe9ee', 2.4); LL(g, 'M-8 -5 V5', '#e3b768', 2.6, 1.5); LL(g, 'M-9.6 0 H-16', '#b3273f', 3, 1.5); ball(g, -18, 0, 2.6, 2.6, '#f0c766', 1.2); g.restore(); } };
    const T = {
      cabinet: { at: [156, 208, 92, 134], draw(g) {
        soft(g, W, 333, 44, 8, 0.8);
        // points of the swords, out on the right
        for (const [y, dy] of [[297, 3], [318, -3]]) P(g, `M230 ${y - 3} L241 ${y + dy} L230 ${y + 3}Z`, '#eef5f7', [[`M230 ${y + 2} L240 ${y + dy + 0.6}`, '#9db0b8', 1.4]], 1.1);
        P(g, 'M179 222 H233 V328 H179Z', paintwork(g, 179, 233), [['M179 222 H233 V228 H179Z', '#0b082a88'], ['M181 224 V327', '#8473da', 1.5]], 2.2);
        // upper opening
        P(g, 'M185 284 V240 C185 226 227 226 227 240 V284Z', grad(g, 0, 228, 0, 284, '#0c0a24', '#241a52'), [], 1.6); for (const [x, y, r] of [[192, 246, 1.5], [220, 240, 2], [222, 262, 1.4], [190, 270, 1.7], [213, 235, 1.2]]) star(g, x, y, r, '#8f8ad8');
        L(g, 'M185 284 V240 C185 226 227 226 227 240 V284', '#e3b768', 1.4);
        // lower opening, and the tenant
        P(g, 'M185 292 H227 V324 H185Z', grad(g, 0, 292, 0, 324, '#0c0a24', '#2c2060'), [], 1.6); rabbit(g);
        for (const [a, b] of [[294, 298.6], [321, 316.4]]) { L(g, `M186 ${a} L226 ${b}`, INK, 4); L(g, `M186 ${a} L226 ${b}`, '#dfe9ee', 2.4); L(g, `M186 ${a + 0.7} L226 ${b + 0.7}`, '#8fa2ab', 0.8); }
        L(g, 'M185 292 H227 V324 H185Z', '#e3b768', 1.4);
        P(g, 'M176 284 H236 V290.6 H176Z', gold(g, 176, 284, 236, 291), [['M178 285.4 H234', '#fff3cf', 1]], 1.6);
        P(g, 'M174 325 H238 V333 H174Z', gold(g, 174, 325, 238, 333), [['M176 326.6 H236', '#fff3cf', 1], ['M176 330.6 H236', '#7a4a1e', 1]], 1.8);
        // crown
        P(g, 'M179 223 C184 214 192 218 196 213 C200 208 212 208 216 213 C220 218 228 214 233 223Z', paintwork(g, 179, 233), [], 1.9); star(g, W, 217.4, 5.6, INK); star(g, W, 217.4, 4.6, '#ffd768'); P(g, 'M175 221 H237 V227 H175Z', gold(g, 175, 221, 237, 227), [['M177 222.4 H235', '#fff3cf', 1]], 1.6);
        // hilts, on the left
        hilts(g, 1); } },
      cabinetHand: { at: [216, 278, 16, 14], draw(g) { P(g, 'M219.6 283 C219 279.4 228 279.4 227.8 283 L227.4 287.6 C226.8 289.4 225.4 289 225.2 287.6 C225 289.8 222.8 289.8 222.6 287.8 C222 289.2 220.2 288.8 220 287.4Z', LOOK.glove, [['M222.6 285 V288 M225.2 285 V288', '#b9aebc', 0.8]], 1.3); } },
      cabinetShut: { at: [180, 224, 54, 64], draw(g) { P(g, 'M186 284 V240 C186 227 226 227 226 240 V284Z', grad(g, 186, 0, 226, 0, '#5a49b8', '#3f3192', '#2a2068'), [['M188.6 282 V241 C189 230 223 230 223.4 241 V282Z', '#e3b768', 1.3]], 1.6); g.beginPath(); g.fillStyle = '#ffd768'; g.arc(204, 255, 12, 0.75, TAU - 0.75); g.arc(210, 255, 8.6, TAU - 1.25, 1.25, true); g.fill(); star(g, 213, 255, 4.4, '#eef2ff'); for (const [x, y, r] of [[196, 273, 2.4], [214, 274, 1.8], [195, 238, 1.7], [216, 239, 2.2]]) star(g, x, y, r, '#eef2ff'); ball(g, 222, 262, 1.7, 1.7, '#f0c766', 1); } },
      cabinetLeaf: { at: [224, 224, 24, 66], draw(g) { P(g, 'M227 236 L242 230 V290 L227 284Z', grad(g, 227, 0, 242, 0, '#2a2068', '#5a49b8'), [['M229.4 238.6 L239.6 234.4 V286 L229.4 282Z', '#e3b768', 1.2]], 1.8); star(g, 234.6, 251, 3.4, '#ffd768'); star(g, 234.6, 268, 2.4, '#eef2ff'); } },
      feetBox: { at: [105, 286, 62, 50], draw(g) { g.translate(-5, 0); soft(g, 139, 329, 30, 6, 0.75); P(g, 'M121 298 L126 291 H152 L157 298Z', '#0c0a24', [], 1.8); } },
      feetFront: { at: [109, 292, 50, 42], draw(g) { g.translate(-5, 0); P(g, 'M121 298 H157 V328 H121Z', paintwork(g, 121, 157), [['M123 300 V327', '#8473da', 1.5]], 2); star(g, 139, 313, 9, '#a87434'); star(g, 139, 312.4, 8, '#ffd768'); for (const [x, y] of [[126.6, 305], [151.6, 305], [126.6, 321], [151.6, 321]]) star(g, x, y, 1.9, '#eef2ff'); P(g, 'M118 296 H160 V301 H118Z', gold(g, 118, 296, 160, 301), [['M120 297.2 H158', '#fff3cf', 0.9]], 1.5); P(g, 'M118 325 H160 V330 H118Z', gold(g, 118, 325, 160, 330), [], 1.5); } },
      feetLid: { at: [109, 284, 50, 20], draw(g) { g.translate(-5, 0); P(g, 'M118 297 C120 289 158 289 160 297Z', paintwork(g, 118, 160), [['M122 295 C126 291.6 146 291 152 292.4', '#8473da', 1.3]], 1.8); ball(g, 139, 290, 2.6, 2.4, '#f0c766', 1.2); } }
    };
    function rabbit(g) { // has seen the trick before
      const fur = '#fffaf2', dim = '#d3c4d2'; for (const k of [-1, 1]) { P(g, `M${W + k * 2} 308 C${W + k * 1} 300 ${W + k * 2} 294 ${W + k * 5} 294 C${W + k * 9} 295 ${W + k * 8} 303 ${W + k * 6} 309Z`, fur, [[`M${W + k * 4.4} 306 C${W + k * 3.6} 301 ${W + k * 4.4} 297 ${W + k * 5.4} 297`, '#f2a3b4', 1.7]], 1.3); }
      P(g, `M${W - 12} 325 C${W - 12} 316 ${W + 12} 316 ${W + 12} 325Z`, fur, [[`M${W - 6} 326 C${W - 5} 320 ${W + 5} 320 ${W + 6} 326Z`, dim]], 1.3); oval(g, W, 311.4, 10.4, 8.4, INK); oval(g, W, 311.4, 9.2, 7.2, fur); oval(g, W, 315.6, 5, 2.8, dim); oval(g, W, 315, 4.4, 2.4, fur);
      for (const k of [-1, 1]) { oval(g, W + k * 4.2, 310.4, 2.5, 2.3, INK); oval(g, W + k * 4.2 - 0.6, 311, 0.7, 0.6, '#fff'); box(g, W + k * 4.2 - 3, 307.2, 6, 2.7, 0.4, fur); L(g, `M${W + k * 4.2 - 2.9} 309.9 H${W + k * 4.2 + 2.9}`, INK, 1.1); } oval(g, W, 313.2, 1.3, 0.9, '#e8748c'); L(g, `M${W - 2} 316.4 Q${W} 315.2 ${W + 2} 316.4`, INK, 0.9);
    }
    const leg = k => g => { // a leg out of the small box, foot in the air
      const H = LOOK, x = 134 + k * 7; P(g, `M${x - 5.4} 302 L${x - 4.6} 288 H${x + 4.6} L${x + 5.4} 302Z`, H.suit[0], [], 0); P(g, `M${x - 4} 290 L${x - 3.2} 274 H${x + 3.2} L${x + 4} 290Z`, H.sock[0], [[`M${x - 6} 287 H${x + 6} M${x - 6} 281.4 H${x + 6} M${x - 6} 275.8 H${x + 6}`, H.sock[1], 2.7]], 0);
      P(g, `M${x - k * 4.6} 275.6 C${x - k * 5.8} 270 ${x - k * 5} 264.6 ${x - k * 1} 264.4 C${x + k * 4} 264.4 ${x + k * 8} 260 ${x + k * 12.4} 261 C${x + k * 17.4} 262.6 ${x + k * 16.6} 271 ${x + k * 11} 273 C${x + k * 7} 274.4 ${x + k * 5} 274.6 ${x + k * 4.4} 275.8Z`, grad(g, 0, 262, 0, 276, ...H.shoe), [[`M${x - k * 4.4} 265.6 C${x + k * 4} 265.4 ${x + k * 8} 261 ${x + k * 14} 262`, H.lime[0], 3.4]], 0);
    };
    const WHO = {
      [ID]: { at: [144, 200, 94, 90], draw(g) {
        const H = LOOK; g.save(); g.beginPath(); g.rect(140, 190, 110, 94.4); g.clip(); g.translate(W, 285); g.rotate(-0.17);
        const lining = (x0, x1) => grad(g, x0, 0, x1, 0, H.lime[1], H.lime[0]);
        P(g, 'M-7 -28 C-14 -22 -18 -10 -20 6 H22 C21 -10 17 -24 8 -28Z', lining(-20, 22), [['M13 -20 C15 -12 16 -4 16 6', H.lime[2], 1.5], ['M8 -28 C17 -24 21 -10 22 6', H.cape[0], 6]], 0);
        // the cape, held out wide by the near arm: lime inside, navy along the edge
        P(g, 'M-5 -28 C-15 -30 -24 -32 -31 -38 L-36 -31 C-33 -17 -34 -9 -31 0 C-26 -5 -23 -3 -21 3 C-17 -3 -13 -2 -10 5 C-11 -8 -10 -18 -5 -28Z', lining(-34, -6), [['M-28 -27 C-26 -17 -28 -10 -27 -3 M-19 -25 C-17 -14 -20 -6 -19 0 M-11 -22 C-12 -12 -13 -5 -13 0', H.lime[2], 1.5], ['M-36 -31 C-33 -17 -34 -9 -31 0 C-26 -5 -23 -3 -21 3 C-17 -3 -13 -2 -10 5', H.cape[0], 4.4]], 0);
        P(g, 'M-8.6 -28 C-11 -16 -10 -6 -10 6 H11 C11 -6 11 -16 8.6 -28Z', grad(g, -10, 0, 11, 0, ...H.suit), [['M-5.4 -29 H5.4 L0 -8Z', H.shirt], ['M-6 -29 L0 -8 L6 -29', H.line, 1.3], ['M0 -8 V6', H.line, 1]], 0); for (const y of [-3.6, 1.4]) oval(g, 2.4, y, 1.2, 1.2, H.gold);
        P(g, 'M-6 -27.6 C-14 -28 -23 -31 -30 -37 L-34 -32 C-26 -25 -16 -20.6 -7 -20Z', grad(g, 0, -34, 0, -20, ...H.suit), [['M-28.6 -38 L-34 -30.6', H.line, 1.2]], 0);
        P(g, 'M6 -28 C12.6 -26 15.4 -16 15.6 4 H9.6 C9.6 -8 9 -16 5 -22Z', grad(g, 6, 0, 16, 0, ...H.suit), [['M5.4 -22 C9 -16 9.6 -8 9.6 4', H.line, 1.1]], 0);
        for (const [a, r] of [[-0.95, 1], [-0.48, 0], [0, 1], [0.48, 0], [0.95, 1]]) card(g, -36 + Math.sin(a) * 3, -38.4 - Math.cos(a) * 3, a - 0.1, 1.02, r); oval(g, -35.4, -36, 3.9, 3.6, H.glove); L(g, 'M-38 -38.4 L-35 -40', H.glove, 2.4);
        if (known()) { g.save(); g.translate(-0.6, -26.4); g.rotate(0.05); g.scale(1.06, 1.06); g.translate(0, -H.head.chin); as(g, ID, 0.6, H.head.room); g.restore(); } g.restore();
        L(g, 'M221 268 C228 272 229 278 225 283', H.suit[1], 5.4); } },
      footL: { at: [107, 256, 46, 48], draw: leg(-1) }, footR: { at: [117, 256, 46, 48], draw: leg(1) }
    };

    // ---- the act: nine seconds. The lower door flies open in a puff of cards, the rabbit is not impressed, and it shuts.
    const LONG = 9, ease = u => u * u * (3 - 2 * u), clamp = u => Math.max(0, Math.min(1, u)), open = t => { const u = t % LONG; return ease(clamp(u / 0.35)) * (1 - ease(clamp((u - 4.4) / 0.5))); };
    const leaf = g => { P(g, 'M186 293 H226 V323 H186Z', grad(g, 186, 0, 226, 0, '#5a49b8', '#3f3192', '#2a2068'), [['M188.6 295.6 H223.4 V320.4 H188.6Z', '#e3b768', 1.2]], 1.6); star(g, W, 308.6, 8.6, '#a87434', 0.1); star(g, W, 308, 7.6, '#ffd768', 0.1); for (const [x, y] of [[193, 300], [219, 300], [193, 316.6], [219, 316.6]]) star(g, x, y, 1.8, '#eef2ff'); ball(g, 190.4, 308, 1.5, 1.5, '#f0c766', 1); };
    const DOOR = [182, 289, 48, 38], ROOM = [150, 238, 98, 100], CARDS = [[-2.5, 1, 9], [-1.9, 0, -7], [-2.15, 1, 6], [-2.8, 0, -8], [-1.55, 1, 7]];
    // pic(id, at, draw) keeps a picture; put draws it where it was made.
    function act(g, t, pic, put) {
      const k = open(t), w = 1 - k * 1.3, u = t % LONG, d = pic('cabinetDoor', DOOR, leaf); g.save(); g.translate(227, 0); g.transform(Math.abs(w) < 0.04 ? 0.04 : w, -k * 0.08, 0, 1, 0, 0); g.translate(-227, 0); put(g, d); g.restore();
      if (u < 0.65) { const p = u / 0.65, s = pic('cabinetPuff', [-17, -16, 34, 32], q => { const C = [[-8, 3, 6.4], [7.4, 3.4, 6.8], [-3, -5, 7.4], [5, -4, 6], [0, 5, 7]]; for (const [x, y, r] of C) oval(q, x, y, r + 1.3, r + 1.3, INK); for (const [x, y, r] of C) oval(q, x, y, r, r, '#c9aef2'); for (const [x, y, r] of C) oval(q, x - 1.2, y - 1.6, r * 0.72, r * 0.72, '#f3e9ff'); }); for (const [dx, dy, z] of [[-21, 2, 0.8], [18, 5, 0.75], [-7, -15, 0.9], [11, -13, 0.7], [0, 5, 1]]) { const q = 1 - (1 - p) * (1 - p), k = z * (0.5 + q * 0.75) * (p > 0.55 ? 1 - (p - 0.55) / 0.45 : 1); if (k <= 0.02) continue; g.save(); g.translate(W + dx * q, 308 + dy * q - p * 7); g.scale(k, k); put(g, s); g.restore(); } }
      if (u < 1.7) CARDS.forEach(([a, red, spin], i) => { const v = u - i * 0.05; if (v < 0) return; g.save(); g.globalAlpha = Math.min(1, (1.7 - u) * 3); g.translate(W - 8 + Math.cos(a) * 46 * v, 306 + Math.sin(a) * 74 * v + 62 * v * v); g.rotate(spin * v * 0.6); g.scale(0.72, 0.72 * (0.45 + 0.55 * Math.abs(Math.cos(v * 5 + i)))); put(g, pic('cabinetCard' + red, [-6, -14, 12, 16], q => card(q, 0, 0, 0, 1, red))); g.restore(); });
    }
    // list is Den's own way of building the room, back to front.
    function furnish(add, live, body, turn, here) {
      add('cabinet'); live(ROOM, act);
      if (!here) { add('cabinetShut'); add('feetBox'); add('feetFront'); add('feetLid'); return; }
      add('cabinetLeaf'); body(ID, 1.5, (g, v) => turn(g, W, 285, v * 0.06), t => { const u = t % LONG; return u > 5.6 && u < 7.8 ? -Math.sin((u - 5.6) / 2.2 * Math.PI) : Math.sin(t * 1.6) * 0.5 + 0.25; }); add('cabinetHand');
      add('feetBox'); body('footL', 5, (g, v) => turn(g, 127, 300, v * 0.16), t => Math.sin(t * 4.2) * (Math.sin(t * 0.7) > -0.3 ? 1 : 0.3)); body('footR', 5, (g, v) => turn(g, 141, 300, v * 0.16), t => Math.sin(t * 4.2 + 2) * (Math.sin(t * 0.7) > -0.3 ? 1 : 0.3)); add('feetFront');
    }
    return { id: ID, T, WHO, SPOT: { x: 128, y: 240, w: 112, h: 92 }, furnish, act, view: [146, 206, 120, 130], icon(g) { for (const [y, d] of [[297, 5], [318, -5]]) P(g, `M230 ${y - 4.6} L262 ${y + d} L230 ${y + 4.6}Z`, '#eef5f7', [[`M230 ${y + 3} L260 ${y + d + 1}`, '#9db0b8', 2]], 1.2); T.cabinet.draw(g); T.cabinetShut.draw(g); leaf(g); hilts(g, 1.75); } };
  };
  root.Cabinet.LOOK = LOOK;
})(globalThis);
