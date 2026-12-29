// The Wall of Woe: one tall picture of each building, with a mark on every floor where the player has been caught. The first half is rules, the second half is drawing. For show only.
((root) => {
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null), TOP = C.T.top, CAP = 99, MOST = { places: 16, text: 40 }, OFTEN = 5;
  const whole = (v, most) => Number.isFinite(v) && v > 0 ? Math.min(most, Math.floor(v)) : 0, obj = o => !!o && typeof o === 'object' && !Array.isArray(o), ok = k => /^[a-z][a-z0-9]{1,15}$/.test(k) && !(k in {});

  // ---- what caught them. core.js says it in words (run.how); the wall keeps a short code. Words it doesn't know, from a building with its own guards, are kept as they are.
  const PLAIN = { 'Outrun by a guard': 'chase', 'Heard by a dog': 'dog', 'Caught in the spotlight': 'light', 'Caught on camera': 'camera', 'Far too noisy': 'noise', 'Walked into a guard': 'walk', 'Found by the detective': 'sleuth', 'Met a guard coming to help': 'mate' };
  const low = s => s[0].toLowerCase() + s.slice(1), sleeper = how => Object.keys(C.NAMED).find(k => /^[A-Z]/.test(C.NAMED[k]) && how === `Woke ${low(C.NAMED[k])}`);
  function code(how) { if (typeof how !== 'string' || !how) return ''; if (Object.hasOwn(PLAIN, how)) return PLAIN[how]; const id = sleeper(how), odd = Object.keys(C.LIFT.ends).find(k => C.LIFT.ends[k] === how); return id ? 'woke:' + id : odd ? 'odd:' + odd : how.slice(0, MOST.text); }
  // Back to the game's own words. Null when they aren't known: nothing was written down, or it came from a building that isn't here.
  function words(why) { const [kind, id] = why.split(':'); return !why ? null : Object.keys(PLAIN).find(k => PLAIN[k] === why) || (kind === 'woke' && Object.hasOwn(C.NAMED, id) ? `Woke ${low(C.NAMED[id])}` : kind === 'odd' && Object.hasOwn(C.LIFT.ends, id) ? C.LIFT.ends[id] : /^(woke|odd):|^[a-z]+$/.test(why) ? null : why); }
  // Two ways to say each, so a second look isn't the same. The joke is on the building. After "Last time, " the first letter goes small.
  const SAY = {
    chase: ['sandwich', 'A guard saw you and outran you. They dropped a good sandwich to do it.', 'A guard ran you down. They’ve needed a sit-down ever since.'],
    dog: ['bone', 'A dog heard you. It would like you to know that it was very brave.', 'A dog heard you, told everybody, and got a biscuit for it.'],
    light: ['lamp', 'A guard came to see who was in the spotlight, and stayed to take a bow.', 'You were caught in the spotlight. The guard wanted a turn in it.'],
    camera: ['photo', 'The camera saw you and called a guard. It’s the best photo it ever took.', 'The camera called a guard. It had waited all night for something to happen.'],
    noise: ['tin', 'A guard came to see what the noise was, and screamed louder than you did.', 'A guard heard something and came to look. They had hoped it was the tea trolley.'],
    sleuth: ['glass', 'The detective followed the clues straight to you. The clues were your feet.', 'The detective found you, wrote it all down, and lost the pencil.'],
    mate: ['whistle', 'A guard came running to help a friend, and found you instead.', 'One guard called for help. For once, somebody actually came.'],
    walk: ['plaster', 'You and a guard walked into each other. The guard needed the plaster.', 'You bumped into a guard, who said sorry first and then remembered.'],
    '': ['label', 'Nobody wrote down how. The guard couldn’t find a pencil.', 'Nobody wrote down how. Every guard says it was them.']
  };
  const WOKE = ['woke up and wanted it back. Some people can’t share.', 'woke up, and was not at their best.'], own = (loc, why) => { const w = ((root.Houses || {})[loc] || {}).woe, a = w && Object.hasOwn(w, why) ? w[why] : null; return Array.isArray(a) && a.length > 1 && a.slice(1).every(s => typeof s === 'string' && s) ? a : null; };
  // The mark and the line for a cause. n picks which of the lines. A building may bring its own in house-<id>.js: woe: { 'Gave a guard an excuse': ['boot', 'A line.', 'Another.'] }.
  function cause(loc, why, n = 1) {
    const [kind, id] = why.split(':'), one = a => a[1 + (n - 1) % (a.length - 1)], mine = own(loc, why); if (mine) return { mark: Object.hasOwn(CALLED, mine[0]) ? mine[0] : 'flag', line: one(mine) }; if (Object.hasOwn(SAY, why)) return { mark: SAY[why][0], line: one(SAY[why]) };
    if (!words(why)) return { mark: SAY[''][0], line: one(SAY['']) }; if (kind === 'woke') return { mark: 'nightcap', line: `${C.NAMED[id]} ${WOKE[(n - 1) % 2]}` };
    return kind === 'odd' && id ? { mark: 'lift', line: `The lift stopped somewhere odd. ‘${words(why)}’, says the report.` } : { mark: 'flag', line: `The report says ‘${why}’. The building is far too proud of it.` };
  }

  // ---- what is kept: woe: { building: { floor: [how many times, the last cause, its run's number, what the bag was worth, the best thing in it, who as] } }. What isn't known is 0, -1 or ''.
  // Hard limit: 16 buildings of ten floors, 40 letters for a cause, 24 for a thing, 16 for a thief. Nine buildings with a catch on every floor are about 4 KB.
  const name = (v, most) => typeof v === 'string' && v.length <= most && /^[a-z][a-z0-9]*$/i.test(v) ? v : '', BLANK = [0, '', 0, -1, '', ''];
  function entry(e) { if (!Array.isArray(e) || !whole(e[0], CAP)) return null; const why = typeof e[1] === 'string' ? e[1].replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, MOST.text) : '', o = [whole(e[0], CAP), why, whole(e[2], 1e7), Number.isFinite(e[3]) && e[3] >= 0 ? whole(e[3], 1e9) : -1, name(e[4], 24), name(e[5], 16)]; while (o.length > 1 && o.at(-1) === BLANK[o.length - 1]) o.pop(); return o; }
  function clean(w) {
    const all = Object.entries(w).filter(([k, v]) => ok(k) && obj(v)), known = k => Object.hasOwn(C.LOCATIONS, k), out = {};
    for (const [k, v] of [...all.filter(([k]) => known(k)), ...all.filter(([k]) => !known(k))]) { if (Object.keys(out).length >= MOST.places) break; const F = {}; for (let f = 1; f <= TOP; f++) { const e = Object.hasOwn(v, f) && entry(v[f]); if (e) F[f] = e; } if (Object.keys(F).length) out[k] = F; } return out;
  }
  // Saves from before the wall. A front page about being caught says where, how and when. A bag the player lost says where and how. A bag story doesn't name its building, but an owner woken in it does. A framed mistake proves one catch there.
  // One catch can be in all of them, so the same floor and cause is counted by whichever saw it most often: never more than is certain. Giving up leaves no cause and isn't counted.
  function past(old) {
    const seen = {}, list = a => Array.isArray(a) ? a : [], real = k => typeof k === 'string' && Object.hasOwn(C.LOCATIONS, k), fl = f => Number.isInteger(f) && f > 0 && f <= TOP, home = Object.fromEntries(Object.entries(C.OWNERS).flatMap(([loc, a]) => a.map(o => ['woke:' + o[0], loc]))), runs = whole(old.runs, 1e7), as = n => (C.THIEVES.find(t => t.name === n) || {}).id;
    const put = (loc, f, why, from, id, e) => { const F = seen[loc] = seen[loc] || {}, K = F[f] = F[f] || {}, k = K[why] = K[why] || { page: new Set(), bag: new Set(), e: null }; k[from].add(id); if (!k.e || (e[2] || 0) > (k.e[2] || 0)) k.e = e; };
    list(old.papers).forEach((p, i) => { if (!obj(p) || p.how !== 'caught' || !real(p.loc) || !fl(p.f)) return; const why = code(p.why); if (why) put(p.loc, p.f, why, 'page', i, entry([1, why, runs - i, p.sum, p.got, p.who])); });
    for (const b of [...list(old.bags), ...list(old.stories)]) for (const [i, c] of (obj(b) ? list(b.chain) : []).entries()) { if (!obj(c) || c.name !== 'You' || c.cpu !== false || !fl(c.floor)) continue; const why = code(c.how), loc = real(b.loc) ? b.loc : home[why]; if (why && loc) put(loc, c.floor, why, 'bag', whole(c.add, 1e9), entry([1, why, 0, i ? -1 : c.add, '', as(c.as)])); }
    const woe = {}; for (const loc in seen) { woe[loc] = {}; for (const f in seen[loc]) { const K = Object.values(seen[loc][f]), last = K.map(k => k.e).sort((a, b) => (b[2] || 0) - (a[2] || 0))[0]; woe[loc][f] = [Math.min(CAP, K.reduce((n, k) => n + Math.max(k.page.size, k.bag.size), 0)), ...last.slice(1)]; } }
    if (obj(old.oops)) for (const id of ['heavy', 'dear', 'fast', 'near']) { const e = old.oops[id]; if (obj(e) && real(e.loc) && fl(e.f) && whole(e.n, 1e9)) { const F = woe[e.loc] = woe[e.loc] || {}; if (!F[e.f]) F[e.f] = [1]; } } return woe;
  }
  const load = old => ({ woe: clean(old && obj(old.woe) ? old.woe : past(old || {})), woeAt: whole((old || {})[old && obj(old.woe) ? 'woeAt' : 'runs'], 1e7) }) /* woeAt: runs played before anything was written down here. Above 0, nobody can say ‘never’ */;
  // Caught, and not given up. Daily heists don't count: everybody plays them as somebody else. Gives back true for the first time in this building.
  function add(woe, run, how, sum, no, who) {
    if (how !== 'caught' || run.over !== 'caught' || run.daily || run.cold || !ok(run.loc)) return false; const first = !Object.hasOwn(woe, run.loc), F = first ? {} : woe[run.loc], was = F[run.f], best = run.load.filter(i => C.THING[i.kind]).sort((a, b) => b.v - a.v)[0];
    if (first && Object.keys(woe).length >= MOST.places) return false; const e = entry([(was ? was[0] : 0) + 1, code(run.how), no, Math.round(sum), best ? best.kind : '', who]); if (!e) return false; F[run.f] = e; woe[run.loc] = F; return first;
  }

  // ---- the words
  const n = v => Math.round(v).toLocaleString('en-GB'), times = k => k === 1 ? 'once' : k === 2 ? 'twice' : k >= CAP ? `${CAP} times or more` : `${k} times`, floors = (woe, loc) => Object.keys(woe[loc] || {}).map(Number);
  const spotless = (save, loc, f) => !(save.woe[loc] || {})[f] && ((save.rooms || {})[loc] || [])[f - 1] >= OFTEN;
  // Buildings the player is known to have been in, in the street's order. With no proof of any: the one they are standing outside.
  function places(save, L = C.LOCATIONS) { const all = Object.keys(L).filter(k => floors(save.woe, k).length || ((save.rooms || {})[k] || []).some(v => v > 0) || (save.papers || []).some(p => p.loc === k)); return all.length ? all : Object.hasOwn(L, save.loc) ? [save.loc] : [Object.keys(L)[0]]; }
  // The wall opens at the latest catch.
  const newest = (save, list) => { let at = null, best = 0; for (const k of list) for (const e of Object.values(save.woe[k] || {})) if ((e[2] || 0) > best) { best = e[2]; at = k; } return at || [save.loc, ...list].find(k => list.includes(k) && floors(save.woe, k).length) || list[0]; };
  function tell(save, loc, f) {
    const e = (save.woe[loc] || {})[f], rob = ((save.rooms || {})[loc] || [])[f - 1] || 0; if (!e) return { title: `Floor ${f}: ${save.woeAt ? 'no catch on record' : 'never caught'}`, line: spotless(save, loc, f) ? `Robbed ${times(rob)}${save.woeAt ? '. If they ever caught you, they lost the paperwork.' : ', and they still think it’s mice.'}` : '', small: '' };
    const [k, why = '', run = 0, sum = -1, got = ''] = e, { line } = cause(loc, why, k), thing = got && Object.hasOwn(C.THING, got) ? C.THING[got] : '', bag = sum < 0 ? '' : !sum ? 'nothing in the bag' : `${n(sum)} in the bag${thing ? ` · best thing: ${thing}` : ''}`;
    return { title: `Floor ${f}: caught ${times(k)}`, line: k > 1 && words(why) ? `Last time: ${low(line)}` : line, small: run ? `Run ${n(run)}${bag && ' · ' + bag}` : bag && bag[0].toUpperCase() + bag.slice(1) };
  }
  function sum(save, loc) { const F = floors(save.woe, loc), k = F.reduce((s, f) => s + save.woe[loc][f][0], 0); return !k ? save.woeAt ? 'No catches on record here. The guards are looking for the paperwork.' : 'Never caught here. The guards say you’re just shy.' : `Caught here ${k > 2 ? `${n(k)} times` : times(k)}${save.woeAt ? ' that we know of' : ''}${save.daily && save.daily.n > 0 ? ', not counting daily heists' : ''}. Tap ${k > 1 ? 'a' : 'the'} mark to see how.`; }

  // ---- the marks, each about 40 across with 0,0 in the middle. They differ in outline, so colour is never needed.
  const CALLED = { glass: 'A magnifying glass', whistle: 'A guard’s whistle', plaster: 'Two plasters', sandwich: 'The chalk outline of a sandwich', bone: 'A bone with a bow', lamp: 'A stage light', photo: 'A photo of you', tin: 'A noisy tin can', nightcap: 'A nightcap', lift: 'A lift button', flag: 'A flag with a frown', label: 'An empty label', boot: 'A shiny boot', telly: 'A sad television', gold: 'A gold rosette' };
  const D = root.Deco, INK = '#1c1019', TAU = Math.PI * 2, { part, stroke, grad, gold } = D || {};
  const oval = (g, x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }, turned = (g, a, f) => { g.save(); g.rotate(a); f(); g.restore(); };
  const ART = {
    // The detective's magnifying glass.
    glass: g => { stroke(g, 'M6 6 L17 17', INK, 9); stroke(g, 'M8 8 L16.4 16.4', '#a8672f', 5); oval(g, -4, -4, 15.4, 15.4, INK); oval(g, -4, -4, 13.4, 13.4, '#f0c766'); oval(g, -4, -4, 10, 10, '#cfeef2'); stroke(g, 'M-10 -5 A7 7 0 0 1 -5 -10', '#ffffff', 2.6); },
    // A whistle, blown for a friend.
    whistle: g => { part(g, 'M-4 -9 H19 V-1 H9 A11 11 0 1 1 -12 -2 C-11 -6 -8 -9 -4 -9Z', grad(g, 0, -9, 0, 14, '#ffe08a', '#c98a2c'), [['M-2 -6 H16', '#fff3c4', 2]]); oval(g, -1, 3, 4.4, 4.4, INK); oval(g, -1, 3, 2.6, 2.6, '#8a5a34'); stroke(g, 'M-14 -13 L-19 -18 M-6 -15 L-7 -21 M-17 -6 L-22 -7', INK, 3); },
    // Two plasters, crossed.
    plaster: g => { for (const a of [-0.8, 0.72]) turned(g, a, () => { part(g, 'M-14 -6 H14 A6 6 0 0 1 14 6 H-14 A6 6 0 0 1 -14 -6Z', grad(g, 0, -6, 0, 6, '#ffd9ac', '#eeb280', '#c98852'), [['M-14 -3.6 H13', '#ffefd6', 1.6]], 1.8); part(g, 'M-6 -6 H6 V6 H-6Z', '#fff3dd', [['M-6 3.4 H6 V7 H-6Z', '#dcc39c']], 1.1); for (const [x, y] of [[-2.4, -2], [2.4, -2], [-2.4, 2.2], [2.4, 2.2], [-11, 0], [11, 0]]) oval(g, x, y, 0.95, 0.95, '#8c5630'); }); },
    // The sandwich a guard dropped, chalked round like any other victim.
    sandwich: g => { part(g, 'M-20 -15 C-8 -19 11 -19 20 -14 C22 -3 21 9 19 18 C6 20.6 -8 20.6 -19 17 C-21.6 6 -21.6 -6 -20 -15Z', grad(g, 0, -18, 0, 18, '#5d7387', '#33475a'), [['M-21 -4 H-9 M12 -5 H22 M4 -19 V-11 M-17 -10 l3 -2', '#22313f', 1.3]], 1.8); turned(g, -0.12, () => { stroke(g, 'M-17 7 L1 -13.6 L17.4 5.4 C19 11.4 16.4 14.4 11 13 C6 15.6 2 14.4 -2 14 C-7 16.4 -14 15.6 -16.4 14 C-18.4 12 -18.4 9 -17 7Z', '#fffdf4', 2.4); part(g, 'M-14 6.4 L0.8 -10 L14.4 5Z', grad(g, 0, -10, 0, 6, '#fff3d0', '#ecc07a'), [['M-9 3.4 L0.6 -7', '#ffffff', 1.5]], 1.6); part(g, 'M-14.6 6.2 C-11 9.6 -8 6 -5 8.6 C-2 6 2 9 5 6.4 C8 8.6 11 5.4 14.8 5.6 L14.6 8 C4 11 -6 11 -14.4 9.4Z', '#7fbf4d', [], 1.3); part(g, 'M-14.4 9 C-6 10.8 6 10.4 14.6 8.2 V11.4 C6 13.4 -8 13.4 -14.4 12Z', '#e2a75c', [], 1.3); part(g, 'M10.6 -1.4 C6 -1.6 5 3 8 4.6 C7.6 8 11 9.6 13.6 8.4 L17 4Z', '#4c6275', [], 1.2); }); },
    // A bone with a bow: a present for whoever did the hearing.
    bone: g => turned(g, -0.5, () => { part(g, 'M-10 -4 C-10 -11 -19 -11 -18.6 -4.6 C-23 -3 -23 3 -18.6 4.6 C-19 11 -10 11 -10 4 H10 C10 11 19 11 18.6 4.6 C23 3 23 -3 18.6 -4.6 C19 -11 10 -11 10 -4Z', grad(g, 0, -9, 0, 9, '#fffdf2', '#efe0bd', '#bda377'), [['M-16 -6 C-13 -7 -12 -3 -9 -2.4 H12', '#ffffff', 1.8], ['M8 6 C6 1 12 2 14 5', '#a88c60', 1.4]], 1.9); part(g, 'M0 -1 C-4 -9 -10 -8 -9 0 C-10 7 -4 8 0 1 C4 8 10 7 9 0 C10 -8 4 -9 0 -1Z', grad(g, 0, -7, 0, 7, '#f0566a', '#a3233a'), [['M-7 -3 L-1 0 M7 -3 L1 0', '#7c1a2c', 1.1]], 1.5); part(g, 'M-2.4 -2.6 H2.4 V2.8 H-2.4Z', '#ff8b98', [], 1.2); }),
    // A stage light, pointing at somebody.
    lamp: g => { part(g, 'M1 5 L-20 13 L-8 21 L11 12Z', '#ffe680', [['M-3 8 L-14 17 L-6 14Z', '#fff8d0']], 1.3); stroke(g, 'M9 -21 V-17 M-4 -9 C-5 -18 20 -20 18 -5', INK, 4.4); stroke(g, 'M9 -21 V-17 M-4 -9 C-5 -18 20 -20 18 -5', '#d9a856', 1.9); g.save(); g.translate(7, -2); g.rotate(0.62); part(g, 'M-8.6 -12 C-7 -16 7 -16 8.6 -12 L10.4 7 H-10.4Z', grad(g, -10, 0, 10, 0, '#39505e', '#8fa9b5', '#1f3038'), [['M-9 -8 H9 M-9 -4 H9', '#15232b', 1.5]], 1.9); part(g, 'M-12 6 H12 V10.6 H-12Z', gold(g, -12, 6, 12, 11), [], 1.6); part(g, 'M-10 10.6 H10 C8 16 -8 16 -10 10.6Z', '#fffbe0', [], 1.5); part(g, 'M-12 8 L-18 16 L-15 18 L-9.6 11Z M12 8 L18 16 L15 18 L9.6 11Z', '#2a3c46', [], 1.4); g.restore(); },
    // The camera's best work: somebody in a mask, blinking.
    photo: g => turned(g, 0.13, () => { part(g, 'M-15 -18 H15 V19 H-15Z', grad(g, -15, -18, 15, 19, '#fffdf4', '#e8dcc0'), [], 1.9); part(g, 'M-11.6 -14.4 H11.6 V9 H-11.6Z', grad(g, 0, -14, 0, 9, '#3f7a7e', '#17383f'), [['M-9 12 C-9 3 9 3 9 12Z', '#0f1a23']], 1.2); oval(g, 0, -2.6, 6.6, 7.4, '#f0bd8c'); part(g, 'M-9.4 -5.6 C-6 -8.4 6 -8.4 9.4 -5.6 L8 -0.4 C4 1.4 2 -1 0 -1 C-2 -1 -4 1.4 -8 -0.4Z', '#17101c', [], 0); stroke(g, 'M-5.4 -3.8 L-2.2 -3 M5.4 -3.8 L2.2 -3', '#fff', 1.5); oval(g, 0, 3, 1.4, 1.8, '#5a2418'); stroke(g, 'M-7 14 H7', '#a8906a', 1.7); part(g, 'M-3.4 -21 H3.4 V-15 H-3.4Z', '#c22f47', [], 1.2); }),
    // A tin can that fell over, still ringing.
    tin: g => { turned(g, 0.34, () => { part(g, 'M-10 -11 H8 C11 -11 11 12 8 12 H-10 C-13 12 -13 -11 -10 -11Z', grad(g, 0, -11, 0, 12, '#f4f8f8', '#b8c6cb', '#66777f'), [['M-9 -6 H11 V7 H-9Z', '#c22f47'], ['M-8 -4.4 H12', '#ee7685', 1.6]], 1.9); part(g, 'M-10 -11 C-6.4 -11 -6.4 12 -10 12 C-13.8 12 -13.8 -11 -10 -11Z', '#33424a', [], 1.5); part(g, 'M-11 -11 C-20 -15 -21 -4 -15 0 C-12 -2 -11 -6 -11 -11Z', '#dfe8ea', [], 1.6); oval(g, 2, 0.6, 3.6, 3.6, '#ffe28a'); }); stroke(g, 'M13 -14 L18 -19 M16.4 -7 L22 -8 M6.6 -17 L7.6 -22', INK, 4); stroke(g, 'M13 -14 L18 -19 M16.4 -7 L22 -8 M6.6 -17 L7.6 -22', '#ffd23f', 2); },
    // Whose sleep it was.
    nightcap: g => { part(g, 'M-15 8 C-14 -8 -5 -19 7 -17 C17 -15 20 -5 17 6 C15 2 13 -3 9 -4 C11 1 12 5 12 9Z', grad(g, -14, -14, 14, 8, '#9fd0ea', '#4a83b0', '#2a4d78'), [['M-10 9 C-9 -4 -2 -13 5 -18 M1 9 C1 0 4 -6 9 -5', '#f7ecd2', 3.2]], 1.9); part(g, 'M-17 6 C-8 9.6 6 9.6 14 6 C17 8 17 14 14 15 C6 18 -8 18 -17 15 C-20 13 -20 8 -17 6Z', grad(g, 0, 6, 0, 17, '#fffdf4', '#d9c49a'), [], 1.8); part(g, 'M12 9 C11 3 20 1 22 6 C24 12 14 15 12 9Z', '#fff3dd', [['M15 11 C18 12 20 10 21 7', '#d9c49a', 1.6]], 1.6); stroke(g, 'M-19 -14 H-12 L-19 -6 H-12', INK, 4.4); stroke(g, 'M-19 -14 H-12 L-19 -6 H-12', '#fff3cf', 2.1); },
    // The lift's own idea of where it was going.
    lift: g => { part(g, 'M-14 -19 H14 C17 -19 18 -17 18 -15 V15 C18 18 16 19 14 19 H-14 C-17 19 -18 17 -18 15 V-15 C-18 -18 -16 -19 -14 -19Z', gold(g, -18, -19, 18, 19), [], 1.9); part(g, 'M-13.5 -14.5 H13.5 V14.5 H-13.5Z', '#231820', [], 1.2); part(g, 'M-8 11 V1 C-8 -5 -4 -7 0 -7 L-0.6 -12 L9.6 -4 L1.4 4.6 L0.8 0 C-1 0 -1.4 1 -1.4 3 V11Z', grad(g, 0, -12, 0, 11, '#ffe9a8', '#f0a83c'), [], 1.4); stroke(g, 'M7.4 6 C7.4 3.4 11 3.6 10.6 6 C10.4 7.6 9 7.4 9 9', '#8ff0ea', 1.6); oval(g, 9, 11.6, 1, 1, '#8ff0ea'); },
    // A flag with a frown, for anything a building thought of by itself.
    flag: g => { stroke(g, 'M-13 -19 V20', INK, 5); stroke(g, 'M-13 -18.6 V19.6', '#e3b768', 2.3); oval(g, -13, -20, 3.2, 3.2, INK); oval(g, -13, -20, 2, 2, '#ffe28a'); part(g, 'M-11 -17 C-4 -21 3 -12 19 -16 C16 -10 17 -4 20 4 C6 8 -2 -1 -11 4Z', grad(g, -11, 0, 20, 0, '#e8505f', '#c22f47', '#8a1f34'), [['M-4 -22 C-7 -10 -7 0 -3 8', '#ff97a2', 1.6]], 1.9); oval(g, 0.4, -9.4, 1.7, 2.2, '#fffaf0'); oval(g, 9.6, -9, 1.7, 2.2, '#fffaf0'); stroke(g, 'M0.4 -0.6 C2 -5.2 8 -4.8 9.6 -0.4', '#fffaf0', 2); },
    // A luggage label with nothing on it but a question.
    label: g => turned(g, -0.24, () => { stroke(g, 'M-12 0 C-18 -4 -20 -12 -14 -17', INK, 3.6); stroke(g, 'M-12 0 C-18 -4 -20 -12 -14 -17', '#e9c08c', 1.7); part(g, 'M-17 0 L-9 -11 H19 V11 H-9Z', grad(g, 0, -11, 0, 11, '#fff6dc', '#dfc48d'), [['M-9 9 H19', '#c09c5c', 2.4]], 1.9); oval(g, -10.6, 0, 3, 3, '#a3233a'); oval(g, -10.6, 0, 1.5, 1.5, INK); stroke(g, 'M1 -3.6 C1 -8 8.8 -8 8.6 -3.4 C8.4 -0.4 5 -0.6 4.8 2.6', '#3a2430', 2.5); oval(g, 4.7, 6.6, 1.6, 1.6, '#3a2430'); }),
    // For guards who stand on ceremony.
    boot: g => { part(g, 'M-10 -20 H6 V2 C10 5 19 5 20 12 V15 H-11 C-12 4 -10 -8 -10 -20Z', grad(g, -11, 0, 14, 0, '#5a4a5c', '#241a26', '#0f0a12'), [['M-5 -17 C-6 -8 -6 0 -5 7', '#b9a9bd', 2.4], ['M8 8 C12 8 15 9 17 11', '#8d7d92', 2]], 1.9); part(g, 'M-12 14 H20.6 V18.6 H-2 L-3 17 V19.6 H-12Z', '#120a10', [], 1.4); part(g, 'M-11.6 -21 H7.4 V-15.6 H-11.6Z', '#c22f47', [['M-11 -20 H7', '#ff97a2', 1.2]], 1.5); stroke(g, 'M13.6 -12 L18.6 -17 M15 -5 H21', INK, 4); stroke(g, 'M13.6 -12 L18.6 -17 M15 -5 H21', '#ffd23f', 2); },
    // For anybody caught in front of an audience.
    telly: g => { stroke(g, 'M-2 -11 L-9 -21 M2 -11 L10 -20', INK, 4); stroke(g, 'M-2 -11 L-9 -21 M2 -11 L10 -20', '#d9e2e4', 1.9); part(g, 'M-16 -12 H16 C19 -12 20 -10 20 -8 V11 C20 14 18 15 16 15 H-16 C-19 15 -20 13 -20 11 V-8 C-20 -11 -18 -12 -16 -12Z', grad(g, 0, -12, 0, 15, '#c67a42', '#7a4020'), [['M-17 -9 H17', '#eaa870', 1.4]], 1.9); part(g, 'M-15 -7.6 H8 V10.6 H-15Z', grad(g, 0, -8, 0, 11, '#c8f3ee', '#4c9a9c'), [], 1.4); oval(g, -8, -1.4, 1.6, 2, INK); oval(g, 1, -1.4, 1.6, 2, INK); stroke(g, 'M-8 7 C-6 2.8 -1 2.8 1 7', INK, 1.9); for (const y of [-3, 4]) oval(g, 14, y, 2.4, 2.4, '#ffe28a'); part(g, 'M-13 15 H-7 L-9 19.6 H-13Z M7 15 H13 V19.6 H9Z', '#3a1a10', [], 1.2); },
    // Not a mark of shame at all: a gold rosette for a floor that never caught anybody.
    gold: g => { part(g, 'M-7 6 L-10 20 L-3.4 16 L0 20.6 L3.4 16 L10 20 L7 6Z', grad(g, 0, 6, 0, 20, '#8d5f2a', '#e3b768'), [], 1.7); let d = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 11.4 : 14.6; d += `${i ? 'L' : 'M'}${(Math.sin(a) * r).toFixed(2)} ${(-3 - Math.cos(a) * r).toFixed(2)}`; } part(g, d + 'Z', gold(g, -14, -17, 14, 11), [], 1.8); oval(g, 0, -3, 8.6, 8.6, '#8d5f2a'); oval(g, 0, -3, 7.6, 7.6, '#ffe9b0'); part(g, 'M0 -9.4 L1.9 -5.4 L6.2 -4.9 L3 -1.9 L3.9 2.5 L0 0.3 L-3.9 2.5 L-3 -1.9 L-6.2 -4.9 L-1.9 -5.4Z', '#d9922c', [], 1); }
  };

  // ---- the picture, 320 by 432: a gilt frame with a lamp over it, and the building as street.js paints it.
  const W = 320, H = 432, IN = { x: 11, y: 21, w: 298, h: 400 }, R = 70, ROW = 28, Z = 3, mid = f => IN.y + R + (TOP - f + 0.5) * ROW, side = f => f % 2 ? -1 : 1, spot = f => W / 2 + side(f) * (62 + (f * 17) % 23);
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, cut = {};
  // Each mark is cut out like a sticker, with a pale edge, so it stands clear of the windows behind it. Made once.
  function sticker(id) {
    if (cut[id]) return cut[id]; const s = 56 * Z, a = sheet(s, s), g = a.getContext('2d'); g.setTransform(Z, 0, 0, Z, s / 2, s / 2); ART[id](g); const b = sheet(s, s), k = b.getContext('2d'), e = 2.1 * Z; for (let i = 0; i < 16; i++) k.drawImage(a, Math.cos(i / 16 * TAU) * e, Math.sin(i / 16 * TAU) * e); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff6df'; k.fillRect(0, 0, s, s); k.globalCompositeOperation = 'source-over'; k.drawImage(a, 0, 0); return cut[id] = b;
  }
  function wall(g, loc) {
    const { x, y, w, h } = IN; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.fillStyle = grad(g, 0, 0, 0, h, '#0b2433', '#1d4a5c', '#8a5a3c'); g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) oval(g, (i * 67 + 13) % w, (i * 29 + 7) % 62, 0.7 + i % 3 * 0.25, 0.7 + i % 3 * 0.25, '#fff3cf99'); root.Street.front(g, loc, w, h, R, TOP, ROW, false); g.restore();
  }
  function frame(g) {
    const { x, y, w, h } = IN, ring = (d, a, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - d, y - d, w + d * 2, h + d * 2, a); g.rect(x, y, w, h); g.fill('evenodd'); }; ring(10.6, 5, INK); ring(9.4, 4, gold(g, 0, 10, W, H)); ring(6.4, 2, '#5a3214'); ring(5.2, 2, grad(g, 0, y, W, H, '#8b3a28', '#5d1f18', '#7a2f20')); ring(2.4, 1, INK); ring(1.5, 0, '#f3d694');
    stroke(g, `M4 ${H - 6} V14 H${W - 4}`, '#fff3cf99', 1); for (const X of [7, W - 7]) for (const Y of [17, H - 7]) { oval(g, X, Y, 6.4, 6.4, INK); oval(g, X, Y, 5.2, 5.2, '#d9a856'); oval(g, X, Y, 2.6, 2.6, '#8d5f2a'); oval(g, X - 1.6, Y - 1.8, 1.4, 1.4, '#fff3cf'); }
    // the lamp and its light
    g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(W / 2, 8, 8, W / 2, 8, 250); q.addColorStop(0, 'rgba(255,200,110,.46)'); q.addColorStop(0.4, 'rgba(255,176,84,.15)'); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(W / 2 - 46, 10); g.lineTo(W / 2 + 46, 10); g.lineTo(W - x, 300); g.lineTo(x, 300); g.fill(); g.restore();
    part(g, `M${W / 2 - 5} 16 V6 H${W / 2 + 5} V16Z`, '#8d5f2a', [], 1.6); part(g, `M${W / 2 - 50} 13 C${W / 2 - 50} 3 ${W / 2 - 40} 1.4 ${W / 2} 1.4 S${W / 2 + 50} 3 ${W / 2 + 50} 13Z`, gold(g, W / 2 - 50, 0, W / 2 + 50, 13), [[`M${W / 2 - 42} 6 C${W / 2 - 30} 3.6 ${W / 2 + 10} 3.4 ${W / 2 + 34} 5`, '#fff3cf', 1.4]], 1.8); part(g, `M${W / 2 - 45} 13 H${W / 2 + 45} V16 H${W / 2 - 45}Z`, '#fff0b8', [], 1);
  }
  function marks(g, loc, F, gilt) {
    for (let f = 1; f <= TOP; f++) { // the floor's number, on the pillars
      const y = mid(f); g.font = '900 12.5px Alegreya,Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const X of [IN.x + IN.w * 0.053, IN.x + IN.w * 0.947]) { oval(g, X, y, 9.2, 9.2, INK); oval(g, X, y, 7.8, 7.8, '#f7ecd2'); g.fillStyle = INK; g.fillText(f, X, y + 0.9); }
      const e = F[f], id = e ? cause(loc, e[1] || '').mark : gilt(f) ? 'gold' : ''; if (!id) continue; const x = spot(f), s = e ? 56 : 46; g.save(); g.translate(x, y); g.save(); g.shadowColor = '#04090fb0'; g.shadowBlur = 9; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.drawImage(sticker(id), -s / 2, -s / 2, s, s); g.restore();
      if (e && e[0] > 1) { const t = '×' + e[0], w = 12 + t.length * 6.6, X = 27 - w, Y = 18; g.font = "900 13px 'Nunito Sans',system-ui,sans-serif"; g.fillStyle = INK; g.beginPath(); g.roundRect(X - 2, Y - 9.4, w + 4, 18.8, 9.4); g.fill(); g.fillStyle = '#ffd95e'; g.beginPath(); g.roundRect(X - 0.4, Y - 7.8, w + 0.8, 15.6, 7.8); g.fill(); g.fillStyle = INK; g.fillText(t, X + w / 2, Y + 0.8); } g.restore();
    }
  }
  // Painted in two steps, a frame apart, when it is about to come into view, and kept until something on it changes. At most three buildings are kept.
  const kept = new Map(); let eye = null;
  const watch = c => { if (!root.IntersectionObserver) return c.paint(); eye = eye || new IntersectionObserver(l => { for (const { isIntersecting, target } of l) if (isIntersecting) { eye.unobserve(target); target.paint(); } }, { rootMargin: '80px' }); eye.observe(c); };
  function picture(save, loc) {
    const F = { ...save.woe[loc] }, gold = Array.from({ length: TOP }, (_, i) => spotless(save, loc, i + 1)), id = [loc, ...gold.map((v, i) => F[i + 1] ? cause(loc, F[i + 1][1] || '').mark + F[i + 1][0] : v ? 'g' : '')].join(); let c = kept.get(id); if (c) { kept.delete(id); kept.set(id, c); if (!c.begun) watch(c); return c; }
    c = sheet(1, 1); c.setAttribute('aria-hidden', 'true'); c.paint = () => { if (c.begun) return; c.begun = true; requestAnimationFrame(() => { c.width = W * Z; c.height = H * Z; const g = c.getContext('2d'); g.setTransform(Z, 0, 0, Z, 0, 0); wall(g, loc); requestAnimationFrame(() => { frame(g); marks(g, loc, F, f => gold[f - 1]); c.dataset.done = 1; api.painted++; }); }); };
    kept.set(id, c); if (kept.size > 3) kept.delete(kept.keys().next().value); watch(c); return c;
  }

  // ---- on the page. Nothing at all before the fourth run.
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  // The note for a mark. mishap.js, when it is here, has a painted scene for every way of being caught.
  function note(save, loc, f) {
    const e = (save.woe[loc] || {})[f], t = tell(save, loc, f), how = e && words(e[1] || ''), M = root.Mishap; let d = null;
    if (how && M && M.card) try { d = M.card([{ name: 'You', as: (C.THIEVES.find(t => t.id === e[5]) || {}).name, add: Math.max(0, e[3] || 0), floor: f, cpu: false, how }], { loc, slim: true }); const pic = d.querySelector('.scene'); d.replaceChildren(...(pic ? [pic] : [])); } catch { d = null; }
    d = d || el('div', 'card'); d.append(el('strong', '', t.title), el('p', '', t.line), ...(t.small ? [el('small', '', t.small)] : [])); return d;
  }
  function hang(box, save, L = C.LOCATIONS) {
    box.hidden = save.runs < 4; if (box.hidden) { box.replaceChildren(); return; }
    const list = places(save, L), said = el('p', 'small'), pop = el('div', 'woepop'), plate = el('div', 'woeplate'), called = el('b'), hold = el('div', 'woepic'), many = list.length > 1; let at = list.indexOf(newest(save, list)), from = null, open = null; pop.setAttribute('role', 'status'); called.setAttribute('aria-live', 'polite');
    const step = d => { if (!many) return; at = (at + d + list.length) % list.length; show(); }, arrow = (d, t) => { const b = el('button', '', t); b.addEventListener('click', () => step(d)); return b; }, back = arrow(-1, '‹'), on = arrow(1, '›');
    // The note hangs over the half of the picture its mark isn't in, so nothing on the page moves.
    const shut = () => { if (open) open.setAttribute('aria-pressed', false); open = null; pop.replaceChildren(); pop.className = 'woepop'; };
    function tap(b, loc, f) { const again = open === b; shut(); if (again) return; open = b; b.setAttribute('aria-pressed', true); pop.className = `woepop ${f > 5 ? 'low' : 'high'}`; const d = note(save, loc, f), x = el('button', 'woex', '×'); x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => { const b = open; shut(); if (b) b.focus({ preventScroll: true }); }); d.append(x); pop.append(d); d.scrollIntoView({ block: 'nearest' }); b.focus({ preventScroll: true }); }
    function show() {
      shut(); const loc = list[at], F = save.woe[loc] || {}, ol = el('ol'), near = d => L[list[(at + d + list.length) % list.length]].name; hold.dataset.loc = loc; called.replaceChildren(L[loc].name, ...(many ? [el('small', '', `${at + 1} of ${list.length}`)] : [])); if (many) { back.setAttribute('aria-label', `Back to ${near(-1)}`); on.setAttribute('aria-label', `On to ${near(1)}`); } ol.setAttribute('role', 'list'); ol.setAttribute('aria-label', `${L[loc].name}, floor by floor`);
      for (let f = TOP; f; f--) {
        const li = el('li'), e = F[f], t = tell(save, loc, f); li.style.top = (mid(f) - ROW) / H * 100 + '%'; li.style.height = ROW * 2 / H * 100 + '%'; li.style[f % 2 ? 'left' : 'right'] = '8.5%';
        if (e || spotless(save, loc, f)) { const b = el('button', f % 2 ? 'l' : ''); b.dataset.floor = f; b.setAttribute('aria-label', `${t.title}. ${CALLED[e ? cause(loc, e[1] || '').mark : 'gold']}.`); b.setAttribute('aria-pressed', false); b.style.setProperty('--x', `${((f % 2 ? spot(f) : W - spot(f)) / W - 0.085) / 0.41 * 100}%`); b.addEventListener('click', () => tap(b, loc, f)); b.addEventListener('focus', () => { if (open && open !== b) shut(); }); li.append(b); }
        else { li.className = 'none'; li.append(el('span', '', t.title)); } ol.append(li);
      }
      hold.replaceChildren(picture(save, loc), ol, pop); said.textContent = sum(save, loc);
    }
    pop.addEventListener('click', e => { if (open && !e.target.closest('button')) shut(); });
    hold.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { const b = open; shut(); b.focus({ preventScroll: true }); } });
    hold.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; }); hold.addEventListener('pointercancel', () => { from = null; }); hold.addEventListener('pointerup', e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 2) step(dx < 0 ? 1 : -1); });
    show(); plate.append(...(many ? [back, called, on] : [called])); box.replaceChildren(el('h3', '', 'The Wall of Woe'), plate, said, hold);
  }
  // Words of this file's own for mishap.js: a camera, very pleased.
  if (D) (root.Mishaps = root.Mishaps || []).push({ 'Caught on camera': [56, 'was', 'smiling for a security camera', k => { k.torch(); k.me(-24); k.stroke('M58 -80 V-64', INK, 5); k.P('M34 -66 L74 -72 L78 -54 L38 -48Z', '#8fa3ad', [['M38 -63 L72 -68', '#dfe8ea', 2]]); k.P('M26 -64 L36 -66 L39 -48 L30 -47Z', '#33424a'); k.glow(28, -56, 26, '255,240,200', 0.9); k.rays(28, -56, 16); }] });
  const api = { load, clean, past, add, code, words, cause, tell, sum, places, newest, spotless, hang, sticker, wall, frame, marks, CALLED, CAP, OFTEN, MOST, painted: 0 }; root.Woe = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
