// The babble: thieves, guards, owners and visitors. Made-up noises only, never words, worked out from little scores.
// CAST says who sounds like what. cue() turns a game event into a line, if this is a good moment. sing() plays it. Nothing here is needed to play.
const makeVoices = function (root) {
'use strict';
const { SR, TAU, clamp, dice, hash, pad, ends, tone, struck, IRON, TIN } = root.Band;

// ---- a mouth. A buzz pushed through three changing resonances: v is a list of [when 0..1, vowel], f of [when, pitch]. o.env shapes loudness, o.puff breath, o.purr the flutter of o.trem.
const MOUTH = { a: [740, 1150, 2500, 1], e: [530, 1840, 2500, .9], i: [310, 2200, 2950, .7], o: [560, 880, 2400, 1], u: [340, 850, 2250, .8], uh: [630, 1190, 2400, .9], U: [630, 1190, 2400, .9], m: [260, 1050, 2200, .35], n: [280, 1500, 2400, .35], r: [480, 1100, 1550, .8], l: [380, 1250, 2600, .5], b: [260, 780, 2100, .6], d: [300, 1700, 2600, .6], g: [290, 2000, 2300, .6] };
const along = (list, u) => { let i = 0; while (i < list.length - 2 && u > list[i + 1][0]) i++; const a = list[i], b = list[Math.min(i + 1, list.length - 1)]; return [a[1], b[1], b === a ? 0 : clamp((u - a[0]) / (b[0] - a[0] || 1), 0, 1)]; };
const at = (list, u) => { const [a, b, k] = along(list, u); return a + (b - a) * k; };
function say(x, t, len, f, v, vol, o = {}) {
  const s = Math.floor(t * SR), n = Math.min(Math.floor(len * SR), x.length - s), st = [0, 0, 0, 0, 0, 0], r = dice(o.seed || 5), size = o.size || 1, co = []; let p = 0, last = 0, amp = 0, loud = 1, puff = o.breath || .03, purr = o.trem ? .45 : 0, hz = 100;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    if (i % 32 === 0) {
      const [a, b, k] = along(v, u), A = MOUTH[a], B = MOUTH[b], q = k * k * (3 - 2 * k); amp = A[3] + (B[3] - A[3]) * q; for (let j = 0; j < 3; j++) { const w = (A[j] + (B[j] - A[j]) * q) * size, rr = Math.exp(-Math.PI * [90, 120, 190][j] / SR); co[j] = [2 * rr * Math.cos(TAU * Math.min(w, 6000) / SR), rr * rr, (1 - rr) * [1, .75, .45][j]]; }
      if (o.env) loud = at(o.env, u); if (o.puff) puff = at(o.puff, u); if (o.purr) purr = at(o.purr, u);
      const [c, d, m] = along(f, u); hz = c * (d / c) ** m;
    }
    p = (p + hz * (1 + (o.wob || 0) * Math.sin(TAU * (o.wr || 6) * i / SR) + (o.rough || 0) * (r() - .5)) / SR) % 1;
    const saw = p < .4 ? Math.sin(Math.PI * p / .4) ** 2 : 0, src = (saw - last) * 9 + (r() * 2 - 1) * puff; last = saw; let y = 0;
    for (let j = 0; j < 3; j++) { const c = co[j], z = src * c[2] + c[0] * st[j * 2] - c[1] * st[j * 2 + 1]; st[j * 2 + 1] = st[j * 2]; st[j * 2] = z; y += z; }
    x[s + i] += y * amp * loud * vol * Math.min(1, i / (SR * (o.att || .015))) * Math.min(1, (n - i) / (SR * .04)) * (purr ? 1 - purr + purr * Math.sin(TAU * o.trem * i / SR) : 1);
  }
  return x;
}

