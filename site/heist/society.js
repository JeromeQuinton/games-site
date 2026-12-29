// The Gentleman Who Stole Nothing: a story in fifteen short pieces that grows out of Lord Vane's jobs, and Inspector Barnaby's board, made of what this player's own runs were like.
// Rules and words only, no drawing. It pays nothing and never changes a run. society-art.js draws it.
((root) => {
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null);
  const REST = 2, LATE = 5, FROM = 8, BOARD = 5, FULL = 12; // runs between pieces; runs after which a busy night no longer holds one back; first run for the story; first for the board; pins on it
  // A label can't be stuck on some of the things Vane asks for, and some were never the Club's.
  const BARE = ['iceberg', 'onefetti', 'oldbag', 'dotladder', 'bottle', 'hindhorse', 'overdue', 'getaway'];
  // got: how many of Lord Vane's odd things must be home first. by: who it's from. art: its picture. {the it} is the first thing fetched that could have a label, so it reads the same for ever.
  const PIECES = [
    { got: 1, by: 'A letter from Lord Vane', art: 'label', title: 'Something under {the it}', text: '‘I turned over {the it}. There’s a label: “Stolen from a dear friend.” How odd. Do carry on.’' },
    { got: 2, by: 'The Morning Swag', art: 'paper', title: 'Three Owners Claim Same Vase', text: '‘It was mine first,’ say all three. Inspector Barnaby suggests thirds.' },
    { got: 2, by: 'A card, not meant for you', art: 'seal', title: 'The Finders Club', text: '‘Tonight we rob the Colonel. Colonel, kindly be out by eight.’' },
    { got: 2, by: 'Inspector Barnaby’s notebook', art: 'barnaby', title: 'A clue at last', text: '‘There’s a secret club of rich thieves! So the burglar must be all of them, in one coat.’' },
    { got: 3, by: 'A letter from Lord Vane', art: 'letter', title: 'I ought to explain', text: '‘The Finders Club. Rich collectors who have robbed each other for forty years. I was a member. Briefly.’' },
    { got: 3, by: 'The Morning Swag', art: 'paper', title: 'Two Robberies, Ten Miles Apart', text: 'Both were at nine o’clock. Both were blamed on one burglar. ‘Very good shoes,’ says Inspector Barnaby.' },
    { got: 4, by: 'A note from another thief', art: 'rival', title: 'We should talk', text: '‘I steal for the Colonel. My brother steals for Her Ladyship. We’ve stolen one clock every Thursday since March.’' },
    { got: 5, by: 'Inspector Barnaby’s notebook', art: 'barnaby', title: 'I did the sum again', text: '‘These robberies began forty years ago. The burglar’s knees are young. That’s two burglars, or four knees.’' },
    { got: 6, by: 'A letter from Lord Vane', art: 'letter', title: 'Why I ask for silly things', text: '‘The Club hides its silly things all over town. Nobody counts them. Each has a label saying who it was stolen from.’' },
    { got: 7, by: 'A card, not meant for you', art: 'seal', title: 'To all members: don’t panic', text: '‘Somebody is stealing our silly things, with the labels on. Please steal them back. Quietly, and not all at once.’' },
    { got: 7, by: 'The Morning Swag', art: 'paper', title: 'Nine Collectors Rob Nine Houses', text: 'All nine went out to rob each other. All nine got home to find they’d been burgled.' },
    { got: 8, by: 'A note from Inspector Barnaby', art: 'barnaby', title: 'To the burglar', text: '‘I have nine suspects and no proof. I hear you know where the labels are. This isn’t me asking for help.’' },
    { got: 9, by: 'Page one of the Club’s own book', art: 'seal', title: 'Members, and what they stole', text: '‘The Colonel: 212 things. Her Ladyship: 340. Lord Vane: nothing. Asked to leave.’' },
    { got: 9, by: 'The Morning Swag', art: 'finale', title: 'The Gentleman Who Stole Nothing', text: 'All nine Finders arrested. Somebody posted in the labels. Lord Vane was let go. ‘I did try,’ he says.' },
    { got: 9, by: 'A note from Inspector Barnaby', art: 'barnaby', title: 'A very small apology', text: '‘You didn’t do all of it. I’ve listed the ones you did do. Thank you for the labels. See you tonight.’' }
  ];
  const WHERE = { banked: 'It was on your doormat', caught: 'It was on the seat of the police car' };

  // Inspector Barnaby's board. Each pin is [what must be true, what happened, what he makes of it]. W is who he saw, P the building, F the floor.
  const LOOKS = { magpie: 'Somebody in a mask', velvet: 'An elegant stranger', pocket: 'Somebody very small', dapper: 'Somebody in a good suit', biscuit: 'A dog', nan: 'A pensioner', flourish: 'A show-off' };
  const out = h => h === 'banked', took = r => r.load.some(i => i.kind !== 'coins'), heavy = r => C.weight(r.load) > 18;
  const PINS = {
    trolley: [r => r.stats.rides, 'W rode a trolley at P.', 'The thief is luggage.'],
    statue: [r => r.stats.posed && !r.stats.wrapped, 'Somebody stood very still at P.', 'A statue did it.'],
    dark: [r => r.stats.darks, 'The lights went out at P.', 'Owls.'],
    woke: [r => r.stats.woken, 'Somebody was woken up at P.', 'It was all a dream. Theirs.'],
    toy: [r => r.stats.toys && !r.stats.tiers, 'Something silly was thrown at P.', 'It was a toy. The toy is the boss.'],
    conga: [r => r.stats.conga, 'Somebody joined a conga line at P.', 'Arrest the line, front to back.'],
    present: [r => r.stats.wrapped, 'A large present walked about at P.', 'It was Christmas.'],
    jump: [r => r.stats.leaps > 3, 'W jumped over the furniture at P.', 'The thief is a horse.'],
    pocket: [r => r.stats.pockets > 1, 'Pockets were emptied at P.', 'Trousers can’t be trusted.'],
    quiet: [(r, h) => out(h) && !C.isTop(r.f) && !r.stats.chased && !r.stats.woken && took(r), 'Nobody gave chase at P.', 'No thief. Just less furniture.'],
    top: [(r, h) => out(h) && C.isTop(r.f), 'W reached the top floor at P.', 'The thief can only go up.'],
    low: [(r, h) => h === 'caught' && r.over === 'caught' && r.f < 3, 'W was caught on floor F at P.', 'They did it on purpose. Clever.'],
    high: [(r, h) => h === 'caught' && r.over === 'caught' && r.f > 4, 'W was caught on floor F at P.', 'Case closed! Who left that window open?'],
    chase: [r => r.stats.chased > 3, 'W was chased all round P.', 'They’re late for something.'],
    empty: [(r, h) => out(h) && !r.load.length, 'W left P with nothing.', 'Suspicious. I left with nothing too.'],
    heavy: [(r, h) => out(h) && heavy(r), 'W left P with a huge bag.', 'The bag is stealing the thief.'],
    rival: [r => r.stats.rivals, 'Two thieves bumped into each other at P.', 'One thief and a mirror.'],
    paper: [r => r.stats.popped, 'A guard caught a paper burglar at P.', 'The thief is very thin.'],
    stairs: [r => r.stats.ditched, 'Loot was left on the stairs at P.', 'A present! I’ve sent a card.'],
    vent: [r => r.stats.vents, 'Something crawled along a vent at P.', 'Large mice. Buy more cheese.'],
    tour: [r => r.stats.hid, 'A tour of P had one person too many.', 'Popular tour.'],
    scream: [r => r.stats.screams, 'There was a scream at P.', 'Opera. Quite good.']
  };
  const known = p => Array.isArray(p) && Object.hasOwn(PINS, p[0]) && Object.hasOwn(LOOKS, p[1]) && Object.hasOwn(C.LOCATIONS, p[2]);
  const place = loc => C.LOCATIONS[loc].name.replace(/^The /, 'the '), pin = ([id, who, loc, f]) => ({ id, who, loc, what: PINS[id][1].replace(/\b[WPF]\b/g, k => k === 'W' ? LOOKS[who] : k === 'P' ? place(loc) : f), so: PINS[id][2] });
  const pins = save => save.club.pins.filter(known).map(pin);
  function theory(save) {
    const { read } = save.club, n = pins(save).length;
    return read >= PIECES.length ? 'The Finders Club did the rest. All of these were you. I checked twice.' : read >= 14 ? 'It was the Club. Mostly.' : read >= 12 ? 'I may need the burglar’s help. Tell nobody.' : read >= 8 ? 'A very old burglar with very young knees.' : read >= 4 ? 'The burglar is a whole club, in one coat.' : n > 8 ? 'It was the moon.' : n > 5 ? 'Everybody did it. Including my cat.' : n > 2 ? 'One burglar, several hats.' : 'One very busy burglar.';
  }

  // ---- saved progress: club { read: pieces seen, at: the run the last one came in, pins: [[id, thief, building, floor]], pinned: the run of the last pin, fresh: pins not looked at yet, mail: 1 until the last piece has been on the screen, it: the thing the first piece is about }
  const whole = (v, most) => Number.isFinite(v) ? Math.max(0, Math.min(most, Math.floor(v))) : 0;
  const load = old => {
    old = old && typeof old === 'object' ? old : {}; const o = old.club && typeof old.club === 'object' ? old.club : {}, runs = whole(old.runs, 1e9), ids = new Set();
    // A pin from a building or a thief that isn't here today is kept, and shown again when they are.
    const list = (Array.isArray(o.pins) ? o.pins.slice(0, 60) : []).filter(p => Array.isArray(p) && p.length > 2 && p.slice(0, 3).every(k => typeof k === 'string' && /^[a-z][a-z0-9-]{1,31}$/i.test(k)) && !ids.has(p[0]) && ids.add(p[0])).slice(0, FULL).map(p => [p[0], p[1], p[2], Math.max(1, whole(p[3], C.T.top))]);
    return { club: { read: whole(o.read, PIECES.length), at: whole(o.at, runs), pins: list, pinned: whole(o.pinned, runs), fresh: whole(o.fresh, list.length), mail: whole(o.mail, 1), ...(typeof o.it === 'string' && /^[a-z][a-z0-9-]{1,31}$/i.test(o.it) ? { it: o.it } : {}) } };
  };
  const labelled = save => save.club && Object.hasOwn(C.ODD, save.club.it || '') ? save.club.it : save.vane.got.find(k => !BARE.includes(k));
  function words(k, save) {
    const p = PIECES[k], o = C.ODD[labelled(save)], it = o ? o.name : 'thing you fetched', fill = t => t.replace('{the it}', `the ${it}`); return { ...p, k, title: fill(p.title), text: fill(p.text) };
  }
  const due = save => { const p = PIECES[save.club.read]; return !!p && save.runs >= FROM && save.vane.got.length >= p.got && (save.club.read > 0 || !!labelled(save)); };
  // Whether after() would have something to show this time. Changes nothing.
  const ready = (save, run, how) => { const c = save.club; return save.runs >= BOARD && !c.pins.length && Object.values(PINS).some(p => p[0](run, how)) || due(save) && (!c.read || save.runs - c.at >= REST); };
  // hold: it isn't this one's turn. Pins still go up, except the first, which is announced; nothing is used up.
  // At the end of a run, after save.runs has gone up. busy: this end already has something from Lord Vane to read. Gives back a piece to show, or 'board' the first time a pin goes up, or null.
  function after(save, run, how, who, busy, r = Math.random, hold = false) {
    const c = save.club; let first = false;
    if (save.runs >= BOARD && c.pins.length < FULL && (!c.pins.length ? !hold : save.runs - c.pinned >= REST) && Object.hasOwn(LOOKS, who)) {
      const can = Object.keys(PINS).filter(k => !c.pins.some(p => p[0] === k) && PINS[k][0](run, how)), k = can[Math.floor(r() * can.length)];
      if (k) { first = !c.pins.length; c.pins.push([k, who, run.loc, run.f]); c.pinned = save.runs; c.fresh = Math.min(c.pins.length, c.fresh + 1); }
    }
    if (first) return 'board';
    if (hold || !due(save)) return null; if (!c.read && busy && !c.at) c.at = save.runs; // the first piece starts waiting now
    const waited = save.runs - c.at; if ((c.read && waited < REST) || (busy && waited < LATE)) return null;
    if (!c.read) c.it = labelled(save); const p = words(c.read++, save); c.at = save.runs; c.mail = 1; return { ...p, where: WHERE[how] || WHERE.banked };
  }
  const news = save => save.club.fresh > 0 || save.club.mail > 0, seen = save => { save.club.mail = 0; }, looked = save => { save.club.fresh = save.club.mail = 0; };
  // What brings the next piece.
  function next(save) { const p = PIECES[save.club.read]; if (!p) return ''; const more = p.got - save.vane.got.length; return more > 0 ? `More will turn up when you’ve fetched ${more === 1 ? 'one more thing' : `${more} more things`} for Lord Vane.` : 'More will turn up soon.'; }

  // Under the headline, now and then, once the story has got that far.
  const SAYS = [
    [4, 7, 'Inspector Barnaby has raided the wrong club. He can now crochet.'], [4, 7, 'Inspector Barnaby has questioned every club in town, chess included.'], [4, 7, '‘It’s a club,’ says Inspector Barnaby. ‘Or an enormous coat.’'],
    [8, 11, 'Inspector Barnaby has measured his suspects’ knees.'], [8, 11, 'By Inspector Barnaby’s sums, the burglar started work before being born.'],
    [12, 14, '‘The burglar and I are not friends,’ says Inspector Barnaby, twice.'], [12, 14, 'Inspector Barnaby asks the burglar to write back. ‘For the file,’ he adds.'],
    [15, 15, 'Inspector Barnaby denies waving at the burglar.'], [15, 15, '‘Same time tomorrow?’ asks Inspector Barnaby, notebook ready.'], [15, 15, 'The Finders Club is shut. The burglaries, Inspector Barnaby notes, are not.'], [15, 15, '‘Definitely our burglar,’ says Inspector Barnaby, rather proudly.']
  ];
  function says(save, recent, r = Math.random) { const L = SAYS.filter(([a, b, t]) => save.club.read >= a && save.club.read <= b && !recent.includes(t)); return L.length && r() < 0.3 ? L[Math.floor(r() * L.length)][2] : null; }

  const api = { PIECES, PINS, LOOKS, SAYS, WHERE, BARE, FROM, BOARD, REST, FULL, load, ready, after, words, next, pins, theory, news, seen, looked, says }; if (typeof module !== 'undefined') module.exports = api; root.Society = api;
})(globalThis);
