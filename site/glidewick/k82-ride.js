// The K82 Games logo that plays before the game: "The Ride". This file is put together from parts: change those, not this.
(() => {
// K82 splash: player, drawing and sound helpers shared by every idea.
const K82 = { ideas: {} };
{
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const smooth = x => x * x * (3 - 2 * x);
  const out3 = x => 1 - (1 - x) ** 3;
  const in3 = x => x ** 3;
  const mix = (a, b, k) => a + (b - a) * k;
  const back = (x, s = 1.9) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
  const spring = (t, f = 3, d = 5) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(f * t * 6.283);
  const kick = (t, f = 6, d = 7) => t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(f * t * 6.283);
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  K82.m = { clamp, seg, smooth, out3, in3, mix, back, spring, kick, rng };

  // Words: x positions and outlines, 1000 units to the em, centred on 0, baseline at 0.
  K82.word = (font, text, gap = 0) => {
    const f = K82.type[font], list = []; let x = 0;
    for (const c of text) { const [w, d] = f.g[c]; list.push({ c, x, w, path: new Path2D(d) }); x += w + gap; }
    const wide = x - gap; for (const l of list) l.x -= wide / 2;
    return { list, wide, cap: f.cap };
  };
  K82.drawWord = (g, word, x, y, height, each) => {
    const s = height / word.cap;
    word.list.forEach((l, i) => { g.save(); g.translate(x + (l.x + l.w / 2) * s, y); if (!each || each(g, i, l, s) !== false) { g.scale(s, s); g.translate(-l.w / 2, 0); g.fill(l.path); } g.restore(); });
    return word.wide * s;
  };

  // WebGL
  K82.gl = {
    prog(gl, vs, fs) {
      const p = gl.createProgram();
      for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const o = gl.createShader(k); gl.shaderSource(o, 'precision highp float;\n' + s); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(o));
        gl.attachShader(p, o);
      }
      gl.linkProgram(p); const u = {}, a = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); }
      return { p, u, a };
    },
    mesh(gl, data, layout) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); const size = layout.reduce((n, l) => n + l[1], 0); return { b, layout, size, n: data.length / size }; },
    draw(gl, prog, m, mode = gl.TRIANGLES) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.b); let o = 0; const on = [];
      for (const [name, n] of m.layout) { const i = prog.a[name]; if (i >= 0) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, m.size * 4, o * 4); on.push(i); } o += n; }
      gl.drawArrays(mode, 0, m.n); on.forEach(i => gl.disableVertexAttribArray(i));
    },
    tex(gl, canvas) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; },
  };

  // Sound: small instruments scheduled ahead on one clock.
  K82.synth = (ac, dest) => {
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .16;
    const all = ac.createGain(); all.gain.value = .75; const soft = ac.createWaveShaper(), sc = new Float32Array(1025); for (let i = 0; i < 1025; i++) sc[i] = Math.tanh((i - 512) / 512 * 2.2) * .92; soft.curve = sc; const trim = ac.createGain(); trim.gain.value = .5; all.connect(lim).connect(trim).connect(soft).connect(dest);
    const len = ac.sampleRate * 2, noise = ac.createBuffer(1, len, ac.sampleRate), nd = noise.getChannelData(0), r = rng(7);
    for (let i = 0; i < len; i++) nd[i] = r() * 2 - 1;
    const ir = ac.createBuffer(2, ac.sampleRate * 2.4, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (r() * 2 - 1) * (1 - i / d.length) ** 3.2; }
    const hall = ac.createConvolver(); hall.buffer = ir; const wet = ac.createGain(); wet.gain.value = .32; hall.connect(wet).connect(all);
    const env = (t, a, d, v, send = 0) => { t = Math.max(t, 0); const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, .0002), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(all); if (send) { const s = ac.createGain(); s.gain.value = send; g.connect(s).connect(hall); } return g; };
    const S = {
      ac, all,
      tone(t, f, { d = .4, a = .004, v = .3, type = 'sine', to, glide = d, send = .2, cut, vib } = {}) {
        if (t < ac.currentTime - .005 || f > 18000) return;
        const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + glide);
        if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + a + d); }
        let n = o; if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(cut[0], t); q.frequency.exponentialRampToValueAtTime(cut[1], t + a + d); q.Q.value = cut[2] || 1; o.connect(q); n = q; }
        n.connect(env(t, a, d, v, send)); o.start(t); o.stop(t + a + d + .05);
      },
      hiss(t, { d = .4, a = .004, v = .3, type = 'bandpass', f = 1000, to, q = 1, send = .1 } = {}) {
        if (t < ac.currentTime - .005) return;
        const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + a + d);
        s.connect(b).connect(env(t, a, d, v, send)); s.start(t, r()); s.stop(t + a + d + .05);
      },
      boom(t, v = .9, f = 150, d = .7) { S.tone(t, f, { to: 34, glide: d * .5, d, v, send: .25 }); S.tone(t, f * 2.2, { to: 60, glide: .12, d: .16, v: v * .5, type: 'triangle' }); S.hiss(t, { type: 'lowpass', f: 1800, to: 90, d: d * .6, v: v * .6, send: .3 }); },
      bell(t, f, v = .2, d = .9) { S.tone(t, f, { d, v, send: .5 }); S.tone(t, f * 4, { d: d * .22, v: v * .35, send: .4 }); S.tone(t, f * 10.1, { d: .05, v: v * .15 }); },
      chord(t, list, { v = .12, d = 1.6, a = .01, cut = [3500, 300], type = 'sawtooth' } = {}) { for (const f of list) for (const k of [.996, 1.004]) S.tone(t, f * k, { type, d, a, v, send: .5, cut }); },
    };
    return S;
  };

  // Player. K82.play('ride', { host, sound: AudioContext|null, from, done }) returns { stop }.
  K82.play = (name, { host = document.body, sound = null, from = 0, done = () => {}, tap = true, hold = null, calm = false, raf: next = f => requestAnimationFrame(f) } = {}) => {
    const idea = K82.ideas[name], box = document.createElement('div'), canvas = document.createElement('canvas');
    box.style.cssText = `position:absolute;inset:0;z-index:99999;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;background:${idea.ground}`;
    canvas.style.cssText = 'width:100%;height:100%;display:block'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'K82 Games, by Ruzlo Technology'); box.append(canvas); host.append(box);
    let art, raf = 0, begun = 0, over = false, out = null, bus, W = 0, H = 0, sharp = 1, last = 0, late = 0;
    calm = calm || matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm && hold === null) from = idea.rest;
    const size = () => { const b = { width: box.clientWidth, height: box.clientHeight }, k = Math.min(devicePixelRatio || 1, 2, (idea.sharp || 1700) / Math.max(b.width, b.height, 1)) * sharp; W = b.width; H = b.height; const w = Math.round(W * k), h = Math.round(H * k); if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; } };
    const finish = () => { if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', away); box.remove(); try { art?.free?.(); } catch {} done(); };
    const leave = (ms = 220) => { if (out) return; out = true; if (bus) { const g = bus.gain, t = sound.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + ms / 1000); setTimeout(() => bus.disconnect(), ms + 80); } box.style.transition = `opacity ${ms}ms`; box.style.opacity = 0; box.style.pointerEvents = 'none'; setTimeout(finish, ms); };
    const away = () => { if (document.hidden) finish(); };
    size(); addEventListener('resize', size); if (hold === null) document.addEventListener('visibilitychange', away);
    try { art = idea.make(canvas); art.draw(from, canvas.width, canvas.height); } catch (e) { console.warn('K82 splash', e); finish(); return { stop: finish }; }
    if (tap) box.addEventListener('pointerdown', e => { e.preventDefault(); leave(); });
    if (hold !== null) { art.draw(hold, canvas.width, canvas.height); return { stop: finish, at: t => { size(); art.draw(t, canvas.width, canvas.height); } }; }
    const frame = now => {
      if (over) return;
      if (last && now - last > 26) { if (++late > 9 && sharp > .45) { sharp *= .72; late = 0; } } else late = Math.max(0, late - .5); last = now; // a slow phone gets a softer picture, not a slower one
      if (!begun) { begun = now + 60; if (sound && !calm) { bus = sound.createGain(); bus.connect(sound.destination); idea.sound(K82.synth(sound, bus), sound.currentTime + .06 - from, from); } }
      const t = from + Math.max(0, now - begun) / 1000 * (calm ? 0 : 1), gone = from + (now - begun) / 1000;
      size();
      try { art.draw(Math.min(t, idea.dur), canvas.width, canvas.height); } catch (e) { console.warn('K82 splash', e); return finish(); }
      if (gone >= (calm ? from + 1.6 : idea.dur)) leave(320);
      raf = next(frame);
    };
    raf = next(frame);
    return { stop: () => leave(), get time() { return begun ? from + (performance.now() - begun) / 1000 : from; } };
  };
}
// Letter outlines from Michroma and Unbounded (SIL Open Font Licence).
K82.type = {"wide":{"cap":750,"g":{" ":[284,""],"C":[1047,"M62 -365V-385Q62 -484 72 -552Q82 -620 106 -662Q130 -705 171 -727Q212 -750 275 -758Q337 -766 425 -766H622Q723 -766 792 -756Q861 -747 903 -719Q945 -690 964 -636Q983 -582 983 -492H890Q890 -562 877 -602Q864 -641 834 -659Q804 -676 752 -680Q701 -685 622 -685H425Q355 -685 308 -680Q260 -676 230 -661Q200 -646 184 -614Q168 -582 162 -526Q156 -471 156 -385V-365Q156 -282 162 -228Q168 -173 184 -140Q200 -107 230 -91Q260 -75 308 -70Q355 -65 425 -65H622Q701 -65 752 -69Q804 -72 834 -89Q864 -105 877 -144Q890 -183 890 -253H983Q983 -164 964 -110Q945 -56 903 -29Q861 -2 792 7Q723 16 622 16H425Q315 16 245 1Q174 -14 134 -54Q94 -94 78 -169Q62 -245 62 -365Z"],"E":[875,"M94 0V-750H830V-672H188V-422H803V-344H188V-78H844V0Z"],"G":[1063,"M62 -365V-385Q62 -484 72 -552Q82 -620 106 -662Q130 -705 171 -727Q212 -750 275 -758Q337 -766 425 -766H609Q724 -766 796 -757Q868 -748 907 -723Q946 -698 960 -651Q975 -603 975 -526H881Q881 -584 871 -616Q861 -649 833 -663Q804 -678 750 -681Q696 -685 609 -685H425Q355 -685 308 -680Q260 -676 230 -661Q200 -646 184 -614Q168 -582 162 -526Q156 -471 156 -385V-365Q156 -282 162 -228Q168 -173 184 -140Q200 -107 230 -91Q260 -75 308 -70Q355 -65 425 -65H642Q722 -65 771 -72Q821 -79 846 -100Q872 -122 881 -167Q890 -211 890 -288V-316H531V-395H983V-288Q983 -192 967 -133Q951 -73 913 -41Q875 -8 808 4Q742 16 642 16H425Q315 16 245 1Q174 -14 134 -54Q94 -94 78 -169Q62 -245 62 -365Z"],"H":[1066,"M96 0V-750H189V-422H877V-750H971V0H877V-344H189V0Z"],"L":[812,"M94 0V-750H188V-78H781V0Z"],"N":[1133,"M94 0V-750H191L945 -116H946V-750H1040V0H942L188 -640H188V0Z"],"O":[1047,"M425 16Q315 16 245 1Q174 -14 134 -54Q94 -94 78 -169Q62 -245 62 -365V-385Q62 -484 72 -552Q82 -620 106 -662Q130 -705 171 -727Q212 -750 275 -758Q337 -766 425 -766H622Q710 -766 772 -758Q835 -750 876 -727Q917 -705 941 -662Q965 -620 975 -552Q985 -484 985 -385V-365Q985 -245 969 -169Q953 -94 913 -54Q874 -14 803 1Q732 16 622 16ZM425 -65H622Q692 -65 740 -70Q788 -75 818 -91Q848 -107 864 -140Q879 -173 885 -228Q891 -282 891 -365V-385Q891 -471 885 -526Q879 -582 864 -614Q848 -646 818 -661Q788 -676 740 -680Q692 -685 622 -685H425Q355 -685 308 -680Q260 -676 230 -661Q200 -646 184 -614Q168 -582 162 -526Q156 -471 156 -385V-365Q156 -282 162 -228Q168 -173 184 -140Q200 -107 230 -91Q260 -75 308 -70Q355 -65 425 -65Z"],"R":[1019,"M96 -750H598Q708 -750 775 -740Q842 -730 876 -707Q911 -683 923 -641Q936 -600 936 -536V-517Q936 -458 922 -416Q908 -374 868 -347Q829 -321 751 -311L914 0H820L661 -304Q651 -303 640 -303Q630 -303 619 -303H189V0H96ZM189 -384H604Q688 -384 736 -390Q784 -396 806 -410Q829 -424 835 -450Q842 -476 842 -517V-536Q842 -583 833 -609Q824 -636 798 -649Q771 -662 719 -665Q667 -669 580 -669H189Z"],"T":[936,"M421 0V-672H46V-750H890V-672H515V0Z"],"U":[1035,"M429 16Q319 16 249 1Q178 -14 138 -54Q98 -94 82 -169Q66 -245 66 -365V-750H160V-365Q160 -282 166 -228Q172 -173 188 -140Q204 -107 234 -91Q264 -75 312 -70Q360 -65 429 -65H606Q676 -65 723 -70Q771 -75 801 -91Q831 -107 847 -140Q863 -173 869 -228Q875 -282 875 -365V-750H969V-365Q969 -245 953 -169Q937 -94 897 -54Q857 -14 787 1Q716 16 606 16Z"],"Y":[1062,"M484 0V-312L62 -750H188L531 -383L875 -750H1000L578 -312V0Z"],"Z":[999,"M62 0V-78L788 -672H94V-750H922V-672L192 -78H938V0Z"]}},"black":{"cap":750,"g":{"A":[996,"M238 -126V-331H749V-126ZM670 -750 999 0H724L465 -636H531L272 0H-3L326 -750Z"],"E":[812,"M729 -464V-286H164V-464ZM341 -375 295 -96 197 -204H766V0H40L95 -375L40 -750H761V-546H197L295 -654Z"],"G":[976,"M840 -324Q836 -258 812 -196Q789 -135 744 -86Q698 -38 628 -10Q558 18 462 18Q375 18 298 -7Q220 -32 160 -82Q101 -131 67 -204Q33 -278 33 -375Q33 -472 67 -546Q101 -619 162 -668Q223 -718 303 -743Q383 -768 476 -768Q606 -768 698 -730Q791 -691 848 -624Q904 -557 922 -469H663Q654 -497 628 -516Q601 -536 563 -546Q525 -557 478 -557Q420 -557 378 -538Q336 -518 314 -478Q291 -438 291 -375Q291 -311 316 -269Q342 -227 390 -207Q437 -187 502 -187Q565 -187 614 -202Q663 -216 694 -246Q724 -277 731 -324ZM518 -224V-401H928V0H749L711 -287L756 -224Z"],"M":[1275,"M1215 -750V0H970V-653L1017 -647L765 0H510L258 -644L305 -651V0H60V-750H459L683 -139H594L816 -750Z"],"S":[870,"M35 -247H297Q301 -225 320 -210Q339 -194 372 -186Q405 -177 451 -177Q511 -177 544 -189Q578 -201 578 -228Q578 -246 559 -258Q540 -271 481 -275L357 -283Q188 -294 113 -355Q38 -416 38 -516Q38 -600 86 -656Q134 -712 220 -740Q307 -768 423 -768Q536 -768 624 -736Q711 -705 762 -648Q814 -591 819 -515H557Q554 -533 538 -546Q521 -559 491 -566Q461 -573 418 -573Q363 -573 332 -562Q300 -551 300 -526Q300 -509 318 -497Q337 -485 390 -481L530 -472Q640 -465 708 -440Q776 -414 808 -369Q839 -324 839 -258Q839 -175 790 -113Q741 -51 652 -16Q564 18 446 18Q324 18 232 -15Q140 -48 88 -108Q37 -168 35 -247Z"]}}};
// Idea 1, The Ride: the O of RUZLO rolls off and races a toy track that turns out to spell K82.
{
  const { clamp, seg, smooth, out3, in3, mix, back, spring, kick, rng } = K82.m;
  const GO = .95, ON = 1.62, END = 5.2, SLAM = 5.95, ROLL = 6.12, REST = 6.95, R = .72, HALF = 1.12;
  const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, mix: (a, b, k) => a.map((x, i) => mix(x, b[i], k)) };
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const persp = (f, asp, n, z) => { const q = 1 / Math.tan(f / 2); return new Float32Array([q / asp, 0, 0, 0, 0, q, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); };
  const look = (e, c, up) => { const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]); };

  // Pieces of road. `link` pieces join the letters and fold away at the end.
  const ROAD = [
    { p: [[1.1, -.05, .25], [1.1, 3, 1.2], [1.1, 6, 1.9], [1.1, 10, 2.1]] },
    { link: 1, p: [[1.1, 10, 2.1], [1.7, 12.6, 3.4], [4.5, 14.4, 4.6], [7.6, 13.2, 4.2], [8.1, 11.6, 3.3], [7.2, 9.85, 2.6]] },
    { p: [[7.45, 9.9, 2.6], [5.2, 7.35, 1.5], [2.75, 4.65, 2.5]] },
    { hit: 1, p: [[3.55, 5.55, 1.6], [5.4, 2.9, 1.3], [7.55, -.05, 1.5]] },
    { link: 1, p: [[7.55, -.05, 1.5], [8.6, -1.6, 2.4], [10.6, -.6, 1.8], [12.9, 1.1, .8]] },
    { loop: 1, p: [[12.9, 1.1, .8], [13.7, 1.12, .8], [14.95, 1.7, .8], [15.75, 3.2, 1], [14.8, 4.75, 1.2], [12.9, 5.5, 1.3], [11.15, 6.25, 1.8], [10.6, 7.3, 2.5], [11.25, 8.45, 3], [12.9, 8.9, 3.3], [14.55, 8.45, 3.4], [15.2, 7.3, 3.3], [14.65, 6.25, 3.1], [12.9, 5.5, 2.9], [11, 4.75, 2.6], [10.05, 3.2, 2.2], [10.85, 1.7, 2], [12.1, 1.12, 2], [12.9, 1.1, 2]] },
    { link: 1, p: [[12.9, 1.1, 2], [15.6, .9, 2.8], [17.6, 2.6, 3.2], [18.35, 5, 2.4], [18.3, 6.9, 1.5]] },
    { p: [[18.3, 6.75, 1.5], [18.95, 8.2, 1.7], [20.9, 8.9, 2.2], [22.9, 8.3, 2], [23.55, 6.7, 1.7], [22.7, 5, 1.4], [20.8, 3.2, 1.2], [18.7, 1.25, 1.6]] },
    { hit: 1, p: [[17.75, 1.1, 1.3], [20, 1.1, 1.1], [22, 1.1, 1.8], [24.1, 1.1, 3.4]] },
  ];
  const curve = pts => { // even steps along a rounded line
    const raw = [], P = i => pts[clamp(i, 0, pts.length - 1)];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 24; k++) { const u = k / 24, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); raw.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3))); }
    raw.push(pts.at(-1)); let len = 0; const at = [0]; for (let i = 1; i < raw.length; i++) at.push(len += Math.hypot(...V.sub(raw[i], raw[i - 1])));
    const n = Math.max(6, Math.round(len / .22)), out = []; let j = 0;
    for (let i = 0; i <= n; i++) { const s = len * i / n; while (j < raw.length - 2 && at[j + 1] < s) j++; out.push(V.mix(raw[j], raw[j + 1], clamp((s - at[j]) / (at[j + 1] - at[j] || 1)))); }
    return { out, len };
  };
  // The ball's whole trip: along the floor, then piece after piece.
  const trip = [], cuts = []; let far = 0;
  const push = p => { if (trip.length) far += Math.hypot(...V.sub(p, trip.at(-1).p)); trip.push({ s: far, p }); };
  const START = [1.1, -27, 0];
  for (let i = 0; i < 60; i++) push(V.mix(START, [1.1, -.1, .25], i / 60));
  const pieces = ROAD.map(r => { const c = curve(r.p), s0 = far; if (r.hit) cuts.push({ s: far, p: r.p[0] }); c.out.forEach(push); return { ...r, ...c, s0 }; });
  const roadAt = trip[60].s, total = far;
  const along = s => { s = clamp(s, 0, total); let a = 0, b = trip.length - 1; while (b - a > 1) { const m = a + b >> 1; trip[m].s <= s ? a = m : b = m; } return V.mix(trip[a].p, trip[b].p, clamp((s - trip[a].s) / (trip[b].s - trip[a].s || 1))); };
  const blur = (s, w) => { let o = [0, 0, 0], n = 0; for (let i = -4; i <= 4; i++) { const k = Math.exp(-i * i / 6); o = V.add(o, along(s + i * w / 4), k); n += k; } return o.map(x => x / n); };
  const reach = t => t < GO ? 0 : t < ON ? roadAt * in3(seg(t, GO, ON)) * .45 + roadAt * .55 * seg(t, GO, ON) ** 1.6 : roadAt + (total - roadAt) * (.86 * seg(t, ON, END) + .14 * smooth(seg(t, ON, END)));
  const when = s => { let a = GO, b = END; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; reach(m) < s ? a = m : b = m; } return a; };

  const C = { floor: [.96, .27, .2], dot: [1, .43, .3], navy: [.09, .11, .3], white: [1, .97, .9], sun: [1, .78, .12], teal: [.05, .7, .68], sky: [.42, .85, .95], pink: [1, .55, .62] };
  const NOTES = [523.3, 659.3, 784, 987.8, 1174.7];

  K82.ideas.ride = {
    title: 'The Ride', dur: 8.4, rest: 7.8, short: 5.05, ground: '#f54533',
    make(canvas) {
      const gl = canvas.getContext('webgl', { antialias: true, alpha: false }); if (!gl) throw Error('no webgl');
      const G = K82.gl, r = rng(82);
      const FLOOR = `uniform vec2 uC;vec3 ground(vec2 p){vec2 q=mat2(.8,.6,-.6,.8)*p/1.5;vec2 c=fract(q)-.5;float d=length(c);float w=.02+.0016*length(p-uC);return mix(vec3(${C.dot}),vec3(${C.floor}),mix(smoothstep(.17-w,.17+w,d),.9,smoothstep(20.,85.,length(p-uC))));}`;
      const HAZE = `vec3 haze(vec3 c,float d){return mix(c,vec3(1.,.66,.36),smoothstep(26.,95.,d)*.9);}`;
      const pFloor = G.prog(gl, `attribute vec2 a;uniform mat4 M;varying vec2 p;varying float d;void main(){p=a;gl_Position=M*vec4(a,0.,1.);d=gl_Position.w;}`, `varying vec2 p;varying float d;uniform float uHaze;${FLOOR}${HAZE}void main(){vec3 c=ground(p);gl_FragColor=vec4(mix(c,haze(c,d),uHaze),1.);}`);
      // Road: tiles rise out of the floor just ahead of the ball, then flatten into letters.
      const pRoad = G.prog(gl, `attribute vec3 c,side;attribute float s,tile,u,lay,link,rnd;uniform mat4 M;uniform float uS,uFlat,uLink,uShade,uThick,uWave;varying float vu,vl,vs,vd;varying vec3 w;
        varying float vc;void main(){float ly=lay>3.5?lay-4.:lay>1.5?lay-2.:lay;float up=smoothstep(uS+30.,uS+9.,tile+rnd*7.);float lift=(1.-up)*(-7.-rnd*7.)+sin(up*3.1416)*1.6*rnd;
          vec3 p=c;float z=mix(c.z,.9+uThick*.35+c.z*.05,uFlat)+.0;float wide=1.-link*uLink;
          p.z=z+lift*(1.-uFlat)+uWave*sin(tile*.5-uWave*6.)*.5;p.z-=ly*mix(.38,.85+uThick*.3,uFlat);
          p+=side*u*wide;p.z+=sin(link*uLink*3.1416)*4.-link*step(.98,uLink)*20.;
          if(uShade>.5){p.xy+=vec2(.62,-.62)*max(p.z,0.);p.z=p.z<-.5?-4.:.03;}
          vu=u;vc=step(1.5,lay)*step(lay,3.5);vl=ly;vs=s;w=p;gl_Position=M*vec4(p,1.);vd=gl_Position.w;}`,
        `varying float vu,vl,vs,vd;varying vec3 w;varying float vc;uniform float uShade,uFlash,uHaze,uS,uFlat;${FLOOR}${HAZE}
        void main(){if(vc>.5&&uFlat>.6)discard;float a=abs(vu);float e=.012+.0011*vd;vec3 c=vec3(${C.navy});
          c=mix(c,vec3(${C.white}),smoothstep(.9+e,.9-e,a));c=mix(c,vec3(${C.teal}),smoothstep(.68+e,.68-e,a));c=mix(c,vec3(${C.sun}),smoothstep(.44+e,.44-e,a));
          c=mix(c,vec3(${C.white}),smoothstep(.16+e,.16-e,a));
          if(vl>.01)c=vec3(${C.navy})*mix(1.25,.8,vl);
          else{float k=exp(-abs(vs-uS+1.)*.35);c+=k*.18*(1.-uFlash);c=mix(c,vec3(1.),uFlash);}
          c=mix(c,haze(c,vd),uHaze);
          if(uShade>.5)c=mix(ground(w.xy),haze(ground(w.xy),vd),uHaze)*vec3(.72,.55,.62);
          gl_FragColor=vec4(c,1.);}`);
      const road = [];
      for (const q of pieces) { const n = q.out.length, rows = q.out.map((p, i) => { const a = q.out[Math.max(0, i - 1)], b = q.out[Math.min(n - 1, i + 1)], d = V.norm([b[0] - a[0], b[1] - a[1], 0]); if (q.loop && (i === 0 || i === n - 1)) d.splice(0, 3, 1, 0, 0); return { p, side: [d[1] * HALF, -d[0] * HALF, 0], s: q.s0 + q.len * i / (n - 1) }; });
        if (q.link) { // a joining piece turns to meet its neighbours, so no wedge shows at a bend
          const at = pieces.indexOf(q), edge = (z, first) => { if (!z) return null; const o = z.out, d = z.loop ? [1, 0, 0] : V.norm(first ? [o[1][0] - o[0][0], o[1][1] - o[0][1], 0] : [o.at(-1)[0] - o.at(-2)[0], o.at(-1)[1] - o.at(-2)[1], 0]); return [d[1] * HALF, -d[0] * HALF, 0]; };
          const turnTo = (e, i, k) => { if (!e || k <= 0) return; const m = V.norm(V.mix(rows[i].side, e, smooth(k))); rows[i].side = m.map(x => x * HALF); };
          const A0 = edge(pieces[at - 1]), B0 = edge(pieces[at + 1], true), near = Math.min(10, n >> 1); for (let i = 0; i < near; i++) { turnTo(A0, i, 1 - i / near); turnTo(B0, n - 1 - i, 1 - i / near); }
        }
        const per = 7; for (let i = 0; i < n - 1; i++) { const tile = Math.floor(i / per), rnd = r.call ? ((Math.sin((q.s0 + tile) * 91.7) * 43758.5) % 1 + 1) % 1 : 0, A = rows[i], B = rows[i + 1], ts = q.s0 + Math.min(q.len, (tile + .5) * per * q.len / (n - 1));
          const v = (R, u, lay) => road.push(...R.p, ...R.side, R.s, ts, u, lay, q.link || 0, rnd);
          const quad = (a, ua, la, b, ub, lb) => { v(A, ua, la); v(B, ua, la); v(A, ub, lb); v(A, ub, lb); v(B, ua, la); v(B, ub, lb); };
          quad(0, -1, 0, 0, 1, 0); quad(0, -1, 1, 0, -1, 0); quad(0, 1, 0, 0, 1, 1);
          if (i % per === 0) { for (const [u, l] of [[-1, 1], [1, 1], [-1, 0], [-1, 0], [1, 1], [1, 0]]) v(A, u, l + (i || q.loop ? 2 : 4)); }
          if (i === n - 2) { for (const [u, l] of [[-1, 1], [1, 1], [-1, 0], [-1, 0], [1, 1], [1, 0]]) v(B, u, l + (q.loop ? 2 : 4)); } } }
      const mRoad = G.mesh(gl, road, [['c', 3], ['side', 3], ['s', 1], ['tile', 1], ['u', 1], ['lay', 1], ['link', 1], ['rnd', 1]]);
      const mFloor = G.mesh(gl, [-160, -160, 190, -160, -160, 190, -160, 190, 190, -160, 190, 190], [['a', 2]]);

      // Solid toys
      const pToy = G.prog(gl, `attribute vec3 p,n,col;uniform mat4 M,T;uniform float uShade;varying vec3 N,c,w;varying float d;void main(){vec4 q=T*vec4(p,1.);N=mat3(T[0].xyz,T[1].xyz,T[2].xyz)*n;c=col;if(uShade>.5){q.xy+=vec2(.62,-.62)*max(q.z,0.);q.z=.02;}w=q.xyz;gl_Position=M*q;d=gl_Position.w;}`,
        `varying vec3 N,c,w;varying float d;uniform float uShade,uHaze,uGlow;uniform vec3 uEye;${FLOOR}${HAZE}void main(){vec3 n=normalize(N),l=normalize(vec3(-.5,.5,.9));float k=dot(n,l);vec3 o=c*mix(.62,1.08,smoothstep(-.25,.75,k));vec3 h=normalize(l+normalize(uEye-w));o+=smoothstep(.93,.96,dot(n,h))*uGlow;o=mix(o,haze(o,d),uHaze);if(uShade>.5)o=mix(ground(w.xy),haze(ground(w.xy),d),uHaze)*vec3(.72,.55,.62);gl_FragColor=vec4(o,1.);}`);
      const lathe = (prof, n, colour) => { const o = []; for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < n; j++) { const a0 = j / n * 6.2832, a1 = (j + 1) / n * 6.2832, [r0, z0] = prof[i], [r1, z1] = prof[i + 1], nz = r0 - r1, nr = z1 - z0; const v = (rr, z, a) => { const nn = V.norm(prof.ball ? [rr * Math.cos(a), rr * Math.sin(a), z] : [nr * Math.cos(a), nr * Math.sin(a), nz]); o.push(rr * Math.cos(a), rr * Math.sin(a), z, ...nn, ...colour(rr, z, a)); }; v(r0, z0, a0); v(r0, z0, a1); v(r1, z1, a0); v(r1, z1, a0); v(r0, z0, a1); v(r1, z1, a1); } return o; };
      const ballProf = []; for (let i = 0; i <= 28; i++) { const a = -Math.PI / 2 + Math.PI * i / 28; ballProf.push([Math.cos(a), Math.sin(a)]); } ballProf.ball = 1;
      const L3 = [['p', 3], ['n', 3], ['col', 3]];
      const mBall = G.mesh(gl, lathe(ballProf, 36, (q, z) => Math.abs(z) < .3 ? C.sun : Math.abs(z) < .45 ? C.navy : C.white), L3);
      const mBump = G.mesh(gl, lathe([[1.0, 0], [.75, .5], [.75, .8], [1.25, .95], [1.3, 1.25], [1, 1.5], [.45, 1.62], [0, 1.64]], 32, (q, z) => z < .85 ? C.navy : z > 1.45 ? C.white : C.pink), L3);
      const world = [], put = (data, x, y, k, rot) => { const c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < data.length; i += 9) { const [a, b, z, e, f, g] = data.slice(i, i + 6); world.push(x + (a * c - b * s) * k, y + (a * s + b * c) * k, z * k, e * c - f * s, e * s + f * c, g, ...data.slice(i + 6, i + 9)); } };
      const cone = c => lathe([[1, 0], [1, .2], [.72, .2], [.08, 2.6], [0, 2.6]], 20, (q, z) => z < .21 ? C.navy : z > .9 && z < 1.6 ? C.white : c);
      const drum = c => lathe([[.9, 0], [.9, 1.8], [.72, 1.8], [0, 1.8]], 24, (q, z) => q < .8 && z > 1.7 ? C.white : c), half = c => { const p = []; for (let i = 0; i <= 12; i++) p.push([Math.cos(i / 12 * 1.5708) * 1.2, Math.sin(i / 12 * 1.5708) * 1.2]); p.ball = 1; return lathe(p, 28, () => c); };
      const box = c => { const o = [], F = [[0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]]; for (const n of F) { const a = Math.abs(n[2]) ? [1, 0, 0] : [-n[1], n[0], 0], b = V.cross(n, a), P = (i, j) => { const q = V.add(V.add(n, a, i), b, j); o.push(q[0], q[1], q[2] + 1, ...n, ...(n[2] ? c.map(x => Math.min(1, x * 1.06)) : c)); }; P(-1, -1); P(1, -1); P(-1, 1); P(-1, 1); P(1, -1); P(1, 1); } return o; };
      const shapes = [cone, drum, half, box], cols = [C.teal, C.sun, C.sky, C.pink, C.white, C.navy], spots = [];
      for (let i = 0; i < 900 && spots.length < 74; i++) { const x = -34 + r() * 92, y = -26 + r() * 74, k = .8 + r() * 1.7; let near = 99; for (let j = 0; j < trip.length; j += 3) near = Math.min(near, Math.hypot(trip[j].p[0] - x, trip[j].p[1] - y)); if (near < 2.4 + k * 1.3 || spots.some(q => Math.hypot(q[0] - x, q[1] - y) < 4.5)) continue; if ((x > -9 && x < 34 && y > -13 && y < 14) || (x > -14 && x < 10 && y > -40 && y < -19)) continue; spots.push([x, y]); put(shapes[spots.length % 4](cols[Math.floor(r() * (spots.length % 4 === 2 ? 4 : 6))]), x, y, k, r() * 6); }
      const mWorld = G.mesh(gl, world, L3);

      // Lettering laid on the floor as pictures
      const pPic = G.prog(gl, `attribute vec4 a;uniform mat4 M;uniform vec4 uBox;uniform vec3 uPop;varying vec2 u;void main(){u=a.zw;vec2 c=uBox.xy+a.xy*uBox.zw*uPop.xy;gl_Position=M*vec4(c,uPop.z,1.);}`, `varying vec2 u;uniform sampler2D T;uniform vec4 uInk;void main(){float k=texture2D(T,u).a*uInk.a;gl_FragColor=vec4(uInk.rgb,k);}`);
      const mPic = G.mesh(gl, [-.5, -.5, 0, 0, .5, -.5, 1, 0, -.5, .5, 0, 1, -.5, .5, 0, 1, .5, -.5, 1, 0, .5, .5, 1, 1], [['a', 4]]);
      const pic = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.lineJoin = 'round'; fn(g, w, h); return G.tex(gl, c); };
      const ruz = K82.word('wide', 'RUZLO', 120), tech = K82.word('wide', 'TECHNOLOGY', 160), full = K82.word('wide', 'RUZLO TECHNOLOGY', 130), games = K82.word('black', 'GAMES', 60);
      const ruzBox = 1600 / 13, O = ruz.list[4], oX = (O.x - 60) * 1.95 / ruz.cap + 1.12;
      const tIntro = pic(1600, 640, (g, w, h) => { K82.drawWord(g, ruz, w / 2, 330, 1.95 * ruzBox, (g, i) => i < 4); const s = 60; g.strokeStyle = '#fff'; K82.drawWord(g, tech, w / 2, 520, s, (g, i, l, s) => { g.save(); g.scale(s, s); g.translate(-l.w / 2, 0); g.lineWidth = 40; g.stroke(l.path); g.restore(); }); });
      const tFull = pic(2048, 128, (g, w) => { g.strokeStyle = '#fff'; g.lineJoin = 'round'; const h = 1980 / full.wide * full.cap; K82.drawWord(g, full, w / 2, 100, h, (g, i, l, s) => { g.save(); g.scale(s, s); g.translate(-l.w / 2, 0); g.lineWidth = 45; g.stroke(l.path); g.restore(); }); });
      const gS = 3.3, gScale = gS / games.cap, tGames = games.list.map(l => pic(512, 512, (g, w, h) => { const s = 380 / Math.max(l.w, games.cap); g.translate(w / 2, h / 2 + games.cap * s / 2); g.scale(s, s); g.translate(-l.w / 2, 0); g.fill(l.path); }));
      const gW = games.wide * gScale, spread = 21.6 / gW, gX = games.list.map(l => 10.85 + (l.x + l.w / 2) * gScale * spread), gBox = games.list.map(l => 512 / 380 * Math.max(l.w, games.cap) * gScale), GY = -4.1;
      const ruzPos = [START[0] - oX, START[1] - .9]; // so the ball sits exactly where the O belongs

      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      const I = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      const place = (x, y, z, sx, sy = sx, sz = sx) => new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, x, y, z, 1]);
      const turn = (m, ax, a) => { const [x, y, z] = ax, c = Math.cos(a), s = Math.sin(a), k = 1 - c; return mul(m, new Float32Array([x * x * k + c, x * y * k + z * s, x * z * k - y * s, 0, x * y * k - z * s, y * y * k + c, y * z * k + x * s, 0, x * z * k + y * s, y * z * k - x * s, z * z * k + c, 0, 0, 0, 0, 1])); };
      const hits = cuts.map((c, i) => ({ t: when(c.s), p: i ? [16.4, -.9, 0] : [1.35, 3.6, 0] }));
      const endX = gX[4] + gBox[4] * .34 + 1.3;
      const base = GY - gS / 2;

      return {
        free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
        draw(t, W, H) {
          const asp = W / H, s = reach(t), fly = seg(t, END, ROLL), flat = back(seg(t, 5.72, SLAM), 1.2) * (t > 5.72 ? 1 : 0), top = smooth(seg(t, END - .12, SLAM - .05));
          // Ball
          let b = along(s), rad = R * mix(1.34, 1, smooth(seg(t, GO, ON))); b = [b[0], b[1], b[2] + rad];
          const wob = t < GO ? kick(t - .45, 5, 5) * .22 : 0; b[0] += wob;
          let spin = s / R, axis;
          if (t > END) { const u = fly, a = [24.1, 1.1, 3.4 + R], z = [gX[0] - 5.2, base + R, R]; b = [mix(a[0], z[0], smooth(u)), mix(a[1], z[1], u) + Math.sin(u * 3.14) * 13, mix(a[2], z[2], u) + Math.sin(u * 3.14) * 9]; if (t > ROLL) { const k = seg(t, ROLL, REST); b[0] = mix(z[0], endX, 1 - (1 - k) ** 1.7) + (k >= 1 ? kick(t - REST, 3, 5) * .5 : 0); b[2] = R + Math.abs(Math.sin(k * 15.7)) * 1.4 * (1 - k); } }
          const q = along(s + .5), d = V.norm([q[0] - b[0], q[1] - b[1], 0]); axis = t > END ? [0, 1, 0] : [-d[1], d[0], 0]; if (t > END) spin = b[0] / R;
          // Camera
          const fovTop = .62, spanX = 28.6, spanY = 22.4, dist = Math.max(spanY / 2 / Math.tan(fovTop / 2), spanX / 2 / Math.tan(fovTop / 2) / asp);
          const introD = Math.max(5.6 / Math.tan(fovTop / 2), 7.2 / Math.tan(fovTop / 2) / asp), k0 = smooth(seg(t, GO - .02, ON + .25));
          const from = [ruzPos[0], ruzPos[1] - .35, introD * (1 - .03 * t)], dirA = blur(s, 5), back1 = blur(s - 4.6, 4), ahead = blur(s + 7, 5);
          const hop = .12 * Math.sin(t * 31) * seg(t, ON, ON + .4), chase = [back1[0], back1[1], back1[2] + 2.75 + hop], aim = V.mix(ahead, b, asp < 1 ? .74 : .5);
          const flow = V.norm([ahead[0] - back1[0], ahead[1] - back1[1], .0]);
          let eye = V.mix(from, chase, k0), at = V.mix([from[0], from[1], 0], aim, k0), up = V.norm(V.mix([0, 1, 0], [0, 0, 1], smooth(seg(t, GO + .1, ON + .1))));
          const bend = V.cross(flow, V.norm([ahead[0] - dirA[0], ahead[1] - dirA[1], 0]))[2]; up = V.norm(V.add(up, V.cross([0, 0, 1], flow), bend * .75 * k0 * (1 - top)));
          let fov = mix(fovTop, asp < 1 ? 1.62 : 1.45, k0);
          if (top > 0) { const push = 1 + .035 * out3(seg(t, SLAM, 8.4)); const E = [12.2, 1.4, dist / push], swing = Math.sin(top * 3.14); eye = V.mix(eye, E, top); eye[2] += swing * 6; at = V.mix(at, [12.2, 1.4, 0], top); up = V.norm(V.mix(up, [swing * .5, 1, 0], smooth(seg(top, .1, .8)))); fov = mix(fov, fovTop, top); }
          const shake = kick(t - SLAM, 11, 6) * .55 + hits.reduce((n, h) => n + kick(t - h.t, 14, 9) * .3 * (1 - top), 0); eye = V.add(eye, [shake * .6, shake, 0]); at = V.add(at, [shake * .6, shake, 0]);
          const M = mul(persp(fov, asp, .15, 420), look(eye, at, up)), haze = k0 * (1 - top);
          gl.viewport(0, 0, W, H); gl.clearColor(1, .66, .36, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
          const use = p => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.M, false, M); if (p.u.uC) gl.uniform2f(p.u.uC, eye[0], eye[1]); if (p.u.uHaze) gl.uniform1f(p.u.uHaze, haze); };
          use(pFloor); G.draw(gl, pFloor, mFloor);
          const img = (tex, x, y, w, h, ink, pop = [1, 1, .05]) => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform4f(pPic.u.uBox, x, y, w, h); gl.uniform3f(pPic.u.uPop, ...pop); gl.uniform4f(pPic.u.uInk, ...ink); G.draw(gl, pPic, mPic); };
          const pics = fn => { use(pPic); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); fn(); gl.depthMask(true); gl.disable(gl.BLEND); };
          const a0 = smooth(seg(t, .0, .25)) * (1 - seg(t, 2.2, 2.6));
          if (a0 > 0) pics(() => img(tIntro, ruzPos[0], ruzPos[1], 13, 5.2, [...C.white, a0]));
          // Shadows first, then the things that cast them
          gl.useProgram(pRoad.p); use(pRoad); const ur = pRoad.u;
          gl.uniform1f(ur.uS, t > END - .3 ? s + 60 * seg(t, END - .3, END) : s); gl.uniform1f(ur.uFlat, flat); gl.uniform1f(ur.uLink, smooth(seg(t, 5.3, 5.8))); gl.uniform1f(ur.uThick, spring(t - SLAM, 3.2, 6)); gl.uniform1f(ur.uWave, t > SLAM ? Math.exp(-(t - SLAM) * 5) * .9 : 0); gl.uniform1f(ur.uFlash, t > SLAM ? Math.exp(-(t - SLAM) * 9) : 0);
          const road = t > GO; if (road) { gl.uniform1f(ur.uShade, 1); G.draw(gl, pRoad, mRoad); }
          use(pToy); const ut = pToy.u; gl.uniform3f(ut.uEye, ...eye); gl.uniform1f(ut.uGlow, 0);
          const toys = [[mWorld, I]]; hits.forEach((h, i) => { const w = t - h.t, k = 1 + kick(w, 7, 6) * .5, up2 = back(seg(t, h.t - .5, h.t - .2)) * (1 - seg(t, 5.3, 5.6)); if (up2 > .01) toys.push([mBump, place(h.p[0], h.p[1], 0, 1.25 * k * up2, 1.25 * k * up2, 1.9 * up2 / Math.sqrt(k))]); });
          const sq = t > SLAM ? kick(t - ROLL, 7, 9) * .3 : 0; toys.push([mBall, turn(turn(place(b[0], b[1], b[2], rad * (1 + sq), rad * (1 + sq), rad * (1 - sq)), axis, spin), [1, 0, 0], t < GO ? 0 : 0)]);
          gl.uniform1f(ut.uShade, 1); for (const [m, T] of toys) { gl.uniformMatrix4fv(ut.T, false, T); G.draw(gl, pToy, m); }
          gl.uniform1f(ut.uShade, 0); for (const [m, T] of toys) { gl.uniform1f(ut.uGlow, m === mBall ? .8 : 0); gl.uniformMatrix4fv(ut.T, false, T); G.draw(gl, pToy, m); }
          if (road) { use(pRoad); gl.uniform1f(ur.uShade, 0); G.draw(gl, pRoad, mRoad); }
          if (t > ROLL - .1) pics(() => {
            gX.forEach((x, i) => { const w = t - hitAt(i), k = spring(w, 2.6, 7); if (w <= 0) return; const sx = 1 + kick(w, 4, 8) * .35, sy = Math.max(0, k); const y = GY + (sy - 1) * gS * .3; for (const [dx, ink] of [[.3, [.55, .1, .16, 1]], [0, [...C.white, 1]]]) img(tGames[i], x + dx, y - dx, gBox[i], gBox[i], ink, [sx, sy, .06]); });
            const f = seg(t, REST - .1, REST + .35); if (f > 0) img(tFull, 12.2, -7.45 - (1 - out3(f)) * .8, 24, 24 / 16, [...C.white, f]);
          });
          if (t > ROLL - .1) { use(pToy); gl.disable(gl.DEPTH_TEST); gl.uniform1f(ut.uGlow, .8); gl.uniform1f(ut.uShade, 0); gl.uniformMatrix4fv(ut.T, false, toys.at(-1)[1]); gl.enable(gl.CULL_FACE); G.draw(gl, pToy, mBall); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); }
        },
      };
      function hitAt(i) { const z = gX[0] - 5.2, k = clamp((gX[i] - z) / (endX - z)); return ROLL + (REST - ROLL) * (1 - (1 - k) ** (1 / 1.7)); }
    },
    sound(S, T) {
      S.bell(T + .12, 784, .1); S.bell(T + .45, 1046.5, .09, .4); S.tone(T + .5, 300, { to: 380, d: .22, v: .1, type: 'triangle', vib: [22, 40] });
      S.hiss(T + GO, { type: 'bandpass', f: 180, to: 700, a: .6, d: .1, v: .5, q: .8 });
      S.hiss(T + ON, { type: 'bandpass', f: 420, to: 1500, a: .3, d: END - ON, v: .34, q: .6 }); S.tone(T + GO, 55, { to: 150, glide: 4, a: .7, d: 3.6, v: .22, type: 'sawtooth', cut: [240, 700, 3] });
      for (let i = 0, t = ON; t < END; i++, t += .118) { S.hiss(T + t, { f: 2600 + i % 2 * 900, d: .035, v: .16, q: 3 }); if (i % 4 === 0) S.boom(T + t, .3, 120, .2); if (i % 4 === 2) S.hiss(T + t, { type: 'highpass', f: 3000, d: .09, v: .16 }); }
      const run = [261.6, 311.1, 392, 466.2, 523.3, 622.3, 784, 932.3]; for (let i = 0; i < 30; i++) S.tone(T + ON + i * .118, run[(i * 3 + (i >> 3) * 2) % 8] * (i > 18 ? 1.122 : 1), { type: 'square', d: .1, v: .055, cut: [2600, 700], send: .35 });
      for (const c of cuts) { const t = T + when(c.s); S.bell(t, 1318.5, .28, .6); S.boom(t, .5, 220, .25); S.tone(t, 500, { to: 1400, glide: .12, d: .16, v: .16, type: 'triangle' }); }
      for (const q of pieces.filter(q => q.link)) S.hiss(T + when(q.s0), { f: 500, to: 3200, a: .16, d: .22, v: .3, q: 1.4 });
      S.tone(T + END, 400, { to: 1700, glide: .5, d: .6, v: .1, type: 'triangle' }); S.hiss(T + END, { f: 900, to: 5000, a: .5, d: .2, v: .22 });
      S.boom(T + SLAM, 1, 170, 1.1); S.chord(T + SLAM, [130.8, 196, 311.1, 392], { v: .05, d: .7 });
      NOTES.forEach((f, i) => { const t = T + ROLL + .16 + i * .125; S.bell(t, f, .24, .8); S.boom(t, .3, 180, .14); });
      S.chord(T + REST + .06, [130.8, 196, 261.6, 329.6, 392, 587.3], { v: .06, d: 1.5 }); S.boom(T + REST + .06, .7, 120, .9); S.bell(T + REST + .06, 1568, .18, 1.2);
    },
  };
}
// Start-up: shows the company name at once, waits for the first touch (browsers allow full screen and sound only from one), plays, then gives the game back.
// Goes straight after <body>:  <script src="k82-ride.js" data-game="glidewick"></script>   (or moss, cragmates, heist)
{
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } }, json = k => { try { return JSON.parse(read(k)) || {}; } catch { return {}; } };
  const GAMES = { // which way up, and what the player has already chosen in the game's own settings
    glidewick: { way: 'landscape', full: () => !window.GlidewickApp && read('rift-freight-full') !== '0', set: () => json('rift-freight-1') },
    moss: { way: 'landscape', full: () => read('moss-ember-full') !== '0', set: () => json('moss-ember-2').settings || {} },
    cragmates: { way: 'portrait', full: () => read('cragmates-window') !== '1', set: () => json('cragmates-defence-1') },
    heist: { full: () => json('omf:1').full !== false, set: () => json('omf:1') },
  };
  const name = document.currentScript.dataset.game, me = GAMES[name], KEY = `k82-seen-${name}`, ask = /[?&]splash=(full|short|off)/.exec(location.search)?.[1];
  const visit = () => { try { const was = sessionStorage.getItem(KEY); sessionStorage.setItem(KEY, '1'); return !!was; } catch { return false; } };
  // Not after a reload in the same visit, and never in automatic tests, so a game's own page tests run as before. ?splash=full or short always shows it.
  if (me && ask !== 'off' && (ask || (!navigator.webdriver && !visit()))) (() => {
    const short = ask ? ask === 'short' : !!read(KEY), set = me.set(), calm = !!set.calm, root = document.documentElement;
    const shell = document.createElement('div'); shell.id = 'k82'; shell.style.cssText = `position:fixed;inset:0;z-index:2147483000;background:${K82.ideas.ride.ground};cursor:pointer;touch-action:none`;
    const word = document.createElement('div'); word.textContent = 'Tap to start'; word.style.cssText = 'position:absolute;left:0;right:0;bottom:max(12%,30px);text-align:center;font:600 20px/1.3 system-ui,sans-serif;color:#fff7e6;pointer-events:none;z-index:100000';
    document.body.prepend(shell); let show = null, ac = null, state = 'wait', begun = 0;
    // The game rests while the logo plays, so both don't draw at once.
    const raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame; let rest = false, mine = false, line = [], id = -1;
    const run = f => raf.call(window, f);
    window.requestAnimationFrame = f => { if (!rest || mine) return run(f); line.push([--id, f]); return id; }; window.cancelAnimationFrame = n => { if (n < 0) line = line.filter(q => q[0] !== n); else caf.call(window, n); };
    const ours = fn => { mine = true; try { return fn(); } finally { mine = false; } };
    const TYPES = ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'touchmove', 'keydown', 'keyup', 'contextmenu'];
    const over = () => {
      if (state === 'over') return; state = 'over'; clearTimeout(guard);
      if (begun) try { localStorage.setItem(KEY, '1'); } catch { }
      rest = false; const left = line; line = []; left.forEach(q => run(q[1])); shell.remove();
      window.K82Splash.open = false; ac?.close?.().catch?.(() => { });
      setTimeout(() => TYPES.forEach(t => removeEventListener(t, eat, { capture: true })), 60); // the touch that skipped it isn't also a tap on the game
      dispatchEvent(new Event('resize')); dispatchEvent(new Event('k82-over'));
    };
    let guard = 0;
    const go = () => {
      if (state !== 'wait') return; state = 'play'; begun = performance.now(); word.remove();
      if (set.sound !== false) try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { ac = null; }
      const start = () => { if (state !== 'play') return; if (document.hidden) return over(); show?.stop(); show = null; rest = true; guard = setTimeout(over, 11000); ours(() => { show = K82.play('ride', { host: shell, sound: ac, from: short ? K82.ideas.ride.short : .3, tap: false, calm, raf: run, done: over }); }); };
      const f = root.requestFullscreen || root.webkitRequestFullscreen, can = f && (document.fullscreenEnabled || document.webkitFullscreenEnabled) && !(document.fullscreenElement || document.webkitFullscreenElement) && me.full();
      if (!can) return start();
      let once = false; const then = () => { if (!once) { once = true; setTimeout(start, 90); } };
      try { Promise.resolve(f.call(root, { navigationUI: 'hide' })).then(() => { if (me.way) Promise.resolve(screen.orientation?.lock?.(me.way)).catch(() => { }); then(); }, then); } catch { then(); }
      setTimeout(then, 900);
    };
    const eat = e => {
      if (e.isTrusted === false && !ask) return; e.stopImmediatePropagation(); if (e.cancelable && !/^touch|^key/.test(e.type)) e.preventDefault(); if (state === 'over') return;
      const yes = e.type === 'pointerup' || e.type === 'click' || (e.type === 'keydown' && (e.key === 'Enter' || e.key === ' ')); if (!yes) return;
      if (state === 'wait') go(); else if (state === 'play' && performance.now() - begun > 500) show?.stop();
    };
    TYPES.forEach(t => addEventListener(t, eat, { capture: true, passive: false }));
    window.K82Splash = { open: true, skip: over };
    show = K82.play('ride', { host: shell, hold: .3, tap: false, done: () => { if (state === 'wait') over(); } }); if (state === 'over') return; shell.append(word);
    const again = () => { if (state === 'wait') show?.at?.(.3); }; addEventListener('resize', again); addEventListener('k82-over', () => removeEventListener('resize', again), { once: true });
    // An installed app may be allowed sound without a touch: then nobody has to tap.
    if (window.GlidewickApp || matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches) { if (set.sound === false) setTimeout(go, 700); else try { ac = new (window.AudioContext || window.webkitAudioContext)(); setTimeout(() => { if (ac?.state === 'running') go(); }, 700); } catch { } }
  })();
}
})();