// ---- scores. "ho0>4*1.5" is an opening (h), a mouth (o), a slide in semitones (0 to 4) and a length. Two mouths glide. _ is a rest, C and V are picked from the speaker's own sounds, ! is louder.
const NEAR = { a: 'aU', e: 'ei', i: 'ie', o: 'ou', u: 'uo', U: 'Ua', m: 'm', r: 'r' }, STOP = 'bdg';
function read(score, c, seed) { // the same score never comes out quite the same twice: pitches, lengths and mouths drift with the seed
  const r = dice(seed), out = [], pick = s => s[Math.floor(r() * s.length)], drift = (r() - .5) * 1.6; let t = 0;
  for (const w of score.split(' ')) {
    const m = /^([CbdgmnwyhlrV]?)([aeiouUmrV]+|_)(-?\d+)?(?:>(-?\d+))?(?:\*([\d.]+))?(!?)$/.exec(w); if (!m) throw new Error('score ' + w);
    const len = (m[5] ? +m[5] : 1) * c.q * (.9 + r() * .2); if (m[2] === '_') { t += len; continue; }
    let on = m[1]; const say = [...m[2]].map(k => k === 'V' ? pick(c.v) : r() < .3 ? pick(NEAR[k]) : k); if (on === 'C') on = pick(c.c || 'bd'); if (on === 'V') { say.unshift(pick(c.v)); on = ''; }
    const a = +(m[3] || 0), b = m[4] === undefined ? a - .7 : +m[4], j = (r() - .5) * 1.4, k = c.span || 1; out.push({ t, len, on, say, a: a * k + j + drift, b: b * k + j + drift, vol: m[6] ? 1.15 : 1 }); t += len;
  }
  return { bits: out, len: t + .03 };
}
// A whole line in one breath, so each sound leans into the next.
function phrase(x, c, line, seed, shift = 0, vol = 1) {
  const L = line.len, f = [], v = [], env = [[0, 0]], puff = [], purr = [], hz = s => clamp(c.f * 2 ** ((s + shift) / 12), 62, 980), br = c.breath || .035;
  for (const b of line.bits) {
    const t = b.t / L, e = (b.t + b.len) / L, ms = .001 / L, d = e - t, on = b.on, go = t + Math.min(.045 / L, d * .3), top = b.vol, was = env[env.length - 1];
    if (was[0] < t - 2 * ms) env.push([was[0] + Math.min(20 * ms, (t - was[0]) / 2), 0]);
    f.push([t, hz(b.a)], [t + d * .25, hz(b.a + (b.b - b.a) * .15)], [e - d * .15, hz(b.b)]);
    const mouth = on === 'w' ? 'u' : on === 'y' ? 'i' : on === 'h' || !on ? b.say[0] : on; v.push([t, mouth], [go, b.say[0]]); b.say.forEach((k, i) => { const n = b.say.length; if (n > 1) v.push([go + (e - go) * (i + .25) / n, k], [go + (e - go) * (i + .75) / n, k]); }); v.push([e - 4 * ms, b.say[b.say.length - 1]]);
    if (STOP.includes(on) && on) env.push([t, 0], [t + 14 * ms, .02], [t + 24 * ms, top]); else if (on === 'm' || on === 'n') env.push([t, .45], [go, top]); else if (on === 'h') env.push([t, .12], [t + 25 * ms, .3], [t + 60 * ms, top]); else env.push([t, .3], [t + 18 * ms, top]);
    env.push([t + d * .6, top * .9], [e - 5 * ms, top * (c.stub ? .1 : .38)]);
    puff.push([t, on === 'h' ? .55 : br], [t + Math.min(70 * ms, d * .5), br], [e - 3 * ms, br]); const z = c.trem ? c.shake || .45 : b.say.includes('r') ? c.roll ?? .2 : 0; purr.push([t, z], [e - ms, z]);
  }
  env.push([1, 0]); f.push([1, f[f.length - 1][1]]); return say(x, 0, L, f, v, 6 * vol, { seed: seed + 3, size: c.z, rough: c.rough, wob: c.wob, wr: c.wr, trem: c.trem || 24, env, puff, purr, att: .008 });
}
// Every line is brought to the same loudness as a phone hears it, so a deep voice isn't lost and a shrill one doesn't stab.
function even(x) {
  let y = 0; for (let i = 0; i < x.length; i++) { y += .55 * (x[i] - y); x[i] = y; } // takes the edge off the highs
  const k = 1 - Math.exp(-TAU * 450 / SR), w = Math.floor(SR * .05); let lo = 0, l2 = 0, e = 0, peak = 0; const bins = [];
  for (let i = 0; i < x.length; i++) { lo += k * (x[i] - lo); const h = x[i] - lo; l2 += k * (h - l2); e += (h - l2) ** 2; peak = Math.max(peak, Math.abs(x[i])); if (i % w === w - 1 || i === x.length - 1) { bins.push(e); e = 0; } }
  let best = 0; for (let i = 0; i < bins.length; i++) best = Math.max(best, bins[i] + (bins[i + 1] || 0) + (bins[i + 2] || 0) + (bins[i + 3] || 0)); const top = .9 / (peak || 1), g = Math.min(.12 / Math.sqrt(best / (w * 4) + 1e-12), top * 2.4); if (g > top * .8) for (let i = 0; i < x.length; i++) x[i] = .9 * Math.tanh(x[i] * g / .9); else for (let i = 0; i < x.length; i++) x[i] *= g; // a deep voice is pressed a little, so its growl carries
  return ends(x, .001, .015);
}

