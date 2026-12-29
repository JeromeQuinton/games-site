// The Pale Orchard: a ride written to a recorded tune. One beat is thirty steps and six units, so where you are is where the tune is, always.
// Taps, bells, rings and landings each stand on a beat. Nothing here can hurt you or make you late: under every gap hangs a stave, and whoever drops on to it is lifted back in time.
(function (root) {
const { start, step, surf, slope, flight, nextPad, addFlow, clamp, THINGS, DT } = root.Core, U = 6, BPM = 120, V = U * BPM / 60, at = b => 1 + U * b, BEATS = 160, END = 155, HUSH = [128, 132], SAG = 2.6;
// [tap, landing, how far down the far side is, bells as [beat, height above the near side, big], what the ground does before the next tap]
const ROAD = [
  [8, 10, -1], [12, 14, -1], [16, 18, 0], [20, 22, -1.5], [24, 26, -1], [28, 32, 2, [[30, -1]]],
  [34, 40, -2, [[36, -1], [38, 0]]], [42, 44, -1.5], [46, 48, 1], [50, 56, -2, [[52, -1], [54, .5]]], [58, 60, -1.5], [62, 64, 3],
  [66, 67, -1], [68, 69, -1], [70, 72, -1.5], [74, 75, 0], [76, 77, 0], [78, 80, 3], [82, 83, -1], [84, 85, -1], [86, 88, -1.5], [90, 96, 1, [[92, -1], [93, -.5], [94, 0]]],
  [98, 104, -4, [[100, -.5], [102, 2]]], [106, 108, -1.5], [110, 112, 1.5], [114, 120, -4, [[116, -.5], [118, 2]]], [122, 123, -1], [124, 132, 5, [[126, -1], [128, -1, 1]]],
  [134, 135, -1], [136, 137, -1], [138, 144, -1, [[140, -1], [141, -.5], [142, 0]]], [146, 152, -3, [[148, -.5], [150, 1.5]]], [153, 154, -1]
];
const holdOf = k => k > 1.5 ? .95 : .3, TAPS = ROAD.map(([b, to, , bells]) => [b, holdOf((bells ? bells[0][0] : to) - b)]);
// The measured chords, one for each half bar, as steps of A minor.
const CHORDS = '00625600056256005600560056005544056256000562560055660024556655444405625600056206';
// How strong the drum, the tune and the cymbals are, measured from the recording: 0 to 9, one figure for each half beat.
const DRUM = '52115222422153645332423252111003967485736474747575768464948484869663645364535344755364436453525476636453635353548664545363536466999576756663756565646454546374747663646465636565656454535464736699544333964333399843222296328536976352537352514263535252535242447322114496746563636457868463535363635364967365636463578783211110',
  TUNE = '22465333565544323234332232344555545664568777764366546765644443344458875566798855576877887878665566698986899978664444455654444444446777546798565243444433554555444456667778786643545565666545554465465674654557866544667568476676544567877657789976667789788899997322223253566678887776744445556754544445545665456576765454546566',
  SHINE = '00000000200000001000000020111113411121113121211131112121312111379532212131212223412121213122224342222221422222335121212121213239953232213121212241212121312121234121212131212123512121214121213992122222921222288212122292126239932121215121212351212122523232499000000394323122513232346121313141323234713132325132323470000000';
const force = (row, b) => b < 0 || b >= BEATS ? 0 : +row[Math.floor(b * 2)] / 9;
const chord = b => +CHORDS[Math.min(CHORDS.length - 1, Math.floor(b / 2))];
// What a caught note plays: a tone of the chord underneath it, one shape for each part of the tune.
const SHAPE = { 0: [7, 9, 11, 9], 4: [7, 11, 9, 11], 8: [11, 9, 7, 9, 11, 14, 11, 9], 16: [7, 9, 11, 14, 11, 9, 7, 9], 24: [14, 11, 9, 11, 14, 16, 14, 11], 32: [7, 9, 11, 14], 33: [14, 11, 14, 16, 14, 11, 9, 11] };
const tone = b => { const bar = Math.floor(b / 4), k = Object.keys(SHAPE).filter(q => +q <= bar).pop(), s = SHAPE[k], i = s.length > 4 ? Math.round(b * 2) % 8 : Math.round(b) % 4; let q = chord(b) + s[i] - 7; while (q > 11) q -= 7; return q; };

const SECTIONS = [0, 16, 32, 64, 96, 128, 132, 156], sectionAt = b => { let i = 0; while (i < SECTIONS.length - 1 && b >= SECTIONS[i + 1]) i++; return i; };
function write(w) {
  let b = 0; w.g(at(ROAD[0][0]) + .5, 0, 0);
  ROAD.forEach(([tap, to, dy, bells], i) => { const next = ROAD[i + 1] ? ROAD[i + 1][0] : END, len = (next - to) * U + 1, tail = ROAD[i + 1] ? 0 : 26 - .5; w.gap((to - tap) * U - 1, dy); w.g(len + tail, 0, 0); });
}
const mainAt = (C, x) => C.pieces.find(p => p.main && x >= p.x0 - .01 && x <= p.x1 + .01);
// Over a gap the road itself does the steering: the air sets you down on the beat, and the stave below catches whoever missed it.
THINGS.stave = {
  force(S, C, o, down, DT) {
    if (S.carry) return; const t = (o.to - .25 - S.x) / V, pad = nextPad(S, C);
    if (S.acted && S.vy > 1 && !pad && t > .03 && !o.bells.some(q => !S.got[q] && C.items[q].x > S.x + .5)) S.vy += clamp(clamp((o.ty - S.y) / t, 1, 24) - S.vy, -70 * DT, 40 * DT);
    if (S.y > sag(o, S.x) && S.vy > 0 && S.x > o.x + 1) hang(S, C, o);
  },
  // Lifted back up in time for the next bell, or for the far side.
  carry(S, C, o, down, press, DT) {
    const c = S.carry; S.x += V * DT; const u = clamp((S.x - c.x0) / (c.x1 - c.x0), 0, 1), T = (c.x1 - c.x0) / V, u2 = u * u, u3 = u2 * u; S.y = (2 * u3 - 3 * u2 + 1) * c.y0 + (u3 - 2 * u2 + u) * T * c.v + (3 * u2 - 2 * u3) * c.y1 + (u3 - u2) * T * 9; S.vx = V; S.vy = -9; S.airT = 0; S.buf = 0; // rising, so no bell takes hold on the way
    if (u < 1) return; S.carry = null; if (c.pad >= 0) { S.y = C.items[c.pad].y - .3; S.vy = 6; S.launched = true; } else { S.on = c.on; S.y = surf(C.pieces[c.on], S.x, S.x); S.s = V; S.vy = 0; S.ev.push(['back']); }
  }
};
const sag = (o, x) => { const l = o.line; let i = 1; while (i < l.length - 1 && x > l[i][0]) i++; const [a, b] = [l[i - 1], l[i]], u = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * u + SAG; };
function hang(S, C, o) {
  const id = o.id, pad = o.bells.find(q => !S.got[q] && C.items[q].x > S.x + V * .3), x1 = pad != null ? C.items[pad].x : Math.max(o.to + .3, S.x + V * .35), on = C.pieces.indexOf(mainAt(C, o.to + .1));
  S.carry = { t: 'stave', i: id, x0: S.x, y0: S.y, v: Math.min(8, S.vy) * .7, x1, y1: pad != null ? C.items[pad].y - .3 : surf(C.pieces[on], x1, x1), pad: pad != null ? pad : -1, on }; S.on = -1; S.launched = false; S.jumped = false; S.missed = (S.missed || 0) + 1; S.ev.push(['stave', id]);
}

function shape(C) {
  C.steady = V; C.unit = U; C.sym = { U, V, at, BEATS, SECTIONS, HUSH }; C.draws = root.SymphonyLook && root.SymphonyLook.draws;
  for (const [tap, to, dy, bells] of ROAD) {
    const near = mainAt(C, at(tap)), far = mainAt(C, at(to)), y0 = near.ys.at(-1), y1 = far.ys[0], ids = [], line = [[near.x1, y0]];
    for (const [b, up, big] of bells || []) { const o = { t: 'flower', x: at(b) + .5, y: y0 - up, v: 12, big: big || 0, beat: b }; C.items.push(o); line.push([o.x, o.y + .4]); }
    line.push([far.x0, y1]); C.items.push({ t: 'stave', x: near.x1 - 1, w: far.x0 - near.x1 + 2.5, y: 1e4, h: 2e4, x0: near.x1, x1: far.x0, to: at(to), ty: y1 - .1, line, tap, land: to, bells: [] }); C.items.push({ t: 'beat', x: at(tap), y: surf(near, at(tap), 1e6), beat: tap });
  }
  const say = (b, text) => C.says.push({ x: at(b), text }); say(27, 'Let the bells throw you'); say(125, 'Listen'); say(132.2, 'Now, all of it');
  const shot = (b, n, o) => C.shots.push(Object.assign({ x: at(b), w: n * U }, o)); shot(33, 8, { zoom: 5, up: 1 }); shot(49, 8, { zoom: 5, up: 1 }); shot(89, 8, { zoom: 5, up: 1 }); shot(97, 8, { zoom: 7, up: 2 }); shot(113, 8, { zoom: 7, up: 2 }); shot(123, 11, { zoom: 11, up: 4 }); shot(137, 8, { zoom: 6, up: 1 }); shot(145, 8, { zoom: 8, up: 2 }); C.shots.sort((a, b) => a.x - b.x); C.says.sort((a, b) => a.x - b.x);
}
function perform(C, taps, end, seen, S = start(C, 'scarf')) { const last = at(end); for (let i = 0; i < 8000 && S.x < last && S.mode === 'run'; i++) { const down = taps.some(([b, h]) => S.x >= at(b) - .05 && S.x < at(b + h) - .05); step(S, C, down); if (seen) seen(S); S.ev = []; } return S; }
shape.notes = C => {
  C.items.forEach((o, i) => { if (o.t === 'stave') o.bells = C.items.map((q, k) => q.t === 'flower' && q.x > o.x0 && q.x < o.x1 ? k : -1).filter(k => k >= 0).sort((a, b) => C.items[a].x - C.items[b].x); });
  // How hard each bell throws, so that you come down on the next one, or on the far side, exactly on its beat.
  for (const s of C.items.filter(o => o.t === 'stave')) s.bells.forEach((k, i) => { const o = C.items[k], n = C.items[s.bells[i + 1]], T = ((n ? n.x : s.to) - o.x) / V, dy = (n ? n.y - .5 : s.ty) - o.y; let best = [9, 12]; for (let v = 4; v < 34; v += .02) { const m = Math.abs(flight(v, dy) - T); if (m < best[0]) best = [m, v]; } o.v = +best[1].toFixed(2); });
  const trace = taps => { const l = []; perform(C, taps, END, S => l.push([S.x, S.y])); return b => { const q = l.find(p => p[0] >= at(b)); return q ? q[1] : null; }; }, y = trace(TAPS), low = trace(TAPS.map(([b]) => [b, .12])), ringY = b => { const h = y(b), l = low(b); return h + clamp((l - h) / 2, 0, 1.7) - .8; }; // rings hang between a long press and a quick tap, so both go through
  for (const [tap, to, , bells] of ROAD) { const stops = [tap, ...(bells || []).map(q => q[0]), to]; for (let i = 0; i < stops.length - 1; i++) { const n = stops[i + 1] - stops[i]; for (const b of n === 1 ? tap > 130 || i ? [] : [stops[i] + .5] : n === 2 ? [stops[i] + 1] : [stops[i] + 1, stops[i] + 2, stops[i] + 3]) if (y(b) != null) C.items.push({ t: 'hoop', x: at(b), y: ringY(b), beat: b }); } }
  const taken = new Set(C.items.filter(o => o.beat != null).map(o => o.beat)); let motes = 0;
  for (let b = 2; b < END; b += b >= 32 && b < 128 || b >= 132 ? .5 : 1) { const h = y(b); if (h == null || taken.has(b) || b === 60.5 || b === 61.5 /* these two rubbed against the recording */ || b % 1 && Math.floor(b / 2) % 2) continue; C.items.push({ t: 'mote', x: at(b), y: h - .8, note: tone(b), up: 0, beat: b }); motes++; }
  C.motes = motes; C.rings = C.items.filter(o => o.t === 'hoop').length; C.taps = TAPS.length;
};
// How much of the tune was played: notes, rings and taps on the beat, with taps and rings worth the most.
const WORTH = { mote: 1, flower: 1, hoop: 3, beat: 6 }, share = (S, C) => { let n = 0, all = 0; C.items.forEach((o, i) => { const v = WORTH[o.t]; if (v) { all += v; if (S.got[i]) n += v; } }); return all ? n / all : 0; };
const beatOf = S => (S.x - 1) / U;
root.Courses.play({ id: 'symphony', name: 'The Pale Orchard', line: 'One of the tunes, laid out as a road.', theme: 212, song: 'symphony', bpm: BPM, swift: 80, played: 1, card: '' }, write, shape);
root.Symphony = { U, V, BPM, BEATS, END, HUSH, SECTIONS, TAPS, ROAD, CHORDS, drum: b => force(DRUM, b), melody: b => force(TUNE, b), shine: b => force(SHINE, b), at, chord, tone, sectionAt, beatOf, HELLO: 'Tap as each ring closes on its lantern. Miss, and the tune carries you', share, perform, sag };
})(globalThis);
