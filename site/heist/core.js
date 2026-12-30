// Rules only: locations, floors, movement, guards, hazards, lost bags. No drawing, no storage.
(function (root) {
  // Buildings with a file of their own: rules-<id>.js, loaded before this one. Each hands over its tables in join(), near the end, and its rules are looked up in PLUG.
  // DEBUT: the first day each may be the daily heist. A building with no day here never is, and a day already played never changes building.
  const DEBUT = { palace: 20818, wedding: 20820, library: 20821, studio: 20823 }, ROW = ['palace', 'wedding', 'library', 'studio'], inNode = typeof require === 'function' && typeof module !== 'undefined', there = id => inNode && require('fs').existsSync(require('path').join(__dirname, `rules-${id}.js`));
  const NEW = (inNode ? ROW.filter(there).map(id => require(`./rules-${id}.js`)) : root.Buildings || []).slice().sort((a, b) => ROW.indexOf(a.id) - ROW.indexOf(b.id)), PLUG = {}, plug = loc => PLUG[loc] || {};
  const W = 360, H = 560, R = 9, XS = [22, 128, 232, 338], YS = [530, 430, 330, 230, 130, 30];
  const T = { stride: { gain: 0.1, secs: 0.75 }, leap: { secs: 0.34, deep: 100, w: 20, need: 0.6 }, speed: 180, slow: 0.02, minSpeed: 0.6, noise: 20, noisePer: 3.5, noiseCap: 130, seen: 0.35, lit: 0.42, wary: 14, search: 24, backup: 36, sweep: { gap: 60, wait: 0.7, v: 185 }, bagRuns: 3, need: 1, showEvery: 4, top: 10, ride: { hotel: 6.5, museum: 10, factory: 10, ship: 10, theatre: 11 }, tune: { play: 6, rest: 2, warn: 0.9, soft: 0.5, loud: 1.9 }, roll: { every: 8, slide: 46 } };
  const ITEMS = [
    { kind: 'watch', w: 1, v: 1 }, { kind: 'phone', w: 1, v: 0.7 }, { kind: 'laptop', w: 2, v: 1.6 }, { kind: 'painting', w: 3, v: 2.6 },
    { kind: 'vase', w: 3, v: 2.2 }, { kind: 'gold', w: 4, v: 4 }, { kind: 'statue', w: 6, v: 5.5 }];
  // Loot that misbehaves. A parrot squawks while you run and a piano plinks when you turn sharply. An alarm clock rings on a count
  // of three. A wind-up penguin walks off when thrown, and guards follow it. Jelly is a bouncy trap, china cracks, balloons lift.
  // A portrait goes up in front of you when you stand still (frame). A wedding cake loses a tier if you swerve about with it (sway).
  const TROUBLE = [{ kind: 'parrot', w: 2, v: 2.6 }, { kind: 'piano', w: 5, v: 7 }, { kind: 'penguin', w: 3, v: 3.2 }, { kind: 'clock', w: 2, v: 2.8 }, { kind: 'jelly', w: 5, v: 5 }, { kind: 'china', w: 2, v: 5.5 }, { kind: 'balloons', w: -3, v: 1.8 }, { kind: 'portrait', w: 7, v: 6 }, { kind: 'cake', w: 9, v: 9 }];
  // The building remembers. A chase on one floor puts the next one on its guard; slipping through unseen, or an alarm box, settles it.
  const MOOD = ['Calm', 'Wary', 'On alert'];
  // People who don't work there. A sleepwalker to rob, a tour party to hide in, somebody wrapping presents, and a conga line that sweeps up chasers.
  const FOLK = { hotel: 'walker', museum: 'tour', factory: 'wrapper', ship: 'conga', theatre: 'understudy' }, GAP = 17, PARTY = 6;
  // Treasure that belongs to somebody. Lift it and they wake up.
  const OWNERS = { hotel: [['chef', 'cheese'], ['singer', 'tiara'], ['butler', 'teapot']], museum: [['mummy', 'mask'], ['rex', 'egg'], ['knight', 'sword']], factory: [['bear', 'honey'], ['jack', 'key'], ['duck', 'plug']], ship: [['captain', 'compass'], ['pirate', 'goblet'], ['walrus', 'fish']], theatre: [['panto', 'shoe'], ['ballerina', 'slipper'], ['magician', 'wand']] }, NAMED = { shoe: 'the golden horseshoe', slipper: 'the diamond slipper', wand: 'the golden wand', ruby: 'the Ruby Heart', panto: 'The pantomime horse', ballerina: 'The ballerina', magician: 'The magician', compass: 'the golden compass', goblet: 'the cursed goblet', fish: 'the golden fish', pearl: 'the giant pearl', captain: 'The captain', pirate: 'The ghost pirate', walrus: 'The walrus', teapot: 'the silver teapot', sword: 'the jewelled sword', plug: 'the golden bath plug', diamond: 'the Midnight Diamond', skull: 'the golden skull', musicbox: 'the music box', butler: 'The butler', knight: 'The suit of armour', duck: 'The giant rubber duck', cheese: 'the giant cheese', tiara: 'the tiara', mask: 'the golden mask', egg: 'the dinosaur egg', crown: 'the crown', chef: 'The chef', singer: 'The opera singer', mummy: 'The mummy', rex: 'The dinosaur', king: 'The old king', honey: 'the honey pot', key: 'the golden key', horse: 'the golden horse', bear: 'The giant teddy', jack: 'The jack-in-the-box' };
  // What makes an owner different: speed, whether loot can stun them, how far their shouts carry.
  const WAYS = { butler: { shout: 0, run: 1.06 }, knight: { solid: true, run: 0.86 }, duck: { shout: 260, run: 0.94 }, pirate: { ghost: true, solid: true, run: 0.7 }, walrus: { slip: 0.45, run: 0.9 }, panto: { gallop: true }, ballerina: { hops: true, shout: 0, run: 0.96 }, magician: { blink: true, run: 0.86 } };
  const NAMES = ['Jackdaw', 'Two-Tone', 'Slippers', 'The Vicar', 'Biscuit', 'Mothball', 'Lady Luck', 'Wellies', 'Fingers', 'Old Tom', 'Crumpet', 'Sparrow'];
  // How each thief was caught, short enough to read on the floor. Computer-made thieves get one of these; yours is what really happened.
  const ENDS = { any: ['Sneezed in a wardrobe', 'Stopped for a selfie', 'Tripped on own cape', 'Forgot the way out', 'Bag was too squeaky', 'Waved at a guard', 'Shoes were too loud', 'Hiccups. Loud ones', 'Went back for a phone', 'Fell asleep hiding', 'Hid behind a mop', 'Phone started ringing'],
    hotel: ['Too greedy with cheese', 'Tried the minibar', 'Played the piano', 'Petted the poodle', 'Ordered room service'], museum: ['Hugged the mummy', 'Rode the dinosaur', 'Touched everything', 'Read every label', 'Sat on a sculpture'], factory: ['Hit by a toy train', 'Woke the teddy', 'Rode the belt twice', 'Stuck in a gift box', 'Wound up the wrong dog'], ship: ['Slid into the pool', 'Seasick. Very seasick', 'Argued with a ghost', 'Flattened by a barrel', 'Looked for the brakes'], theatre: ['Took a bow too soon', 'Fell down a trapdoor', 'Sneezed in the silence', 'Joined in the chorus', 'Waited for applause'] };
  // Each thief is slightly better at one thing. Rules read the perk, never the id. need: jobs to finish before they join you.
  const THIEVES = [
    { id: 'magpie', name: 'Magpie', line: 'Loves anything shiny', perk: { tips: 2 }, good: 'Pockets and tips pay double', more: { tips: 3 }, better: 'Pockets and tips pay triple', move: 'glide' }, { id: 'velvet', name: 'Velvet', line: 'Never in a hurry', perk: { hush: 0.85 }, good: 'Steps are 15% quieter', more: { hush: 0.72 }, better: 'Steps are over a quarter quieter', move: 'fade' },
    { id: 'pocket', name: 'Pocket', line: 'Small. Takes a lot', perk: { strong: 0.8 }, good: 'Heavy bags slow you 20% less', more: { strong: 0.65, hush: 0.88 }, better: 'Heavy bags slow you 35% less, and you step more softly', move: 'light' }, { id: 'dapper', name: 'Dapper', line: 'Always overdressed', perk: { stun: 1 }, good: 'Thrown loot stuns for a second longer', more: { stun: 2 }, better: 'Thrown loot stuns for two seconds longer', move: 'bow' },
    { id: 'biscuit', name: 'Biscuit', woof: true, line: 'A very bad dog', perk: { pal: 1 }, good: 'Guard dogs hear you no better than guards do', more: { pal: 0.5 }, better: 'Guard dogs barely hear you', move: 'zoom', need: 5 }, { id: 'nan', name: 'Nan', line: 'Back in ten minutes, dear', perk: { lull: 1.2 }, good: 'Owners take a second longer to wake', more: { lull: 2.4 }, better: 'Owners take over two seconds longer to wake', move: 'tea', need: 10 },
    { id: 'flourish', name: 'Flourish', line: 'Would like some applause', perk: { voice: 60 }, good: 'Guards who hear you look just behind you', more: { voice: 110 }, better: 'Guards who hear you look well behind you', move: 'swap', need: 15 }];
  // Each thief has one special move, charged by stealing and by daring play.
  const MOVES = {
    glide: { name: 'Swoop', secs: 1.1, text: 'Fly over furniture and guards, snatching loot on the way.' },
    fade: { name: 'Vanish', secs: 4, text: 'Nobody can see, hear or catch you for a few seconds.' },
    light: { name: 'Deep Pockets', secs: 6, text: 'Your bag weighs nothing. Nearby loot jumps in at half its weight.' },
    bow: { name: 'Take a Bow', secs: 3, text: 'Everyone near you stops to clap, and throws coins.' },
    zoom: { name: 'Zoomies', secs: 3, text: 'A mad dash. Bowl over anyone in your way.' },
    tea: { name: 'Tea Break', secs: 6, text: 'Put down a teapot. Everyone nearby comes over for a cup.' },
    swap: { name: 'Hey Presto', secs: 6, text: 'Leave a double in a puff of cards. Tap again and you swap places with it.' }
  };
  // Loot banked as a thief raises their rank: 2 a better knack, 3 a longer move, 4 a head start on it.
  const RANKS = [0, 3000, 9000, 20000], rankOf = v => RANKS.filter(r => v >= r).length;
  const perkOf = (t, rank = 1) => ({ ...t.perk, ...(rank > 1 ? t.more : {}), move: t.move, far: rank > 2 ? 1.4 : 1, head: rank > 3 ? 0.5 : 0 });

  // To add a location: add an entry here and its look in scenery.js. floors are chances out of 1, in order.
  const LOCATIONS = {
    hotel: {
      name: 'The Grand Hotel', rule: 'Carpet is quiet. Tiles are loud.', quiet: 0.75, tiles: 1.6, spots: 0, fewer: 0, dim: 0,
      floors: [['plain', 0.4], ['dog', 0.22], ['vault', 0.2], ['dark', 0.18]],
      names: { plain: 'Guest rooms', dog: 'Dog patrol', vault: 'The strongroom', dark: 'Power cut', show: 'Carnival of Lights' }, show: 'carnival', prize: 'horse', top: { name: 'The Midnight Feast', prize: 'diamond' }
    },
    museum: {
      name: 'The Night Museum', rule: 'Stay out of the moving spotlights.', quiet: 1, tiles: 0, spots: 1, fewer: 1, dim: 0.42,
      floors: [['plain', 0.42], ['dark', 0.22], ['vault', 0.22], ['dog', 0.14]],
      names: { plain: 'Galleries', dog: 'Dog patrol', vault: 'Crown jewels', dark: 'Lights out', show: 'Rotating Exhibition' }, show: 'rotating', prize: 'comet', top: { name: 'The Dinosaur Hall', prize: 'skull' }
    },
    factory: {
      name: 'The Toy Factory', rule: 'Belts carry you silently. Run with them to go faster.', quiet: 1, tiles: 0, spots: 0, belts: 2, fewer: 1, from: 2, dim: 0,
      floors: [['plain', 0.42], ['dog', 0.2], ['vault', 0.2], ['dark', 0.18]],
      names: { plain: 'Workshop', dog: 'Wind-up dogs', vault: 'The royal order', dark: 'Blown fuse', show: 'The Great Train' }, show: 'train', prize: 'robot', top: { name: 'The Claw', prize: 'musicbox' }
    },
    ship: {
      name: 'The Moonlight Liner', rule: 'The ship rolls. Run when it leans: waves hide your steps.', quiet: 1, tiles: 0, spots: 0, roll: true, fewer: 1, from: 2, dim: 0,
      floors: [['plain', 0.42], ['dog', 0.18], ['vault', 0.2], ['dark', 0.2]],
      names: { plain: 'Cabins', dog: 'Sea dogs', vault: 'The royal suite', dark: 'Below deck', show: 'The Storm Deck' }, show: 'storm', prize: 'anchor', top: { name: 'The Kraken’s Pool', prize: 'pearl' }
    },
    theatre: {
      name: 'The Royal Theatre', rule: 'Move with the music. When it stops, stand still.', quiet: 1, tiles: 0, spots: 0, tune: true, rich: 1.5, fewer: -1, from: 5, dim: 0,
      floors: [['plain', 0.42], ['dog', 0.18], ['vault', 0.2], ['dark', 0.2]],
      names: { plain: 'Dressing rooms', dog: 'Performing poodles', vault: 'The royal box', dark: 'Blackout', show: 'The Big Number' }, show: 'number', prize: 'star', top: { name: 'The Final Curtain', prize: 'ruby' }
    }
  };
  // Six jobs for each building. Any number can be done in one run, but only by getting out.
  // Lord Vane's three commissions (v1 to v3) took the place of these hotel jobs. Anyone who did the old ones keeps the credit.
  const RETIRED = { hotel: ['h1', 'h2', 'h4'] }, VANE = 'Ordinary objects no longer interest me. Bring me something with a story worth telling.';
  const robbed = r => r.f - (r.from || 1) + 1, got = (r, k) => r.load.some(i => i.kind === k), JOBS = {
    hotel: [
      { id: 'v1', text: 'Steal the chef’s Giant Cheese without a guard ever chasing you', done: r => got(r, 'cheese') && !r.stats.chased, thanks: 'I have no idea what to do with it. Marvellous.' },
      { id: 'v2', text: 'Bring out a bag that three or more thieves have lost', done: r => r.load.some(i => i.bag && i.bag.cpu && i.bag.chain.length >= 3), thanks: 'So many owners, and not one of them careful.' },
      { id: 'v3', text: 'Get out with 1,500 or more in a Light or Medium bag', done: r => value(r.load) >= 1500 && weight(r.load) <= 11, thanks: 'All that, and you barely creased your coat.' },
      { id: 'h3', text: 'Rob three floors without being chased', done: r => robbed(r) >= 3 && !r.stats.chased && !r.stats.woken },
      { id: 'h5', text: 'Steal the golden horse', done: r => got(r, 'horse') }, { id: 'h6', text: 'Steal the diamond from the top floor', done: r => got(r, 'diamond') }],
    museum: [
      { id: 'm1', text: 'Get out with 2,500 or more', done: r => value(r.load) >= 2500 }, { id: 'm2', text: 'Fool two guards by posing', done: r => r.stats.posed >= 2 },
      { id: 'm3', text: 'Rob four floors without being lit up', done: r => robbed(r) >= 4 && !r.stats.lit }, { id: 'm4', text: 'Steal from two owners in one run', done: r => r.load.filter(i => i.treasure).length >= 2 },
      { id: 'm5', text: 'Steal the crystal comet', done: r => got(r, 'comet') }, { id: 'm6', text: 'Steal the golden skull from the top floor', done: r => got(r, 'skull') }],
    factory: [
      { id: 'f1', text: 'Get out with 4,000 or more', done: r => value(r.load) >= 4000 }, { id: 'f2', text: 'Knock three chasers dizzy', done: r => r.stats.bonks >= 3 },
      { id: 'f3', text: 'Rob four floors with no gadgets', done: r => robbed(r) >= 4 && !r.kit.length }, { id: 'f4', text: 'Crack a safe or stop a rival thief', done: r => r.stats.safes + r.stats.rivals > 0 },
      { id: 'f5', text: 'Steal the golden robot', done: r => got(r, 'robot') }, { id: 'f6', text: 'Steal the music box from the top floor', done: r => got(r, 'musicbox') }],
    ship: [
      { id: 's1', text: 'Get out with 6,000 or more', done: r => value(r.load) >= 6000 }, { id: 's2', text: 'Let barrels or waves flatten two guards', done: r => r.stats.swept >= 2 },
      { id: 's3', text: 'Rob four floors without being knocked over', done: r => robbed(r) >= 4 && !r.stats.splash }, { id: 's4', text: 'Escape the ghost with the cursed goblet', done: r => got(r, 'goblet') },
      { id: 's5', text: 'Steal the golden anchor', done: r => got(r, 'anchor') }, { id: 's6', text: 'Steal the giant pearl from the top floor', done: r => got(r, 'pearl') }],
    theatre: [
      { id: 't1', text: 'Get out with 8,000 or more', done: r => value(r.load) >= 8000 }, { id: 't2', text: 'Fool three guards with your understudy', done: r => r.stats.acted >= 3 },
      { id: 't3', text: 'Rob four floors unheard in the silences', done: r => robbed(r) >= 4 && !r.stats.coughs }, { id: 't4', text: 'Get away from the magician with the golden wand', done: r => got(r, 'wand') },
      { id: 't5', text: 'Steal the golden star', done: r => got(r, 'star') }, { id: 't6', text: 'Steal the Ruby Heart from the top floor', done: r => got(r, 'ruby') }]
  };

  // One free trick at the stairwells after floors 2 and 5. One use each.
  const TRICKS = {
    double: { name: 'Paper Double', text: 'Leave a cut-out of yourself. Guards go to look at it.', secs: 6, w: 0 },
    wrap: { name: 'Bubble Wrap', text: 'Near-silent steps for 8 seconds. Adds 2 weight until it’s used up.', secs: 8, w: 2 }
  };
  // Bought with banked loot, kept for good. You carry at most two on a run, so choosing matters. Never sold for real money.
  const TOOLS = {
    banana: { name: 'Banana', price: 800, text: 'Once a floor, tap while chased to trip someone without losing loot.' },
    gloves: { name: 'Magnet Gloves', price: 1000, text: 'Grab loot from further away.' },
    slippers: { name: 'Slippers', price: 1200, text: 'Your steps are a third quieter.' },
    lockpick: { name: 'Lockpick', price: 1500, text: 'Stairs are never locked, and safes open three times faster.' },
    skates: { name: 'Roller Skates', price: 1800, text: 'You move faster while somebody chases you.' },
    springs: { name: 'Spring Shoes', price: 2200, text: 'Leap furniture with any weight, and land without a sound.' },
    straps: { name: 'Strong Straps', price: 2500, text: 'Heavy loot slows you down less.' },
    hat: { name: 'Guard’s Hat', price: 3000, text: 'Guards and cameras take almost twice as long to spot you.' },
    fizz: { name: 'Fizzy Pop', price: 3500, text: 'Your special move charges almost twice as fast.' },
    smoke: { name: 'Smoke Bomb', price: 4000, text: 'Get caught once and you vanish. Your best item drops there: go back for it, or run?' },
    lift: { name: 'Lift Pass', price: 5000, text: 'Start on floor 3 with an empty bag.' },
    pockets: { name: 'Bigger Pockets', price: 8000, text: 'Carry three gadgets instead of two. Always on.' }
  }, CARRY = 2,
  // Only pairs that the rules really make. Each one has a test. A pair with a gadget, a thief or a rank can be lit up in the workshop.
  PAIRS = {
    banana: { loot: 'china', name: 'Best china', text: 'trip a chaser without throwing it' },
    gloves: { spot: 'treasure', name: 'An owner’s treasure', text: 'grab it from almost twice as far' },
    slippers: { thief: 'velvet', name: 'Velvet', text: 'steps not much over half as loud' },
    lockpick: { spot: 'panel', name: 'Alarm boxes', text: 'switched off three times faster' },
    skates: { thief: 'biscuit', name: 'Biscuit', text: 'Zoomies are even faster while chased' },
    springs: { loot: 'china', name: 'Best china', text: 'it never cracks when you leap' },
    straps: { tool: 'springs', name: 'Spring Shoes', text: 'stay quick and leap with a heavy bag' },
    hat: { loot: 'balloons', name: 'Balloons', text: 'hides you as much as they give you away' },
    fizz: { rank: 4, name: 'Any rank 4 thief', text: 'the move starts half charged' }
  }, KEYS = { hotel: 0, museum: 3000, factory: 6000, ship: 10000, theatre: 15000 };
  const offers = f => f === 2 || f === 5;

  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Loot rises quickly at first, then less with each floor, and stops at floor 25.
  const BASE = [0, 100]; for (let f = 2; f <= 25; f++) BASE[f] = BASE[f - 1] * (1 + Math.max(0.06, 0.3 - 0.03 * (f - 2)));
  const base = f => BASE[Math.min(25, f)];
  const money = v => Math.max(10, Math.round(v / 10) * 10);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

  // Does the segment a-b cross the rectangle grown by pad?
  function hits(a, b, r, pad) {
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - (r.x - pad)], [dx, r.x + r.w + pad - a.x], [-dy, a.y - (r.y - pad)], [dy, r.y + r.h + pad - a.y]]) {
      if (p === 0) { if (q < 0) return false; } else { const t = q / p; if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); if (t0 > t1) return false; }
    }
    return true;
  }
  // Turning walls are rectangles in their own frame: x, y centre, len, th, ang.
  const into = (w, p) => { const c = Math.cos(w.ang), s = Math.sin(w.ang), dx = p.x - w.x, dy = p.y - w.y; return { x: dx * c + dy * s, y: dy * c - dx * s }; };
  const outof = (w, p) => { const c = Math.cos(w.ang), s = Math.sin(w.ang); return { x: w.x + p.x * c - p.y * s, y: w.y + p.x * s + p.y * c }; };
  const flat = w => ({ x: -w.len / 2, y: -w.th / 2, w: w.len, h: w.th });
  const clear = (F, a, b, pad = 0) => !F.blocks.some(r => !(r.over && !pad) && hits(a, b, r, pad)) && !F.walls.some(w => hits(into(w, a), into(w, b), flat(w), pad));
  function out(p, r, rad) {
    const cx = Math.max(r.x, Math.min(p.x, r.x + r.w)), cy = Math.max(r.y, Math.min(p.y, r.y + r.h)), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
    if (d >= rad) return false;
    if (d > 0) { p.x = cx + dx / d * rad; p.y = cy + dy / d * rad; return true; }
    const o = [[p.x - r.x, -1, 0], [r.x + r.w - p.x, 1, 0], [p.y - r.y, 0, -1], [r.y + r.h - p.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
    p.x += o[1] * (o[0] + rad); p.y += o[2] * (o[0] + rad); return true;
  }
  function push(F, p, rad) {
    for (const r of F.blocks) out(p, r, rad);
    for (const w of F.walls) { const q = into(w, p); if (out(q, flat(w), rad)) Object.assign(p, outof(w, q)); }
    p.x = Math.max(rad, Math.min(W - rad, p.x)); p.y = Math.max(rad, Math.min(H - rad, p.y));
  }

  const isTop = f => f >= T.top, isShow = f => f % T.showEvery === 0 && !isTop(f);
  function kindOf(loc, seed, f) {
    if (f < 3) return 'plain';
    const roll = n => { let r = rng(seed * 31 + n * 977)(); for (const [k, p] of LOCATIONS[loc].floors) if ((r -= p) < 0) return k; return 'plain'; };
    const k = roll(f); return k !== 'plain' && f > 3 && kindOf(loc, seed, f - 1) === k ? 'plain' : k;
  }
  const guardsOn = (loc, f, kind) => kind === 'top' ? 1 : kind === 'show' ? LOCATIONS[loc].staff || 2 : f === 1 ? 1 : Math.max(1, Math.min(5, 2 + Math.floor((f - 2) / 3.4)) - (f >= (LOCATIONS[loc].from || 6) ? LOCATIONS[loc].fewer : 0));
  const ownerOn = (seed, f, kind) => kind === 'vault' || (kind !== 'show' && kind !== 'top' && kind !== 'dog' && (f === 1 || f === 3 || (f > 3 && rng(seed * 53 + f * 401)() < 0.5)));
  function makeGuard(f, route, at, dog, x, y) {
    return { x, y, dir: Math.PI / 2, route, leg: (at + 1) % route.length, wait: 0, mode: 'patrol', alert: 0, lost: 0, busy: 0, path: [], think: 0, dog, walk: 58 + Math.min(34, f * 2.6), run: Math.min(160, 112 + f * 3.2) * (dog ? 1.08 : 1), see: dog ? 0 : Math.min(140, 84 + f * 6), dizzy: 0, tough: 0 };
  }
  const corners = (c0, c1, lo, hi) => [[c0, lo], [c1, lo], [c1, hi], [c0, hi]].map(([a, b]) => ({ x: XS[a], y: YS[b] }));

  const makeOwner = (id, thing, x, y, f) => ({ id, thing, x, y, dir: Math.PI / 2, mode: 'sleep', ...(WAYS[id] || {}), run: Math.min(152, 108 + f * 4) * ((WAYS[id] || {}).run || 1), path: [], think: 0, shout0: (WAYS[id] || {}).shout ?? 170, shout: 0, wait: 0, dizzy: 0, tough: 0, moving: 0 });
  function makeFloor(loc, seed, f, bags = [], show = false, alert = 0, green = false) {
    const top = isTop(f); show = show || top;
    const L = LOCATIONS[loc], r = rng(seed * 7919 + f * 104729 + (show ? 555 : 0)), kind = top ? 'top' : show ? 'show' : kindOf(loc, seed, f), pick = a => a[Math.floor(r() * a.length)];
    const F = { loc, f, kind, show: top ? 'top' : show ? L.show : null, plan: 'grid', cut: null, cams: [], rival: null, safe: null, vents: [], ride: 0, called: false, mob: [], boss: null, blocks: [], walls: [], tiles: [], spots: [], lanes: null, belts: [], roll: 0, barrels: [], waves: null, tune: !!L.tune && !show, traps: null, train: null, plinths: [], laser: null, loot: [], guards: [], taken: 0, open: false, t: 0, stage: 0, backups: 0, owner: null, alarm: false, shaves: 0, mood: 0, panel: null, folk: null, cart: null, sw: null, stunt: null, dark: 0 };
    const inCol = pick([0, 1, 2, 3]); let outCol = pick([0, 1, 2, 3]); if (outCol === inCol) outCol = (outCol + 2) % 4;
    F.start = { x: XS[inCol], y: YS[0] }; F.stairs = { x: XS[outCol], y: YS[5] };
    const holes = [], centre = c => ({ x: c.x + c.w / 2, y: c.y + c.h / 2 }), rich = (kind === 'dark' ? 1.5 : 1) * (L.rich || 1);
    const loot = (p, it, mul = 1) => F.loot.push({ x: p.x, y: p.y, kind: it.kind, w: it.w, v: money(base(f) * it.v * mul * (0.85 + r() * 0.3)), on: p.on });
    const owned = ownerOn(seed, f, kind), at = !owned ? null : kind === 'vault' ? [2, 1] : [1 + Math.floor(r() * 3), Math.floor(r() * 3)];
    for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) {
      const c = { x: XS[col] + 20, y: YS[row + 1] + 22, w: XS[col + 1] - XS[col] - 40, h: 56, row, col };
      if (show && row > 0 && row < 4) continue;
      const mid = at && row === at[0] && col === at[1];
      if (mid || r() < 0.24) holes.push(c); else F.blocks.push({ ...c, look: Math.floor(r() * 6) });
    }
    if (!show && holes.length < 2) for (const row of [1, 3]) { const i = F.blocks.findIndex(b => b.row === row); if (i >= 0) holes.push(F.blocks.splice(i, 1)[0]); }
    if (at) {
      const c = centre(holes.splice(holes.findIndex(h => h.row === at[0] && h.col === at[1]), 1)[0]), vault = kind === 'vault', [id, thing] = vault ? ['king', 'crown'] : OWNERS[loc][Math.floor(r() * (f < 3 ? 2 : 3))];
      F.loot.push({ x: c.x, y: c.y + 14, kind: thing, w: vault ? 7 : 6, v: money(base(f) * (vault ? 9 : 6.5)), treasure: true });
      F.owner = makeOwner(id, thing, c.x, c.y - 14, f);
    }

    if (!show && f > 2) layout(F, holes, rng(seed * 419 + f * 71), at, !!(L.belts || L.roll));
    if (top) topFloor(F, loc, loot, r);
    if (F.show === 'carnival') {
      F.lanes = { y: 148, h: 44, n: 6, on: 2.5, warn: 0.8 };
      for (const [x, y] of [[75, 214], [285, 214], [75, 346], [285, 346]]) F.blocks.push({ x: x - 14, y: y - 14, w: 28, h: 28, look: 'pillar' });
      F.loot.push({ x: 180, y: 302, kind: L.prize, w: 7, v: money(base(f) * 5.5), prize: true, wired: true });
      loot({ x: 128, y: 170 }, ITEMS[5]); loot({ x: 232, y: 390 }, ITEMS[2]);
    }
    if (F.show === 'rotating') {
      F.walls = [[180, 214, 0, 0], [180, 346, 0, 0], [114, 280, Math.PI / 2, 1], [246, 280, Math.PI / 2, 1]].map(([x, y, ang, set]) => ({ x, y, len: 116, th: 12, ang, rest: ang, set }));
      F.turn = { every: 5, take: 1.1, warn: 1 };
      F.loot.push({ x: 180, y: 280, kind: L.prize, w: 7, v: money(base(f) * 8), prize: true });
      loot({ x: 60, y: 200 }, ITEMS[4]); loot({ x: 300, y: 360 }, ITEMS[0]);
      turnWalls(F);
    }
    if (F.show === 'train') {
      F.blocks.push({ x: 142, y: 242, w: 76, h: 76, look: 'castle' });
      F.train = { x: 84, y: 186, w: 192, h: 188, v: 104 + Math.min(30, f * 2), n: 4, gap: 31, way: r() < 0.5 ? 1 : -1 };
      F.loot.push({ ...carAt(F, F.train.n - 1), kind: L.prize, w: 7, v: money(base(f) * 6.5), prize: true, ride: true }); loot({ x: 180, y: 222 }, ITEMS[5]); loot({ x: 118, y: 340 }, ITEMS[2]);
    }
    if (F.show === 'storm') { // lifeboats to shelter behind, and waves that wash over one third of the deck at a time
      for (const [x, y] of [[75, 180], [285, 180], [106, 280], [254, 280], [75, 380], [285, 380]]) F.blocks.push({ x: x - 27, y: y - 20, w: 54, h: 40, look: 'lifeboat' });
      F.waves = { y: 130, h: 100, n: 3, wait: 2.4, last: -1, list: [], q: rng(seed * 733 + f * 19) };
      F.loot.push({ x: 180, y: 280, kind: L.prize, w: 7, v: money(base(f) * 7), prize: true, storm: true }); loot({ x: 180, y: 172 }, ITEMS[5]); loot({ x: 180, y: 392 }, ITEMS[2]);
    }
    if (F.show === 'number') { // a stage full of trapdoors, opening a third at a time on the beat
      F.traps = { x: 40, y: 148, w: 56, h: 44, c: 5, r: 6, beat: 1.5, warn: 0.8, clock: 0, k: 0, way: r() < 0.5 ? 1 : -1, safe: ['2,2', '2,3', '0,1', '4,4'] };
      F.loot.push({ x: 180, y: 280, kind: L.prize, w: 7, v: money(base(f) * 7.5), prize: true, encore: true }); loot({ x: 68, y: 214 }, ITEMS[5]); loot({ x: 292, y: 346 }, ITEMS[2]);
    }
    if (plug(loc).floor) plug(loc).floor(F, seed, (p, i, mul = 1) => loot(p, ITEMS[i], mul), null, r);
    for (const b of bags.filter(b => b.floor === f)) {
      holes.sort((a, z) => a.y - z.y); const h = holes.shift(); const p = h ? centre(h) : show ? { x: XS[(outCol + 2) % 4], y: 118 } : { x: XS[(outCol + 2) % 4], y: YS[3] };
      F.loot.push({ ...p, kind: 'bag', w: 5, v: b.value, bag: b });
    }
    const spots = F.blocks.filter(b => !['pillar', 'castle', 'pool'].includes(b.look) && !(plug(loc).bare || []).includes(b.look)), n = show ? 2 : 4 + (r() < 0.5 ? 1 : 0), odd = !show && (f === 2 || (f > 2 && r() < 0.6)) ? baked(pick(TROUBLE.filter(t => t.kind !== 'cake')), seed, f) : null;
    for (let i = 0; i < n && spots.length; i++) {
      const b = spots.splice(Math.floor(r() * spots.length), 1)[0], side = Math.floor(r() * 4);
      const p = [{ x: b.x + 6, y: b.y + b.h / 2 }, { x: b.x + b.w - 6, y: b.y + b.h / 2 }, { x: b.x + b.w / 2, y: b.y + 6 }, { x: b.x + b.w / 2, y: b.y + b.h - 6 }][side];
      loot({ ...p, on: true }, i === 0 && odd || pick(ITEMS), rich);
    }
    if (L.tiles && !show) for (let i = 0; i < 2; i++) { // never the full width, so there is always a carpet way round
      const c = Math.floor(r() * 3), wide = 1 + Math.floor(r() * 2), row = i * 2 + Math.floor(r() * 2), c1 = Math.min(3, c + wide);
      F.tiles.push({ x: c ? XS[c] - 22 : 0, y: YS[row + 2] - 22, w: (c1 === 3 && c ? W : XS[c1] + 22) - (c ? XS[c] - 22 : 0), h: 144 });
    }
    if (L.belts && !show) { // full-width belts along the corridors, taking turns to run left and right
      const rows = [1, 2, 3, 4], first = r() < 0.5 ? 1 : -1; for (let i = 0; i < Math.min(3, (f < 4 ? 1 : L.belts) + Math.floor(f / 7)); i++) { const y = YS[rows.splice(Math.floor(r() * rows.length), 1)[0]]; F.belts.push({ y, v: (i % 2 ? -first : first) * Math.min(95, 58 + f * 3) }); loot({ x: 40 + r() * 280, y }, pick(ITEMS), rich); }
    }
    if (L.roll && !show) { // the deck leans one way, then the other. Loose loot slides along the corridors, and so do barrels
      const q = rng(seed * 557 + f * 43), rows = [1, 2, 3, 4], row = () => YS[rows.splice(Math.floor(q() * rows.length), 1)[0]]; F.roll = q() < 0.5 ? 1 : -1;
      for (let i = 0; i < 2; i++) loot({ x: 50 + q() * 260, y: row() }, pick(ITEMS), rich); if (f > 1) for (let i = 0; i < (f < 5 ? 1 : 2); i++) F.barrels.push({ x: q() < 0.5 ? 40 : W - 40, y: row(), v: 0, turn: 0 });
    }
    if (L.spots && !show) { const k = Math.min(3, 1 + Math.floor(f / 4)); for (let i = 0; i < k; i++) { const row = [2, 3, 1][i], tall = r() < 0.4; F.spots.push({ a: { x: tall ? pick(XS) : 34, y: YS[row] }, b: { x: 0, y: tall ? YS[Math.min(4, row + 2)] : YS[row] }, r: 34, period: 7 + r() * 3 - Math.min(2, f * 0.15), ph: r() * 6 }); const s = F.spots[i]; s.b.x = tall ? s.a.x : W - 34; } }
    if (!show && f > 1) { // two plinths beside the corridors guards use, in different columns and never by the doors
      const q = rng(seed * 271 + f * 33), c = Math.floor(q() * 4); for (const k of [c, (c + 1 + Math.floor(q() * 3)) % 4]) { const row = 1 + Math.floor(q() * 3); const p = { x: XS[k] + (k === 0 ? -10 : k === 3 ? 10 : q() < 0.5 ? -10 : 10), y: (YS[row] + YS[row + 1]) / 2 }; if (!F.belts.some(b => Math.abs(b.y - p.y) < 34) && F.blocks.every(b => !hits(p, p, b, R - 0.5))) F.plinths.push(p); }
    }
    const count = guardsOn(loc, f, kind);
    for (let i = 0; i < count; i++) {
      // A guard walks round a rectangle of corridors, never through the doorway you arrive by.
      const c0 = Math.floor(r() * 3), c1 = c0 + 1 + Math.floor(r() * (3 - c0)), lo = Math.min(4, 2 + (i % 3)), hi = Math.min(5, lo + 1 + Math.floor(r() * 2));
      let route = show ? corners(0, 3, 1, 4) : corners(c0, c1, lo, hi), at = show ? 2 + (i % 2) : Math.floor(r() * 4); if (!show && r() < 0.5) route.reverse(); if (i === 2 && show) { route.reverse(); at = 1; }
      F.guards.push(makeGuard(f, route, at, kind === 'dog' && i === 0, route[at].x, route[at].y));
    }
    F.guards.forEach(place); if (!show && f > 1) { variety(F, holes, rng(seed * 613 + f * 97), bags); extras(F, holes, rng(seed * 941 + f * 29)); if (!green) stunt(F, holes, rng(seed * 1013 + f * 53)); }
    if (alert && !show && f > 1) onGuard(F, alert, rng(seed * 877 + f * 61));
    if (plug(loc).late) plug(loc).late(F, seed);
    return F;
  }
  // Wary: guards are brisk from the start. On alert: one more of them, moving the jewels somewhere safer. Showpieces and top floors have their own staff.
  function onGuard(F, alert, q) {
    F.mood = alert; F.stage = 1; const spots = [1, 2, 3].flatMap(r => [0, 3].map(c => ({ x: c ? W - 5 : 5, y: (YS[r] + YS[r + 1]) / 2, at: XS[c] }))).filter(p => !F.plinths.some(l => dist(l, p) < 40) && !F.cams.some(c => dist(c, p) < 40) && !(F.sw && dist(F.sw, p) < 40));
    if (spots.length) F.panel = { ...spots[Math.floor(q() * spots.length)], left: 1.2, done: false };
    if (alert > 1) { const lo = 2 + Math.floor(q() * 2), rt = corners(q() < 0.5 ? 0 : 1, q() < 0.5 ? 2 : 3, lo, lo + 1 + Math.floor(q() * 2)), at = Math.floor(q() * 4); if (q() < 0.5) rt.reverse(); const g = makeGuard(F.f, rt, at, false, rt[at].x, rt[at].y); g.walk *= 0.9; g.jewels = money(base(F.f) * 4.5); place(g); F.guards.push(g); }
  }
  // The cake takes the place of one toy in seven, from its own generator, so nothing else on any floor moves.
  const baked = (toy, seed, f) => rng(seed * 661 + f * 37)() < CAKE.odds ? TROUBLE.find(t => t.kind === 'cake') : toy;
  const plainer = l => { const t = TROUBLE.find(t => t.kind === l.kind), it = ITEMS.find(i => i.kind === 'vase'); return Object.assign(l, { kind: it.kind, w: it.w, v: money(l.v * it.v / t.v) }); };
  // ---- what makes one floor unlike another
  const edge = (n, m) => n.c * 6 + n.r < m.c * 6 + m.r ? `${n.c}${n.r}${m.c}${m.r}` : `${m.c}${m.r}${n.c}${n.r}`, beside = (n, m) => Math.abs(m.c - n.c) + Math.abs(m.r - n.r) === 1;
  const linked = (F, n, m) => F.walls.length ? clear(F, n, m, R - 2) : !F.cut || !F.cut.has(edge(n, m));
  function cuts(F) { const cut = new Set(); for (const n of NODES) for (const m of NODES) if (beside(n, m) && !clear(F, n, m, R - 2)) cut.add(edge(n, m)); return cut; }
  const whole = cut => { const seen = new Set([NODES[0]]), q = [NODES[0]]; while (q.length) { const n = q.pop(); for (const m of NODES) if (!seen.has(m) && beside(n, m) && !cut.has(edge(n, m))) { seen.add(m); q.push(m); } } return seen.size === NODES.length; };
  // Room plans. Joined furniture closes a stretch of corridor, but every corner stays reachable.
  function layout(F, holes, q, at, belts) {
    const roll = q(), find = (row, col) => F.blocks.find(b => b.row === row && b.col === col && !b.long);
    if (roll < 0.25) return;
    if (roll < 0.45 && !(at && at[1] === 1)) { F.plan = 'court'; for (const row of [1, 2, 3]) { const b = find(row, 1); if (b) { F.blocks.splice(F.blocks.indexOf(b), 1); if (row === 2) holes.push(b); } } for (const y of [196, 364]) F.blocks.push({ x: 166, y: y - 14, w: 28, h: 28, look: 'pillar' }); return; }
    F.plan = 'long'; let left = 2 + Math.floor(q() * 2);
    for (let i = 0; i < 24 && left; i++) {
      const row = Math.floor(q() * 5), col = Math.floor(q() * 3), tall = !belts && q() < 0.5, a = find(row, col), b = tall ? find(row + 1, col) : find(row, col + 1); if (!a || !b) continue;
      const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), one = { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y, row, col, look: 'long', long: true, tall }, was = F.blocks;
      F.blocks = was.filter(k => k !== a && k !== b).concat(one); if (whole(cuts(F))) left--; else F.blocks = was;
    }
    F.cut = cuts(F);
  }
  function variety(F, holes, q, bags) {
    const f = F.f, plain = F.guards.filter(g => !g.dog), roll = q();
    // Guard types: one of them may be dozing, one may be the head guard, and a camera may stand in for one.
    if (plain.length > 1 && roll < 0.3) { const g = plain[0]; g.type = 'dozy'; g.mode = 'sleep'; }
    else if (f >= 4 && plain.length > 1 && roll < 0.62) { const g = plain[plain.length - 1]; F.guards.splice(F.guards.indexOf(g), 1); const n = f > 7 ? 2 : 1, side = q() < 0.5 ? 0 : 1; for (let i = 0; i < n; i++) { const s = (side + i) % 2; F.cams.push({ x: s ? W - 3 : 3, y: YS[2 + i + Math.floor(q() * 2)], base: s ? Math.PI : 0, dir: 0, see: 132, ph: q() * 6, alert: 0, rest: 0 }); } F.cams.forEach(c => aim(c, 0)); }
    if (f >= 5 && plain.length > 1 && q() < 0.45) { const g = plain[1]; if (F.guards.includes(g)) { g.type = 'chief'; g.run *= 0.84; g.walk *= 0.85; g.see += 14; } }
    // Surprises: at most one a floor.
    const s = f === 2 ? 0.9 : q(); if (s > 0.5) return; const kind = Math.floor(s * 6), middle = c => ({ x: c.x + c.w / 2, y: c.y + c.h / 2 });
    const open = holes.filter(h => !F.loot.some(l => dist(l, middle(h)) < 40) && !F.blocks.some(b => hits(middle(h), middle(h), b, 16)));
    if (kind === 0) F.rival = { name: NAMES.filter(n => !bags.some(b => b.name === n))[Math.floor(q() * 6)], mode: 'wait', wait: 3.5, x: F.start.x, y: F.start.y, dir: -Math.PI / 2, load: [], path: [], think: 0, moving: 0, dizzy: 0 };
    else if (kind === 1 && open.length) { const c = middle(open[0]); F.blocks.push({ x: c.x - 17, y: c.y - 15, w: 34, h: 26, look: 'safe' }); F.safe = { x: c.x, y: c.y + 20, left: 3, open: false }; }
    else if (kind === 2 && open.length > 1) { const [a, b] = [open[0], open.at(-1)].map(middle); if (dist(a, b) > 90) F.vents = [a, b]; }
  }
  // For somebody still learning. fresh lists the things they have never been told about, and at most one of those stays on an ordinary floor.
  // Guards and noise come first, then whatever belongs to the building, then one of the extras.
  const EXTRAS = { toy: F => F.loot.filter(l => TOYS.has(l.kind)), pose: F => F.plinths, cart: F => F.cart, lights: F => F.sw, safe: F => F.safe, vent: F => F.vents, rival: F => F.rival, folk: F => F.folk, dozy: F => F.guards.filter(g => g.type === 'dozy') }, TOYS = new Set(TROUBLE.map(t => t.kind));
  function ease(F, fresh, seed) {
    if (!fresh || !fresh.length || F.show) return F;
    const is = id => fresh.includes(id), there = id => { const x = EXTRAS[id](F); return Array.isArray(x) ? x.length : x; };
    const odd = Object.keys(EXTRAS).filter(id => there(id) && (id === 'toy' ? EXTRAS.toy(F).some(l => is(l.kind)) : is(id === 'folk' ? F.folk.id : id)));
    const busy = (F.guards.length && (is('guard') || is('noise'))) || (F.guards.some(g => g.dog) && is('dog')) || (F.belts.length && is('belts')) || (F.roll && is('roll')) || (F.barrels.length && is('barrel')) || (F.tune && is('tune')) || (F.spots.length && is('spots')) || (plug(F.loc).busy && plug(F.loc).busy(F, is)) || (F.cams.length && is('camera')) || (F.guards.some(g => g.type === 'chief') && is('chief'));
    if (plug(F.loc).first) plug(F.loc).first(F, is); if (is('guard')) F.guards.length = Math.min(1, F.guards.length); // the first guard you ever meet is alone
    if (!busy && odd.length) odd.splice(Math.floor(rng(seed * 331 + F.f * 17)() * odd.length), 1);
    for (const id of odd) {
      if (id === 'toy') for (const l of F.loot) { if (TOYS.has(l.kind) && is(l.kind)) { const t = TROUBLE.find(t => t.kind === l.kind), it = ITEMS.find(i => i.kind === 'vase'); Object.assign(l, { kind: it.kind, w: it.w, v: money(l.v * it.v / t.v) }); } }
      else if (id === 'pose') F.plinths = []; else if (id === 'cart') F.cart = null; else if (id === 'lights') F.sw = null; else if (id === 'vent') F.vents = []; else if (id === 'rival') F.rival = null; else if (id === 'folk') F.folk = null;
      else if (id === 'safe') { F.safe = null; F.blocks = F.blocks.filter(b => b.look !== 'safe'); }
      else for (const g of F.guards) if (g.type === 'dozy') { delete g.type; g.mode = 'patrol'; }
    }
    return F;
  }
  // Somebody who isn't a guard, and something to use. Never both on a floor that already has a surprise.
  function extras(F, holes, q) {
    const f = F.f, who = q(), what = q(), which = q(), surprise = !!(F.rival || F.safe || F.vents.length), id = FOLK[F.loc], mids = [0, 1, 2, 3].flatMap(c => [1, 2, 3].map(k => ({ x: XS[c], y: (YS[k] + YS[k + 1]) / 2, c }))).filter(p => clear(F, p, p, R) && !F.plinths.some(l => dist(l, p) < 45));
    if ((f === 3 || (f > 3 && who < 0.45)) && !F.rival) {
      if (id === 'wrapper') {
        const nook = holes.map(h => ({ x: h.x + h.w / 2, y: h.y + h.h / 2 })).filter(p => clear(F, p, p, 16) && !F.vents.some(v => dist(v, p) < 40) && !F.loot.some(l => dist(l, p) < 34)), side = mids.map(p => ({ ...p, x: p.x + (p.c === 0 ? -8 : 8) })), list = nook.length ? nook : side, p = list[Math.floor(q() * list.length)]; if (p) F.folk = { id, x: p.x, y: p.y, left: 0.9, done: false };
      } else { const L = loop(F, q); if (L) F.folk = { id, ...L, s: q() * 900, way: q() < 0.5 ? 1 : -1, n: id === 'walker' || id === 'understudy' || plug(F.loc).folk ? 1 : PARTY, ...(id === 'walker' ? { v: money(base(f) * 3.5), mode: 'walk', wait: 0 } : {}) }; if (F.folk) Object.assign(F.folk, loopAt(F.folk)); }
    }
    if (what > (f === 2 ? 0.4 : 0.5) || (F.folk && surprise)) return;
    if (which < 0.55 || F.kind === 'dark') { // an open stretch of corridor, with room to roll
      const flat = [1, 2, 3, 4].flatMap(k => [0, 1, 2].map(c => ({ x: (XS[c] + XS[c + 1]) / 2, y: YS[k] }))).filter(p => !F.belts.some(b => Math.abs(b.y - p.y) < 30)), list = [...flat, ...mids].filter(p => clear(F, p, p, R) && !F.loot.some(l => dist(l, p) < 30) && !(F.folk && F.folk.id === 'wrapper' && dist(F.folk, p) < 45)); if (list.length) { const p = list[Math.floor(q() * list.length)]; F.cart = { x: p.x, y: p.y, dir: 0, ready: true }; }
    } else { const list = [1, 2, 3].flatMap(k => [0, 3].map(c => ({ x: c ? W - 5 : 5, y: (YS[k] + YS[k + 1]) / 2, at: XS[c] }))).filter(p => !F.plinths.some(l => dist(l, p) < 40) && !F.cams.some(c => dist(c, p) < 40) && !(F.folk && F.folk.id === 'wrapper' && dist(F.folk, p) < 45)); if (list.length) F.sw = { ...list[Math.floor(q() * list.length)], left: 0.5, used: false }; }
  }
  // A ring of open corridors to walk round, and where somebody is on it.
  function loop(F, q) { for (let i = 0; i < 16; i++) { const c0 = Math.floor(q() * 3), c1 = c0 + 1 + Math.floor(q() * (3 - c0)), lo = 1 + Math.floor(q() * 3), hi = Math.min(4, lo + 1 + Math.floor(q() * 2)), k = corners(c0, c1, lo, hi); if (k.every((p, j) => clear(F, p, k[(j + 1) % 4], R - 2))) return { c0, c1, lo, hi }; } return null; }
  function loopAt(o, back = 0) {
    const x0 = XS[o.c0], y0 = YS[o.lo], w = XS[o.c1] - x0, h = y0 - YS[o.hi], len = 2 * (w + h); let s = (((o.s - back) * o.way) % len + len) % len, p;
    if (s < w) p = { x: x0 + s, y: y0, dir: 0 }; else if ((s -= w) < h) p = { x: x0 + w, y: y0 - s, dir: -Math.PI / 2 }; else if ((s -= h) < w) p = { x: x0 + w - s, y: y0 - h, dir: Math.PI }; else p = { x: x0, y: y0 - h + (s - w), dir: Math.PI / 2 };
    if (o.way < 0) p.dir += Math.PI; return p;
  }
  const party = o => Array.from({ length: o.n }, (_, i) => loopAt(o, i * GAP)), hid = run => run.posed || run.crowd || run.wrapped > 0 || !!run.framed || !!(plug(run.loc).hid && plug(run.loc).hid(run));
  function folk(run, dt, ev) {
    const F = run.floor, o = F.folk; run.crowd = run.cover = false;
    if (run.wrapped > 0 && (run.wrapped -= dt * (run.moving > 0.7 ? 2.5 : 1)) <= 0) { run.wrapped = 0; run.grace = Math.max(run.grace, 1); ev.push({ type: 'unwrap' }); } // running tears the paper, and it flies up in their faces
    if (!o) return;
    if (o.id === 'wrapper') { if (!o.done && !run.moving && !run.leap && dist(run, o) < 27 && (o.left -= dt) <= 0) { o.done = true; run.wrapped = 14; run.stats.wrapped++; ev.push({ type: 'wrapped' }); } return; }
    if (o.id === 'understudy') { stand(run, o, dt, ev); return; } const own = plug(F.loc).folks; if (own && own[o.id]) { own[o.id](run, o, dt, ev); return; }
    const pace = o.id === 'walker' ? 30 : o.id === 'tour' ? 36 : 50; if (!(o.wait > 0)) o.s += pace * dt; Object.assign(o, loopAt(o));
    if (o.id === 'walker') { // light fingers from close by, but a loud bag wakes her, and then everyone
      if (o.wait > 0) { if ((o.wait -= dt) <= 0) { o.mode = 'walk'; o.calm = 3; } return; } o.calm = (o.calm || 0) - dt; const d = dist(o, run); if (!o.v || run.grace > 0) return;
      if (o.calm <= 0 && run.ring > 34 && d < run.ring * 0.62) { o.mode = 'awake'; o.wait = 4; run.stats.screams++; ev.push({ type: 'scream', o }); noise2(run, o, 250, ev, 'scream'); }
      else if (d < 27) { F.loot.push({ kind: 'candlestick', w: 2 + (F.more || 0), v: o.v, x: o.x, y: o.y, cool: 0.35, from: { x: o.x, y: o.y - 14 } }); o.v = 0; run.stats.pockets++; ev.push({ type: 'pinch', o }); } return;
    }
    const line = party(o), best = line.reduce((a, b) => dist(b, run) < dist(a, run) ? b : a), d = dist(best, run);
    if (o.id === 'tour') { // one more tourist. Stand still and they sweep you along
      if (d > 20 || run.leap || run.ride) return; run.crowd = true; if (!o.joined) { o.joined = true; run.stats.hid++; ev.push({ type: 'crowd' }); }
      if (!run.moving) { run.x += Math.cos(best.dir) * pace * dt + (best.x - run.x) * dt * 2; run.y += Math.sin(best.dir) * pace * dt + (best.y - run.y) * dt * 2; } return;
    }
    run.cover = d < 95; // the band drowns out your steps
    for (const g of foes(F)) {
      if (g.conga) { if (g.dizzy > 0) { const p = loopAt(o, (o.n - 1 + g.conga) * GAP), k = Math.min(1, dt * 8); g.x += (p.x - g.x) * k; g.y += (p.y - g.y) * k; g.dir = p.dir; g.moving = 1; } else g.conga = 0; continue; }
      if (['patrol', 'wake'].includes(g.mode) || g.ghost || g.tea || g.dizzy > 0 || g.tough > 0 || !line.some(p => dist(p, g) < 17)) continue;
      g.conga = 1 + foes(F).filter(k => k.conga).length; g.dizzy = 3.4; g.tough = 6; g.path = []; run.stats.fooled++; run.stats.conga++; ev.push({ type: 'conga', g });
    }
  }
  // Your understudy has waited years for this. Reach them and they run off as you, with the guards behind them.
  function stand(run, o, dt, ev) {
    const F = run.floor; if (o.mode === 'gone') return; o.s += (o.mode === 'act' ? 150 : 30) * dt; Object.assign(o, loopAt(o));
    if (o.mode !== 'act') { if (run.grace <= 0 && !run.leap && dist(o, run) < 23) { o.mode = 'act'; o.left = 8; o.beat = 0; ev.push({ type: 'acting', o }); } return; }
    if ((o.beat -= dt) <= 0) { o.beat = 0.5; for (const g of F.guards) if (!g.dog && g.mode !== 'sleep' && g.dizzy <= 0 && dist(g, o) < 260 && (!g.duped || g.duped > 0)) { if (!g.duped) { g.duped = 4.5; run.stats.acted++; run.stats.fooled++; } g.mode = 'look'; g.alert = 0; hear(F, g, o, ev, 'decoy'); } }
    if ((o.left -= dt) <= 0) { o.mode = 'gone'; ev.push({ type: 'bowout', o }); }
  }
  // The theatre plays a tune, then stops for a moment. Steps are lost in the music and very loud without it, and guards stop to listen.
  const hushed = F => F.tune && F.t % (T.tune.play + T.tune.rest) >= T.tune.play, tuneIn = F => T.tune.play - F.t % (T.tune.play + T.tune.rest);
  function tune(run, was, ev) {
    const F = run.floor; if (!F.tune) return; const a = was % 8, b = F.t % 8, at = k => a < k && b >= k;
    if (at(T.tune.play - T.tune.warn)) ev.push({ type: 'fade' }); if (at(T.tune.play)) ev.push({ type: 'hush' }); if (b < a) ev.push({ type: 'tune' });
  }
  // Trapdoors. One third are open, the next third are shaking.
  const trapAt = (F, p) => { const S = F.traps, c = Math.floor((p.x - S.x) / S.w), r = Math.floor((p.y - S.y) / S.h); return c < 0 || r < 0 || c >= S.c || r >= S.r ? null : { c, r }; };
  const trapState = (F, c, r) => { const S = F.traps; if (S.safe.includes(`${c},${r}`)) return 'safe'; const i = ((c * S.way + r) % 3 + 3) % 3; return i === S.k % 3 ? 'open' : i === (S.k + 1) % 3 && S.clock > S.beat - S.warn ? 'warn' : 'shut'; };
  function traps(run, dt, ev) {
    const F = run.floor, S = F.traps; if (!S) return; if ((S.clock += dt) >= S.beat) { S.clock -= S.beat; S.k++; ev.push({ type: 'trap', k: S.k }); }
    const in0 = p => { const q = trapAt(F, p); if (!q || trapState(F, q.c, q.r) !== 'open') return false; const x = p.x - S.x - q.c * S.w, y = p.y - S.y - q.r * S.h; return x > 6 && x < S.w - 6 && y > 5 && y < S.h - 5; };
    if (!run.leap && !run.power && run.grace <= 0 && in0(run)) { run.stats.falls++; knock(run, ev, 'fell', run, { x: F.start.x, y: 460 }); }
    for (const g of F.guards) if (g.dizzy <= 0 && g.tough <= 0 && in0(g)) { g.dizzy = 2.6; g.tough = 6; run.stats.swept++; if (g.mode === 'chase') run.stats.fooled++; ev.push({ type: 'bonk', g, x: g.x, y: g.y, trap: true }); }
  }
  // A trolley rolls the way you were running until it hits something. Let go to hop off.
  function cart(run, m, dt, ev) {
    const F = run.floor, c = F.cart, D = run.ride; D.t += dt; const was = { x: run.x, y: run.y }, v = Math.min(340, 170 + D.t * 600), to = { x: run.x + Math.cos(D.dir) * v * dt, y: run.y + Math.sin(D.dir) * v * dt }, q = { ...to }; push(F, q, R); run.x = q.x; run.y = q.y; run.dir = run.head = run.face = D.dir; run.grace = Math.max(run.grace, 0.12); c.x = run.x; c.y = run.y; c.dir = D.dir;
    if ((D.beat -= dt) <= 0) { D.beat = 0.35; ev.push({ type: 'rattle' }); noise2(run, run, 150, ev, 'cart'); }
    for (const g of foes(F)) if (!g.ghost && g.dizzy <= 0 && dist(g, run) < 25) { if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; } g.dizzy = 2.6; g.tough = 4; ev.push({ type: 'bonk', g, x: g.x, y: g.y, bowl: true }); }
    if (dist(q, to) > 0.5) { run.ride = null; c.ready = false; run.stun = 0.35; run.grace = Math.max(run.grace, 0.5); crack(run, ev); ev.push({ type: 'crash', x: run.x, y: run.y }); noise2(run, run, 190, ev, 'cart'); const b = { x: was.x - Math.cos(D.dir) * 14, y: was.y - Math.sin(D.dir) * 14 }; push(F, b, R); run.x = b.x; run.y = b.y; }
    else if (m < 0.08) { run.ride = null; c.ready = false; ev.push({ type: 'hop' }); }
  }
  function board(run, ev) {
    const F = run.floor, c = F.cart; if (!c || run.ride) return; const d = dist(c, run); if (d > 34) c.ready = true; if (!c.ready || d > 17 || run.moving < 0.6 || run.leap || run.power || run.stun > 0) return;
    const a = Math.round(run.dir / (Math.PI / 2)) * Math.PI / 2, on = { x: c.x + Math.cos(a) * 60, y: c.y + Math.sin(a) * 60 }; if (Math.abs(angDiff(run.dir, a)) > 0.6 || on.x < R || on.x > W - R || on.y < R || on.y > H - R || !clear(F, c, on, R - 1)) return;
    run.x = c.x; run.y = c.y; run.ride = { dir: a, t: 0, beat: 0 }; run.stats.rides++; if (run.hunted) run.stats.dares++; ev.push({ type: 'ride' });
  }
  // Lights out: torches reach half as far, cameras and spotlights stop, until a guard finds the switch.
  function lights(run, dt, ev) {
    const F = run.floor, s = F.sw; if (!s) return; const at = { x: s.at, y: s.y };
    if (!s.used) { if (!run.moving && !run.leap && dist(run, at) < 24 && (s.left -= dt) <= 0) { s.used = true; F.dark = 14; run.stats.darks++; ev.push({ type: 'dark' }); } return; }
    if (F.dark <= 0) return; const was = F.dark; F.dark -= dt;
    if (was > 10 && F.dark <= 10) { const g = F.guards.filter(g => !g.dog && g.mode === 'patrol' && g.dizzy <= 0).sort((a, b) => dist(a, at) - dist(b, at))[0]; if (g) { g.fix = true; hear(F, g, at, ev, 'dark'); } }
    if (F.dark > 0 && F.guards.some(g => g.fix && dist(g, at) < 18)) F.dark = 0; if (F.dark <= 0) { F.dark = 0; ev.push({ type: 'light' }); }
  }
  const sight = (F, g) => F.out > 0 ? 0 : F.dark > 0 ? g.see * 0.5 : g.see;
  const aim = (c, t) => { c.dir = c.base + Math.sin(t * 0.8 + c.ph) * 0.75; };
  function cameras(run, dt, ev) {
    const F = run.floor; for (const c of F.cams) {
      aim(c, F.t); c.rest -= dt; const seen = c.rest <= 0 && !(F.dark > 0) && run.grace <= 0 && !hid(run) && !doing(run, 'fade') && sees(F, c, run);
      if (seen) c.alert += dt / (0.55 * (has(run, 'hat') ? 1.8 : 1)); else c.alert = Math.max(0, c.alert - dt);
      if (c.alert >= 1) { c.alert = 0; c.rest = 3; ev.push({ type: 'camera', c }); F.guards.slice().sort((a, b) => dist(a, run) - dist(b, run)).slice(0, 2).forEach(g => hear(F, g, run, ev, 'camera')); }
    }
  }
  // Another thief, robbing the same floor. Bump into them and they drop the lot.
  function rival(run, dt, ev) {
    const F = run.floor, o = F.rival; if (!o || o.mode === 'gone') return; o.moving = 0;
    if (o.mode === 'wait') { if ((o.wait -= dt) <= 0 && dist(F.start, run) > 60) { o.mode = 'grab'; ev.push({ type: 'rival', o }); } return; }
    if (o.mode !== 'flee' && dist(o, run) < 21) { o.load.forEach((l, i) => { const p = { x: o.x + Math.cos(i * 2.1) * 22, y: o.y + Math.sin(i * 2.1) * 22 }; push(F, p, 10); F.loot.push({ ...l, ...p, on: false, from: { x: o.x, y: o.y }, cool: 0.7 }); }); o.load = []; o.mode = 'flee'; o.path = []; o.think = 0; run.stats.rivals++; ev.push({ type: 'rivalHit', o }); tip(run, 1, 'rival', ev); }
    o.moving = 1; o.think -= dt;
    if (o.mode === 'grab') {
      if (!o.want || !F.loot.includes(o.want)) { o.want = o.load.length < 3 && F.t < 24 ? F.loot.filter(l => !l.treasure && !l.prize && l.kind !== 'bag' && !(l.cool > 0)).sort((a, b) => dist(a, o) - dist(b, o))[0] : null; o.think = 0; if (!o.want) o.mode = 'out'; }
      else if (dist(o.want, o) < 22) { F.loot.splice(F.loot.indexOf(o.want), 1); o.load.push(o.want); ev.push({ type: 'rivalTake', o, item: o.want }); o.want = null; return; }
    }
    if (o.think <= 0) { o.think = 0.4; const to = o.mode === 'grab' ? { x: o.want.x, y: o.want.y } : { ...F.start }; push(F, to, 10); o.path = route(F, o, to); }
    if (go(F, o, o.mode === 'flee' ? 185 : 96, dt) && o.mode !== 'grab' && dist(o, F.start) < 8) { o.mode = 'gone'; if (o.load.length) ev.push({ type: 'rivalOut', o, v: value(o.load) }); }
  }
  function safe(run, dt, ev) {
    const F = run.floor, s = F.safe; if (!s || s.open || run.moving || dist(run, s) > 26) return; const was = Math.ceil(s.left * 2);
    s.left -= dt * (has(run, 'lockpick') ? 3 : 1); if (Math.ceil(s.left * 2) < was && s.left > 0) { ev.push({ type: 'click' }); noise2(run, run, 62, ev, 'click'); }
    if (s.left <= 0) { s.open = true; run.stats.safes++; F.loot.push({ kind: 'gems', w: 2 + (F.more || 0), v: money(base(F.f) * 6 * (F.worth || 1)), x: s.x, y: s.y, cool: 0.35, from: { x: s.x, y: s.y - 14 } }); ev.push({ type: 'safe' }); }
  }
  // Two hatches joined by a passage only a thief fits through. You have to step off before it works again.
  function vents(run, ev) {
    const F = run.floor; if (!F.vents.length) return; const i = F.vents.findIndex(v => dist(v, run) < 13); if (i < 0) { if (!F.vents.some(v => dist(v, run) < 22)) run.vented = false; return; } if (run.vented) return;
    const from = F.vents[i], to = F.vents[1 - i]; run.x = to.x; run.y = to.y; run.vented = true; run.grace = Math.max(run.grace, 0.5); run.stats.vents++; for (const g of F.guards) if (g.mode === 'chase') { g.lost = 0.5; g.path = route(F, g, from); } ev.push({ type: 'vent', from, to });
  }

  // ---- live surprises: one for each building, on about one floor in five from floor 2, and never beside a rival, a safe, hatches or visitors.
  // None of them is solid, reaches the stairs row or starts without a warning. Each can flatten guards as well as you.
  const STUNTS = { hotel: 'bath', museum: 'armour', factory: 'balloon', ship: 'cannon', theatre: 'hook' }, STUNT = { bath: { warn: 1.8, v: 270, melt: 7 }, armour: { lean: 0.45, beat: 0.165, reach: 40, trips: 2 }, balloon: { warn: 3.2, aim: 0.8, v: 290, fly: 6.5, r: 27, top: 92 }, cannon: { turn: 1.5, fuse: 0.9, secs: 0.85, high: 104, shots: 2 }, hook: { at: 1.9, warn: 1.3, out: 440, back: 290 } }, BAND = 19;
  function stunt(F, holes, q) {
    const id = STUNTS[F.loc], chance = q(), at = q(), way = q() < 0.5 ? 1 : -1, pick = a => a[Math.floor(q() * a.length)];
    if (F.rival || F.safe || F.vents.length || F.folk || F.kind === 'dark' || (F.f === 2 && chance > 0.25)) return;
    const rows = [1, 2, 3, 4].filter(k => clear(F, { x: 12, y: YS[k] }, { x: W - 12, y: YS[k] }, 15) && !F.cams.some(c => Math.abs(c.y - YS[k]) < 30) && !(F.cart && Math.abs(F.cart.y - YS[k]) < 24)).map(k => YS[k]);
    const quiet = p => p.y > 125 && clear(F, p, p, 15) && !F.loot.some(l => dist(l, p) < 34) && !F.plinths.some(l => dist(l, p) < 42) && !(F.cart && dist(F.cart, p) < 55) && !(F.sw && dist({ x: F.sw.at, y: F.sw.y }, p) < 45), nook = holes.map(h => ({ x: h.x + h.w / 2, y: h.y + h.h / 2 })).filter(quiet), side = [0, 1, 2, 3].flatMap(c => [1, 2, 3].map(k => ({ x: XS[c], y: (YS[k] + YS[k + 1]) / 2 }))).filter(quiet), spots = nook.length ? nook : side;
    if (id === 'bath' && rows.length) F.stunt = { id, y: pick(rows), way, at: 2.5 + at * 3, mode: 'wait', t: 0, x: 0, foam: 0 };
    if (id === 'armour' && rows.length) F.stunt = { id, y: pick(rows), suits: [46, 78, 110, 146, 180, 214, 250, 282, 314].map(x => ({ x, t: 0, down: false })), way: 0, trips: STUNT.armour.trips };
    if (id === 'balloon' && spots.length) { const p = pick(spots); F.stunt = { id, x: p.x, y: p.y, home: { ...p }, at: 1.5 + at * 3, mode: 'wait', t: 0, dir: (0.5 + q() * 0.6) * way + (q() < 0.5 ? 0 : Math.PI) }; }
    if (id === 'cannon' && spots.length) { const p = pick(spots), far = NODES.filter(n => n.r > 0 && n.r < 5 && dist(n, p) > 140 && dist(n, p) < 330), aims = []; for (let i = 0; i < 40 && aims.length < 3 && far.length; i++) { const n = pick(far), a = Math.atan2(n.y - p.y, n.x - p.x); if (!aims.some(m => Math.abs(angDiff(Math.atan2(m.y - p.y, m.x - p.x), a)) < 0.6)) aims.push({ x: n.x, y: n.y }); } if (aims.length > 1) F.stunt = { id, x: p.x, y: p.y, aims, k: 0, t: STUNT.cannon.turn, ready: true, rest: 0, shots: 0, load: null, fly: null }; }
    if (plug(F.loc).stuntAt) { F.stunt = plug(F.loc).stuntAt(F, spots, at, q); return; }
    if (id === 'hook') F.stunt = { id, way, mode: 'wait', t: 0, turn: -1, y: 0, tip: 0, reach: 0, got: null };
  }
  // Somebody is sent flying. slide: how fast they skid sideways while they are dizzy. up and spin: how high and how far round they are drawn.
  function flatten(run, g, ev, secs, slide = 0, why = '') {
    if (g.ghost || g.dizzy > 0 || g.tough > 0) return false; if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; } run.floor.stunt.tale = true;
    g.dizzy = secs; g.tough = secs + 2.5; g.clap = false; g.slide = slide; g.pose = { up: 0, spin: 0, flat: true }; if (slide) lost(g); ev.push({ type: 'bonk', g, x: g.x, y: g.y, stunt: why }); return true;
  }
  const lost = g => { if (!g.thing) { g.mode = 'look'; g.why = 'thud'; g.busy = 0; g.wait = 0.8; g.alert = 0; } g.path = []; }; // moved off their route, so they find a proper way back
  const upright = run => run.grace <= 0 && !run.leap && !run.ride && !doing(run, 'glide');
  const held = (run, x, y) => { run.x = x; run.y = y; run.stun = Math.max(run.stun, 0.05); run.grace = Math.max(run.grace, 0.2); run.stride = 0; };
  function stunts(run, dt, ev) {
    const F = run.floor, S = F.stunt; if (!S) return;
    for (const g of foes(F)) if (g.pose) { if (g.slide) { g.x += g.slide * dt; g.slide *= Math.max(0, 1 - dt * 1.8); push(F, g, R); } if (g.dizzy <= 0) { g.pose = null; g.slide = 0; } }
    ({ bath, armour, balloon, cannon, hook, ...plug(F.loc).stunts })[S.id](run, S, dt, ev); if (S.tale) run.tale = S.id;
  }
  // Hotel. A bathroom door rattles, bursts, and a guest in a bath sails down the corridor on a wave of foam. It scoops you up and carries you across. Foam is slippery for everybody.
  const foamy = (S, p) => S.foam > 0 && Math.abs(p.y - S.y) < BAND && (S.way > 0 ? p.x < S.x && p.x > S.tail : p.x > S.x && p.x < S.tail);
  function bath(run, S, dt, ev) {
    const F = run.floor, B = STUNT.bath, edge = S.way > 0 ? 0 : W;
    if (S.mode === 'wait') { if (F.t > S.at && (Math.abs(run.y - S.y) < 125 || F.t > S.at + 5)) { S.mode = 'warn'; S.t = B.warn; ev.push({ type: 'rattling', x: edge, y: S.y }); } return; }
    if (S.mode === 'warn') { if ((S.t -= dt) <= 0) { S.mode = 'go'; S.x = edge - S.way * 26; S.tail = edge; S.foam = 1; ev.push({ type: 'burst', x: edge + S.way * 16, y: S.y }); } return; }
    if (S.mode === 'go') {
      S.x += S.way * B.v * dt; const by = p => Math.abs(p.y - S.y) < BAND && Math.abs(p.x - S.x) < 24;
      if (S.got) { held(run, S.x, S.y); if (S.way > 0 ? S.x > W - 24 : S.x < 24) { S.got = false; run.x = S.way > 0 ? W - 22 : 22; run.stun = 0.15; run.grace = 0.8; ev.push({ type: 'tipout', x: run.x, y: S.y }); } }
      else if (by(run) && upright(run)) { S.got = S.tale = true; knock(run, ev, 'scooped', run); if (run.hunted) run.stats.dares++; }
      for (const g of foes(F)) if (by(g)) flatten(run, g, ev, 2.6, S.way * 230, 'bath');
      if (S.way > 0 ? S.x > W + 34 : S.x < -34) { S.mode = 'gone'; S.t = B.melt; ev.push({ type: 'through', x: W - edge, y: S.y }); }
    } else if (S.foam > 0) { S.t -= dt; S.foam = Math.max(0, Math.min(1, S.t / 2)); }
    if (foamy(S, run) && !run.leap && !S.got) { const k = Math.min(1, dt * 2.4), v = run.moving ? 105 : 0; S.vx = (S.vx || 0) + (Math.cos(run.dir) * v - (S.vx || 0)) * k; S.vy = (S.vy || 0) + (Math.sin(run.dir) * v - (S.vy || 0)) * k; run.x += S.vx * dt; run.y += S.vy * dt; push(F, run, R); if (!S.wet) { S.wet = true; ev.push({ type: 'skid' }); } } else { S.vx = S.vy = 0; S.wet = false; }
    for (const g of foes(F)) if (g.mode !== 'patrol' && g.moving && foamy(S, g)) flatten(run, g, ev, 1.7, Math.cos(g.dir) * 170, 'slip');
  }
  // Museum. Nine suits of armour in a row, like dominoes. Run into one and the rest go down one after another, the way you were running, on whoever is there. Tiptoe past and they only wobble.
  function armour(run, S, dt, ev) {
    const F = run.floor, A = STUNT.armour, y = S.y - 12, busy = S.suits.some(s => s.t > 0);
    if (!busy) for (const p of [run, ...foes(F)]) {
      if (p === run ? run.moving < 0.6 || run.leap || run.power || run.ride : !p.moving || p.dizzy > 0 || p.ghost || p.mode === 'patrol' || p.mode === 'wake') continue; const i = S.suits.findIndex(s => !s.down && dist({ x: s.x, y }, p) < 12.6); if (i < 0) continue;
      const c = Math.cos(p.dir); S.way = Math.abs(c) > 0.3 ? Math.sign(c) : Math.sign(S.suits[i].x - p.x) || 1; let n = 0; for (let k = i; S.suits[k] && !S.suits[k].down; k += S.way) S.suits[k].t = A.lean + A.beat * n++; ev.push({ type: 'teeter', x: S.suits[i].x, y, n }); noise2(run, { x: S.suits[i].x, y: S.y }, 170, ev, 'crash'); break;
    }
    for (const s of S.suits) if (s.t > 0 && (s.t -= dt) <= 0) {
      s.t = 0; s.down = true; s.way = S.way; s.old = 0; const last = !S.suits.some(k => k.t > 0), under = p => Math.abs(p.y - S.y) < BAND && (p.x - s.x) * S.way > -4 && (p.x - s.x) * S.way < A.reach; ev.push({ type: 'clatter', x: s.x + S.way * 18, y, k: S.suits.filter(k => k.down).length, last });
      for (const g of foes(F)) if (under(g)) flatten(run, g, ev, 2.6, 0, 'armour'); if (under(run) && upright(run)) { S.tale = true; knock(run, ev, 'clonked', run); } if (last) noise2(run, { x: s.x, y: S.y }, 210, ev, 'crash');
    }
    for (const s of S.suits) if (s.down && (s.old += dt) < 7 && S.trips > 0) for (const g of foes(F)) if (g.mode === 'chase' && S.trips > 0 && Math.abs(g.y - S.y) < BAND && Math.abs(g.x - s.x - s.way * 18) < 16 && flatten(run, g, ev, 1.6, Math.cos(g.dir) * 90, 'trip')) S.trips--;
  }
  // Factory. A balloon dog on a pump swells until it lets go, then whizzes about the room, bouncing off the walls and off people. It leans towards guards.
  function balloon(run, S, dt, ev) {
    const F = run.floor, B = STUNT.balloon; S.t -= dt;
    if (S.mode === 'wait') { if (F.t > S.at) { S.mode = 'puff'; S.t = B.warn; S.beat = 0; } return; }
    if (S.mode === 'puff') { if ((S.beat -= dt) <= 0) { S.beat = 0.4; ev.push({ type: 'pump', k: 1 - S.t / B.warn }); } if (S.t <= 0) { S.mode = 'aim'; S.t = B.aim; ev.push({ type: 'squeak', x: S.x, y: S.y }); } return; }
    if (S.mode === 'aim') { if (S.t <= 0) { S.mode = 'fly'; S.t = B.fly; ev.push({ type: 'letgo', x: S.x, y: S.y }); } return; }
    if (S.mode !== 'fly') return;
    const v = B.v * Math.min(1, 0.45 + S.t * 0.4), x = S.x + Math.cos(S.dir) * v * dt, y = S.y + Math.sin(S.dir) * v * dt, wall = x < 26 || x > W - 26, floor = y < B.top || y > H - 26;
    if (wall || floor) { if (wall) S.dir = Math.PI - S.dir; if (floor) S.dir = -S.dir; const g = foes(F).filter(g => g.dizzy <= 0 && Math.abs(angDiff(Math.atan2(g.y - S.y, g.x - S.x), S.dir)) < 1).sort((a, b) => dist(a, S) - dist(b, S))[0]; if (g) { const to = Math.atan2(g.y - S.y, g.x - S.x), d = S.dir + Math.max(-0.45, Math.min(0.45, angDiff(to, S.dir))); if ((!wall || Math.cos(d) * Math.cos(S.dir) > 0) && (!floor || Math.sin(d) * Math.sin(S.dir) > 0)) S.dir = d; } if (Math.abs(Math.sin(S.dir)) < 0.25) S.dir += 0.3 * (Math.sin(S.dir) * Math.cos(S.dir) >= 0 ? 1 : -1); ev.push({ type: 'boing', x: S.x, y: S.y }); }
    else { S.x = x; S.y = y; }
    const off = p => { S.dir = Math.atan2(S.y - p.y, S.x - p.x); };
    for (const g of foes(F)) if (dist(g, S) < B.r && flatten(run, g, ev, 2.6, Math.cos(S.dir) * 200, 'balloon')) off(g);
    if (dist(run, S) < B.r - 3 && upright(run)) { S.tale = true; knock(run, ev, 'bopped', run); off(run); }
    if (S.t <= 0) { S.mode = 'flat'; ev.push({ type: 'limp', x: S.x, y: S.y }); }
  }
  // Ship. The signal cannon swings from one mark to the next. Run into it and it fires you there, over everything. The bang brings guards to look down the barrel, and they are fired too.
  function cannon(run, S, dt, ev) {
    const F = run.floor, G = STUNT.cannon, near = dist(S, run); S.rest -= dt; if (near > 34) S.ready = true;
    if (!S.load && !S.fly && !S.mine) {
      if ((S.t -= dt) <= 0) { S.t = G.turn; S.k = (S.k + 1) % S.aims.length; ev.push({ type: 'swing' }); }
      if (S.rest <= 0) {
        if (S.ready && near < 17 && run.moving >= 0.6 && run.stun <= 0 && !run.leap && !run.ride && !run.power) { S.load = { t: G.fuse }; S.ready = false; S.tale = true; if (run.hunted) run.stats.dares++; ev.push({ type: 'fuse', x: S.x, y: S.y }); }
        else if (S.shots < G.shots) { const g = foes(F).find(g => !g.ghost && !g.dog && g.mode !== 'patrol' && g.dizzy <= 0 && g.tough <= 0 && dist(g, S) < 17); if (g) { S.shots++; S.load = { t: G.fuse, g }; flatten(run, g, ev, G.fuse + 1, 0, 'cannon'); lost(g); ev.push({ type: 'fuse', x: S.x, y: S.y }); } }
      }
    }
    const L = S.load; if (L) {
      if (L.g) { L.g.x = S.x; L.g.y = S.y; L.g.dizzy = 0.5; L.g.pose.off = true; } else held(run, S.x, S.y);
      if ((L.t -= dt) <= 0) { const b = S.aims[S.k], a = { x: S.x, y: S.y }; S.load = null; S.rest = 1.2; ev.push({ type: 'boom', x: S.x, y: S.y, dir: Math.atan2(b.y - S.y, b.x - S.x) }); if (L.g) { L.g.pose = { up: 0, spin: 0 }; S.fly = { g: L.g, a, b, t: 0 }; } else { run.leap = { t: 0, a, b: { ...b }, secs: G.secs, high: G.high }; run.dir = run.head = Math.atan2(b.y - S.y, b.x - S.x); S.mine = true; noise2(run, S, 300, ev, 'boom'); } }
    }
    const land = (p, who) => { for (const g of foes(F)) if (g !== who && dist(g, p) < 30) flatten(run, g, ev, 2.4, 0, 'cannon'); ev.push({ type: 'plonk', x: p.x, y: p.y, me: !who }); };
    if (S.mine && !run.leap) { S.mine = false; land(run); }
    if (S.fly) { const { g, a, b } = S.fly, u = S.fly.t = Math.min(1, S.fly.t + dt / G.secs); g.x = a.x + (b.x - a.x) * u; g.y = a.y + (b.y - a.y) * u; g.dizzy = 0.5; g.pose = { up: Math.sin(u * Math.PI) * G.high, spin: u * 12.6 * (b.x < a.x ? -1 : 1) }; if (u >= 1) { S.fly = null; g.dizzy = 2.6; g.tough = 6; g.pose = { up: 0, spin: 0, flat: true }; land(g, g); if (dist(g, run) < 24 && upright(run)) knock(run, ev, 'squashed', run); } }
  }
  // Theatre. As each tune starts the crowd has seen enough: a long hook comes out of the wings along your corridor and pulls off the first person it meets.
  function hook(run, S, dt, ev) {
    const F = run.floor, K = STUNT.hook, c = F.t % (T.tune.play + T.tune.rest), n = Math.floor(F.t / (T.tune.play + T.tune.rest)), edge = S.way > 0 ? 0 : W;
    if (S.mode === 'wait') {
      if (c < K.at || c > K.at + 0.3 || S.turn === n || run.y < 85) return; S.turn = n; S.y = YS.slice(1, 5).reduce((a, b) => Math.abs(b - run.y) < Math.abs(a - run.y) ? b : a);
      const far = way => { let d = 0; const at = x => ({ x: way > 0 ? x : W - x, y: S.y }); while (d < W - 12 && clear(F, at(d), at(d + 6), 8)) d += 6; return d; }; if (far(-S.way) > far(S.way) || n % 2) S.way = -S.way; S.reach = far(S.way); if (S.reach < 60) { S.way = -S.way; S.reach = far(S.way); } if (S.reach < 60) return; S.mode = 'warn'; S.t = K.warn; S.tip = 0; ev.push({ type: 'cane', x: S.way > 0 ? 0 : W, y: S.y }); return;
    }
    if (S.mode === 'warn') { if ((S.t -= dt) <= 0) { S.mode = 'out'; ev.push({ type: 'swish' }); } return; }
    const x = () => edge + S.way * S.tip, by = p => Math.abs(p.y - S.y) < BAND - 3 && Math.abs(p.x - x()) < 13;
    if (S.mode === 'out') {
      S.tip = Math.min(S.reach, S.tip + K.out * dt); const g = foes(F).find(g => by(g) && g.dizzy <= 0 && !g.ghost);
      if (by(run) && upright(run)) { S.got = { me: true }; S.tale = true; if (run.hunted) run.stats.dares++; knock(run, ev, 'hooked', run); } else if (g && flatten(run, g, ev, 3, 0, 'hook')) { g.pose = { up: 0, spin: S.way * -0.35 }; lost(g); S.got = { g }; }
      if (S.got || S.tip >= S.reach) S.mode = 'back'; return;
    }
    S.tip -= K.back * dt; const at = Math.max(20, S.tip), px = edge + S.way * at; if (S.got && S.got.me) held(run, px, S.y); if (S.got && S.got.g) { S.got.g.x = px; S.got.g.y = S.y; S.got.g.dizzy = Math.max(S.got.g.dizzy, 2.2); } for (const g of foes(F)) if (S.got && g !== S.got.g && by(g)) flatten(run, g, ev, 2, S.way * -140, 'hook');
    if (S.tip <= 20) { if (S.got) ev.push({ type: 'offstage', x: px, y: S.y, me: !!S.got.me }); if (S.got && S.got.me) { run.stun = 0.25; run.grace = 0.9; } if (S.got && S.got.g) S.got.g.pose = { up: 0, spin: 0, flat: true }; S.got = null; S.tip = 0; S.mode = 'wait'; }
  }

  // ---- the top of each building
  function topFloor(F, loc, loot, r) {
    const L = LOCATIONS[loc], prize = (x, y) => F.loot.push({ x, y, kind: L.top.prize, w: 7, v: money(base(F.f) * 11), prize: true, treasure: loc === 'hotel', big: true });
    if (loc === 'hotel') { // a long table, and everyone you ever robbed asleep around it
      F.blocks.push({ x: 140, y: 196, w: 80, h: 150, look: 'long', long: true, tall: true }); prize(180, 372);
      for (const [id, x, y] of [['chef', 104, 236], ['singer', 256, 236], ['butler', 104, 330], ['king', 256, 330]]) { const o = makeOwner(id, L.top.prize, x, y, F.f); o.run *= 0.68; o.lag = F.mob.length * 0.55; o.shout = 0; F.mob.push(o); }
    } else if (loc === 'museum') { // pillars to hide behind, and a skeleton that charges
      for (const [x, y] of [[92, 190], [268, 190], [92, 370], [268, 370], [180, 400]]) F.blocks.push({ x: x - 17, y: y - 17, w: 34, h: 34, look: 'pillar' }); prize(180, 272);
      F.boss = { id: 'bones', x: 180, y: 216, dir: Math.PI / 2, mode: 'sleep', t: 0, moving: 0 };
    } else if (loc === 'ship') { F.blocks.push({ x: 124, y: 226, w: 112, h: 104, look: 'pool' }); F.cut = cuts(F); prize(180, 362); F.boss = { id: 'kraken', x: 180, y: 278, mode: 'sleep', t: 0, arms: [] };
    } else if (loc === 'theatre') { // an empty stage, a full house, and one spotlight
      prize(180, 280); F.boss = { id: 'show', x: 180, y: 280, r: 46, mode: 'sleep', t: 0, to: { x: 180, y: 280 }, q: rng(F.f * 91 + Math.floor(r() * 1e6)), on: false, bow: 1.2 };
    } else if (plug(loc).top) plug(loc).top(F, prize, loot, r); else { F.blocks.push({ x: 56, y: 236, w: 44, h: 44, look: 'castle' }, { x: 260, y: 236, w: 44, h: 44, look: 'castle' }); prize(180, 262); F.boss = { id: 'claw', x: 180, y: 262, mode: 'sleep', t: 0, r: 24 }; }
    loot({ x: 40, y: 292 }, ITEMS[5]); loot({ x: 320, y: 292 }, ITEMS[5]);
  }
  // Knocked over by something big: no capture, but something falls out of your bag and guards come.
  function knock(run, ev, type, at, far) {
    crack(run, ev); run.stun = 0.55; run.grace = Math.max(run.grace, run.floor.show ? 1.2 : 0.7); const i = Math.max(run.load.findLastIndex(l => l.kind !== 'coins' && !l.prize), -1), k = i >= 0 ? i : run.load.findLastIndex(l => l.prize), F = run.floor;
    if (k >= 0) { const q = { x: run.x, y: Math.min(H - 12, run.y + 30) }; push(F, q, 10); F.loot.push({ ...run.load.splice(k, 1)[0], ...q, on: false, from: { x: run.x, y: run.y }, cool: 0.9 }); }
    if (far) { run.x = far.x; run.y = far.y; } ev.push({ type, x: at.x, y: at.y, lost: k >= 0 }); noise2(run, run, 220, ev, 'crash');
  }
  function boss(run, dt, ev) {
    const F = run.floor, o = F.boss; if (!o) return; const taken = run.load.some(l => l.big);
    if (o.mode === 'sleep') { if (taken) { o.mode = 'wake'; o.t = 1; F.alarm = true; ev.push({ type: 'boss', o }); } return; }
    o.t -= dt; o.moving = 0;
    if (o.id === 'claw') { // its shadow follows you, stops, then the claw drops
      if (o.mode === 'wake' && o.t <= 0) { o.mode = 'follow'; o.t = 1.6; }
      else if (o.mode === 'follow') { const d = dist(o, run), v = Math.min(d, 150 * dt); if (d > 1) { o.x += (run.x - o.x) / d * v; o.y += (run.y - o.y) / d * v; } if (o.t <= 0) { o.mode = 'aim'; o.t = 0.55; ev.push({ type: 'aim', o }); } }
      else if (o.mode === 'aim' && o.t <= 0) { o.mode = 'drop'; o.t = 0.7; ev.push({ type: 'clang', o }); if (dist(o, run) < o.r && run.grace <= 0) knock(run, ev, 'grabbed', o, { x: Math.max(20, Math.min(W - 20, F.start.x)), y: 440 }); }
      else if (o.mode === 'drop' && o.t <= 0) { o.mode = 'follow'; o.t = 1.3; }
      return;
    }
    const own = plug(F.loc).bosses; if (own && own[o.id]) { own[o.id](run, o, dt, ev); return; } if (o.id === 'kraken') { kraken(run, o, dt, ev); return; } if (o.id === 'show') { perform(run, o, dt, ev); return; }
    const face = Math.atan2(run.y - o.y, run.x - o.x);
    if (o.mode === 'wake') { o.dir += angDiff(face, o.dir) * Math.min(1, dt * 4); if (o.t <= 0) { o.mode = 'aim'; o.t = 0.8; } }
    else if (o.mode === 'aim') { if (o.t > 0.3) o.dir += angDiff(face, o.dir) * Math.min(1, dt * 6); if (o.t <= 0) { o.mode = 'charge'; o.t = 1.6; o.hit = false; ev.push({ type: 'charge', o }); } }
    else if (o.mode === 'charge') {
      o.moving = 1; o.x += Math.cos(o.dir) * 330 * dt; o.y += Math.sin(o.dir) * 330 * dt;
      if (!o.hit && dist(o, run) < 27 && run.grace <= 0) { o.hit = true; knock(run, ev, 'trampled', o); }
      const b = F.blocks.find(b => hits(o, o, b, 13)), wall = o.x < 18 || o.x > W - 18 || o.y < 60 || o.y > H - 18;
      if (b || wall || o.t <= 0) { o.x = Math.max(18, Math.min(W - 18, o.x - Math.cos(o.dir) * 6)); o.y = Math.max(60, Math.min(H - 18, o.y - Math.sin(o.dir) * 6)); if (b && b.look === 'pillar') { F.blocks.splice(F.blocks.indexOf(b), 1); ev.push({ type: 'smash', x: b.x + 17, y: b.y + 17 }); } o.mode = 'dazed'; o.t = 1.5; ev.push({ type: 'thud', o }); }
    } else if (o.mode === 'dazed' && o.t <= 0) { o.mode = 'aim'; o.t = 0.8; }
  }
  // The curtain goes up. In the spotlight you are the star and nobody dares touch you. Outside it, stage hands come running.
  // The crowd has a dozen bouquets, or standing in the light by the open stairs would pay for ever.
  function perform(run, o, dt, ev) {
    const F = run.floor; if (o.mode === 'wake') { o.x += (run.x - o.x) * Math.min(1, dt * 6); o.y += (run.y - o.y) * Math.min(1, dt * 6); run.grace = Math.max(run.grace, 0.1); if (o.t <= 0) { o.mode = 'fight'; o.since = 0; for (const [x, y] of [[22, 130], [338, 130], [22, 430], [338, 430]].filter(([x, y]) => dist(run, { x, y }) > 110).slice(0, 3)) { const g = makeGuard(F.f, corners(0, 3, 1, 4), 0, false, x, y); g.hand = true; F.guards.push(g); } } return; }
    o.since += dt; if (F.open) o.to = { x: F.stairs.x, y: 34 }; else if (dist(o, o.to) < 6) { let p, n = 0; do p = { x: 62 + o.q() * 236, y: 150 + o.q() * 280 }; while (dist(p, o) < 95 && ++n < 9); o.to = p; }
    const d = dist(o, o.to), v = Math.min(d, (F.open ? 112 : Math.min(96, 58 + o.since * 4)) * dt); if (d > 1) { o.x += (o.to.x - o.x) / d * v; o.y += (o.to.y - o.y) / d * v; }
    const was = o.on; o.on = dist(o, run) < o.r + (was ? 4 : 0); if (was !== o.on) ev.push({ type: o.on ? 'star' : 'dim' });
    if (o.on) { run.grace = Math.max(run.grace, 0.12); if ((o.bow -= dt) <= 0) { o.bow = 1.5; if ((o.flung = (o.flung || 0) + 1) <= 12) tip(run, 0.15, 'flowers', ev); } }
    o.think = (o.think || 0) - dt; const now = o.think <= 0; if (now) o.think = 0.25;
    const x = ruleOf(run.rule), q = { walk: 0, run: 118, see: 0 }; if (x && x.guard) x.guard(q);
    for (const g of F.guards) { g.soft = true; if (g.dizzy > 0 && !g.clap) continue; g.alert = 1; g.lost = 0; g.run = q.run; if (o.on && dist(g, run) < o.r + 22) { g.dizzy = 0.14; g.clap = true; g.dir = Math.atan2(run.y - g.y, run.x - g.x); } else { g.mode = 'chase'; if (now) g.path = route(F, g, run); } }
  }
  // Arms rise from the pool, point at you, then slam. A fallen arm lies there like a wall, with a gap at the end.
  const ARM = { from: 58, len: 92, th: 26, aim: 0.95, lock: 0.42, down: 1.5, every: 1.8 };
  const armWall = a => ({ x: 180 + Math.cos(a.ang) * (ARM.from + ARM.len / 2), y: 278 + Math.sin(a.ang) * (ARM.from + ARM.len / 2), len: ARM.len, th: ARM.th, ang: a.ang, arm: a });
  function kraken(run, o, dt, ev) {
    const F = run.floor; if (o.mode === 'wake') { if (o.t <= 0) { o.mode = 'fight'; o.t = 0.2; } return; }
    if (o.t <= 0 && o.arms.length < 3) { o.t = ARM.every; o.arms.push({ mode: 'aim', t: ARM.aim, ang: Math.atan2(run.y - o.y, run.x - o.x) }); ev.push({ type: 'aim', o }); }
    for (const a of o.arms) {
      a.t -= dt; const lead = run.moving ? 40 : 0, to = Math.atan2(run.y + Math.sin(run.dir) * lead - o.y, run.x + Math.cos(run.dir) * lead - o.x);
      if (a.mode === 'aim') { if (a.t > ARM.lock) a.ang += angDiff(to, a.ang) * Math.min(1, dt * 9); if (a.t <= 0) { const w = armWall(a); a.mode = 'down'; a.t = ARM.down; const hit = (p, pad) => { const q = into(w, p); return Math.abs(q.x) < w.len / 2 + pad && Math.abs(q.y) < w.th / 2 + pad; }; for (const g of F.guards) if (g.dizzy <= 0 && hit(g, 8)) { g.dizzy = 2.4; g.tough = 4; run.stats.swept++; ev.push({ type: 'bonk', g, x: g.x, y: g.y }); } if (hit(run, 5) && run.grace <= 0) { run.stats.splash++; knock(run, ev, 'slapped', run); } F.walls.push(w); ev.push({ type: 'slam', x: w.x, y: w.y }); } }
      else if (a.t <= 0) { a.done = true; F.walls = F.walls.filter(w => w.arm !== a); }
    }
    o.arms = o.arms.filter(a => !a.done);
  }
  // How far the deck leans: -1 left, 1 right. It is level twice in every roll.
  const leanAt = (F, t = F.t) => F.roll ? F.roll * Math.max(-1, Math.min(1, Math.sin(t / T.roll.every * Math.PI * 2) * 1.5)) : 0;
  function deck(run, dt, ev) {
    const F = run.floor; if (F.waves) waves(run, dt, ev); if (!F.roll) return; run.bump -= dt; const k = leanAt(F), v = k * T.roll.slide * dt;
    if (run.moving || !(F.plinths.some(p => dist(p, run) < 15) || (F.safe && dist(F.safe, run) < 26))) run.x += v; // stand on a plinth or by a safe and you hold on
    for (const l of F.loot) if (!l.on && !l.treasure && !l.prize && l.kind !== 'bag') { l.x += v * 1.5; push(F, l, 11); }
    for (const b of F.barrels) {
      b.v += (k * 165 - b.v) * Math.min(1, dt * 1.6); b.x += b.v * dt; b.turn += b.v * dt / 12; if (b.x < 14 || b.x > W - 14) { b.x = Math.max(14, Math.min(W - 14, b.x)); if (Math.abs(b.v) > 60) ev.push({ type: 'thump', x: b.x, y: b.y }); b.v *= -0.3; } if (Math.abs(b.v) < 45) continue;
      if (dist(b, run) < 19 && run.bump <= 0 && run.grace <= 0) { run.bump = 1.6; run.stun = 0.45; run.stats.splash++; crack(run, ev); run.y += run.y < b.y ? -14 : 14; ev.push({ type: 'barrel' }); noise2(run, b, 150, ev, 'barrel'); }
      for (const g of foes(F)) if (!g.ghost && g.dizzy <= 0 && g.tough <= 0 && dist(g, b) < 19) { g.dizzy = 2; g.tough = 6; run.stats.swept++; if (g.mode === 'chase') run.stats.fooled++; ev.push({ type: 'bonk', g, x: g.x, y: g.y }); }
    }
  }
  // Waves on the Storm Deck: a warning, then a wall of water crosses one band. Anything close behind a lifeboat stays dry.
  const WAVE = { warn: 1.15, v: 300, half: 24 }, waveX = w => w.way > 0 ? -30 + (w.t - WAVE.warn) * WAVE.v : W + 30 - (w.t - WAVE.warn) * WAVE.v;
  const dry = (F, p, way) => F.blocks.some(b => p.y > b.y - 5 && p.y < b.y + b.h + 5 && (way > 0 ? p.x - (b.x + b.w) : b.x - p.x) > -6 && (way > 0 ? p.x - (b.x + b.w) : b.x - p.x) < 34);
  function waves(run, dt, ev) {
    const F = run.floor, S = F.waves, wild = F.storm; if ((S.wait -= dt) <= 0) { S.wait = wild ? 1.75 : 2.6; let i = Math.floor(S.q() * S.n); if (i === S.last) i = (i + 1) % S.n; S.last = i; S.list.push({ i, way: S.q() < 0.5 ? 1 : -1, t: 0, hit: false }); ev.push({ type: 'swell' }); }
    for (const w of S.list) {
      const was = w.t; w.t += dt; if (w.t < WAVE.warn) continue; if (was < WAVE.warn) ev.push({ type: 'wave' }); const x = waveX(w), y = S.y + w.i * S.h, on = p => Math.abs(p.x - x) < WAVE.half && p.y > y && p.y < y + S.h && !dry(F, p, w.way);
      if (on(run) && !doing(run, 'glide')) { if (!w.hit && run.grace <= 0) { w.hit = true; run.stats.splash++; knock(run, ev, 'washed', run); } if (w.hit) { run.x += w.way * WAVE.v * 0.86 * dt; } }
      for (const g of F.guards) if (g.dizzy <= 0 && g.tough <= 0 && on(g)) { g.dizzy = 1.8; g.tough = 7; run.stats.swept++; ev.push({ type: 'bonk', g, x: g.x, y: g.y }); }
    }
    S.list = S.list.filter(w => w.t < WAVE.warn + (W + 60) / WAVE.v);
  }
  const place = g => { const n = g.route[g.leg]; g.dir = Math.atan2(n.y - g.y, n.x - g.x); };

  function turnWalls(F) {
    const u = F.turn, k = Math.floor(F.t / u.every), into = F.t - k * u.every, part = Math.min(1, into / u.take), e = part * part * (3 - 2 * part);
    // set 0 is open on even beats, set 1 on odd beats: two sides are always open once the walls stop.
    for (const w of F.walls) { const open = q => (q % 2 + 2) % 2 === w.set ? 1 : 0, a = k ? open(k - 1) : open(0), b = open(k); w.ang = w.rest + (Math.PI / 2) * (a + (b - a) * e); }
    F.turning = part < 1 && k > 0; F.warn = into > u.every - u.warn;
  }
  const BELT = 17, beltAt = (F, p) => F.belts.find(b => Math.abs(p.y - b.y) < BELT);
  // Belts move the thief and loose loot. Loot that reaches the end comes out of the other side.
  function belts(run, dt) { const F = run.floor, b = beltAt(F, run); run.belt = !!b; if (b) run.x += b.v * dt; for (const l of F.loot) if (!l.on) { const q = beltAt(F, l); if (q) l.x = ((l.x + q.v * dt) % W + W) % W; } }
  // Where carriage i of the train is. Carriage 0 is the engine.
  function carAt(F, i) {
    const T = F.train, len = 2 * (T.w + T.h); let s = (((F.t * T.v - i * T.gap) * T.way) % len + len) % len, a = 0, p;
    if (s < T.w) p = { x: T.x + s, y: T.y }; else if ((s -= T.w) < T.h) { p = { x: T.x + T.w, y: T.y + s }; a = 1; } else if ((s -= T.h) < T.w) { p = { x: T.x + T.w - s, y: T.y + T.h }; a = 2; } else { s -= T.w; p = { x: T.x, y: T.y + T.h - s }; a = 3; }
    return { ...p, ang: (a + (T.way < 0 ? 2 : 0)) * Math.PI / 2 };
  }
  function train(run, dt, ev) {
    const F = run.floor; if (!F.train) return; run.bump -= dt;
    const ride = F.loot.find(l => l.ride); if (ride) { const c = carAt(F, F.train.n - 1); ride.x = c.x; ride.y = c.y; }
    for (let i = 0; i < F.train.n; i++) {
      const c = carAt(F, i), d = dist(c, run); if (d >= 18.5) continue; const a = d ? Math.atan2(run.y - c.y, run.x - c.x) : 0;
      if (i || run.bump > 0 || run.grace > 0) { run.x = c.x + Math.cos(a) * 18.5; run.y = c.y + Math.sin(a) * 18.5; continue; }
      run.bump = 1.6; run.stun = 0.45; run.x = c.x + Math.cos(a) * 44; run.y = c.y + Math.sin(a) * 44; ev.push({ type: 'bump' }); noise2(run, c, 170, ev, 'whistle');
      if (run.load.length && run.load.at(-1).kind !== 'coins') { const q = { x: run.x + Math.cos(a) * 30, y: run.y + Math.sin(a) * 30 }; push(F, q, 10); F.loot.push({ ...run.load.pop(), ...q, on: false, ride: false, from: { x: run.x, y: run.y }, cool: 0.7 }); }
    }
  }
  // Lifting the golden horse starts a laser that sweeps up the room behind you, again and again.
  function laser(run, dt, ev) {
    const F = run.floor, Z = F.laser; if (!Z) return; if ((Z.wait -= dt) > 0) return; if (!Z.on) { Z.on = true; Z.y = Z.from; ev.push({ type: 'laser' }); }
    const was = Z.y; Z.y -= Z.v * dt; if (Z.y < 40) { Z.on = false; Z.wait = 1.6; Z.from = H; return; }
    if (run.y <= was + 5 && run.y >= Z.y - 5 && run.grace <= 0 && !Z.hit) {
      Z.hit = true; run.stun = 0.5; ev.push({ type: 'zap' }); noise2(run, run, 260, ev, 'laser');
      let i = run.load.findLastIndex(l => l.kind !== 'coins' && !l.prize); if (i < 0) i = run.load.findLastIndex(l => l.prize); // the prize only goes if there is nothing else to drop
      if (i >= 0) { const q = { x: run.x, y: run.y + 34 }; push(F, q, 10); F.loot.push({ ...run.load.splice(i, 1)[0], ...q, on: false, from: { x: run.x, y: run.y }, cool: 0.7 }); }
    }
    if (Z.y < run.y - 40) Z.hit = false;
  }
  // Stand still on a plinth and you pass for an exhibit, unless they were already watching or it is a dog.
  function pose(run, dt, ev, toss) {
    const F = run.floor, p = F.plinths.find(p => dist(p, run) < 15); if (!p || run.moving || toss) { run.still = 0; run.posed = false; return; }
    run.still += dt; if (run.still > 0.35 && !run.posed) { run.posed = true; run.x = p.x; run.y = p.y; ev.push({ type: 'pose' }); }
  }
  // The dreadful portrait. Stand still anywhere and it goes up in front of you, as good as a plinth. But every guard who looks straight at it stops to
  // inspect it, once each, and takes a fifth off its value. After so many looks it is worn out. A real plinth always comes first and costs nothing.
  // Hide with a guard near and your arms ache when you put it down, so it stays down for a while. A pause with nobody about costs nothing.
  const FRAME = { up: 0.5, looks: 4, keep: 0.8, stare: 1.5, rest: 12 }, peering = F => F.guards.some(g => g.peer > 0);
  function frame(run, dt, ev, toss) {
    run.ache -= dt; const F = run.floor, was = run.framed, l = was || run.load.findLast(l => l.kind === 'portrait' && !(l.looks >= FRAME.looks));
    const down = !l || !run.load.includes(l) || run.moving || toss || run.stun > 0 || run.leap || run.ride || run.power || run.belt || run.blown || run.wrapped > 0 || run.crowd || run.ranks || skidding(F.stunt) || F.plinths.some(p => dist(p, run) < 15), worn = !!was && was.looks >= FRAME.looks && (down || !peering(F));
    if (down || worn) { if (was) { ev.push({ type: worn ? 'worn' : 'lower', item: was }); if (run.stared && !worn) run.ache = FRAME.rest; } run.stared = false; if (worn) run.grace = Math.max(run.grace, 1); run.framed = null; run.hold = 0; return; } // when it gives out you get a second to leave, as with the wrapping paper
    const h = run.hold; run.hold += dt; if (!was && run.ache > 0) { if (h < FRAME.up && run.hold >= FRAME.up) ev.push({ type: 'ache', left: run.ache }); return; } if (!was && run.hold >= FRAME.up) { run.hold = FRAME.up; run.framed = l; ev.push({ type: 'raise', item: l }); } if (run.framed && F.guards.some(g => !g.dog && g.mode !== 'sleep' && dist(g, run) < 190)) run.stared = true;
  }
  const skidding = S => !!S && S.wet && Math.hypot(S.vx, S.vy) > 12; // on the bath's foam you can hold it up only once you have stopped sliding
  function inspect(run, g, ev) { const l = run.framed; g.peered = true; g.peer = FRAME.stare; g.alert = 0; l.looks = (l.looks || 0) + 1; l.v = money(l.v * FRAME.keep); run.stats.hung++; ev.push({ type: 'inspect', g, item: l, v: l.v, left: FRAME.looks - l.looks }); }
  // The lights go out once the laser is armed, so the way out is a straight dash.
  function laneState(F, i) { if (F.laser) return 'off'; const L = F.lanes, k = Math.floor(F.t / L.on), left = L.on - (F.t - k * L.on), lit = (i + k) % 2 === 0 && F.t > 1; return lit ? 'lit' : left < L.warn ? 'warn' : 'off'; }
  const spotAt = (s, t) => { const k = 0.5 - 0.5 * Math.cos((t / s.period + s.ph) * Math.PI * 2); return { x: s.a.x + (s.b.x - s.a.x) * k, y: s.a.y + (s.b.y - s.a.y) * k }; };
  function lit(F, p) {
    if (F.lanes) { const i = Math.floor((p.y - F.lanes.y) / F.lanes.h); return i >= 0 && i < F.lanes.n && laneState(F, i) === 'lit'; }
    return !(F.dark > 0) && F.spots.some(s => dist(spotAt(s, F.t), p) < s.r);
  }
  const onTile = (F, p) => F.tiles.some(t => p.x > t.x && p.x < t.x + t.w && p.y > t.y && p.y < t.y + t.h);

  // Tougher heists and better gadgets (heat.js) fill these in. Without that file nothing here changes anything.
  const HOOK = { better: () => false, fitted: () => false, tiptoe: () => false, wise: () => false, alt: () => false, secs: () => 1 };
  const weight = load => Math.max(0, load.reduce((s, i) => s + i.w, 0)), value = load => load.reduce((s, i) => s + i.v, 0);
  const pace = (load, extra = 0, slow = T.slow) => Math.max(T.minSpeed, 1 / (1 + slow * (weight(load) + extra)));
  const loud = (load, extra = 0) => Math.min(T.noiseCap, T.noise + T.noisePer * (weight(load) + extra));
  const extra = run => run.trick ? TRICKS[run.trick.id].w : 0, burden = run => (run.power && run.power.id === 'light' ? 0 : weight(run.load)) + extra(run), has = (run, id) => run.kit.includes(id), doing = (run, id) => !!run.power && run.power.id === id, speed = run => doing(run, 'light') ? 1.12 : pace(run.load, extra(run), (has(run, 'straps') ? HOOK.better(run, 'straps') ? 0.005 : 0.009 : T.slow) * (run.perk.strong || 1)), noise = run => (doing(run, 'fade') ? 0 : doing(run, 'zoom') ? 1.4 : 1) * loud(doing(run, 'light') ? [] : run.load, extra(run)) * (run.perk.hush || 1) * (law(run).loud || 1) * odds(run, 'loud') * (has(run, 'slippers') ? HOOK.better(run, 'slippers') ? 0.55 : 0.67 : 1) * (run.softly > 0 ? 0 : 1), holds = (run, kind) => run.load.some(l => l.kind === kind);
  // Leaving something behind on the stairs. `without` says what the bag would be like, `ditch` does it. Coins weigh nothing and stay.
  const canDitch = i => i && i.kind !== 'coins', feel = run => ({ v: value(run.load), w: burden(run), speed: Math.min(1, speed(run)), noise: Math.min(1, noise(run) / T.noiseCap) });
  const without = (run, k) => feel({ ...run, power: null, load: run.load.filter((_, i) => i !== k) }), precious = (run, k) => { const i = run.load[k]; return !!(i.prize || i.treasure || i.bag || run.ask && i.kind === run.ask || i.v >= value(run.load) / 4); };
  const ditch = (run, k) => { if (!canDitch(run.load[k])) return null; run.stats.ditched++; return run.load.splice(k, 1)[0]; };
  const give = (run, id) => { run.trick = Object.hasOwn(TRICKS, id) ? { id, left: 0 } : null; };

  // gentle: a first run, with nobody but the sleeping owner on floor 1.
  function newRun(loc, seed, bags, kit = [], gentle = false, perk = {}, rule = null, ask = null) {
    const run = { ask, rule: ruleOf(rule) ? rule : null, loc, seed, kit: kit.filter(k => k !== 'pockets').slice(0, CARRY + (kit.includes('pockets') ? 1 : 0)), gentle, perk, nerve: perk.head || 0, power: null, vented: false, posed: false, framed: null, hold: 0, ache: 0, stared: false, wob: 0, tilt: 0, side: null, crowd: false, cover: false, wrapped: 0, ride: null, still: 0, how: '', bump: 0, stun: 0, belt: false, smoked: false, banana: false, hunted: false, bags: bags.filter(b => b.loc === loc && (b.sec || 1) <= (perk.sec || 1)), f: 1, load: [], x: 0, y: 0, dir: -Math.PI / 2, ring: 0, moving: 0, lit: 0, calm: 0, over: null, atStairs: false, alert: 0, unseen: false, mark: 0, tock: 0, time: 0, trick: null, face: -Math.PI / 2, fuss: 0, stats: { raided: 0, chased: 0, fooled: 0, shows: 0, pockets: 0, posed: 0, lit: 0, bonks: 0, woken: 0, stirred: 0, safes: 0, vents: 0, rivals: 0, leaps: 0, moves: 0, swaps: 0, swept: 0, splash: 0, unseen: 0, shaves: 0, dares: 0, toys: 0, panels: 0, jewels: 0, hid: 0, wrapped: 0, conga: 0, rides: 0, darks: 0, screams: 0, acted: 0, ditched: 0, hung: 0, tiers: 0, coughs: 0, falls: 0, chase: 0, crowd: 0, squeaks: 0, popped: 0, pongs: 0 } };
    Object.assign(run.stats, plug(loc).stats, run.stats); enter(run, kit.includes('lift') && run.kit.includes('lift') ? 3 : 1); run.from = run.f; return run;
  }
  const free = run => run.bags.filter(b => !run.load.some(i => i.bag === b));
  const uncaked = (F, run) => { if (run.green) for (const l of F.loot) if (l.kind === 'cake') plainer(l); return F; }; // never in the first three runs
  // One changed rule for a daily heist (RULES), or a harder one somebody chose for a star (HARD). run.rule is its id. `floor` changes a finished floor, using only q for chance, so everybody gets the same.
  // guard: what the rule does to each guard, and to the ones who come in later. F.fast, F.creak, F.more and F.worth are read where the thief moves, steps and picks up spilt jewels.
  const all = (F, k) => { for (const g of F.guards) k(g); };
  const RULES = {
    dark: { name: 'Blackout', line: 'It’s dark, and torches reach half as far.', not: ['museum'], floor: F => { F.dark = 1e9; F.sw = null; } },
    crowd: { name: 'Extra shift', line: 'One more guard, but they’re all slow.', not: ['ship', 'theatre'], guard: g => { g.walk *= 0.4; g.run *= 0.65; }, floor: (F, q) => { const g = makeGuard(F.f, F.guards[0].route.map(p => ({ ...p })).reverse(), 0, false, 0, 0); g.leg = Math.floor(q() * 4); Object.assign(g, g.route[(g.leg + 3) % 4]); place(g); F.guards.push(g); all(F, RULES.crowd.guard); } },
    heavy: { name: 'Heavy night', line: 'All loot weighs one more.', floor: F => { F.more = 1; for (const l of F.loot) l.w++; } },
    roll: { name: 'Rough night', line: 'The floor tips from side to side.', not: ['ship', 'theatre'], floor: (F, q) => { F.roll = q() < 0.5 ? 1 : -1; } },
    rich: { name: 'Pay day', line: 'Loot is worth 50% more. Guards are quicker.', guard: g => { g.walk *= 1.15; g.run *= 1.1; }, floor: F => { F.worth = 1.5; for (const l of F.loot) if (l.kind !== 'bag') l.v = money(l.v * 1.5); all(F, g => { if (g.jewels) g.jewels = money(g.jewels * 1.5); RULES.rich.guard(g); }); if (F.folk && F.folk.v) F.folk.v = money(F.folk.v * 1.5); } },
    dogs: { name: 'Dog night', line: 'Every guard is a dog. They hear, but can’t see.', not: ['theatre'], guard: g => { if (g.dog) return; g.dog = true; delete g.jewels; g.see = 0; g.run *= 1.08; delete g.type; if (g.mode === 'sleep') g.mode = 'patrol'; }, floor: F => all(F, RULES.dogs.guard) },
    fast: { name: 'Fast night', line: 'You move a fifth faster. So do they.', guard: g => { g.walk *= 1.2; g.run *= 1.2; }, floor: F => { F.fast = 1.2; all(F, RULES.fast.guard); for (const o of [F.owner, ...F.mob]) if (o) o.run *= 1.2; } },
    creak: { name: 'Creaky floors', line: 'The boards creak, so your steps are louder.', floor: F => { F.creak = 1.3; } },
    hush: { name: 'Thick carpet', line: 'Your steps are silent, but guards see further.', guard: g => { g.see *= 1.4; }, floor: F => { F.creak = 0; all(F, RULES.hush.guard); } }
  };
  const HARD = { // loud, add, grip and still are read where the thing happens, through law(run)
    clatter: { name: 'Squeaky shoes', line: 'Your steps are twice as loud.', loud: 2 },
    weighty: { name: 'Lead lining', line: 'Everything you steal weighs three more.', add: 3 },
    hands: { name: 'Sticky fingers', line: 'You can’t throw loot or bananas.', grip: true },
    nomove: { name: 'Nothing special', line: 'You have no special move.', still: true },
    extra: { name: 'One more guard', line: 'An extra guard sleeps on every floor.', floor: (F, q) => { const rt = corners(0, 3, F.show ? 1 : 2, 4), at = Math.floor(q() * 4); if (q() < 0.5) rt.reverse(); const g = makeGuard(F.f, rt, at, false, rt[at].x, rt[at].y); g.mode = 'sleep'; g.walk *= 0.8; g.run *= 0.85; place(g); F.guards.push(g); } }
  };
  const ruleOf = id => typeof id === 'string' ? Object.hasOwn(RULES, id) ? RULES[id] : Object.hasOwn(HARD, id) ? HARD[id] : null : null;
  const hardOf = id => typeof id === 'string' && Object.hasOwn(HARD, id) ? HARD[id] : null, law = run => ruleOf(run.rule) || {}, STAR = 5, OPEN = 5; // floors to rob for a star; the floor that opens the harder rules
  // Harder rules: the highest floor reached, whether the player has been told, the rule in use, and stars as building:rule.
  function okHard(h, top = 0) { const o = h && typeof h === 'object' ? h : {}, t = Math.min(T.top, Math.max(natural(o.top), top)); return { top: t, told: o.told === true, on: t >= OPEN && hardOf(o.on) ? o.on : null, got: Object.keys(LOCATIONS).flatMap(l => Object.keys(HARD).map(k => l + ':' + k)).filter(k => Array.isArray(o.got) && o.got.includes(k)) }; }
  function twist(F, run) { const x = ruleOf(run.rule); if (x) { if (x.floor) x.floor(F, rng(run.seed * 1201 + F.f * 37), run); F.rule = run.rule; } return F; }
  // Which rule a day has: from day RULED on, each building goes through its own rules in a mixed order, all of them once before any comes back. Every second day steps aside if a neighbour has the same.
  // Which building a day's heist is in: five in turn, and from each DEBUT on, one more, which opens that day itself.
  const FIRST = ['hotel', 'museum', 'factory', 'ship', 'theatre'];
  const row = day => { const on = Object.entries(DEBUT).filter(([id, d]) => d <= day && LOCATIONS[id]).sort((a, b) => b[1] - a[1]); return { from: on.length ? on[0][1] : 0, list: [...on.map(o => o[0]), ...FIRST] }; };
  function homeOf(day, known = day) { const { from, list } = row(known); return list[(day - from) % list.length]; }
  // Seven thieves in turn. While there are also seven buildings the thieves step on one more each round, or every building would keep the same thief.
  function whoOf(day) { if (day < 20817) return THIEVES[day % 6].id; const { from, list } = row(day); return THIEVES[(day + (from && list.length % 7 === 0 ? Math.floor((day - from) / 7) : 0)) % 7].id; }
  const RULED = 20816;
  // How often a building has had the daily since rules began, worked out a stretch at a time: a damaged save may ask about a day millions of years off.
  function turns(loc, d) {
    let n = 0, to = d; while (to > RULED) { const { from, list } = row(to - 1), at = list.indexOf(loc), a = Math.max(from, RULED), upTo = x => at < 0 ? 0 : Math.floor((x - from - at + list.length - 1) / list.length); n += upTo(to) - upTo(a); to = a; }
    return n;
  }
  function ruleOn(day) {
    if (!(day >= RULED)) return null;
    const at = (d, known) => { const loc = homeOf(d, known), b = [...FIRST, ...ROW].indexOf(loc), ids = Object.keys(RULES).filter(k => !(RULES[k].not || []).includes(loc)), v = turns(loc, d), k = v % ids.length, q = rng(Math.floor(v / ids.length) * 5 + b + 1), mix = ids.map(id => [q(), id]).sort((a, b) => a[0] - b[0]).map(p => p[1]); return [...mix.slice(k), ...mix.slice(0, k)]; }, mine = at(day);
    if ((day - RULED) % 2 === 0) return mine[0]; const near = [at(day - 1)[0], at(day + 1, day)[0]]; /* tomorrow as it looks today: a building that opens tomorrow must not change today's rule */ return mine.find(id => !near.includes(id)) || null;
  }
  // ---- the mystery lift. On at most one stairwell in a run a strange old lift stands beside the stairs. It takes the place of the next floor, and
  // inside is one odd room. Everything about it comes from the run's seed through its own dice, so no ordinary floor changes. run.odd: lifts may turn up.
  const LIFT = {
    rooms: ['pinball', 'puppies', 'party', 'giant', 'ice', 'contest'], floors: [5, 7, 9], share: 0.9,
    ends: { pinball: 'Lost at pinball', puppies: 'Too popular with puppies', party: 'Took the cake. Got caught', giant: 'Got out of bed the wrong side', ice: 'Skated on thin ice', contest: 'Lost own lookalike contest' },
    pinball: { wait: 2.4, aim: 1, v: 195, roll: 9, r: 17, kick: 330, coins: 0.12, most: 14 }, puppies: { n: 7, yap: 2.3, dash: 330 }, party: { gasp: 1.4, eat: 3.2, ring: 62, run: 102 },
    giant: { follow: 0.95, aim: 0.6, down: 0.55, r: 30 }, ice: { slip: 95, v: 232, push: 330, crash: 120 }, contest: { near: 42, touch: 25, fool: 3.4 }
  };
  // Which odd room, if any, the lift on this stairwell leads to. Null when there is no lift. Never beside a showpiece, a free trick, a fork in the way up or the top floor.
  function liftAt(run) {
    const to = run.f + 1; if (!run.odd || offers(run.f) || isShow(to) || isTop(to) || (api.fork && api.fork(run))) return null;
    const q = rng(run.seed * 1511 + 77), free = LIFT.floors.filter(k => !(api.fork && api.fork({ ...run, f: k - 1 }))), floor = free[Math.floor(q() / LIFT.share * free.length)], id = LIFT.rooms[Math.floor(q() * LIFT.rooms.length)]; return floor === to ? id : null;
  }
  const liftFloor = (run, f) => { const id = liftAt({ ...run, f: f - 1 }); return id ? oddRoom(run.loc, run.seed, f, id) : plan(run, f, false); }, pledge = F => { if (F.lift) F.promise = Math.floor(F.loot.reduce((s, l) => s + l.v, 0) / 500) * 500; return F; };
  function oddRoom(loc, seed, f, id) {
    const q = rng(seed * 1933 + f * 41), F = { loc, f, kind: 'lift', lift: id, show: null, plan: 'lift', cut: null, cams: [], rival: null, safe: null, vents: [], ride: 0, called: false, mob: [], boss: null, blocks: [], walls: [], tiles: [], spots: [], lanes: null, belts: [], roll: 0, barrels: [], waves: null, tune: false, traps: null, train: null, plinths: [], laser: null, loot: [], guards: [], taken: 0, open: false, t: 0, stage: 0, backups: 0, owner: null, alarm: false, shaves: 0, mood: 0, panel: null, folk: null, cart: null, sw: null, stunt: null, dark: 0 };
    const a = Math.floor(q() * (id === 'pinball' ? 3 : 4)), b = (a + 1 + Math.floor(q() * 3)) % 4, S = F.odd = { t: 0 }; F.start = { x: XS[a], y: YS[0] }; F.stairs = { x: XS[b], y: YS[5] };
    const block = (x, y, w, h, art, tall) => { F.blocks.push({ x: x - w / 2, y: y - h / 2, w, h, art, look: tall ? 'pillar' : 'lift' }); }, loot = (x, y, kind, mul, more = {}) => { const it = ITEMS.find(i => i.kind === kind) || { w: 5 }; F.loot.push({ x, y, kind, w: it.w, v: money(base(f) * mul * (0.92 + q() * 0.16)), ...more, ...(more.prize ? { odd: true } : {}) }); };
    const patrol = (n, list) => { for (let i = 0; i < n; i++) { const [c0, c1, lo, hi] = list[i % list.length], rt = corners(c0, c1, lo, hi), at = Math.floor(q() * 4); if (q() < 0.5) rt.reverse(); const g = makeGuard(f, rt, at, false, rt[at].x, rt[at].y); if (dist(g, F.start) < 130) Object.assign(g, { x: rt[(at + 2) % 4].x, y: rt[(at + 2) % 4].y, leg: (at + 3) % 4 }); place(g); F.guards.push(g); } }, more = f > 6 ? 1 : 0;
    ({
      pinball() { // bumpers fling you, and pay. A steel ball rolls round flattening everyone
        S.bumps = [[180, 280, 25], [75, 180, 20], [285, 180, 20], [180, 180, 17]].map(([x, y, r]) => ({ x, y, r, hit: 0, n: 0 })); S.ball = { x: 340, y: 486, mode: 'wait', t: LIFT.pinball.wait, dir: -Math.PI / 2 }; S.aim = 0.35 + q() * 0.5;
        block(75, 283, 62, 24, 'targets'); block(285, 283, 62, 24, 'targets'); block(75, 384, 66, 40, 'sling'); block(285, 384, 66, 40, 'sling'); block(136, 480, 62, 18, 'flipper'); block(224, 480, 62, 18, 'flipper');
        loot(180, 124, 'pinball', 9, { w: 6, prize: true }); loot(75, 275, 'gold', 4.6, { on: true }); loot(285, 275, 'gold', 4.6, { on: true }); loot(180, 372, 'laptop', 2.4); loot(40, 230, 'watch', 2); loot(320, 330, 'phone', 1.6); patrol(2, [[0, 3, 1, 2], [0, 3, 3, 4]]);
      },
      puppies() { // they adore you, loudly. Throw something and the whole pack goes after it, straight through whoever is in the way
        block(180, 84, 76, 30, 'desk'); block(75, 182, 60, 46, 'kennel'); block(285, 182, 60, 46, 'kennel'); block(180, 182, 70, 34, 'tunnel'); block(75, 283, 66, 16, 'hurdle'); block(285, 283, 66, 16, 'hurdle'); block(75, 384, 58, 40, 'toybox'); block(285, 384, 62, 38, 'bath');
        S.pups = Array.from({ length: LIFT.puppies.n }, (_, k) => ({ k, x: 144 + (k % 4) * 24 + (k > 3 ? 12 : 0), y: 268 + (k > 3 ? 32 : 0), dir: -Math.PI / 2, mode: 'sit', path: [], think: q() * 0.3, moving: 0 })); S.yap = 1; S.prey = null;
        loot(180, 94, 'bone', 8.5, { w: 5, prize: true, on: true }); loot(75, 398, 'gold', 4.4, { on: true }); loot(285, 398, 'vase', 3.4, { on: true }); loot(180, 193, 'laptop', 2.4, { on: true }); loot(75, 232, 'watch', 1.8); loot(285, 232, 'phone', 1.6); loot(180, 380, 'watch', 1.8); patrol(2 + more, [[0, 3, 1, 3], [0, 3, 2, 4], [1, 2, 1, 4]]);
      },
      party() { // guards on their night off. They mind about one thing
        block(180, 280, 62, 46, 'cake'); block(75, 180, 62, 44, 'presents'); block(285, 180, 58, 44, 'gramophone'); block(75, 384, 66, 40, 'drinks'); block(285, 384, 66, 42, 'sofa'); Object.assign(S, { mode: 'dance', turn: q() * 6, x: 180, y: 280, t: 0, bites: 0 }); F.snug = true;
        const n = 6; for (let i = 0; i < n; i++) { const g = makeGuard(f, corners(0, 3, 1, 4), 0, false, 180, 280); Object.assign(g, { odd: true, see: 0, mode: 'patrol', seat: i / n * Math.PI * 2, hat: i, run: LIFT.party.run + Math.min(12, f) }); seat(S, g); F.guards.push(g); }
        loot(180, 296, 'gateau', 15, { w: 6, prize: true, on: true }); loot(75, 193, 'phone', 1.5, { on: true }); loot(285, 194, 'gold', 4.4, { on: true }); loot(75, 397, 'vase', 3, { on: true }); loot(285, 398, 'watch', 1.8, { on: true }); patrol(3, [[0, 3, 1, 3], [0, 3, 2, 4], [0, 1, 2, 4]]); // three drew the short straw
      },
      giant() { // one enormous bed. Make a noise and a sleepy hand comes down on it
        block(180, 118, 128, 82, 'head', true); block(180, 328, 84, 168, 'belly'); block(180, 468, 92, 40, 'feet'); block(75, 280, 58, 40, 'book'); block(285, 280, 50, 48, 'glass', true); block(75, 384, 66, 30, 'specs'); block(285, 384, 58, 50, 'teddy');
        S.hand = { mode: 'rest', x: 180, y: 260, t: 0 }; S.itch = 0; S.cross = false; loot(180, 152, 'tooth', 9.5, { w: 5, prize: true, on: true }); loot(146, 300, 'gold', 4.6, { on: true }); loot(75, 292, 'watch', 2, { on: true }); loot(180, 480, 'painting', 3.4, { on: true }); loot(75, 180, 'gold', 4.4); loot(285, 180, 'vase', 2.8); loot(285, 432, 'phone', 1.6); patrol(1 + more, [[0, 3, 2, 4], [0, 3, 1, 3]]);
      },
      ice() { // everybody slides. You can turn; people chasing you can't
        block(180, 180, 34, 28, 'snowman', true); block(75, 282, 34, 28, 'snowman', true); block(285, 282, 34, 28, 'snowman', true); block(75, 182, 60, 42, 'frozen'); block(285, 182, 60, 42, 'frozen'); block(75, 384, 66, 34, 'sledge'); block(285, 384, 66, 34, 'sledge'); block(180, 384, 58, 40, 'frozen');
        S.vx = S.vy = 0; S.marks = []; loot(180, 280, 'skate', 9, { w: 5, prize: true }); loot(75, 196, 'gold', 4, { on: true }); loot(285, 196, 'painting', 3, { on: true }); loot(180, 398, 'laptop', 2.4, { on: true }); loot(75, 334, 'watch', 2); loot(285, 334, 'vase', 2.8); loot(180, 230, 'phone', 1.6); patrol(4, [[0, 3, 1, 4], [0, 2, 2, 4], [1, 3, 1, 3], [0, 3, 2, 3], [1, 2, 1, 4]]); for (const g of F.guards) g.pace = g.run;
      },
      contest() { // everybody in here has come as you. Walk among them, or lead a chaser into one
        block(180, 283, 88, 34, 'podium'); block(75, 182, 60, 40, 'mirror'); block(285, 182, 60, 40, 'hats'); block(75, 384, 66, 38, 'judges'); block(285, 384, 66, 38, 'judges'); block(180, 180, 58, 30, 'booth'); block(180, 384, 60, 32, 'cakes');
        const loops = [[0, 1, 1, 2], [2, 3, 1, 2], [0, 1, 3, 4], [2, 3, 3, 4], [0, 3, 1, 4]]; S.twins = Array.from({ length: 10 }, (_, k) => { const [c0, c1, lo, hi] = loops[k % 5], o = { k, c0, c1, lo, hi, s: q() * 200 + Math.floor(k / 5) * 210, way: k % 2 ? 1 : -1, rest: 0, scared: 0, no: 3 + (k * 7) % 40 }; return Object.assign(o, loopAt(o)); });
        loot(180, 292, 'cup', 9.5, { w: 6, prize: true, on: true }); loot(75, 195, 'watch', 2, { on: true }); loot(285, 195, 'gold', 4.6, { on: true }); loot(75, 397, 'gold', 4.4, { on: true }); loot(285, 397, 'painting', 3, { on: true }); loot(180, 395, 'phone', 1.8, { on: true }); patrol(2 + more, [[0, 3, 1, 3], [0, 3, 2, 4], [1, 2, 1, 4]]);
      }
    })[id](); F.cut = cuts(F); return pledge(F);
  }
  const seat = (S, g) => { const a = g.seat + S.turn; g.x = S.x + Math.cos(a) * LIFT.party.ring; g.y = S.y + Math.sin(a) * LIFT.party.ring * 0.86; g.dir = Math.atan2(S.y - g.y, S.x - g.x); };
  // Knocked flat, and perhaps sent flying (a direction and a speed).
  function bowl(run, g, ev, secs, why, fly = null) {
    if (g.dizzy > 0 || g.tough > 0) return false; if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; } g.dizzy = secs; g.tough = secs + 2; g.clap = false; g.pose = { up: 0, spin: 0, flat: true }; g.fly = fly; if (!g.odd) lost(g); ev.push({ type: 'bonk', g, x: g.x, y: g.y, odd: why }); return true;
  }
  const TOLD = { pinball: 'bumper', party: 'gasp', giant: 'swat', ice: 'smack' }; // what must happen before the front page may mention the room
  function lifted(run, dt, ev) {
    const F = run.floor, S = F.odd; if (!S) return; const was = S.t; S.t += dt; if (S.at && dist(S.at, run) > 20) { S.kick = null; S.vx = S.vy = 0; } // moved in a flash: nothing carries over
    if (!was) ev.push({ type: 'gate', id: F.lift, odd: F.lift }); if (was < 1.1 && S.t >= 1.1) ev.push({ type: 'ding', id: F.lift, odd: F.lift }); if (was < 1.5 && S.t >= 1.5) ev.push({ type: 'inside', id: F.lift });
    if (!S.rang && F.lift !== 'party' && run.load.some(l => l.odd)) { S.rang = F.alarm = true; ev.push({ type: 'jackpot', x: run.x, y: run.y, odd: F.lift }); noise2(run, run, 600, ev, 'crash'); } // the star prize is never quiet
    for (const g of F.guards) if (g.pose) { if (g.fly) { g.x += g.fly.x * dt; g.y += g.fly.y * dt; const k = Math.max(0, 1 - dt * 3); g.fly.x *= k; g.fly.y *= k; push(F, g, R); g.y = Math.max(60, g.y); } if (g.dizzy <= 0) g.pose = g.fly = null; }
    ({ pinball, puppies, party: gateau, giant, ice: rink, contest })[F.lift](run, F, S, dt, ev); const told = TOLD[F.lift]; if (!told || ev.some(e => e.type === told)) run.tale = F.lift; /* the front page never invents */ S.at = { x: run.x, y: run.y };
  }
  // Pinball. The same step moves the ball and draws the arrows ahead of it, so the arrows never lie.
  function rollBall(F, b, dt) {
    const P = LIFT.pinball; let hit = null; b.x += Math.cos(b.dir) * P.v * dt; b.y += Math.sin(b.dir) * P.v * dt; const turn = (nx, ny) => { const vx = Math.cos(b.dir), vy = Math.sin(b.dir), d = vx * nx + vy * ny; if (d < 0) b.dir = Math.atan2(vy - 2 * d * ny, vx - 2 * d * nx); };
    if (b.x < P.r) { b.x = P.r; turn(1, 0); hit = 'wall'; } if (b.x > W - P.r) { b.x = W - P.r; turn(-1, 0); hit = 'wall'; } if (b.y < 92) { b.y = 92; turn(0, 1); hit = 'wall'; } if (b.y > 500) { b.y = 500; turn(0, -1); hit = 'wall'; }
    for (const m of F.odd.bumps) { const d = dist(b, m); if (d < m.r + P.r) { const nx = (b.x - m.x) / (d || 1), ny = (b.y - m.y) / (d || 1); b.x = m.x + nx * (m.r + P.r); b.y = m.y + ny * (m.r + P.r); turn(nx, ny); hit = m; } }
    for (const k of F.blocks) { const p = { x: b.x, y: b.y }; if (out(p, k, P.r)) { const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1; b.x = p.x; b.y = p.y; turn(dx / d, dy / d); hit = 'wall'; } }
    if (Math.abs(Math.sin(b.dir)) < 0.2) b.dir += Math.sin(b.dir) * Math.cos(b.dir) >= 0 ? 0.25 : -0.25; if (Math.abs(Math.cos(b.dir)) < 0.12) b.dir += 0.16; return hit; // never stuck going to and fro
  }
  function pinball(run, F, S, dt, ev) {
    const P = LIFT.pinball, b = S.ball, away = (p, m) => { const a = Math.atan2(p.y - m.y, p.x - m.x); return { x: Math.cos(a) * P.kick, y: Math.sin(a) * P.kick }; };
    if (S.kick) { run.x += S.kick.x * dt; run.y += S.kick.y * dt; const k = Math.max(0, 1 - dt * 4.5); S.kick.x *= k; S.kick.y *= k; push(F, run, R); if (Math.hypot(S.kick.x, S.kick.y) < 40) S.kick = null; }
    for (const m of S.bumps) {
      m.hit = Math.max(0, m.hit - dt); if (!run.leap && !run.ride && !doing(run, 'glide') && dist(m, run) < m.r + R) {
        const a = Math.atan2(run.y - m.y, run.x - m.x); run.x = m.x + Math.cos(a) * (m.r + R + 1); run.y = m.y + Math.sin(a) * (m.r + R + 1); S.kick = away(run, m); m.hit = 0.35; if (run.hunted) run.stats.dares++; let v = 0; if ((S.paid = (S.paid || 0) + 1) <= P.most) { const pot = () => run.load[0] && run.load[0].kind === 'coins' ? run.load[0].v : 0, had = pot(); tip(run, P.coins, 'bow', []); v = pot() - had; } ev.push({ type: 'bumper', x: m.x, y: m.y, v, odd: 'pinball' }); noise2(run, m, 105, ev, 'bell');
      }
      for (const g of F.guards) if (g.mode !== 'patrol' && dist(m, g) < m.r + R && bowl(run, g, ev, 1.7, 'bumper', away(g, m))) m.hit = 0.35;
    }
    b.t -= dt; if (b.mode === 'wait') { if (b.t <= 0) { b.mode = 'aim'; b.t = P.aim; ev.push({ type: 'plunger', x: 340, y: 486, odd: 'pinball' }); } return; }
    if (b.mode === 'aim') { b.dir = -Math.PI / 2 - S.aim; if (b.t <= 0) { b.mode = 'roll'; b.t = P.roll; ev.push({ type: 'launch', x: 340, y: 486, odd: 'pinball' }); } return; }
    if (b.t <= 0) { Object.assign(b, { x: 340, y: 486, mode: 'wait', t: P.wait + 1 }); S.aim = 0.35 + ((S.aim * 7.3) % 1) * 0.5; ev.push({ type: 'drain', x: 180, y: 500, odd: 'pinball' }); return; }
    const hit = rollBall(F, b, dt); if (hit && hit.r) hit.hit = 0.35; if (hit) ev.push({ type: 'clack', x: b.x, y: b.y, bell: !!hit.r, odd: 'pinball' });
    for (const g of F.guards) if (dist(g, b) < P.r + 8) bowl(run, g, ev, 2.6, 'ball', { x: Math.cos(b.dir) * 200, y: Math.sin(b.dir) * 200 }); if (dist(run, b) < P.r + 6 && upright(run)) { run.stats.splash++; knock(run, ev, 'bopped', run); S.kick = away(run, b); }
  }
  // Puppies. Loot that is thrown, or knocked out of the bag, is fetched and brought back.
  function puppies(run, F, S, dt, ev) {
    const P = LIFT.puppies, l0 = F.loot.find(l => l.used && l.from && l.cool > 0.5 && l !== S.prey); if (l0) { S.prey = l0; S.carry = null; for (const p of S.pups) { p.mode = 'dash'; p.think = 0; } ev.push({ type: 'fetch', x: l0.x, y: l0.y, odd: 'puppies' }); }
    const l = S.prey && F.loot.includes(S.prey) ? S.prey : null; if (!l && S.prey) { S.prey = S.carry = null; for (const p of S.pups) if (p.mode !== 'sit') p.mode = 'love'; }
    S.pups.forEach((p, i) => {
      const d = dist(p, run); p.moving = 0; p.think -= dt; if (p.mode === 'sit') { p.dir = Math.atan2(run.y - p.y, run.x - p.x); if (d < 105 && run.grace <= 0) { p.mode = 'love'; ev.push({ type: 'yip', x: p.x, y: p.y, odd: 'puppies' }); for (const o of S.pups) if (dist(o, p) < 40) o.mode = 'love'; } return; }
      const a = i * 2.4, to = p.mode === 'dash' && l ? l : S.carry === p ? run : { x: run.x + Math.cos(a) * (20 + i * 2.6), y: run.y + 8 + Math.sin(a) * (15 + i * 2) }, far = dist(p, to), v = p.mode === 'dash' ? P.dash : S.carry === p ? 235 : Math.min(230, 40 + far * 3); if (far > (p.mode === 'dash' ? 9 : 5)) { p.moving = 1; if (p.think <= 0) { p.think = 0.22 + i * 0.01; const t = { x: to.x, y: to.y }; push(F, t, 9); p.path = route(F, p, t); } go(F, p, v, dt); }
      if (p.mode === 'dash') { for (const g of F.guards) if (dist(g, p) < 17) bowl(run, g, ev, 2.6, 'pups', { x: Math.cos(p.dir) * 140, y: Math.sin(p.dir) * 140 }); if (l && !S.carry && dist(p, l) < 15) { S.carry = p; for (const o of S.pups) if (o.mode === 'dash') { o.mode = 'love'; o.think = 0; } } }
      if (S.carry === p && l) { l.x = p.x + Math.cos(p.dir) * 9; l.y = p.y + Math.sin(p.dir) * 4; l.on = false; l.from = null; l.cool = d < 26 ? 0 : 0.3; l.act = 0; if (d < 26) { l.x = run.x; l.y = run.y; ev.push({ type: 'fetched', x: run.x, y: run.y, odd: 'puppies' }); } }
    });
    const fans = S.pups.filter(p => p.mode === 'love' && dist(p, run) < 75).length; S.fans = fans; S.ring = (58 + fans * 11) * (law(run).grip ? 0.65 : 1); /* quieter for anyone who can't throw */ if (fans && (S.yap -= dt) <= 0) { S.yap = P.yap; ev.push({ type: 'yap', x: run.x, y: run.y, n: fans, odd: 'puppies' }); noise2(run, run, S.ring, ev, 'yap'); }
  }
  // The night off. Nobody is on duty until somebody touches the cake. Thrown or dropped, it stops the lot of them for a slice each.
  function gateau(run, F, S, dt, ev) {
    const P = LIFT.party, has = run.load.some(l => l.kind === 'gateau'), down = F.loot.find(l => l.kind === 'gateau'); S.wait = (S.wait || 0) - dt;
    if (S.mode === 'dance') { S.turn += dt * 0.55; if (has) { S.mode = 'gasp'; S.wait = P.gasp; F.alarm = true; run.stats.chased++; ev.push({ type: 'gasp', x: run.x, y: run.y, odd: 'party' }); } }
    else if (S.mode === 'chase' || (S.mode === 'gasp' && S.wait <= 0)) { S.mode = 'chase'; if (!has) { S.mode = down ? 'feast' : 'dance'; if (!down) F.alarm = false; /* left on the stairs */ S.wait = 9; S.ate = false; if (down) ev.push({ type: 'cakedown', x: down.x, y: down.y, odd: 'party' }); } }
    else if (S.mode === 'feast') {
      if (has) { S.mode = 'gasp'; S.wait = 0.45; ev.push({ type: 'gasp', x: run.x, y: run.y, odd: 'party', again: true }); } else if (down) { const n = F.guards.filter(g => g.dizzy <= 0 && dist(g, down) < 34).length; if (n > 1 && !S.ate) { S.ate = true; S.wait = P.eat; } if (S.wait <= 0) { if (S.ate) { down.v = money(down.v * 0.75); S.bites++; ev.push({ type: 'munch', x: down.x, y: down.y, v: down.v, odd: 'party' }); } S.mode = 'dance'; S.x = Math.max(80, Math.min(W - 80, down.x)); S.y = Math.max(110, Math.min(H - 80, down.y)); F.alarm = false; } } else { S.mode = 'dance'; F.alarm = false; }
    }
  }
  function partyGuard(run, g, dt, ev) {
    const F = run.floor, S = F.odd, d = dist(g, run), gone = doing(run, 'fade') || hid(run); g.alert = 0; g.think -= dt; if (S.mode === 'dance') { const p = { x: g.x, y: g.y }, q = { ...g }; seat(S, q); push(F, q, R); const far = dist(p, q); g.mode = 'patrol'; if (far > 14) { g.moving = 1; if (g.think <= 0) { g.think = 0.3; g.path = route(F, g, q); } go(F, g, 90, dt); } else { g.x = q.x; g.y = q.y; g.dir = q.dir; g.moving = 0.4; } if (d < 24 && !g.said && run.grace <= 0) { g.said = true; ev.push({ type: 'evening', x: g.x, y: g.y, k: g.hat, odd: 'party' }); } return; }
    if (S.mode === 'gasp' || (S.mode === 'chase' && (gone || g.hat < S.bites * 2))) { // after each slice two more are too full to run
      g.moving = 0; g.mode = 'look'; g.dir += gone ? Math.sin(F.t * 5 + g.hat) * dt * 3 : angDiff(Math.atan2(run.y - g.y, run.x - g.x), g.dir) * Math.min(1, dt * 12); return; }
    const feast = S.mode === 'feast', to = feast ? F.loot.find(l => l.kind === 'gateau') : mark(run, g, ev); if (!to) return; g.mode = feast ? 'look' : 'chase'; g.moving = 0; if (feast && dist(g, to) < 26) { g.dir = Math.atan2(to.y - g.y, to.x - g.x); return; }
    g.moving = 1; if (g.think <= 0) { g.think = 0.18 + g.hat * 0.01; const t = { x: to.x, y: to.y }; push(F, t, R); g.path = route(F, g, t); } go(F, g, g.run * (feast ? 1.2 : 1), dt); if (!feast && d < R * 2 - 1 && run.grace <= 0) nab(run, ev, g);
  }
  // The giant. Noise makes him itch; then his shadow finds you, stops, and the hand comes down. It minds nobody's uniform.
  function giant(run, F, S, dt, ev) {
    const G = LIFT.giant, h = S.hand; if (!S.cross && run.load.some(l => l.kind === 'tooth')) { S.cross = true; S.itch = 1; ev.push({ type: 'snort', x: 180, y: 118, odd: 'giant' }); } h.t -= dt;
    if (h.mode === 'rest') { S.itch += dt * (S.cross ? 0.75 : run.ring > 22 ? run.ring / 115 : -0.25); S.itch = Math.max(0, S.itch); if (S.itch >= 1 && h.t <= 0 && run.y > 62) { S.itch = 0; h.mode = 'follow'; h.t = G.follow; h.x = 180; h.y = 250; ev.push({ type: 'grope', x: run.x, y: run.y, odd: 'giant' }); } return; }
    if (h.mode === 'follow') { const to = { x: run.x, y: Math.max(76, Math.min(500, run.y)) }, d = dist(h, to), v = Math.min(d, 420 * dt); if (d > 1) { h.x += (to.x - h.x) / d * v; h.y += (to.y - h.y) / d * v; } if (h.t <= 0) { h.mode = 'aim'; h.t = G.aim; ev.push({ type: 'aim', o: h }); } }
    else if (h.mode === 'aim') { if (h.t <= 0) { h.mode = 'down'; h.t = G.down; ev.push({ type: 'swat', x: h.x, y: h.y, odd: 'giant' }); for (const g of F.guards) if (dist(g, h) < G.r + 6) bowl(run, g, ev, 3, 'swat'); if (dist(run, h) < G.r && upright(run)) { run.stats.splash++; knock(run, ev, 'slapped', run); } else noise2(run, h, 120, ev, 'thud'); } }
    else if (h.mode === 'down' && h.t <= 0) { h.mode = 'rest'; h.t = S.cross ? 0.5 : 1.1; }
  }
  // Ice. A little of the way you were going stays with you. People on your heels build up speed and cannot turn, so step aside and let the wall have them.
  function rink(run, F, S, dt, ev) {
    S.score = (S.score || 0) - dt; // the penguins' marks stay up for a moment
    if (!run.leap && !run.ride && !doing(run, 'glide')) { const k = Math.min(1, dt * 1.9), v = run.moving ? LIFT.ice.slip * run.moving : 0; S.vx += (Math.cos(run.dir) * v - S.vx) * k; S.vy += (Math.sin(run.dir) * v - S.vy) * k; const to = { x: run.x + S.vx * dt, y: run.y + S.vy * dt }; run.x = to.x; run.y = to.y; push(F, run, R); if (dist(run, to) > 0.6) { S.vx *= 0.4; S.vy *= 0.4; } }
    for (const g of F.guards) g.odd = g.mode === 'chase';
  }
  function iceGuard(run, g, dt, ev) {
    const F = run.floor, S = F.odd, I = LIFT.ice, look = run.grace <= 0 && !hid(run) && !doing(run, 'fade') && (sees(F, g, run) || (dist(g, run) < 120 && clear(F, g, run))); g.lost = look ? 0 : g.lost + dt; g.moving = 1; if (g.ix === undefined) { g.ix = Math.cos(g.dir) * 60; g.iy = Math.sin(g.dir) * 60; }
    if (g.lost > 1.5) { g.ix = g.iy = undefined; g.odd = false; g.mode = 'look'; g.busy = 0; g.wait = 1.2; g.alert = 0; g.path = []; run.stats.shaves++; if (F.shaves++ < 2) tip(run, 0.6, 'shave', ev); return true; }
    g.think -= dt; if (g.think <= 0) { g.think = 0.15; g.path = route(F, g, run); } const p = g.path[0] || run, a = Math.atan2(p.y - g.y, p.x - g.x); g.ix += Math.cos(a) * I.push * dt; g.iy += Math.sin(a) * I.push * dt; const v = Math.hypot(g.ix, g.iy), top = I.v * (g.pace ? g.run / g.pace : 1); if (v > top) { g.ix *= top / v; g.iy *= top / v; }
    const to = { x: g.x + g.ix * dt, y: g.y + g.iy * dt }; g.x = to.x; g.y = to.y; push(F, g, R); g.dir += angDiff(Math.atan2(g.iy, g.ix), g.dir) * Math.min(1, dt * 9); const off = dist(g, to) / dt; if (off > I.crash) { ev.push({ type: 'smack', x: g.x, y: g.y, k: Math.min(9, Math.floor(v / 26)), odd: 'ice' }); S.cards = Math.max(2, Math.min(9, Math.floor(v / 26))); S.score = 1.8; g.ix = g.iy = undefined; bowl(run, g, ev, 2.4, 'smack'); return true; }
    if (off > 8) { g.ix *= 0.6; g.iy *= 0.6; } if (dist(g, run) < R * 2 - 1 && run.grace <= 0) nab(run, ev, g); return true;
  }
  // The lookalike contest. Walk close to another you and nobody can tell. Run past one with a guard on your heels and the guard takes the wrong one.
  function contest(run, F, S, dt, ev) {
    const T = LIFT.contest; let close = null; for (const o of S.twins) { o.rest -= dt; o.s += (o.scared > 0 ? 150 : 40) * dt; o.scared -= dt; Object.assign(o, loopAt(o)); o.y = Math.max(YS[4], o.y); if (!close || dist(o, run) < dist(close, run)) close = o; }
    const d = dist(close, run); if (d < T.near && run.moving < 0.8 && !run.leap && !run.ride) { run.crowd = true; if (!S.told) { S.told = true; ev.push({ type: 'blend', x: run.x, y: run.y, odd: 'contest' }); } }
    if (d < T.touch && close.rest <= 0) { const list = F.guards.filter(g => g.mode === 'chase' && g.dizzy <= 0 && dist(g, run) < 170); if (list.length) { close.rest = 6; close.scared = T.fool; S.fool = close; for (const g of list) { g.alert = 0; g.duped = T.fool; g.mode = 'look'; g.prey = close; run.stats.fooled++; } run.stats.dares++; ev.push({ type: 'wrongone', x: close.x, y: close.y, odd: 'contest' }); } }
    for (const g of F.guards) if (g.prey) { if (!(g.duped > 0) || g.dizzy > 0) { if (g.duped < 0) g.duped = 0; g.prey = null; g.busy = 9; continue; } g.mode = 'look'; g.busy = 0; g.wait = 1; g.why = 'decoy'; g.path = route(F, g, g.prey); go(F, g, 60, dt); if (dist(g, g.prey) < 19 && !g.prey.held) { g.prey.held = true; ev.push({ type: 'moustache', x: g.prey.x, y: g.prey.y, odd: 'contest' }); } } else if (g.duped < 0) g.duped = 0;
  }
  // True when a guard in an odd room has been dealt with, and the ordinary rules should leave them alone this time.
  const oddGuard = (run, g, dt, ev) => run.floor.lift === 'party' ? (partyGuard(run, g, dt, ev), true) : run.floor.lift === 'ice' ? iceGuard(run, g, dt, ev) : false;

  // Lord Vane's jobs. Three for each building, one after another. Each asks for one odd thing, which lies on floor `at`, or the next ordinary floor up if you missed it, until you bring it out.
  // A building with a file of its own hands over the same shape as `vane` from join(), and its pictures with Vane.add(). TALE_OF has one page for each finished building, in whatever order they are finished.
  // w: weight. loud: your steps are that much louder while you carry it. glow: guards spot you that much sooner. talk: it speaks up every so many seconds. melt: seconds until it's gone.
  const VANES = {
    museum: { pay: 750, asks: [
      { id: 'sandwich', name: 'Second-Oldest Sandwich', at: 3, w: 1, ask: 'The museum owns the second-oldest sandwich in the world. Somebody ate the oldest. I should like this one quickly.', thanks: 'Cheese and pickle. It has outlived three directors. I’ve given it a cushion.' },
      { id: 'bust', name: 'Bust of Nobody', at: 4, w: 8, tip: 'It’s very heavy', ask: 'Bring me the Bust of Nobody. Nobody sat for it, nobody paid for it, and nobody will miss it.', thanks: 'A remarkable likeness.' },
      { id: 'unseen', name: 'Invisible Vase', at: 5, w: 2, tip: 'Look for its label', ask: 'I must have the Invisible Vase. Look for the label. Do be careful. I’ve lost two already.', thanks: 'Thank you for the vase, or for the empty box. Time will tell.' }] },
    factory: { pay: 1000, asks: [
      { id: 'yoyo', name: 'Left-Handed Yo-Yo', at: 3, w: 1, ask: 'They only ever made one left-handed yo-yo. They tried to throw it away. You can guess the rest.', thanks: 'It goes down beautifully. I’m told coming up is extra.' },
      { id: 'squeaker', name: 'Squeakiest Toy', at: 4, w: 2, loud: 1.35, tip: 'Your steps are louder while you carry it', ask: 'They locked away the squeakiest toy ever made, for everybody’s sake. It’ll squeak at every step. Good luck.', thanks: 'I squeezed it once. The dog next door has moved house.' },
      { id: 'ted', name: 'Bear with Opinions', at: 5, w: 3, talk: 10, tip: 'It speaks its mind every ten seconds', ask: 'There is a bear who says exactly what it thinks, every ten seconds. It was going to be a bestseller.', thanks: 'It called my curtains ‘brave’. We talk most evenings.' }] },
    ship: { pay: 1250, asks: [
      { id: 'iceberg', name: 'Small Piece of Iceberg', at: 3, w: 6, melt: 90, tip: 'It melts in a minute and a half', ask: 'The captain keeps a small piece of iceberg in a drawer and won’t say why. It lasts a minute and a half out of the cold. Don’t dawdle.', thanks: 'A wet envelope has arrived. I shall treasure it.' },
      { id: 'bottle', name: 'Message in a Bottle', at: 4, w: 1, ask: 'I once threw a message in a bottle off that ship. They caught it and put it on show. Bring it back, and don’t read it.', thanks: 'You read it. ‘Send biscuits.’ I stand by every word.' },
      { id: 'lifebelt', name: 'Concrete Lifebelt', at: 5, w: 10, tip: 'It’s extremely heavy', ask: 'The Concrete Lifebelt was ordered by mistake and thrown once. Please keep away from the rail.', thanks: 'It’s holding my study door open. It’s also holding it shut.' }] },
    theatre: { pay: 1500, asks: [
      { id: 'sequins', name: 'Brightest Jacket', at: 3, w: 2, glow: 1.6, tip: 'Guards spot you sooner while you carry it', ask: 'Nine thousand sequins, one jacket, two ruined careers. Guards will see you coming. So will aeroplanes.', thanks: 'I wore it to breakfast. My toast applauded.' },
      { id: 'hindhorse', name: 'Back End of a Horse', at: 4, w: 5, ask: 'A pantomime horse is two people. I was the back. I’d like my half returned.', thanks: 'It still fits. I’ve galloped to the postbox twice.' },
      { id: 'oldbag', name: 'Lord Vane’s Old Bag', at: 5, w: 7, ask: 'There’s an old bag up there with my name in it. I dropped it. We needn’t discuss why I was running.', thanks: 'My old bag! The list is still in the pocket. Dot’s handwriting is still terrible.' }] }
  };
  const TALE_OF = ['You’ll have wondered. Forty years ago I was a thief. I wasn’t a good one. I’ve been thrown out of every building in this town.',
    'There were two of us. Dot held the ladder and I held the bag. We had a bet. Anybody can steal a diamond, so who could steal the silliest thing?',
    'We wrote a list of the silliest things in town. Then I lost the bag, the ladder and Dot, in that order.',
    'I remember most of that list. You’ve now stolen nearly all of it. It has taken you rather less than forty years.',
    'I sent Dot a photograph of the shelf. She wrote back: ‘You took your time.’ We’re having dinner on Friday. She says the list has another side.',
    'She was right. On the back, in Dot’s handwriting: ‘Part two: somewhere posh.’ We never got as far as part two. We were mostly running.',
    'Dot came to see the shelf. She stayed for tea, then for supper, then to argue about what became of the ladder.',
    'I asked Dot what she’d been doing for forty years. ‘I retired,’ she said. Then a silver spoon fell out of her sleeve.',
    'The list is finished, and we’ve agreed it’s a draw. So we’re writing a new one. Dot wonders whether you’d hold the ladder.'];
  const ODD = {}, oddOf = kind => ODD[kind] || null, okVane = v => { v = v && typeof v === 'object' ? v : {}; return { got: [...new Set(Array.isArray(v.got) ? v.got.filter(k => Object.values(VANES).some(b => b.asks.some(a => a.id === k))) : [])], read: Number.isFinite(v.read) ? Math.max(0, Math.min(TALE_OF.length, Math.floor(v.read))) : 0 }; };
  const enlist = (loc, b) => { VANES[loc] = b; for (const a of b.asks) ODD[a.id] = { ...a, loc, pay: b.pay }; }; for (const loc in VANES) enlist(loc, VANES[loc]);
  const askOf = (loc, got, runs) => runs >= 6 && VANES[loc] && (VANES[loc].asks.find(a => !got.includes(a.id)) || {}).id || null; // nothing in the first six runs
  const chapters = (got, jobs) => (JOBS.hotel.filter(j => j.thanks).every(j => jobs.includes(j.id)) ? 1 : 0) + Object.values(VANES).filter(b => b.asks.every(a => got.includes(a.id))).length;
  // Puts what he asked for on a finished floor: on an aisle, away from the way in, the way out and other loot. Everything else on the floor stays as it was.
  function asked(F, run) {
    const o = oddOf(run.ask); if (!o || o.loc !== run.loc || F.f < o.at || F.show || F.lift || F.kind === 'top' || run.load.some(l => l.kind === o.id)) return F;
    const q = rng(run.seed * 733 + F.f * 59), free = NODES.filter(p => p.r > 0 && p.r < 5 && dist(p, F.start) > 120 && dist(p, F.stairs) > 90 && !onTile(F, p)).map(p => { const s = { x: p.x, y: p.y }; push(F, s, 10); return { s, room: Math.min(60, ...F.loot.map(l => dist(l, s)), ...(F.owner ? [dist(F.owner, s)] : [])) + q() * 25 }; }).sort((a, b) => b.room - a.room)[0];
    if (free) F.loot.push({ ...free.s, kind: o.id, w: o.w + (F.more || 0), v: 10, on: false, ...(o.melt ? { left: 1 } : {}) }); F.ask = o.id; return F;
  }
  // What carrying it does, every moment.
  const odds = (run, key) => run.ask ? run.load.reduce((m, l) => m * (ODD[l.kind] && ODD[l.kind][key] || 1), 1) : 1;
  function carry(run, dt, ev) {
    const k = run.ask ? run.load.findIndex(l => ODD[l.kind]) : -1; if (k < 0) { if (run.say) run.say = 0; return; } const l = run.load[k], o = ODD[l.kind];
    if (o.talk) { const was = run.say || 0; run.say = was + dt; if (was < o.talk - 1.2 && run.say >= o.talk - 1.2) ev.push({ type: 'ahem' }); if (run.say >= o.talk) { run.say = 0; ev.push({ type: 'opinion' }); noise2(run, run, 165, ev, 'squawk'); } }
    if (o.melt) { const was = Math.ceil(l.left * 6); l.left -= dt / o.melt; const now = Math.ceil(l.left * 6); if (now < was) l.w = Math.max(0, l.w - 1); if (l.left <= 0) { run.load.splice(k, 1); ev.push({ type: 'melted' }); } else if (now < was) ev.push({ type: 'drip', left: now }); }
  }
  // extra: a building's ordinary loot is worth that much more, and risky: what lies behind the lift and on its showpiece floor, but never in the daily heist, which has to pay what it always has. Floor 1 is left alone: it is made before a run knows it is the daily one.
  const paid = (F, run) => { const L = LOCATIONS[run.loc], k = run.daily || F.f < 2 || isTop(F.f) ? 1 : (F.lift || F.show ? L.risky : L.extra) || 1; if (k !== 1) for (const l of F.loot) if (l.kind !== 'bag') l.v = money(l.v * k); return F; };
  const peek = (run, f, show) => HOOK.floor ? HOOK.floor(peek0(run, f, show), run) : peek0(run, f, show), peek0 = (run, f, show) => show === 'lift' ? pledge(twist(paid(liftFloor(run, f), run), run)) : twist(asked(paid(plan(run, f, show), run), run), run);
  const plan = (run, f, show) => sideOn(run, f) ? wayUp(run, f) : ease(uncaked(makeFloor(run.loc, run.seed, f, free(run), show, run.alert, run.green), run), run.fresh, run.seed);
  // Two ways up. After floor 4 three buildings have a second staircase, which covers floors 5 to 7 and meets the usual way again below floor 8.
  // The usual way is untouched. The other way has floors of its own, made from another seed, so everyone with the same seed gets the same two.
  // A quiet way has one guard fewer on a floor, or a camera fewer where there is only one guard, and less to steal. A rich way has one guard more and more to steal.
  const WAY = { at: 4, last: 7, in: ['hotel', 'museum', 'ship'], quiet: { guards: -1, loot: 0.55 }, rich: { guards: 1, loot: 1.8 } };
  const sideOn = (run, f) => (run.side === 'quiet' || run.side === 'rich') && WAY.in.includes(run.loc) && f > WAY.at && f <= WAY.last;
  const fork = run => run.f === WAY.at && !run.green && WAY.in.includes(run.loc) ? (rng(run.seed * 389 + 7)() < 0.5 ? 'quiet' : 'rich') : null;
  // Some floors are richer than others by luck. The seed for the other way is the first of a dozen that keeps the promise on the card.
  let kept = '', keptSeed = 0; function sideSeed(loc, seed, side) {
    const id = loc + seed + side, sum = s => [5, 6, 7].reduce((t, f) => t + worth(makeFloor(loc, s, f)), 0); if (id === kept) return keptSeed; const usual = sum(seed), k = WAY[side].loot; let s = seed, best = 0, gap = 1e9;
    for (let i = 0; i < 12 && gap > 0; i++) { s = (s * 48271 + 11) % 2147483647; const v = sum(s) * k / usual, off = side === 'quiet' ? Math.max(0, v - 0.8) : Math.max(0, 1.3 - v); if (off < gap) { gap = off; best = s; } }
    kept = id; return keptSeed = best;
  }
  function wayUp(run, f) {
    const w = WAY[run.side], seed = sideSeed(run.loc, run.seed, run.side), F = ease(uncaked(makeFloor(run.loc, seed, f, free(run), false, run.alert, run.green), run), run.fresh, seed), q = rng(seed * 467 + f * 83); F.way = run.side;
    for (const l of F.loot) if (l.kind !== 'bag') l.v = money(l.v * w.loot); if (F.folk && F.folk.v) F.folk.v = money(F.folk.v * w.loot);
    if (w.guards < 0) { const i = [g => !g.dog && !g.jewels && !g.type, g => !g.dog && !g.jewels, g => !g.jewels].map(is => F.guards.findLastIndex(is)).find(i => i >= 0); if (F.guards.length > 1) F.guards.splice(i, 1); else F.cams = []; }
    else { const c0 = Math.floor(q() * 3), c1 = c0 + 1 + Math.floor(q() * (3 - c0)), lo = 2 + Math.floor(q() * 3), rt = corners(c0, c1, lo, Math.min(5, lo + 1 + Math.floor(q() * 2))), at = Math.floor(q() * 4); if (q() < 0.5) rt.reverse(); const g = makeGuard(f, rt, at, false, rt[at].x, rt[at].y); place(g); F.guards.push(g); }
    return F;
  }
  // What a way up holds, floor by floor, for the choice on the stairs. side: null for the usual way.
  const worth = F => F.loot.reduce((t, l) => t + (l.kind === 'bag' ? 0 : l.v), 0) + (F.folk && F.folk.v || 0) + F.guards.reduce((t, g) => t + (g.jewels || 0), 0);
  const ahead = (run, side) => [5, 6, 7].map(f => { const F = peek({ ...run, side, alert: f === run.f + 1 ? run.alert : 0 }, f, false), dogs = F.guards.filter(g => g.dog).length; return { f, kind: F.kind, guards: F.guards.length - dogs, dogs, cams: F.cams.length, loot: worth(F), bag: F.loot.some(l => l.kind === 'bag') }; });
  function enter(run, f, show = false) { run.f = f; if (law(run).still) run.perk = { ...run.perk, move: null }; run.banana = has(run, 'banana') && !law(run).grip; run.hunted = run.posed = run.blown = false; run.framed = null; run.wob = run.tilt = 0; run.hold = run.ache = 0; run.stared = false; run.power = run.ride = null; run.crowd = run.cover = false; run.wrapped = 0; run.still = 0; run.mark = run.stats.chased; run.tock = 0; for (const i of run.load) { i.used = true; i.beat = 0; if (i.treasure) i.away = true; } run.floor = peek(run, f, show); if (run.gentle && f === 1) run.floor.guards = []; if (has(run, 'lockpick')) run.floor.open = true; run.vented = false; if (show && show !== 'lift') run.stats.shows++; Object.assign(run, { x: run.floor.start.x, y: run.floor.start.y, dir: -Math.PI / 2, head: -Math.PI / 2, stride: f > 1 ? 0.5 : 0, leap: null, rest: 0, stun: 0, face: -Math.PI / 2, fuss: 0, bump: 0, squawk: 0, squeak: null, ring: 0, lit: 0, calm: 0, atStairs: false, ajar: null, past: false, grace: 1.2 }); if (run.trick && run.trick.left > 0) run.trick = null; }

  const NODES = []; for (let c = 0; c < 4; c++) for (let y = 0; y < 6; y++) NODES.push({ x: XS[c], y: YS[y], c, r: y });
  const near = (F, p) => { let best = null, bd = 1e9; for (const n of NODES) { const d = dist(n, p) + (clear(F, p, n, R - 2) ? 0 : 400); if (d < bd) { bd = d; best = n; } } return best; };
  function route(F, a, b) {
    if (clear(F, a, b, R - 1)) return [{ x: b.x, y: b.y }];
    const s = near(F, a), e = near(F, b), from = new Map([[s, null]]), q = [s];
    while (q.length) { const n = q.shift(); if (n === e) break; for (const m of NODES) if (!from.has(m) && beside(n, m) && linked(F, n, m)) { from.set(m, n); q.push(m); } }
    if (!from.has(e)) return [];
    const path = [{ x: b.x, y: b.y }]; for (let n = e; n; n = from.get(n)) path.unshift({ x: n.x, y: n.y });
    if (path.length > 1 && clear(F, a, path[1], R - 1)) path.shift();
    return path;
  }
  function sees(F, g, p) {
    if (g.dog) return false; const d = dist(g, p);
    return d < sight(F, g) && (d < 20 || Math.abs(angDiff(Math.atan2(p.y - g.y, p.x - g.x), g.dir)) < 0.5) && clear(F, g, p);
  }
  function go(F, g, speed, dt) {
    let left = speed * dt;
    while (left > 0 && g.path.length) {
      const p = g.path[0], d = dist(g, p);
      if (d > 0.5) { const a = Math.atan2(p.y - g.y, p.x - g.x); g.dir += angDiff(a, g.dir) * Math.min(1, dt * 11); }
      if (d <= left) { g.x = p.x; g.y = p.y; g.path.shift(); left -= d; } else { g.x += (p.x - g.x) / d * left; g.y += (p.y - g.y) / d * left; left = 0; }
    }
    if (F.walls.length) push(F, g, R - 2);
    return !g.path.length;
  }
  // Flourish throws their voice: a guard who hears the footsteps looks this far behind them.
  const voice = run => { const k = run.perk.voice; if (!k) return run; const p = { x: run.x - Math.cos(run.dir) * k, y: run.y - Math.sin(run.dir) * k }; push(run.floor, p, R); return p; };
  const home = (F, g) => { g.mode = 'patrol'; g.busy = 0; g.path = route(F, g, g.route[g.leg]); };
  function hear(F, g, p, ev, why) {
    if (g.mode === 'chase' && !g.dog) return;
    if (g.mode === 'patrol') ev.push({ type: 'heard', g, why });
    g.mode = g.dog && why === 'steps' ? 'chase' : 'look'; g.why = why; g.busy = 0; g.path = route(F, g, p); g.lost = 0; g.wait = 1.4;
  }
  function guard(run, g, dt, ev) {
    if (plug(run.loc).guard && plug(run.loc).guard(run, g, dt, ev)) return;
    const F = run.floor, gone = doing(run, 'fade'), look = !gone && run.grace <= 0 && sees(F, g, run), fooled = gone || g.duped > 0 || (hid(run) && !g.dog && !HOOK.wise(run, g) && (g.mode !== 'chase' || g.lost > 0.05)), seen = look && !fooled, d = dist(g, run), brisk = [1, 1.15, 1.3][F.alarm ? 2 : F.stage];
    if (g.duped > 0) g.duped = Math.max(0.001, g.duped - dt) === 0.001 ? -1 : g.duped - dt;
    if (g.jewels && (g.dizzy > 0 || g.picked)) spill(run, g, ev);
    if (g.dizzy > 0) g.peer = 0; if (dizzy(g, dt) || sip(F, g, dt) || (g.odd && oddGuard(run, g, dt, ev))) return;
    const ears = run.ring * (g.dog ? (run.perk.pal || 2) * (packed(run, 'fish') ? GIFTS.fish.dogs : 1) : 1);
    if (g.mode === 'sleep') { // a dozing guard: any side will do for the pocket, but don't touch, and don't make a noise
      g.moving = 0; g.think -= dt; if (!g.picked && !run.framed && d < 30 && run.grace <= 0) { g.picked = true; run.stats.pockets++; tip(run, 1.2, 'wallet', ev); }
      if (run.grace <= 0 && (d < R * 2 - 2 || (run.ring > 12 && d < ears * 0.75 + R))) { g.mode = 'look'; g.wait = 1.6; g.busy = 0; g.why = 'steps'; g.path = []; g.dizzy = 0.6; ev.push({ type: 'woke', g }); } return;
    }
    if (!g.dog && !g.picked && !run.framed && g.mode === 'patrol' && run.grace <= 0 && d < 32 && Math.abs(angDiff(Math.atan2(run.y - g.y, run.x - g.x), g.dir)) > (HOOK.fitted(run, 'gloves', 1) ? 1 : 1.9)) { g.picked = true; run.stats.pockets++; tip(run, 0.8, 'wallet', ev); }
    if (whiff(run, g, d, dt, ev)) return;
    if (g.admire > 0) { g.moving = 0; g.dir += angDiff(Math.atan2(run.y - g.y, run.x - g.x), g.dir) * Math.min(1, dt * 7); if ((g.admire -= dt) <= 0 || !run.posed) { g.admire = 0; if (run.posed) { run.stats.posed++; tip(run, 0.7, 'pose', ev); } } else return; }
    if (run.wrapped > 0 && look && !g.gift) { g.gift = true; run.stats.posed++; ev.push({ type: 'admire', g, gift: true }); }
    if (g.peer > 0) { g.moving = 0; g.dir += angDiff(Math.atan2(run.y - g.y, run.x - g.x), g.dir) * Math.min(1, dt * 7); g.peer -= dt; if (run.framed) return; g.peer = 0; }
    if (run.framed && look && fooled && g.mode !== 'chase' && !g.peered && !(g.duped > 0) && !(run.framed.looks >= FRAME.looks)) { inspect(run, g, ev); return; }
    if (run.posed && fooled && look && g.mode === 'patrol' && !g.admired) { g.admired = true; g.admire = 1.3; g.alert = 0; ev.push({ type: 'admire', g }); return; }
    g.think -= dt; g.moving = 1;
    if (seen) g.alert = Math.min(1, g.alert + dt / (T.seen * (F.keen || 1) * (has(run, 'hat') ? 1.8 : 1) * (holds(run, 'balloons') ? 0.6 : 1) / odds(run, 'glow') * (0.6 + 0.8 * d / g.see))); else g.alert = Math.max(0, g.alert - dt * 0.9);
    if (g.alert >= 1 && g.mode !== 'chase') { g.mode = 'chase'; g.why = ''; g.lost = 0; g.think = 0; run.stats.chased++; ev.push({ type: 'spotted', g }); }
    if (run.grace <= 0 && run.ring > 12 && d < ears + R && g.think <= 0) { g.think = 0.4; if (g.dog && g.mode !== 'chase') run.stats.chased++; if (g.mode === 'patrol' && hushed(F)) run.stats.coughs++; hear(F, g, g.dog ? run : voice(run), ev, 'steps'); }
    if (g.mode === 'chase') {
      if (seen) { g.lost = 0; g.path = route(F, g, run); } else g.lost += dt;
      if ((go(F, g, g.run, dt) && !seen) || g.lost > 2.2) { g.mode = 'look'; g.busy = 0; g.wait = 1.2; g.alert = 0; if (!run.power) { if (!g.soft) run.stats.shaves++; if (F.shaves++ < 2) tip(run, 0.6, 'shave', ev); } }
    } else if (g.mode === 'look') {
      g.busy += dt;
      if (go(F, g, g.walk * 1.45, dt)) { g.moving = 0; g.wait -= dt; g.dir += Math.sin(g.wait * 5) * dt * 3; }
      if (g.wait <= 0 || g.busy > 7) home(F, g);
    } else if (hushed(F) && !g.dog) { g.moving = 0; g.dir += Math.sin(F.t * 5 + g.walk) * dt * 0.9; } // listening
    else if (g.wait > 0) { g.moving = 0; g.wait -= dt * brisk; const n = g.route[g.leg]; g.dir += angDiff(Math.atan2(n.y - g.y, n.x - g.x), g.dir) * Math.min(1, dt * 7); }
    else { if (!g.path.length) g.path = F.cut ? route(F, g, g.route[g.leg]) : [{ ...g.route[g.leg] }]; if (go(F, g, g.walk * brisk, dt)) { g.leg = (g.leg + 1) % g.route.length; g.wait = 0.55; } }
    if (d < R * 2 - 1 && run.grace <= 0 && !fooled) nab(run, ev, g);
  }
  function spill(run, g, ev) { run.stats.jewels++; run.floor.loot.push({ kind: 'case', w: 2 + (run.floor.more || 0), v: g.jewels, x: g.x, y: g.y, cool: 0.35, from: { x: g.x, y: g.y - 14 } }); g.jewels = 0; ev.push({ type: 'jewels', g }); }
  function nab(run, ev, by) {
    if (by.hand || by.soft) { knock(run, ev, 'heckled', by); run.grace = Math.max(run.grace, 1.1); return; } // stage hands only want the props back
    if (HOOK.nab && HOOK.nab(run, ev, by)) return;
    if (!has(run, 'smoke') || run.smoked) { run.over = 'caught'; run.how = by.how ? by.how : run.floor.lift ? LIFT.ends[run.floor.lift] : by.thing ? `Woke ${NAMED[by.id][0].toLowerCase()}${NAMED[by.id].slice(1)}` : by.dog ? 'Heard by a dog' : by.type === 'sleuth' ? 'Found by the detective' : by.mode === 'chase' ? 'Outrun by a guard' : by.mode === 'look' && by.why && by.why !== 'decoy' ? by.why === 'light' ? 'Caught in the spotlight' : by.why === 'camera' ? 'Caught on camera' : by.why === 'mate' ? 'Met a guard coming to help' : 'Far too noisy' : 'Walked into a guard'; return; }
    const F = run.floor, p = { x: run.x, y: run.y }, best = run.load.filter(l => l.kind !== 'coins').sort((a, b) => b.v - a.v)[0], near = [...F.guards, F.owner, ...F.mob].filter(o => o && o.mode !== 'sleep');
    run.smoked = true; run.grace = 1.5; run.framed = null; run.hold = 0; for (const o of near) if (dist(o, p) < 110) { o.dizzy = 2.5; o.tough = 5; }
    // You reappear a short way back. Your best item stays where you vanished, and you can go back for it.
    if (best) { run.load.splice(run.load.indexOf(best), 1); F.loot.push({ ...best, ...p, on: false, ride: false, cool: 1.5 }); }
    const safe = NODES.filter(n => dist(n, p) > 85 && dist(n, p) < 190 && !near.some(o => dist(o, n) < 80)).sort((a, b) => dist(a, F.start) - dist(b, F.start))[0]; if (safe) { run.x = safe.x; run.y = safe.y; }
    ev.push({ type: 'smoke', x: p.x, y: p.y, lost: best ? best.v : 0 });
  }

  // Coins weigh nothing, sit at the bottom of the bag and cannot be thrown.
  function tip(run, share, why, ev) { const v = money(base(run.f) * share * (run.perk.tips || 1)); if (!run.load[0] || run.load[0].kind !== 'coins') run.load.unshift({ kind: 'coins', w: 0, v: 0, used: true }); run.load[0].v += v; ev.push({ type: 'tip', why, v }); if (why !== 'bow' && why !== 'flowers') brave(run, 0.22, ev); }
  // Hit by loot: no moving, seeing or catching. tough stops it happening again straight away.
  function dizzy(g, dt) { g.tough -= dt; if (g.dizzy <= 0) return false; g.dizzy -= dt; g.moving = 0; if (g.dizzy <= 0) g.clap = false; if (g.dizzy <= 0 && g.mode === 'chase' && !g.thing) { g.mode = 'look'; g.busy = 0; g.wait = 1; g.alert = 0; g.path = []; } return true; }
  function noise2(run, p, r, ev, why) { r *= run.floor.echo || 1; for (const g of run.floor.guards) if (g.dizzy <= 0 && dist(g, p) < r) hear(run.floor, g, p, ev, why); }
  // The owner always knows who has their treasure, but only while it is in the bag.
  function owner(run, o, dt, ev) {
    const F = run.floor; if (!o || dizzy(o, dt) || sip(F, o, dt)) return; if (plug(run.loc).owner && plug(run.loc).owner(run, o, dt, ev)) return;
    const has = run.load.some(l => l.treasure && l.kind === o.thing && !l.away), left = F.loot.find(l => l.treasure && l.kind === o.thing);
    o.moving = 0;
    if (o.mode === 'sleep') { if (has) { o.mode = 'wake'; o.wait = 0.9 + (o.lag || 0) + (run.perk.lull || 0); if (!F.alarm) run.stats.woken++; F.alarm = true; o.dir = Math.atan2(run.y - o.y, run.x - o.x); ev.push({ type: 'wake', o }); } return; }
    if (o.mode === 'wake') { if ((o.wait -= dt) <= 0) { o.mode = 'chase'; o.think = 0; o.shout = 0.4; o.warm = 0; } return; }
    o.mode = has ? 'chase' : 'fetch'; o.moving = 1; o.think -= dt; o.warm = Math.min(1, o.warm + dt);
    if (has && doing(run, 'fade')) { o.moving = 0; o.dir += dt * 3; o.warm = 0; return; } // where did they go?
    const to = has ? mark(run, o, ev) : left; if (!to) return;
    if (o.pause > 0) { o.pause -= dt; o.moving = 0; return; }
    if (o.blink && (o.trick = (o.trick ?? 2.4) - dt) <= 0) { o.trick = 3.4; const n = NODES.filter(n => n.r > 0 && n.r < 5 && dist(n, to) > 95 && dist(n, to) < 175 && dist(n, o) > 60).sort((a, b) => dist(a, to) - dist(b, to))[0]; if (n && dist(n, to) < dist(o, to) + 20) { ev.push({ type: 'blink', o, from: { x: o.x, y: o.y }, to: n }); o.x = n.x; o.y = n.y; o.pause = 0.75; o.path = []; o.think = 0; return; } }
    if (o.gallop) { const k = Math.abs(angDiff(o.dir, o.way ?? o.dir)); o.way = o.dir; o.pace = k > 0.04 ? Math.max(0, (o.pace || 0) - k * 1.1) : Math.min(1, (o.pace || 0) + dt * 0.8); } // builds up speed, but takes corners badly
    if (o.hops) o.high = F.blocks.some(b => hits(o, o, b, 4));
    if (o.think <= 0) { o.think = 0.2; o.path = o.ghost || o.hops ? [{ x: to.x, y: to.y }] : route(F, o, to); } // a ghost comes straight through the furniture
    go(F, o, o.run * (0.7 + 0.3 * o.warm) * (o.gallop ? 0.8 + 0.42 * o.pace : 1) * (o.slip ? 1 + o.slip * leanAt(F) * Math.cos(o.dir) : 1), dt);
    if (!has) { if (dist(o, left) < 16) { o.mode = 'sleep'; o.moving = 0; for (const m of F.mob) m.mode = 'sleep'; F.alarm = false; ev.push({ type: 'calm', o }); } return; }
    const far = o.shout0; if (far && (o.shout -= dt) <= 0) { o.shout = 2.4; ev.push({ type: 'shout', o }); noise2(run, o, far, ev, 'shout'); }
    if (dist(o, run) < R * 2 - 1 && run.grace <= 0) nab(run, ev, o);
  }
  const lure = (run, p, r, ev, why) => { const F = run.floor; r *= F.echo || 1; for (const g of F.guards) if (g.dizzy <= 0 && dist(g, p) < r && !sees(F, g, run)) { if (g.mode === 'chase') { g.mode = 'look'; g.alert = 0; } hear(F, g, p, ev, why); } };
  function crack(run, ev, q = 1) { jolt(run, q, ev); for (const l of run.load) if (l.kind === 'china') { l.v = money(l.v * 0.6); ev.push({ type: 'crack', v: l.v }); } }
  // The wedding cake. Every turn at speed makes it wobble, and slowing down or running straight steadies it. When it wobbles too far the top tier slides
  // off behind you, a third of its value and weight with it, and the first person after you slips on the icing. A tap in a chase throws the top tier.
  // The bottom tier never falls: it is thrown and picked up like any other loot.
  const CAKE = { tiers: 3, odds: 1 / 7, sway: 1.45, slack: 0.3, settle: 0.42, calm: 0.8, warn: 0.62, leap: 0.6, icing: 8, slip: 20, down: 1.7 };
  const tall = l => l && l.kind === 'cake' && (l.tiers || CAKE.tiers) > 1, cakeOf = run => run.load.findLast(tall);
  function slice(l) { const n = l.tiers || CAKE.tiers, v = money(l.v / n); l.v = Math.max(10, l.v - v); l.w = Math.max(1, Math.round(l.w * (n - 1) / n)); l.tiers = n - 1; return v; }
  function ice(run, p) { const F = run.floor, q = { x: p.x, y: p.y }; push(F, q, 8); (F.icing = F.icing || []).push({ ...q, left: CAKE.icing }); run.stats.tiers++; return q; }
  function jolt(run, q, ev) {
    const l = cakeOf(run), was = run.wob; if (!l) return; run.wob += q; if (was < CAKE.warn && run.wob >= CAKE.warn && run.wob < 1) ev.push({ type: 'wobble' }); if (run.wob < 1) return;
    run.wob = 0; const v = slice(l), at = ice(run, { x: run.x - Math.cos(run.dir) * 14, y: run.y - Math.sin(run.dir) * 14 }); ev.push({ type: 'topple', ...at, v, left: l.v }); noise2(run, at, 110, ev, 'crash');
  }
  function sway(run, dt, ev) {
    const F = run.floor, held = !!cakeOf(run), bend = angDiff(run.dir, run.face), turn = Math.abs(bend), loose = held && run.moving > 0 && !run.leap && !run.ride && !run.power && !(run.stun > 0);
    if (!held) run.wob = 0; else if (loose && turn > CAKE.slack && run.moving > 0.6) jolt(run, dt * CAKE.sway * turn * run.moving ** 2, ev); else run.wob = Math.max(0, run.wob - dt * (run.moving > 0.6 ? CAKE.settle : CAKE.calm));
    run.tilt += ((loose ? Math.max(-1, Math.min(1, -bend * 1.3)) : 0) - run.tilt) * Math.min(1, dt * 7);
    for (let i = F.icing ? F.icing.length - 1 : -1; i >= 0; i--) { const p = F.icing[i], g = (p.left -= dt) > 0 && foes(F).find(g => g.mode !== 'patrol' && !g.ghost && g.dizzy <= 0 && g.tough <= 0 && dist(g, p) < CAKE.slip); if (g) { g.dizzy = CAKE.down; g.tough = 4; run.stats.fooled++; ev.push({ type: 'bonk', g, x: g.x, y: g.y, icing: true }); } if (g || p.left <= 0) F.icing.splice(i, 1); }
  }
  function hurl(run, foe, ev) {
    const v = slice(run.load.at(-1)), big = foe.solid || foe.type === 'chief'; run.wob *= 0.4; ev.push({ type: 'throw', x: foe.x, y: foe.y, v, cake: true }); if (!foe.ghost) ev.push({ type: 'cakehit', x: foe.x, y: foe.y }); run.stats.toys++;
    if (big) { foe.tough = 1.2; ev.push({ type: 'shrug', g: foe, x: foe.x, y: foe.y }); } else { foe.dizzy = 2.3 + (run.perk.stun || 0); foe.tough = 5; run.stats.fooled++; run.stats.bonks++; ev.push({ type: 'bonk', g: foe, x: foe.x, y: foe.y, cake: true }); } ice(run, foe); noise2(run, foe, 125, ev, 'throw');
  }
  // Thrown loot that does something of its own.
  function antics(run, dt, ev) {
    const F = run.floor; for (let i = F.loot.length - 1; i >= 0; i--) { const l = F.loot[i];
      if (l.act > 0) {
        l.act -= dt; l.beat = (l.beat || 0) - dt;
        if (l.kind === 'penguin') { const to = { x: l.x + Math.cos(l.dir) * 52 * dt, y: l.y + Math.sin(l.dir) * 52 * dt }, q = { ...to }; push(F, q, 10); if (dist(q, to) > 0.2 || q.x < 14 || q.x > W - 14 || q.y < 40 || q.y > H - 14) l.dir += Math.PI / 2; else { l.x = q.x; l.y = q.y; } }
        if (l.beat <= 0) { l.beat = l.kind === 'clock' ? 0.8 : 1; ev.push({ type: l.kind === 'clock' ? 'ring' : 'waddle', x: l.x, y: l.y }); lure(run, l, l.kind === 'clock' ? 240 : 190, ev, 'toy'); }
      }
      if (l.kind === 'jelly' && l.bounce > 0 && !(l.cool > 0.4)) for (const g of foes(F)) if (g.mode !== 'patrol' && !g.ghost && g.dizzy <= 0 && g.tough <= 0 && dist(g, l) < 24) { g.dizzy = 1.6; g.tough = 4; run.stats.toys++; run.stats.fooled++; ev.push({ type: 'bonk', g, x: g.x, y: g.y, jelly: true }); if (--l.bounce <= 0) { F.loot.splice(i, 1); ev.push({ type: 'splat', x: l.x, y: l.y }); } break; }
    }
  }
  function panel(run, dt, ev) {
    const p = run.floor.panel; if (!p || p.done) return; const quick = HOOK.better(run, 'lockpick'); if ((!quick && run.moving) || run.leap || dist(run, { x: p.at, y: p.y }) > (quick ? 32 : 24)) return; if (quick) p.left = 0;
    if ((p.left -= dt * (has(run, 'lockpick') ? 3 : 1)) <= 0) { p.done = true; run.alert = 0; run.stats.panels++; if (run.floor.t < T.wary) run.floor.stage = 0; ev.push({ type: 'panel' }); }
  }
  // Leaving a floor: was there a chase, or did nobody notice a thing?
  function remember(run, ev) { if (run.floor.taken) run.stats.raided++;
    const F = run.floor; run.unseen = run.stats.chased === run.mark && !run.hunted; const was = run.alert; if (!F.lift) run.alert = Math.max(0, Math.min(2, was > 1 ? 1 : was + (run.unseen ? -1 : run.stats.chased > run.mark ? 1 : 0))) /* nobody can stay on full alert for two floors, so one bad patch never feeds itself */;
    if (run.unseen && F.guards.length && F.taken) { run.stats.unseen++; tip(run, 0.5, 'unseen', ev); } run.quiet = run.unseen; if (F.lift) run.unseen = false;
  }
  function trouble(run, dt, ev) {
    antics(run, dt, ev); carry(run, dt, ev); run.fuss -= dt; const turn = Math.abs(angDiff(run.dir, run.face)), has = k => run.load.some(l => l.kind === k);
    if (has('clock')) { const was = Math.ceil(run.tock = run.tock > 0 ? run.tock : 9); run.tock -= dt; const now = Math.ceil(run.tock); if (now < was && now > 0 && now < 4) ev.push({ type: 'tick', n: now }); if (run.tock <= 0) { ev.push({ type: 'ring', x: run.x, y: run.y }); noise2(run, run, 170, ev, 'ring'); } } else run.tock = 0;
    if (run.moving > 0.6 && run.fuss <= 0) {
      if (has('piano') && turn > 0.9) { run.fuss = 0.45; run.face = run.dir; ev.push({ type: 'plink' }); noise2(run, run, 115, ev, 'plink'); }
      else if (has('parrot') && (run.squawk = (run.squawk || 1.5) - dt) <= 0) { run.squawk = 3; ev.push({ type: 'squawk' }); noise2(run, run, 165, ev, 'squawk'); }
    }
    if (run.moving) run.face += angDiff(run.dir, run.face) * Math.min(1, dt * 5);
  }

  // ---- surprises. A thief who loses a bag can leave one thing in it. It works on whoever carries that bag next, never changes what the bag is worth, and is used up
  // when that run ends. Only the first surprise you pick up works in a run: run.surprise is the bag it came in, and run.sprung is true once the double has gone. toy: squeaks while you run, and guards within r come to look. paper: springs out when a guard chases you, and the nearest one chases that instead.
  // fish: each guard who comes near stops once and holds their nose, but dogs notice you from twice as far.
  const GIFTS = { toy: { name: 'Squeaky toy', every: 2.5, first: 1.2, r: 130 }, paper: { name: 'Paper double', secs: 2.2 }, fish: { name: 'Smelly fish', near: 60, secs: 0.8, dogs: 2 } }, okGift = k => typeof k === 'string' && Object.hasOwn(GIFTS, k) ? k : null;
  const surprise = run => run.surprise || (run.surprise = (run.load.find(l => l.bag && okGift(l.bag.gift)) || {}).bag || null);
  const packed = (run, k) => { const b = surprise(run); return b && b.gift === k && !run.sprung ? run.load.find(l => l.bag === b) : undefined; };
  function gifts(run, dt, ev) {
    const F = run.floor, D = F.double; if (D && ((D.left -= dt) <= 0 || dist(D.g, D) < 14)) { const got = D.left > 0; F.double = null; if (got) run.stats.popped++; ev.push({ type: 'crumple', x: D.x, y: D.y, g: D.g, got }); }
    if (run.moving > 0.6 && !doing(run, 'fade') && packed(run, 'toy') && (run.squeak = (run.squeak ?? GIFTS.toy.first) - dt) <= 0) { run.squeak = GIFTS.toy.every; ev.push({ type: 'squeaky' }); if (F.guards.some(g => g.mode === 'patrol' && g.dizzy <= 0 && dist(g, run) < GIFTS.toy.r)) run.stats.squeaks++; noise2(run, run, GIFTS.toy.r, ev, 'squeaky'); }
    const p = packed(run, 'paper'), g = p && F.guards.filter(g => g.mode === 'chase' && !g.dog && g.dizzy <= 0).sort((a, b) => dist(a, run) - dist(b, run))[0]; if (!g) return;
    run.sprung = p.spent = true; F.double = { x: run.x, y: run.y, left: GIFTS.paper.secs, g }; g.mode = 'look'; g.alert = 0; hear(F, g, run, ev, 'decoy'); g.duped = g.think = GIFTS.paper.secs; ev.push({ type: 'spring', g, x: run.x, y: run.y });
  }
  function whiff(run, g, d, dt, ev) {
    if (g.pong > 0) { g.moving = 0; if ((g.pong -= dt) <= 0) g.pong = -1; return true; }
    if (g.dog || g.pong || d > GIFTS.fish.near || run.grace > 0 || !packed(run, 'fish')) return false; g.pong = GIFTS.fish.secs; run.stats.pongs++; ev.push({ type: 'whiff', g }); return true;
  }

  // Security warms up in stages. Guards change their routes, but are never told where the player is, and leave the stairs row alone.
  function pressure(run, ev) {
    const F = run.floor, r = rng(run.seed + F.f * 13 + F.backups); if (F.snug || (run.gentle && F.f === 1)) return;
    if (F.stage === 0 && F.t > T.wary) { F.stage = 1; ev.push({ type: 'pressure', stage: 1 }); }
    if (F.stage === 1 && F.t > T.search) {
      F.stage = 2; ev.push({ type: 'pressure', stage: 2 });
      if (!F.show) F.guards.forEach((g, i) => { const c = i % 2; g.route = corners(c, 3 - (1 - c) * Math.floor(r() * 2), 1 + (i % 2), 4); if (i % 2) g.route.reverse(); g.leg = Math.floor(r() * 4); if (g.mode === 'patrol') home(F, g); });
    }
    if (F.backups < 2 && F.t > T.backup + F.backups * 16 && dist(run, F.start) > 170) {
      F.backups++; const rt = corners(0, 3, 1, 4), g = makeGuard(F.f, rt, 3, false, F.start.x, F.start.y); g.dir = -Math.PI / 2; g.path = route(F, g, rt[g.leg]); F.guards.push(g); ev.push({ type: 'backup' }); const x = ruleOf(run.rule); if (x && x.guard) x.guard(g); if (HOOK.late) HOOK.late(run, g);
    }
  }

  function useTrick(run, ev) {
    const k = run.trick, F = run.floor; if (!k || k.left > 0) return;
    k.left = TRICKS[k.id].secs; ev.push({ type: 'trick', id: k.id }); if (k.id === 'double') F.decoy = { x: run.x, y: run.y, dir: run.dir, think: 0 };
  }
  // What a double does, cardboard or Flourish's: once a second it calls over every guard nearby who can't see the real one. Dogs and owners know better.
  function beckon(run, d, dt, ev, blind = false) {
    const F = run.floor; if ((d.think -= dt) > 0) return; d.think = 1; for (const g of F.guards) if (!g.dog && !(F.double && F.double.g === g) && dist(g, d) < 180 && (blind || !sees(F, g, run))) { if (g.mode === 'chase') { g.mode = 'look'; g.alert = 0; } hear(F, g, d, ev, 'decoy'); }
  }
  function tricks(run, dt, ev) {
    const k = run.trick, F = run.floor, d = F.decoy; if (!k || k.left <= 0) return;
    k.left -= dt;
    if (d) {
      beckon(run, d, dt, ev);
      if (F.guards.some(g => dist(g, d) < 15)) k.left = 0;
    }
    if (k.left <= 0) { run.trick = null; F.decoy = null; ev.push({ type: 'trickEnd', id: k.id, ...(d || {}) }); }
  }

  // ---- special moves
  function brave(run, q, ev) { if (!run.perk.move || run.power || swapping(run.floor) || run.nerve >= 1) return; run.nerve = Math.min(1, run.nerve + q * (has(run, 'fizz') ? 1.8 : 1) * (run.perk.quick || 1)); if (run.nerve > 0.995) { run.nerve = 1; ev.push({ type: 'ready' }); } }
  const foes = F => [...F.guards, ...(F.owner ? [F.owner] : []), ...F.mob].filter(g => g.mode !== 'sleep');
  // Flourish's double. It lives on the floor and not in run.power, because many rules look away while a power is running (spotlights, trapdoors, the portrait) and here they must not.
  // near: closer than this a second press does nothing, so a double tap can't waste it. after: how long the double lasts once touched or swapped. face, blind: how near, and for how many seconds, people get cards in the face.
  const TWIN = { near: 26, after: 1.6, grace: 0.8, face: 90, blind: 3 }, swapping = F => !!F.twin && !F.twin.done;
  const whirled = F => !!(F.waltz && F.waltz.got); // in a dancer's arms: no special move until they let go
  const stuck = S => !!S && !!((S.load && !S.load.g) || S.got === true || (S.got && S.got.me)); // in the bath, the cannon or the hook
  // A faceful of cards for anyone too close, owners too, at each press.
  function flurry(run, at, ev) { for (const g of foes(run.floor)) if (!g.ghost && g.dizzy <= 0 && g.tough <= 0 && dist(g, at) < (HOOK.alt(run, 'swap') ? 170 : TWIN.face)) { if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; } g.dizzy = TWIN.blind; g.tough = TWIN.blind + 1; ev.push({ type: 'bonk', g, x: g.x, y: g.y, cards: true }); } }
  function standIn(run, secs, ev) { const t = run.floor.twin = { x: run.x, y: run.y, dir: run.dir, left: secs, secs, think: 0, done: false, want: false, met: [] }; run.power = null; run.grace = Math.max(run.grace, 1); beckon(run, t, 0, ev, true); flurry(run, t, ev); }
  // You land exactly where the double stands, or not at all.
  const canSwap = run => { const F = run.floor, t = F.twin; return swapping(F) && !stuck(F.stunt) && !whirled(F) && !(run.leap && run.leap.high) && dist(run, t) >= TWIN.near && clear(F, t, t, R - 1.5); };
  function swap(run, ev) {
    const F = run.floor, t = F.twin; push(F, t, R); if (!canSwap(run)) return; // a turning wall may have reached it since the last step
    if (run.leap) { t.want = true; return; } // in the air: it happens as you land
    const from = { x: run.x, y: run.y }, to = { x: t.x, y: t.y }; push(F, from, R); if (run.ride) { run.ride = null; F.cart.ready = false; }
    frame(run, 0, ev, true); run.x = to.x; run.y = to.y; run.stun = 0; run.posed = false; run.still = 0; run.grace = Math.max(run.grace, TWIN.grace); run.vented = true;
    if (F.cart && dist(F.cart, to) < 34) F.cart.ready = false; if (F.stunt) { if (F.stunt.id === 'cannon') F.stunt.ready = false; if (F.stunt.id === 'bath') F.stunt.vx = F.stunt.vy = 0; }
    Object.assign(t, from, { dir: run.dir, done: true, want: false, think: 0, met: [], left: Math.max(TWIN.after, Math.min(3, t.left)) }); run.stats.swaps++; if (run.hunted) run.stats.dares++;
    ev.push({ type: 'swap', from, to, hunted: run.hunted });
flurry(run, to, ev);
    beckon(run, t, 0, ev, true);
  }
  // Somebody has got hold of the double. It holds together a moment longer, and each of them falls for it once a press.
  function touch(run, g, ev) { const t = run.floor.twin; t.met.push(g); t.left = Math.min(t.left, TWIN.after); if (t.met.length === 1) { run.stats.fooled++; ev.push({ type: 'twinTouched', g, x: t.x, y: t.y }); } }
  // Who an owner in a rage runs at: the double, unless you are the one right in front of them.
  function mark(run, o, ev) { const t = run.floor.twin; if (!t || t.met.includes(o)) return run; if (dist(o, t) < 15) { touch(run, o, ev); o.pause = 0.8; return run; } return dist(o, run) < 40 && dist(o, run) < dist(o, t) ? run : t; }
  function twin(run, dt, ev) {
    const F = run.floor, t = F.twin; if (!t) return; if (t.want && !run.leap) { t.want = false; swap(run, ev); }
    if (F.train) for (let i = 0; i < F.train.n; i++) { const c = carAt(F, i), d = dist(c, t), a = d ? Math.atan2(t.y - c.y, t.x - c.x) : 0; if (d < 18.5) { t.x = c.x + Math.cos(a) * 18.5; t.y = c.y + Math.sin(a) * 18.5; } }
    push(F, t, R); beckon(run, t, dt, ev);
    for (const g of F.guards) if (!['patrol', 'sleep'].includes(g.mode) && g.dizzy <= 0 && dist(g, t) < 15 && !t.met.includes(g)) touch(run, g, ev);
    const q = F.traps && trapAt(F, t), S = F.traps, u = q && t.x - S.x - q.c * S.w, v = q && t.y - S.y - q.r * S.h, fell = !!q && trapState(F, q.c, q.r) === 'open' && u > 6 && u < S.w - 6 && v > 5 && v < S.h - 5;
    if (fell || (!t.want && (t.left -= dt) <= 0)) { F.twin = null; ev.push({ type: 'twinEnd', x: t.x, y: t.y, fell, done: t.done }); }
  }
  function usePower(run, ev) {
    const id = run.perk.move, F = run.floor; if (swapping(F)) return swap(run, ev); if (!id || run.power || run.nerve < 1 || run.leap || run.ride || stuck(F.stunt) || whirled(F)) return; const secs = MOVES[id].secs * (run.perk.far || 1) * HOOK.secs(run);
    run.nerve = 0; run.stun = 0; run.grace = Math.max(run.grace, 0.6); run.power = { id, left: secs, secs }; run.stats.moves++; ev.push({ type: 'power', id }); if (id === 'swap') standIn(run, secs, ev);
    if (id === 'bow') { const crowd = foes(F).filter(g => HOOK.alt(run, 'bow') || dist(g, run) < 190); for (const g of crowd) { g.dizzy = secs; g.tough = secs + 1; g.clap = true; g.dir = Math.atan2(run.y - g.y, run.x - g.x); } if (crowd.length) tip(run, 0.4 * Math.min(4, crowd.length), 'bow', ev); }
    if (id === 'tea') { const at = { x: run.x, y: run.y }; F.tea = { ...at, left: secs }; for (const g of foes(F)) if (dist(g, at) < 230) { g.tea = true; g.path = route(F, g, at); g.alert = 0; } }
    if (id === 'fade') for (const g of F.guards) { g.alert = 0; if (g.mode === 'chase') { g.mode = 'look'; g.busy = 0; g.wait = 1.6; g.path = []; } }
  }
  // Having a cup of tea: harmless until the pot is empty.
  function sip(F, g, dt) {
    if (!g.tea) return false; if (!F.tea) { g.tea = false; g.path = []; g.tough = 1; if (!g.thing) { g.mode = 'look'; g.busy = 0; g.wait = 1; g.alert = 0; } return false; }
    g.moving = 0; if (dist(g, F.tea) > 30 && g.path.length) { g.moving = 1; go(F, g, 150, dt); } else g.dir = Math.atan2(F.tea.y - g.y, F.tea.x - g.x); return true;
  }
  function powers(run, dt, ev) {
    const F = run.floor, p = run.power; if (F.tea && (F.tea.left -= dt) <= 0) F.tea = null; if (!p) return; p.left -= dt;
    if (p.id === 'glide') { run.grace = Math.max(run.grace, 0.3); const q = { x: run.x, y: run.y }; for (let i = 0; i < 3; i++) push(F, q, R); if (p.left <= 0 && dist(q, run) > 13 && p.left > -1.2) return; if (p.left <= 0) { run.x = q.x; run.y = q.y; } } // don't come down on a wardrobe
    if (p.id === 'zoom' || p.id === 'glide' && HOOK.alt(run, 'glide')) { run.grace = Math.max(run.grace, 0.12); for (const g of foes(F)) if (dist(g, run) < 26 && g.dizzy <= 0) { if (g.mode !== 'patrol') { run.stats.bonks++; run.stats.fooled++; } g.dizzy = 2.6; g.tough = 4; ev.push({ type: 'bonk', g, x: g.x, y: g.y, bowl: true }); } }
    if (p.id === 'fade') run.lit = 0;
    if (p.left <= 0) { run.power = null; ev.push({ type: 'powerEnd', id: p.id }); }
  }
  // How far loot will jump. Nothing that wakes somebody up is grabbed from a distance.
  const reach = (run, l) => { const near = has(run, 'gloves') ? HOOK.better(run, 'gloves') ? 48 : 38 : 21; return l.tug ? 130 : l.treasure || l.prize || l.big ? near : doing(run, 'light') ? HOOK.alt(run, 'light') ? 115 : 66 : doing(run, 'glide') && !HOOK.alt(run, 'glide') ? 44 : near; };

  // Running flat out in one direction builds stride: a little more speed, and enough of it to leap furniture.
  const LOW = b => !['pillar', 'safe', 'castle', 'pool'].includes(b.look) && !b.high;
  function stride(run, m, dt) {
    const turn = Math.abs(angDiff(run.dir, run.head)); run.head += angDiff(run.dir, run.head) * Math.min(1, dt * 5);
    if (m < 0.85) run.stride = Math.max(0, run.stride - dt * 5); else if (turn > 0.8) run.stride *= Math.max(0, 1 - dt * 7); else run.stride = Math.min(1, run.stride + dt / T.stride.secs * (1 - Math.min(0.5, burden(run) * 0.02)));
  }
  // Where a leap over block b would land, or null if there is no room, or it is not head on.
  function landing(F, run, b) {
    const c = Math.cos(run.dir), s = Math.sin(run.dir), side = Math.abs(c) > Math.abs(s); if (Math.max(Math.abs(c), Math.abs(s)) < 0.86 || (side ? b.w : b.h) > T.leap.deep) return null;
    const to = side ? { x: c > 0 ? b.x + b.w + R + 3 : b.x - R - 3, y: run.y } : { x: run.x, y: s > 0 ? b.y + b.h + R + 3 : b.y - R - 3 }, q = { ...to }; push(F, q, R); return dist(q, to) < 2 ? to : null;
  }
  // Where the thief would leap if they keep running this way: from a, over the furniture, to b. Null when no leap would happen.
  // It plays the next moments forward with the same rules as the run itself, so it knows about stride still building or being lost in a turn.
  const canLeap = (run, m) => m >= 0.85 && run.stride >= T.leap.need && run.rest <= 0 && (burden(run) <= T.leap.w || has(run, 'springs'));
  const rate = (run, m) => T.speed * (run.floor.fast || 1) * speed(run) * (1 + T.stride.gain * run.stride) * m * (run.hunted && has(run, 'skates') ? 1.14 : 1) * (doing(run, 'zoom') ? 1.65 : 1);
  function leapAhead(run, far = 66) {
    const m = run.moving; if (run.over || run.leap || run.ride || run.stun > 0 || run.gone || m < 0.85 || doing(run, 'glide') || (burden(run) > T.leap.w && !has(run, 'springs'))) return null;
    const F = run.floor, c = Math.cos(run.dir), s = Math.sin(run.dir), q = { ...run }, dt = 1 / 60; if (Math.max(Math.abs(c), Math.abs(s)) < 0.86) return null;
    for (let gone = 0; gone < far;) {
      stride(q, m, dt); q.rest -= dt; const v = rate(q, m) * dt, p = { x: q.x + c * (v + 3), y: q.y + s * (v + 3) }; q.x += c * v; q.y += s * v; gone += v; if (!clear({ blocks: [], walls: F.walls }, p, p, R)) return null;
      const b = F.blocks.find(b => LOW(b) && hits(p, p, b, R - 0.5)), to = b && canLeap(q, m) && landing(F, q, b); if (to) return { a: { x: q.x, y: q.y }, b: to }; if (F.blocks.some(b => hits(q, q, b, R))) return null;
    }
    return null;
  }
  function leap(run, dt, ev, m) {
    const F = run.floor, J = run.leap; run.rest -= dt;
    if (J) { J.t = Math.min(1, J.t + dt / (J.secs || T.leap.secs)); run.x = J.a.x + (J.b.x - J.a.x) * J.t; run.y = J.a.y + (J.b.y - J.a.y) * J.t; run.grace = Math.max(run.grace, 0.04); if (J.t >= 1) { run.leap = null; run.rest = 0.5; ev.push({ type: 'land', shot: !!J.high }); if (!has(run, 'springs')) { noise2(run, run, 95, ev, 'leap'); crack(run, ev, CAKE.leap); } } return; }
    if (!canLeap(run, m)) return;
    const at = { x: run.x + Math.cos(run.dir) * 3, y: run.y + Math.sin(run.dir) * 3 }, b = F.blocks.find(b => LOW(b) && hits(at, at, b, R - 0.5)), to = b && landing(F, run, b); if (!to) return;
    run.leap = { t: 0, a: { x: run.x, y: run.y }, b: to }; run.stats.leaps++; ev.push({ type: 'leap', hunted: run.hunted }); if (run.hunted) run.stats.dares++; if (run.hunted && !F.leapt) { F.leapt = true; tip(run, 0.5, 'leap', ev); }
  }
  // The very first scene of the game: the treasure is already in the bag and its owner is right behind you.
  function midway(run) {
    const F = run.floor, o = F.owner, i = F.loot.findIndex(l => l.treasure), l = F.loot[i]; F.loot.splice(i, 1); run.load = [{ ...l, used: true }]; F.taken = 1; F.open = F.alarm = true; F.guards = [];
    Object.assign(run, { x: l.x, y: l.y - 34, dir: -Math.PI / 2, head: -Math.PI / 2, stride: 1, grace: 0.6, cold: true }); Object.assign(o, { x: l.x, y: l.y + 52, dir: -Math.PI / 2, mode: 'wake', wait: 0.55, shout: 0.2, lag: 0 }); o.run *= 0.86; o.shout0 = 0; run.stats.woken++;
  }

  // input: { x, y } each -1..1, length at most 1; toss, trick: true for one step
  function step(run, input, dt) {
    const ev = []; if (run.over || run.atStairs) return ev;
    const F = run.floor, L = LOCATIONS[run.loc], m = (run.stun -= dt) > 0 ? 0 : Math.min(1, Math.hypot(input.x, input.y));
    run.time += dt; F.t += dt; run.grace -= dt; tune(run, F.t - dt, ev); if (F.turn) { const was = F.turning; turnWalls(F); if (F.turning && !was) ev.push({ type: 'turn' }); }
    if (input.power) usePower(run, ev); if (plug(run.loc).early) plug(run.loc).early(run, input, dt, ev);
    if (run.ride) cart(run, m, dt, ev);
    else if (doing(run, 'glide')) { if (m > 0.08) run.dir += angDiff(Math.atan2(input.y, input.x), run.dir) * Math.min(1, dt * 14); run.stride = 1; run.x = Math.max(R, Math.min(W - R, run.x + Math.cos(run.dir) * 330 * dt)); run.y = Math.max(R, Math.min(H - R, run.y + Math.sin(run.dir) * 330 * dt)); }
    else if (m > 0.08 && !run.leap) { run.dir = Math.atan2(input.y, input.x); stride(run, m, dt); const v = rate(run, m); run.x += Math.cos(run.dir) * v * dt; run.y += Math.sin(run.dir) * v * dt; }
    else if (!run.leap) run.stride = Math.max(0, run.stride - dt * 5);
    if (run.ride || doing(run, 'glide')) run.belt = false; else if (!run.leap) { const free = { x: run.x, y: run.y }; leap(run, dt, ev, m); if (!run.leap) { belts(run, dt); deck(run, dt, ev); vents(run, ev); train(run, dt, ev); push(F, run, R); if (dist(run, free) > T.speed * 0.5 * dt) run.stride = Math.max(0, run.stride - dt * 6); } } else leap(run, dt, ev, m);
    run.moving = run.ride ? 1 : m > 0.08 ? m : 0; board(run, ev); run.tile = onTile(F, run);
    const want = run.ride ? 120 : run.moving && !HOOK.tiptoe(run, m) ? (run.cover ? 0.3 : 1) * Math.min(T.noiseCap, noise(run) * (F.creak ?? 1) * (run.tile ? L.tiles : L.quiet) * (plug(run.loc).loud ? plug(run.loc).loud(run) : 1) * (F.tune ? hushed(F) ? T.tune.loud : T.tune.soft : 1) * (1 - 0.55 * Math.abs(leanAt(F))) * (run.trick && run.trick.id === 'wrap' && run.trick.left > 0 ? 0.2 : 1)) * Math.pow(m, 1.8) : 0; run.ring += (want - run.ring) * Math.min(1, dt * 9);
    powers(run, dt, ev); pose(run, dt, ev, input.toss); laser(run, dt, ev); traps(run, dt, ev); safe(run, dt, ev); panel(run, dt, ev); folk(run, dt, ev); lights(run, dt, ev); stunts(run, dt, ev); lifted(run, dt, ev); frame(run, dt, ev, input.toss);
    run.calm -= dt; if (lit(F, run) && !hid(run) && !run.power && run.grace <= 0 && run.calm <= 0) run.lit += dt / T.lit; else run.lit = Math.max(0, run.lit - dt * 1.5);
    if (run.lit >= 1) { run.lit = 0; run.calm = 2; run.stats.lit++; ev.push({ type: 'lit' }); F.guards.slice().sort((a, b) => dist(a, run) - dist(b, run)).slice(0, 2).forEach(g => hear(F, g, run, ev, 'light')); }
    for (const l of F.loot) if (l.cool > 0) l.cool -= dt;
    const foe = input.toss && [...F.guards, ...(F.owner ? [F.owner] : []), ...F.mob].filter(g => g.mode === 'chase' && g.tough <= 0 && dist(g, run) < 150 && clear(F, run, g)).sort((a, b) => dist(a, run) - dist(b, run))[0];
    if (foe && run.banana) { run.banana = false; foe.dizzy = 2.4; foe.tough = 5; run.stats.fooled++; run.stats.bonks++; ev.push({ type: 'bonk', g: foe, x: foe.x, y: foe.y, banana: true }); }
    else if (input.toss && law(run).grip) { if (run.load.length) ev.push({ type: 'grip' }); }
    else if (foe && tall(run.load.at(-1))) hurl(run, foe, ev);
    else if (input.toss && run.load.length && run.load.at(-1).kind !== 'coins') {
      // Being chased: the throw goes at whoever is nearest. Otherwise it lands a short way ahead.
      const it = run.load.pop();
      let to = foe ? { x: foe.x, y: foe.y } : { x: run.x + Math.cos(run.dir) * 78, y: run.y + Math.sin(run.dir) * 78 }; push(F, to, 10);
      if (foe && (foe.solid || foe.type === 'chief')) { foe.tough = 1.2; ev.push({ type: 'shrug', g: foe, x: foe.x, y: foe.y }); } // too big to knock over with loot
      else if (foe) { foe.dizzy = 1.8 + (run.perk.stun || 0); foe.tough = 5; run.stats.fooled++; run.stats.bonks++; ev.push({ type: 'bonk', g: foe, x: foe.x, y: foe.y }); }
      if (it.kind === 'china') { ev.push({ type: 'smash', x: to.x, y: to.y, china: true }); noise2(run, to, 200, ev, 'throw'); }
      else F.loot.push({ ...it, x: to.x, y: to.y, on: false, from: { x: run.x, y: run.y }, cool: 0.7, ...(it.kind === 'penguin' ? { act: 6, dir: run.dir } : it.kind === 'clock' ? { act: 5 } : it.kind === 'jelly' ? { bounce: 3 } : {}) }); if (['penguin', 'clock'].includes(it.kind)) run.stats.toys++; ev.push({ type: 'throw', x: to.x, y: to.y, v: it.v });
      for (const g of F.guards) if (g.dizzy <= 0 && dist(g, to) < (it.kind === 'parrot' ? 230 : 125) * (F.echo || 1)) { if (g.mode === 'chase' && !sees(F, g, run)) g.mode = 'look'; hear(F, g, to, ev, 'throw'); if (g.why === 'throw' && g.mode === 'look') run.stats.fooled++; }
    }
    for (let i = F.loot.length - 1; i >= 0; i--) { const l = F.loot[i]; if (!(l.cool > 0) && dist(l, run) < reach(run, l)) { F.loot.splice(i, 1); l.act = l.bounce = 0; if (doing(run, 'light') && !l.used && l.w > 1) l.w = Math.ceil(l.w / 2); run.load.push(l); if (plug(run.loc).took) plug(run.loc).took(run, l, ev); if (l.big && !F.called) { F.called = true; F.open = false; F.ride = T.ride[F.loc]; ev.push({ type: 'called' }); } if (l.wired) { l.wired = false; F.laser = { y: Math.min(H, run.y + T.sweep.gap), from: Math.min(H, run.y + T.sweep.gap), v: T.sweep.v, wait: T.sweep.wait, on: false, hit: false }; F.alarm = true; ev.push({ type: 'armed' }); } if (l.storm) { l.storm = false; F.storm = F.alarm = true; ev.push({ type: 'storm' }); noise2(run, run, 600, ev, 'crash'); } if (l.encore) { l.encore = false; F.alarm = true; F.traps.beat = 1.15; F.traps.warn = 0.6; ev.push({ type: 'encore' }); noise2(run, run, 600, ev, 'crash'); } if (l.ride) { l.ride = false; F.alarm = true; ev.push({ type: 'whistle' }); noise2(run, run, 600, ev, 'whistle'); } if (!l.used) { l.w += law(run).add || 0; F.taken++; brave(run, l.treasure || l.prize ? 0.2 : 0.1, ev); } l.used = true; ev.push({ type: 'take', item: l }); if (l.bag && okGift(l.bag.gift) && !l.met) { l.met = true; ev.push({ type: 'gift', id: l.bag.gift, bag: l.bag, spare: surprise(run) !== l.bag }); } if (F.taken >= (F.need || T.need) && !F.open && F.ride <= 0) { F.open = true; ev.push({ type: 'open' }); } } }
    if (input.trick) useTrick(run, ev); tricks(run, dt, ev); twin(run, dt, ev);
    sway(run, dt, ev); trouble(run, dt, ev); gifts(run, dt, ev); pressure(run, ev);
    if (F.ride > 0 && (F.ride -= dt) <= 0) { F.open = true; ev.push({ type: 'arrived' }); } cameras(run, dt, ev); rival(run, dt, ev); boss(run, dt, ev);
    for (const o of F.owner ? [F.owner, ...F.mob] : F.mob) { owner(run, o, dt, ev); if (run.over) { ev.push({ type: 'caught', g: o }); return ev; } }
    for (const g of F.guards) { guard(run, g, dt, ev); if (run.over) { ev.push({ type: 'caught', g }); return ev; } }
    for (const g of F.guards) if (g.mode === 'sleep') g.slept = true; else if (g.slept) { g.slept = false; run.stats.stirred++; } // a dozing guard, however it was woken
    run.hunted = F.guards.some(g => g.mode === 'chase') || !!(F.owner && F.owner.mode === 'chase') || F.mob.some(o => o.mode === 'chase');
    if (HOOK.after) HOOK.after(run, dt, ev); if (plug(run.loc).after) plug(run.loc).after(run, dt, ev); if (run.hunted) { run.chasing = (run.chasing || 0) + dt; run.stats.chase = Math.max(run.stats.chase, run.chasing); run.stats.crowd = Math.max(run.stats.crowd, foes(F).filter(o => o.mode === 'chase').length); } else run.chasing = 0; // for the Museum of Mistakes
    if (F.open && !run.leap && !(doing(run, 'glide') && run.y > 40) && Math.abs(run.x - F.stairs.x) < 19 && run.y < F.stairs.y + 19) { if (run.past && !(m > 0.3 && input.y < -0.5 * m)) return ev; run.past = false; run.ajar = { alert: run.alert, unseen: run.unseen, quiet: run.quiet, nerve: run.nerve, power: run.power, stats: { ...run.stats }, load: run.load.map(i => i.kind === 'coins' ? { ...i } : i) }; if (run.hunted) { run.stats.dares++; tip(run, 1, 'escape', ev); } remember(run, ev); run.atStairs = true; run.power = null; ev.push({ type: 'stairs' }); } else if (run.past && m > 0.08 && (Math.abs(run.x - F.stairs.x) > 24 || run.y > F.stairs.y + 24)) run.past = false;
    return ev;
  }
  // Back down again, after walking into the stairs by accident. Everything reaching them changed is undone, so it can be earned once only, and nothing else has moved. What was left behind up there stays behind.
  // You are still on the bottom step: past keeps the stairs from taking you again until you have walked clear of them, or push on up. A rolling ship can't slide you into them.
  function back(run) { const D = run.atStairs && run.ajar; if (!D) return false; const load = D.load.filter(i => i.kind === 'coins' || run.load.includes(i)); Object.assign(run, D, { load, stats: { ...D.stats, ditched: run.stats.ditched }, atStairs: false, past: true, ajar: null });
    // The owner's treasure left on the stairs: nobody has it any more, so they go back to sleep, as when they get it back.
    const F = run.floor, all = F.owner ? [F.owner, ...F.mob] : F.mob, lost = D.load.filter(i => i.treasure && !i.away && !load.includes(i)).map(i => i.kind); if (all.some(o => lost.includes(o.thing))) { for (const o of all) if (lost.includes(o.thing) || o === F.owner || !o.thing) { o.mode = 'sleep'; o.moving = 0; } if (all.every(o => o.mode === 'sleep')) F.alarm = false; }
    return true;
  }

  // How a run was won. Three ways to be good at it, each with its own record.
  const STYLES = {
    ghost: { name: 'Ghost', text: 'Nobody chased you and nobody woke up' },
    trickster: { name: 'Trickster', text: 'You fooled, flattened or robbed five people' },
    daredevil: { name: 'Daredevil', text: 'Three close shaves, leaps or escapes in the middle of a chase' }
  }, STYLE = 100, MARKS = [1, 3, 8];
  // Nobody chased, nobody woke. The pursuers on a top floor aren't counted in the stats, so its boss is asked instead.
  const quiet = r => !r.stats.chased && !r.stats.woken && !(r.floor && r.floor.boss && r.floor.boss.mode !== 'sleep');
  function styleOf(run) {
    const k = run.stats; if (robbed(run) < 2 || !run.load.some(i => i.kind !== 'coins')) return null; if (quiet(run)) return 'ghost';
    const trick = (k.fooled + k.posed + k.pockets + k.swept + k.toys + k.jewels) / 5, dare = (k.shaves + k.dares) / 3; return Math.max(trick, dare) < 1 ? null : trick > dare ? 'trickster' : 'daredevil';
  }
  // Tomorrow's front page, made only from things that really happened.
  const WHO = { magpie: 'Masked Magpie', velvet: 'Elegant Stranger', pocket: 'Very Small Burglar', dapper: 'Well-Dressed Gent', biscuit: 'Extremely Bad Dog', nan: 'Local Pensioner', flourish: 'Vanishing Show-off' }, AT = { hotel: 'Hotel', museum: 'Museum', factory: 'Toy Factory', ship: 'Cruise Ship', theatre: 'Theatre' };
  const THING = { sandwich: 'Second-Oldest Sandwich', bust: 'Bust of Nobody', unseen: 'Invisible Vase', yoyo: 'Left-Handed Yo-Yo', squeaker: 'Squeakiest Toy', ted: 'Bear with Opinions', iceberg: 'Small Piece of Iceberg', bottle: 'Message in a Bottle', lifebelt: 'Concrete Lifebelt', sequins: 'Brightest Jacket', hindhorse: 'Back End of a Horse', oldbag: 'Very Old Bag', shoe: 'Golden Horseshoe', slipper: 'Diamond Slipper', wand: 'Magic Wand', star: 'Golden Star', ruby: 'Ruby Heart', cheese: 'Giant Cheese', tiara: 'Singer’s Tiara', teapot: 'Silver Teapot', mask: 'Golden Mask', egg: 'Dinosaur Egg', sword: 'Jewelled Sword', honey: 'Teddy’s Honey', key: 'Golden Key', plug: 'Golden Bath Plug', compass: 'Captain’s Compass', goblet: 'Cursed Goblet', fish: 'Golden Fish', crown: 'King’s Crown', horse: 'Golden Horse', comet: 'Crystal Comet', robot: 'Golden Robot', anchor: 'Golden Anchor', diamond: 'Midnight Diamond', skull: 'Priceless Dinosaur Skull', musicbox: 'Music Box', pearl: 'Giant Pearl', piano: 'Toy Piano', portrait: 'Dreadful Portrait', cake: 'Wedding Cake', parrot: 'Shouting Parrot', china: 'Best China', jelly: 'Enormous Jelly', balloons: 'Bunch of Balloons', penguin: 'Clockwork Penguin', clock: 'Alarm Clock', candlestick: 'Silver Candlestick', pinball: 'Golden Pinball', bone: 'Golden Bone', gateau: 'Night Shift’s Cake', tooth: 'Giant’s Gold Tooth', skate: 'Golden Skate', cup: 'Lookalike Cup' };
  const SEEN = { panto: 'Panto Horse', ballerina: 'Ballerina', magician: 'Magician', chef: 'Chef', singer: 'Opera Singer', butler: 'Butler', mummy: 'Mummy', rex: 'Dinosaur', knight: 'Suit of Armour', bear: 'Giant Teddy', jack: 'Jack-in-the-Box', duck: 'Rubber Duck', captain: 'Captain', pirate: 'Ghost Pirate', walrus: 'Walrus', king: 'Sleepy King' };
  const TALE = { bath: 'Guest in Runaway Bath ‘Did Not Order This’', armour: 'Nine Suits of Armour Fall Over. One Thief Blamed', balloon: 'Balloon Dog Attacks Night Shift', cannon: 'Ship’s Cannon Fires Wrong Thing Again', hook: 'Hook Steals the Show at Theatre', pinball: 'Burglar Gets High Score', puppies: 'Seven Puppies Refuse to Give Evidence', party: 'Night Shift Loses Cake, Weeps', giant: 'Giant Slaps Own Quilt All Night', ice: 'Guards Go Skating, Hit Every Wall', contest: 'Burglar Comes Second in Burglar Lookalike Contest' }; // the live surprises, when they really caught somebody
  function headline(run, how, who, r) {
    const k = run.stats, W0 = WHO[who] || 'Burglar', at = AT[run.loc], load = run.load.filter(i => i.kind !== 'coins'), best = load.filter(i => THING[i.kind]).sort((a, b) => b.v - a.v)[0], thing = best && THING[best.kind], out = how === 'banked', o = run.floor.owner && run.floor.owner.mode === 'chase' && SEEN[run.floor.owner.id], L = [];
    if (!out) {
      if (o) L.push(`${o} Sits on Burglar until Police Arrive`, `‘Nobody Robs Me,’ Says ${o}`); if (thing) L.push(`${W0} Caught Holding ${thing}`, `‘It’s Not Mine,’ Says ${W0}, Clutching ${thing}`); if (weight(load) > 20) L.push(`${W0} Defeated by Own Luggage`);
      if (!L.length) L.push(`${at} Guard Catches ${W0}, Asks for Rise`, `${W0} Trips at Final Hurdle`); 
    } else {
      if (!load.length) L.push(`${W0} Breaks into ${at}, Takes Nothing`, `${at} ‘a Bit Offended’ after Burglar Leaves Empty-Handed`);
      else {
        if (thing) L.push(`${W0} Makes Off with ${thing}`, /’s |est |^(Last|Most) /.test(thing) ? `Missing: ${thing}` : `Have You Seen This ${thing}?`); if (load.some(i => i.kind === 'piano' || i.kind === 'parrot')) L.push(`${at} Guards ‘Definitely Heard Something’`); if (load.length > 9) L.push(`${at} Reopens with No Furniture Left to Steal`);
        if (TALE[run.tale]) L.push(TALE[run.tale]); if (plug(run.loc).news) L.push(...plug(run.loc).news(run, how)); if (plug(run.loc).lines) L.push(...plug(run.loc).lines(run, k)); if (k.swaps) L.push(k.fooled ? `Guard Arrests Playing Card, ‘It Looked Just Like Them’` : `${at} Thief Vanishes, Takes a Bow`, `${at} Thief in Two Places at Once`); if (k.toys > 1) L.push(`Guards Spend Night Chasing Toys Round ${at}`); if (k.hid) L.push(`Night Tour of ${at} Ends with One Extra Tourist`); if (k.wrapped) L.push('Guards Wave Through ‘Lovely Big Present’'); if (k.conga) L.push('Guards Join Conga Line, Lose Burglar'); if (k.rides > 1) L.push(`Runaway Trolley Seen Doing Forty in ${at}`); if (k.darks) L.push(`${at} Blames Robbery on ‘Dodgy Light Switch’`); if (k.screams) L.push(`Sleepwalker’s Scream Heard in France`); if (k.posed > 1 && !k.wrapped) L.push(`New ${at} Statue ‘Looked a Lot Like Burglar’`); if (k.hung) L.push(`Eyes of New ${at} Portrait ‘Follow You Round Room’`); if (k.popped) L.push('Guard Arrests Burglar Made of Paper'); if (k.pongs) L.push('Guards Blame Each Other for Smell of Fish'); if (k.squeaks > 1) L.push(`${at} Guards Hunt Giant Mouse`); if (load.some(i => i.kind === 'cake')) L.push(`Wedding Goes Ahead without Cake`); if (k.tiers) L.push(`Icing Found All Over ${at}. Guards ‘Slipping’`); if (k.ditched) L.push(`Burglar Leaves Loot on Stairs, Blames Knees`); if (k.pockets > 2) L.push(`${at} Guards Cannot Find Their Wallets`); if (k.acted > 1) L.push('Understudy Arrested, Gets Rave Reviews'); if (run.loc === 'theatre' && isTop(run.f)) L.push(`${W0} Steals Show, Then Ruby`); if (run.loc === 'theatre' && k.swept) L.push('Guards Vanish through Trapdoor, Audience Cheers'); if (run.loc === 'ship' && k.swept > 1) L.push('Guards Flattened by Barrels. Again'); if (k.dares > 2) L.push(`Burglar Clears Sofa ‘Like a Horse’, Say Guards`);
        if (quiet(run)) L.push(`${at} Robbed. Nobody Noticed until Breakfast`); if (isTop(run.f)) L.push(`${W0} Empties ${at} from Top to Bottom`); if (!L.length) L.push(`${W0} Slips out of ${at} with Full Bag`, `${at} Robbed by ${W0}`);
      }
    }
    return L[Math.floor(r() * L.length)];
  }

  const homed = (r, how) => how === 'banked', took = r => r.load.filter(i => i.kind !== 'coins').length, had = (r, k) => r.load.some(i => i.kind === k);
  // Inspector Barnaby, under the headline. [what must be true, the words]. When nothing special happened he speaks for himself, and he slowly loses his calm
  // as the player's runs add up: sure of himself, then cross, then impressed, then obsessed.
  const clean = (r, h) => homed(r, h) && quiet(r) && took(r);
  const BARNABY = [
    [clean, 'Inspector Barnaby suspects a breeze.'], [clean, '‘Nothing happened here,’ says Inspector Barnaby, beside an empty shelf.'], [(r, h, w) => homed(r, h) && w === 'nan', 'Inspector Barnaby rules out a mastermind. He suspects an unusually organised pensioner.'], [(r, h, w) => homed(r, h) && w === 'biscuit', 'Inspector Barnaby questioned a dog and has no further questions.'],
    [(r, h, w) => homed(r, h) && w === 'flourish', 'Inspector Barnaby picked a card. It was his own warrant card.'], [r => r.stats.swaps, 'Inspector Barnaby arrested one of them. It was the other one.'],
    [r => r.stats.woken, '‘The witness was asleep for the important part,’ says Inspector Barnaby.'], [r => r.stats.posed, 'Inspector Barnaby admired a new statue and now cannot find it.'], [r => r.stats.rides, 'Inspector Barnaby wants a word with whoever oils the trolleys.'], [r => r.stats.darks, '‘It was dark,’ explains Inspector Barnaby.'],
    [r => r.stats.pockets > 1, 'Inspector Barnaby advises guards to button their pockets.'], [r => r.stats.conga, 'Inspector Barnaby has ruled out nobody in the conga line.'], [r => r.stats.wrapped, 'Inspector Barnaby asks who the big present was for.'], [r => r.stats.ditched, 'Loot found on the stairs. Inspector Barnaby suspects a very tired thief.'], [r => r.stats.toys, 'Inspector Barnaby has arrested a toy. It isn’t talking.'],
    [(r, h) => homed(r, h) && r.load.some(i => i.bag && i.bag.chain.length > 1), 'Inspector Barnaby calls the twice-stolen bag ‘self-correcting’.'], [(r, h) => homed(r, h) && isTop(r.f), 'Inspector Barnaby has checked all ten floors. ‘Very tidy,’ he reports.'], [(r, h) => homed(r, h) && !took(r), '‘Nothing is missing,’ says Inspector Barnaby. ‘Exactly what a thief would want.’'], [(r, h) => h === 'caught' && took(r), 'Inspector Barnaby has the bag surrounded.'], [(r, h) => h === 'caught', '‘All part of the plan,’ says Inspector Barnaby, who was at lunch.']
  ], MOODS = [
    ['‘I’ll have this solved by teatime,’ says Inspector Barnaby.', 'Inspector Barnaby announces a breakthrough and won’t say what it is.', '‘A simple case,’ says Inspector Barnaby.'], ['‘I am perfectly calm,’ shouts Inspector Barnaby.', 'Inspector Barnaby asks readers to stop calling it impressive.', 'It is now well past teatime, Inspector Barnaby confirms.'],
    ['‘Lovely work,’ says Inspector Barnaby. ‘I mean, terrible.’', 'Inspector Barnaby would like an autograph, as evidence.', '‘You have to admire the footwork,’ says Inspector Barnaby, to nobody.'], ['Inspector Barnaby’s theory now includes the moon.', 'Inspector Barnaby has run out of string for his map.', '‘It’s all connected,’ says Inspector Barnaby, pointing at a sandwich.', 'Inspector Barnaby has named his cat after the case.', '‘We are close,’ says Inspector Barnaby, who has been close for weeks.', 'Inspector Barnaby now takes his magnifying glass on holiday.', 'Inspector Barnaby asks the thief to slow down. He is out of notebooks.', '‘Get some sleep,’ Inspector Barnaby tells his own reflection.']
  ], moodOf = runs => runs < 8 ? 0 : runs < 20 ? 1 : runs < 40 ? 2 : 3;
  function barnaby(run, how, who, runs, recent, r) {
    const fresh = l => { const f = l.filter(x => !recent.includes(x)); return f.length ? f : l; }, facts = BARNABY.filter(([when]) => when(run, how, who)).map(b => b[1]), mood = MOODS[moodOf(runs)], L = fresh(how === 'caught' ? facts : facts.some(x => !recent.includes(x)) && r() < 0.7 ? facts : mood);
    return L[Math.floor(r() * L.length)];
  }
  // One line in the hideout about the run that just ended. Every line has a test for what it claims: [who says it, or any; is it their own run; what must be true; the words].
  // R is the thief who did the run.
  const TALK = [
    ['velvet', 0, r => r.stats.rides, 'I heard about the trolley, R. I heard the trolley, in fact.'], ['nan', 0, r => r.stats.rides, 'In my day we carried it, R. No trolleys.'], ['biscuit', 1, r => r.stats.rides, 'Woof! (Trolley. Best day.)'], ['any', 1, r => r.stats.rides, 'That trolley had one good wheel. I never found it.'],
    ['dapper', 1, r => r.stats.posed, 'I posed. They walked past. Finally, some respect for art.'], ['magpie', 0, r => r.stats.posed, 'You stood still, R? On purpose?'], ['any', 1, r => r.stats.posed, 'Stood on a plinth. Nobody even asked who the artist was.'],
    ['nan', 0, r => r.stats.woken, 'You woke somebody up, R. Rude.'], ['pocket', 1, r => r.stats.woken, 'How was I meant to know they were a light sleeper?'], ['velvet', 1, r => r.stats.woken, 'I woke someone. We won’t discuss it.'],
    ['magpie', 1, r => r.stats.pockets > 1, 'Guards keep the loveliest things in their pockets.'], ['dapper', 0, r => r.stats.pockets, 'Picking pockets, R? At least you warmed your hands.'],
    ['velvet', 0, r => r.stats.coughs, 'In the quiet bit, R. They heard you in the quiet bit.'], ['dapper', 0, r => r.stats.falls, 'A trapdoor, R? Classic slapstick.'], ['any', 1, r => r.stats.falls, 'The stage has holes in it. Somebody should write to them.'], ['dapper', 1, r => r.stats.acted, 'I acted. The guards believed me. My mother never did.'],
    ['any', 1, r => r.stats.conga, 'They’re very friendly at that party. Good conga.'], ['nan', 0, r => r.stats.conga, 'I hear you joined a conga, R. How are your hips?'], ['any', 1, r => r.stats.wrapped, 'I’ve been gift-wrapped before, but never at work.'], ['any', 1, r => r.stats.hid, 'I joined a tour to hide. I learned quite a lot.'], ['pocket', 0, r => r.stats.darks, 'You turned the lights off, R? I walked into a door, and I wasn’t even there.'],
    ['biscuit', 0, r => r.stats.toys, 'Woof? (Did you bring the toys back?)'], ['any', 0, r => r.stats.ditched, 'You left something on the stairs, R. I’d have gone back.'], ['pocket', 1, r => r.stats.ditched, 'I put something down. On purpose. I feel ill.'], ['magpie', 1, r => r.stats.ditched, 'I left one behind. I can still see it.'],
    ['any', 0, (r, h) => homed(r, h) && had(r, 'piano'), 'You brought a piano home, R. Who plays?'], ['nan', 1, (r, h) => homed(r, h) && had(r, 'china'), 'Lovely cups. We’ll keep those for visitors.'], ['any', 1, (r, h) => homed(r, h) && had(r, 'balloons'), 'Yes, I took the balloons. They were right there.'], ['any', 1, (r, h) => homed(r, h) && had(r, 'parrot'), 'I stole a parrot. It has told everyone.'],
    ['nan', 0, r => r.stats.tiers, 'There’s icing on your collar, R. And your boots.'], ['any', 1, r => r.stats.tiers > 1, 'It was a much taller cake when I found it.'],
    ['flourish', 1, r => r.stats.swaps && r.stats.fooled, 'They grabbed me. It wasn’t me. I’d like that on a poster.'], ['flourish', 1, r => r.stats.swaps > 1, 'I swapped twice. Some of them clapped. In my head.'], ['nan', 0, r => r.stats.swaps, 'Two of you, R? One’s plenty, dear.'], ['dapper', 0, r => r.stats.swaps, 'A stand-in, R? I always do my own stunts.'],
    ['flourish', 0, r => r.stats.rides, 'You made an entrance on a trolley, R. I’m furious.'], ['flourish', 1, r => r.stats.woken, 'I woke somebody up. An audience, at last.'], ['flourish', 0, r => r.stats.woken, 'You woke them and then left, R? Always finish the act.'], ['flourish', 1, r => r.stats.falls, 'I meant to use the trapdoor. Tell everyone.'],
    ['any', 1, r => r.stats.hung, 'I hid behind a portrait. They said the eyes were its best bit.'],
    ['any', 1, r => r.stats.popped, 'A paper me jumped out of that bag. The guard arrested it.'], ['nan', 0, r => r.stats.pongs, 'You smell of fish, R. Coat on the line, please.'], ['any', 1, r => r.stats.pongs, 'It was the bag that smelled. Not me. The bag.'], ['any', 1, r => r.stats.squeaks, 'The bag squeaked. I told the guard it was my knees.'],
    ['any', 0, r => r.stats.chased > 3, 'That was a lot of chasing, R. Did you introduce yourself?'], ['velvet', 0, (r, h) => homed(r, h) && quiet(r) && took(r), 'Nobody chased you, R. I’m almost proud.'], ['velvet', 1, (r, h) => homed(r, h) && quiet(r) && took(r), 'Nobody chased me. Nobody woke. Lovely evening.'],
    ['any', 1, r => r.vane, 'Lord Vane sent a thank-you note. It’s longer than the robbery.'], ['nan', 0, r => r.vane, 'That Lord Vane wants a hobby, R. A normal one.'], ['magpie', 0, r => r.vane, 'He’ll put it in a cabinet, R. We could visit it. At night.'],
    ['any', 1, r => r.smoked, 'Then I threw the smoke bomb and left. I do like an exit.'], ['any', 1, r => r.stats.leaps > 3, 'I jumped over all of it. Who puts furniture there?'], ['pocket', 0, (r, h) => homed(r, h) && weight(r.load) > 18, 'That’s a heavy bag, R. Can I sit in it?'],
    // These can always be said, whatever happened.
    ['any', 0, () => true, 'Inspector Barnaby’s in the paper again, R. So are you.'], ['any', 0, (r, h) => h === 'caught', 'Caught on floor F, R? The kettle’s on.'], ['any', 1, (r, h) => h === 'caught', 'Floor F. I was that close. Again?'], ['any', 0, (r, h) => h === 'caught' && took(r), 'Your bag’s still on floor F, R. Bags get lonely.'],
    ['any', 0, (r, h) => homed(r, h) && took(r), 'Out from floor F, R. What’s on the one above?'], ['any', 1, (r, h) => homed(r, h) && took(r) && !isTop(r.f), 'Floor F was fine. I keep thinking about the next one.'], ['any', 1, (r, h) => homed(r, h) && isTop(r.f), 'There are no more floors. I did check.'], ['any', 0, (r, h) => homed(r, h) && !took(r), 'You came home with nothing, R? Not even a teaspoon?'], ['any', 1, (r, h) => homed(r, h) && !took(r), 'I was just looking round.'],
    ['any', 0, () => true, 'Barnaby asked me about you, R. I said nothing. He wrote that down.'], ['any', 1, () => true, 'Barnaby says he has a new clue. I hope it isn’t my glove.'],
    ['any', 0, (r, h) => h === 'caught', 'Floor F, R? I’ve been caught in worse places.'], ['any', 0, (r, h) => h === 'caught', 'We heard about floor F, R. Nobody laughed for nearly a minute.'], ['any', 1, (r, h) => h === 'caught', 'Floor F and I are not on speaking terms.'], ['any', 1, (r, h) => h === 'caught', 'I learned something on floor F. Mostly about running.'],
    ['any', 0, (r, h) => homed(r, h) && took(r), 'Floor F and home before breakfast, R. Very civilised.'], ['any', 0, (r, h) => homed(r, h) && took(r), 'Nobody asked where you were, R. I’d have said nowhere near floor F.'], ['any', 1, (r, h) => homed(r, h) && took(r), 'I walked out from floor F like a guest. I nearly left a tip.'], ['any', 1, (r, h) => homed(r, h) && took(r) && !isTop(r.f), 'Nothing beats getting out. Except perhaps one more floor.']
  ], PLAINLY = 19;
  // recent: the lines said lately, newest first. They rest, and this one is added.
  function chat(run, how, by, crew, r, recent = []) {
    const all = TALK.flatMap(([who, own, when, text], i) => !when(run, how) ? [] : (who === 'any' ? crew : crew.filter(c => c === who)).filter(c => (c === by) === !!own && !(who === 'any' && THIEVES.find(t => t.id === c).woof)).map(c => ({ who: c, text, i })));
    const say = t => t.replace(/\bR\b/g, THIEVES.find(t => t.id === by).name).replace(/\bF\b/g, run.f), fresh = [14, 7, 3, 0].map(k => all.filter(l => !recent.slice(0, k).some(x => x === l.text || x === say(l.text)))).find(f => f.length) || all, special = fresh.filter(l => l.i < TALK.length - PLAINLY), L = special.length ? special : fresh, lines = [...new Set(L.map(l => l.i))], n = lines[Math.floor(r() * lines.length)], same = L.filter(l => l.i === n), l = same[Math.floor(r() * same.length)]; if (!l) return null;
    recent.unshift(l.text); recent.length = Math.min(14, recent.length); return { who: l.who, text: say(l.text) };
  }

  // Lost bags. A bag is worth the sum of what each carrier added, so its story and its value cannot disagree.
  const sum = chain => chain.reduce((s, c) => s + c.add, 0);
  const makeBag = (loc, floor, chain, extra) => { if (chain.length > 6) { const old = chain.slice(0, chain.length - 5); chain = [{ name: `${old.reduce((n, c) => n + (parseInt(c.name, 10) || 1), 0)} earlier thieves`, add: sum(old), floor: old.at(-1).floor, cpu: old.every(c => c.cpu) }, ...chain.slice(-5)]; } return { id: Math.random().toString(36).slice(2, 10), loc, floor, chain, value: sum(chain), name: chain.at(-1).name, cpu: true, ...extra }; };
  const ending = (r, loc, chain = []) => { const l = (r() < 0.5 ? ENDS.any : ENDS[loc]).filter(s => !chain.some(c => c.how === s)); return l[Math.floor(r() * l.length)]; };
  function cpuBag(r, bags, loc, who) { // who: somebody who keeps coming back, with their own excuse
    let f, tries = 0; do f = 2 + Math.floor(Math.pow(r(), 1.3) * 8); while (bags.some(b => b.floor === f) && ++tries < 40);
    const names = NAMES.filter(n => !bags.some(b => b.name === n) && !(who && who.name === n)), chain = [], links = 1 + Math.floor(Math.pow(r(), 0.8) * 4), total = base(f) * (2.7 + r() * 4 + links * 0.6);
    let at = Math.max(1, f - links + 1), left = 1;
    for (let i = 0; i < links; i++) { const share = i === links - 1 ? left : left * (0.3 + r() * 0.35); left -= share; chain.push({ name: names.splice(Math.floor(r() * names.length), 1)[0], add: money(total * share), floor: Math.min(f, at + i), cpu: true, how: ending(r, loc, chain) }); }
    chain.at(-1).floor = f; if (who) Object.assign(chain.at(-1), who); return makeBag(loc, f, chain);
  }
  function fill(bags, r, loc, next, gift) { while (bags.filter(b => b.loc === loc && b.cpu).length < 4) { const b = cpuBag(r, bags.filter(b => b.loc === loc), loc, next && next(loc, bags)), k = gift && okGift(gift(loc, bags)); if (k) b.gift = k; bags.push(b); } return bags; }
  // Does this new computer-made bag have a surprise in it? About one in three, once the player has done three runs.
  const tuck = (r, runs) => runs < 3 || r() >= 1 / 3 ? null : Object.keys(GIFTS)[Math.floor(r() * 3)];
  // Nobody should wait long for their first: when a run ends and there is none in this building, the lowest computer-made bag still lying there gets one.
  const soon = (r, run, runs, met) => { if (runs < 3 || met || run.bags.some(b => b.cpu && okGift(b.gift))) return; const b = run.bags.filter(b => b.cpu && !b.yours && b.floor !== run.f && !run.load.some(i => i.bag === b)).sort((a, b) => a.floor - b.floor)[0]; if (b) b.gift = Object.keys(GIFTS)[Math.floor(r() * 3)]; };
  const told = b => b.gift ? b.chain.map((c, i) => i === b.chain.length - 1 ? { ...c, left: b.gift } : c) : b.chain; // once it has been out of the bag, the story can say what it was
  // Returns the new list of bags and what happened, given how the run ended.
  // The daily heist. The day number picks the building, the thief and the floors, so everybody gets the same without a server. Five buildings and seven thieves: thirty-five days before a pair comes round again.
  // Flourish joined the rota on day 20817, so the days before it keep the thief they had. The rota's length is written out: another thief needs their own first day.
  const dayOf = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), dailyOf = day => ({ day, loc: homeOf(day), who: whoOf(day), seed: 1 + Math.imul(day ^ 0x5bd1e995, 0x9e3779b1) % 1e9 + 1e9, rule: ruleOn(day) });
  const natural = v => Number.isFinite(v) && v > 0 ? Math.round(v) : 0, okMarks = m => Array.isArray(m) ? Array.from(m.slice(0, 10), x => x ? 1 : 0) : [];
  const okRunDaily = d => d && natural(d.day) && THIEVES.some(t => t.id === d.who) ? { day: natural(d.day), who: d.who, marks: okMarks(d.marks) } : null;
  function okDaily(d) { const o = d && typeof d === 'object' ? d : {}, D = dailyOf(natural(o.day)); return { day: natural(o.day), over: !!o.over, out: !!o.out, f: Math.min(T.top, natural(o.f)), total: natural(o.total), best: natural(o.best), n: natural(o.n), loc: D.loc, who: THIEVES.some(t => t.id === o.who) ? o.who : D.who, marks: okMarks(o.marks) }; }
  // One square a floor: green when nobody saw you, yellow when somebody did, red where you were caught.
  function dailyText(title, d, n = String) { const q = d.marks.map(m => m ? '🟩' : '🟨').join('') + (d.out ? '' : '🟥'), when = new Date(d.day * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }); return `${title}, ${when}\n${LOCATIONS[d.loc].name.replace('The ', '')}, as ${THIEVES.find(t => t.id === d.who).name}\n${(x => x ? `Tonight: ${x.name}\n` : '')(ruleOf(dailyOf(d.day).rule))}${q}\n${d.out ? `Out with ${n(d.total)}` : `Caught on floor ${d.f}${d.total ? ` with ${n(d.total)}` : ''}`}`; }
  function settle(run, how, all, r, thief = 'You', next = null, gift = null) {
    const news = [], sent = [], held = run.load.map(i => i.bag).filter(Boolean), coins = value(run.load.filter(i => i.kind === 'coins')), kept = how === 'caught' ? coins : 0, total = value(run.load) - kept, lies = run.perk.sec || 1, away = all.filter(b => b.loc !== run.loc || (b.sec || 1) > lies);
    let bags = run.bags.filter(b => !held.includes(b)).map(b => { const { gift, ...x } = b; return gift && !(run.sprung && run.surprise === b) ? { ...x, gift } : x; });
    for (const b of bags) if (!b.cpu) b.runs--;
    for (const b of bags.filter(b => !b.cpu && b.runs <= 0)) {
      const by = NAMES.filter(n => !b.chain.some(c => c.name === n))[Math.floor(r() * 6)]; bags.splice(bags.indexOf(b), 1);
      if (r() < 0.5) news.push({ type: 'gone', value: b.value, by, ...(b.gift ? { gift: b.gift } : {}) });
      else { const up = Math.min(T.top, b.floor + 1 + Math.floor(r() * 2)), nb = makeBag(run.loc, up, [...told(b), { name: by, add: money(base(up) * (1 + r() * 2)), floor: up, cpu: true, how: ending(r, run.loc, b.chain) }], { yours: true, ...(b.sec ? { sec: b.sec } : {}) }); bags = bags.filter(x => x.floor !== up || !x.cpu); bags.push(nb); news.push({ type: 'passed', value: nb.value, by, floor: up, ...(b.gift ? { gift: b.gift } : {}) }); sent.push([nb, news.at(-1), b.value]); }
    }
    if (how === 'caught' && total > 0) {
      const chains = held.map(told).sort((a, b) => sum(b) - sum(a)).flat(), own = total - held.reduce((s, b) => s + b.value, 0);
      bags = bags.filter(b => b.floor !== run.f || !b.cpu); bags.push(makeBag(run.loc, run.f, [...chains, { name: 'You', as: thief, add: own, floor: run.f, cpu: false, ...(run.how ? { how: run.how } : {}) }], { cpu: false, runs: T.bagRuns, name: 'You', ...(lies > 1 ? { sec: lies } : {}) }));
    }
    const cpu = bags.filter(b => b.cpu && !b.yours); if (cpu.length > 3 && r() < 0.35) bags.splice(bags.indexOf(cpu[Math.floor(r() * cpu.length)]), 1);
    for (const [nb, n, v] of sent) if (!bags.includes(nb)) { n.type = 'gone'; n.value = v; delete n.floor; } // another bag took its place at once, so don't send anybody to look for it
    return { bags: [...away, ...fill(bags, r, run.loc, next, gift)], news, total, kept };
  }
  const own = n => n + (n.endsWith('s') ? '’' : '’s');
  for (const B of NEW) {
    const p = PLUG[B.id] = B.join({ W, H, R, YS, XS, T, NODES, dist, clear, push, route, go, sees, money, base, knock, noise2, hear, foes, loopAt, flatten, upright, tip, rng, hits, angDiff, lost, cuts, doing, value, robbed, corners, makeGuard, place, has, nab, ITEMS, dizzy, sip, mark, hid, rate, held, stuck });
    LOCATIONS[B.id] = p.place; KEYS[B.id] = p.key; T.ride[B.id] = p.ride; FOLK[B.id] = p.folk; STUNTS[B.id] = p.stunt; AT[B.id] = p.at; OWNERS[B.id] = p.owners; ENDS[B.id] = p.ends; JOBS[B.id] = p.jobs;
    Object.assign(NAMED, p.named); Object.assign(WAYS, p.ways); Object.assign(THING, p.things); Object.assign(SEEN, p.seen); Object.assign(TALE, p.tales); for (const k of p.unfit || []) (RULES[k].not = RULES[k].not || []).push(B.id); if (p.barnaby) BARNABY.unshift(...p.barnaby); if (p.talk) TALK.unshift(...p.talk); if (p.vane) { enlist(B.id, p.vane); for (const a of p.vane.asks) THING[a.id] = a.name; }
  }
  const api = { VANES, ODD, TALE_OF, oddOf, okVane, askOf, chapters, asked, back, PLUG, plug, DEBUT, homeOf, turnsOf: turns, GIFTS, okGift, surprise, packed, tuck, soon, told, LIFT, liftAt, oddRoom, bowl, rollBall, RULES, HARD, hardOf, law, okHard, STAR, OPEN, ruleOf, twist, WAY, fork, ahead, dayOf, dailyOf, okDaily, okRunDaily, dailyText, ease, STUNT, STUNTS, foamy, foes, TWIN, canSwap, RETIRED, VANE, BARNABY, MOODS, moodOf, barnaby, PAIRS, leapAhead, chat, TALK, canDitch, feel, without, precious, ditch, THING, hushed, tuneIn, trapAt, trapState, FOLK, GAP, loopAt, party, hid, sight, FRAME, CAKE, MOOD, STYLES, STYLE, MARKS, styleOf, headline, ENDS, ending, leanAt, WAVE, waveX, dry, ARM, BELT, beltAt, carAt, TOOLS, CARRY, KEYS, TROUBLE, OWNERS, NAMED, ownerOn, own, push, W, H, R, XS, YS, T, ITEMS, NODES, THIEVES, MOVES, RANKS, rankOf, perkOf, doing, TRICKS, offers, give, burden, speed, noise, LOCATIONS, JOBS, linked, isTop, robbed, BASE, rng, base, makeFloor, peek, kindOf, isShow, guardsOn, newRun, midway, landing, enter, step, weight, value, pace, loud, settle, fill, makeBag, clear, route, sees, dist, laneState, spotAt, lit, onTile };
  if (typeof module !== 'undefined') module.exports = api; api.kit = { ...api.kit, angDiff, tip, noise2, corners, makeGuard, place, money, hear }; api.HOOK = HOOK; api.kit = { ...api.kit, knock, cuts, lost, upright }; api.kit = { ...api.kit, angDiff, noise2, corners, makeGuard, place, money, hear, has }; api.kit = { ...api.kit, knock, lost, upright, hits, makeOwner, cuts, crack }; root.Core = api;
})(globalThis);