// ---- the cast. f pitch, z how small the mouth is, q how quick, v and c their favourite mouths and openings, then their lines.
const GUARD = {
  spot: ['CV1>4*.8 CV9>12*1.9!', 'V5>12*1.4! CV11>5*1.3', 'CV0*.7 CV4*.7 CV11>7*2!'], lose: ['hm-1>2*1.4 CU0*.9 CV-2*.9 m-3>-6*1.8', 'CV3 CU0 V-2>-7*2.2', 'hU2 CV0*.8 CV-1*.8 CV-3>0*1.6'],
  hit: ['V11>-3*2.4!', 'CV9>5*.7! U3>-5*1.9', 'V12>3*1.2! CU-2*.8 CU-4'], hear: ['hU0>5*1.5', 'hm-1>7*1.8', 'CV0*.8 V2>8*1.4'], mutter: ['CU0*.8 m-1*.7 CV1*.8 CU-1*.7 m-3*1.2', 'm0*.6 CV-1*.8 CV0*.8 _*.5 CU-3>-5*1.3', 'CV1*.7 CV-1*.7 CV1*.7 m-4*1.4'], admire: ['V0>4*1.2 V5>-1*2.4', 'm1>5*1.2 CV6>2*2.2']
};
const CHIEF = { spot: ['hr-3>0*1 CV2*.8 CV9>6*2!', 'gr-2*.9 V7>1*2.3!', 'hr-2*.8 CV5*.7 CV5*.7 CV10>4*1.5!'], hit: ['gr3*.7 V8>-5*2.4!', 'V9>1*1.5! hr-3>-6*1.3'], hear: ['hr-2>1*1 hm0>4*1.4', 'hr0*.7 CV0>6*1.5'], mutter: ['hr-3*.9 CU0*.8 CV-2*.8 r-5*1.3', 'CV0*.8 CU-3*.8 hr-2>-5*1.5'] }; // clears his throat before everything
const DOZY = { woke: ['a-3>4*1.5 ao4>-5*3', 'm0*.7 ae-2>5*2 oU3>-6*2.2'] }; // one enormous yawn
const HURT = ['V10>-2*2.2!', 'CV8*.7! V6>-4*2'];
const CAST = {
  // thieves
  magpie: { f: 330, z: 1.22, q: .1, v: 'iae', c: 'wy', good: ['wi2>9*.9 yi9>14*.7', 'i5>3*.6 wi7>13*1', 'di4*.6 di7*.6 di12*.8', 'yu3>11*1.4'], prize: ['wi0>7 wi4>11 wi7>15*2 a16>11*1.8', 'yi0*.6 yi5*.6 yi9*.6 ya14>17*2.4!', 'u4>9*1.4 di9*.6 di12*.6 wa16>12*2'], away: ['hi12*.8 hi9*.8 hi12*.8 hi7*.8 wi4>14*1.5', 'ya7*.7 ha11*.7 ha9*.7 ha7*.7 i5>16*1.4', 'wi12>5*1.3 wi12>5*1.3 yi14>17*.8'], hurt: ['wa15>2*2.6! U-2*.9', 'i16>12*.7 a12>0*2.4!', 'wa10*.6 wa13*.6 e15>1*2.2!'], power: ['wi-3>16*4.4', 'wu0>4*1 wi4>17*3'] }, // chirps, always ending upwards
  velvet: { f: 165, z: .9, q: .19, v: 'uUo', c: 'mh', breath: .11, roll: .5, good: ['mr0>2*1.7', 'm3>0*1.4', 'hm0>4*1.3', 'mU2>-2*1.6'], prize: ['mr0>2*1.5 ao5>-3*2.8', 'hu0>3*1 mr3>-4*3', 'uo-2>5*1.7 r3>-1*2.2'], away: ['hm4*.7 hm2*.7 hm-1>-4*1.8', 'hu3*.7 hu1*.7 mr0>-5*2.4', 'm5>2*1 mr0*2'], hurt: ['au8>1*1.7! r-2>-5*1.7', 'ae9>4*1.2! hU0>-5*1.6', 'mr0>9*1 ao9>-3*2!'], power: ['hu6>-7*3.8', 'r-5>4*2 u4>-3*1.8'] }, // a low purr
  pocket: { f: 292, z: 1.45, q: .088, v: 'iuU', c: 'bd', stub: true, good: ['bi0*.9 bu5*.9', 'mi2*.8 bi0*.8', 'du0>4*1.2', 'bU0*.7 bU0*.7 bi7'], prize: ['bi0 du4 bi0 du7 wa12>9*2.6', 'bU0*.8 bU0*.8 bU3*.8 bi8 bi12>10*2', 'mi0>5*1.5 di7*.8 du4*.8 di12*2'], away: ['di7*.7 di5*.7 di7*.7 di5*.7 di9*.7 hu12>4*2', 'bu0*.7 bi5*.7 bu0*.7 bi5*.7 bi12>14*1.4', 'du9*.7 du7*.7 du5*.7 du4*.7 wi2>12*1.6'], hurt: ['mi12>3*1.7! bU0 bU-2', 'bu8*.8! U5>-3*2', 'di12*.7! di9*.7 du5*.7 m2>-3*1.8'], power: ['u-5>7*3 bo12*1.4', 'bU-3*.7 bU0*.7 bU4*.7 bo9>12*2.2'] }, // a small mouth going very fast
  dapper: { f: 136, z: .87, q: .15, v: 'oa', c: 'h', wob: .012, wr: 5.5, good: ['ho0>2 ho4>8*1.3', 'a6>2*1.8', 'hU0*.7 ho5>9*1.5', 'hm0>7*1.8'], prize: ['ho0 ho3 ho7>12*2.6', 'ao9>3*2 ho3*.8 ho8*1.5', 'hU-2*.8 ho2*.8 ha7*.8 ho10>14*1.8'], away: ['ha7*.8 ha5*.8 ha7*.8 ho0>9*2.2', 'ho9>5 ho7>3 hm0>7*1.8', 'ho0*.7 ho0*.7 ho4*.7 ao9>5*2'], hurt: ['oe11>2*2.2! hm-3>0*1.4', 'ho9*.6! ho5*.6 U2>-5*2', 'a12>0*2! hU-3*.8 hU-3>1'], power: ['bU0*.8 ra7>9*3', 'ho-5>0 ho0>5 a7>12*2.4'] }, // a rising hoh-hoh
  biscuit: { f: 262, z: 1.08, q: .11, v: 'aUi', c: 'wy', rough: .16, breath: .28, roll: .6, good: ['ya0>6*1', 'wU0>5*.8 wa3>8*.9', 'hU-4*.7 hU-4*.7 hU-3*.7', 'mi8>3*1.5'], prize: ['a-2>3*1 ru5>9*1.4 u10>6*3.2', 'ya4>9*.9 ya4>9*.9 au8>12*1.4 u12>7*2.4', 'r-6>-2*1.4 wa5>10*1 wa5>10*1 wa8>13*1.2'], away: ['ya5>9*.9 ya5>9*.9 ya8>13*1.2', 'hU0*.6 hU0*.6 hU0*.6 wa5>11*1.2', 'wa3>8*.9 _*.4 wa3>8*.9 au5>9*1.8'], hurt: ['yi16>9*1.1! yi13>6*1.1 m7>3*1.8', 'ya14>5*1.4! mi9>5*2.4', 'yi15>8*.9! yi15>8*.9 yi12>4*1.5'], power: ['r-7>-2*2.4 ra4>9*1.4', 'wU0>6*.7 wU2>8*.7 wU4>10*.7 wa7>13*1.2'] }, // a dog
  nan: { f: 232, z: 1, q: .155, v: 'uo', c: 'hd', wob: .034, wr: 5.2, breath: .07, good: ['u5>9*1.6', 'uo7>4*1.6', 'hu4>9 hu7*.8', 'm4>7*1.3'], prize: ['u2>11*2.2 wo10>5*2.2', 'uo7>12*1.4 du9*.7 du7*.7 du12>9*1.8', 'hu5 u9>14*2 uo10>4*1.8'], away: ['hi9*.7 hi7*.7 hi9*.7 hu4>-1*1.8', 'hu9*.7 hu5*.7 hu7*.7 u2>9*1.8', 'du4*.7 du7*.7 u11>5*2.2'], hurt: ['uo10>13*1! oU11>1*2.2', 'u14>4*2.2! dU2*.8 dU0', 'ho12*.6! u10>2*1.8 m2>-1*1.2'], power: ['hu0 hu4 du9>7*2.6', 'u4>12*1.8 di12*.7 di9*1.2'] }, // ooh
  flourish: { f: 170, z: 1.25, q: .17, v: 'ai', c: 'bd', wob: .03, wr: 6.4, roll: .65, span: 1.2, good: ['ra2>7*1.3', 'hi4*.7 ha9>12*1.2', 'ri0*.7 a7>10*1.3', 'o3>8*1.6'], prize: ['ra0>12*2.2 da12*.7 a16>14*2', 'di0*.6 di4*.6 di7*.6 ra12>16*2.6!', 'oa14>2*2 ri4*.7 a12>14*2'], away: ['ha12*.6 ha9*.6 ha7*.6 ri5>17*2.2', 'bi0*.7 bi0*.7 ba7*.7 ra12>7*2.4', 'u16>4*2.2 da7*.7 da12*1.2'], hurt: ['ra14>2*2.2! U0*.8', 'i17>11*.8! i15>9*.8 a7>-4*1.8', 'oa12>0*1.4! hm-2>-4*1.6'], power: ['ri-5>7*3 a12*1', 'ra-3>9*2.4 di14*.8'], reveal: ['da5*.7! ra12>15*3!', 'di7*.5 di7*.5 ra14>12*3!', 'o0>14*1.6 da16>15*2.2!'] }, // every remark is a drum roll and a bow
  // guards, by building
  hotel: { f: 126, z: .98, q: .13, v: 'Uo', c: 'hb', ...GUARD }, museum: { f: 100, z: .84, q: .175, v: 'uU', c: 'mn', span: .8, ...GUARD }, factory: { f: 162, z: 1.24, q: .092, v: 'ie', c: 'dn', stub: true, ...GUARD }, ship: { f: 112, z: .9, q: .14, v: 'aU', c: 'rg', rough: .24, roll: .35, ...GUARD }, theatre: { f: 204, z: 1.06, q: .15, v: 'ao', c: 'wl', wob: .022, span: 1.35, ...GUARD },
  // owners
  chef: { f: 250, z: 1.12, q: .095, v: 'iaU', c: 'bd', wake: ['mi2 ba7*.8 di11>9*1.4! ba4*.8 bi0*1.4', 'a9>4*1.3! di7*.7 di5*.7 di4*.7 bU0*1.5', 'bi0*.7 bi4*.7 bi7*.7 ba12>3*2.4!'] },
  singer: { f: 418, z: 1.05, q: .17, v: 'a', c: 'l', wob: .03, wr: 6.2, wake: ['la0*.8 la4*.8 a7>9*4!', 'i0>7*1.4 a12*3.6!', 'a7*.7 a9*.7 a7*.7 a5*.7 a12>11*3!'] },
  butler: { f: 118, z: 1.1, q: .15, v: 'Ue', c: 'h', breath: .09, stub: true, wake: ['hm0*.8 hm0*.8 _*.4 U4>-1*2', 'hU2*.7 _*.5 hm5>0*2', 'hm-2*.7 hm0*.7 eU5>2*1.8'] },
  king: { f: 205, z: .9, q: .14, v: 'oUa', c: 'bw', trem: 11, shake: .16, wake: ['bo0 bU3 ba8>2*2.8!', 'wa7>3*1.6! bU0*.7 bU0*.7 bo-2*1.7', 'mU0*.8 bo5*.8 wo10>1*2.6!'] },
  mummy: { f: 84, z: .78, q: .22, v: 'oU', c: 'm', rough: .13, breath: .2, wake: ['m0>3*1.6 ro3>-3*3.6', 'ru-2>4*2 Uo4>-4*3', 'm0*.8 U5>2*1.2 mo1>-4*2.8'] },
  rex: { f: 178, z: .76, q: .16, v: 'ao', c: 'g', rough: .45, breath: .5, trem: 27, wake: ['ra0>8*1.8 ao8>-6*5!', 'gr-5*1.6 ra3>9*1.4 a9>-4*3.6!', 'ra5>7*1 ra5>7*1 ao9>-5*4!'] },
  knight: { f: 134, z: .7, q: .16, v: 'ou', c: 'h', wake: ['ho3>-1*1.6 ho0>-5*2', 'uo0>4*1.4 o4>-4*2.2', 'ho0*.9 ho0*.9 u5>-3*2'], with: x => [610, 480, 690].forEach((f, i) => struck(x, i * .09, f, IRON, .12, .5)) },
  bear: { f: 116, z: .84, q: .17, v: 'oU', c: 'mw', rough: .24, breath: .2, wake: ['mo0>5*1.6 U5>-4*2.6!', 'wU-2 wU0 o6>-4*2.6!', 'm0*.8 mo4*.9 oa7>-3*2.4!'] },
  jack: { f: 214, z: 1.42, q: .1, v: 'ie', c: 'h', stub: true, wake: ['i-5>12*2.4 hi12*.7 hi10*.7 hi12*.7 hi7*.9', 'hi7*.7 hi9*.7 hi11*.7 hi12*.7 i14>2*2.4', 'e-7>9*2 _*.4 hi9*.7 hi9*.7 he12>5*1.6'], with: x => tone(x, 0, .5, 330, 700, .1, { shape: 1, wob: .28, wr: 15, curve: 2.4 }) },
  duck: { f: 420, z: 1.3, q: .115, v: 'ae', c: 'w', rough: .16, stub: true, wake: ['wae0>4*1.5! wae0>4*1.5', 'wa2>5*1 wa2>5*1 we5>-3*2.2!', 'wae4>6*1.6! wU0*.8 wU0*.8 wU-1*.9'] },
  captain: { f: 176, z: .94, q: .125, v: 'aUi', c: 'rg', rough: .12, roll: .5, wake: ['ra0>5*1.2 mi7*.8 ga9>2*2.4!', 'ar8>3*2.4! gU0*.8 gU-2', 'gi2*.7 ra5*.7 gi2*.7 ra10>1*2.4!'] },
  pirate: { f: 292, z: .95, q: .2, v: 'uo', c: 'h', breath: .3, wob: .035, wr: 5, wake: ['uo-2>8*3 u8>-3*3', 'hu7*.8 hu3*.8 ou8>-4*3.8', 'u0>5*1.5 u5>1*1.2 uo2>10*2.8'] },
  walrus: { f: 126, z: .82, q: .15, v: 'aU', c: 'w', rough: .36, breath: .4, stub: true, wake: ['ar3>5*1.6! ar3>5*1.6!', 'ar5>1*1.4! ar3>0*1.2 Ur-2>-5*1.6', 'wa0*.8 ar7>3*1.5! ar7>2*1.7!'] },
  panto: { f: 400, z: .92, q: .13, v: 'ie', c: 'y', trem: 13, shake: .5, breath: .14, wake: ['ie9>11*1.4 ea11>-5*4!', 'e4>8*1 ie12>-4*4!', 'ie11>2*2.6! br-9*.8 br-10*1'] },
  ballerina: { f: 505, z: 1.24, q: .14, v: 'oui', c: 'my', breath: .07, wake: ['mo0*.8 i7>9*1.5 u4>2*1.4', 'o9>5*1.2! mi4*.7 yu7*.7 i11>9*1.4', 'yu0*.6 yi4*.6 yu7*.6 o11>3*2'] },
  magician: { f: 208, z: 1.04, q: .12, v: 'ao', c: 'bd', wob: .01, wake: ['a0*.8 bra2*.8 ga4*.8 bo7*.8 a12>10*2.6!', 'uo-3>9*2.6 do12*.8 do5*1.6', 'da0*.7 di3*.7 da5*.7 di8*.7 o12>5*2.2!'].map(s => s.replace('br', 'r')) },
  // visitors
  walker: { f: 262, z: 1.12, q: .16, v: 'ae', c: 'h', breath: .08, scream: ['ea7>15*1 a15>10*3.6!', 'a12*.6 a14*.6 a16>8*3!', 'hu4>8 ea9>16*1 a16>6*2.6!'], sleep: ['m0>2*1.4 mU2>-4*2', 'mu0*.8 m-2*.8 hu1>-5*2.2'] },
  tour: { f: 215, z: 1.05, q: .15, v: 'oa', c: 'h', crew: [0, 4.3, -5], hello: ['u0>6*1.8 a6>1*2.2', 'o4>8*1.2 o7>1*2.2', 'a0>5*1.2 u6>3*1 a8>2*1.8'] },
  wrapper: { f: 372, z: 1.32, q: .08, v: 'iu', c: 'dy', hello: ['di0*.9 di4*.9 di7*.9 yu12>9*1.8', 'yi7*.8 du4*.8 yi7*.8 du4*.8 di12*1.6', 'mi0>7*1.6 di9*.8 di9*.8 wi12>14*1.2'] },
  conga: { f: 188, z: 1.02, q: .12, v: 'ea', c: 'h', rough: .05, crew: [0, 7.2, 3.8], hello: ['a0*.9 a0*.9 a0*.9 _*.5 he7>5*2!', 'ho2*.9 ho2*.9 _*.4 he5*.9 ha9>7*2!', 'e4*.8 e4*.8 e2*.8 _*.4 oe9>5*2.2!'] },
  understudy: { f: 200, z: .92, q: .16, v: 'oa', c: 'r', wob: .028, wr: 5.8, roll: .4, hello: ['ho0*.8 ra5>7*1.4 ao9>2*2.8!', 'a7>9*2! ra4*.8 ro0>-5*2.2', 'uo-2>4*1.4 ra7*.8 a12>5*2.6!'], out: ['ha4>0*1 ho-1>-6*2.4', 'o7>2*1.6 hU0>-5*1.8'] },
  rival: { f: 250, z: 1.34, q: .088, v: 'ei', c: 'ny', breath: .1, hello: ['ni0*.8 ne3*.8 nU-1>6*1.7', 'hi2*.8 _*.3 ne5>1*1.8'], out: ['ni7*.7 hi9*.7 hi7*.7 hi9*.7 he4*1.2', 'ne0>9*1.6 hi11*.6 hi9*.7'], hit: ['ne12>-1*2.2! nU-3*.9', 'i11*.6! ni8*.6 eU5>-4*2'] }
};
const ranks = p => { const c = CAST[p], base = { f: c.f, z: c.z, q: c.q, v: c.v, c: c.c, rough: c.rough, wob: c.wob, span: c.span, roll: c.roll }; CAST[p + '-chief'] = { ...base, f: c.f * (p === 'theatre' ? .6 : .7), z: c.z * .86, q: c.q * 1.12, rough: (c.rough || 0) + .1, roll: .55, ...CHIEF }; CAST[p + '-dozy'] = { ...base, f: c.f * .88, q: .16, breath: .16, ...DOZY }; }; // a building's head guard and its dozy one, made from the usual one
for (const p of ['hotel', 'museum', 'factory', 'ship', 'theatre']) ranks(p);
const OWNERS = { hotel: ['chef', 'singer', 'butler', 'king'], museum: ['mummy', 'rex', 'knight'], factory: ['bear', 'jack', 'duck'], ship: ['captain', 'pirate', 'walrus'], theatre: ['panto', 'ballerina', 'magician'] }, FOLK = { hotel: 'walker', museum: 'tour', factory: 'wrapper', ship: 'conga', theatre: 'understudy' }, THIEVES = ['magpie', 'velvet', 'pocket', 'dapper', 'biscuit', 'nan', 'flourish'], owned = new Set(Object.values(OWNERS).flat());
for (const o of owned) CAST[o].hit = HURT;

