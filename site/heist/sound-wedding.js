// The Grand Wedding: everything you hear there. A country-hall band that has been at the punch, a waltz, two mothers and a flower in your buttonhole. See join in effects.js; this function is also sent to the helper thread as text, so it uses nothing but K.
Effects.join(function (K) {
  'use strict';
  const { TAU, SR, made, dice, tone, air, struck, bubble, loop, breeze, buf, turn, num, clamp, say, near, WOOD, TIN, GLINT, N, FX, Voices } = K, GLASS = [[1, 1, .24], [2.32, .45, .13], [4.25, .16, .06]];

  /* ---------- the band. As a guest you hear fiddles, guitar and brushes minding their manners; once the flower is off, the same tune gets the squeezebox, the tuba and the punch. ---------- */
  // Oom-pah. In the last bar of four somebody comes in late.
  const oompah = (soft, lurch) => o => { const { step, bar, t, d, low, mus, v, stage, comp } = o, off = step === 3 || step === 9, late = lurch && bar === 3 && step === 9 ? d * .55 : 0;
    if (o.hot) { if (step === 0 || step === 5 || bar % 2 && step === 8) low.forEach((m, i) => mus('brass', m, t, d * (step ? 1.3 : 2.4), [0, .08, .1, .105, .11][stage], (i - 1) * .3)); if (off && (stage > 1 || !soft)) o.chop(d * 1.6, .14); return; }
    if (off) low.forEach((m, i) => mus(comp, m + (soft || stage > 2 ? 0 : 12), t + late + i * (soft ? .012 : .006), d * (soft ? 2.6 : 1.5), (soft ? stage === 3 ? .19 : .13 : stage < 3 ? .3 : .2) * v, -.25)); if (off && !soft && stage < 3) low.forEach(m => mus('accordion', m + 12, t + late, d * 1.1, (stage < 2 ? .15 : .1) * v, .3)); if (!soft && step === 11 && bar % 2) o.chop(d * .9, .07 * v); };
  const village = soft => ({ drum, step, bar, t, hot, w, level }) => { const three = step % 3 === 0, back = step === 3 || step === 9;
    if (hot) { if (three) drum('kick', t, .42); if (back) drum('snare', t, .3, .15); if (three || step % 3 === 2) drum('ride', t, three ? .14 : .09, .3); if (step === 5 || step === 11) drum('block', t, .13, -.4, 1.1); return; }
    if (level >= 2 && step % 6 === 0) drum('kick', t, .3);
    if (soft) { if (three && !back) drum('sweep', t, .09 * w, .2); if (back) drum('brush', t, .17, .2); return; }
    if (step % 6 === 0) drum('tom', t, .16 * w, -.15, .7); if (back) drum('snare', t, .1 * w, .2, 1.1); if (step % 3 === 2) drum('hat', t, .06 * w, .3); if (bar === 3 && step === 10) drum('block2', t, .16 * w, -.35, 1.25); if (bar === 1 && step > 8) drum('snap', t, .07 * w, .4); }; // the drummer drops a stick, always in the same place
  // One, two, three: a step is a beat here, so a bar of the band is four bars of waltz.
  const waltz = o => { const b = o.step % 3, { low, mus, t, d, stage, v } = o; if (!b) { if (o.hot && o.step % 6 === 0) low.forEach((m, i) => mus('brass', m, t, d * .7, [0, .07, .08, .09, .1][stage], (i - 1) * .3)); return; } o.chop(d * (b === 1 ? .55 : .4), (b === 1 ? .25 : .18) * (o.hot ? 1.2 : stage > 2 ? v * 1.4 : v)); };
  const three = fast => ({ drum, step, t, hot, w, level }) => { const b = step % 3; if (!b) drum('kick', t, hot ? .4 : level >= 2 ? .28 : .16); else drum(hot && b === 1 ? 'snare' : 'brush', t, (hot ? .2 : .15 - b * .03) * w, .2); if (hot && b === 2 || fast) drum('hat', t, .07, .3); };
  const TUNE = {
    A: { ch: [[0, 4, 7, 12], [0, 4, 7, 10], [5, 9, 12, 17], [7, 11, 14, 17]], bass: [[0, 7, 0, 7], [0, 7, 10, 7], [5, 0, 5, 9], [7, 2, 7, 11]], tune: ['q.tq.m..h.j.', 'k..m..k.h...', 'j.mr.r..v..r', 't.r.ol..h.j.'], hot: ['q.tv.tq.mo.q', 'k.mq.mk.hk.m', 'r.vr.mr.tv.r', 't.ro.lo.rt.q'] },
    B: { ch: [[5, 9, 12, 17], [6, 9, 12, 15], [7, 12, 16, 19], [7, 11, 14, 17]], bass: [[5, 0, 5, 9], [6, 0, 6, 9], [7, 4, 7, 0], [7, 2, 5, 2]], tune: ['v..r..m..r..', 'v..s..p..m..', 'q.tq.m..h...', 'o..r..t.....'], hot: ['v.rm.rv.rm.r', 'v.sp.sv.sp.m', 't.qt.mq.to.q', 't.rt.vt.ro.l'] },
    C: { tune: ['m.oq.t..q...', 'm.k.h.k.m...', 'r.tv.r..m...', 'o.qr.o..l...'] },
    T: { ch: [[9, 12, 16, 19], [4, 8, 11, 14], [5, 9, 12, 17], [7, 11, 14, 17]], bass: [[9, 4, 9, 12], [4, 11, 4, 8], [5, 0, 5, 9], [7, 2, 7, 11]], tune: ['v..q..m..q..', 'u..q..l..o..', 'r..m..j..m..', 'l..o..r..t..'], hot: ['v.qm.qv.xv.q', 'u.qu.ox.uq.o', 'r.mr.vt.rm.r', 't.ot.rv.tr.o'] } };
  const WALTZ = { A: { ch: [[0, 4, 7, 12], [7, 11, 14, 17], [7, 11, 14, 17], [0, 4, 7, 12]], bass: [[0, 7, 4, 7], [7, 2, 7, 11], [7, 2, 5, 2], [0, 7, 4, 0]], tune: ['t..s.tq..m..', 'r..q.ro..l..', 'o..n.or..t..', 'v.tq..m.....'], hot: ['tstq.mq.tv.t', 'rqro.lo.rt.r', 'onor.tv.tr.o', 'vtqm.qt.qm..'] },
    B: { ch: [[5, 9, 12, 17], [0, 4, 7, 12], [2, 6, 9, 12], [7, 11, 14, 17]], bass: [[5, 0, 9, 0], [0, 7, 4, 7], [2, 9, 6, 9], [7, 2, 7, 5]], tune: ['v..r.vt..r..', 'q..m.qo..m..', 'o..s.vv..s..', 't..r..o..l.m'], hot: ['v.rvtrv.rm.r', 'q.mqomq.th.m', 'o.svsov.sv.s', 't.rtrot.vt.l'] } };
  const dance = { bpm: 54, hot: 62, key: 46, form: 'AABA', top: 'AABA', calm: 1.74, full: 1, wet: .24, ...WALTZ, band: { tune: 'strings', solo: 'strings', answer: 'clarinet', comp: 'piano', way: waltz, bass: 'tuba', drums: three(false), lead: 'clarinet', second: 'strings', section: 'sax', lean: .6, stab: 'brass' } };
  const theme = { bpm: 110, hot: 166, key: 51, form: 'AABACABA', top: 'TATB', calm: 1.27, full: .84, wet: .17, ...TUNE };

  /* ---------- who is on the floor ---------- */
  const guest = F => F && F.guest || {}, fresh = run => { const g = guest(run && run.floor); return g.on === false && (g.out || 0) < .3; }; // the cover has only this moment been blown: that sting stands for the alarm and the waking too
  const mum = m => m && m.side > 0 ? 'hen' : 'dame', place = (o, ...who) => { const p = who.find(q => q && num(q.x)); return p ? { ...o, x: p.x } : o; };
  const mother = (e, run) => { const t = run && run.floor && run.floor.boss && run.floor.boss.two || [], m = [e.m, e.o, e.a].find(q => q !== undefined); return typeof m === 'number' ? t[m] : m; }, mothers = run => { const b = run && run.floor && run.floor.boss; return !!b && b.id === 'mothers'; };
  let floor = null, was = {}, clock = 0, dripped = null, dripAt = 0, spun = -9; const last = {}, every = (k, secs) => clock - (last[k] ?? -99) >= secs && (last[k] = clock, true), speak = (Music, who, mood, o) => { const v = Voices.ask && Voices.ask(who, mood, o); if (v) Music.play('voice', v); };
  const whirl = () => { if (clock - spun < .5) return null; spun = clock; return 'we-whirl'; }; // being taken and being knocked about are one thing to hear

  return {
    id: 'wedding', hall: [.95, .55], floor: ['we-runner', 'we-parquet'], growl: 1.45, dog: [380, 1.3],
    early: ['we-tings', 'we-scrape', 'we-gasp', 'we-petals', 'we-stomp', 'we-twirl', 'we-ooh', 'we-heap', 'we-squeal', 'we-bulb', 'we-wind', 'we-gallop', 'we-hats', 'we-drip', 'we-dash', 'we-whirr', 'we-parp', 'we-hic', 'we-teeth', 'we-cans', 'we-skirts', 'we-pew'],
    song: { ...theme, band: { tune: 'strings', solo: 'clarinet', answer: 'clarinet', comp: 'guitar', way: oompah(true), bass: 'bass', drums: village(true), lead: 'clarinet', second: 'banjo', section: 'accordion', lean: .5, stab: 'brass' } },
    songs: {
      weddingout: { ...theme, bpm: 114, hot: 170, calm: 1.76, full: 1.48, band: { tune: 'accordion', solo: 'banjo', answer: 'clarinet', comp: 'banjo', way: oompah(false, true), bass: 'tuba', drums: village(false), lead: 'accordion', second: 'clarinet', section: 'sax', lean: .5, stab: 'brass' } },
      weddingwaltz: dance, weddingwhirl: { ...dance, bpm: 68, hot: 74, full: 1.62, band: { ...dance.band, drums: three(true), lead: 'accordion' } }
    },
    tune: (run, mode) => { const F = run && run.floor; if (!F || mode === 'stairs' || mode === 'end') return ''; if (F.show === 'waltz') return F.waltz && F.waltz.fast ? 'weddingwhirl' : 'weddingwaltz'; return guest(F).on === false ? 'weddingout' : ''; },

    soles: {
      'we-runner': i => x => { air(x, 0, .05, 900 + i * 90, 560, .9, { q: .8, curve: 4 }); air(x, .012, .06, 1900 + i * 130, 1300, .22, { q: .7, curve: 5 }); tone(x, 0, .05, 210, 130, .5, { curve: 5 }); },
      'we-parquet': i => x => { struck(x, 0, 505 + i * 38, [[1, 1, .055], [2.75, .55, .03], [5.1, .2, .015]], 1, .8); struck(x, .018, 910 + i * 60, WOOD, .22); tone(x, 0, .05, 300, 190, .3); }
    },
    bark: () => made(.36, .8, x => { for (const [t, f] of [[0, 330], [.17, 395]]) { say(x, t, .11, [[0, f], [.3, f * 1.5], [1, f * .75]], [[0, 'r'], [.35, 'a'], [1, 'uh']], 7, { rough: .4, breath: .7, size: 1.35 }); air(x, t + .1, .06, 900, 1500, .5, { q: 1.4, att: .015, curve: 2 }); } }), // a pug: two short ones, each with a snort after it

    noises: {
      'we-tings': () => made(.95, .6, x => { [0, .12, .225, .315, .39, .45].forEach((t, i) => struck(x, t, i % 2 ? 1615 : 1580, GLASS, .6 + i * .08, .5)); }), // a spoon on a glass: your attention, please
      'we-scrape': () => made(.42, .6, x => { tone(x, 0, .36, 1250, 300, .8, { shape: 2, wob: .06, wr: 31, curve: 1.6, glide: .7 }); air(x, 0, .3, 2600, 900, .35, { q: 1.6, curve: 2 }); }), // a bow falling off a fiddle
      'we-gasp': () => made(.5, .75, x => { for (const [t, f, z] of [[0, 260, 1], [.02, 370, 1.12], [.05, 190, .88], [.03, 450, 1.2]]) say(x, t, .4, [[0, f], [1, f * 1.7]], [[0, 'U'], [1, 'e']], 1.4, { breath: 1.5, att: .07, size: z, seed: f + 1 }); }),
      'we-petals': () => made(.34, .65, x => { bubble(x, 0, 700, .9, .05); for (let i = 0; i < 6; i++) air(x, .05 + i * .042, .05, 1700 - i * 90, 1100, .55 - i * .06, { att: .015, q: .8, seed: i + 4 }); }),
      'we-twirl': () => made(.75, .7, x => { for (let i = 0; i < 5; i++) air(x, [0, .2, .36, .49, .6][i], .2 - i * .02, 620 + i * 190, 1300 + i * 330, .75 + i * .06, { att: .05, q: 1.1, curve: 1.8, seed: i + 5 }); }),
      'we-skirts': () => made(.6, .6, x => { for (let i = 0; i < 3; i++) air(x, i * .17, .22, 800 + i * 80, 1500, .8 - i * .15, { att: .08, q: .6, curve: 2, seed: i + 15 }); }),
      'we-drip': () => made(.3, .6, x => { bubble(x, 0, 760, .8, .05); struck(x, .055, 2100, GLINT, .35); }),
      'we-bulb': () => made(.7, .8, x => { struck(x, 0, 1250, TIN, .5, .8); air(x, .05, .3, 3600, 1100, 1.1, { q: .5, curve: 4.5 }); bubble(x, .05, 480, .7, .06); tone(x, .07, .6, 2900, 1700, .12, { curve: 2, att: .02 }); for (let i = 0; i < 5; i++) struck(x, .3 + i * .06, 2500 + (i * 431) % 900, GLASS, .09); }),
      'we-wind': () => made(1.1, .55, x => { for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) struck(x, k * .37 + i * .045, 880 + k * 90 + i * 26, TIN, .3 + i * .05, .6); }),
      'we-ooh': () => made(1.45, .65, x => { for (const [t, f, z] of [[0, 235, 1], [.05, 311, 1.12], [.1, 185, .9]]) say(x, t, 1.33, [[0, f], [.25, f * 1.02], [1, f * 1.9]], [[0, 'u'], [.6, 'o'], [1, 'a']], 2.2, { breath: .16, att: .25, size: z, wob: .01, wr: 5, seed: f }); }),
      'we-squeal': () => made(1.1, .65, x => { const r = dice(21); for (let i = 0; i < 6; i++) { const f = 430 + r() * 260; say(x, i * .11 + r() * .04, .26, [[0, f], [.5, f * 1.5], [1, f * 1.2]], [[0, 'i'], [1, 'e']], 1.8, { breath: .2, size: 1.2, seed: i + 3 }); } for (let i = 0; i < 15; i++) struck(x, .1 + i * .062, 560 + (i * 197) % 260, WOOD, .3 + i * .02, .5); }),
      'we-heap': () => made(1.2, .85, x => { [0, .13, .24, .37, .46, .6].forEach((t, i) => { tone(x, t, .18, 400 - i * 35, 130, .7, { shape: 1, curve: 4 }); air(x, t, .12, 1200 - i * 90, 500, .8, { q: .7, curve: 3, seed: i + 2 }); }); for (let i = 0; i < 7; i++) air(x, .55 + i * .08, .08, 1500 - i * 60, 1000, .3 - i * .03, { att: .03, q: .7, seed: i + 30 }); }), // one, two, everybody; then the petals
      'we-stomp': () => made(.4, .9, x => { tone(x, 0, .2, 360, 105, 1, { shape: 1, curve: 4 }); struck(x, 0, 540, WOOD, .9, .9); for (let i = 0; i < 4; i++) struck(x, .07 + i * .045, 980 + i * 70, WOOD, .3 - i * .05, .4); }), // a heel, and the pews feeling it
      'we-gallop': () => made(.66, .8, x => { for (let i = 0; i < 6; i++) { const t = i * .1 + (i % 2) * .02; tone(x, t, .1, 330 - i % 2 * 50, 130, .7, { shape: 1, curve: 4 }); struck(x, t, 520 + i % 2 * 90, WOOD, .5, .5); air(x, t + .03, .08, 1300, 800, .3, { att: .03, q: .6, seed: i + 40 }); } }),
      'we-pew': () => made(.7, .85, x => { tone(x, 0, .16, 380, 120, .8, { shape: 1, curve: 4 }); for (let i = 0; i < 9; i++) struck(x, i * i * .006, 470 + (i * 233) % 420, WOOD, 1 - i * .08, .9); air(x, 0, .12, 1900, 900, .8, { q: .7, curve: 3 }); for (const t of [.42, .53]) struck(x, t, 610 - t * 200, WOOD, .5, .4); }),
      'we-hats': () => made(.9, .85, x => { tone(x, 0, .22, 420, 110, 1, { shape: 1, curve: 4 }); struck(x, 0, 470, [[1, 1, .18], [2.3, .5, .09]], .8, .8); tone(x, .06, .5, 210, 480, .5, { shape: 1, wob: .16, wr: 15, curve: 3 }); for (let i = 0; i < 8; i++) air(x, .22 + i * .075, .07, 1500 + (i * 311) % 600, 1000, .32 - i * .03, { att: .03, q: .8, seed: i + 50 }); }), // two hats, one place, a great many feathers
      'we-whirr': () => made(.6, .6, x => { for (const [f, v] of [[210, 1], [214, .7], [631, .3]]) tone(x, 0, .6, f, f, v, { shape: 2, curve: .01 }); for (let i = 0; i < x.length; i++) x[i] *= Math.sin(i / x.length * Math.PI) ** 2 * (.8 + .2 * Math.sin(TAU * 23 * i / SR)); }),
      'we-parp': () => made(.34, .65, x => { for (const f of [415, 523]) { tone(x, 0, .12, f, f, .6, { shape: 2, curve: 1, att: .01 }); tone(x, .15, .18, f, f * .97, .6, { shape: 2, curve: 1, att: .01 }); } }),
      'we-dash': () => made(.32, .65, x => { air(x, 0, .3, 1100, 2000, .8, { att: .08, q: .6, curve: 2 }); tone(x, .03, .07, 1150, 1500, .42, { shape: 1, att: .012, wob: .05, wr: 60, curve: 2 }); air(x, .02, .05, 800, 500, .7, { q: .8, curve: 4, seed: 9 }); }),
      'we-hic': () => made(.24, .65, x => { say(x, 0, .1, [[0, 190], [1, 420]], [[0, 'i'], [1, 'i']], 6, { breath: .5, att: .006 }); say(x, .12, .1, [[0, 150], [1, 120]], [[0, 'U'], [1, 'm']], 2, { breath: .2 }); }),
      'we-teeth': () => made(.5, .7, x => { for (let i = 0; i < 9; i++) struck(x, i * .05 + (i % 3) * .004, i % 2 ? 1720 : 1480, [[1, 1, .03], [2.1, .5, .02]], .8 - i * .05, .8); }),
      'we-cans': () => made(1.4, .7, x => { const r = dice(91); for (let i = 0; i < 20; i++) struck(x, i * .066 + r() * .03, 640 + r() * 900, TIN, .35 + r() * .4, .5); air(x, 0, 1.35, 700, 1300, .3, { att: .1, q: .9, curve: 1.2 }); })
    },
    alarm: (S, o) => buf(S, 'we-tings', o, .46, { wet: .25 }), away: S => { buf(S, 'we-cans', {}, .3, { at: .9, wet: .3 }); buf(S, 'we-squeal', {}, .12, { at: 1.7, wet: .5 }); },
    room: loop(4, (x, r) => { breeze(x, 750, .45, 12); for (let i = 0; i < 9; i++) say(x, r() * 3.5, .4 + r() * .3, [[0, 125 + r() * 170], [.5, 140 + r() * 180], [1, 115 + r() * 130]], [[0, 'uh'], [.5, i % 2 ? 'o' : 'a'], [1, 'm']], .24, { breath: .35, att: .12, seed: i + 60 }); for (const [t, f] of [[.9, 1900], [1.02, 2240], [2.75, 2050]]) struck(x, t, f, GLASS, .07); for (const t of [.25, 1.25, 2.25, 3.25]) tone(x, t, .14, 160, 95, .16, { curve: 4 }); }), // everybody else having a lovely time, two rooms away
    snore: { bestman: .74, grandpa: 1.08, bride: 1.7 },

    fx: {
      // the cover: the bow skids off the fiddle, the room breathes in, the flower lands and the brass knows
      'we-cover': (S, o) => { S.duck(.88, 1.15); buf(S, 'we-scrape', o, .5, { wet: .25 }); buf(S, 'we-petals', o, .34, { at: .04 }); buf(S, 'we-gasp', {}, .62, { at: .16, wet: .3 }); const c = S.chord[0]; S.note('brass', c, .42, .16, .32, { wet: .25 }); S.note('brass', c + 6, .42, .16, .22, { wet: .25 }); S.note('brass', c - 1, .62, .6, .36, { slide: -1, wet: .3 }); S.note('brass', c + 5, .62, .6, .24, { slide: -1, wet: .3 }); S.note('timp', c - 12, .42, .5, .4); S.note('timp', c - 13, .62, .8, .5); },
      // and back: three steps up to a warm chord, a pat on the lapel
      'we-guest': S => { S.duck(.6, 1.1); [2, 4, 5].forEach((k, i) => { S.note('clarinet', S.scale(k), i * .12, i > 1 ? .5 : .11, .26, { wet: .25 }); S.note('celesta', S.scale(k) + 12, i * .12, .5, .22, { wet: .35 }); }); S.chord.forEach((m, i) => S.note('strings', m + 12, .26, .75, .1, { wet: .4, pan: (i - 1) * .3 })); S.note('glock', S.scale(9), .42, .6, .2, { wet: .4 }); S.buf('cloth0', N.cloth(0), .3, .2); },
      'we-mend': (S, o) => S.note('celesta', S.scale([1, 2, 3][o.k || 0] ?? 3), 0, .35, .1 + (o.k || 0) * .02, { wet: .35 }), // the ring filling round your feet
      'we-eye': S => { const k = [4, 5, 3][turn('we-eye', 3)]; S.note('guitar', S.scale(k), 0, .12, .24, { wet: .2 }); S.note('guitar', S.scale(k) + 1, .1, .22, .2, { slide: .6, wet: .2 }); }, // somebody is looking
      'we-seen': (S, o) => Voices.sing(S, { who: 'wedding' + (/^(chief|dozy)$/.test(o.who) ? '-' + o.who : ''), mood: o.who === 'dozy' ? 'woke' : 'spot', vol: .9 }),
      'we-shriek': S => { S.duck(.4, .7); Voices.sing(S, { who: 'aunt', mood: 'weshriek', vol: 1, wet: .3 }); },
      // The First Dance
      'we-whirl': (S, o) => { S.duck(.35, .7); buf(S, 'we-twirl', o, .5); [0, 2, 4, 2, 4, 6, 8].forEach((k, i) => S.note('accordion', S.scale(k), i * .095, .1, .2, { wet: .2, pan: Math.sin(i * 1.4) * .5 })); },
      'we-flung': (S, o) => { buf(S, 'whoosh', o, .5, { rate: 1.15 }); S.note('clarinet', S.scale(8), 0, .34, .24, { slide: -7, wet: .2 }); S.note('timp', S.chord[0] - 12, 0, .3, .24); },
      'we-polka': S => { S.duck(.55, .75); for (let i = 0; i < 8; i++) S.hit('snare', .55 * (1 - .8 ** i) / (1 - .8 ** 8), .07 + i * .025); [0, 2, 4, 5, 7].forEach((k, i) => S.note('accordion', S.scale(k), .1 + i * .085, .08, .22, { wet: .2 })); S.chord.forEach(m => S.note('brass', m + 12, .56, .2, .18, { wet: .3 })); S.hit('crash', .56, .2, { wet: .3 }); },
      'we-melt': (S, o) => { const k = turn('we-melt', 3), r = .75 + .45 * clamp(o.ice ?? 1, 0, 1); buf(S, 'we-drip', o, .2, { rate: r * [1, 1.08, .95][k], wet: .3 }); buf(S, 'we-drip', o, .1, { at: [.21, .3, .26][k], rate: r * [.84, .92, .8][k], wet: .4 }); }, // lower as it goes
      'we-swish': (S, o) => buf(S, 'we-skirts', o, .13, { rate: .92 + turn('we-swish', 3) * .08 }),
      // the photographer
      'we-smile': (S, o) => { S.duck(.6, 1.3); buf(S, 'we-bulb', o, .5, { at: .42, wet: .25 }); S.chord.forEach((m, i) => S.note('accordion', m + 12, .5, 1.1, .1, { slide: .4, wet: .3, pan: (i - 1) * .4 })); S.note('glock', S.scale(7), .46, .4, .22, { wet: .35 }); },
      'we-wind': (S, o) => buf(S, 'we-wind', o, .2 * (o.near ?? 1), { rate: .94 + turn('we-wind', 3) * .06 }), 'we-cocked': (S, o) => { buf(S, 'click', o, .2 * (o.near ?? 1), { rate: .8 }); S.note('toy', S.scale(7), .03, .12, .1 * (o.near ?? 1), { wet: .2 }); },
      // the bouquet: a long ooh going up and up with the shadow, a flop, a stampede, a heap
      'we-toss': (S, o) => { S.duck(.4, 1.6); buf(S, 'we-ooh', o, .42, { rate: .82, wet: .25 }); for (let i = 0; i < 10; i++) S.note('xylo', S.scale(i + 1), 1.72 * (1 - .86 ** i) / (1 - .86 ** 10), .07, .15 + i * .014, { wet: .15 }); },
      'we-catch': (S, o) => { S.duck(.35, .8); buf(S, 'we-petals', o, .5, { rate: .8 }); S.note('timp', S.chord[0] - 12, 0, .4, .32); buf(S, 'we-squeal', o, .36, { at: .08, wet: .2 }); },
      'we-heap': (S, o) => { const big = clamp(.6 + (o.n ?? 3) * .13, .6, 1); S.duck(.5, .9); buf(S, 'we-heap', o, .62 * big, { wet: .2, rate: 1.24 - big * .24 }); S.note('timp', S.chord[0] - 12, .46, .7, .4 * big); S.note('accordion', S.scale(3), .62, .5, .16, { slide: -8, wet: .25 }); },
      // Speak Now. She stamps, higher each time; what comes after is low.
      'we-mothers': S => { S.duck(.65, 1.4); const c = S.chord; [[c[0] - 12, 0, -.7], [c[1] - 12, .42, .7]].forEach(([m, t, pan]) => { for (const up of [0, 12]) S.note('brass', m + up, t, .36, .26, { slide: 1, pan, wet: .3 }); S.note('tuba', m, t, .5, .36, { pan }); buf(S, 'we-stomp', {}, .5, { at: t, wet: .2 }); }); c.forEach(m => { S.note('brass', m, .86, .6, .16, { wet: .35 }); S.note('strings', m + 13, .86, .8, .06, { wet: .4 }); }); S.note('timp', c[0] - 12, .86, .9, .45); },
      'we-stamp': (S, o) => { const k = Math.min(3, o.k || 0); S.duck(.3, .35); buf(S, 'we-stomp', o, .62, { rate: 1.05 + k * .1 }); S.note('oboe', S.scale(3 + k), 0, .12, .24, { wet: .15 }); S.note('oboe', S.scale(5 + k), .1, .16, .26, { slide: 1, wet: .15 }); },
      'we-charge': (S, o) => { S.duck(.4, .6); buf(S, 'we-gallop', o, .6); S.note('brass', S.chord[0] - 12, 0, .55, .34, { slide: -3, wet: .2 }); S.note('tuba', S.chord[0] - 12, 0, .5, .3, { slide: -3 }); },
      'we-tramp': (S, o) => buf(S, 'we-stomp', o, .2 * (o.near ?? 1), { rate: (o.k ? .92 : .8) + turn('we-tramp', 3) * .06 }),
      'we-pew': (S, o) => { S.duck(.4, .5); buf(S, 'we-pew', o, .58, { wet: .25, rate: 1 + turn('we-pew', 3) * .07 }); }, 'we-thud': (S, o) => { buf(S, 'we-skirts', o, .3, { rate: .8 }); buf(S, 'thump', o, .6, { at: .05, rate: .75 }); S.note('timp', S.chord[0] - 12, .05, .3, .25); },
      'we-argue': S => { S.duck(.6, .9); buf(S, 'we-hats', {}, .74, { wet: .25 }); for (const [k, pan] of [[0, -.4], [1, .4]]) S.note('accordion', S.chord[0] + 12 + k, 0, .26, .26, { slide: -4, pan, wet: .2 }); S.note('timp', S.chord[0] - 12, 0, .7, .45); [7, 9, 6, 8].forEach((k, i) => S.note('celesta', S.scale(k), .3 + i * .1, .2, .13, { wet: .3 })); },
      // the owners: a dress and trainers, a scooter, and the punch
      'we-bride': (S, o) => { S.duck(.45, .9); buf(S, 'we-dash', o, .42, { at: .1, rate: .9 }); buf(S, 'we-skirts', o, .34, { at: .3 }); buf(S, 'we-dash', o, .46, { at: .62, rate: 1.1 }); S.note('strings', S.chord[0] + 12, 0, .8, .15, { slide: 1, wet: .3 }); S.note('strings', S.chord[1] + 12, 0, .8, .12, { slide: 2, wet: .3 }); },
      'we-dash': (S, o) => buf(S, 'we-dash', o, .3 * (o.near ?? 1), { rate: [1, 1.09, .93][turn('we-dash', 3)] }),
      'we-whirr': (S, o) => buf(S, 'we-whirr', o, .26 * (o.near ?? 1), { rate: .8 + .9 * clamp(o.k || 0, 0, 1) }), 'we-parp': (S, o) => buf(S, 'we-parp', o, .3 * (o.near ?? 1)), 'we-hic': (S, o) => buf(S, 'we-hic', o, .32 * (o.near ?? 1), { rate: [1, .9, 1.08][turn('we-hic', 3)], wet: .2 }),
      // the prizes, each with something of its own after the usual flourish
      'we-prize': (S, o) => { FX.treasure(S, o); if (o.kind === 'teeth') buf(S, 'we-teeth', o, .4, { at: .32 }); else if (o.kind === 'speech') buf(S, 'paper', o, .3, { at: .3 }); else if (o.kind === 'swan') { [9, 7, 10].forEach((k, i) => S.note('celesta', S.scale(k), .3 + i * .08, .5, .18, { wet: .5 })); buf(S, 'we-drip', o, .2, { at: .56 }); } else if (o.kind === 'ring') { S.hit('tri', .34, .26, { wet: .5, rate: 1.12 }); S.hit('tri', .5, .16, { wet: .5, rate: 1.26 }); } else buf(S, 'click', o, .3, { at: .34, rate: 1.3 }); }
    },
    spoken: ['we-seen', 'we-shriek'],

    events: {
      cover: 'we-cover', guest: 'we-guest', whirl, whirled: whirl, flung: 'we-flung', polka: 'we-polka', toss: 'we-toss', catch: 'we-catch', heap: (e, run, o) => ['we-heap', { ...o, n: num(e.n) ? e.n : 3 }], argue: 'we-argue',
      spotted: (e, run) => fresh(run) && !(e.g && e.g.dog) ? 'we-seen' : undefined,
      wake: (e, run, o) => e.o && e.o.id === 'bride' ? 'we-bride' : fresh(run) && e.o && e.o.id ? ['shout', { ...o, who: e.o.id }] : undefined, shout: e => e.o && e.o.id === 'bride' ? null : undefined, // not a word
      shriek: (e, run, o) => ['we-shriek', place(o, e.a, e)], smile: (e, run, o) => ['we-smile', place(o, e.o, run && run.floor && run.floor.folk)],
      melt: (e, run, o) => { const F = run && run.floor; if (F && F === dripped && F.t - dripAt < 12) return null; dripped = F; dripAt = F && F.t || 0; return ['we-melt', { ...o, ice: num(e.v) ? e.v : 1 }]; }, // it melts all the time, and drips now and then
      boss: e => !e.o || !e.o.id || e.o.id === 'mothers' ? 'we-mothers' : undefined, charge: (e, run, o) => ['we-charge', place(o, mother(e, run))], smash: (e, run) => mothers(run) && !e.china ? 'we-pew' : undefined, thud: (e, run, o) => mothers(run) ? ['we-thud', place(o, mother(e, run))] : undefined,
      stamp: (e, run, o) => { const m = mother(e, run), s = was.stamp, k = s && m && s.m === m && clock - s.t < 1.2 ? Math.min(3, s.k + 1) : 0; was.stamp = { m, t: clock, k }; return ['we-stamp', { ...place(o, m), k }]; },
      take: (e, run, o) => e.item && /^(swan|ring|speech|teeth|locket)$/.test(e.item.kind) ? ['we-prize', { ...o, kind: e.item.kind }] : undefined
    },

    // What has no event: eyes, the filling ring, film winding on, feet and wheels, and two mothers having it out. Says how near trouble is.
    follow(Music, run, mode, thief, dt) {
      const F = run && run.floor; if (!F) return 0; if (dt > 0 && dt < 1) clock += dt; if (F !== floor) { floor = F; was = { back: 0, owner: {}, two: {} }; } if (mode !== 'play') return 0;
      const g = guest(F), far = p => p && num(p.x) && num(p.y) ? Math.hypot(p.x - run.x, p.y - run.y) : 999, close = p => near(far(p)), at = p => ({ x: Math.round(p.x) }), list = v => Array.isArray(v) ? v.filter(p => p && num(p.x) && num(p.y)) : []; let most = 0;
      if (g.on !== false && g.eye && !was.eye && every('eye', 13)) Music.play('we-eye', at(run)); was.eye = !!g.eye;
      const back = g.on === false && num(g.back) ? Math.floor(clamp(g.back, 0, .99) * 4) : 0; if (back > was.back) { if (back === 1) was.count = every('mend', 9); if (was.count) Music.play('we-mend', { k: back - 1, x: Math.round(run.x) }); } was.back = back;
      const aunt = list(F.aunts).filter(a => !(a.shriek > 0) && !(a.dizzy > 0)).sort((a, b) => far(a) - far(b))[0]; if (aunt && far(aunt) < 150 && g.on !== false && every('aunt', 14)) speak(Music, 'aunt', 'wetut', at(aunt));
      const f = F.folk; if (f && f.id === 'photographer' && num(f.wait) && num(f.x)) { const w = f.wait, c = close(f); if (c > .1 && num(was.wait)) { if (was.wait > 5 && w <= 5 && w > 0) Music.play('we-wind', { ...at(f), near: +c.toFixed(2) }); if (was.wait > 0 && w <= 0) Music.play('we-cocked', { ...at(f), near: +c.toFixed(2) }); } was.wait = w; }
      if (F.waltz) { const c = list(F.waltz.couples).sort((a, b) => far(a) - far(b))[0]; if (c && !F.waltz.got && far(c) < 80 && every('swish', 13)) Music.play('we-swish', at(c)); }
      const s = F.stunt; if (s && s.id === 'bouquet' && (s.mode === 'warn' || s.mode === 'rush')) most = Math.max(most, close(s) * .8);
      const o = F.owner; if (o && num(o.x) && num(o.y)) { const w = was.owner, up = o.mode === 'chase' && !(o.dizzy > 0), dx = o.x - (w.x ?? o.x), dy = o.y - (w.y ?? o.y), d = Math.min(20, Math.hypot(dx, dy)), c = +(.3 + .7 * close(o)).toFixed(2), dir = Math.atan2(dy, dx); w.x = o.x; w.y = o.y;
        if (up && dt > 0 && far(o) < 260) { w.go = (w.go || 0) + d; w.v = (w.v || 0) + (d / dt - (w.v || 0)) * Math.min(1, dt * 5);
          if (o.id === 'bride' && w.go > 46) { w.go = 0; Music.play('we-dash', { ...at(o), near: c }); }
          if (o.id === 'grandpa') { if ((w.hum = (w.hum || 0) - dt) <= 0) { w.hum = .34; Music.play('we-whirr', { ...at(o), near: c, k: +clamp(w.v / 220, 0, 1).toFixed(2) }); } if (d > .3) { if (w.dir !== undefined && w.v > 35 && Math.cos(dir - w.dir) < .3 && every('parp', 13)) Music.play('we-parp', { ...at(o), near: c }); w.dir = dir; } }
          if (o.id === 'bestman' && every('hic', 13)) Music.play('we-hic', { ...at(o), near: c }); } }
      const two = mothers(run) ? list(F.boss.two) : []; let row = false;
      for (const m of two) { const who = mum(m), w = was.two[who] = was.two[who] || { mode: m.mode, go: 0, x: m.x, y: m.y }, d = Math.min(20, Math.hypot(m.x - w.x, m.y - w.y)); w.x = m.x; w.y = m.y; if (m.mode === 'wake' && w.mode !== 'wake') speak(Music, who, 'wehuff', at(m)); w.mode = m.mode; if (m.mode === 'argue') row = true;
        if (m.mode === 'charge') { most = Math.max(most, .75, close(m)); w.go += d; if (w.go > 48) { w.go = 0; Music.play('we-tramp', { ...at(m), near: +(.35 + .65 * close(m)).toFixed(2), k: who === 'hen' ? 1 : 0 }); } } else if (m.mode === 'aim') most = Math.max(most, .6); }
      if (row) { was.row = (was.row ?? .7) - dt; if (was.row <= 0) { const m = two[(was.turn = (was.turn || 0) + 1) % two.length], v = Voices.ask(mum(m), 'werow', at(m)); if (v) Music.play('voice', v); else was.turn--; was.row = v ? .3 : .05; } } else was.row = .7;
      return most;
    },

    voices: {
      cast: {
        wedding: { f: 163, z: 1.44, q: .105, v: 'eU', c: 'hm', breath: .06, span: 1.1 }, 'wedding-chief': { f: 122, z: 1.06, q: .08 }, 'wedding-dozy': { f: 123, z: .85, q: .24 },
        aunt: { f: 325, z: 1.05, q: .167, v: 'ue', c: 'dw', wob: .04, wr: 7, breath: .08, hit: ['uo9>13*1! oU10>1*2', 'hu12>3*1.8! mU2*.8'], weshriek: ['ie6>16*1.2! ia17>13*3.4!', 'hi10>17*1! ie17>11*3.6!', 'e8>16*1.6! ei16>12*2.8!'], wetut: ['du2*.6 du2*.6 _*.4 mu4>-1*1.6', 'mU0>3*1.1 wu3>-2*1.5', 'du4*.6 du1*.6 hm0>-3*1.7'] },
        bestman: { f: 143, z: 1.16, q: .262, v: 'aU', c: 'wl', wob: .03, wr: 4, breath: .1, wake: ['wa0>4*1.4 lU2*.8 a7>-2*2.4!', 'hU-1*.8 oa3>8*1.6! wU1>-5*1.8', 'la4*.8 wa4>9*1.3! Uo3>-4*2'], hit: ['oU7>-4*2.4!', 'wa8*.7! lU1>-6*2.2'] },
        grandpa: { f: 228, z: 1, q: .145, v: 'uUo', c: 'bm', trem: 9, shake: .3, breath: .16, stub: true, wake: ['mU0 bo5 mU3*.8 wo10>3*2.2!', 'bu4*.8 bu4*.8 bU9>5*1.6! mo0>-3*1.6', 'wU0>5*1.4 bo8*.8 bo8*.8 bU5>-1*1.8!'], hit: ['bu9>2*1.6! mU0', 'wo8*.7! bU3>-4*2'] },
        bride: { f: 247, z: 1.14, q: .269, v: 'a', c: 'h', breath: 3.2, rough: .5, wake: ['ha0>5*1.1 _*.35 hU3>-2*1.7', 'hU0*.6 _*.3 hU1*.6 _*.3 ha4>-1*1.7', 'he2>6*1.4 _*.25 ha2>-3*1.8'], hit: ['ha3>-3*1.6', 'hU4*.6 _*.3 hU0>-4*1.6'] }, // breath, and nothing else
        photographer: { f: 182, z: 1.08, q: .07, v: 'iae', c: 'dy', roll: .4, hello: ['di0*.8 da3*.8 i5>14*3!', 'ya2*.8 ya2*.8 ei9>12*2.8!', 'da7*.7 di4*.7 da7*.7 i9>13*2.6!'], hit: ['i11>3*1.6! da0*.8', 'ya9*.6! di5*.6 U4>-2*1.6'] },
        dame: { f: 183, z: .66, q: .213, v: 'oa', c: 'bg', wob: .02, wr: 5, roll: .35, wehuff: ['ho0>3*1.2 oa5>1*2!', 'hm-2>2*1.1 bo6>0*2.2!'], wecharge: ['ro0>9*2.6!', 'ga2>8*2.4! o8>4*1'], werow: ['bo4*.8 ga7>2*1.6!', 'go0*.8 bo5>1*1.7!', 'oa8>3*1.3! bo1*.9', 'bo2*.8 bo2*.8 oa7>3*1.2!'] }, // slow, low and certain
        hen: { f: 452, z: 1.1, q: .078, v: 'ea', c: 'dg', stub: true, rough: .06, wehuff: ['da0*.9 de4*.9 e7>12*2!', 'ge2*.8 ge2*.8 a9>6*2.4!'], wecharge: ['de0*.7 de3*.7 de6*.7 i9>13*2.6!', 'ge5*.7 ge7*.7 e10>14*2.6!'], werow: ['de4*.8 da7*.8 de4*.8 da7*.8 e9>4*1.4!', 'ge9*.8 ge7*.8 ge9*.8 ge5*.8 da3*1.1!', 'da2*.8 de5*.8 da8*.8 e11>7*2!', 'e6>10*1.3! de8*.8 de6*.8 de3*.9'] } // twice as quick and an octave up
      },
      owners: ['bestman', 'grandpa', 'bride'], folk: 'photographer',
      rules: { weshriek: [4, 1.5, 1, 1.4], wetut: [0, 12, .5, 0], wehuff: [3, 1, .9, 1.4], wecharge: [3, 1, .85, .25], werow: [3, .2, .84, 0], wewhirl: [2, 9, .75, .2] },
      lines: [['aunt', 'weshriek', 'wetut'], ['dame', 'werow', 'wecharge', 'wehuff'], ['hen', 'werow', 'wecharge', 'wehuff']],
      cue: (name, q) => {
        if (/^(grab|bag|treasure|we-prize)$/.test(name) && fresh(q.run)) return null; // nobody gloats with the whole room looking
        if (!name.startsWith('we-')) return name === 'shout' && q.boss && q.e.type === 'wake' ? q.ask(q.boss, 'wake', { x: q.x, after: .3 }) : undefined;
        if (name === 'we-seen') return q.boss ? null : q.ask(q.who, 'spot', { x: q.x, after: .32 }); if (name === 'we-shriek') return q.ask('aunt', 'weshriek', { x: q.x, after: .22 }); if (name === 'we-bride') return q.ask('bride', 'wake', { x: q.x });
        if (name === 'we-smile') return q.ask('photographer', 'hello', { x: q.x }); if (name === 'we-charge') return q.ask(mum(mother(q.e, q.run)), 'wecharge', { x: q.x }); if (name === 'we-prize') return q.ask(q.me, 'prize', { x: q.x, after: .1 }); if (name === 'we-whirl') return q.ask(q.me, 'power', { x: q.x, after: .1 }, 'wewhirl');
        return null;
      }
    }
  };
});
