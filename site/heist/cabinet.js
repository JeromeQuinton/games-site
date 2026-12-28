// The vanishing cabinet in the parlour, and the thief who came with it: Flourish, whose top half is in one box and whose feet are in another.
// Den hands over its brushes and gets back pictures in the same form as its own, in room units (400 by 420).
((root) => {
  const ID = root.Parlour.LATE.id, INK = '#1c1019', TAU = Math.PI * 2;
  // The thief's colours, in one place, so the body here can be matched to the real drawing.
  const LOOK = {
    cap: ['#33449a', '#212c72', '#10153e'], capHi: '#93a4ea', band: '#f2b134', star: '#eef2ff', capeOut: ['#e2ccff', '#b793ea', '#7a58b8'], capeIn: '#54398c', vest: ['#34427e', '#161c44'], glove: '#fffaf2',
    tie: ['#ffc94a', '#ee8a1e', '#a84f0c'], skin: '#efc096', shade: '#c98d60', hair: ['#e2743a', '#a63f1a'], mask: '#1f1826', sock: ['#fff3dc', '#e2553f'], shoe: ['#4c5fb4', '#1b2358'],
    head: { chin: -44, room: [-34, -112, 68, 69] } // where the chin is in a standing drawing with its feet on 0,0, and the part of that drawing used as the head
  };
  const star = (g, x, y, r, c, a = 0) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const q = a - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.44 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); g.fill(); };

  root.Cabinet = ({ P, L, LL, soft, ball, box, oval, grad, gold, eye, as, S }) => {
    // Our own head, standing size, feet on 0,0. Used only until the game knows this thief.
    function head(g) {
      const H = LOOK; P(g, 'M-9.6 -56 C-10.6 -48 -6 -43.6 0 -43.6 C6 -43.6 10.6 -48 9.6 -56 C9 -64 -9 -64 -9.6 -56Z', H.skin, [['M-10 -50 C-5 -45 5 -45 10 -49 L8 -42 L-8 -42Z', H.shade]], 0); for (const k of [-1, 1]) oval(g, k * 9.8, -53, 2.2, 2.8, H.skin);
      // beard: waxed, with one curl
{ const d = 'M1 -37 C2 -32 8 -30.6 10.4 -34 C12 -37.4 8 -39.4 6.8 -36.6'; L(g, d, H.hair[1], 4); L(g, d, H.hair[0], 2.4); } P(g, 'M-10 -52 C-10.4 -45 -7 -39 -2 -35.4 C0 -34 3 -34.4 4 -36.6 C7.4 -40 10.2 -45 10 -52 C7 -48.6 4 -47.6 0 -47.6 C-4 -47.6 -7 -48.6 -10 -52Z', grad(g, 0, -50, 0, -34, ...H.hair), [['M-7.6 -46 C-6 -41 -3 -38 0 -36.6 M-3 -41 C-2 -39 0 -37.6 2 -37 M7.4 -46 C6 -42 4.6 -40 3 -38.6', '#f0925a', 0.8]], 0);
      P(g, 'M-10.8 -57.6 C-4 -59.6 4 -59.6 10.8 -57.6 C10.6 -52 7 -50.4 4 -51 C1.8 -51.4 1 -52.6 0 -52.6 C-1 -52.6 -1.8 -51.4 -4 -51 C-7 -50.4 -10.6 -52 -10.8 -57.6Z', H.mask, [], 0); for (const x of [-4.4, 4.4]) eye(g, x, -54.6, 2.9, -0.9, 0.2);
      oval(g, -0.4, -50, 2.3, 1.9, H.shade); oval(g, -0.8, -50.5, 1.5, 1.1, H.skin);
      for (const k of [-1, 1]) { const d = `M0 -47.4 C${k * 4} -49.4 ${k * 8} -45 ${k * 12} -47 C${k * 15.4} -49 ${k * 14.4} -53 ${k * 12} -52`; L(g, d, H.hair[1], 3.6); L(g, d, H.hair[0], 2.2); } P(g, 'M-3 -44.6 C-1 -45.4 1.6 -45.4 3.6 -45 C3 -41.6 -1.6 -41.4 -3 -44.6Z', '#6b1f1a', [['M-3 -45 H4', '#fffaf0', 1.6]], 0);
      // tall soft cap, bent over at the top
      P(g, 'M-11 -58 C-11 -67 -9 -74 -2 -79 C-8 -83 -15 -80 -21 -71 C-23 -82 -11 -93 0 -89 C10 -85 12 -70 11 -58 C5 -61 -5 -61 -11 -58Z', grad(g, -12, -84, 11, -64, ...H.cap), [['M-7.6 -64 C-7 -71 -4 -77 1 -81 M-18 -80 C-13 -86 -7 -88 -1 -86', H.capHi, 1.4], ['M-2 -79 C2 -78 4.4 -75 5 -71', '#0a0d2a', 1.4]], 0); star(g, 3.6, -68, 4, H.star, 0.2); star(g, -4, -71.6, 1.9, H.star); star(g, 3.6, -81, 2.4, H.star, 0.4); star(g, -7, -84, 1.7, H.star); star(g, -21, -69, 5.6, H.band, 0.2);
      P(g, 'M-12 -57 C-5 -61.6 5 -61.6 12 -57 L12 -62 C5 -66.6 -5 -66.6 -12 -62Z', grad(g, -12, 0, 12, 0, ...H.tie), [['M-11 -61 C-5 -65 5 -65 11 -61', '#fff0b8', 1]], 0);
    }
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
      const H = LOOK, x = 134 + k * 7; P(g, `M${x - 5.4} 302 L${x - 4.6} 288 H${x + 4.6} L${x + 5.4} 302Z`, H.vest[0], [], 0); P(g, `M${x - 4} 290 L${x - 3.2} 274 H${x + 3.2} L${x + 4} 290Z`, H.sock[0], [[`M${x - 6} 287 H${x + 6} M${x - 6} 281.4 H${x + 6} M${x - 6} 275.8 H${x + 6}`, H.sock[1], 2.7]], 0);
      P(g, `M${x - k * 4.6} 275.6 C${x - k * 5.6} 270 ${x - k * 4.6} 266 ${x - k * 1} 265.6 C${x + k * 6} 265 ${x + k * 11} 265 ${x + k * 14} 260 C${x + k * 17} 263 ${x + k * 15} 270 ${x + k * 10} 272.4 C${x + k * 7} 274 ${x + k * 5} 274.6 ${x + k * 4.4} 275.8Z`, grad(g, 0, 264, 0, 276, ...H.shoe), [[`M${x - k * 4} 267 C${x + k * 4} 266 ${x + k * 11} 266.6 ${x + k * 14} 262`, '#8d5f2a', 2.2]], 0); oval(g, x + k * 14, 259.8, 2, 2, H.band); oval(g, x + k * 3, 271.4, 2.2, 1.8, H.band);
    };
    const WHO = {
      [ID]: { at: [144, 200, 94, 90], draw(g) {
        const H = LOOK; g.save(); g.beginPath(); g.rect(140, 190, 110, 94.4); g.clip(); g.translate(W, 285); g.rotate(-0.17);
        P(g, 'M-9 -27 C-17 -24 -21 -10 -21 4 H21 C21 -10 17 -24 9 -27Z', grad(g, -20, 0, 20, 0, ...H.capeOut), [['M9 -22 C16 -14 17 -6 16 4', H.capeIn, 2]], 0);
        P(g, 'M-8 -27 C-11 -14 -10 -4 -10 6 H11 C11 -4 11 -14 8 -27Z', grad(g, 0, -26, 0, 4, ...H.vest), [['M-3 -22 L0 -8 L3 -22Z', '#fffaf0']], 0); for (const y of [-6, -1]) oval(g, 0.4, y, 1.1, 1.1, H.band);
        P(g, 'M8 -27 C16 -24 21 -9 21 4 H13 C14 -6 12 -16 6 -23Z', grad(g, 6, 0, 21, 0, H.capeOut[1], H.capeOut[2]), [], 0); star(g, 16.4, -5, 2.4, H.star, 0.3); star(g, 12.6, -14.6, 1.7, H.star);
        // near arm, thrown wide, with the cape hanging from it
        P(g, 'M-5 -27 C-15 -28 -24 -31 -31 -37 L-35 -32 C-31 -16 -32 -10 -29 -4 C-24 -8 -22 -5 -20 0 C-16 -5 -12 -4 -10 2 C-11 -8 -10 -18 -5 -27Z', grad(g, 0, -28, 0, 0, ...H.capeOut), [['M-8 -24.6 C-16 -25 -24 -28 -31 -33', '#f7ecff', 1.4], ['M-28 -22 C-26 -16 -28 -10 -27 -6 M-18 -19 C-17 -12 -19 -6 -18 -2', H.capeIn, 1.2]], 0); star(g, -22.6, -15, 2.7, H.star, 0.2); star(g, -14, -12, 2, H.star); star(g, -30.4, -13, 1.7, H.star);
        for (const [a, r] of [[-0.95, 1], [-0.48, 0], [0, 1], [0.48, 0], [0.95, 1]]) card(g, -36 + Math.sin(a) * 3, -38.4 - Math.cos(a) * 3, a - 0.1, 1.02, r); oval(g, -35.4, -36, 3.9, 3.6, H.glove); L(g, 'M-38 -38.4 L-35 -40', H.glove, 2.4);
        g.save(); g.translate(-1, -28); g.rotate(0.05); g.scale(1.06, 1.06); g.translate(0, -H.head.chin); if (known()) as(g, ID, 0.6, H.head.room); else head(g); g.restore();
        // the tie goes on last: nobody misses it
        g.translate(0.6, 1.6); for (const k of [-1, 1]) P(g, `M0 -17.4 C${k * 5} -24 ${k * 13} -25 ${k * 14.6} -22 C${k * 16} -18 ${k * 15.6} -12 ${k * 13.4} -10.4 C${k * 9} -9.6 ${k * 4} -13 0 -17.4Z`, grad(g, 0, -24, 0, -10, ...H.tie), [[`M${k * 3} -18.4 C${k * 7} -20 ${k * 10} -21 ${k * 12.6} -21`, '#fff0b8', 1.2]], 0); oval(g, 0, -17, 2.9, 3.4, H.tie[1]); oval(g, -0.6, -18, 1.2, 1.4, H.tie[0]); g.restore();
        L(g, 'M221 268 C228 272 229 278 225 283', H.capeOut[1], 5.4); } },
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