// ---- lines: who, what about, and which of their versions.
const OWN = {}; // buildings that came in a file of their own
const plans = {}, count = (who, mood) => CAST[who][mood].length;
const plan = (who, mood, i) => { const k = `v-${who}-${mood}-${i}`; if (!plans[k]) { const seed = hash(k) % 99991, line = read(CAST[who][mood][i], CAST[who], seed); plans[k] = { key: k, len: line.len, make: () => { const c = CAST[who], x = pad(line.len + .03 + (c.with ? .15 : 0)); for (const [j, s] of (c.crew || [0]).entries()) phrase(x, j ? { ...c, f: c.f * (1 + j * .004), z: c.z * [1, 1.12, .9][j] } : c, j ? read(CAST[who][mood][i], c, seed + j) : line, seed + j, s, j ? .7 : 1); if (c.with) { let m = 0; for (const s of x) m = Math.max(m, Math.abs(s)); const y = pad(x.length / SR); c.with(y); for (let n = 0; n < x.length; n++) x[n] += (y[n] || 0) * m * 3; } return even(x); } }; } return plans[k]; };
// Stand-ins: a dozy guard who is awake is a plain guard slowed down, and a head guard mutters about everything.
const part = (who, mood) => { const [p, kind] = who.split('-'); if (CAST[who] && CAST[who][mood]) return [who, mood, 1]; if (kind === 'chief' && CAST[who] && CAST[who].mutter) return [who, 'mutter', 1]; if (kind === 'dozy' && CAST[p] && CAST[p][mood]) return [p, mood, .88]; return null; };
function needs(p, thief) { // soonest first, and never more than sixty
  const list = [], add = (who, ...moods) => { for (const m of moods) if (CAST[who] && CAST[who][m]) for (let i = 0; i < count(who, m); i++) { const q = plan(who, m, i); list.push([q.key, q.make]); } }; if (!OWNERS[p]) return list;
  add(thief, 'good'); add(p, 'hear', 'spot'); add(thief, 'hurt', 'prize', 'away'); add(p, 'lose', 'hit', 'mutter'); add(thief, 'power', 'reveal'); for (const o of OWNERS[p]) if (o !== 'king') add(o, 'wake'); add(FOLK[p], 'hello', 'scream', 'sleep', 'out'); if (OWN[p]) for (const [who, ...moods] of OWN[p].lines || []) add(who, ...moods); add(p + '-chief', 'spot', 'hear', 'hit', 'mutter'); add(p, 'admire'); add(p + '-dozy', 'woke'); add('rival', 'hello', 'out', 'hit'); return list.slice(0, 60);
}

