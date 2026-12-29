// Screens, controls, sound and saving. The rules live in core.js. The game's name comes from the page title.
{
  const C = Core, $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d'), L = C.LOCATIONS;
  const n = v => Math.round(v).toLocaleString('en-GB'), some = (k, one, many = one + 's') => `${k} ${k === 1 ? one : many}`, num = v => Number.isFinite(v) && v > 0 ? v : 0;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  // What a building with its own files says and shows: see BUILDINGS.md. HOUSE[id] = { notes, top, prize, voice, lessons(K), once(F, run), event(e, K) }.
  const HOUSE = window.Houses || {}, houses = k => Object.assign({}, ...Object.values(HOUSE).map(h => h[k])), house = () => run && HOUSE[run.loc] || {};
  const NOTE = { ...houses('notes'), plain: '', dark: 'Hard to see, but loot is worth half as much again.', dog: 'The dog can’t see you, but it hears twice as well.', vault: 'The king sleeps beside a very heavy crown.', carnival: 'Light beams swap lanes. Cross while your lane is dark.', rotating: 'The walls keep turning. Get in and out while there’s a gap.', train: 'The prize is on the train. Chase the last carriage, but mind the engine.', storm: 'Waves wash across the deck. Hide behind a lifeboat, then dash.', number: 'Trapdoors open in time with the music. Red ones are about to drop.' };
  const TOPS = { hotel: 'Four owners are asleep around the biggest diamond in town.', museum: 'The golden skull lies under a very big skeleton.', factory: 'The music box sits under a giant claw.', ship: 'Something very large is asleep in the swimming pool.', theatre: 'The Ruby Heart is centre stage, and there’s a full house.' }, noteOf = F => (F.kind === 'top' ? TOPS[F.loc] || (HOUSE[F.loc] || {}).top : NOTE[F.show || F.kind]) || ''; // a building whose words did not load still opens
  const PRIZE = { ...C.NAMED, ...houses('prize'), horse: 'the golden carousel horse', comet: 'the crystal comet', robot: 'the golden robot', anchor: 'the golden anchor', star: 'the golden star' }, cap = s => s[0].toUpperCase() + s.slice(1);
  const VOICE = { ...houses('voice'), chef: 'My cheese!', singer: 'Thiiief!', mummy: 'Mmmrrgh!', rex: 'RAWR!', king: 'My crown!', bear: 'My honey!', jack: 'Boing!', butler: 'Ahem!', knight: 'Clank!', duck: 'QUACK!', captain: 'Mutiny!', pirate: 'Woooo!', walrus: 'ARF ARF!', panto: 'Neigh!', ballerina: 'Mon dieu!', magician: 'Abraca-STOP!' };

  // ---- teaching. Each thing is explained once, on the floor where it first matters, with the game paused. One card a floor.
  const pic = (kind, x, y, s = 1) => g => { g.save(); g.translate(x, y); g.scale(s, s); Scenery.item(g, { x: 0, y: 0, kind, on: false, bag: { cpu: true, chain: [1, 2, 3] } }, 1); g.restore(); };
  const who = (f, x, y, s, o) => g => { g.save(); g.translate(x, y); g.scale(s, s); f(g, o); g.restore(); };
  const LESSONS = { ...Object.assign({}, ...Object.values(HOUSE).map(h => h.lessons ? h.lessons({ pic, who, me: () => me() }) : {})),
    lift: ['The strange old lift', 'It opens on one very odd room. Rob something, then run for the stairs as always. What the room does, you’ll have to find out!', [g => { g.translate(-46, -84); Lift.cage(g, 92, 108, 0, true); }]],
    leap: ['Leap over furniture', 'Run flat out in a straight line, and keep going. You’ll jump clean over beds, tables and sofas. A heavy bag keeps your feet on the ground.', [g => { g.translate(-8, 4); Scenery.PLACES.hotel.blocks[0](g, { x: -26, y: -26, w: 60, h: 34 }); g.translate(4, -46); g.rotate(-0.12); Sprites.thief(g, me(), { dir: 0, m: 1, t: 0.1, w: 6 }); }]],
    start: ['Rob it and get out', 'Drag anywhere to move. Grab the treasure, then run to the stairs at the top. The owner will wake up!', [g => Sprites.owner(g, 'chef', { dir: 1.57, m: 0, t: 0, mode: 'chase' }), pic('cheese', 34, -8)]],
    guard: ['Stay out of the torch light', 'If a guard touches you, you’re caught. Hide behind furniture.', [g => { g.fillStyle = '#fff0a6b0'; g.beginPath(); g.moveTo(0, -18); g.lineTo(62, -44); g.lineTo(62, 6); g.fill(); Sprites.guard(g, 'hotel', { dir: 0, m: 0, t: 0 }); }]],
    noise: ['The ring is your noise', 'Guards inside it come to look. Short drags keep it small.', [g => { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -14, 40, 34, 0, 0, 7); g.stroke(); Sprites.thief(g, me(), { face: 'down', m: 0, t: 0, w: 8 }); }], 'A heavy bag makes it bigger, and orange means a noisy floor.'],
    throw: ['Tap to throw', 'If someone is chasing you, a tap throws your last item and stuns them. You can pick it up again.', [pic('gold', -30, -22), g => { g.translate(16, 4); Sprites.guard(g, 'hotel', { dir: 1.57, m: 0, t: 0 }); Sprites.stars(g, -52, 1); }]],
    pose: ['Strike a pose', 'Stop on a round stand like this and guards take you for a statue. It won’t fool dogs, owners, or a guard who is already chasing you.', [g => { g.translate(0, 2); g.scale(1.25, 1.25); Scenery.plinth(g, save.loc, false, 0); Scenery.statue(g, me(), save.loc, 5, 3); }]],
    spots: ['Dodge the spotlights', 'Stand in one for half a second and nearby guards come to look.', [g => { Sprites.oval(g, 0, -10, 40, 30, '#fff6cfb0'); Sprites.thief(g, me(), { face: 'down', m: 0, t: 0, w: 0 }); }]],
    belts: ['Ride the belts', 'They carry you without a sound. Run the same way as the arrows to go faster. Loot rides them too.', [g => { g.save(); g.beginPath(); g.rect(-46, -28, 92, 40); g.clip(); g.translate(-180, -8); Scenery.belt(g, { y: 0, v: 60 }, 0); g.restore(); Sprites.thief(g, me(), { dir: 0, m: 0, t: 0, w: 0 }); }]],
    roll: ['The ship rolls', 'When the floor leans, everything slides. Run then: the slope speeds you up and the waves hide your steps. Loose loot slides to you.', [g => { g.rotate(0.13); g.save(); g.beginPath(); g.rect(-70, 2, 140, 8); g.fillStyle = '#c98b52'; g.fill(); g.restore(); Sprites.thief(g, me(), { dir: 0, m: 1, t: 0.1, w: 0 }); }, pic('vase', 42, -4)]],
    tune: ['Move with the music', 'While the tune plays, your steps are half as loud. When it stops, stand still! Steps are very loud in the silence, and guards stop to listen. The ring round your feet and the lights along the floor count down to it.', [g => { Sprites.thief(g, me(), { face: 'down', m: 0, t: 0, w: 5 }); g.fillStyle = '#ffd23f'; g.font = "400 34px 'Lilita One',sans-serif"; g.textAlign = 'center'; g.fillText('♪', -44, -28); g.fillText('♫', 46, -40); }]],
    understudy: ['The understudy', 'They’ve learned your part and they’re dying to play it. Touch them and they run off as you, taking the guards with them.', [g => { g.save(); g.translate(-26, 4); g.scale(1.2, 1.2); Sprites.folk(g, 'understudy', 0, { dir: 1.57, m: 0, t: 0 }); g.restore(); g.translate(28, 4); g.scale(1.2, 1.2); Sprites.thief(g, me(), { face: 'down', m: 0, t: 0, w: 5 }); }]],
    number: ['The Big Number', 'The stage is full of trapdoors. When one turns red and shakes, get off it. Green squares never move. Take the star and the band speeds up.', [pic('star', 0, -2, 1.4)]],
    topTheatre: ['The Final Curtain', 'Lift the ruby and the curtain goes up. Stay in the spotlight: nobody dares touch the star of the show. Follow it until the way out arrives.', [pic('ruby', 0, -4, 1.4)]],
    barrel: ['Mind the barrels', 'They roll down the corridors when the ship leans. One will knock you over, but it flattens guards too.', [g => { g.translate(0, -4); g.scale(2, 2); Scenery.barrel(g, { v: 60, turn: 0.3 }, 0); }]],
    dog: ['Dogs can’t see you', 'They hear twice as well. Make short drags, or stay away.', [who((g, o) => Sprites.dog(g, 'hotel', o), -6, 2, 1.5, { dir: 0, m: 0, t: 0 })]],
    bag: ['Another thief’s bag', 'They were caught up here. The label says what went wrong. Get it out and all their loot is yours.', [pic('bag', 0, -14, 2)]],
    carnival: ['Carnival of Lights', 'Cross while your lane is dark. Lift the horse and the lights go out, but a laser chases you to the stairs. If it touches you, something falls out of your bag.', [pic('horse', 4, 0, 1.2)]],
    rotating: ['Rotating Exhibition', 'The walls keep turning. Slip in when a gap opens, take the comet and get out.', [pic('comet', 0, -12, 1.7)]],
    train: ['The Great Train', 'The golden robot rides in the last carriage. Run alongside and grab it. The engine knocks loot out of your bag!', [pic('robot', 0, -6, 1.4)]],
    storm: ['The Storm Deck', 'Water shows where the next wave will hit. Wait in another lane or tuck in behind a lifeboat. Lift the anchor and the waves come faster.', [pic('anchor', 0, -4, 1.3)]],
    parrot: ['A noisy parrot', 'It squawks while you run. Throw it and it draws guards from far away.', [pic('parrot', 0, -8, 1.8)]],
    piano: ['A toy piano', 'It plinks when you turn sharply, and guards hear it. Go in straight lines.', [pic('piano', 0, -8, 1.6)]],
    dozy: ['Asleep on the job', 'A dozing guard wakes if your white ring touches them. Creep past, or pick their pocket.', [g => { const o = { dir: 1.57, m: 0, t: 0, type: 'dozy', asleep: true }; g.translate(0, 2); g.scale(1.3, 1.3); Sprites.guard(g, save.loc, o); Sprites.rank(g, o); }]],
    chief: ['The head guard', 'Thrown loot bounces off this one. Lose them behind furniture, or outrun them.', [g => { const o = { dir: 1.57, m: 0, t: 0, type: 'chief' }; g.translate(0, 2); g.scale(1.15, 1.15); Sprites.guard(g, save.loc, o); Sprites.rank(g, o); }]],
    camera: ['A camera is watching', 'It sweeps from side to side. Stay in its beam and it calls the nearest guards. Cross behind the beam.', [g => { g.fillStyle = '#ff8fa090'; g.beginPath(); g.moveTo(-18, -30); g.lineTo(52, -40); g.lineTo(52, 8); g.fill(); g.translate(-22, -6); g.scale(1.6, 1.6); Scenery.camera(g, { x: 0, y: 8, dir: 0.25, rest: 0 }, 0); }]],
    rival: ['Another thief is in here', 'They’re after the same loot. Run into them and they drop everything, or let them take it and go.', [g => { g.scale(1.25, 1.25); Sprites.thief(g, 'rival', { dir: 1.57, m: 0, t: 0, w: 8 }); }]],
    safe: ['Crack the safe', 'Stand still in front of it until the gold circle fills. It clicks as you work, so check who is close enough to hear.', [g => { g.scale(1.5, 1.5); Scenery.safe(g, { x: -17, y: -18, w: 34, h: 26 }, { safe: { open: false, left: 1.2 } }); }]],
    vent: ['A hidden way through', 'Step on a hatch and you pop out of the other one. It’s a good way to lose a guard.', [g => { for (const x of [-32, 32]) { g.save(); g.translate(x, -10); g.scale(1.4, 1.4); Scenery.vent(g, save.loc, 0); g.restore(); } }]],
    topHotel: ['The Midnight Feast', 'Lift the diamond and all four owners wake. The way out takes a few seconds to arrive, so keep moving until it does.', [pic('diamond', 0, -10, 1.6)]],
    topMuseum: ['The Dinosaur Hall', 'Lift the skull and the skeleton charges in straight lines. Step aside and let it hit a pillar, until the way out arrives.', [pic('skull', 0, -8, 1.7)]],
    topFactory: ['The Claw', 'Lift the music box and a giant claw hunts you. When its shadow turns red, get out from under it. Hold on until the way out arrives.', [pic('musicbox', 0, -2, 1.4)]],
    topShip: ['The Kraken’s Pool', 'Lift the pearl and the Kraken wakes. When a shadow turns red, sidestep the arm. Then go round it until the way out arrives.', [pic('pearl', 0, -4, 1.5)]],
    jobs: ['Jobs', 'Each building has six jobs. Finish one and get out to earn 500. Do enough and new thieves join you.', [g => { for (const [i, k] of ['gold', 'horse', 'bag'].entries()) pic(k, -52 + i * 52, -12, 1.1)(g); }]],
    penguin: ['A wind-up penguin', 'Throw it and off it waddles, ticking loudly. Guards follow it. You can run after it and pick it up again.', [pic('penguin', 0, -8, 1.7)]],
    clock: ['An alarm clock', 'It counts down 3, 2, 1, then rings in your bag. Throw it and it rings where it lands, and guards run to it.', [pic('clock', 0, -8, 1.8)]],
    jelly: ['A giant jelly', 'Heavy, but bouncy. Throw it in a corridor and anyone chasing you bounces off. It lasts three bounces.', [pic('jelly', 0, -6, 1.7)]],
    china: ['The best china', 'Worth a lot, but it cracks if you leap or get knocked about. Throw it and it’s gone.', [pic('china', 0, -6, 1.8)]],
    balloons: ['A bunch of balloons', 'They lift your bag, so you’re faster and quieter. But guards spot you sooner.', [pic('balloons', 0, 2, 1.4)]],
    portrait: ['A dreadful portrait', 'Stand still to hide behind it. Each guard who looks takes a fifth off its value, and the fourth look ruins it. Your arms need a rest after each hide. Dogs, owners and chasers aren’t fooled.', [g => { g.save(); g.translate(-24, 14); g.scale(1.12, 1.12); Framed.held(g, me(), { w: 5, at: 0 }, 3); g.restore(); g.translate(34, 14); g.scale(1.12, 1.12); Sprites.guard(g, save.loc, { dir: Math.PI, m: 0, t: 0 }); }]],
    cake: ['A wedding cake', 'Worth a fortune, but it wobbles when you turn at speed. Swerve too much and the top tier slides off, though whoever is chasing you slips on it. A tap in a chase throws a tier.', [g => { g.translate(0, 26); g.scale(0.92, 0.92); Cake.reach(g, { who: me() }, 3); Sprites.thief(g, me(), { dir: 0, m: 0.6, t: 0.1, w: 0 }); Cake.carried(g, { who: me(), tiers: 3, wob: 0.6, lean: 0.6, t: 0, still: true }, 3); }], 'Go straight, or slow down, to steady it.'],
    mood: ['The building remembers', 'Get chased on one floor and the next is on its guard. Count the warning signs on the wall. To calm things down, leave a floor unseen, or stand at the red alarm box.', [g => { g.translate(0, -26); g.scale(2, 2); Scenery.alarm(g, { left: 1.6 }, 0); }]],
    jewels: ['They’re moving the jewels', 'One extra guard, carrying a jewel case. Creep up behind to pinch it, or hit them with loot when they chase you.', [g => { const o = { dir: 1.57, m: 0, t: 0 }; g.scale(1.2, 1.2); Sprites.guard(g, save.loc, o); g.save(); g.translate(15, -12); g.scale(0.9, 0.9); Scenery.item(g, { x: 0, y: 0, kind: 'case' }, 1); g.restore(); }]],
    walker: ['Sleepwalker', 'She’s fast asleep and carrying silver. Creep close and take it. Come near with a big white ring and she’ll wake the whole floor.', [g => { g.translate(0, 4); g.scale(1.3, 1.3); Sprites.folk(g, 'walker', 0, { dir: 0, m: 0, t: 0, held: true }); }]],
    tour: ['The night tour', 'Step in among them and you’re one more tourist. Guards, cameras and lights won’t notice. Let go of the screen and they sweep you along.', [g => { for (const [k, x] of [[2, -48], [1, -24], [0, 26]]) { g.save(); g.translate(x, 2); Sprites.folk(g, 'tour', k, { dir: 0, m: 0, t: 0 }); g.restore(); } Sprites.thief(g, me(), { dir: 0, m: 0, t: 0, w: 5 }); }]],
    wrapper: ['Free gift wrapping', 'Stand still beside the elf and you’re wrapped up. Guards see a present, not a thief. Walk, though: running tears the paper.', [g => { g.save(); g.translate(-28, 4); g.scale(1.1, 1.1); Sprites.folk(g, 'wrapper', 0, { dir: 1.57, m: 0, t: 0 }); g.restore(); g.translate(26, 4); g.scale(1.2, 1.2); Sprites.gift(g, { m: 0, t: 0 }); }]],
    conga: ['Conga!', 'Their music covers your steps. Run past with someone chasing you, and whoever touches the line has to join in.', [g => { for (const [k, x] of [[0, -44], [1, -14], [2, 16]]) { g.save(); g.translate(x, 4); Sprites.folk(g, 'conga', k, { dir: 0, m: 1, t: 0.2 }); g.restore(); } g.translate(46, 4); Sprites.guard(g, 'ship', { dir: 1.57, m: 0, t: 0 }); Sprites.stars(g, -50, 1); }]],
    cart: ['Something to ride', 'Run straight at it and hold on. It flattens anyone in the way, but it’s loud. Let go to hop off.', [g => { g.translate(0, 2); g.scale(1.3, 1.3); Scenery.wheels(g, save.loc, 0); g.translate(0, -9); Sprites.thief(g, me(), { dir: 0, m: 0, t: 0, w: 5 }); }], 'It rolls until it hits something, and your bag weighs nothing while you ride.'],
    lights: ['A light switch', 'Stand still at it and the lights go out. Torches reach half as far, and cameras and spotlights stop. Soon a guard comes to turn them back on.', [g => { g.translate(0, -26); g.scale(2, 2); Scenery.lever(g, { left: 0.5 }, 0); }]],
    get move() { const m = C.MOVES[thief().move]; return [`Special move: ${m.name}`, `${m.text} Tap the round button to use it. Stealing and daring escapes charge it up again.`, [g => { g.translate(0, -28); g.scale(2.2, 2.2); Sprites.power(g, thief().move); }]]; },
    get gift() { const b = run && run.surprise, k = b && b.gift; return ['A surprise in the bag', k ? `${b.cpu ? 'Caught thieves leave things for whoever takes their bag. This one' : 'You left this for whoever took your bag. It'} ${run.sprung ? 'was a paper double. It jumped out, and the guard chasing you went for that instead. It works once, so it’s used up now.' : `is ${GIFTS[k].it}. ${GIFTS[k].tip}`}` : 'A bow on a lost bag means there’s something in it. A squeaky toy brings guards when you run. A paper double fools the first guard who chases you. A smelly fish stops guards, but brings dogs.', k ? [g => { g.translate(0, -26); g.scale(1.75, 1.75); Gifts.thing(g, k, me(), 0.9); }] : [g => Object.keys(GIFTS).forEach((k, i) => { g.save(); g.translate(-52 + i * 52, -24); Gifts.thing(g, k, me(), 0.9); g.restore(); })]]; },
    leave: ['Leave, or climb?', 'Leave and everything in the bag is yours to spend. Climb for better loot, but if you’re caught you lose the bag. Coins are always yours.', [pic('bag', 0, -14, 2)]]
  };
  // Surprises in lost bags. says: what each one does to whoever carries the bag. tip: the same, to the person carrying it. news: what your own did to the thief who found it, [got away, was caught].
  const GIFTS = {
    toy: { it: 'a squeaky toy', says: 'Squeaks when they run', tip: 'It squeaks when you run, and guards come to look. Short drags keep it quiet.', news: ['It squeaked all the way down the stairs.', 'Your toy was still squeaking when they were led away.'] },
    paper: { it: 'a paper double', says: 'Fools the first chaser', tip: 'The first guard who chases you gets a paper you to chase instead. It works once.', news: ['Your paper double sprang out and was arrested instead.', 'Your paper double sprang out and got away. They didn’t.'] },
    fish: { it: 'a smelly fish', says: 'Guards stop, dogs come', tip: 'Guards who come near stop and hold their noses. But dogs notice you from twice as far.', news: ['The guards held their noses and waved them out.', 'The guards caught them, then opened every window.'] }
  }, hidden = b => !!C.okGift(b.gift), bagName = b => (b.cpu ? C.own(b.name) : 'Your') + (hidden(b) ? ' surprise bag' : ' bag');
  // These pictures step back to fit the thief in: the first four always, the rest only for an outfit's taller hat.
  for (const [k, tall] of Object.entries({ leap: 182, cart: 178, pose: 170, understudy: 150, roll: 134, noise: 130, spots: 130, tune: 130, belts: 130, tour: 132, portrait: 130 })) LESSONS[k][2].tall = tall;
  // What this player has never been told about. The floors ahead hold back all but one of these at a time.
  const unmet = () => Object.keys(LESSONS).filter(k => !save.seen.includes(k));
  let after = null, owed = null; const TOYS = C.TROUBLE.map(l => l.kind);
  function draw(c, art) { const k = c.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, c.width, c.height); for (const f of art) { const s = c.height / (art.tall > 145 || Outfits.worn[me()] ? art.tall || 112 : 112); k.setTransform(s, 0, 0, s, c.width / 2, c.height * 0.8); f(k); } }
  function lesson(id, then) {
    if (save.seen.includes(id) || !LESSONS[id]) return false; save.seen.push(id); keep(); const [title, text, art] = LESSONS[id]; mode = 'lesson'; stick = null; toss = false; hint('');
    $('lessonTitle').textContent = title; $('lessonText').textContent = text; draw($('lessonArt'), art); $('lesson').hidden = false; openedAt = performance.now(); after = then || (() => { mode = 'play'; }); return true;
  }

  // ---- saving
  const KEY = 'omf:1', read0 = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const old = { ...read0() }, str = (v, d) => typeof v === 'string' ? v.slice(0, 40) : d;
  const okLink = c => c && typeof c.name === 'string' && num(c.floor) && Number.isFinite(c.add) && c.add >= 0;
  function okBag(b) {
    if (!b || !num(b.floor) || typeof b.name !== 'string') return null; b = { ...b, floor: Math.min(C.T.top, b.floor) };
    if (!Array.isArray(b.chain)) return num(b.value) && !b.cpu ? C.makeBag('hotel', b.floor, [{ name: 'You', add: b.value, floor: b.floor, cpu: false }], { cpu: false, runs: num(b.runs) || 3 }) : null; // from the first version
    if (!L[b.loc] || !b.chain.length || !b.chain.every(okLink)) return null;
    return C.makeBag(b.loc, b.floor, b.chain.map(c => ({ ...c, how: typeof c.how === 'string' ? c.how.slice(0, 40) : c.cpu && !/ earlier thieves$/.test(c.name) ? C.ending(Math.random, b.loc) : undefined, left: C.okGift(c.left) || undefined })), { cpu: !!b.cpu, name: b.name, ...(b.cpu ? {} : { runs: num(b.runs) || 1 }), ...(b.yours ? { yours: true } : {}), ...(C.okGift(b.gift) ? { gift: b.gift } : {}) });
  }
  const JOB = [...Object.values(C.JOBS).flat(), ...Object.values(C.RETIRED).flat().map(id => ({ id }))], won = k => num(old.trophies && old.trophies[k]) > 0;
  // What belongs to a building whose file isn't here today (keys, jobs, floors robbed, stars, bags, a run under way) waits in save.away, as it was, and is put back before the save is read once the file is here again.
  const away0 = (() => {
    const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o), was = isObj(old.away) ? old.away : {}, left = {}, list = a => Array.isArray(a) ? a : [], id = k => typeof k === 'string' && /^[a-z][a-z0-9:-]{1,31}$/i.test(k), here = k => Object.hasOwn(L, k), gone = o => isObj(o) && id(o.loc) && !here(o.loc);
    const part = (key, a, known) => { const all = [...new Set([...list(a), ...list(was[key])])], out = all.filter(k => id(k) && !known(k)).slice(0, 200); if (out.length) left[key] = out; return Array.isArray(a) ? all : a; };
    for (const [k, known] of [['keys', here], ['tried', here], ['jobs', k => JOB.some(j => j.id === k)], ['seen', k => k in LESSONS || k === 'cold']]) old[k] = part(k, old[k], known);
    if (isObj(old.vane)) old.vane = { ...old.vane, got: part('vane', old.vane.got, k => Object.hasOwn(C.ODD, k)) }; if (isObj(old.hard)) old.hard = { ...old.hard, got: part('stars', old.hard.got, k => here(k.split(':')[0])) };
    const rooms = { ...(isObj(was.rooms) ? was.rooms : {}), ...(isObj(old.rooms) ? old.rooms : {}) }, far = Object.entries(rooms).filter(([k, a]) => id(k) && !here(k) && Array.isArray(a)).slice(0, 20); if (isObj(old.rooms)) old.rooms = rooms; if (far.length) left.rooms = Object.fromEntries(far.map(([k, a]) => [k, Tally.clean(a)]));
    if (Array.isArray(old.bags)) old.bags = [...old.bags, ...list(was.bags)]; const bags = list(old.bags).filter(b => gone(b) && Array.isArray(b.chain)).slice(0, 40); if (bags.length) left.bags = bags;
    if (isObj(was.run)) { if (!old.run) old.run = was.run; else left.run = was.run; } /* another run is under way: this one waits its turn */ if (gone(old.run)) { left.run = old.run; old.run = null; } return left;
  })();
  // Buildings in files of their own: their excuses, journal pages and loot, before the save is read.
  Home.join(); Journal.join(); for (const k of Home.shelf()) if (!Scenery.TROPHIES.includes(k)) Scenery.TROPHIES.push(k); if (Scenery.tall() > 270) { $('room').height = Scenery.tall() * 3; $('room').style.aspectRatio = `400/${Scenery.tall()}`; }
  const proof = () => Math.max(0, ...Object.values(L).map(l => won(l.top.prize) ? C.T.top : 0), ...[old.bags, old.stories].flatMap(a => Array.isArray(a) ? a : []).flatMap(b => b && Array.isArray(b.chain) ? b.chain : []).map(c => c && c.name === 'You' && c.cpu === false ? num(c.floor) : 0), ...Object.values(Tally.load(old, L).rooms).flatMap(a => a.map((v, i) => v ? i + 1 : 0)), ...Object.values(Home.load(old).oops).map(e => num(e.f)), old.run && !old.run.daily ? num(old.run.f) : 0);
  const save = {
    runs: num(old.runs), banked: num(old.banked), best: num(old.best), sound: old.sound !== false, buzz: old.buzz !== false, shake: old.shake !== false, lite: typeof old.lite === 'boolean' ? old.lite : null, pace: Array.isArray(old.pace) && old.pace.length === 2 && old.pace.every(v => num(v) > 0) ? old.pace.map(num) : null, full: old.full !== false, loc: Object.hasOwn(L, old.loc) ? old.loc : 'hotel', thief: C.THIEVES.some(t => t.id === old.thief) ? old.thief : 'magpie', // a prize already on the shelf counts as that job done
    jobs: Array.isArray(old.jobs) ? JOB.map(j => j.id).filter(k => old.jobs.includes(k)) : [won('horse') && 'h5', won('comet') && 'm5', won('robot') && 'f5', won('anchor') && 's5'].filter(Boolean),
    trophies: Object.fromEntries([...new Set([...Scenery.TROPHIES, ...Home.others(old.trophies)])].map(k => [k, num(old.trophies && old.trophies[k])])), stories: Array.isArray(old.stories) ? old.stories.filter(s => s && typeof s.text === 'string' && Array.isArray(s.chain) && s.chain.every(okLink)).slice(0, 12) : [],
    // Money to spend. Anyone who banked loot before the workshop opened starts with all of it, and keeps the museum.
    seen: Array.isArray(old.seen) ? old.seen.filter(k => k in LESSONS || k === 'cold') : [],
    cash: Number.isFinite(old.cash) && old.cash >= 0 ? old.cash : num(old.banked), keys: Array.isArray(old.keys) ? old.keys.filter(k => Object.hasOwn(L, k)) : num(old.runs) ? ['hotel', 'museum'] : ['hotel'], tried: Array.isArray(old.tried) ? old.tried.filter(k => Object.hasOwn(L, k)) : [], tools: Array.isArray(old.tools) ? old.tools.filter(k => C.TOOLS[k]) : [], kit: Array.isArray(old.kit) ? old.kit.filter(k => C.TOOLS[k] && k !== 'pockets').slice(0, C.CARRY + 1) : [],
    styles: Object.fromEntries(Object.keys(C.STYLES).map(k => [k, num(old.styles && old.styles[k])])), papers: Array.isArray(old.papers) ? old.papers.filter(p => p && typeof p.text === 'string' && C.THIEVES.some(t => t.id === p.who)).map(p => ({ ...Press.load(p), text: p.text.slice(0, 120), who: p.who, ...((Outfits.byId(p.wear) || {}).who === p.who ? { wear: p.wear } : {}), ...(typeof p.note === 'string' ? { note: p.note.slice(0, 120) } : {}) })).slice(0, 6) : [],
    chat: old.chat && typeof old.chat.text === 'string' && C.THIEVES.some(t => t.id === old.chat.who) ? { who: old.chat.who, text: old.chat.text.slice(0, 120) } : null,
    rep: Object.fromEntries(C.THIEVES.map(t => [t.id, num(old.rep && old.rep[t.id])])),
    bags: Array.isArray(old.bags) ? old.bags.map(okBag).filter(Boolean) : [], ...Outfits.load(old), ...Home.load(old), ...Parlour.load(old), ...Tally.load(old, L), ...Curios.load(old), ...Journal.load(old), daily: C.okDaily(old.daily), vane: C.okVane(old.vane), hard: C.okHard(old.hard, proof()), ...(Object.keys(away0).length ? { away: away0 } : {}), run: null
  };
  Outfits.put(save.wear);
  save.bags = save.bags.filter((b, i, a) => !b.cpu || a.findIndex(x => x.cpu && x.loc === b.loc && x.floor === b.floor) === i);
  const jobsIn = loc => Math.min(6, [...C.JOBS[loc].map(j => j.id), ...(C.RETIRED[loc] || [])].filter(k => save.jobs.includes(k)).length), unlocked = t => !t.need || save.jobs.length >= t.need; if (!unlocked(C.THIEVES.find(t => t.id === save.thief))) save.thief = 'magpie';
  const comeback = (loc, bags) => Home.next(loc, bags, Math.random, save.pals.last), tuck = more => () => C.tuck(Math.random, save.runs + more); for (const loc in L) C.fill(save.bags, Math.random, loc, comeback, tuck(0));
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage blocked: play on without saving */ } };
  // Everybody plays the daily heist as the same thief, whoever they normally use.
  const me = () => run && run.daily ? run.daily.who : save.thief, thief = () => C.THIEVES.find(t => t.id === me()), rank = (t = thief()) => C.rankOf(save.rep[t.id]), perk = () => C.perkOf(thief(), rank());
  // Harder rules. The one in this run, whether they are open yet, and the stars.
  const harder = () => run && !run.daily ? C.hardOf(run.rule) : null, hardOpen = () => save.hard.top >= C.OPEN, starred = (loc, id) => save.hard.got.includes(loc + ':' + id), starsIn = loc => save.hard.got.filter(k => k.startsWith(loc + ':')).length;
  function harderLine() { const x = harder(), left = C.STAR - run.stats.raided; return !x ? '' : `${x.name}: ${x.line[0].toLowerCase() + x.line.slice(1)}${starred(run.loc, run.rule) ? '' : mode !== 'stairs' ? ` Get out after ${C.STAR} floors for a star.` : left > C.T.top - run.f ? ' Too few floors are left for the star.' : left > 0 ? ` Rob ${some(left, 'more floor')} for the star.` : run.load.some(i => i.kind !== 'coins') ? ' Get out now and the star is yours.' : ''}`; }
  function harderCards() {
    const box = el('div', 'harder'), loc = save.loc, id = save.hard.on, all = Object.keys(C.HARD), tell = () => { const x = C.hardOf(save.hard.on); $('right').replaceChildren('Break in', ...(x ? [el('small', '', x.name)] : [])); };
    box.append(el('strong', '', 'Harder, for a star'), el('p', 'small', `Rob ${C.STAR} floors in one run with the rule on, then get out with more than coins. ${starsIn(loc)} of ${all.length} stars here, ${save.hard.got.length} of ${all.length * Object.keys(L).length} in all.`));
    const now = choices(box, [['none', 'None', 'The usual rules.'], ...all.map(k => [k, C.HARD[k].name, C.HARD[k].line, starred(loc, k) ? '★ Star earned here' : '☆ No star here yet'])], id || 'none'); box.addEventListener('click', () => { save.hard.on = C.hardOf(now()) ? now() : null; keep(); tell(); }); setTimeout(tell); return box;
  }

  let run = null, mode = 'street', fx = [], view = { x: 0, y: 0, s: 1, d: 1 }, shake = 0, last = 0, acc = 0, toss = false, trick = false, power = false, stick = null, onLeft = null, onRight = null, openedAt = 0, away = null;
  const keys = {}, calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- sound
  const wake = () => { if (save.sound) Music.wake(); };
  // How much trouble you are in, 0 to 4. It drives the music, the light and the camera.
  function trouble() { const F = run && run.floor; if (!F || mode === 'stairs' || mode === 'ditch' || mode === 'ride' || mode === 'end') return 0; if (F.ride > 0 || (F.boss && F.boss.mode !== 'sleep')) return 4; if (F.alarm || F.guards.some(d => d.mode === 'chase' && d.dizzy <= 0)) return 3; return F.stage || F.guards.some(d => d.mode === 'look') ? 2 : 1; }
  const buzz = p => { if (save.buzz) try { navigator.vibrate && navigator.vibrate(p); } catch { /* not allowed */ } };

  function size() {
    const d = Math.min(save.lite ? 1.5 : 3, devicePixelRatio || 1), w = innerWidth, h = innerHeight; cv.width = w * d; cv.height = h * d;
    const edge = (id, k, less) => Math.max(0, (parseFloat(getComputedStyle($(id))[k]) || 0) - less), top = 52 + edge('hud', 'top', 5), foot = (h > 700 ? 70 : 54) + edge('foot', 'bottom', h > 640 ? 10 : 6), s = Math.min((w - 12) / (C.W + 10), (h - top - foot) / (C.H + Scenery.TOP + 8)); view = { s: s * d, x: Math.round((w - C.W * s) / 2 * d), y: Math.round((top + Scenery.TOP * s) * d), d };
  }
  addEventListener('resize', size);
  $('lesson').addEventListener('click', () => { if ($('lesson').hidden || performance.now() - openedAt < 450) return; $('lesson').hidden = true; wake(); const f = after; after = null; if (f) f(); });

  // ---- small helpers for the page
  const beat = Feel.pace(); let hintTimer = 0, slow = 0, heat = 0, fall = 0, thud = 0, held = false, puff = 0, freeze = 0, wipe = 0, streak = 0, streakT = 0;
  function hint(text, secs = 0) { $('hint').textContent = text; $('hint').classList.toggle('off', !text); clearTimeout(hintTimer); if (secs) hintTimer = setTimeout(() => $('hint').classList.add('off'), secs * 1000); }
  const only = id => { $('lesson').hidden = true; after = null; for (const s of ['street', 'hideout', 'sheet']) $(s).hidden = s !== id; $('hud').hidden = !!id; $('trick').hidden = $('move').hidden = true; $('foot').classList.remove('has'); if (id) { $(id).scrollTop = 0; hint(''); stick = null; } };
  const linkText = c => / earlier thieves$/.test(c.name) ? `${c.name}, up to floor ${c.floor}` : `${c.name}${c.as ? ` (${c.as})` : ''}, floor ${c.floor}`;
  const losers = chain => some(chain.reduce((s, c) => s + (parseInt(c.name, 10) || 1), 0), 'thief', 'thieves');
  function story(chain) { const ol = el('ol', 'story'); for (const c of chain) { const li = el('li'), s = el('span', '', linkText(c)); if (typeof c.how === 'string') s.append(el('i', '', c.how)); if (C.okGift(c.left)) s.append(el('i', '', `Left ${GIFTS[c.left].it} in the bag`)); li.append(s, el('b', '', '+' + n(c.add))); ol.append(li); } return ol; }
  function card(title, text, note, chain) { const d = el('div', 'card'); d.append(el('strong', '', title)); if (text) d.append(el('small', '', text)); if (note) d.append(el('em', '', note)); if (chain) d.append(story(chain)); return d; }
  function portrait(c, id, t, w = 0, wear) { const k = c.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, c.width, c.height); const s = c.height / ((wear ?? save.wear[id]) ? id === 'flourish' ? 106 : 84 : id === 'flourish' ? 88 : 72); /* costumes have taller hats */ k.setTransform(s, 0, 0, s, c.width / 2, c.height - 5 * s); Sprites.oval(k, 0, 0, 15, 4, '#00000030'); Sprites.thief(k, id, { face: 'down', m: 0, t, w, wear }); }

  // ---- the street
  const SACK = '<svg viewBox="0 0 15 17" fill="currentColor" aria-hidden="true"><path d="M5 0h5L9 4c4 2 6 5 6 8 0 4-3 5-7.5 5S0 16 0 12c0-3 2-6 6-8z"/></svg>', BOWED = SACK.replace('</svg>', '<path d="M7.5 5.5C3 1 0 3 1 6.5S5 9 7.5 6.5 13 10 14 6.5 12 1 7.5 5.5z" fill="#ff8a9d" stroke="#3a0914" stroke-width="1.1"/></svg>');
  function street(news) {
    const kept = mode === 'street' && $('places').children.length ? $('places').scrollLeft : null; mode = 'street'; run = null; away = null; only('street'); document.documentElement.dataset.place = save.loc; const here = save.bags.filter(b => b.loc === save.loc), place = L[save.loc];
    $('news').textContent = news || place.rule; $('news').hidden = !news && save.runs > 2; $('street').classList.toggle('vet', save.runs > 2);
    $('places').replaceChildren(...Object.entries(L).map(([id, l]) => { const open = save.keys.includes(id), b = el('button'); b.append(tileOf(id), el('span', '', l.name.replace('The ', ''))); if (!open) b.append(el('small', '', save.tried.includes(id) ? n(C.KEYS[id]) : 'Free')); b.setAttribute('aria-pressed', id === save.loc);
      b.addEventListener('click', () => visit(id)); return b; })); along(kept);
    const top = Math.max(innerHeight < 600 ? 5 : C.T.top, ...here.map(b => b.floor)), rows = [];
    for (let f = top; f > 0; f--) {
      const label = C.isTop(f) ? place.top.name : C.isShow(f) ? place.names.show : '', li = el('li', label ? C.isTop(f) ? 'show top' : 'show' : ''); const signs = here.filter(b => b.floor === f).length, win = el('span', 'win'); if (label && signs < 2) win.append(el('span', '', signs ? label.replace(/^The /, '') : label)); li.append(el('b', '', f), win);
      for (const b of here.filter(b => b.floor === f)) { const tag = el('button', 'tag' + (b.cpu && !b.yours ? '' : ' you')); tag.innerHTML = hidden(b) ? BOWED : SACK; if (hidden(b)) tag.setAttribute('aria-label', `${bagName(b)}, ${n(b.value)}`); tag.append(el('span', '', here.filter(x => x.floor === f).length > 1 ? n(b.value) : `${b.cpu ? b.name : 'Your bag'} ${n(b.value)}`)); tag.addEventListener('click', () => bagSheet(b)); li.append(tag); }
      li.append(el('span', 'sr', Tally.say(save.rooms[save.loc][f - 1]))); rows.push(li);
    }
    $('floors').replaceChildren(...rows); $('floors').setAttribute('aria-label', Tally.sum(save.rooms[save.loc])); $('faceName').textContent = thief().name; $('faceName').classList.toggle('long', thief().name.length > 7); $('faceLine').textContent = `Hideout${rank() > 1 ? `\nRank ${rank()}` : ''}`; $('toHideout').setAttribute('aria-label', `${thief().name}, rank ${rank()}. Your hideout and workshop`); goalButton(); dailyButton($('daily')); $('next').replaceChildren(nextUp());
    if (save.runs > 1 && !resuming) lesson('jobs', () => { mode = 'street'; });
  }
  // More than five buildings: the row slides sideways, with the chosen one in view and the ends fading where there is more.
  const glide = x => $('places').scrollTo({ left: x, behavior: calm.matches ? 'auto' : 'smooth' });
  function along(from = null) {
    const p = $('places'), on = p.querySelector('[aria-pressed=true]'), many = p.children.length > 5; p.classList.toggle('many', many);
    if (many && on) { const x = on.offsetLeft - p.offsetLeft - (p.clientWidth - on.offsetWidth) / 2; if (from === null) p.scrollLeft = x; else { p.scrollLeft = from; glide(x); } } ends();
  }
  function ends() {
    const p = $('places'), max = p.scrollWidth - p.clientWidth, l = p.scrollLeft > 4, r = max - p.scrollLeft > 4, box = p.getBoundingClientRect(); p.style.setProperty('--l', l ? '26px' : '0px'); p.style.setProperty('--r', r ? '26px' : '0px');
    for (const [id, on, out] of [['less', l, b => b.left < box.left - 8], ['more', r, b => b.right > box.right + 8]]) { const b = $(id); b.hidden = !on; if (on) b.setAttribute('aria-label', `${some([...p.children].filter(c => out(c.getBoundingClientRect())).length || 1, 'more building')} this way`); }
  }
  for (const [id, way] of [['less', -1], ['more', 1]]) $(id).addEventListener('click', () => { const p = $('places'); glide(p.scrollLeft + way * p.clientWidth * 0.66); });
  $('places').addEventListener('scroll', ends, { passive: true });
  const tiles = {}, tileOf = id => { if (!tiles[id]) { const c = tiles[id] = el('canvas'); c.width = 190; c.height = 161; Street.tile(c, id); } return tiles[id]; };
  // The card for the next thing to save up for.
  function nextUp() {
    const w = wants()[0], b = el('button', 'own'); if (!w) { b.append(el('span', '', 'Best haul')); b.lastChild.append(el('small', '', n(save.best))); b.addEventListener('click', hideout); return b; }
    const ready = save.cash >= w.price, c = el('canvas'), s = el('span'), i = el('i'), fill = el('span'), k = c.getContext('2d'); c.width = c.height = 108; if (w.key) k.drawImage(tileOf(w.id), 27, 0, 136, 161, 9, 0, 91, 108); else { k.scale(2, 2); k.translate(27, 27); w.den ? Den.icon(k, w.id) : Sprites.tool(k, w.id); }
    fill.style.width = Math.min(100, save.cash / w.price * 100) + '%'; i.append(fill); s.append(el('small', '', ready ? 'Tap to buy' : w.label), document.createTextNode(ready ? w.label : n(w.price)), i); b.append(c, s); b.classList.toggle('ready', ready); b.setAttribute('aria-label', `${ready ? 'Tap to buy' : 'Next'}: ${w.label}, ${n(w.price)}. You have ${n(save.cash)}.`); b.addEventListener('click', () => ready && w.key ? visit(w.id) : hideout(w.den ? 'parlour' : 'workshop')); return b;
  }
  let inked = 0, name0 = '';
  function paintStreet(t) {
    if (!$('front').hidden) return; const c = $('ribbon'), d = Math.min(2.5, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, id = w + '/' + h + Street.scene.font; if (w && id !== name0) { name0 = id; c.width = w * d; c.height = h * d; const k = c.getContext('2d'); k.scale(d, d); Street.ribbon(k, w, h, document.title); }
    if (t - inked < 0.05 && t >= inked) return; inked = t; const ol = $('floors'), li = ol.firstChild; if (li) Street.scene($('scene'), save.loc, ol.offsetTop, ol.children.length, li.getBoundingClientRect().height, me(), t, calm.matches, save.rooms[save.loc]);
  }
  const soundLabel = () => { $('sound').classList.toggle('off', !save.sound); $('sound').setAttribute('aria-label', save.sound ? 'Sound on' : 'Sound off'); };
  function visit(id) {
    const l = L[id], open = save.keys.includes(id), the = l.name.replace('The', 'the');
    if (!open) { if (save.cash < C.KEYS[id] && !save.tried.includes(id)) { save.loc = id; return street(`Your first break-in here is free. After that the keys cost ${n(C.KEYS[id])}. ${l.rule}`); } if (save.cash < C.KEYS[id]) { $('news').hidden = false; $('news').textContent = `You have ${n(save.cash)}. Steal ${n(C.KEYS[id] - save.cash)} more to buy the keys to ${the}.`; return; } return buyKeys(id); }
    save.loc = id; keep(); street('');
  }
  // Keys are never bought by one stray tap. Somebody who hasn't had their free go is offered it here too.
  function buyKeys(id) {
    const l = L[id], the = l.name.replace('The', 'the'), price = C.KEYS[id], tried = save.tried.includes(id); mode = 'bag';
    sheet(`Buy the keys to ${the}?`, `${l.rule} The keys are yours for good.`, [['the keys', n(price)], ['you have', n(save.cash)], ['left over', n(save.cash - price)]], [],
      tried ? ['Not now', '', () => street()] : ['Try it first', 'One free go', () => { save.loc = id; street(`Your first break-in here is free. ${l.rule}`); }],
      ['Buy the keys', `For ${n(price)}`, () => { if (save.keys.includes(id) || save.cash < price) return street(); save.cash -= price; save.keys.push(id); chaching(); save.loc = id; keep(); street(`You bought the keys to ${the}. ${l.rule}`); }], true);
  }
  // What to save for: always the cheapest thing you don't have yet.
  const wants = () => [...Object.entries(C.TOOLS).filter(([k]) => !save.tools.includes(k)).map(([id, k]) => ({ id, label: k.name, name: /s$/.test(k.name) ? k.name : `the ${k.name}`, price: k.price })), ...Object.keys(L).filter(k => !save.keys.includes(k)).map(id => ({ id, key: true, label: `${L[id].name.replace('The ', '')} keys`, name: `the ${L[id].name.replace('The ', '')} keys`, price: C.KEYS[id] }))].sort((a, b) => a.price - b.price).concat(Parlour.want(save)); // decorations come last, when every gadget and key is owned
  // With nothing left to buy: the closest rank any of your thieves could reach.
  const nearRank = () => { const t = C.THIEVES.filter(t => unlocked(t) && rank(t) < C.RANKS.length).map(t => ({ t, k: rank(t), more: C.RANKS[rank(t)] - save.rep[t.id] })).sort((a, b) => a.more - b.more)[0]; return t && `Next: rank ${t.k + 1} for ${t.t.name}. Bank ${n(t.more)} more as them.`; };
  function saving(button) {
    const w = wants()[0], b = el(button ? 'button' : 'div', 'saving'); if (!w) { b.append(el('span', '', `You own everything. ${nearRank() || `Best haul to beat: ${n(save.best)}`}`)); return b; }
    const ready = save.cash >= w.price, bar = el('i'), fill = el('span'), top = el('span', 'row'); fill.style.width = Math.min(100, save.cash / w.price * 100) + '%'; bar.append(fill);
    top.append(el('span', '', `${ready ? 'Tap to buy' : 'Next'}: ${w.label}`), el('b', '', ready ? n(w.price) : `${n(save.cash)} of ${n(w.price)}`)); b.append(top, bar); if (ready) b.classList.add('ready'); if (button) b.addEventListener('click', () => ready && w.key ? visit(w.id) : hideout(w.den ? 'parlour' : 'workshop')); return b;
  }
  // Lord Vane's jobs: what he wants from a building now, his letters, and his story so far.
  const wish = loc => C.askOf(loc, save.vane.got, save.runs), odd = id => C.ODD[id], the = id => (/^Lord/.test(odd(id).name) ? '' : 'the ') + odd(id).name;
  function wants4(id, done) { const o = odd(id), d = card(o.name, done ? `‘${o.thanks}’` : `‘${o.ask}’`, done ? 'Fetched for Lord Vane' : `On floor ${o.at} or above. He pays ${n(o.pay)}.${o.tip ? ` ${o.tip}.` : ''}`), c = el('canvas'); c.width = c.height = 162; const q = c.getContext('2d'); q.setTransform(3, 0, 0, 3, 81, 108); Vane.item(q, { x: 0, y: 0, kind: id, on: false }, 0); d.prepend(c); d.classList.add('job', 'vane', 'odd'); if (done) d.classList.add('done'); return d; }
  const tale = k => { const d = card(`‘${C.TALE_OF[k]}’`, '', `Lord Vane’s story, part ${k + 1}`); d.classList.add('vane', 'tale'); return d; };
  function vaneCards(loc) { const id = wish(loc), b = C.VANES[loc], done = b ? b.asks.filter(a => save.vane.got.includes(a.id)) : []; return { now: id ? [wants4(id, false)] : [], then: [...done.map(a => wants4(a.id, true)), ...(save.vane.read ? C.TALE_OF.slice(0, save.vane.read).map((_, k) => tale(k)) : [])] }; }
  // Easiest first for a new player, from robot runs. A building may bring its own order: `easy` in its rules file, a list of job ids. A job that isn't here comes after those that are, in its own building's order. The jobs sheet keeps its order.
  const EASY = 'v1 v2 h3 v3 h5 h6 m1 m4 m3 m2 m5 m6 f1 f3 f2 f4 f5 f6 s1 s3 s4 s2 s5 s6 t3 t1 t4 t2 t5 t6'.split(' '), ease = j => ((C.plug(save.loc).easy || EASY).indexOf(j.id) + 99) % 99, easiest = list => list.filter(j => !save.jobs.includes(j.id)).sort((a, b) => ease(a) - ease(b)).map(j => ({ text: j.text }))[0];
  function goalButton() { const next = easiest(C.JOBS[save.loc]); $('goal').replaceChildren(document.createTextNode(`Jobs ${jobsIn(save.loc)} of 6`), hardOpen() && save.hard.on ? el('small', '', `Rule on: ${C.HARD[save.hard.on].name}`) : el('small', '', next ? (next.thanks ? `Lord Vane: ${next.text}` : next.text) : wish(save.loc) ? `Lord Vane wants ${the(wish(save.loc))}` : 'All done. Gold medal!')); }
  $('goal').addEventListener('click', () => {
    const t = C.THIEVES.find(t => !unlocked(t)), left = t && t.need - save.jobs.length; mode = 'bag';
    sheet(`Jobs in ${L[save.loc].name.replace('The', 'the')}`, `Get out with loot after doing one to earn ${n(BONUS)}. Any order, as many as you like in one run.${t ? ` ${some(left, 'more job')} and ${t.name} joins you.` : ''}${(C.RETIRED[save.loc] || []).some(k => save.jobs.includes(k)) ? ' Jobs you did before Lord Vane arrived still count.' : ''}${hardOpen() ? ' Harder rules, for a star, are below them.' : ''}`, [], vaneCards(save.loc).now.concat(C.JOBS[save.loc].map(j => { const on = save.jobs.includes(j.id), d = card(j.text, on && j.thanks ? `‘${j.thanks}’` : '', on ? j.thanks ? 'Done for Lord Vane' : 'Done' : j.thanks ? 'Lord Vane asks' : ''); d.classList.add('job'); if (j.thanks) d.classList.add('vane'); if (on) d.classList.add('done'); return d; }), hardOpen() ? harderCards() : [], vaneCards(save.loc).then), ['Back', '', () => street()], ['Break in', '', begin], true);
  });
  function bagSheet(b) {
    mode = 'bag'; sheet(b.cpu ? `${C.own(b.name)} bag` : 'Your bag', `On floor ${b.floor}, worth ${n(b.value)}.` + (b.cpu ? '' : ` It stays there for ${some(b.runs, 'more run')} here.`), [], [], ['Back', '', () => street()], ['Break in', '', begin], true);
    const pal = b.cpu && Home.ownerOf(b); if (pal) $('cards').append(friend(pal, `${pal.line}. Bring this bag out and you’ll get a letter.`));
    if (hidden(b)) { const mine = !b.cpu, d = card(mine ? `You left ${GIFTS[b.gift].it} in it` : 'There’s a surprise inside', mine ? 'It works on whoever takes the bag next. Even you.' : `${b.name} left it for whoever takes the bag next. You’ll see what it is when you pick the bag up.`), c = el('canvas'); c.width = c.height = 162; const q = c.getContext('2d'); q.scale(3, 3); if (mine) { q.translate(27, 27); q.scale(0.92, 0.92); Gifts.thing(q, b.gift, me(), 0.9); } else { q.translate(24, 32); q.scale(1.35, 1.35); Scenery.item(q, { x: 0, y: 0, kind: 'bag', on: false, bag: b }, 1); } d.prepend(c); d.classList.add('surprise'); $('cards').append(d); }
    $('cards').append(card(`Lost by ${losers(b.chain)}`, '', b.chain.some(c => !c.cpu) ? 'You’re part of this one.' : 'These thieves are computer-made.', b.chain));
  }

  // ---- the hideout
  // Three rooms, one at a time. A room can be asked for by name.
  // The thief's journal. Three times a second it looks at who is near, and only ever writes in save.met and save.jot.
  let jotT = 0; Pages.tabs($('rooms'));
  function jot(dt) { if ((jotT -= dt) > 0) return; jotT = 0.33; Journal.note(save, Journal.meet(run, save.met)); }
  function jotted(cards) { const ids = Journal.unsaid(save); if (!ids.length || !roomOpen('journal')) return; const b = el('button', 'card job jnew'); b.append(el('strong', '', 'New in your journal'), el('small', '', `${Journal.said(ids)[0].toUpperCase()}${Journal.said(ids).slice(1)}.`)); b.addEventListener('click', () => { if (performance.now() - openedAt > 350) hideout('journal'); }); cards.push(b); Journal.told(save); keep(); }
  let room = 'crew', fresh0 = false;
  // A newcomer's tabs come one at a time: Crew and Workshop, the Journal after two runs, the Parlour after three, the Museum after four. Anything already in a room opens it at once.
  const some1 = o => Object.keys(o || {}).length > 0, ready4 = { journal: () => save.runs > 1 || save.met.length > 0 && !save.jot[0], parlour: () => save.runs > 2 || some1(save.den.own) || Home.gifts(save.pals).length > 0, museum: () => save.runs > 3 || [save.oops, save.pals, save.stories, save.curios].some(some1) }, roomOpen = id => !ready4[id] || ready4[id]();
  // One that opens while somebody is playing has the New mark until they look in, and a line at the top of it that first time. A room that was open when the game started never does.
  const OPENS = { journal: 'New room: your journal. Everyone you meet in a building gets a page.', parlour: 'New room: your parlour. Fill it with nice things. It’s only for show.', museum: 'New room: the museum. Your mistakes, friends and front pages hang here.' }, had = new Set(Object.keys(ready4).filter(roomOpen)); let opened = [];
  function welcome(id) { for (const r in ready4) if (!had.has(r) && roomOpen(r)) { had.add(r); opened.push(r); } const first = opened.includes(id); opened = opened.filter(r => r !== id); $('roomNew').hidden = !first; $('roomNew').textContent = first ? OPENS[id] : ''; }
  const newRoom = () => fresh0 ? 'museum' : opened[0] || (save.jot[0] > 0 && roomOpen('journal') ? 'journal' : '');
  function enterRoom(id) { room = id; welcome(id); if (id === 'museum') { fresh0 = false; mistakes(); oddCase(); } if (id === 'parlour') parlour(); if (id === 'journal') { Pages.show($('journal'), save.met, Journal.fresh(save), view.s, Journal.hides(save)); if (save.jot[0]) { Journal.looked(save); keep(); } } else Pages.shut(); for (const d of document.querySelectorAll('.den')) d.hidden = d.dataset.room !== id; for (const b of $('rooms').children) { b.hidden = b.dataset.room !== id && !roomOpen(b.dataset.room); b.setAttribute('aria-pressed', b.dataset.room === id); b.classList.toggle('new', b.dataset.room === newRoom()); } }
  for (const b of $('rooms').children) b.addEventListener('click', () => { enterRoom(b.dataset.room); $('hideout').scrollTop = 0; });
  // Pictures are painted two a frame, so opening the museum never holds the game up.
  const toPaint = [], painting = () => { for (const f of toPaint.splice(0, 2)) f(); if (toPaint.length) requestAnimationFrame(painting); };
  const paint = (w, h, u, f) => { const c = el('canvas'); c.width = w * 3; c.height = h * 3; const k = c.getContext('2d'); k.setTransform(w * 3 / u, 0, 0, w * 3 / u, w * 1.5, h * 1.5); if (toPaint.push(() => f(k)) === 1) requestAnimationFrame(painting); return c; };
  // Somebody who keeps losing bags: their face, how many bags you've brought back, and a line.
  function friend(p, text) { const n0 = save.pals[p.id] || 0, d = el('div', 'card pal'), s = el('span', 'stars', '★'.repeat(Math.min(n0, Home.FULL)) + '☆'.repeat(Math.max(0, Home.FULL - n0))); s.setAttribute('aria-label', `${n0} of ${Home.FULL} bags brought back`); d.append(paint(68, 82, 80, k => Gallery.face(k, p.id, n0 > 0 || mode === 'bag', 0)), el('strong', '', p.name), s, el('p', '', text)); return d; }
  function letter(l) { const d = friend(Home.byId(l.id), `‘${l.text}’`); d.classList.add('job', 'done'); if (l.gift) d.append(el('em', '', `A present: ${l.thing || l.gift}. It’s in your parlour.`)); else if (l.n < Home.FULL) d.append(el('em', '', `${some(Home.FULL - l.n, 'more bag')} for a present`)); return d; }
  function mishaps(list) { const d = card(list.some(o => o.first) ? 'New in the Museum of Mistakes' : 'A new personal worst', list.map(o => `${o.name}: ${o.say(o.n)[0].toLowerCase() + o.say(o.n).slice(1)}`).join('. ') + '.', 'Hanging in your hideout'); d.classList.add('job'); return d; }
  function mistakes() {
    const got = Home.OOPS.filter(o => save.oops[o.id]).length; $('oopsLine').textContent = got === Home.OOPS.length ? 'All eight are on show. You can still do worse.' : `Your very worst moments, framed. ${got} of ${Home.OOPS.length} on show.`;
    $('oops').replaceChildren(...Home.OOPS.map(o => { const e = save.oops[o.id], d = el('div', 'card'); d.append(paint(168, 120, 140, k => Gallery.exhibit(k, o.id, !!e, 0)), el('strong', '', o.name)); if (e) d.append(el('b', '', o.say(e.n)), el('small', '', `${C.THIEVES.find(t => t.id === e.who).name}, ${L[e.loc] ? L[e.loc].name.replace('The ', '') : 'Somewhere else'}${o.id === 'near' ? '' : `, floor ${e.f}`}`), el('small', '', o.note)); else d.append(el('small', '', o.get)); return d; }));
    $('pals').replaceChildren(...Home.PALS.map(p => { const k = save.pals[p.id] || 0, d = friend(p, k ? `‘${k > Home.FULL ? p.more : p.notes[k - 1]}’` : `${p.line}. Look for ${p.name}’s bag on the street.`); if (k >= Home.FULL) d.append(el('em', '', `Gave you ${p.thing}`)); return d; }));
  }
  // One prize from each odd room behind the lift. Nothing of this shows before the first ride.
  function oddCase() {
    $('oddBox').hidden = !Curios.known(save); if ($('oddBox').hidden) return; const pic = (...a) => { const c = paint(...a); c.setAttribute('aria-hidden', true); return c; }, box = $('odds'), top = pic(336, 65, 280, k => Curios.crest(k, save.curios)); $('oddLine').textContent = Curios.line(save.curios.length); while (box.previousSibling) box.previousSibling.remove(); box.before(top);
    box.replaceChildren(...Curios.LIST.map(o => { const got = save.curios.includes(o.room), d = el('li'); d.append(pic(168, 144, 140, k => Curios.place(k, got && o.kind)), el('strong', '', got ? o.name : 'Empty place'), el('small', '', got ? o.note : o.hint)); return d; }));
  }
  const curio = bag => { const news = Curios.add(save.curios, bag); if (news.length) fresh0 = true; return news.map(o => { const d = card('New in the Museum', `${o.name}. ${o.note}`, 'On show in your hideout'); d.classList.add('job', 'done'); return d; }); };
  // ---- the parlour: decorations are only for show. Tapping a thief makes them say something.
  const crewIn = () => C.THIEVES.filter(unlocked).map(t => t.id), onShow = () => [...save.den.out, ...Home.gifts(save.pals)], said = {}, inRoom = () => crewIn().filter(id => Parlour.ITEMS.some(i => i.who === id && save.den.out.includes(i.id)));
  function parlour(news) {
    const left = Parlour.ITEMS.length - save.den.own.length, here = inRoom(); $('denPurse').textContent = `${n(save.cash)} to spend`; $('denSay').classList.toggle('say', !!news); $('denSay').textContent = news || (!save.den.own.length ? 'Your parlour. It needs work.' : here.length ? 'Tap somebody to hear what they think.' : left ? 'Some pieces bring one of the crew with them.' : 'Not a bare brick left.');
    $('parlour').setAttribute('aria-label', `Your parlour. ${onShow().length ? 'On show: ' + [...save.den.out.map(id => Parlour.byId(id).name), ...Home.PALS.filter(p => save.pals[p.id] >= Home.FULL).map(p => p.thing)].join(', ') : 'Bare bricks and one light bulb'}.`);
    $('decor').replaceChildren(...Parlour.ITEMS.map(i => {
      const mine = save.den.own.includes(i.id), on = save.den.out.includes(i.id), b = el('button', !mine && save.cash < i.price ? 'far' : ''), c = el('canvas'), s = el('span', '', i.name), t = i.who && C.THIEVES.find(t => t.id === i.who); c.width = c.height = 138; const q = c.getContext('2d'); q.setTransform(2.9, 0, 0, 2.9, 69, 69); Den.icon(q, i.id); b.dataset.buy = i.id;
      s.append(el('em', '', on ? 'On show' : mine ? 'Tap to put out' : `Buy for ${n(i.price)}`)); b.append(c, s, el('small', '', i.text + (!t ? '' : unlocked(t) ? ' ' + i.does : ` ${t.name} comes too, after ${t.need} jobs.`))); if (mine) b.setAttribute('aria-pressed', on);
      b.addEventListener('click', () => {
        const r = Parlour.tap(save, i.id), old = r.instead && Parlour.byId(r.instead).name; if (r.did === 'short') return parlour(`You need ${n(r.by)} more for the ${i.name.toLowerCase()}.`);
        keep(); if (r.did === 'bought') { chaching(); $('hideout').scrollTop = 0; } parlour(r.did === 'away' ? `${i.name} put away. Tap it to put it back.` : `${i.name} ${r.did === 'bought' ? 'delivered' : 'put out'}.${old ? ` ${old} put away.` : ''}${r.did === 'bought' && t && unlocked(t) ? ' ' + i.does : ''}`);
      }); return b;
    }));
  }
  $('parlour').addEventListener('click', e => { const b = $('parlour').getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 400, y = (e.clientY - b.top) / b.width * 400, id = inRoom().filter(id => { const s = Den.SPOTS[id]; return s && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h; }).at(-1); if (!id) return; const L = Parlour.SAYS[id], k = said[id] = (said[id] ?? Math.floor(Math.random() * L.length) - 1) + 1; wake(); Music.play('tap'); $('denSay').replaceChildren(el('b', '', `${C.THIEVES.find(t => t.id === id).name}: `), L[k % L.length]); });
  function hideout(at) {
    mode = 'hideout'; run = null; only('hideout'); enterRoom(typeof at === 'string' ? at : 'crew');
    $('thieves').replaceChildren(...C.THIEVES.map(t => { const b = el('button', unlocked(t) ? '' : 'locked'); b.dataset.id = t.id; b.setAttribute('aria-pressed', t.id === me()); const c = el('canvas'); c.width = 186; c.height = 234; b.append(c, el('span', '', t.name)); if (unlocked(t)) { const s = el('span', 'stars', '★'.repeat(rank(t)) + '☆'.repeat(4 - rank(t))); s.setAttribute('aria-label', `Rank ${rank(t)} of 4`); b.append(s); } if (!unlocked(t)) b.append(el('small', '', `${save.jobs.length} of ${t.need} jobs`)); b.addEventListener('click', () => { if (!unlocked(t)) { about(t); return; } save.thief = t.id; keep(); for (const x of $('thieves').children) x.setAttribute('aria-pressed', x.dataset.id === t.id); line(); }); return b; }));
    shop(); $('stylesTitle').hidden = $('styles').hidden = !Object.values(save.styles).some(k => k > 0); $('styles').replaceChildren(el('p', 'small', 'Rob two floors and get out. Ghost: no chases, nobody woken. Trickster: fool, flatten or rob five people. Daredevil: three close calls.'), ...Object.entries(C.STYLES).map(([k, S]) => { const d = el('div', 'card'), h = C.MARKS.filter(m => save.styles[k] >= m).length, s = el('span', 'stars', '★'.repeat(h) + '☆'.repeat(3 - h)); s.setAttribute('aria-label', `${h} of 3 stars`); d.append(el('strong', '', S.name), s, el('small', '', some(save.styles[k], 'run'))); return d; }));
    $('papers').replaceChildren(...(save.papers.length ? [...save.papers.slice(0, 1).map(paper), ...(C.JOBS.hotel.some(j => j.thanks && !save.jobs.includes(j.id)) || save.keys.some(wish) ? [advert()] : []), ...save.papers.slice(1).map(paper)] : [card('No news yet', 'Every robbery makes the front page.')])); fold();
    const line = () => { about(thief()); shop(); }; about(thief()); aim(at);
    const says = $('chat'); says.hidden = !save.chat; if (save.chat) { const c = el('canvas'), p = el('p'); c.width = 150; c.height = 174; c.id = 'chatFace'; portrait(c, save.chat.who, 0.4, 7); p.append(el('b', '', C.THIEVES.find(t => t.id === save.chat.who).name), el('span', '', save.chat.text)); says.replaceChildren(c, p); }
    $('wall').replaceChildren(...(save.stories.length ? save.stories.map(s => card(s.title || 'A bag', s.text, '', s.chain)) : [card('Nothing here yet', 'Bring out another thief’s bag, or lose one of your own, and its story goes on this wall.')]));
  }
  // Older front pages wait behind one button. Opening them moves on to the first one.
  function fold() {
    const all = [...$('papers').querySelectorAll('button.paper')], old = all.slice(2); if (old.length < 2) return; for (const d of old) d.hidden = true;
    const b = el('button', '', `Show all ${all.length} front pages`); b.id = 'allPapers'; b.addEventListener('click', () => { for (const d of old) d.hidden = false; b.remove(); old[0].focus({ preventScroll: true }); }); $('papers').append(b);
  }
  // Sent here by 'Tap to buy': the thing itself is lit, and brought into view.
  function aim(at) { const w = wants()[0]; if (!w || w.key || save.cash < w.price || at !== (w.den ? 'parlour' : 'workshop')) return; const b = document.querySelector(`.den [data-buy=${w.id}]`); b.classList.add('aim'); if (b.getBoundingClientRect().bottom > innerHeight - 90) b.scrollIntoView({ block: 'center' }); }
  const AHEAD = t => [`${t.better}`, `${C.MOVES[t.move].name} lasts longer`, 'Start each run with the move half charged'];
  // Clothes are only for looks. A row of four: plain, then three to earn, with what each one asks for underneath.
  // Each picture is painted once, when it first comes into view, and kept: opening the hideout paints none of them.
  const models = {}, near = new IntersectionObserver(list => { for (const { isIntersecting, target: c } of list) if (isIntersecting) { near.unobserve(c); if (toPaint.push(c.paint) === 1) requestAnimationFrame(painting); } }, { rootMargin: '60px' });
  function modelled(w, h, who, wear) { const id = [w, who, wear].join(); if (models[id]) return models[id]; const c = models[id] = el('canvas'), s = w * 3 / (who === 'flourish' ? 92 : 76); c.width = w * 3; c.height = h * 3; c.paint = pose => { const k = c.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, c.width, c.height); k.setTransform(s, 0, 0, s, c.width / 2, c.height - 6 * s); Sprites.thief(k, who, { face: 'down', m: 0, t: 0.4, w: 0, wear, ...pose }); }; near.observe(c); return c; }
  // Tapped: once round, so an outfit not earned yet can be seen from every side as a dark shape.
  function turn(c) { if (calm.matches) return; clearInterval(c.going); const round = [{ face: 'side' }, { face: 'up' }, { face: 'side', flip: true }, {}], go = () => { c.paint(round.shift()); if (!round.length) clearInterval(c.going); }; go(); c.going = setInterval(go, 260); }
  function dressUp(who, id) { if (id) save.wear[who] = id; else delete save.wear[who]; Outfits.put(save.wear); keep(); }
  function clothes(t) {
    const box = $('clothes'), list = unlocked(t) && (save.runs > 3 || save.robes.length) ? Outfits.of(t.id) : [], todo = el('ul'), rail = el('div', 'rail'), on = () => save.wear[t.id] || ''; box.hidden = !list.length; if (!list.length) return box.replaceChildren();
    rail.append(...[{ id: '', name: 'Plain' }, ...list].map(o => {
      const mine = !o.id || save.robes.includes(o.id), b = el('button', mine ? '' : 'locked'); b.append(modelled(72, 86, t.id, o.id), el('span', '', o.name));
      if (mine) { b.dataset.wear = o.id; b.setAttribute('aria-label', o.id ? o.name : 'Plain clothes'); b.setAttribute('aria-pressed', on() === o.id); b.addEventListener('click', () => { turn(b.firstChild); dressUp(t.id, o.id); for (const x of rail.children) if ('wear' in x.dataset) x.setAttribute('aria-pressed', x.dataset.wear === on()); if (save.chat && save.chat.who === t.id && $('chatFace')) portrait($('chatFace'), t.id, 0.4, 7); }); return b; }
      const li = el('li'); li.append(el('b', '', o.name + ':'), ' ' + o.goal); todo.append(li); b.setAttribute('aria-label', `${o.name}, not earned yet. ${o.goal}`); b.addEventListener('click', () => { turn(b.firstChild); for (const x of todo.children) x.classList.toggle('lit', x === li); }); return b;
    })); box.replaceChildren(el('h3', '', 'Outfits'), el('p', 'small', todo.children.length ? `Just for looks. Earn each as ${t.name}, then get out.` : 'Just for looks. You have them all.'), rail, ...(todo.children.length ? [todo] : []));
  }
  // At the end of a run: a new outfit, and a button to put it on there and then.
  const wearing = b => { const o = Outfits.byId(b.dataset.robe), on = save.wear[o.who] === o.id; b.textContent = on ? 'Wearing it' : 'Wear it'; b.classList.toggle('on', on); };
  function robe(o) { const d = el('div', 'card robe job done'), b = el('button'); b.dataset.robe = o.id; wearing(b); b.addEventListener('click', () => { dressUp(o.who, o.id); document.querySelectorAll('[data-robe]').forEach(wearing); }); d.append(modelled(76, 90, o.who, o.id), el('strong', '', `New outfit: ${o.name}`), el('small', '', o.note), b); return d; }
  function about(t) {
    clothes(t);
    const m = C.MOVES[t.move], k = rank(t), c = el('canvas'), box = $('about'), next = C.RANKS[k], q = c.getContext('2d'); c.width = c.height = 186; q.setTransform(3, 0, 0, 3, 93, 93); Sprites.power(q, t.move); box.replaceChildren(c, el('strong', '', m.name), el('small', '', m.text));
    box.append(el('small', 'saving', unlocked(t) ? `${t.name}: ${t.line}. ${k > 1 ? t.better : t.good}.` : `${t.name} joins you after ${some(t.need - save.jobs.length, 'more job')}. ${t.good}.`)); if (!unlocked(t)) return;
    const b = el('div', 'saving'), top = el('span', 'row'), bar = el('i'), fill = el('span'); if (!next) { b.append(el('span', '', 'Top rank. Nothing left to prove.')); box.append(b); return; }
    fill.style.width = save.rep[t.id] / next * 100 + '%'; bar.append(fill); top.append(el('span', '', `Rank ${k + 1}: ${AHEAD(t)[k - 1]}`), el('b', '', `${n(save.rep[t.id])} of ${n(next)}`)); b.append(top, bar); box.append(b);
  }
  const chaching = () => { wake(); Music.play('buy'); buzz(25); };
  const paired = P => P.tool ? save.kit.includes(P.tool) : P.thief ? me() === P.thief : P.rank ? rank() >= P.rank : false;
  // A pairing is only shown once its other half means something to this player.
  const met = P => paired(P) || (P.loot ? save.seen.includes(P.loot) : P.spot === 'panel' ? save.seen.includes('mood') : P.spot === 'treasure' ? save.tools.length > 0 : true);
  const slots = () => C.CARRY + (save.tools.includes('pockets') ? 1 : 0);
  function shop(news) {
    $('purse').textContent = `${n(save.cash)} to spend`; $('shopLine').classList.toggle('say', !!news); $('shopLine').textContent = news || `Buy gadgets with stolen money, then carry any ${slots()} on each run.`;
    $('shop').replaceChildren(...Object.entries(C.TOOLS).map(([id, k]) => {
      const mine = save.tools.includes(id), on = save.kit.includes(id) || (mine && id === 'pockets'), b = el('button', !mine && save.cash < k.price ? 'far' : ''), c = el('canvas'), s = el('span', '', k.name); c.width = c.height = 138; const q = c.getContext('2d'); q.setTransform(2.9, 0, 0, 2.9, 69, 69); Sprites.tool(q, id); b.dataset.buy = id;
      s.append(el('em', '', on ? 'Carrying' : mine ? 'Tap to carry' : `Buy for ${n(k.price)}`)); b.append(c, s, el('small', '', k.text)); const P = C.PAIRS[id]; if (P && met(P)) { const lit = on && paired(P), w = el('small', lit ? 'goes lit' : 'goes'); w.append(el('b', '', `${lit ? '✓' : '+'} ${P.name}:`), ` ${P.text}`); b.append(w); } if (mine) b.setAttribute('aria-pressed', on);
      b.addEventListener('click', () => {
        let say = '';
        if (!mine) { if (save.cash < k.price) return shop(`You need ${n(k.price - save.cash)} more for the ${k.name}.`); save.cash -= k.price; save.tools.push(id); if (id !== 'pockets' && save.kit.length < slots()) save.kit.push(id); chaching(); say = id === 'pockets' ? 'Bigger Pockets bought. Pick a third gadget.' : `${k.name} bought. ${save.kit.includes(id) ? 'You’re carrying it.' : 'Tap it again to carry it.'}`; }
        else if (id === 'pockets') say = 'Always on. Carry three gadgets.';
        else if (on) save.kit = save.kit.filter(x => x !== id);
        else { const out = save.kit.length >= slots() ? save.kit.shift() : null; save.kit.push(id); say = out ? `${C.TOOLS[out].name} left at home.` : ''; }
        keep(); shop(say);
      }); return b;
    }));
  }
  function paper(p) { const d = Press.card(p, () => performance.now() - openedAt > 350), c = el('canvas'); c.width = 150; c.height = 174; portrait(c, p.who, 0.4, 7, p.wear || ''); d.append(el('span', 'mast', 'The Morning Swag'), el('strong', '', p.text), c); if (p.note) d.append(el('small', 'note', p.note)); return d; }
  const GRUMBLES = ['Bit draughty!', 'Nice shoes. Not.', 'You walk funny!', 'Left! No, LEFT!', 'Is that a guard?', 'I hate stairs!', 'Seen better vaults!'];
  const advert = () => { const d = el('div', 'card paper ad'); d.append(el('span', 'mast', 'Wanted'), el('p', '', C.VANE), el('small', 'note', (l => l ? `Lord Aloysius Vane. Now looking for ${the(wish(l))}, last seen at ${L[l].name.replace('The', 'the')}.` : 'Lord Aloysius Vane. See the jobs at the Grand Hotel.')(save.keys.findLast(wish)))); return d; };
  const tell = (title, text, chain) => { save.stories.unshift({ title, text, chain: chain.map(c => ({ ...c })) }); save.stories.length = Math.min(12, save.stories.length); };

  // ---- a run
  // Every building can be robbed once before you own its keys.
  const mine = seed => C.newRun(save.loc, seed, save.bags, save.tools.includes('pockets') ? ['pockets', ...save.kit] : save.kit, !save.seen.includes('start') && !save.hard.on, perk(), save.hard.on, wish(save.loc)), roll = () => 1 + Math.floor(Math.random() * 1e9);
  // The next run's number is picked on the street, so its first floor can be painted before it is asked for. Anything that changes the run or the picture picks another.
  let next = null; const terms = () => JSON.stringify([save.loc, me(), save.wear[me()], save.tools, save.kit, save.seen.includes('start'), perk(), save.hard.on, wish(save.loc), save.bags.filter(b => b.loc === save.loc).map(b => [b.id, b.floor, b.value]), save.lite, view.s]);
  function begin() {
    if (!save.keys.includes(save.loc)) { const id = save.loc, more = C.KEYS[id] - save.cash; if (save.tried.includes(id)) { save.loc = 'hotel'; keep(); return street(`You’ve had your free go at ${L[id].name.replace('The', 'the')}. ${more > 0 ? `Steal ${n(more)} more to buy the keys.` : 'Tap its name to buy the keys.'}`); } save.tried.push(id); keep(); }
    wake(); { const ok = next && next.terms === terms(); run = mine(ok ? next.seed : roll()); if (ok) Scenery.meant(run.floor); next = null; } run.green = save.runs < 3; run.odd = save.runs >= 5; away = null; play(); smash(); if (harder()) { const ask = run.floor.ask, say = () => hint(ask ? `${harderLine()} ${cap(the(ask))} is on this floor.` : harderLine(), 7), then = after; if (mode === 'lesson') after = () => { then(); say(); }; else say(); }
  }
  // ---- the daily heist: one building a day, the same floors, thief and tools for everybody, one try. It counts as used once the first stairwell is reached.
  const today = () => C.dailyOf(C.dayOf(new Date())), used = () => [0, 1].includes(save.daily.day - today().day), soon = () => ['Today’s building is open', 'A new building opens tomorrow', 'A new building opens in two days'][Math.max(-1, Math.min(1, save.daily.day - today().day)) + 1], /* a day ahead: the clock went back over midnight, as it does on the way west */ where = loc => L[loc].name.replace('The ', ''), nameOf = who => C.THIEVES.find(t => t.id === who).name;
  function dailyButton(b) { const open = save.runs > 2, d = today(), done = used(); b.hidden = !open; if (!open) return; b.classList.toggle('done', done); b.replaceChildren(el('strong', '', 'Daily heist'), el('span', '', done ? save.daily.out ? `Out with ${n(save.daily.total)}` : save.daily.f ? `Caught on floor ${save.daily.f}` : 'Under way' : `${where(d.loc)}, as ${nameOf(d.who)}`)); }
  function dailySheet() {
    if (used() && !save.daily.over) return dailyLost(); if (used()) return dailyResult(); const d = today(), t = C.THIEVES.find(t => t.id === d.who); mode = 'bag'; away = null;
    sheet('Daily heist', 'The same floors for everyone today, ' + (d.rule ? 'with no gadgets or ranks, ' : '') + 'and you get one try. What you bank is yours to keep.', [['building', where(d.loc)], ['you play as', t.name], ['your best', save.daily.best ? n(save.daily.best) : 'None yet']], [...(C.RULES[d.rule] ? [card(`Tonight: ${C.RULES[d.rule].name}`, C.RULES[d.rule].line)] : []), card(`${t.name}: ${t.line}`, `${t.good}. Special move: ${C.MOVES[t.move].name}.`), d.rule ? '' : card('A fair start', 'No gadgets, no ranks and no lost bags, so everyone has the same chance.')], ['Not now', '', () => street()], ['Start', 'One try', () => dailyBegin(d)], true);
  }
  const ruleLine = () => { const x = run && C.ruleOf(run.rule); return harderLine() || (x ? `${x.name}: ${x.line}` : ''); };
  function dailyBegin(d) { wake(); next = null; run = C.newRun(d.loc, d.seed, [], [], false, C.perkOf(C.THIEVES.find(t => t.id === d.who), 1), d.rule); run.daily = { day: d.day, who: d.who, marks: [] }; run.odd = true; document.documentElement.dataset.place = d.loc; away = null; play(); smash(); }
  const dailyCard = () => { const d = el('div', 'card share'); d.append(el('pre', '', C.dailyText(document.title, save.daily, n))); return d; };
  function dailyResult() { const d = save.daily; mode = 'bag'; sheet(d.out ? `Out with ${n(d.total)}` : `Caught on floor ${d.f}`, `That was today’s try. ${soon()}.`, [['your best', n(d.best)], ['days played', n(d.n)]], [dailyCard()], ['Back', '', () => street()], ['Share', '', shareDaily], true); }
  function dailyLost() { mode = 'bag'; sheet('Today’s try is used', `It never finished. ${soon()}.`, [['your best', save.daily.best ? n(save.daily.best) : 'None yet']], [], ['Back', '', () => street()], ['Break in', '', begin], true); }
  async function shareDaily() {
    const link = window.top === window && /^https:$/.test(location.protocol) ? '\n' + location.origin + location.pathname : '', text = C.dailyText(document.title, save.daily, n) + link, say = t => { const b = $('right'); if (b.firstChild && b.firstChild.data === 'Share') { b.replaceChildren('Share', el('small', '', t)); } };
    try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); return say('Copied. Paste it anywhere'); } catch { /* not allowed here: try the old way */ }
    try { const a = el('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (ok) return say('Copied. Paste it anywhere'); } catch { /* nor that */ }
    const p = document.querySelector('.share pre'); if (p) getSelection().selectAllChildren(p); say('Hold the text above to copy it');
  }
  // The try is used up at the first stairwell, or when it ends. Each floor is marked as robbed, quietly or not; coming back to the same stairwell changes nothing.
  function dailyUse() { const D = run.daily; if (save.daily.day !== D.day) save.daily = { ...save.daily, day: D.day, over: false, out: false, f: 0, total: 0, loc: run.loc, who: D.who, marks: [], n: save.daily.n + 1 }; }
  function dailyFloor() { const M = run.daily.marks, i = run.f - run.from; if (M[i] === undefined) M[i] = (run.quiet ?? run.unseen) ? 1 : 0; dailyUse(); }
  function dailyFinish(how) {
    dailyUse(); const D = run.daily, out = how === 'banked', kept = out ? 0 : C.value(run.load.filter(i => i.kind === 'coins')), total = C.value(run.load) - kept, f = out ? C.robbed(run) : run.f, record = out && total > save.daily.best;
    Object.assign(save.daily, { over: true, out, f, total, marks: [...D.marks], best: record ? total : save.daily.best }); save.cash += out ? total : kept; save.banked += out ? total : kept; save.run = null; const prize = out ? curio(run.load) : []; keep();
    return { total, kept, daily: true, cards: [dailyCard(), ...prize, ...(record && save.daily.n > 1 ? [card('Your best daily heist yet', '')] : []), card(soon(), out && total ? 'The money is yours to spend.' : '')] };
  }
  for (const id of ['daily', 'daily2']) $(id).addEventListener('click', () => { front(false); dailySheet(); });
  // Every run starts by dropping in through the skylight.
  function smash() { if (mode === 'lesson') return; fall = 1; Music.play('breakin'); for (let i = 0; i < 14; i++) spark(run.x, run.y - 30, ['#dff6ff', '#9fdcf2', '#ffffff'][i % 3], 150, 0.7); }
  // The first time the game opens you are already running. Time stands still until you touch the screen.
  function coldOpen() {
    run = C.newRun('hotel', 39, save.bags, [], true, thief().perk); C.midway(run); run.green = true; away = null; mode = 'play'; fx = []; stick = null; acc = 0; wipe = 0; toss = trick = false; only(null); hud(); held = true; heat = 1; document.documentElement.dataset.place = 'hotel'; $('cold').hidden = false;
  }
  const RIM = { magpie: '#8ff0ea', velvet: '#d9a0ff', pocket: '#ff9d5c', dapper: '#ffd23f', biscuit: '#ff9a86', nan: '#ff9ccb', flourish: '#b6f36a' };
  const spark = (x, y, c, v = 90, life = 0.6, r = 3) => { const a = Math.random() * 6.28, q = v * (0.4 + Math.random() * 0.6); fx.push({ dot: true, x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * 0.35, g: v * 2.2, c, r, t: 0, life: life * (0.6 + Math.random() * 0.4) }); };
  // The lift's ride: a picture and its sounds before the room, or until a tap. The run has not moved yet: no clock ticks, and closing the game now is the same as closing it on the stairs.
  let trip = null; const RIDE = 1.6;
  function board(f) { const mine = run; mode = 'ride'; only(null); $('hud').hidden = true; $('ride').hidden = false; $('ride').focus({ preventScroll: true }); trip = { t: 0, end() { if (run !== mine || mode !== 'ride') return; trip = null; $('ride').hidden = true; Music.drop(); C.enter(run, f, 'lift'); play(); } }; Music.play('lift-shut'); Music.play('lift-ride', { at: .32, secs: 1.2, hold: true }); }
  $('ride').onclick = () => { if (trip && trip.t > 0.25) trip.end(); };
  function play() {
    mode = 'play'; owed = null; fx = []; stick = null; wipe = 1; streak = 0; toss = trick = power = false; acc = 0; only(null); hud(); const F = run.floor, note = noteOf(F); icon();
    const odd = run.daily && run.f === run.from && C.ruleOf(run.rule); if (odd) hint(`${odd.name}: ${odd.line}`, 5); else if (F.ask) hint(`${cap(the(F.ask))} is on this floor.${C.ODD[F.ask].tip ? ` ${C.ODD[F.ask].tip}.` : ''}`, 5); else if (F.owner && run.f < 4 && save.runs < 6) hint(`Grab ${C.NAMED[F.owner.thing]}, then run for the stairs!`, 4); else if (note) hint(note, 4); else if (F.mood) hint(F.guards.some(d => d.jewels) ? 'On alert: a guard is moving the jewels.' : 'The guards are wary. An alarm box on the wall calms things down.', 4); else if (run.f === 2 && save.runs && save.runs < 5) hint('Tiptoe behind a calm guard to pick their pocket. Never touch one who is searching.', 5); else hint('');
    if (F.mood) Music.play('arrive', { mood: F.mood });
    const once = [[run.f === 1, 'start'], [F.kind === 'top', 'top' + cap(run.loc)], [run.perk.move && run.nerve >= 1, 'move'], [F.show && F.show !== 'top', F.show], [F.cams.length, 'camera'], [F.guards.some(d => d.type === 'chief'), 'chief'], [F.guards.some(d => d.type === 'dozy'), 'dozy'], [F.guards.some(d => d.jewels) && !C.law(run).grip, 'jewels'], [F.folk, F.folk && F.folk.id], [F.cart, 'cart'], [F.sw, 'lights'], [F.safe, 'safe'], [F.vents.length, 'vent'], [F.guards.some(d => d.dog), 'dog'], [F.belts.length, 'belts'], [F.roll && run.loc === 'ship', 'roll'], [F.tune, 'tune'], [F.barrels.length, 'barrel'], [F.spots.length, 'spots'], [F.guards.length, 'guard'], [F.guards.length, 'noise'], [F.loot.some(l => l.kind === 'bag' && l.bag.cpu), 'bag'], [F.plinths.length, 'pose']]; if (house().once) once.splice(3, 0, ...house().once(F, run)); const skip = house().skip ? house().skip(F) : []; for (const [on, id] of once) if (on && !skip.includes(id) && !save.seen.includes(id)) { const say = $('hint').classList.contains('off') || $('hint').textContent === note ? '' : $('hint').textContent; lesson(id, () => { mode = 'play'; if (say) hint(say, 4); }); break; }
  }
  function hud() {
    const w = C.burden(run), F = run.floor; $('floor').textContent = 'Floor ' + run.f; $('cash').textContent = n(C.value(run.load)); const mood = F.tune && C.hushed(F) ? 'Silence!' : F.tune && !F.alarm && C.tuneIn(F) < C.T.tune.warn ? 'Get ready' : F.ride > 0 ? `Hold on: ${Math.ceil(F.ride)}` : F.alarm ? 'Run!' : house().mood && house().mood(F, run) || (F.mood > 1 && F.stage === 1 ? 'On alert' : ['All calm', 'Getting wary', 'Searching'][F.stage]); if ($('mood').textContent !== mood) $('mood').textContent = mood;
    $('bagLabel').textContent = w ? `Weight ${w}, speed ${Math.round(C.speed(run) * 100)}%` : 'Bag empty'; if (run.banana) $('bagLabel').textContent += ', banana ready'; $('bagBar').style.width = Math.min(100, w / 35 * 100) + '%';
    const k = run.trick, b = $('trick'); b.hidden = !k; if (k) { const on = k.left > 0, s = on ? `${C.TRICKS[k.id].name} ${Math.ceil(k.left)}` : `Use ${C.TRICKS[k.id].name}`; b.disabled = on; if (b.textContent !== s) b.textContent = s; }
    const v = $('move'), W = run.floor.twin && !run.floor.twin.done ? run.floor.twin : null, P = W || run.power, show = !!run.perk.move; v.hidden = !show; $('foot').classList.toggle('has', show); const full = Math.round((P ? Math.max(0, P.left / P.secs) : run.nerve) * 100); if (show && v.dataset.n !== String(full)) { v.dataset.n = full; v.style.setProperty('--n', full); } v.classList.toggle('ready', W ? C.canSwap(run) : !P && run.nerve >= 1); v.classList.toggle('on', !!P); if (v.classList.contains('swap') !== !!W) { v.classList.toggle('swap', !!W); icon(!!W); }
  }
  const bump = () => { const c = $('cash'); c.classList.remove('up'); void c.offsetWidth; c.classList.add('up'); };
  const star = (x, y, size, fill) => { if (!calm.matches) fx.push(Feel.star(x, y, size, fill)); };
  function icon(go) { const m = run.perk.move, q = $('move').firstChild.getContext('2d'); if (!m) return; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 162, 162); q.setTransform(3, 0, 0, 3, 81, 81); Sprites.power(q, go ? 'swap-go' : m); $('move').setAttribute('aria-label', go ? 'Swap places' : C.MOVES[m].name); }
  const pop = (x, y, text, c) => fx.push({ x, y, text, c, t: 0, life: 1.2 }), shout = (x, y, text, c = '#fff', size = 34) => fx.push({ x, y, text, c, size, t: 0, life: 1 }), burst = (x, y, k) => fx.push({ x, y, burst: k, t: 0, life: 0.55 });

  function sheet(title, lead, stats, cards, left, right, solid) {
    $('right').disabled = false;
    only('sheet'); $('sheet').classList.remove('pick'); $('sheet').classList.toggle('solid', !!solid); $('sheet').classList.remove('free'); $('title').textContent = title; $('lead').textContent = lead; $('lead').hidden = !lead; $('stats').hidden = !stats.length;
    $('stats').replaceChildren(...stats.map(([k, v]) => { const d = el('div'); const e = el('dd'); e.append(v); d.append(el('dt', '', k), e); return d; })); $('tricks').replaceChildren(); $('cards').replaceChildren(...cards);
    for (const [e, b] of [[$('left'), left], [$('right'), right]]) { e.textContent = b[0]; if (b[1]) e.append(el('small', '', b[1])); }
    onLeft = left[2]; onRight = right[2]; openedAt = performance.now();
  }
  // The switches for comfort, and how smoothly this phone draws. On the Options sheet and on the pause sheet.
  function options() {
    const box = el('div', 'opts'), row = (name, about, is, flip) => { const b = el('button', 'opt'); b.append(el('span', '', name), el('i'), el('small', '', about)); b.setAttribute('role', 'switch'); const show = () => b.setAttribute('aria-checked', is()); show(); b.onclick = () => { flip(); keep(); show(); }; box.append(b); };
    row('Sound', 'Music and effects', () => save.sound, () => { save.sound = !save.sound; Music.toggle(save.sound); wake(); soundLabel(); });
    if (navigator.vibrate) row('Vibration', 'A buzz when you grab, crash or get seen', () => save.buzz, () => { save.buzz = !save.buzz; buzz(30); });
    if (!calm.matches) row('Shaking', 'The view jolts when something hits hard', () => save.shake, () => { save.shake = !save.shake; });
    row('Lighter drawing', 'Less sharp, but smoother on a slow phone', () => !!save.lite, () => { save.lite = !save.lite; beat.clear(); save.pace = null; line.textContent = smooth(); size(); });
    const smooth = () => save.pace ? `How smoothly it runs here: ${save.pace[0]} pictures a second, ${save.pace[1]} at the slowest.` : 'Play a floor or two to see how smoothly it runs here.', line = el('p', 'small', smooth()); box.append(line); return box;
  }
  $('options').addEventListener('click', () => { mode = 'bag'; sheet('Options', '', [], [options()], ['How to play', '', () => $('rules').click()], ['Done', '', () => street()], true); });
  // One of several cards can be chosen. Returns the current choice through get().
  function choices(box, list, first) { let now = first; const all = list.map(([id, title, text, note, chain]) => { const b = el('button', 'card'); b.append(el('strong', '', title)); if (text) b.append(el('small', '', text)); if (note) b.append(el('em', '', note)); if (chain) b.append(story(chain)); b.addEventListener('click', () => { now = id; paint(); }); b.dataset.id = id; return b; }); const paint = () => all.forEach(b => b.setAttribute('aria-pressed', b.dataset.id === String(now))); paint(); box.append(...all); return () => now; }
  function door(f, show) {
    const F = C.peek(run, f, show), dogs = F.guards.filter(d => d.dog).length, men = F.guards.filter(d => !d.dog && !d.post).length, more = C.plug(run.loc), who = [dogs ? dogs > 1 ? `${dogs} dogs` : 'a dog' : '', men ? some(men, 'guard') : '', more.who ? more.who(F) : ''].filter(Boolean).join(' and '), extra = [F.spots.length && F.kind !== 'show' && some(F.spots.length, 'spotlight'), F.cams.length && some(F.cams.length, 'camera'), F.safe && 'a safe', F.folk && { walker: 'a sleepwalker', tour: 'a tour party', wrapper: 'a gift wrapper', conga: 'a conga line', understudy: 'an understudy', ...more.walks }[F.folk.id], ...(house().door ? house().door(F) : [])].filter(Boolean).map(s => ', ' + s).join('');
    const jewels = F.guards.find(d => d.jewels), loot = F.loot.filter(l => l.kind !== 'bag'), prize = loot.find(l => l.prize), own = F.owner && loot.find(l => l.treasure && !l.prize), bag = F.loot.find(l => l.kind === 'bag'), notes = F.ask ? [cap(the(F.ask)) + ' is up there'] : [];
    if (jewels) notes.push(`One guard is carrying a jewel case worth ${n(jewels.jewels)}`); if (prize) notes.push(`${cap(PRIZE[prize.kind] || C.THING[prize.kind] || prize.kind)} is worth ${n(prize.v)}`); if (own) notes.push(`${C.NAMED[F.owner.id]} is asleep beside ${C.NAMED[own.kind]}, worth ${n(own.v)}`); if (bag) notes.push(`${bagName(bag.bag)} is here: ${n(bag.v)}, lost by ${losers(bag.bag.chain)}${bag.bag.chain.at(-1).how && !(bag.bag.chain.length > 1 && !show) ? ` (${bag.bag.chain.at(-1).how.toLowerCase()})` : ''}`);
    if (!save.runs && !C.isShow(f)) return ['plain', `Floor ${f}`, `${who[0].toUpperCase()}${who.slice(1)}. ${n(loot.reduce((s, l) => s + l.v, 0))} of loot up there.`, '', null];
    return [show ? 'show' : 'plain', `Floor ${f}: ${F.kind === 'top' ? L[run.loc].top.name : L[run.loc].names[F.kind]}`, `${who[0].toUpperCase()}${who.slice(1)}${extra}. ${n(loot.reduce((s, l) => s + l.v, 0) + (jewels ? jewels.jewels : 0) + (F.folk && F.folk.v || 0))} of loot up there. ${save.runs < 2 && !show || F.kind === 'vault' && own ? '' : noteOf(F)}`, notes.join('. '), bag && !show && save.runs > 2 && bag.bag.chain.length > 1 ? bag.bag.chain.slice(-3) : null];
  }
  // Two ways up from floor 4, side by side: what each offers in a line, then the next three floors at a glance.
  const WAYS = { hotel: { usual: 'Through the kitchens', quiet: 'The guest wing', rich: 'The penthouse stairs' }, museum: { usual: 'Through the galleries', quiet: 'The fossil hall', rich: 'The observatory' }, ship: { usual: 'Through the cabins', quiet: 'The crew stairs', rich: 'First class' } };
  function waysUp(side) {
    const about = v => n(Math.round(v / 100) * 100), all = [null, side].map(s => ({ s, ...{ list: C.ahead(run, s) } })), sum = w => w.list.reduce((t, a) => t + a.loot, 0), men = w => w.list.reduce((t, a) => t + a.guards + a.dogs, 0), even = men(all[0]) === men(all[1]), line = { usual: 'The usual way. Loot:', quiet: even ? 'As many guards, and less loot:' : 'Fewer guards, but less loot:', rich: even ? 'As many guards, but more loot:' : 'More guards, but more loot:' };
    const get = choices($('cards'), all.map(w => [w.s || 'usual', WAYS[run.loc][w.s || 'usual'], `${line[w.s || 'usual']} ${about(sum(w))}.`]), 'usual');
    all.forEach((w, i) => { const row = el('span', 'ahead'); for (const a of w.list) { const d = el('span'); d.append(el('b', '', `Floor ${a.f}`), el('u', '', about(a.loot)), el('i', '', a.guards ? some(a.guards, 'guard') : 'No guards'), el('i', '', a.dogs ? `${a.guards ? 'and ' : ''}${some(a.dogs, 'dog')}`.replace('1 dog', 'a dog') : ''), el('i', '', a.cams ? some(a.cams, 'camera') : ''), el('i', 'lost', a.bag ? 'a lost bag' : '')); row.append(d); } $('cards').children[i].append(row); });
    return () => get() === 'usual' ? null : get();
  }
  // How the building feels, as lamps you can read at a glance.
  const lamps = k => { const d = el('span', 'lamps m' + k); d.append(el('i'), el('i'), C.MOOD[k]); return d; };
  const heavy = () => { const w = C.burden(run); return w > 20 ? 'Very heavy' : w > 11 ? 'Heavy' : w > 4 ? 'Medium' : 'Light'; };
  // Leaving one thing behind on the stairs. Nothing goes until you've seen what it changes, and the good pieces ask twice.
  const PLAIN = { watch: 'Watch', phone: 'Phone', laptop: 'Laptop', painting: 'Painting', vase: 'Vase', gold: 'Gold bar', statue: 'Statue', case: 'Jewel case' }, named = i => i.bag ? i.bag.cpu ? `${C.own(i.bag.name)} bag` : 'Your old bag' : i.kind in PLAIN ? PLAIN[i.kind] : C.THING[i.kind] || 'Loot';
  function ditch() {
    mode = 'ditch'; const now = C.feel(run), pc = x => Math.round(x * 100) + '%'; let k = -1, sure = false;
    const back = () => stairs(), was = (a, b, w) => { const s = el('span', '', a); s.append(el('small', '', b === null ? 'now' : a === b ? 'no change' : `${w ? w + ', ' : ''}was ${b}`)); return s; };
    const show = () => {
      const q = k < 0 ? now : C.without(run, k), item = run.load[k], num2 = (key, f, up, down) => was(f(q[key]), k < 0 ? null : f(now[key]), q[key] > now[key] ? up : down); sure = false;
      $('stats').replaceChildren(...[['in the bag', num2('v', n, '', '')], ['speed', num2('speed', pc, 'faster', 'slower')], ['noise', num2('noise', pc, 'louder', 'quieter')]].map(([t, v]) => { const d = el('div'), e = el('dd'); e.append(v); d.append(el('dt', '', t), e); return d; }));
      $('right').disabled = k < 0; $('right').textContent = 'Leave it here'; $('right').append(el('small', '', !item ? 'Pick one first' : item.bag ? `It goes back to floor ${item.bag.floor}` : `Give up ${n(item.v)}`));
    };
    const cards = run.load.map((i, at) => ({ i, at })).filter(({ i }) => C.canDitch(i)).sort((a, b) => b.i.w - a.i.w).map(({ i, at }) => { const b = el('button', 'card'), c = el('canvas'), t = el('span'); c.width = c.height = 132; const q = c.getContext('2d'); q.setTransform(3, 0, 0, 3, 66, 84); Scenery.item(q, { x: 0, y: 0, kind: i.kind, on: false, bag: i.bag, spent: i.spent, v: i.v, tiers: i.tiers, ice: i.ice }, 1); t.append(el('strong', '', named(i)), el('small', '', `${n(i.v)}, ${i.w < 0 ? 'lifts ' + -i.w : 'weighs ' + i.w}${house().about && house().about(i) ? `, ${house().about(i)}` : i.kind === 'cake' ? `, ${some(i.tiers || C.CAKE.tiers, 'tier')}` : i.kind !== 'portrait' ? '' : i.looks >= C.FRAME.looks ? ', worn out' : `, ${some(C.FRAME.looks - (i.looks || 0), 'look')} left`}`)); b.append(c, t); b.setAttribute('aria-pressed', false); b.addEventListener('click', () => { k = at; for (const x of $('cards').firstChild.children) x.setAttribute('aria-pressed', x === b); show(); }); return b; }), grid = el('div', 'things'); grid.append(...cards);
    sheet('Leave something behind?', 'You can’t come back for it.', [['', '']], [grid], ['Keep it all', '', back], ['Leave it here', '', () => {
      if (k < 0) return; if (C.precious(run, k) && !sure) { sure = true; openedAt = performance.now(); $('right').replaceChildren('Yes, leave it', el('small', '', run.load[k].kind === run.ask ? 'Lord Vane wants it' : `Really give up ${n(run.load[k].v)}?`)); buzz(20); return; }
      const i = C.ditch(run, k); $('right').disabled = false; Music.play('drop'); buzz(25); if (i) stairs();
    }]); $('sheet').classList.add('pick'); show();
  }
  // The mystery lift beside the stairs. It says how rich and how risky, but never what is inside.
  function lift(f) { const pick = choices($('cards'), [door(f, false), ['lift', 'A strange old lift', `Very risky. ${n(C.peek(run, f, 'lift').promise)} or more inside.`]], 'plain'), b = $('cards').lastChild, c = el('canvas'); c.id = 'liftArt'; c.width = 276; c.height = 324; b.classList.add('lift'); b.append(c); Lift.cage(c.getContext('2d'), 276, 324, 0, true); return pick; }
  const strange = e => { const s = Lift.say(e); if (s) pop(e.x, e.y - (e.type === 'bumper' ? 34 : 56), s[0], s[1]); if (['bumper', 'fetched', 'wrongone'].includes(e.type)) burst(e.x, e.y - 14, 10); if (['swat', 'smack', 'gasp', 'jackpot', 'bopped', 'slapped', 'launch'].includes(e.type)) { shake = Math.max(shake, 0.28); buzz(30); } if (e.type === 'smack') star(e.x, e.y - 30, 44); };
  function stairs() {
    Tally.mark(run); if (run.daily) dailyFloor(); if (C.isTop(run.f)) return bank(); mode = 'stairs'; const first = run.cold; if (first) { run.cold = false; run.seed = 1 + Math.floor(Math.random() * 1e9); } run.fresh = run.daily ? [] : unmet(); if (save.runs < 2 && !save.seen.includes('mood')) run.alert = 0; const v = C.value(run.load), f = run.f + 1, two = C.isShow(f), coins = C.value(run.load.filter(i => i.kind === 'coins')), level = save.runs, met = v && level > 1 && !run.daily ? C.JOBS[run.loc].filter(j => !save.jobs.includes(j.id) && j.done(run)).length : 0;
    save.run = { ...(run.daily ? { daily: run.daily } : {}), ...(harder() ? { rule: run.rule } : {}), from: run.from, took: run.took, loc: run.loc, seed: run.seed, kit: run.kit, smoked: run.smoked, nerve: run.nerve, f: run.f, time: run.time, stats: { ...run.stats }, alert: run.alert, ...(run.side ? { side: run.side } : {}), unseen: run.unseen, ...(run.say ? { say: run.say } : {}), ...(run.surprise ? { surprise: run.surprise.id, sprung: !!run.sprung } : {}), trick: run.trick && !run.trick.left ? run.trick.id : null, load: run.load.map(i => ({ kind: i.kind, w: i.w, v: i.v, prize: !!i.prize, treasure: !!i.treasure, bag: i.bag ? i.bag.id : null, ...(i.left ? { left: i.left } : {}), ...(i.looks ? { looks: i.looks } : {}), ...(i.tiers ? { tiers: i.tiers } : {}), ...(i.ice ? { ice: i.ice } : {}), ...(i.drip ? { drip: i.drip } : {}) })) }; keep();
    const teach = v && (first || !save.seen.includes('leave')), w = wants()[0], buys = level && w && v && save.cash < w.price ? (save.cash + v >= w.price ? ` Get out now to buy ${w.name}!` : ` ${n(w.price - save.cash - v)} more buys ${w.name}.`) : '', mood = teach ? `${first ? 'You got away! ' : ''}Get out now and it’s all yours. Or climb for better loot, but get caught and you lose the bag.` : level < 2 ? '' : run.floor.lift ? 'The lift has gone. Nobody will believe you.' : run.unseen ? run.alert ? 'Nobody saw you, so things are settling down.' : 'Nobody saw you.' : run.alert ? 'They’re on their guard after that chase.' : '';
    sheet(v ? `${n(v)} in the bag` : 'Nothing in the bag yet', `${mood}${met ? ` ${some(met, 'job')} done if you get out now.` : ''}${teach ? '' : buys}${coins && level > 1 ? ` ${n(coins)} of it is coins, yours even if you’re caught.` : ''}`.trim(), level ? [['of 10 floors', String(run.f)], ['bag', heavy()], ...(level > 1 ? [['building', lamps(run.alert)]] : [])] : [], [], [v ? 'Get out' : 'Give up', v ? `Bank ${n(v)}` : 'Go home', bank], [C.isTop(f) ? 'To the top!' : 'One more floor', v ? v > coins ? `Risk ${n(v - coins)} for more` : 'Your coins are safe' : 'Nothing to lose', null]); $('sheet').classList.add('pick'); if (ruleLine()) $('tricks').append(el('p', 'small rule', ruleLine())); if (teach && !save.seen.includes('leave')) { save.seen.push('leave'); keep(); }
    let pick = () => null; const offer = level > 1 && C.offers(run.f) && !run.trick;
    if (offer) { $('tricks').append(el('p', 'small', 'Take one free trick, if you like. It works once.')); pick = choices($('tricks'), [['none', 'No trick', 'Travel light.'], ...Object.entries(C.TRICKS).map(([id, k]) => [id, k.name, id === 'double' ? 'A cut-out of you draws guards.' : 'Silent for 8 seconds. Weighs 2.'])], 'none'); }
    const other = !two && C.fork(run); let way = () => 'plain', up = () => run.side; $('sheet').classList.toggle('ways', !!other); if (other) { up = waysUp(other); const F = C.peek(run, f, false); if (F.ask) $('cards').append(el('p', 'small', `${cap(the(F.ask))} is up there, whichever way you go.`)); } else if (C.liftAt(run)) { way = lift(f); Music.warm(C.liftAt(run)); Music.play('lift-come', { at: .5 }); } else if (two) way = choices($('cards'), [door(f, false), door(f, true)], 'plain'); else { const d = door(f, false); $('cards').append(card(d[1], d[2], d[3], d[4])); }
    if (level && run.load.some(C.canDitch)) { const b = el('button', 'drop'), q = C.feel(run); b.append(el('span', '', 'Leave something behind'), el('small', '', `Speed ${Math.round(q.speed * 100)}%, noise ${Math.round(q.noise * 100)}%`)); b.id = 'drop'; b.addEventListener('click', () => { if (performance.now() - openedAt > 350) ditch(); }); $('cards').append(b); }
    onRight = () => { if (offer) C.give(run, pick()); run.side = up(); if (other) Music.play('way', { side: run.side || 'usual' }); if (way() === 'lift') return board(f); C.enter(run, f, way() === 'show'); play(); }; const back = () => { mode = 'stairs'; openedAt = 0; }; if (run.alert) lesson('mood', back);
  }
  // The takings tick up on the way out.
  function count(total) { if (!total || calm.matches) return; const t0 = performance.now(), full = n(total); let was = 0; const go = () => { const u = Math.min(1, (performance.now() - t0) / 900), h = $('title'); if (mode !== 'end' || !h.dataset) return; h.textContent = h.dataset.full.replace(full, n(total * (1 - (1 - u) ** 3))); if (u < 1) { if (performance.now() - was > 70) { was = performance.now(); Music.play('count', { u }); } requestAnimationFrame(go); } }; requestAnimationFrame(() => { $('title').dataset.full = $('title').textContent; go(); }); }
  const BONUS = 500;
  function finish(how) {
    if (run.daily) return dailyFinish(how);
    C.soon(Math.random, run, save.runs + 1, save.seen.includes('gift'));
    const load = run.load, bags = load.map(i => i.bag).filter(Boolean), jobs = how === 'banked' && C.value(load) ? C.JOBS[run.loc].filter(j => !save.jobs.includes(j.id) && j.done(run)) : [], shut = C.THIEVES.filter(t => !unlocked(t)), news = C.headline(run, how, me(), Math.random), style = how === 'banked' && C.styleOf(run), extra0 = [], r = C.settle(run, how, save.bags, Math.random, thief().name, comeback, tuck(1)), cards = [];
    const keptBest = save.best; save.bags = r.bags; save.runs++; save.run = null; r.jobs = jobs; r.best = how === 'banked' && r.total > save.best;
    if (how === 'banked') {
      Street.robbed(Tally.add(save.rooms, run, r.total)); const k0 = rank(); save.rep[me()] += r.total; if (rank() > k0) r.up = rank(); save.banked += r.total; save.cash += r.total; save.best = Math.max(keptBest, r.total); for (const i of load) if (i.kind in save.trophies) save.trophies[i.kind]++;
      for (const b of bags) { const title = b.cpu ? `${C.own(b.name)} bag` : 'Your own bag', text = `You got it out as ${thief().name}, worth ${n(b.value)}, after ${losers(b.chain)} had lost it.`; tell(title, text, C.told(b)); if (save.runs < 4 || !b.cpu || hidden(b) || !Home.ownerOf(b)) cards.push(card(title, text, '', C.told(b))); /* a letter says it already, unless there was a surprise in the bag too. The story is on the wall */ }
      extra0.push(...curio(load)); for (const l of Home.thank(save.pals, bags)) { fresh0 = true; extra0.push(letter(l)); }
    } else { save.cash += r.kept; save.banked += r.kept; } if (how !== 'banked' && r.total) { const mine = save.bags.findLast(b => !b.cpu && b.loc === run.loc && b.floor === run.f); if (mine) { if (bags.length) tell('Lost again', `You lost it on floor ${run.f} as ${thief().name}. It’s now worth ${n(mine.value)}.`, mine.chain); if (run.over === 'caught' && save.runs > 3 && (save.runs > 6 || save.seen.includes('gift'))) r.leave = mine; /* giving up packs nothing; most players find one before they can leave one */ cards.push(r.bag = card(`Your ${n(mine.value)} bag stays on floor ${run.f}`, `It’s there for your next ${some(C.T.bagRuns, 'run')} here. Then another thief finds it.`, bags.length ? 'Your name is now on its story' : '', bags.length ? mine.chain : null)); } }
    for (const x of r.news) { const tale = x.gift ? ' ' + GIFTS[x.gift].news[x.type === 'gone' ? 0 : 1] : '', text = x.type === 'gone' ? `${x.by} found your ${n(x.value)} bag and got away with it.${tale}` : `${x.by} found your bag, then lost it on floor ${x.floor}. It’s now worth ${n(x.value)}.${tale}`; cards.push(card('News of your bag', text, 'Computer-made thief')); const b = x.type === 'passed' && save.bags.find(b => b.yours && b.floor === x.floor && b.value === x.value); tell('News of your bag', text, b ? b.chain : []); }
    save.jobs.push(...jobs.map(j => j.id)); save.cash += BONUS * jobs.length; const extra = [];
    if (r.up) { const d = card(`${thief().name} is now rank ${r.up}!`, `${AHEAD(thief())[r.up - 2]}.`, r.up < 4 ? `Rank ${r.up + 1} at ${n(C.RANKS[r.up])} banked with ${thief().name}` : 'Top rank'); d.classList.add('job', 'done'); extra.push(d); }
    for (const t of shut.filter(unlocked)) extra.push(card(`${t.name} has joined you!`, `${t.line}. ${t.good}. Special move: ${C.MOVES[t.move].name}. Choose them in the hideout.`));
    if (jobs.length) { const d = card(`${some(jobs.length, 'job')} done: +${n(BONUS * jobs.length)}`, jobs.map(j => j.text).join('. ') + '.', jobsIn(run.loc) === 6 ? `Every job in ${L[run.loc].name.replace('The', 'the')} is done. A gold medal hangs in your hideout.` : save.runs < 2 ? '' : `${jobsIn(run.loc)} of 6 done here`); d.classList.add('job', 'done'); extra.push(d); }
    for (const j of jobs) if (j.thanks && save.runs > 3) extra.at(-1).append(el('small', '', `Lord Vane: ‘${j.thanks}’`));
    if (how === 'banked' && harder() && run.stats.raided >= C.STAR && load.some(i => i.kind !== 'coins') && !starred(run.loc, run.rule)) { save.hard.got.push(run.loc + ':' + run.rule); Music.play('star-won', { at: C.isTop(run.f) ? 3.1 : 1.9 }); const d = card(`★ Star earned: ${harder().name}`, `You robbed ${some(run.stats.raided, 'floor')} of ${L[run.loc].name.replace('The', 'the')} with it on.`, `${starsIn(run.loc)} of ${Object.keys(C.HARD).length} stars here`); d.classList.add('job', 'done', 'star'); extra.push(d); }
    save.hard.top = Math.max(save.hard.top, run.f); if (hardOpen() && !save.hard.told) { save.hard.told = true; extra.push(card('Harder rules are open', 'Pick one from the Jobs button on the street, and earn a star with it.')); }
    if (style) { const S = C.STYLES[style], had = save.styles[style]++, pay = C.STYLE * C.robbed(run), up = C.MARKS.includes(had + 1), next = C.MARKS.find(m => m > had + 1); save.cash += pay; const d = card(`${S.name} run: +${n(pay)}`, `${S.text}.`, `${up ? 'New star! ' : ''}${next ? `${some(next - had - 1, 'more')} for the next star`.replace('mores', 'more') : 'All three stars earned'}`); d.classList.add('job', 'done'); extra.push(d); }
    const fetched = how === 'banked' && run.ask && load.some(i => i.kind === run.ask) && !save.vane.got.includes(run.ask) ? odd(run.ask) : null;
    if (fetched) { save.vane.got.push(run.ask); save.cash += fetched.pay; const d = wants4(run.ask, true); d.querySelector('em').textContent = `Lord Aloysius Vane pays ${n(fetched.pay)}`; extra.push(d); const next = wish(run.loc); if (next) extra.push(wants4(next, false)); }
    if (save.runs >= 6 && save.vane.read < Math.min(C.TALE_OF.length, C.chapters(save.vane.got, save.jobs))) extra.push(tale(save.vane.read++));
    run.vane = jobs.filter(j => j.thanks).length + (fetched ? 1 : 0); save.papers.unshift({ ...Press.facts(run, how, r.total), text: news, who: me(), ...(save.wear[me()] ? { wear: save.wear[me()] } : {}), note: C.barnaby(run, how, me(), save.runs, save.papers.map(p => p.note), Math.random) }); save.papers.length = Math.min(6, save.papers.length); save.chat = C.chat(run, how, me(), C.THIEVES.filter(unlocked).map(t => t.id), Math.random);
    const oops = Home.hang(save.oops, run, how, me()); if (oops.length) { fresh0 = true; extra0.push(mishaps(oops)); }
    // Outfits earned in the first three runs go straight on the rail, and are announced at the end of the fourth.
    const robes = how === 'banked' ? Outfits.earn(save.robes, run, me()) : [], worth = save.runs < 4 ? [] : save.runs === 4 ? save.robes.map(Outfits.byId).filter(o => Outfits.of(o.who).includes(o) && save.wear[o.who] !== o.id) : robes;
    // A newcomer's getaway: money, front page, and whatever changed. Thanks, letters and bag stories wait in the hideout.
    if (how === 'banked' && save.runs < 4) { cards.splice(0, bags.length); cards.unshift(saving(true), paper(save.papers[0]), ...extra.filter(d => !d.classList.contains('vane'))); }
    else { const w = wants()[0], now = w && !w.den && save.cash >= w.price; cards.unshift(...(save.runs < 4 ? [saving(true), paper(save.papers[0]), ...extra] : [...(now ? [saving(true)] : []), paper(save.papers[0]), ...worth.map(robe), ...extra, ...extra0, ...(now ? [] : [saving(true)])])); }
    keep(); r.cards = cards; return r;
  }
  const again = () => save.hard.on ? C.HARD[save.hard.on].name : '';
  function bank() {
    const f = run.took ? run.took.length : C.robbed(run), top = C.isTop(run.f), w = C.weight(run.load), loc = run.loc, r = finish('banked'); jotted(r.cards); mode = 'end'; Music.play('getaway', { who: me(), place: loc }); if (r.total) Music.play('win', { top });
    count(r.total); sheet(top ? `You reached the top! ${n(r.total)}` : r.total ? `You got out with ${n(r.total)}` : 'You left with nothing', [top ? `${L[loc].name} has nothing left to rob tonight.` : '', r.best ? 'Your best haul yet.' : ''].join(' ').trim(), save.runs > 1 ? [['floors robbed', f], r.daily ? ['best daily', n(save.daily.best)] : ['best haul', n(save.best)], ['to spend', n(save.cash)]] : [], r.cards, ['Street', '', () => street()], r.daily ? ['Share', '', shareDaily] : ['Go again', again(), begin]); away = { t: 0, w, loc }; $('sheet').classList.add('free');
  }
  // One tap leaves something in the bag you have just lost. Leaving it alone is fine.
  function leave(b, d) {
    d.classList.add('gifts'); const row = el('div'), say = el('small', 'packed', 'For whoever takes it next. Even you.'); say.setAttribute('role', 'status'); d.append(el('strong', '', 'Leave a surprise in it?'), say, row);
    for (const [k, q] of Object.entries(GIFTS)) { const x = el('button'), c = el('canvas'); c.width = c.height = 174; const g = c.getContext('2d'); g.setTransform(3, 0, 0, 3, 87, 87); Gifts.thing(g, k, me(), 0.9); x.append(c, C.GIFTS[k].name, el('small', '', q.says)); x.dataset.gift = k; x.setAttribute('aria-pressed', false); x.addEventListener('click', () => { if (performance.now() - openedAt < 350 || !save.bags.includes(b)) return; const out = b.gift === k; if (out) delete b.gift; else b.gift = k; keep(); for (const o of row.children) o.setAttribute('aria-pressed', !out && o === x); say.textContent = out ? 'Taken out. The bag has no surprise.' : 'Packed! Tap again to take it out.'; Music.play(out ? 'drop' : k === 'toy' ? 'squeaky' : k === 'fish' ? 'whiff' : 'spring', { x: 180 }); buzz(15); }); row.append(x); }
    return d;
  }
  function caught(why, tip) { if (tip && C.law(run).grip && /thr[eo]w/i.test(tip)) tip = 'With sticky fingers you can’t throw. Get furniture between you, or out of sight.'; const f = run.f, r = finish('caught'); jotted(r.cards); if (r.bag) { r.cards.splice(r.cards.indexOf(r.bag), 1); r.cards.unshift(r.leave ? leave(r.leave, r.bag) : r.bag); } if (tip) r.cards.unshift(card('Next time', tip)); if (r.kept) why = `${why || ''} You keep ${n(r.kept)} in coins.`.trim(); if (r.total && save.best && save.runs < 6) why = `${why || ''} The bag is lost, but everything you banked before is safe.`.trim(); mode = 'end'; sheet(r.total ? `Caught with ${n(r.total)}` : `Caught on floor ${f}`, why || '', save.runs > 1 ? [['floor', f], r.daily ? ['best daily', save.daily.best ? n(save.daily.best) : 'None yet'] : ['best haul', n(save.best)], ['to spend', n(save.cash)]] : [], r.cards, ['Street', '', () => street()], r.daily ? ['Share', '', shareDaily] : ['Go again', again(), begin], true); }
  for (const [id, f] of [['left', () => onLeft], ['right', () => onRight]]) $(id).addEventListener('click', () => { if (performance.now() - openedAt > 350) { wake(); const go = f(); if (go) go(); } });
  for (const id of ['start', 'start2']) $(id).addEventListener('click', begin);
  $('toHideout').addEventListener('click', hideout); $('back').addEventListener('click', () => street());
  const RULES = ['Steal something to unlock the stairs.', 'On the stairs, choose: get out and keep it all, or climb for better loot.', 'Get caught and you lose the bag. Coins, gadgets and anything banked are always yours.', 'A heavy bag makes you slower and louder. Tap to throw something out of it.', 'Spend what you bank on gadgets and new buildings.'], BASIC = ['guard', 'noise', 'throw', 'leap', 'leave'];
  function rulebook() { const d = el('div', 'card rules'), ol = el('ol'), more = unmet().filter(k => !BASIC.includes(k)).length; ol.append(...RULES.map(t => el('li', '', t))); d.append(el('strong', '', 'The whole game'), ol); return [d, ...Object.keys(LESSONS).filter(k => k !== 'start' && (save.seen.includes(k) || BASIC.includes(k))).sort((a, b) => BASIC.includes(b) - BASIC.includes(a)).map(k => { const l = LESSONS[k], d = card(l[0], l[3] ? `${l[1]} ${l[3]}` : l[1]), c = el('canvas'); c.width = 260; c.height = 190; draw(c, l[2]); d.classList.add('rule'); d.prepend(c); return d; }), ...(more ? [card(`${more} more surprises`, 'Each one is explained the first time you meet it.')] : [])]; }
  $('rules').addEventListener('click', () => { mode = 'bag'; sheet('How to play', (save.runs ? `Best haul ${n(save.best)}. Banked ${n(save.banked)} in ${some(save.runs, 'run')}. ` : '') + 'Rough test version: the other thieves are computer-made, and everything is saved on this device only.', [], rulebook(), ['Back', '', () => street()], ['Break in', '', begin], true); $('sheet').scrollTop = 0; });
  // pointerdown, not click: the other thumb is usually still dragging, and a second finger never makes a click
  for (const [id, f] of [['trick', () => { trick = true; }], ['move', () => { power = true; }]]) { $(id).addEventListener('pointerdown', e => { e.preventDefault(); wake(); f(); }); $(id).addEventListener('click', e => { if (!e.detail) f(); }); }
  $('sound').addEventListener('click', () => { save.sound = !save.sound; keep(); Music.toggle(save.sound); wake(); soundLabel(); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && b.id !== 'trick' && b.id !== 'move') Music.play('tap'); });
  Music.toggle(save.sound); soundLabel(); $('coldName').textContent = $('name').textContent = document.title;

  // The second half of a double tap must not press whatever the first half brought up in the same place.
  let tapped = { t: -1e4, x: 0, y: 0, el: null }; const twice = (x, y, t) => t - tapped.t < 400 && Math.hypot(x - tapped.x, y - tapped.y) < 40;
  document.addEventListener('click', e => { if (!e.isTrusted || !e.detail || e.target === cv) return; if (e.target !== tapped.el && twice(e.clientX, e.clientY, e.timeStamp)) { e.stopImmediatePropagation(); e.preventDefault(); return; } tapped = { t: e.timeStamp, x: e.clientX, y: e.clientY, el: e.target }; }, true);

  // ---- one thumb: drag to move, quick tap to throw. A second finger's tap also throws.
  const letGo = () => { if (held) { held = false; $('cold').hidden = true; shake = 0.25; slow = 0.25; shout(run.floor.owner.x, run.floor.owner.y - 74, 'My cheese!', '#fff', 30); Music.play('shout', { who: 'chef', x: run.floor.owner.x }); } };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); wake(); if (mode !== 'play') return; if (stick) { toss = true; return; } try { cv.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0, t: performance.now(), far: 0 }; });
  cv.addEventListener('pointermove', e => {
    if (!stick && mode === 'play' && e.buttons) stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0, t: 0, far: 99 }; if (!stick || e.pointerId !== stick.id) return; const dx = e.clientX - stick.x0, dy = e.clientY - stick.y0, d = Math.hypot(dx, dy); stick.far = Math.max(stick.far, d);
    if (d > 52) { stick.x0 += dx * (1 - 52 / d); stick.y0 += dy * (1 - 52 / d); }
    if (d > 12) letGo(); const m = d < 7 ? 0 : Math.min(1, d / 46); stick.x = d ? dx / d * m : 0; stick.y = d ? dy / d * m : 0;
  });
  const up = e => { if (!stick || e.pointerId !== stick.id) return; if (e.type === 'pointerup' && stick.far < 10 && performance.now() - stick.t < 260 && !twice(e.clientX, e.clientY, stick.t)) toss = true; stick = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
  const MAP = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ShiftLeft: 's', ShiftRight: 's' };
  addEventListener('keydown', e => { if (mode !== 'play') return; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) toss = true; } if (e.code === 'KeyE') trick = true; if (e.code === 'KeyQ' && !e.repeat) power = true; const k = MAP[e.code]; if (k) { wake(); letGo(); keys[k] = true; if (k !== 's') e.preventDefault(); } });
  addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys[k] = false; });
  addEventListener('blur', () => { stick = null; for (const k in keys) keys[k] = false; });
  const pause = () => { if (mode !== 'play' || held) return; mode = 'paused'; sheet('Paused', ruleLine(), [], [options()], ['Give up', 'Lose the loot', () => run.cold ? coldOpen() : caught()], ['Carry on', '', () => { goFull(); only(null); hud(); mode = 'play'; }]); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Music.sleep(); pause(); } else if (save.sound && Music.level >= 0) wake(); });
  // Full screen: the first touch anywhere asks for it (a browser won't allow it any sooner), and so does Break in after that; the corner button turns it on and off, and coming out of it pauses the run. Where a phone refuses, the button stays away or nothing changes.
  const page = document.documentElement, fulls = [...document.querySelectorAll('.full')], isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement), canFull = !!((document.fullscreenEnabled || document.webkitFullscreenEnabled) && (page.requestFullscreen || page.webkitRequestFullscreen)); let wantFull = save.full, wasFull = false;
  const goFull = () => { if (!canFull || !wantFull || isFull()) return; try { const p = page.requestFullscreen ? page.requestFullscreen({ navigationUI: 'hide' }) : page.webkitRequestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch { /* refused: play on in the page */ } };
  const fullSeen = () => { const on = isFull(); for (const b of fulls) { b.classList.toggle('is', on); b.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); } if (wasFull && !on) pause(); wasFull = on; setTimeout(() => dispatchEvent(new Event('resize')), 60); };
  page.classList.toggle('can', canFull); for (const b of fulls) { b.hidden = !canFull; b.onclick = () => { wantFull = save.full = !isFull(); keep(); if (wantFull) goFull(); else { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(() => {}); } }; } for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, fullSeen); for (const id of ['start', 'start2']) $(id).addEventListener('click', goFull);
  let asked = false; const first = e => { if (asked || e.target.closest && e.target.closest('.full')) return; asked = true; wake(); goFull(); }; for (const e of ['pointerup', 'click', 'keydown']) document.addEventListener(e, first, true);

  function read() {
    if (window.game.hook) return window.game.hook(run); // tests play through this
    let x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), y = (keys.d ? 1 : 0) - (keys.u ? 1 : 0); const d = Math.hypot(x, y); if (d) { const m = keys.s ? 0.5 : 1; x *= m / d; y *= m / d; } else if (stick) { x = stick.x; y = stick.y; }
    const out = { x, y, toss, trick, power }; toss = trick = power = false; return out;
  }
  let foot = 0;
  const learning = () => save.runs < 3, F0 = () => run.floor;
  function feel(dt) {
    if (run.power) { const id = run.power.id, c = RIM[me()]; if (id === 'glide' || id === 'zoom') for (let i = 0; i < 2; i++) fx.push({ dot: true, x: run.x + Math.random() * 20 - 10, y: run.y - (id === 'glide' ? 34 : 10) + Math.random() * 16 - 8, vx: 0, vy: 0, g: 0, c: i ? '#fff6e2' : c, r: 7, t: 0, life: 0.4 }); else if (Math.random() < 0.35) fx.push({ dot: true, x: run.x + Math.random() * 30 - 15, y: run.y - 4, vx: 0, vy: -45, g: 0, c, r: 3.4, t: 0, life: 0.6 }); }
    if (run.leap) { if (Math.random() < 0.8) fx.push({ dot: true, x: run.x, y: run.y - 14, vx: 0, vy: 0, g: 0, c: RIM[me()], r: 6, t: 0, life: 0.28 }); return; }
    if (run.stride > 0.55 && run.moving && (puff -= dt) <= 0) { puff = 0.05; const bx = run.x - Math.cos(run.dir) * 10, by = run.y - Math.sin(run.dir) * 10; fx.push({ dot: true, x: bx + Math.random() * 8 - 4, y: by + 3, vx: -Math.cos(run.dir) * 20, vy: -Math.sin(run.dir) * 20 - 8, g: 0, c: '#fff6e2', soft: true, r: 4, t: 0, life: 0.35 }); if (run.load.length) fx.push({ dot: true, x: bx + Math.random() * 14 - 7, y: by - 12 + Math.random() * 8, vx: 0, vy: 8, g: 40, c: Math.random() < 0.6 ? '#ffd23f' : RIM[me()], r: 2.6, t: 0, life: 0.55 }); }
  }
  const party = (x, y, k) => { for (let i = 0; i < k; i++) spark(x, y, ['#ffd23f', '#ff5c95', '#8ff0ea', '#fff6e2'][i % 4], 230, 1, 4); };
  function getOut(hot) { // a beat to enjoy it before the stairwell
    if (!hot) return stairs(); mode = 'out'; slow = 0.6; party(run.x, run.y + 6, 34); shout(180, 230, run.cold ? 'Made it!' : 'Got away!', '#ffd95e', 58); buzz([20, 30, 60]); const mine = run; setTimeout(() => { if (run === mine && mode === 'out') stairs(); }, 750);
  }
  // What a building's own event() may do. freeze and shake are seconds; card(id) asks for a teaching card, once.
  let wanted = null; const SAY = { pop, shout, hint, burst, buzz, star, spark, party, card: id => { wanted = id; }, add: f => fx.push(f), hold: s => { freeze = Math.max(freeze, s); }, shake: s => { shake = Math.max(shake, s); }, run: () => run, me: () => me(), calm: () => calm.matches, n, after: (ms, f) => setTimeout(() => { if (mode === 'play') f(); }, ms) };
  function tick(dt) {
    feel(dt); jot(dt);
    let due = null; // a card never cuts in before everything that happened in this instant has been dealt with, or a caught thief or a reached stairway is lost
    for (const e of C.step(run, read(), dt)) {
      Effects.event(Music, e, run, me()); if (house().event) { wanted = null; const done = house().event(e, SAY); if (wanted && !save.seen.includes(wanted)) due = due || wanted; if (done) continue; } if (e.odd) strange(e); if (e.type === 'ding' && !save.seen.includes('lift')) due = due || 'lift'; if (e.type === 'inside') hint(Lift.tip(e.id, C.law(run).grip), 5);
      if (e.type === 'take') { const l = e.item, bag = l.kind === 'bag'; if (bag && l.bag.cpu && !save.seen.includes('bag')) save.seen.push('bag'); streak = streakT > 0 ? streak + 1 : 0; streakT = 4; burst(l.x, l.y - 8, bag || l.treasure ? 18 : 9); if (!calm.matches) fx.push(Feel.fly(l, run, () => { thud = Math.max(thud, 0.7); bump(); })); else bump(); freeze = bag || l.treasure ? 0.1 : 0.04; pop(l.x, l.y - 18, bag ? `${l.bag.cpu ? C.own(l.bag.name) + ' bag' : 'Your bag'}! +${n(l.v)}` : C.oddOf(l.kind) ? 'Got it!' : '+' + n(l.v)); buzz(12); if (TOYS.includes(l.kind) && !C.law(run).grip) owed = l.kind; }
      else if (e.type === 'gift') { const own = !e.bag.cpu, spare = e.spare; fx.push(Gifts.found(e.id, me(), run.x < 40 ? 40 : run.x > 320 ? 320 : run.x, Math.max(run.y - 88, 40), calm.matches)); pop(Math.max(95, Math.min(265, run.x)), Math.max(run.y - 122, 6) + 30, `${own ? 'Your own' : spare ? 'And' : 'Surprise!'} ${own ? GIFTS[e.id].it.slice(2) : spare ? GIFTS[e.id].it : cap(GIFTS[e.id].it)}`, '#fff'); if (spare) hint('It stays in its bag. Only the first surprise you find works each run.', 5); else if (save.seen.includes('gift')) hint(GIFTS[e.id].tip, 5); }
      else if (e.type === 'squeaky') { fx.push({ x: run.x, y: run.y, r: C.GIFTS.toy.r, t: 0, life: 0.5 }, Gifts.squeak(run.x, run.y - 58, calm.matches)); pop(run.x, run.y - 88, 'Squeak!', '#ffd95e'); buzz(12); }
      else if (e.type === 'spring') { freeze = 0.1; buzz([20, 30, 40]); shout(e.x, e.y - 82, 'Boing!', '#ffd95e', 32); hint('A paper you! Run while they chase it.', 3); }
      else if (e.type === 'crumple') { burst(e.x, e.y - 20, 10); if (e.got) pop(e.g.x, e.g.y - 62, 'Gotcha! …Oh.', '#fff'); }
      else if (e.type === 'whiff') pop(e.g.x, e.g.y - 74, ['Pooh!', 'Phwoar!', 'Was that you?', 'My eyes!'][Math.floor(Math.random() * 4)], '#d6f59a');
      else if (e.type === 'throw') { fx.push({ x: e.x, y: e.y, r: 110, t: 0, life: 0.5 }); if (e.v) pop(run.x, run.y - 40, `Threw ${n(e.v)}`, '#ffb39d'); }
      else if (e.type === 'grip') pop(run.x, run.y - 40, 'Stuck to you!', '#ffb39d');
      else if (e.type === 'tip') { shout(run.x, run.y - (e.why === 'bow' ? 4 : 46), `${{ bow: 'Bravo!', leap: 'Great leap!', rival: 'Stop, thief!', wallet: 'Pickpocket!', shave: 'Close shave!', pose: 'Fooled them!', escape: 'Just made it!', unseen: 'Nobody saw!', flowers: 'Encore!', ...houses('tips') }[e.why] || ''} +${n(e.v)}`, '#8ff0ea', 22); burst(run.x, run.y - 14, 10); buzz(20); if (e.why === 'shave') slow = Math.max(slow, 0.3); }
      else if (e.type === 'wake' && run.floor.mob.indexOf(e.o) > 0) shout(e.o.x, e.o.y - 74, 'My diamond!', '#fff', 22);
      else if (e.type === 'wake') { freeze = 0.22; shake = 0.4; buzz([40, 30, 60]); shout(e.o.x, e.o.y - 74, run.floor.mob.length ? 'My diamond!' : VOICE[e.o.id], '#fff', 30); setTimeout(() => { if (mode === 'play') shout(180, 250, 'RUN!', '#ffd95e', 64); }, 350); if (learning() && !run.floor.mob.length) hint(`${C.NAMED[e.o.id]} is awake. Get to the stairs!`, 4); }
      else if (e.type === 'shout') { fx.push({ x: e.o.x, y: e.o.y - 20, r: 90, t: 0, life: 0.5 }); }
      else if (e.type === 'open') { if (learning() && !run.floor.alarm) hint('The stairs are open. Leave now, or take more?', 3); }
      else if (e.type === 'calm') { pop(e.o.x, e.o.y - 60, 'Aah… zzz', '#fff'); }
      else if (e.type === 'bonk') { freeze = 0.12; shake = 0.2; buzz(35); star(e.x, e.y - 66, 46); shout(e.x, e.y - 60, e.icing ? 'Whoops!' : e.cake ? 'Splat!' : e.trap ? 'Going down!' : e.jelly ? 'Boing!' : e.banana ? 'Whoops!' : e.stunt ? { bath: 'Man overboard!', slip: 'Whoops!', armour: 'Clonk!', trip: 'Whoops!', balloon: 'Boing!', cannon: 'Wah!', hook: 'Get off!' }[e.stunt] : e.cards ? 'Pick a card!' : e.bowl ? 'Bowled over!' : 'Bonk!', '#ffd95e', 32); burst(e.x, e.y - 30, 12); }
      else if (e.type === 'ready') { buzz([15, 25, 15]); burst(run.x, run.y - 20, 12); hud(); if (!save.seen.includes('move')) due = due || (trouble() < 3 ? 'move' : null); else hint(`${C.MOVES[run.perk.move].name} is ready!`, 2.5); }
      else if (e.type === 'power') { freeze = 0.1; shake = 0.25; buzz([20, 20, 50]); shout(run.x, run.y - 58, `${C.MOVES[e.id].name}!`, RIM[me()], 38); party(run.x, run.y - 14, 18); fx.push({ x: run.x, y: run.y - 10, r: e.id === 'tea' ? 230 : e.id === 'bow' ? 190 : 80, t: 0, life: 0.6 }); if (e.id === 'swap') { fx.push(Flourish.puff(run.x, run.y, 16, calm.matches)); hint('Move away, then tap again to swap places.', 3); } }
      else if (e.type === 'swap') { freeze = calm.matches ? 0 : 0.09; slow = Math.max(slow, 0.22); thud = 1; buzz([12, 25, 45]); fx.push(Flourish.cross(e.from, e.to, calm.matches), Flourish.puff(e.from.x, e.from.y, 8, calm.matches), Flourish.puff(e.to.x, e.to.y, 16, calm.matches, true)); hint(''); shout(e.to.x, e.to.y - 70, 'Ta-da!', RIM[me()], 42); hud(); }
      else if (e.type === 'twinTouched') { buzz(15); fx.push(Flourish.puff(e.x, e.y, 5, calm.matches)); pop(e.x, e.y - 64, ['Got you! Hang on.', 'It’s a playing card!', 'Not again.'][Math.floor(Math.random() * 3)], '#fff'); }
      else if (e.type === 'twinEnd') { fx.push(Flourish.puff(e.x, e.y, 7, calm.matches)); hud(); }
      else if (e.type === 'powerEnd') { burst(run.x, run.y - 14, 8); }
      else if (e.type === 'smoke') { freeze = 0.15; buzz(60); shout(e.x, e.y - 50, 'Poof!', '#d9b0ff', 40); if (e.lost) hint(`Your best item, worth ${n(e.lost)}, is still back there. Go back, or run?`, 5); for (const r of [50, 90, 120]) fx.push({ x: e.x, y: e.y, r, t: 0, life: 0.7 }); burst(e.x, e.y, 24); burst(run.x, run.y, 12); }
      else if (e.type === 'pose') { burst(run.x, run.y - 18, 7); buzz(15); }
      else if (e.type === 'admire') { pop(e.g.x, e.g.y - 60, e.gift ? ['Ooh, a present!', 'Who’s it for?', 'It’s got feet.'][Math.floor(Math.random() * 3)] : ['Hmm. Lovely.', 'Is that new?', 'So lifelike!', 'Bit ugly.'][Math.floor(Math.random() * 4)], '#fff'); }
      else if (e.type === 'raise') { buzz(10); if (!F0().propped) { F0().propped = true; pop(run.x, run.y - 78, 'Act natural', '#fff'); } }
      else if (e.type === 'ache') pop(run.x, run.y - 60, `My arms! ${Math.ceil(e.left)}`, '#ffb3a0');
      else if (e.type === 'inspect') { buzz(15); fx = fx.filter(p => p.text !== 'Act natural'); pop(e.g.x, e.g.y - (Math.abs(e.g.y - run.y) < 40 ? 96 : 60), ['Who hung this here?', 'Crooked.', 'What a face.', 'Is it sweating?'][Math.floor(Math.random() * 4)], '#fff'); pop(run.x, run.y - 78, `Now ${n(e.v)}`, '#ffb3a0'); if (e.left === 1) hint('One more look and the portrait is worn out.', 3); }
      else if (e.type === 'worn') { buzz([25, 30, 25]); shout(run.x, run.y - 62, 'Worn out!', '#ffb3a0', 28); hint('The portrait won’t hide you any more. Move!', 4); }
      else if (e.type === 'wobble') { buzz([12, 30, 12]); if (!F0().warned) { F0().warned = true; pop(run.x, run.y - 96, 'Steady…', '#fff'); } }
      else if (e.type === 'topple') { shake = Math.max(shake, 0.2); buzz([30, 20, 30]); shout(e.x, e.y + 34, 'Splat!', '#ffd9e6', 26); pop(run.x, run.y - 96, `Now ${n(e.left)}`, '#ffb3a0'); burst(e.x, e.y, 10); if (learning() || run.stats.tiers < 3) hint('A tier slid off. Slow down on corners to steady the cake.', 4); }
      else if (e.type === 'cakehit') burst(e.x, e.y - 30, 14);
      else if (e.type === 'camera') { buzz(30); pop(run.x, run.y - 44, 'Smile!', '#ff9db0'); hint('The camera saw you. Guards are coming!', 4); }
      else if (e.type === 'rival') { pop(e.o.x, e.o.y - 60, 'After you!', '#ffb3cf'); if (!save.seen.includes('rival')) due = due || 'rival'; else hint(`${e.o.name} is robbing this floor too.`, 4); }
      else if (e.type === 'rivalTake') { pop(e.o.x, e.o.y - 60, 'Mine!', '#ffb3cf'); }
      else if (e.type === 'rivalHit') { star(e.o.x, e.o.y - 68, 40); freeze = 0.1; shake = 0.25; buzz(35); shout(e.o.x, e.o.y - 62, 'Oof!', '#ffb3cf', 28); burst(e.o.x, e.o.y - 16, 16); }
      else if (e.type === 'rivalOut') { hint(`${e.o.name} got away with ${n(e.v)}.`, 4); }
      else if (e.type === 'click') { buzz(8); }
      else if (e.type === 'safe') { freeze = 0.1; shout(run.x, run.y - 50, 'Click!', '#ffd95e', 30); burst(run.x, run.y - 26, 20); buzz([20, 30, 40]); }
      else if (e.type === 'vent') { wipe = 0.6; pop(e.to.x, e.to.y - 34, 'Whoosh!', '#fff'); burst(e.to.x, e.to.y, 12); buzz(15); }
      else if (e.type === 'woke') { pop(e.g.x, e.g.y - 60, 'Huh? Wha?', '#fff'); }
      else if (e.type === 'shrug') { shout(e.g.x, e.g.y - 70, e.g.ghost ? 'Missed!' : 'Pah!', '#fff', 26); if (e.g.ghost) hint('Loot goes straight through a ghost. It’s slow, so outrun it.', 4); else if (learning()) hint('The head guard doesn’t mind being hit. Get out of sight!', 4); }
      else if (e.type === 'called') { buzz([40, 30, 40, 30, 80]); hint(`Your way out is ${Math.round(run.floor.ride)} seconds away. Hold on!`, 5); }
      else if (e.type === 'arrived') { buzz(60); shout(180, 250, 'GO!', '#8ff0ea', 72); hint('It’s here. Get to the stairs!', 4); }
      else if (e.type === 'boss') { freeze = 0.2; shake = 0.5; shout(180, 200, e.o.id === 'bones' ? 'It’s alive!' : e.o.id === 'kraken' ? 'The Kraken wakes!' : e.o.id === 'show' ? 'It’s showtime!' : 'Clank. Whirr.', '#ff9d8a', 38); }
      else if (e.type === 'clang') { shake = 0.35; fx.push({ x: e.o.x, y: e.o.y, r: 60, t: 0, life: 0.4 }); }
      else if (e.type === 'wave') { shake = Math.max(shake, 0.12); }
      else if (e.type === 'storm') { freeze = 0.18; shake = 0.5; buzz([40, 30, 80]); setTimeout(() => { if (mode === 'play') shout(180, 250, 'RUN!', '#ffd95e', 64); }, 300); hint('The storm is getting worse. Get to the stairs!', 4); }
      else if (e.type === 'hush') { shout(run.x, run.y - 56, 'Shh!', '#fff', 30); buzz(18); }
      else if (e.type === 'acting') { shout(e.o.x, e.o.y - 66, 'My big moment!', '#ffd95e', 26); party(e.o.x, e.o.y - 14, 12); buzz(25); hint('They’re off, and the guards think it’s you.', 4); }
      else if (e.type === 'bowout') { pop(e.o.x, e.o.y - 40, 'Thank you! Thank you!', '#fff'); burst(e.o.x, e.o.y - 14, 12); }
      else if (e.type === 'encore') { freeze = 0.18; shake = 0.4; buzz([40, 30, 60]); setTimeout(() => { if (mode === 'play') shout(180, 250, 'RUN!', '#ffd95e', 64); }, 300); hint('The band is speeding up. Get to the stairs!', 4); }
      else if (e.type === 'dim') { hint('Get back in the light!', 2); }
      else if (e.type === 'blink') { for (const p of [e.from, e.to]) { fx.push({ x: p.x, y: p.y, r: 50, t: 0, life: 0.5 }); party(p.x, p.y - 20, 8); } pop(e.to.x, e.to.y - 70, 'Ta-da!', '#d9b0ff'); }
      else if (e.type === 'barrel') { star(run.x, run.y - 66, 36); freeze = 0.1; shake = 0.35; buzz([50, 30, 50]); shout(run.x, run.y - 50, 'Oof!', '#ffd95e', 30); burst(run.x, run.y - 10, 12); }
      else if (e.type === 'slam') { shake = 0.4; burst(e.x, e.y, 14); }
      else if (e.type === 'charge') { shake = 0.2; }
      else if (['grabbed', 'trampled', 'washed', 'slapped', 'fell', 'heckled', 'scooped', 'clonked', 'bopped', 'squashed', 'hooked'].includes(e.type)) { star(run.x, run.y - 68, 38, '#ffd9d2'); freeze = 0.14; shake = 0.5; buzz([60, 40, 90]); shout(run.x, run.y - 50, { grabbed: 'Dropped!', washed: 'Splash!', slapped: 'Slap!', fell: 'Aaaah!', heckled: 'Boo! Hiss!', scooped: 'All aboard!', clonked: 'Clonk!', bopped: 'Boing!', squashed: 'Oof!', hooked: 'Get off!' }[e.type] || 'Oof!', '#ff8a9d', 34); burst(run.x, run.y - 14, 16); if (e.lost) hint('You dropped something. Go back for it, or run?', 4); }
      // The live surprises: a warning you can see, hear and feel, then the thing itself.
      else if (e.type === 'rattling') { buzz([20, 120, 20, 120, 30, 90, 40]); }
      else if (e.type === 'burst') { freeze = 0.06; shake = 0.4; buzz([40, 20, 60]); shout(e.x < 180 ? 80 : 280, e.y - 78, 'Coming through!', '#fff', 28); for (let i = 0; i < 16; i++) spark(e.x, e.y - 14, i % 2 ? '#ffffff' : '#bfe6f5', 210, 0.8, 5); }
      else if (e.type === 'tipout') { shout(e.x, e.y - 60, 'Mind the step!', '#fff', 26); for (let i = 0; i < 12; i++) spark(e.x, e.y - 10, '#eafcff', 170, 0.7, 5); }
      else if (e.type === 'through') { shake = 0.4; burst(e.x < 180 ? 14 : 346, e.y - 24, 18); }
      else if (e.type === 'skid') { buzz(10); }
      else if (e.type === 'teeter') { buzz([12, 40, 12, 40, 12]); shout(e.x, e.y - 74, 'Uh-oh…', '#fff', 26); }
      else if (e.type === 'clatter') { shake = Math.max(shake, e.last ? 0.4 : 0.14); buzz(e.last ? 50 : 10); burst(e.x, e.y, e.last ? 14 : 5); }
      else if (e.type === 'pump') { if (e.k > 0.6) buzz(8); }
      else if (e.type === 'squeak') { buzz([10, 40, 10, 40, 10, 40, 20]); }
      else if (e.type === 'letgo') { shake = 0.2; buzz(50); shout(e.x, e.y - 74, 'Pffffrrt!', '#ff9c84', 34); }
      else if (e.type === 'boing') { burst(e.x, e.y - 14, 5); }
      else if (e.type === 'limp') { pop(e.x, e.y - 26, 'pfft', '#ff9c84'); }
      else if (e.type === 'fuse') { buzz([15, 60, 15, 60, 20, 50, 30]); }
      else if (e.type === 'boom') { freeze = 0.08; shake = 0.55; buzz([70, 30, 90]); fx.push({ x: e.x, y: e.y - 14, r: 130, t: 0, life: 0.5 }); shout(e.x, e.y - 60, 'BOOM!', '#ffd95e', 48); for (let i = 0; i < 9; i++) fx.push({ dot: true, x: e.x + Math.cos(e.dir) * 30, y: e.y - 14 + Math.sin(e.dir) * 30, vx: Math.cos(e.dir + (i - 4) * 0.22) * (40 + i * 9), vy: Math.sin(e.dir + (i - 4) * 0.22) * (40 + i * 9) - 14, g: 0, c: i % 3 ? '#d9cfc4' : '#ffb13d', soft: true, r: 9, t: 0, life: 0.7 }); }
      else if (e.type === 'plonk') { shake = Math.max(shake, 0.3); fx.push({ x: e.x, y: e.y, r: 60, t: 0, life: 0.4 }); burst(e.x, e.y - 8, 14); if (e.me) { shout(e.x, e.y - 60, 'Ta-da!', '#ffd95e', 34); buzz(40); } }
      else if (e.type === 'cane') { buzz([15, 70, 15]); shout(e.x < 180 ? 60 : 300, e.y - 64, 'Boo!', '#fff', 26); }
      else if (e.type === 'swish') { }
      else if (e.type === 'offstage') { burst(e.x, e.y - 12, 12); }
      else if (e.type === 'smash') { star(e.x, e.y - 36, 48); shake = 0.5; burst(e.x, e.y, 26); shout(e.x, e.y - 30, 'Crash!', '#fff', 30); }
      else if (e.type === 'thud') { shake = Math.max(shake, 0.25); }
      else if (e.type === 'armed') { freeze = 0.18; shake = 0.3; buzz([40, 30, 60]); setTimeout(() => { if (mode === 'play') shout(180, 250, 'RUN!', '#ffd95e', 64); }, 300); hint('The lights are out and a laser is coming up behind you!', 4); }
      else if (e.type === 'zap') { star(run.x, run.y - 66, 36, '#d9f6ff'); freeze = 0.08; shake = 0.35; buzz([50, 30, 50]); shout(run.x, run.y - 50, 'Zap!', '#ff8a9d', 32); burst(run.x, run.y - 14, 14); }
      else if (e.type === 'bump') { star(run.x, run.y - 66, 38); freeze = 0.12; shake = 0.45; buzz([50, 30, 50]); shout(run.x, run.y - 50, 'Choo choo!', '#ffd95e', 30); burst(run.x, run.y, 14); }
      else if (e.type === 'whistle') { shake = 0.3; setTimeout(() => { if (mode === 'play') shout(180, 250, 'RUN!', '#ffd95e', 64); }, 300); hint('The whistle called every guard. Get to the stairs!', 4); }
      else if (e.type === 'tick') { shout(run.x, run.y - 48, String(e.n), '#ffd95e', 26); }
      else if (e.type === 'ring') { pop(e.x, e.y - 30, 'RRRING!', '#ff9d8a'); fx.push({ x: e.x, y: e.y, r: 150, t: 0, life: 0.5 }); buzz(30); }
      else if (e.type === 'waddle') { fx.push({ x: e.x, y: e.y, r: 60, t: 0, life: 0.5 }); }
      else if (e.type === 'splat') { shout(e.x, e.y - 24, 'Splat!', '#ff9db8', 26); burst(e.x, e.y, 14); }
      else if (e.type === 'crack') { pop(run.x, run.y - 40, `Crack! Now ${n(e.v)}`, '#bfe3ff'); }
      else if (e.type === 'jewels') { shout(e.g.x, e.g.y - 64, 'My jewels!', '#fff', 28); burst(e.g.x, e.g.y - 12, 20); }
      else if (e.type === 'panel') { buzz(30); shout(run.x, run.y - 50, 'All clear!', '#8ff0ea', 32); burst(run.x, run.y - 20, 16); }
      else if (e.type === 'pinch') { pop(e.o.x, e.o.y - 60, 'Zzz… mm?', '#fff'); burst(e.o.x, e.o.y - 14, 12); }
      else if (e.type === 'scream') { freeze = 0.12; shake = 0.35; buzz([50, 30, 70]); shout(e.o.x, e.o.y - 66, 'AAAGH!', '#fff', 36); fx.push({ x: e.o.x, y: e.o.y - 16, r: 250, t: 0, life: 0.7 }); hint('You woke her. Every guard nearby is coming!', 4); }
      else if (e.type === 'crowd') { shout(run.x, run.y - 56, 'Blending in', '#8ff0ea', 26); if (learning()) hint('Let go of the screen to walk along with them.', 4); }
      else if (e.type === 'wrapped') { shout(run.x, run.y - 58, 'All wrapped up!', '#ff9ccb', 30); party(run.x, run.y - 14, 16); buzz(25); hint('Walk, don’t run, or the paper tears.', 4); }
      else if (e.type === 'unwrap') { shout(run.x, run.y - 52, 'Rrrip!', '#ff9ccb', 28); for (let i = 0; i < 12; i++) spark(run.x, run.y - 16, ['#ff5c95', '#ffd23f', '#fff6e2'][i % 3], 150, 0.8, 4); }
      else if (e.type === 'conga') { freeze = 0.08; buzz(30); shout(e.g.x, e.g.y - 62, 'Conga!', '#ffd95e', 34); party(e.g.x, e.g.y - 14, 14); }
      else if (e.type === 'ride') { shout(run.x, run.y - 58, 'Wheee!', '#ffd95e', 36); buzz([15, 15, 15]); }
      else if (e.type === 'rattle') { fx.push({ x: run.x, y: run.y, r: 150, t: 0, life: 0.4 }); }
      else if (e.type === 'crash') { star(e.x, e.y - 54, 44); shake = 0.45; buzz([50, 30, 60]); shout(e.x, e.y - 48, 'Crash!', '#fff', 30); burst(e.x, e.y - 8, 18); }
      else if (e.type === 'dark') { shout(run.x, run.y - 56, 'Lights out!', '#d9b0ff', 32); buzz(30); }
      else if (e.type === 'light') { pop(180, 200, 'The lights are back', '#fff'); }
      else if (e.type === 'ahem') pop(run.x, run.y - 44, 'Ahem…', '#ffd9a0');
      else if (e.type === 'opinion') { pop(run.x, run.y - 44, GRUMBLES[Math.floor(Math.random() * GRUMBLES.length)], '#ffd9a0'); fx.push({ x: run.x, y: run.y, r: 165, t: 0, life: 0.5 }); Music.play('squawk', { x: run.x }); }
      else if (e.type === 'drip') pop(run.x, run.y - 44, e.left > 1 ? 'Drip…' : 'Nearly melted!', '#bfeaff');
      else if (e.type === 'melted') { pop(run.x, run.y - 44, 'It melted!', '#bfeaff'); hint(`It melted. ${run.f + 1 < C.T.top ? 'There’s more on the next floor.' : 'There’ll be more on your next visit.'}`, 4); }
      else if (e.type === 'squawk') { pop(run.x, run.y - 44, 'Squawk!', '#ff9d8a'); fx.push({ x: run.x, y: run.y, r: 165, t: 0, life: 0.5 }); }
      else if (e.type === 'plink') { pop(run.x, run.y - 44, 'Plink!', '#d9b0ff'); fx.push({ x: run.x, y: run.y, r: 115, t: 0, life: 0.4 }); }
      else if (e.type === 'trick') { fx.push({ x: run.x, y: run.y - 14, r: 60, t: 0, life: 0.45 }); }
      else if (e.type === 'trickEnd') { if (e.x) fx.push({ x: e.x, y: e.y, r: 40, t: 0, life: 0.4 }); }
      else if (e.type === 'lit') { buzz(30); pop(run.x, run.y - 44, 'Lit up!', '#fff'); if (learning()) hint('The light gave you away. Guards are coming to look.', 4); }
      else if (e.type === 'spotted') { buzz(40); if (e.g) shout(e.g.x, e.g.y - 66, 'Oi!', '#ff8a7a', 26); freeze = 0.06; shake = 0.25; if (save.runs < 3) run.grace = Math.max(run.grace, 0.8); if (run.banana) hint('Tap to drop your banana!', 4); else if (learning()) hint(run.load.length && !C.law(run).grip ? 'Tap to throw loot at them, or get out of sight!' : 'Get out of sight!', 4); }
      else if (e.type === 'pressure') { hint(e.stage === 1 ? 'The guards are getting wary.' : 'They’re searching the whole floor now.', 4); }
      else if (e.type === 'backup') { hint('Another guard has come in behind you.', 4); }
      else if (e.type === 'stairs') { hud(); if (run.cold) { for (const k of ['cold', 'start']) if (!save.seen.includes(k)) save.seen.push(k); keep(); } return getOut(run.hunted || run.cold); }
      else if (e.type === 'leap') { buzz(12); if (e.hunted || run.cold) { slow = 0.22; } }
      else if (e.type === 'land') { thud = 1; shake = Math.max(shake, 0.12); for (let i = 0; i < 6; i++) fx.push({ dot: true, x: run.x, y: run.y + 5, vx: Math.cos(i * 1.05) * 60, vy: Math.sin(i * 1.05) * 26, g: 0, c: '#fff6e2', soft: true, r: 5, t: 0, life: 0.35 }); if (!e.shot && !save.seen.includes('leap')) { save.seen.push('leap'); keep(); hint('You leapt it! Run straight at furniture to jump over it.', 5); } }
      else if (e.type === 'caught' && run.cold) { mode = 'fall'; shake = 0.4; buzz(50); setTimeout(() => { if (mode === 'fall') { coldOpen(); $('coldTip').textContent = 'So close! Drag and run for the stairs'; } }, 550); return; }
      else if (e.type === 'caught') { buzz([60, 40, 120]); shake = 0.5; mode = 'fall'; pop(run.x, run.y - 50, 'Caught!', '#fff'); const why = e.g.say ? e.g.say : e.g.thing ? `${C.NAMED[e.g.id]} wanted ${C.NAMED[e.g.thing]} back.` : e.g.dog ? 'The dog heard you.' : e.g.mode === 'chase' ? 'A guard saw you and ran you down.' : e.g.mode === 'look' ? (e.g.why === 'light' ? 'A guard came to see who was in the light.' : e.g.why === 'camera' ? 'A guard came to where the camera saw you.' : e.g.why === 'squeaky' ? 'A guard came to see what was squeaking.' : 'A guard came to see what the noise was.') : 'You ran straight into a guard.'; const tip = e.g.tip ? e.g.tip : run.floor.lift ? Lift.tip(run.floor.lift, C.law(run).grip) : house().tip && house().tip(e.g, run) ? house().tip(e.g, run) : run.floor.mob.length && e.g.thing ? 'Run in circles around the table until your way out arrives. A thrown item stuns one of them.' : e.g.ghost ? 'The ghost floats through furniture but it’s slow. Keep running in the open.' : e.g.type === 'chief' && e.g.mode === 'chase' ? 'Thrown loot bounces off the head guard. Get furniture between you.' : e.g.thing ? 'Tap to throw something at them, or throw their treasure away and they’ll go back to bed.' : e.g.dog ? 'Dogs only hear. Make short drags near them.' : e.g.mode === 'chase' ? 'Tap to throw loot at a chaser and stun them, or get furniture between you.' : e.g.mode === 'look' ? (e.g.why === 'light' ? 'Wait for the light to pass before you cross.' : e.g.why === 'camera' ? 'Once a camera sees you, leave the spot at once. Guards go to where you were.' : 'Your ring is how far guards hear you. Short drags shrink it.') : 'Watch which way the torch is moving, and pass behind.';
        const mine = run; setTimeout(() => { if (run === mine && mode === 'fall') caught(why, tip); }, 650); }
    }
    if (!owed && run.surprise && !save.seen.includes('gift')) owed = 'gift'; // the first surprise ever found is explained at the next calm moment, on the next floor if need be
    if (!due && owed && trouble() < 3) { due = owed; owed = null; } if (mode === 'play' && due && lesson(due)) return;
    if (mode === 'play' && !save.seen.includes('throw') && !C.law(run).grip && run.load.length && !run.load.at(-1).treasure && run.load.at(-1).kind !== 'coins' && [...F0().guards.filter(d => d.type !== 'chief'), F0().owner, ...F0().mob].some(d => d && d.mode === 'chase' && C.dist(d, run) < 105) && lesson('throw')) return;
    foot += dt * run.moving; if (foot > 0.24) { foot = 0; Music.play('step', { who: me(), x: run.x, hard: !!run.tile, heavy: C.weight(run.load), soft: Math.min(1.2, 0.3 + run.ring / 80) }); }
    if (learning() && run.f === 1 && !run.load.length && run.floor.t > 6 && run.floor.t < 6.02) hint('Touch the treasure to grab it. The stairs open once you steal something.', 5);
    hud();
  }
  // The ship leans by turning the finished picture, which costs far less than drawing everything at an angle.
  let leaned = '';
  function lean(k) { const v = k ? `rotate(${(k * 0.026).toFixed(4)}rad)` : ''; if (v === leaned) return; if (v) { cv.style.transformOrigin = `${(view.x + C.W / 2 * view.s) / view.d}px ${(view.y + C.H / 2 * view.s) / view.d}px`; document.body.style.background = Scenery.PLACES[run.loc].page; } else document.body.style.background = ''; cv.style.transform = leaned = v; }
  let was = '', slowed = false;
  // Gets the next floor's furniture ready while nothing is moving: the ways up from a stairwell, or the ground floor of the building on show. A frame that paints a piece leaves the street as it is (took), so the two never add up.
  let rode = 0, set = '', idle = 0, left = 0, took = false; const ready = dt => {
    const up = mode === 'stairs' && run, first = !run && (mode === 'street' || !$('front').hidden), cold = fresh && !save.seen.includes('cold'), id = up ? 'up' + run.seed + run.f + view.s : first ? cold + terms() : ''; idle = up || first ? idle + dt : 0;
    if ((up || first) && idle > 0.4 && (set !== id || first && !cold && !next)) { set = id; took = !!first; left = 0; try { if (up) for (const [show, side] of C.isShow(run.f + 1) ? [[false, run.side], [true, run.side]] : C.fork(run) ? [[false, null], [false, C.fork(run)]] : C.liftAt(run) ? [[false, run.side], ['lift', run.side]] : [[false, run.side]]) Deco.prepare({ ...run, side, f: run.f + 1, floor: C.peek({ ...run, side }, run.f + 1, show) }, view, me()); else if (cold) { const r = C.newRun('hotel', 39, [], [], true, perk()); C.midway(r); left = Deco.prepare(r, view, me()); } else { next = { terms: terms(), seed: roll() }; left = Deco.prepare(mine(next.seed), view, me(), true); } } catch { /* it gets painted on arrival instead */ } }
    else { took = !!(first && left && !took); if (first ? took : mode !== 'play') left = Deco.ahead(5); }
  };
  function frame(now) {
    const gap = now - last, dt = Math.min(0.1, (now - last) / 1000 || 0), t = now / 1000; last = now;
    if (mode === 'play' && was === 'play' && beat.add(gap)) { save.pace = beat.read(); if (save.lite === null && save.pace[0] < 42) slowed = true; } was = mode; if (slowed && mode === 'stairs') { slowed = false; if (save.lite === null) save.lite = true; beat.clear(); save.pace = null; keep(); size(); } // a slow phone gets the lighter drawing, between floors
    { const c = mode === 'stairs' && !calm.matches && $('liftArt'); if (c && now - rode > 32) { rode = now; const q = c.getContext('2d'); q.clearRect(0, 0, 276, 324); Lift.cage(q, 276, 324, t); } }
    ready(dt); streakT -= dt; wipe = Math.max(0, wipe - dt * 3); { const T = trouble(), q = T >= 3 && (mode === 'play' || mode === 'out') ? 1 : 0; heat += (q - heat) * Math.min(1, dt * 4); const F = run && !away && ['play', 'out', 'fall'].includes(mode) && run.floor; if (away) Music.set('away', 3); else if (!$('front').hidden) Music.set('title', 1); else if (mode === 'hideout') Music.set('den', 1); else Music.set(run ? !['stairs', 'end'].includes(mode) && run.floor && run.floor.lift || run.loc : save.loc, T || (run ? 0 : 1)); Music.hush(!!(F && F.tune && C.hushed(F)), F && F.tune ? C.tuneIn(F) : undefined); Music.follow(run, away ? 'end' : mode, me(), dt); } slow = Math.max(0, slow - dt); fall = Math.max(0, fall - dt * 2.6); thud = Math.max(0, thud - dt * 5); if (held && mode === 'play') { run.floor.t += dt * 0.3; run.moving = 1; } else if (freeze > 0 && mode === 'play') freeze -= dt; else if (mode === 'play') { acc += slow > 0 && !calm.matches ? dt * 0.4 : dt; while (acc >= 1 / 60 && mode === 'play' && freeze <= 0) { acc -= 1 / 60; tick(1 / 60); } }
    for (const p of fx) { p.t += dt; if (p.dot) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } } fx = fx.filter(p => p.t < p.life); shake = Math.max(0, shake - dt);
    if (away || !run) lean(0); if (mode === 'street' || (mode === 'lesson' && !run)) { if (!took) portrait($('face'), me(), t); if (!took) paintStreet(t); }
    else if (mode === 'hideout' && room === 'parlour') { const p = $('parlour'), g = p.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); Den.parlour(g, p.width, p.height, onShow(), crewIn(), t, calm.matches); }
    else if (mode === 'hideout' && room === 'crew') { const r = $('room'); r.getContext('2d').setTransform(1, 0, 0, 1, 0, 0); Scenery.room(r.getContext('2d'), r.width, r.height, me(), save.trophies, t, Object.fromEntries(Object.keys(L).map(k => [k, jobsIn(k)]))); for (const b of $('thieves').children) portrait(b.firstChild, b.dataset.id, t, 5); }
    else if (away) { away.t += calm.matches && away.t > 2.6 ? 0 : dt; g.setTransform(1, 0, 0, 1, 0, 0); const w = Math.min(cv.width, 520 * view.d); g.fillStyle = '#1d1426'; g.fillRect(0, 0, cv.width, cv.height); g.save(); g.translate((cv.width - w) / 2, 0); g.beginPath(); g.rect(0, 0, w, cv.height); g.clip(); Scenery.getaway(g, w, cv.height, away.loc, me(), away.t, away.w); g.restore(); }
    else if (mode === 'ride') { lean(0); g.setTransform(1, 0, 0, 1, 0, 0); Lift.ride(g, cv.width, cv.height, trip.t / RIDE, k => { k.scale(1.12, 1.12); Sprites.thief(k, me(), { face: 'down', m: 0, t, w: 0, wear: save.wear[me()] }); }, calm.matches); trip.t += Math.min(0.4, gap / 1000); if (trip.t >= RIDE) trip.end(); }
    else if (run) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = Scenery.PLACES[run.loc].page; g.fillRect(0, 0, cv.width, cv.height);
      const k = calm.matches || !save.shake ? 0 : shake * 14 * view.d, J = run.leap; run.look = { mid: J && J.high ? 24 : 0, h: J ? Math.sin(J.t * Math.PI) * (J.high || 26) : C.doing(run, 'glide') ? 34 * Math.min(1, run.power.left * 5, (run.power.secs - run.power.left) * 7) : fall * fall * 190, sq: thud, lean: J ? (Math.cos(run.dir) >= 0 ? 1 : -1) * (J.high && !calm.matches ? J.t * 12.57 : (J.t - 0.5) * 0.7) : 0 }; lean(calm.matches ? 0 : C.leanAt(run.floor)); Scenery.floor(g, run, fx, { ...view, tilted: true, still: calm.matches, heat, zoom: calm.matches ? 0 : heat, now: t, x: view.x + Math.sin(now / 17) * k, y: view.y + Math.cos(now / 13) * k }, me());
      if (wipe > 0 && !calm.matches) { const x = view.x + run.x * view.s, y = view.y + run.y * view.s, r = (1 - wipe) ** 2 * Math.hypot(cv.width, cv.height); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1d1426'; g.beginPath(); g.rect(0, 0, cv.width, cv.height); g.moveTo(x + r, y); g.arc(x, y, r, 0, 7, true); g.fill('evenodd'); }
      if (stick && mode === 'play') { const d = view.d; g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 0.45; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(stick.x0, stick.y0, 46, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(stick.x0 + stick.x * 46, stick.y0 + stick.y * 46, 17, 0, 7); g.fill(); g.globalAlpha = 1; }
    }
    requestAnimationFrame(frame);
  }
  let resuming = true; size(); street(); resuming = false; const fresh = !old.run && !save.seen.includes('cold');
  const s = old.run; // closing the game mid-floor brings you back to the last stairwell
  if (s && Object.hasOwn(L, s.loc) && num(s.seed) && num(s.f) && Array.isArray(s.load) && s.load.every(i => i && Number.isFinite(i.w) && i.w >= -3 && num(i.v) && typeof i.kind === 'string')) {
    const bagIds = Array.isArray(old.bags) ? old.bags.map(b => b && b.id) : [], valid = Array.isArray(old.bags) ? old.bags.map(okBag) : [];
    const D = C.okRunDaily(s.daily) || (s.daily ? C.okRunDaily({ ...C.dailyOf(save.daily.day), marks: s.daily.marks }) : null); /* one that can't be read is still a daily run */ if (!D) save.loc = s.loc; const find = id => { const at = bagIds.indexOf(id), b = valid[at], same = x => x && x.loc === b.loc && x.floor === b.floor && x.value === b.value && x.name === b.name; if (!id || !b) return; const twins = save.bags.filter(same); /* two alike are told apart by their order */ return twins[valid.slice(0, at).filter(same).length] || twins[0]; };
    run = C.newRun(s.loc, s.seed, D ? [] : save.bags, !D && Array.isArray(s.kit) ? ['pockets', ...s.kit.filter(k => C.TOOLS[k])] : [], false, D ? C.perkOf(C.THIEVES.find(t => t.id === D.who), 1) : perk(), D && C.dailyOf(D.day).rule); if (D) run.daily = D; run.green = !D && save.runs < 3; run.odd = !!D || save.runs >= 5; if (Number.isFinite(s.nerve)) run.nerve = Math.min(1, num(s.nerve)); run.from = Math.round(num(s.from)) || 1; run.took = Tally.resume(s); run.smoked = !!s.smoked; if (!D && C.hardOf(s.rule)) run.rule = s.rule; if (!D) run.ask = wish(s.loc); run.alert = Math.min(2, Math.round(num(s.alert))); run.load = s.load.map(i => { const b = find(i.bag); return { kind: i.kind, w: i.w, v: i.v, used: true, ...(i.prize ? { prize: true } : {}), ...(i.treasure ? { treasure: true, away: true } : {}), ...(b ? { bag: b } : {}), ...(num(i.looks) ? { looks: Math.min(C.FRAME.looks, Math.ceil(i.looks)) } : {}), ...(C.oddOf(i.kind) && C.oddOf(i.kind).melt ? { left: Math.min(1, num(i.left) || (i.left === undefined ? num(i.w) / C.oddOf(i.kind).w : 0)) || 0.01 } : {}), ...(num(i.tiers) ? { tiers: Math.max(1, Math.min(C.CAKE.tiers, Math.round(i.tiers))) } : {}), ...(i.ice !== undefined ? { ice: Math.max(0.4, Math.min(1, num(i.ice) || 1)), drip: Math.min(0.05, num(i.drip)) } : {}) }; }).filter(i => (i.kind !== 'bag' || i.bag) && !(i.kind in {})); run.surprise = !D && find(s.surprise) || null; run.sprung = !!run.surprise && s.sprung === true; for (const i of run.load) if (i.bag) { i.met = true; if (run.sprung && i.bag === run.surprise) i.spent = true; } if (num(s.f) > C.WAY.at && s.side && C.fork({ ...run, f: C.WAY.at }) === s.side) run.side = s.side; C.enter(run, Math.max(1, Math.min(C.T.top - 1, Math.round(s.f)))); run.time = num(s.time); if (s.stats) for (const k in run.stats) run.stats[k] = num(s.stats[k]); if (s.trick) C.give(run, s.trick); run.unseen = !!s.unseen; if (num(s.say)) run.say = num(s.say); document.documentElement.dataset.place = s.loc; stairs();
  }
  // The title picture.
  const art = $('pic'), front = on => { $('front').hidden = !on; };
  $('go').onclick = () => { goFull(); front(false); fresh && !save.seen.includes('cold') ? coldOpen() : $('start').click(); }; $('pick').onclick = () => { front(false); street(); }; $('den').onclick = () => { front(false); hideout(); };
  Promise.all(['60px Limelight', '900 20px Alegreya'].map(f => document.fonts.load(f))).then(() => { Deco.title.font = Street.scene.font = 1; for (const k in tiles) Street.tile(tiles[k], k); }).catch(() => {}); let drew = 0;
  const show1 = now => { if (!$('front').hidden && !took && now - drew > 32) { drew = now; const d = Math.min(2.5, devicePixelRatio || 1), w = Math.round(art.clientWidth * d), h = Math.round(art.clientHeight * d); if (w && h) { if (art.width !== w || art.height !== h) { art.width = w; art.height = h; } Deco.title(art.getContext('2d'), w, h, now / 1000, calm.matches); } } requestAnimationFrame(show1); };
  $('coldName').hidden = true; dailyButton($('daily2')); front(!old.run);
  requestAnimationFrame(frame); requestAnimationFrame(show1); // in this order, so the title picture knows whether a piece was painted
  window.game = { save, get run() { return run; }, get mode() { return mode; }, hook: null, street, hideout, coldOpen };
}
