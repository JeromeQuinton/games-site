// The music, and the desk every sound goes through. One tune for each building, played by a small 1930s dance band that fills up as trouble builds. band.js makes the instruments, effects.js the effects.
(function (root) {
  'use strict';
  const { SR, hz, clamp, INST, KIT, dice } = Band;
  /* Bars have twelve steps, three to a beat, so everything swings. Notes count up from the key note.
     Each tune is four-bar sections in the order of `form`: ch is chords [bass, ...notes], bass one note a beat, tune the quiet melody and hot the chase melody, one letter a step (a = the key note, m an octave up, A follows z).
     T is the building's own top floor, and `top` the order there. The band also grows with the climb: a trio on floors 1 to 3, a second player answering on 4 to 6, the whole band on 7 to 9, a step higher each time.
     band: who plays the tune, who doubles it, who takes over for section C, who plays chords and in what pattern, the bass, the drums, and who leads a chase, and the section that joins near the top. */
  const SONGS = {
    // Grand Hotel: the lobby band after midnight.
    hotel: { bpm: 122, hot: 168, key: 57, minor: true, top: 'TATB', form: 'AABACCBA', low: 1.2, calm: 1.05, wet: .16, band: { tune: 'vibes', solo: 'clarinet', answer: 'mute', comp: 'piano', way: 'charleston', bass: 'bass', drums: 'brush', lead: 'mute', second: 'clarinet', section: 'sax', stab: 'brass' },
      A: { ch: [[0, 3, 7, 10], [0, 3, 7, 10], [5, 8, 12, 15], [7, 11, 14, 17]], bass: [[0, 3, 7, 9], [12, 10, 7, 3], [5, 8, 12, 9], [7, 5, 4, 2]], tune: ['....a.d..c..', 'a..........a', '....f.h..f..', 'h.....f..c..'], hot: ['a..d..h.gh..', 'k..h..g.dc..', 'f..i..m.ki..', 'l..k..h.f.e.'] },
      T: { ch: [[0, 3, 7, 12], [5, 8, 12, 15], [8, 12, 15, 19], [7, 11, 14, 17]], bass: [[0, 0, 7, 5], [5, 5, 8, 12], [8, 8, 3, 8], [7, 7, 2, -1]], tune: ['m..h..p..t..', 'r.....p..m..', 'p..r..t..w..', 't.....r..l..'], hot: ['m.op.t..pt..', 'r.tu.r..up..', 't.wt.p..mp..', 't.ro.l..no..'] },
      B: { ch: [[8, 12, 15, 18], [3, 7, 10, 14], [2, 5, 8, 12], [7, 11, 14, 17]], bass: [[8, 12, 15, 12], [3, 7, 10, 7], [2, 5, 8, 5], [7, 11, 14, 11]], tune: ['p....o.m....', 'o....m.k....', 'm..k..i..f..', 'h.....l..o..'], hot: ['p.sp.m..po..', 'o.rv.r..om..', 'r.ur.o..mi..', 't.xt.r..ol..'] },
      C: { tune: ['m.pr.s..rp..', 'o.mk.h..k...', 'm.or.p..mi..', 't.ro.l..o...'] } },
    // Night Museum: old bones, older curses.
    museum: { bpm: 100, hot: 156, key: 53, minor: true, top: 'TATB', form: 'AABACABA', low: 1.15, calm: 1, wet: .34, band: { tune: 'celesta', solo: 'ghost', answer: 'oboe', comp: 'guitar', way: 'roll', bass: 'bass', drums: 'bones', lead: 'xylo', second: 'oboe', section: 'strings', stab: 'brass' },
      A: { ch: [[0, 3, 7, 12], [1, 5, 8, 13], [0, 3, 7, 15], [6, 10, 13, 18]], bass: [[0, 0, 7, 0], [1, 1, 8, 1], [0, 0, 3, 0], [6, 6, 1, 6]], tune: ['m..h..d..h..', 'n.....i.....', 'm..p..o..m..', 's.....n..g..'], hot: ['m..p..m.op..', 'n..i..n.pq..', 'm..h..k.mp..', 's..q..n.k.g.'] },
      T: { ch: [[0, 3, 7, 12], [8, 12, 15, 20], [1, 5, 8, 13], [7, 11, 14, 17]], bass: [[0, 0, 0, 7], [8, 8, 8, 3], [1, 1, 1, 8], [7, 7, 7, 2]], tune: ['m.....p..h..', 'u.....p..m..', 'r.....u..p..', 't.....r..l..'], hot: ['m.hm.p..tp..', 'u.pu.m..pu..', 'r.pr.u..rn..', 't.or.l..ot..'] },
      B: { ch: [[5, 8, 12, 15], [1, 5, 8, 13], [11, 14, 17, 20], [7, 11, 14, 17]], bass: [[5, 5, 12, 5], [1, 1, 8, 1], [11, 11, 5, 11], [7, 7, 2, 7]], tune: ['r..p..m..p..', 'n..p..r..q..', 'l..o..r..u..', 't..r..o..l..'], hot: ['r.pr.t..ur..', 'n.pr.u..rp..', 'l.or.u..xu..', 't.sr.o..rl..'] },
      C: { tune: ['m...........', 'n.......p...', 'p.......o...', 's.....n.....'] } },
    // Toy Factory: a ragtime machine that never switches off.
    factory: { bpm: 132, hot: 176, key: 60, top: 'TATB', form: 'AABACABA', low: 1.35, calm: 1.65, full: 1.12, wet: .12, band: { tune: 'toy', solo: 'xylo', answer: 'clarinet', comp: 'banjo', way: 'stride', bass: 'tuba', drums: 'clockwork', lead: 'clarinet', second: 'glock', section: 'clarinet', lean: .6, stab: 'brass' },
      A: { ch: [[0, 4, 7, 12], [9, 12, 16, 19], [5, 9, 12, 17], [7, 11, 14, 17]], bass: [[0, 7, 0, 7], [9, 4, 9, 4], [5, 0, 5, 9], [7, 2, 7, 11]], tune: ['m.e.h.m.q.h.', 'j...m...q...', 'r.q.m.j.m.r.', 't...r..q.o..'], hot: ['m.mq.qt.tq..', 'y.xv.tq.qm..', 'r.rv.vy.yv..', 'x.vt.rq.oh..'] },
      T: { ch: [[0, 4, 7, 12], [2, 6, 9, 12], [5, 8, 12, 15], [7, 11, 14, 17]], bass: [[0, 7, 4, 7], [2, 9, 6, 9], [5, 12, 8, 12], [7, 2, 7, 11]], tune: ['m.q.t.y.t.q.', 's.v.y.v.s.o.', 'u.r.m.r.u.y.', 'x.t.r.t.v.x.'], hot: ['t.qt.y..vt..', 'v.sv.y..vs..', 'u.ru.y..ur..', 'x.vt.r..tv..'] },
      B: { ch: [[4, 8, 11, 14], [9, 12, 16, 19], [2, 6, 9, 12], [7, 11, 14, 17]], bass: [[4, 11, 4, 8], [9, 4, 9, 4], [2, 9, 2, 6], [7, 2, 7, 11]], tune: ['q.u.x.A.x.u.', 'v...y...v...', 's.v.y.v.s.o.', 't..x..A..t..'], hot: ['q.uq.u..xu..', 'v.tv.y..vt..', 's.vs.v..yv..', 'x.vt.r..ol..'] },
      C: { tune: ['t.q.m.q.t.y.', 'v.t.q.m.j...', 'r.v.y.v.r.m.', 't.r.o.l.h...'] } },
    // Moonlight Liner: dancing on a deck that won't keep still.
    ship: { bpm: 118, hot: 172, key: 55, minor: true, top: 'TATB', form: 'AABACCBA', calm: 1.15, wet: .14, band: { tune: 'accordion', solo: 'clarinet', answer: 'mute', comp: 'guitar', way: 'rumba', bass: 'bass', drums: 'rumba', lead: 'accordion', second: 'mute', section: 'sax', lean: .5, stab: 'brass' },
      A: { ch: [[0, 3, 7, 12], [-2, 5, 10, 14], [0, 3, 7, 15], [7, 10, 14, 17]], bass: [[0, 7, 3, 7], [-2, 5, 2, 5], [0, 3, 7, 3], [7, 5, 3, 2]], tune: ['h..m.m.o.p..', 'k..o.m.k.h..', 'h..m.m.o.p.r', 't.r.p.o.k...'], hot: ['m.mp.ot.tp..', 'k.ko.mr.ro..', 'm.mp.ot.tw..', 'v.tr.po.oh..'] },
      T: { ch: [[0, 3, 7, 12], [8, 12, 15, 20], [5, 8, 12, 15], [7, 11, 14, 17]], bass: [[0, 7, 0, 3], [8, 3, 8, 12], [5, 12, 5, 8], [7, 2, 7, 11]], tune: ['m..p..t..p..', 'u..t..p..m..', 'r..p..m..i..', 'l..o..t..r..'], hot: ['m.pt.p..mo..', 'u.tp.m..pt..', 'r.up.r..pm..', 't.ro.l..or..'] },
      B: { ch: [[3, 7, 10, 15], [-2, 5, 10, 14], [5, 8, 12, 17], [7, 11, 14, 17]], bass: [[3, 7, 10, 7], [-2, 2, 5, 2], [5, 8, 12, 8], [7, 5, 2, -1]], tune: ['p..o..m..k..', 'o..m..k..f..', 'm..p..r..p..', 'o.....l.....'], hot: ['p.rt.r..pm..', 'r.ok.o..rt..', 'r.tu.r..pm..', 't.vt.r..ol..'] },
      C: { tune: ['h.mp.t..p...', 'r.pr.o..k...', 't.rp.m..h...', 't.ro.k..h...'] } },
    // Royal Theatre: at 120 a phrase lasts exactly three bars, six seconds, and the rule's two silent seconds are the fourth bar. The phrases take turns: A asks a question, B answers it. In a chase the six seconds are four bars.
    theatre: { bpm: 120, hot: 160, key: 58, top: 'TATB', form: 'ABAB', steady: true, calm: 0.82, full: .95, wet: .2, band: { tune: 'clarinet', solo: 'clarinet', answer: 'mute', comp: 'piano', way: 'stride', bass: 'bass', drums: 'tap', lead: 'mute', second: 'sax', section: 'brass', stab: 'brass' },
      A: { ch: [[0, 4, 9, 12], [9, 13, 16, 19], [2, 5, 9, 14], [7, 11, 14, 17]], bass: [[0, 4, 7, 4], [9, 7, 4, 1], [2, 5, 9, 5], [7, 5, 2, 11]], tune: ['m.mq.t..v.t.', 'v..t..q.n...', 'o.or.v..y.v.', 'x.v.t.r.o...'], hot: ['t.tv.ty.yv..', 'z.yv.tv.qn..', 'v.vy.vA.yv..', 'x.xv.tr.ot..'] },
      T: { ch: [[0, 4, 7, 12], [4, 8, 11, 14], [9, 12, 16, 19], [2, 6, 9, 12]], bass: [[0, 4, 7, 4], [4, 8, 11, 8], [9, 4, 9, 12], [2, 6, 9, 6]], tune: ['m..q..t..q..', 'u..x..u..q..', 'v..x..y..v..', 's..u..v..o..'], hot: ['t.tv.y..vt..', 'u.xu.q..ux..', 'y.xv.t..qt..', 's.vs.o..su..'] },
      B: { ch: [[2, 5, 9, 14], [7, 11, 14, 17], [0, 4, 7, 12], [0, 4, 9, 12]], bass: [[2, 5, 9, 12], [7, 11, 14, 11], [0, 7, 0, 0], [0, 4, 7, 9]], tune: ['v.ut.r..o...', 'r.tv.x..A...', 'y..v..y.....', 'y...........'], hot: ['v.yv.u..vr..', 'x.Ax.v..tr..', 'y.vy.t..vq..', 'y..y..y.....'] } },
    // The title: a tune that climbs the stairs one step at a time. The hideout, the stairwell bell and the getaway all borrow it.
    // The lift's odd rooms: a short tune each. The building you were robbing still lends its floors and dogs.
    pinball: { odd: true, bpm: 138, hot: 178, key: 60, top: 'AABA', form: 'AABA', calm: 2.1, full: 1.8, wet: .16, band: { tune: 'xylo', solo: 'vibes', answer: 'clarinet', comp: 'banjo', way: 'stride', bass: 'tuba', drums: 'clockwork', lead: 'xylo', second: 'clarinet', section: 'sax', lean: .6, stab: 'brass' },
      A: { ch: [[0, 4, 7, 12], [9, 12, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]], bass: [[0, 7, 0, 4], [9, 4, 9, 12], [2, 9, 5, 9], [7, 2, 7, 11]], tune: ['m.q.t.y.t.q.', 'v.y.q.v.y.q.', 'o.r.v.y.v.r.', 't.x.A.x.r.o.'], hot: ['mqty.tqt.qt.', 'vyqv.yqv.yq.', 'orvy.vrv.rv.', 'txAx.rtx.rt.'] },
      B: { ch: [[5, 9, 12, 16], [0, 4, 7, 12], [2, 6, 9, 12], [7, 11, 14, 17]], bass: [[5, 0, 5, 9], [0, 7, 0, 4], [2, 9, 2, 6], [7, 2, 7, 11]], tune: ['r.....v.y...', 't.....q.m...', 's..v..y..v..', 't..r..o..l..'], hot: ['rvyv.rvy.vr.', 'tqmq.tqm.qt.', 'svyv.svy.vs.', 'trol.trx.ro.'] } },
    puppies: { odd: true, bpm: 126, hot: 172, key: 53, top: 'AABA', form: 'AABA', calm: 1.05, full: 0.75, wet: .12, band: { tune: 'toy', solo: 'clarinet', answer: 'clarinet', comp: 'banjo', way: 'stride', bass: 'bass', drums: 'brush', lead: 'clarinet', second: 'glock', section: 'clarinet', lean: .6, stab: 'brass' },
      A: { ch: [[0, 4, 7, 12], [5, 9, 12, 16], [0, 4, 7, 12], [7, 11, 14, 17]], bass: [[0, 7, 0, 4], [5, 0, 5, 9], [0, 7, 0, 4], [7, 2, 7, 11]], tune: ['q.t.q.m...t.', 'r.v.r.m...v.', 'q.t.q.m.o.q.', 'o...l...h...'], hot: ['qtqm.qtq.mt.', 'rvrm.rvr.mv.', 'qtqm.qmo.qt.', 'otxt.olo.th.'] },
      B: { ch: [[9, 12, 16, 19], [2, 6, 9, 12], [7, 11, 14, 17], [0, 4, 7, 12]], bass: [[9, 4, 9, 12], [2, 9, 2, 6], [7, 2, 7, 11], [0, 7, 4, 0]], tune: ['v..q..m..q..', 's..o..v..o..', 't.x.t.r.o.l.', 'm...t...m...'], hot: ['vyvq.vyv.qm.', 'svso.svs.yv.', 'txto.txt.rl.', 'mqty.tqt.mm.'] } },
    party: { odd: true, bpm: 128, hot: 172, key: 58, top: 'AABA', form: 'AABA', calm: .9, full: 0.97, wet: .2, band: { tune: 'sax', solo: 'accordion', answer: 'mute', comp: 'piano', way: 'rumba', bass: 'bass', drums: 'rumba', lead: 'mute', second: 'sax', section: 'accordion', lean: .6, stab: 'brass' },
      A: { ch: [[0, 4, 7, 12], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], bass: [[0, 7, 0, 4], [9, 4, 9, 12], [5, 0, 5, 9], [7, 2, 7, 11]], tune: ['..q.q..t.q..', '..q.q..v.q..', '..r.r..v.y..', 't.r.o.l.o.r.'], hot: ['q.qt.q..ty..', 'q.qv.q..vy..', 'r.rv.r..yv..', 't.tx.t..rx..'] },
      B: { ch: [[5, 9, 12, 16], [0, 4, 7, 12], [2, 6, 9, 12], [7, 11, 14, 17]], bass: [[5, 0, 5, 9], [0, 7, 0, 4], [2, 9, 2, 6], [7, 2, 7, 11]], tune: ['y..v..r..v..', 'y..t..q..t..', 'v.s.o.s.v.y.', 'x.....t.....'], hot: ['yvrv.y..vr..', 'ytqt.y..tq..', 'vsos.v..yv..', 'xtrt.x..rt..'] } },
    giant: { odd: true, bpm: 84, hot: 146, key: 55, top: 'AABA', form: 'AABA', calm: 1.75, full: 1.3, wet: .32, band: { tune: 'celesta', solo: 'vibes', answer: 'oboe', comp: 'guitar', way: 'ballad', bass: 'tuba', drums: 'brush', lead: 'oboe', second: 'celesta', section: 'strings', lean: .7, stab: 'brass' },
      A: { ch: [[0, 4, 7, 12], [5, 9, 12, 16], [0, 4, 7, 12], [7, 11, 14, 17]], bass: [[0, 0, 7, 4], [5, 5, 0, 9], [0, 0, 7, 4], [7, 7, 2, 11]], tune: ['q.....t..q..', 'r.....m.....', 'q.....t..y..', 'x.....t.....'], hot: ['q.tq.m..qt..', 'r.vr.m..rv..', 'q.tq.y..tq..', 'x.tx.r..to..'] },
      B: { ch: [[9, 12, 16, 19], [4, 7, 11, 14], [5, 9, 12, 16], [7, 11, 14, 17]], bass: [[9, 9, 4, 12], [4, 4, 11, 7], [5, 5, 0, 9], [7, 7, 2, 11]], tune: ['v.....y..v..', 't.....x..t..', 'r.....v..r..', 't.....o.....'], hot: ['v.yv.q..vy..', 't.xt.q..tx..', 'r.vr.m..rv..', 't.xt.r..ot..'] } },
    ice: { odd: true, bpm: 108, hot: 164, key: 60, top: 'AABA', form: 'AABA', calm: .95, full: 0.8, wet: .36, band: { tune: 'celesta', solo: 'vibes', answer: 'vibes', comp: 'guitar', way: 'roll', bass: 'bass', drums: 'brush', lead: 'clarinet', second: 'glock', section: 'strings', lean: .7, stab: 'brass' },
      A: { ch: [[0, 4, 7, 12], [7, 11, 14, 17], [9, 12, 16, 19], [5, 9, 12, 16]], bass: [[0, 7, 4, 7], [7, 2, 11, 2], [9, 4, 12, 4], [5, 0, 9, 0]], tune: ['t..q..m..q..', 'x..t..o..t..', 'y..v..q..v..', 'v..r..m.....'], hot: ['t.qt.m..qt..', 'x.tx.o..tx..', 'y.vy.q..vy..', 'v.rv.m..rv..'] },
      B: { ch: [[2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 12], [7, 11, 14, 17]], bass: [[2, 9, 5, 9], [7, 2, 11, 2], [0, 7, 4, 7], [7, 2, 7, 11]], tune: ['r.v.y.v.r.v.', 't.x.A.x.t.x.', 't.q.m.q.t.y.', 'x.....r.....'], hot: ['rvyv.r..vy..', 'txAx.t..xA..', 'tqmq.t..yt..', 'xtrt.x..rx..'] } },
    contest: { odd: true, bpm: 120, hot: 170, key: 58, top: 'AABA', form: 'AABA', calm: .83, full: 0.8, wet: .18, band: { tune: 'clarinet', solo: 'mute', answer: 'clarinet', comp: 'piano', way: 'stride', bass: 'bass', drums: 'tap', lead: 'clarinet', second: 'mute', section: 'clarinet', lean: .6, stab: 'brass' }, // every phrase turns up twice, dressed the same
      A: { ch: [[0, 4, 7, 12], [0, 4, 7, 12], [7, 11, 14, 17], [7, 11, 14, 17]], bass: [[0, 7, 4, 7], [0, 7, 4, 7], [7, 2, 11, 2], [7, 2, 11, 2]], tune: ['q.t.y.t.....', 'q.t.y.t.....', 'r.t.x.t.....', 'r.t.x.t.....'], hot: ['qtyt.qtyt.q.', 'qtyt.qtyt.q.', 'rtxt.rtxt.r.', 'rtxt.rtxt.r.'] },
      B: { ch: [[5, 9, 12, 16], [5, 9, 12, 16], [2, 6, 9, 12], [7, 11, 14, 17]], bass: [[5, 0, 9, 0], [5, 0, 9, 0], [2, 9, 6, 9], [7, 2, 7, 11]], tune: ['v.r.v.y.....', 'v.r.v.y.....', 's.v.y.v.....', 'x.t.r.o.....'], hot: ['vrvy.vrvy.v.', 'vrvy.vrvy.v.', 'svyv.svyv.s.', 'xtro.xtro.l.'] } },
    title: { bpm: 96, hot: 150, key: 57, minor: true, form: 'AABA', wet: .28, band: { tune: 'mute', solo: 'vibes', answer: 'clarinet', comp: 'piano', way: 'ballad', bass: 'bass', drums: 'brush', lead: 'mute', second: 'clarinet', stab: 'brass' },
      A: { ch: [[0, 3, 7, 14], [8, 12, 15, 19], [5, 8, 12, 15], [7, 11, 14, 17]], bass: [[0, 0, 7, 3], [8, 8, 3, 8], [5, 5, 8, 5], [7, 7, 5, 2]], tune: ['a.cd.f..h...', 'h.....i..m..', 'f.hi.k..m...', 'o.....n..l..'] },
      B: { ch: [[3, 7, 10, 14], [-2, 5, 10, 14], [5, 8, 12, 15], [7, 11, 14, 17]], bass: [[3, 3, 10, 7], [-2, -2, 5, 2], [5, 5, 8, 5], [7, 7, 5, 2]], tune: ['k.mo.p..r...', 'r.....o..m..', 'm.op.r..u...', 't.....r..o..'] } },
    den: { bpm: 88, hot: 150, key: 53, form: 'AABACCBA', calm: 1.3, wet: .12, band: { tune: 'piano', solo: 'clarinet', answer: 'clarinet', comp: 'guitar', way: 'ballad', bass: 'bass', drums: 'brush', lead: 'clarinet', second: 'piano', stab: 'brass' },
      A: { ch: [[0, 4, 7, 14], [9, 12, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]], bass: [[0, 0, 7, 4], [9, 9, 4, 9], [2, 2, 9, 5], [7, 7, 2, 11]], tune: ['a.ce.f..h...', 'j....h..e...', 'c.ef.h..j...', 'h....f..c...'] },
      B: { ch: [[5, 9, 12, 16], [0, 4, 7, 14], [2, 6, 9, 12], [7, 11, 14, 17]], bass: [[5, 5, 9, 5], [0, 0, 7, 4], [2, 2, 6, 9], [7, 7, 5, 2]], tune: ['f.hj.m..o...', 'q....o..m...', 'm..k..j..g..', 'h....l..o...'] },
      C: { tune: ['q.oq.t..q...', 't....q..m...', 'r.qr.t..v...', 't....r..o...'] } },
    // The getaway: the stairs tune at a gallop, all the way home.
    away: { bpm: 140, hot: 184, key: 60, form: 'ABAB', full: 1.12, wet: .14, band: { tune: 'clarinet', solo: 'clarinet', answer: 'mute', comp: 'banjo', way: 'stride', bass: 'tuba', drums: 'brush', lead: 'clarinet', second: 'mute', stab: 'brass' },
      A: { ch: [[0, 4, 7, 12], [1, 4, 7, 10], [2, 5, 9, 12], [7, 11, 14, 17]], bass: [[0, 7, 0, 7], [1, 7, 1, 7], [2, 9, 2, 9], [7, 2, 7, 11]], tune: ['m.oq.r..t...', 't.qt.n..q...', 'v.tr.o..rt..', 'x.vt.r..qo..'], hot: ['m.oq.r..t..q', 't.qt.n..q...', 'v.tr.o..rt..', 'x.vt.r..qo..'] },
      B: { ch: [[5, 9, 12, 16], [5, 8, 12, 15], [0, 4, 7, 12], [7, 11, 14, 17]], bass: [[5, 0, 5, 9], [5, 0, 5, 8], [0, 7, 0, 4], [7, 2, 7, 11]], tune: ['y.vy.A..yv..', 'u.yu.y..Ay..', 't.qt.y..tq..', 'r.tv.x..A...'], hot: ['y.vy.A..yv..', 'u.yu.y..Ay..', 't.qt.y..tq..', 'r.tv.x..A...'] } }
  };
  const num = c => c === '.' || !c ? null : c >= 'a' ? c.charCodeAt(0) - 97 : c.charCodeAt(0) - 39;
  const part = (S, letter, what) => S[letter] && S[letter][what] || S.A[what];
  // How long each building rings, in seconds, and how bright.
  const HALLS = { pinball: [.7, .8], puppies: [.6, .6], party: [.9, .6], giant: [2, .35], ice: [1.8, .8], contest: [1, .6], hotel: [.7, .5], museum: [1.7, .35], factory: [.6, .7], ship: [.45, .6], theatre: [1.1, .5], title: [1.1, .5], den: [.4, .4], away: [.5, .7] };

  /* ---------- finished recordings, shared by every player. A helper thread makes them where the browser allows one, so play never stutters. ---------- */
  const store = {}, asked = {}, line = []; let helper;
  const keep = (id, r) => { if (r.x.y) r = { x: r.x, y: r.x.y }; /* a noise made for two ears */ const b = new AudioBuffer({ length: r.x.length, sampleRate: r.rate || SR, numberOfChannels: r.y ? 2 : 1 }); b.copyToChannel(r.x, 0); if (r.y) b.copyToChannel(r.y, 1); return store[id] = { b, loop: r.loop, f: r.f }; };
  // The ring of a building, left and right, at the loudspeaker's own rate.
  const echo = (secs, bright, rate, dice) => { const len = Math.floor(secs * rate), [x, y] = [0, 1].map(c => { const d = new Float32Array(len), r = dice(3 + c); let z = 0, e = 0; for (let i = 0; i < len; i++) { const u = i / len; z += (bright * (1 - u * .7)) * ((r() * 2 - 1) - z); d[i] = i < rate * .009 ? 0 : z * (1 - u) ** 2 * Math.exp(-3 * u); e += d[i] * d[i]; } const k = 1 / Math.sqrt(e); for (let i = 0; i < len; i++) d[i] *= k; return d; }); return { x, y, rate }; };
  // One recording by name: 'piano:57' a note, 'kick' a drum, 'room ship' the sound of the place, 'hall ship 48000' its ring. The helper runs this same function.
  const make = id => { const [what, p, rate] = id.split(' '), [k, m] = id.split(':'); if (what === 'hall') return echo(...HALLS[p], +rate, dice); if (what === 'room') return { x: Effects.ROOMS[p]() }; if (!(m ? INST[k] : KIT[k])) return { x: new Float32Array(32) }; return m ? INST[k].make(hz(+m)) : { x: KIT[k]() }; };
  // The helper's own list. What is asked for by name goes in front, all in one message; the effects made ahead wait behind.
  const work = () => { const jobs = [], done = {}, next = new MessageChannel(); let busy = false; next.port1.onmessage = () => { let j; do j = jobs.shift(); while (j && done[j[0]]); if (!j) { busy = false; return; } done[j[0]] = 1; let r = j[1](); if (r.x.y) r = { x: r.x, y: r.x.y }; postMessage({ id: j[0], r }, r.y ? [r.x.buffer, r.y.buffer] : [r.x.buffer]); next.port2.postMessage(0); };
    onmessage = e => { if (Array.isArray(e.data)) jobs.unshift(...e.data.map(id => [id, () => make(id)])); else jobs.push(...Effects.needs(e.data.p, e.data.thief).map(([k, f]) => ['fx ' + k, () => ({ x: f() })])); if (!busy) { busy = true; next.port2.postMessage(0); } }; };
  function ask(ids, again) {
    ids = ids.filter(id => !store[id] && (again || !asked[id]) && (/[: ]/.test(id) || KIT[id])); if (!ids.length) return; for (const id of ids) asked[id] = 1;
    if (helper === undefined) { helper = null; try { const src = `(${Band.source})(self);${root.Voices ? `(${Voices.source})(self);` : ''}(${Effects.source})(self);${(Effects.joined || []).map(f => `Effects.join(${f});`).join('')}const{INST,KIT,hz,dice}=Band,HALLS=${JSON.stringify(HALLS)},echo=${echo},make=${make};(${work})()`, w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); w.onmessage = e => { if (!store[e.data.id]) keep(e.data.id, e.data.r); }; w.onerror = () => { helper = null; for (const k in warmed) delete warmed[k]; for (const id in asked) if (!store[id] && !line.includes(id)) line[/^(hall|room) /.test(id) ? 'unshift' : 'push'](id); }; helper = w; } catch { helper = null; } }
    if (helper) helper.postMessage(ids); else line.unshift(...ids); // the newest wish first
  }
  // The effects this building and thief will need, made ahead of time. Without a helper they are made one at a time between beats.
  const warmed = {}, warm = (p, thief) => { const k = p + thief; if (warmed[k] || !Effects.needs || !SONGS[p]) return; warmed[k] = 1; if (helper) helper.postMessage({ p, thief }); else for (const [key, f] of Effects.needs(p, thief)) line.push([key, f]); };
  const askBand = name => { const B = SONGS[name].band, at = k => INST[k].at.map(m => k + ':' + m); ask([...new Set([...(Effects.ROOMS && Effects.ROOMS[name] ? ['room ' + name] : []), 'kick', 'snare', 'brush', 'ride', 'hat', 'crash', 'snap', 'choke', 'block', 'block2', 'shoe', ...['tune', 'solo', 'answer', 'comp', 'bass', 'lead', 'second', 'stab'].flatMap(k => at(B[k])), ...at('strings'), ...at('timp')])], true); };
  const nearest = (k, m) => INST[k].at.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a);

  /* ---------- a player: the live one, and one for each tape a test records ---------- */
  function player(ctx, tape) {
    const rise = () => [0, 0, 1, 2, 1][stage]; let t0 = 0, song = 'hotel', host = 'hotel', want = 1, level = 1, near = 0, stage = 2, set0 = -1, still = false, cued = false, given = false, thin = 0, left0 = -1, phrase = 0, next = 0, n = 0, lift = 0, since = 0, room = null, roomAt = 0, wait = 0, busy = {}, hold = [], chord = [57, 60, 64], led = null, soon = [], plan = [], mark;
    const rand = tape ? dice(7) : Math.random, now = () => tape ? t0 : ctx.currentTime, node = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    const squash = ctx.createDynamicsCompressor(); squash.threshold.value = -13; squash.ratio.value = 5; squash.attack.value = .004; squash.release.value = .18; const edge = ctx.createWaveShaper(), curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1, a = Math.abs(x) * 1.6; curve[i] = Math.sign(x) * (a < .7 ? a : .7 + .26 * Math.tanh((a - .7) / .26)); } edge.curve = curve; const half = ctx.createGain(); half.gain.value = 1 / 1.6; squash.connect(half).connect(edge).connect(ctx.destination); // rounds off the sharpest peaks
    const out = node(tape || on ? .85 : 0, squash), fx = node(1, out), lull = node(1, out), dip = node(1, lull), gate = node(1, dip), lid = ctx.createBiquadFilter(); lid.type = 'lowpass'; lid.frequency.value = 3000; lid.Q.value = .4; lid.connect(gate); const bus = node(.9, lid), tense = node(0, bus), hall = ctx.createConvolver(), hall2 = ctx.createConvolver(), send = node(.15, hall), send2 = node(1, hall2), air = node(0, gate); hall.normalize = hall2.normalize = false; bus.connect(send); const echo = [node(1, fx), node(1, gate)]; hall.connect(echo[1]); hall2.connect(echo[0]);
    const pans = {}, pan = (v, to, name) => { v = Math.round(clamp(v || 0, -1, 1) * 6) / 6; if (!v || !ctx.createStereoPanner) return to; const k = name + v; if (!pans[k]) { pans[k] = ctx.createStereoPanner(); pans[k].pan.value = v; pans[k].connect(to); } return pans[k]; };
    // Hanging a building's ring on the two echoes is the dearest thing the sound asks of a page, so the live player does it in steps, one a beat: its ring from the helper, then one echo at a time. A tape does it all together.
    // The touch that starts the sound mostly leaves the title at once, for the building on show, so for four beats the title borrows that one's ring.
    const ring = p => `hall ${p} ${ctx.sampleRate}`, hang = (h, p, r) => { h.buffer = r.b; if (h === hall) send.gain.value = SONGS[p].wet * 1.6; }, walls = () => { const r = get(ring(song)); hang(hall2, song, r); hang(hall, song, r); }; let stood = '', stay = 0, wish = '', hung = ['', ''], late = null, sinks = -1;
    function fit() { // true when it has done a beat's worth
      if (stood !== song) { stood = song; stay = song === 'title' && !hung[0] ? 4 : 0; } const p = stay > 0 ? shown() : song, id = ring(p), i = hung.findIndex(q => q !== p); if (stay > 0) stay--; if (sinks >= 0 && i !== sinks) { echo[sinks].gain.setTargetAtTime(1, now(), .005); sinks = -1; }
      if (late && (store['room ' + late[2]] || store['fx room-' + late[2]])) { me.room(late[0], late[1]); return true; } if (i < 0) return false; if (!store[id]) { if (wish !== id) ask([wish = id], true); return false; } if (hung[i] && sinks < 0) { sinks = i; echo[i].gain.setTargetAtTime(0, now(), .008); return true; } /* the old ring fades for a beat first: cut off short, it clicks */ hang(i ? hall : hall2, p, store[id]); hung[i] = p; if (sinks >= 0) echo[i].gain.setTargetAtTime(1, now() + .01, .005); sinks = -1; return true;
    }
    const get = id => store[id] || (tape ? keep(id, make(id)) : (ask([id]), null));
    function voice(b, t, vol, { to = fx, tag = 'f', rate = 1, wet = 0, len = 0, loop = null, slide = 0, att = 0, rel = .05 } = {}, p = 0) {
      const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; s.playbackRate.setValueAtTime(rate, t); if (slide && len) s.playbackRate.exponentialRampToValueAtTime(rate * 2 ** (slide / 12), t + len);
      if (att) { a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol, t + att); } else a.gain.setValueAtTime(vol, t);
      if (loop) { s.loop = true; s.loopStart = loop[0]; s.loopEnd = loop[1]; } s.connect(a); a.connect(pan(p, to, tag)); if (wet) { const w = node(wet, send2); a.connect(w); }
      s.start(t); if (len) { a.gain.setTargetAtTime(0, t + len, rel / 3); s.stop(t + len + rel * 2); } s.vol = a; if (tag !== 'f') { soon.push([s, t, mark]); if (soon.length > 240) soon = soon.filter(q => q[1] > t - 4); } return s;
    }
    function play1(inst, m, t, len, vol, o = {}, p = 0) {
      if (!INST[inst] || !(vol > 0)) return; let at = nearest(inst, m), r = get(inst + ':' + at);
      if (!r) { const have = INST[inst].at.filter(a => store[inst + ':' + a]).sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0]; if (have !== undefined && Math.abs(have - m) < 13) r = store[inst + ':' + (at = have)]; else { const s = ctx.createOscillator(), a = ctx.createGain(); s.type = 'triangle'; s.frequency.value = hz(m); a.gain.setValueAtTime(vol * .5, t); a.gain.exponentialRampToValueAtTime(.0004, t + Math.min(len, .8)); s.connect(a).connect(o.to || fx); s.vol = a; if (o.tag) soon.push([s, t, mark]); s.start(t); s.stop(t + Math.min(len, .8) + .02); return; } } // still being made: a plain note keeps the place
      return voice(r.b, t, vol, { ...o, rate: hz(m) / (r.f || hz(at)), len, loop: r.loop }, p);
    }
    const drum = (k, t, vol, p = 0, rate = 1) => { const r = get(k); if (r) voice(r.b, t, vol, { to: bus, tag: 'b', rate }, p); };
    const mus = (inst, m, t, len, vol, p = 0, o = {}) => { if (tape && tape.push) tape.push([t, inst, m, len, vol]); play1(inst, m, t, len, vol, { to: bus, tag: 'b', ...o }, p); };;
    const fold = (m, lo, hi) => { while (m < lo) m += 12; while (m > hi) m -= 12; return m; };

    /* ---------- one step of the band ---------- */
    function kit(S, step, bar, t, hot) {
      const three = step % 3 === 0, back = step === 3 || step === 9, way = S.band.drums, w = level >= 2 ? 1.25 : 1; if (typeof way === 'function') return way({ drum, step, bar, t, hot, w, level, stage });
      if (hot) { if (three) drum('kick', t, .42); if (back) drum('snare', t, .3, .15); if (three || step % 3 === 2) drum('ride', t, three ? .15 : .1, .3); if (way === 'bones' && step % 2 === 0) drum(step % 4 ? 'block' : 'block2', t, .1, -.4, 1.3); if (way === 'clockwork' && !three) drum('block2', t, .1, -.4, 1.4); if (way === 'tap' && step % 3 !== 1) drum('shoe', t, back ? .2 : .11, -.3); if (way === 'rumba' && [0, 5, 9].includes(step)) drum('block2', t, .15, -.4); return; }
      if (level >= 2 && (step === 0 || step === 6)) drum('kick', t, .3);
      if (way === 'brush') { if (three && !back) drum('sweep', t, .1 * w, .2); if (back) drum('brush', t, .22 * w, .2); if (step % 3 === 2 && (level >= 2 || step === 11)) drum('ride', t, .06, .3); }
      if (way === 'bones') { if (step === 0) drum('tom', t, .2 * w, -.2, .8); if (step === 3 || step === 5 || step === 9) drum(step === 5 ? 'block2' : 'block', t, .12 * w, .35); if (level >= 2 && step % 3 === 2) drum('hat', t, .05, .3); }
      if (way === 'clockwork') { if (three) drum(step % 6 ? 'block2' : 'block', t, .11 * w, .3); if (step % 3 === 2) drum('hat', t, .05 * w, -.3); if (back) drum('brush', t, .16 * w); }
      if (way === 'rumba') { const two = bar % 2; if ((two ? [3, 6] : [0, 5, 9]).includes(step)) drum('block2', t, .16 * w, .35); if (three || step % 3 === 2) drum('brush', t, three ? .07 : .1, -.3, 1.3); if (step === 8 || step === 9) drum('tom', t, .13 * w, -.15); }
      if (way === 'tap') { if (three) drum('shoe', t, back ? .24 * w : .14 * w, -.2); if (step % 3 === 2 && (bar % 2 || step > 6)) drum('shoe', t, .12 * w, .2, 1.1); if (bar === 1 && step > 6 && !three) drum('shoe', t, .1 * w, .1, 1.2); if (back) drum('brush', t, .12 * w, .2); if (level >= 2 && step % 3 === 2) drum('hat', t, .06, .3); }
    }
    function chords(S, step, bar, t, d, c, hot, v) {
      const B = S.band, low = c.slice(1).map(k => fold(S.key + lift + rise() + k, 55, 71)).sort((a, b) => a - b), way = B.way, chop = (len, vol) => low.forEach((m, i) => mus(B.comp, m, t + i * .006, len, vol, -.25));
      if (step === 0) chord = low; if (typeof way === 'function') return way({ chop, mus, low, step, bar, t, d, hot, v, stage, comp: B.comp });
      if (hot) { if (step === 0 || step === 5 || (bar % 2 && step === 8)) low.forEach((m, i) => mus(B.stab, m, t, d * (step ? 1.3 : 2.4), [0, .08, .1, .105, .11][stage], (i - 1) * .3)); if ((step === 3 || step === 9) && stage > 1) chop(d * 1.6, .13); return; }
      if (way === 'charleston') { if (step === 0) chop(d * 3, .1 * v); if (step === 5) chop(d * 1.4, .085 * v); }
      if (way === 'stride' && (step === 3 || step === 9)) chop(d * 1.7, .12 * v);
      if (way === 'roll' && step % 3 === 0) mus(B.comp, low[[0, 1, 2, 1][step / 3] % low.length], t, d * 5, .17 * v, -.3);
      if (way === 'rumba' && [0, 3, 5, 9].includes(step)) chop(d * 1.6, (step ? .08 : .1) * v);
      if (way === 'ballad') { if (step === 0) low.forEach((m, i) => mus(B.comp, m, t + i * .03, d * 10, .09 * v, -.2)); if (step === 6) chop(d * 4, .05 * v); }
    }
    function beat(S, name, step, whole, t, d) {
      const bar = whole % 4, form = stage > 3 && S.top || S.form, letter = form[Math.floor(whole / 4) % form.length], full = stage > 2, B = S.band, three = step % 3 === 0, b = step / 3 | 0, K = S.key + lift + rise(), hot = level >= 3, L = hot && letter === 'C' ? 'A' : letter, c = part(S, L, 'ch')[bar], walk = part(S, L, 'bass')[bar], up = m => fold(m, B.bass === 'tuba' ? 29 : 28, 50);
      if (S.play) { if (step === 0) chord = (c || S.A.ch[3]).slice(1).map(k => fold(K + k, 55, 71)).sort((x, y) => x - y); return S.play({ mus, drum, tense, S, letter, step, bar, whole, t, d, K, chord, c, near, big: led ? led.big : hot }); } // a tune with an arrangement of its own
      if (t < thin && !hot) { if (step === 0) chord = c.slice(1).map(k => fold(K + k, 55, 71)).sort((x, y) => x - y); if (three) mus(B.bass, up(K - 24 + walk[b]), t, d * 1.2, .4); return; } // the band drops away so the count can be heard
      if (level < 1) { // the stairwell: heard through the wall
        if (step === 0 || step === 6) mus(B.bass, up(K - 24 + walk[b]), t, d * 5, .34); if (step === 3 || step === 9) drum('snap', t, .15, .2);
        if (step === 0) { chord = c.slice(1).map(k => fold(K + k, 55, 71)).sort((x, y) => x - y); if (bar % 2 === 0) chord.forEach((m, i) => mus('piano', m, t + i * .04, d * 9, .05, -.2)); } if (whole % 8 < 2) { const m = num(S.A.tune[bar][step]); if (m !== null) mus(B.tune, fold(K + 12 + m, 64, 88), t, .7, .1, .2); } return;
      }
      if (three) mus(B.bass, up(K - 24 + walk[b]), t, d * (B.way === 'stride' && b % 2 && !hot ? 1.2 : 2.6), (hot ? .5 : level >= 2 ? .46 : .4) * (B.bass === 'tuba' ? .5 : 1));
      if (hot && B.bass === 'bass' && step % 3 === 2 && step !== 8) mus('bass', up(K - 24 + walk[b]), t, d * .8, .2);
      kit(S, step, bar, t, hot); chords(S, step, bar, t, d, c, hot, (level >= 2 ? 1.15 : 1) * (stage < 2 ? .8 : 1));
      const under = m => { let x = m - 3; while (!chord.some(k => (x - k) % 12 === 0)) x--; return x; }; // the next note of the chord below: a second voice that always fits
      const rubs = m => { const by = chord.map(k => ((m - k) % 12 + 12) % 12); return !by.includes(0) && (by.includes(1) || by.includes(11)); }; // a semitone from the chord: the tune may pass through it, a second player shouldn't
      if (!hot) {
        const solo = letter === 'C', who = solo ? B.solo : B.tune, m = num(part(S, letter, 'tune')[bar][step]);
        if (m !== null) { const hold = [...part(S, letter, 'tune')[bar].slice(step + 1)].findIndex(x => x !== '.'), len = d * Math.min(9, hold < 0 ? 12 - step : hold + 1) * .95, high = who === 'celesta' || who === 'toy' ? 12 : 0, note = fold(K + 12 + m, 60, 86) + high; mus(who, note, t, Math.max(len, ['vibes', 'celesta', 'piano', 'toy', 'xylo'].includes(who) ? .8 : .12), { vibes: .27, celesta: .24, toy: .4, piano: .27, accordion: .12, clarinet: .17, ghost: .15, xylo: .24, mute: .16 }[who] || .18, .15); if (level >= 2 && letter !== 'C' && !rubs(note)) mus(B.answer, note - high - (note - high > 74 ? 12 : 0), t, Math.max(.1, len * .8), .075, -.35); }
        // the climb: a second player fills the gaps from floor 4, and from floor 7 a third sings under the tune while the section leans in
        const row = part(S, letter, 'tune')[bar], gap = row[step] === '.' && (row[step - 1] || '.') === '.' && (row[step + 1] || '.') === '.';
        if (stage > 1 && letter !== 'C' && (S.steady && stage < 4 ? bar === 1 : bar % 2) && [5, 8, 11].includes(step) && gap) mus(B.answer, fold(chord[(step - 5) / 3 % chord.length] + 12, 62, 79), t, d * 1.5, .17, -.4);
        if (full && m !== null) mus(B.second === 'glock' || B.second === 'mute' ? B.solo : B.second, under(fold(K + 12 + m, 60, 86)), t, d * 1.8, B.lean ? .09 : .12, .4);
        if (full && (bar % 2 === 0 ? step === 2 || step === 5 : step === 0)) chord.forEach((k, i) => mus(B.section, k, t, bar % 2 ? d * 8 : d * 1.1, (bar % 2 ? .055 : .1) * (B.lean || 1), (i - 1) * .35, bar % 2 ? { att: .15 } : {}));
        // wary: a pulse underneath and a rising worry on every second bar
        if (level >= 2) { if (step === 0 || step === 2) mus('timp', fold(K - 12, 38, 50), t, .7, step ? .16 : .28); if (bar % 2 && step >= 8 && step !== 10) mus(B.answer, chord[Math.min(chord.length - 1, step - 8)] + 12, t, d * .9, .1, -.35); }
        // the shiver in the strings, louder the closer they come
        if (step % 2 === 0) { const top = chord[chord.length - 1] + 12; mus('strings', top, t, d * 1.5, .27, .45, { to: tense, tag: 't', att: .02 }); if (step % 4 === 0) mus('strings', top + (step === 8 && near > .6 ? 1 : 0) - 12, t, d * 3, .2, -.45, { to: tense, tag: 't', att: .03 }); }
        return;
      }
      const m = num((part(S, L, 'hot') || part(S, L, 'tune'))[bar][step]); if (m !== null) { const note = fold(K + 12 + m, 64, 88); mus(B.lead, note, t, d * 2.3, { xylo: .32, accordion: .19, clarinet: .2, mute: .22 }[B.lead] || .2, .12); if (stage > 1) mus(B.second, B.second === 'glock' ? note : (rubs(note) ? under(note) : note) - (note > 76 ? 12 : 0), t, d * 2, .1, -.3); if (full) mus(B.section, under(note), t, d * 1.8, .14 * (B.lean || 1), .45); }
      if (bar === 3 && step > 7) drum('snare', t, .1 + (step - 8) * .05, .15); if (step === 0 && whole % (full ? 4 : 8) === 0) drum('crash', t, .2, -.3);
      if (step % 6 === 0) mus('timp', fold(K - 12 + (step ? 7 : 0), 38, 50), t, .5, S.timp || (name === 'museum' ? .1 : .2));
      if (level >= 4) { if (step % 2 === 0) mus('xylo', chord[(step / 2) % chord.length] + 24, t, d * 1.5, .13, .4); if (step === 0 || step === 6) mus('strings', chord[chord.length - 1] + 12, t, d * 5.6, .14, .3, { att: .05 }); }
    }
    function change(to, S) { // the band turns on a beat
      const was = level; level = to; since = 0; shade();
      if (to >= 3 && was < 3) { n = Math.floor(n / 12) * 12; if (!still) { drum('crash', next, .3, -.3); chord.forEach((m, i) => mus('brass', m + (i ? 0 : 12), next, .28, .16, (i - 1) * .3)); } n -= n / 12 % 4 * 12; }
      else if (to < 3 && was >= 3) { lift = 0; if (!still) { drum('choke', next, .25); [12, 10, 7, 3].forEach((k, i) => mus(S.band.answer, S.key + (S.minor ? k : [12, 9, 7, 4][i]), next + i * .16, .15, .12, -.3)); } }
    }
    function shade(k = .1) { const at = now(), own = SONGS[song].play, big = led ? led.big : level >= 3, f = own ? 15000 : level >= 3 ? 16000 : level >= 2 ? 6500 + near * 6000 : level ? 3400 + near * 5500 : 1500; lid.frequency.setTargetAtTime(Math.min(f, ctx.sampleRate * .45), at, .12); bus.gain.setTargetAtTime(given ? 0 : own ? .9 * SONGS[song][big ? 'full' : 'calm'] : .9 * (level < 1 && SONGS[song].low || SONGS[song][level < 3 ? 'calm' : 'full'] || 1) * [1, .97, 1, 1.05, 1.08][stage], at, k); tense.gain.setTargetAtTime(given ? 0 : own ? near ** 1.4 * .7 : level >= 3 || level < 1 ? 0 : near ** 1.4 * .95 + (level >= 2 ? .18 : 0), at, k); } // low (the stairs), calm and full make the tunes equally loud on a phone: test/loudness.js
    // Recorded tunes, listed in reel.js: which song has one, for calm and for a chase, and its key. While one plays the band rests, notes it had already begun included, and the effects take its key.
    // A song with no recording for a chase may hurry its calm one: played faster and a little louder, so it climbs by that many semitones.
    let tuned = null, later = '', seen = '', seenAt = 0; const TUNES = root.Tunes || {}, REELS = [...new Set(Object.values(TUNES).flatMap(T => [T.calm, T.chase]).filter(Boolean).map(t => t.reel))], AWAY = { title: 1, den: 1, away: 1 };
    const cast = () => { const T = TUNES[song]; return !T ? null : want < 3 ? T.calm || null : T.chase || (T.calm && T.hurry ? { ...T.calm, up: T.hurry } : null); };
    // What is likely to be wanted next is fetched ahead, but never before the tune that is wanted now.
    function ahead() {
      const get = (p, k) => { const T = TUNES[p]; if (T && T[k]) T[k].reel.ready(ctx); }, both = p => { get(p, 'calm'); get(p, 'chase'); }, t = now();
      if (song === 'title') { const p = shown(); if (p !== seen) { seen = p; seenAt = t; } if (t - seenAt > 1.2) get(p, 'calm'); if (t - seenAt > 2.5) get(p, 'chase'); if (t - seenAt > 5) get('den', 'calm'); return; } // not every building somebody flicks past
      seen = ''; if (AWAY[song]) return get('title', 'calm');
      both(song); if (host !== song) both(host); /* the lift's odd rooms lead back here */ const also = TUNES[song] && TUNES[song].also; if (also) both(also); if (later && later !== song) get(later, 'calm'); if (want < 1 || want >= 3) get('away', 'chase');
    }
    function recorded() {
      const mine = cast(), up = mine && mine.up || 0; let has = false; for (const q of REELS) { const yes = !!mine && q === mine.reel, on = q.want(ctx, gate, yes, want < 1 ? .65 : want === 2 ? 1.25 : up ? 1.3 : 1, 2 ** (up / 12)); if (yes) has = on; }
      const over = has && mine.reel.on; if (over || !has) ahead(); if (over !== given) { given = over; shade(over ? .03 : .01); }
      if (!has) { if (tuned) { n = 0; tuned = null; } return false; }
      tuned = { key: mine.key + up, minor: !!mine.minor }; if (level !== want) { level = want; shade(); } chord = [0, tuned.minor ? 3 : 4, 7].map(k => fold(tuned.key + k, 55, 71)); n = 0; next = now() + .05; return true;
    }
    function schedule(until) {
      if (!tape && root.Recorded && recorded()) return;
      while (next < until) {
        const S = SONGS[song], step = ((n % 12) + 12) % 12; if (step % 3 === 0 && (want > level || step === 0) && want !== level) change(want, S);
        const at = ((n % 12) + 12) % 12; if (at === 0 && level >= 4) lift = Math.min(3, Math.floor(since++ / 4)); // the escape climbs a step every four bars
        const pace = level >= 3 ? S.hot * (level >= 4 && !S.steady ? 1.03 : 1) : S.steady ? S.bpm : S.bpm * (.985 + stage * .012) * (level >= 2 ? 1.07 : 1) * (1 + near * .04), d = 60 / pace / 3; if (!still) beat(S, song, at, Math.floor(n / 12), next, d); n++; next += d;
      }
    }
    /* ---------- a floor that keeps its own count: the band follows it, never the other way round ---------- */
    // led: the last count heard (beat) and when (at), when it last moved, the tempo, what is asked for (enc) and played (big), whether the band is playing (on), and how far it is behind (err, seconds).
    const LED = 'theatre-finale', grow = v => { if (led.big !== v) { led.big = v; lift = v ? 2 : 0; shade(); } };
    const cut = () => { const t = now(); plan = []; for (const [s, at] of soon.splice(0)) { if (at < t) { s.vol.gain.cancelScheduledValues(t); s.vol.gain.setTargetAtTime(0, t, .025); } s.stop(at < t ? t + .15 : t); } }; // what is planned never sounds, what is sounding fades
    // The count has stopped or slowed: whole steps that haven't begun are taken back, to be played later, and what has begun rings on. n is then the first step nobody has heard.
    const unplan = t => { while (plan.length && plan.at(-1)[1] > t + .012) n = plan.pop()[0]; soon = soon.filter(([s, , k]) => { if (k === undefined || k < n) return true; s.stop(t); return false; }); }, halt = t => { if (!led.on) return; led.on = led.wait = false; cut(); };
    function seat(p, from = -1e9) { const t = now(), d = 20 / led.bpm; n = Math.max(from, Math.ceil(p * 3 - .055 / d - 1e-6)); next = t + n * d - p * 3 * d; led.err = 0; led.on = true; grow(led.enc); }
    function keepUp(t) {
      if (t - led.at > 2) return me.lead(null); if (t - led.moved > .35) halt(t); if (!led.on || led.wait) return; if (next < t - .02) seat(led.beat + (t - led.at) * led.bpm / 60, n); // late: leave out what is past
      while (next < t + .16) { const at = ((n % 12) + 12) % 12, d = 20 / led.bpm; if (!at) grow(led.enc); mark = n; plan.push([n, next]); if (plan.length > 9) plan.shift(); beat(SONGS[LED], LED, at, Math.floor(n / 12), next, d); mark = undefined; const lean = d * clamp(.06 + Math.abs(led.err) * .4, .12, .2), k = clamp(led.err * .5, -lean, lean); led.err -= k; n++; next += d - k; }
    }
    /* ---------- what an effect is given ---------- */
    const desk = { get chord() { return chord; }, get key() { return tuned ? tuned.key : SONGS[song].key + lift + rise(); }, get minor() { return tuned ? tuned.minor : !!SONGS[song].minor; }, get place() { return host; }, get level() { return level; }, rand,
      scale(k) { const s = desk.minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]; return desk.key + 12 + s[((k % 5) + 5) % 5] + 12 * Math.floor(k / 5); },
      // The music makes room for a big sound. Dips that overlap keep to the deepest one still going, and each hands over to the next. Hits in a row hold the music down between them, so it doesn't pump, and it comes back more slowly.
      duck(v, secs) { v = clamp(+v || 0, 0, .9); secs = clamp(+secs || 0, 0, 6); if (!v) return; const t = now(), from = sunk(t), row = t < calm && t > struck + .05; struck = t; if (row) secs += .35; v = deep = t < calm ? Math.max(v, row ? deep * .9 : deep) : v; dips = dips.filter(d => d[1] > t); dips.push([v, t + secs]); dips.sort((a, b) => a[1] - b[1]); calm = Math.max(calm, t + secs + .4);
        let g = Math.max(...dips.map(d => d[0])); sank = from; bends = [[t, 1 - g, 1 - g > from ? .12 : .012]]; dips.forEach((d, i) => { const rest = Math.max(0, ...dips.slice(i + 1).map(q => q[0])); if (rest < g) { bends.push([d[1], 1 - rest, .3], [d[1] + .12, 1 - rest, row ? .22 : .17]); g = rest; } });
        bends = bends.filter((b, i) => !i || !bends.slice(i + 1).some(q => q[0] <= b[0])); dip.gain.cancelScheduledValues(t); for (const [at, to, k] of bends) dip.gain.setTargetAtTime(to, at, k); } };
    let dips = [], bends = [], sank = 1, calm = 0, struck = -9, deep = 0; const sunk = t => bends.reduce((x, [at, to, k], i) => at > t ? x : to + (x - to) * Math.exp(-(Math.min(t, (bends[i + 1] || [1e9])[0]) - at) / k), sank); // where the dip has got to
    const me = {
      out, desk,
      off() { const mine = cast(); for (const q of REELS) if (!mine || q !== mine.reel) q.want(ctx, gate, false); }, soon(p) { later = p; }, // with the sound off, a tune that is no longer wanted still stops, or it would be heard for a moment when the sound comes back
      // Somebody reads aloud: the tune bows its head until they have finished. Under a short call the effects do too, because a jingle often starts with it, and most of all on the end card, where nothing is out to get you.
      // Under a long line they stay as they are, or a warning would be lost: test/recorded-loud.js
      speak(b, done) { const s = ctx.createBufferSource(), a = node(0, squash), t = now(); let over = false; const bend = (to, at, k) => [lull, fx].forEach((q, i) => { q.gain.cancelScheduledValues(at); q.gain.setTargetAtTime(to[i], at, k); }); s.buffer = b; s.connect(a); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(1, t + .02); bend([.2, b.duration > 3 ? 1 : want < 1 ? .2 : .4], t, .09); const up = () => { if (over) return false; over = true; const n = now(); bend([1, 1], n, .25); return true; }; s.onended = () => { if (up() && done) done(); }; s.start(t); return { stop() { if (!up()) return; const n = now(); a.gain.cancelScheduledValues(n); a.gain.setTargetAtTime(0, n, .02); s.stop(n + .15); } }; },
      get want() { return want; }, get song() { return song; },
      lead(b, bpm, enc, t = now()) {
        if (b === null || b === undefined) { if (!led) return; if (bpm) { halt(now()); led.at = now(); return; } /* only held up */ const p = led.back; cut(); led = null; song = ''; next = now() + .05; return me.set(p, want); } if (!SONGS[LED] || !Number.isFinite(b) || Math.abs(b) > 1e6) return;
        enc = !!enc; bpm = bpm >= 40 && bpm <= 240 ? +bpm : enc ? SONGS[LED].hot : SONGS[LED].bpm; if (!led) { cut(); if (still) gate.gain.setTargetAtTime(1, t, .004); still = cued = false; thin = 0; led = { back: song, beat: b, at: t, moved: t, bpm, enc, big: false, on: false, err: 0, wait: false }; song = LED; me.off(); given = false; tuned = null; /* a recording never plays under it */ level = Math.max(1, level); lift = 0; if (tape) walls(); else askBand(LED); shade(); return; }
        const moves = b !== led.beat, gone = t - led.at > .35; if (gone) halt(t); if (enc && bpm > led.bpm * 1.02) grow(true); const leap = b < led.beat - .01 || b - led.beat > (t - led.at) * bpm / 60 + .3; led.beat = b; led.at = t; led.bpm = bpm; led.enc = enc; if (!moves) { if (t - led.moved > .04 && led.on && !led.wait) { unplan(t); led.wait = true; } return; } led.moved = t; if (!led.on) return seat(b);
        const e = (b - n / 3) * 60 / bpm + next - t; if (leap && Math.abs(e) > .05 || Math.abs(e) > .9) { led.wait = false; cut(); seat(b); } else if (led.wait || e < -.035) { unplan(t); led.wait = false; led.err = 0; next = t + (n / 3 - b) * 60 / bpm; } else led.err = Math.abs(e) > .06 ? e : led.err + (e - led.err) * .3;
      },
      set(p, v) { if (led) { if (SONGS[p]) { led.back = p; if (!SONGS[p].odd) host = p; } want = v; return; } if (SONGS[p] && p !== song) { song = p; if (!SONGS[p].odd) host = p; n = 0; lift = 0; if (tape) walls(); else askBand(p); shade(); } want = v; },
      climb(v) { v = clamp(Math.round(+v) || 2, 1, 4); if (v === stage) return; stage = v; if (!tape) { const k = SONGS[song].band.section || 'sax'; ask(INST[k].at.map(m => k + ':' + m)); } shade(); },
      near(v) { v = clamp(+v || 0, 0, 1); near = v; const t = now(); if (Math.abs(v - set0) > .03 && t >= wait) { wait = t + .08; set0 = v; shade(); } },
      // The theatre's rule: the tune counts out its last second, stops dead, tails and all, then comes back on the first beat of its next phrase.
      hush(v, left) { if (led) return; const t = now(); if (!v && !still && left > left0 + 1) { n = Math.ceil(n / 48) * 48; next = Math.max(next, t + .02); cued = false; } left0 = v || !left ? 9 : left; // a new floor starts on a new phrase
        if (!v && !still && !cued && left > 0 && left <= 1) { cued = true; thin = t + left; for (let i = 0; i < 4; i++) { const r = get('block2'); if (r) voice(r.b, t + left * i / 4, .2 + i * .07, { rate: 1 + i * .08 }); } chord.forEach((m, i) => play1('brass', m + 12, t + Math.max(0, left - .12), .1, .15, {}, (i - 1) * .3)); const c = get('choke'); if (c) voice(c.b, t + Math.max(0, left - .12), .25); } if (!v && left > 1.2) { cued = false; thin = 0; }
        if (v === still) return; still = v; thin = 0; if (v) phrase = Math.round(n / 48) * 48; else { cued = false; n = phrase; next = t + .02; } gate.gain.cancelScheduledValues(t); gate.gain.setTargetAtTime(v ? 0 : 1, t, v ? .012 : .004); },
      play(name, o = {}) { const f = Effects.FX[name]; if (!f) { if (!busy['?' + name]) { busy['?' + name] = 1; console.warn('no sound called', name); } return; }
        const t = now(), b = busy[name] = busy[name] || { t: -1, k: 0 }; const said = name === 'voice'; /* voices.js already lets one speak at a time */ if (!said && t - b.t < .035) return; b.k = !said && t - b.t < .3 ? Math.min(4, b.k + 1) : 0; b.t = t; const v = (o.v ?? 1) * .84 ** b.k, x = o.x === undefined ? 0 : (o.x - 180) / 260, base = t + .005 + (o.at || 0), held = s => { if (o.hold && s) { if (hold.length > 120) hold.splice(0, 60); hold.push(s); } }, P = q => ({ rate: q && q.rate || 1, wet: q && q.wet || 0, slide: q && q.slide || 0 });
        const S = Object.create(desk, { note: { value: (inst, m, at, len, vol, q) => held(play1(inst, m, base + at, len, vol * v, P(q), (q && q.pan || 0) + x)) }, hit: { value: (k, at, vol, q) => { const r = get(k); if (r) held(voice(r.b, base + at, vol * v, P(q), (q && q.pan || 0) + x)); } }, buf: { value: (key, mk, at, vol, q) => { const r = store['fx ' + key] || keep('fx ' + key, { x: mk() }); held(voice(r.b, base + at, vol * v, P(q), (q && q.pan || 0) + x)); } }, made: { value: key => !!tape || !!store['fx ' + key] } });
        try { f(S, o); } catch (e) { console.warn('sound', name, e.message); } },
      drop() { for (const s of hold.splice(0)) { s.vol.gain.cancelScheduledValues(now()); s.vol.gain.setTargetAtTime(0, now(), .02); s.stop(now() + .15); } }, // whatever was played with `hold` stops here
      room(v, as) { const id = Effects.ROOMS && Effects.ROOMS[as] ? as : song, R = Effects.ROOMS && Effects.ROOMS[id]; if (roomAt !== id) { if (room) { try { room.stop(now() + .3); } catch { /* already over */ } room = null; } roomAt = id; late = null; if (R && v > 0) { const r = store['fx room-' + id] || get('room ' + id); if (!r) { roomAt = 0; late = [v, as, id]; return; } /* still being made: it fades in as soon as it is here */ room = ctx.createBufferSource(); room.buffer = r.b; room.loop = true; room.connect(air); room.start(now()); } else roomAt = R ? 0 : id; } if (Math.abs((air.want || 0) - v) > .01) { air.want = v; air.gain.setTargetAtTime(v * .1, now(), .3); } },
      tick(t) { t0 = t; if (led) return keepUp(now()); if (next < now() - .02) next = now() + .05; schedule(now() + (level < 1 && want < 1 ? .5 : .16)); } // in the stairwell it plans further ahead, because drawing a new floor can hold everything up
    };
    if (tape) walls(); else me.fit = fit; shade(); return me;
  }

  /* ---------- the live one ---------- */
  let on = true, live = null, ac = null, place = 'hotel', want = 1, beating = 0, close = 0, hum = 0, humAs = '', coming = '', stair = 2, clock = -1, moved = 0, slept = false, cut = false, askedAt = 0, fresh = -9e9, rest = 0, inside = null, stage = null, led = null, how = ''; const ready = () => live && on && ac.state === 'running', tell = (what, ...a) => { if (ready()) live[what](...a); };
  // A phone call takes the sound away, and an iPhone may not give it back by itself: it can stay "interrupted", or say it is running while its clock stands still. Any touch asks for it again, and a stopped clock gets a fresh start.
  const heed = () => { const t = performance.now(); if (!ac || ac.state !== 'running' || ac.currentTime !== clock) { clock = ac ? ac.currentTime : -1; moved = t; } if (ac && ac.state === 'running') askedAt = 0; };
  // Every beat: at most one piece of heavy work, then the band.
  const beat = () => { beating = beating || setInterval(() => { heed(); if (!(live && live.fit())) chore(); if (ready()) live.tick(); else if (live && !on && ac.state === 'running') live.off(); }, 40); };
  const chore = () => { while (line.length && store[Array.isArray(line[0]) ? 'fx ' + line[0][0] : line[0]]) line.shift(); const id = line[0]; if (!id || Array.isArray(id) && performance.now() < rest) return; line.shift(); if (!Array.isArray(id)) return keep(id, make(id)); const t = performance.now(); keep('fx ' + id[0], { x: id[1]() }); if (inside) rest = 3 * performance.now() - 2 * t; }; // effects made ahead wait for the first second of a run, and then leave the drawing twice the time they took
  // On the menu, before the first touch, the building on show gets its sounds made, so the first floor doesn't have to. This needs no loudspeaker.
  const shown = () => { const p = root.document && root.document.documentElement.dataset.place; return SONGS[p] ? p : 'hotel'; }, early = thief => { if (live || !on || performance.now() < 1000) return; if (!beating) { askBand(shown()); beat(); } warm(shown(), thief); };
  function touched() {
    if (!ac || !on || slept) return; const t = performance.now(), up = ac.state === 'running';
    if ((ac.state === 'closed' || up && t - moved > 1500 || !up && askedAt && t - askedAt > 1500) && t - fresh > 3000) { fresh = t; askedAt = 0; cut = false; const old = ac; ac = live = null; try { if (old.state !== 'closed') old.close().catch(() => {}); if (root.Aloud) root.Aloud.hush(); } catch { /* already gone */ } root.Music.wake(); return; } // asked, and it never came back
    if (!up) { askedAt = askedAt || t; root.Music.wake(); } else if (cut) { cut = false; const c = ac; c.suspend().then(() => { if (!slept) return c.resume(); }).catch(() => {}); } // running again after a call, but perhaps silently: off and on once
  }
  if (root.document) for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) root.document.addEventListener(e, touched, true);
  root.Music = {
    SONGS, get context() { return ac; }, get made() { return { ready: Object.keys(store).length, waiting: line.length, helper: !!helper }; },
    wake() { try { if (!ac) { const A = root.AudioContext || root.webkitAudioContext; if (!A) return; ac = new A(); { const c = ac; c.addEventListener('statechange', () => { if (c === ac && c.state === 'interrupted') cut = true; }); } live = player(ac, false); ask([`hall ${shown()} ${ac.sampleRate}`]); askBand('hotel'); live.set(place, want); live.near(close); live.climb(stair); live.room(hum, humAs); clock = -1; moved = performance.now(); beat(); } slept = false; if (ac.state !== 'running' && ac.state !== 'closed') ac.resume().catch(() => {}); } catch { ac = live = null; } },
    sleep() { slept = true; if (ac && ac.suspend) ac.suspend().catch(() => {}); },
    set(p, v) { if (Effects.tune) p = Effects.tune(p); if (SONGS[p]) place = p; want = v; if (live) live.set(place, want); }, get level() { return want; },
    near(v) { close = v; tell('near', v); }, hush(v, left) { if (live) live.hush(v, left); }, play(name, o) { tell('play', name, o); }, room(v, as) { hum = v; humAs = as; tell('room', v, as); },
    // How high you are: 1 for floors 1 to 3, 2 for 4 to 6, 3 for 7 to 9, 4 for the top. Away from a building it rests at 2.
    climb(v) { if (v === stair) return; stair = v; tell('climb', v); },
    drop() { if (live) live.drop(); },
    // A floor with a count of its own calls this every frame, count and tempo, and with null while it isn't being played. The tune is SONGS['theatre-finale'], whatever set() asks for meanwhile. While a card is up on that same floor the band only waits; anywhere else null brings the ordinary tune back, once.
    lead(beat, bpm, encore) { if (beat === null || beat === undefined) { if (live) live.lead(null, !!stage && stage === led && !/^(end|stairs|ride|ditch|street|hideout)$/.test(how)); } else { led = stage; tell('lead', beat, bpm, encore); } },
    // A building in a file of its own brings its tunes and the ring of its rooms: see Effects.join.
    join(B) { if (B.song) SONGS[B.id] = B.song; HALLS[B.id] = B.hall || HALLS.hotel; for (const k in B.songs || {}) { SONGS[k] = { odd: true, ...B.songs[k] }; HALLS[k] = B.halls && B.halls[k] || HALLS[B.id]; } },
    warm(p) { coming = p; }, // the lift is here: get its room ready while the player decides
    follow(run, mode, thief, dt) { stage = run && run.floor || null; how = mode; const f = run && run.f || 0; root.Music.climb(!f ? 2 : f > 9 ? 4 : f > 6 ? 3 : f > 3 ? 2 : 1); if (run !== inside) { inside = run; if (run) rest = performance.now() + 1000; } if (ready()) { warm(run ? run.loc : place, thief); if (coming && SONGS[coming]) { askBand(coming); warm(coming, ''); live.soon(coming); } coming = ''; } else early(thief); if (ready() && Effects.follow) Effects.follow(root.Music, run, mode, thief, dt); },
    // For the newsreader: a recording made ready, and read out. speak gives back { stop }, or null when there is no sound to be had.
    decode(x) { return ac ? new Promise((yes, no) => { const p = ac.decodeAudioData(x, yes, no); if (p && p.catch) p.catch(no); }) : Promise.reject(Error('no sound yet')); }, speak(b, done) { return ready() ? live.speak(b, done) : null; },
    toggle(v) { on = v; if (live) live.out.gain.setTargetAtTime(v ? .85 : 0, ac.currentTime, .01); },
    // Tests and demos record without a loudspeaker, through the same player. Hand it an empty list as notes to get every note the band plays: [time, instrument, note, length, loudness].
    async tape(secs, log, rate = 44100, notes = true) { const c = new OfflineAudioContext(2, Math.ceil(rate * secs), rate), p = player(c, notes); let i = 0; for (let t = 0; t < secs; t += .02) { while (i < log.length && log[i][0] <= t) { const [, what, ...a] = log[i++]; if (what in p) p[what](...a); } p.tick(t); } const b = await c.startRendering(); return { l: b.getChannelData(0), r: b.getChannelData(1) }; },
    async render(p, v, secs) { const { l, r } = await this.tape(secs, [[0, 'set', p, v]]); return l.map((x, i) => (x + r[i]) / 2); }
  };
})(globalThis);