// ---- manners. One voice at a time; the small stuff waits for a quiet moment and stays quiet. mood: [how much it matters, seconds before the same again, loudness, how long it will wait its turn]
const RULE = { caught: [5, 0, 1, 0], hurt: [4, 1.2, .95, .12], wake: [4, 1, 1, .9], scream: [4, 1, 1, .5], prize: [3, 14, .92, .4], power: [3, 1, .86, .3], reveal: [4, 1, .95, .5], away: [3, 16, .95, .6], spot: [3, 1.8, .95, .35], hit: [3, .7, .88, .25], woke: [3, 2, .8, .3], hello: [2, 4, .72, .3], out: [2, 2, .7, .3], hear: [2, 1.8, .74, .1], lose: [2, 3, .66, .3], admire: [2, 3, .6, .3], shout: [2, 2, .72, .2], sleep: [1, 5, .45, 0], good: [1, 3.2, .44, 0], mutter: [0, 9, .58, 0] };
let clock = 0, until = 0, prio = 0, recent = [], held = 0, bags = 0, me = 'magpie'; const last = {}, turns = {}, rand = () => root.Math.random();
const next = (who, mood) => { const k = who + mood, n = count(who, mood), was = turns[k]; return turns[k] = was === undefined ? Math.floor(rand() * n) : (was + 1 + Math.floor(rand() * (n - 1))) % n; }; // any version but the last one
const pass = dt => { if (dt > 0 && dt < 1) clock += dt; }, reset = () => { until = clock; recent = []; held = bags = 0; for (const k in last) delete last[k]; };
// Is this a good moment? Returns the options for Music.play('voice', …), or null.
function ask(who, mood, o = {}, as = mood) {
  const [weight, gap, vol, wait] = RULE[as], seat = part(who, mood); if (!seat) return null; const id = who + '/' + as, left = until - clock;
  if (last[id] !== undefined && clock - last[id] < gap) return null; if (weight < 5 && left > 0 && (left > wait || weight < prio)) return null;
  recent = recent.filter(t => clock - t < 8); if (weight <= 2 && recent.length >= 3 || weight <= 1 && clock - until < 1.3 && recent.length) return null;
  const i = next(seat[0], seat[1]), after = weight < 5 ? Math.max(0, left, o.after || 0) : o.after || 0, rate = seat[2] * (.965 + rand() * .07); last[id] = clock; until = clock + after + plan(seat[0], seat[1], i).len / rate; prio = weight; recent.push(clock);
  return { who: seat[0], mood: seat[1], i, rate: +rate.toFixed(3), after: +after.toFixed(3), vol: +(vol * (o.near ?? 1)).toFixed(2), big: weight > 2, ...(o.x === undefined ? {} : { x: o.x }) };
}
// The line itself, through the player. Without a version it picks one, so it can be called from any effect.
function sing(S, o) { const c = CAST[o.who]; if (!c || !c[o.mood]) return; const q = plan(o.who, o.mood, o.i ?? next(o.who, o.mood)), rate = o.rate || .97 + rand() * .06; if (o.big !== false) S.duck(.22, q.len + (o.after || 0)); S.buf(q.key, q.make, o.after || 0, (o.vol ?? .9) * LOUD, { wet: o.wet ?? .16, rate }); }
const LOUD = .8, POWER = new Set(['glide', 'fade', 'light', 'bow', 'zoom', 'tea', 'swap']), OUCH = new Set(['hurt', 'splash', 'slapped', 'fell', 'heckled', 'clonked', 'bopped', 'squashed', 'hooked', 'grabbed', 'scooped', 'train', 'barrel']), BONK = new Set(['bonk', 'slip', 'jelly', 'trapdoor', 'bowled', 'jewels']);
// Who has something to say about this? name is the effect the event plays.
function cue(name, o, e, run, thief) {
  if (!run || !OWNERS[run.loc]) return null; if (CAST[thief]) me = thief; const by = e.g || e.o, x = o.x, dog = by && by.dog, boss = by && owned.has(by.id) ? by.id : '', g = boss || run.loc + (by && (by.type === 'chief' || by.type === 'dozy') ? '-' + by.type : '');
  const own = OWN[run.loc] && OWN[run.loc].cue && OWN[run.loc].cue(name, { ask, me, x, by, who: g, boss, o, e, run }); if (own !== undefined) return own;
  if (name === 'grab') { held = held > 0 ? held - 1 : rand() < .5 ? 0 : 1; if (held) return null; const a = ask(me, 'good', { x, after: .1 }); held = a ? 2 : 0; return a; }
  if (name === 'bag' && bags++ % 2) return null; if (name === 'treasure' || name === 'bag') return ask(me, 'prize', { x, after: .1 }); if (name === 'escape') return ask(me, 'away', { after: .15 }); if (name === 'caught') return ask(me, 'hurt', { after: .05 }, 'caught');
  if (name === 'phew') return ask(me, 'good', { x, after: .05 }, 'lose'); // a chirp of relief
  if (name === 'swapped') return ask(me, 'reveal', { x, after: .1 });
  if (POWER.has(name)) return ask(me, 'power', { x, after: .12 }); if (OUCH.has(name)) return ask(me, 'hurt', { x, after: .04 });
  if (e.type === 'rivalHit') return ask('rival', 'hit', { x, after: .06 }); if (name === 'rival' || name === 'rival-take') return ask('rival', 'hello', { x }); if (name === 'rival-out') return ask('rival', 'out', { x });
  if (name === 'scream') return ask('walker', 'scream', { x }); if (name === 'pinch') return ask('walker', 'sleep', { x, after: .25 }); if (['crowd', 'wrapped', 'conga', 'understudy'].includes(name)) return ask({ crowd: 'tour', wrapped: 'wrapper' }[name] || name, 'hello', { x, after: .1 }); if (name === 'bowout') return ask('understudy', 'out', { x });
  if (!by || dog) return null; if (name === 'wake' || name === 'shout') return boss ? ask(boss, 'wake', { x, after: name === 'wake' ? .12 : 0 }, name) : null;
  if (BONK.has(name)) return ask(g, 'hit', { x, after: name === 'trapdoor' ? .15 : .06 }); if (boss) return null;
  if (name === 'spotted') return ask(g, 'spot', { x, after: .05 }); if (name === 'huh' || name === 'hm' || name === 'shrug' || name === 'twin-touched') return ask(g, 'hear', { x }); if (name === 'admire' || name === 'inspect') return ask(g, 'admire', { x }); if (name === 'woke') return ask(run.loc + '-dozy', 'woke', { x });
  return null;
}
// A guard near you: giving up the search, or just passing the time.
const near = (what, g, run, at, close) => ask(run.loc + (g.type === 'chief' || g.type === 'dozy' ? '-' + g.type : ''), what, { x: at, near: .55 + .45 * close });
// A new building's people: { cast: { [who]: voice }, owners: [ids], folk: id, rules: { [mood]: [...] }, lines: [[who, ...moods]] to make ahead, cue(name, { ask, me, x, by, who, boss, o, e, run }) }. The cast holds the building's own id: its guards.
function join(id, v = {}) {
  Object.assign(CAST, v.cast); if (!CAST[id]) return; CAST[id] = { ...GUARD, ...CAST[id] }; const given = { ...CAST }; ranks(id); for (const r of ['-chief', '-dozy']) if (given[id + r]) Object.assign(CAST[id + r], given[id + r]);
  OWNERS[id] = v.owners || []; for (const o of OWNERS[id]) { owned.add(o); CAST[o].hit = CAST[o].hit || HURT; } FOLK[id] = v.folk; Object.assign(RULE, v.rules); OWN[id] = v;
}
root.Voices = { join, GUARD, HURT, needs, say, cue, near, ask, sing, pass, reset, plan, part, count, CAST, OWNERS, FOLK, THIEVES, RULE, get me() { return me; } };
};
makeVoices(globalThis); Voices.source = makeVoices.toString();
