// The thief's journal: everybody and everything worth knowing about, and which of it this player has really met. Rules only, no drawing. It watches a run and never changes one.
((root) => {
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null), NEAR = 170;
  const near = (run, o, r = NEAR) => { const x = o.x - run.x, y = o.y - run.y; return x * x + y * y < r * r; }, level = (run, y, r = 110) => Math.abs(run.y - y) < r;

  // ---- a building in files of its own brings its pages in its hideout, a table for this file and home.js. One of these, both read by join() below:
  // in its rules, join(K) returns { ..., hideout: { journal: K => [entries], called, first } }; or, anywhere before game.js, (window.Hideouts = window.Hideouts || []).push({ id: its building, ...the same }).
  // An entry is like those in LIST. For its own guard, dog, owners, visitor and stunt, group, at, from, see and was may be left out: usual() knows them. from may be a floor number.
  // called: 'at the zoo', if 'in the' and its short name is wrong. first: { camera: 6 }: the first floor of something found in any building, if it isn't the usual one. 0: never there.
  const SET = {}, LATE = { dozy: 2, chief: 5, camera: 4 }, IN = { factory: 'in the factory', ship: 'on the liner' }, refused = [], joined = new Set();
  const usual = (id, loc) => {
    const o = C.OWNERS[loc].findIndex(o => o[0] === id), known = (group, from, see, was) => ({ group, from, see, ...(was ? { was } : {}) }); if (o >= 0) return known('owners', o < 2 ? 1 : 3, owner(id), ['$' + C.OWNERS[loc][o][1]]);
    if (id === `guard-${loc}`) return known('guards', 1, guard(loc), ['@' + loc]); if (id === `dog-${loc}`) return known('guards', 3, dog(loc)); if (id === C.FOLK[loc]) return known('folk', 3, folk(id));
    return id === C.STUNTS[loc] ? known('live', 2, stunt(id, (r, S) => Number.isFinite(S.x) ? near(r, S) : level(r, S.y))) : {};
  };

  // ---- how each kind of thing is met. (run, floor) => true when it is close enough to see or be bothered by. These only look.
  const guard = loc => (r, F) => r.loc === loc && F.guards.some(g => !g.dog && !g.hand && !g.type && !g.jewels && near(r, g)), dog = loc => (r, F) => r.loc === loc && F.guards.some(g => g.dog && near(r, g)), sort = type => (r, F) => F.guards.some(g => g.type === type && near(r, g));
  const owner = id => (r, F) => !!(F.owner && F.owner.id === id && near(r, F.owner)) || F.mob.some(o => o.id === id && near(r, o)), folk = id => (r, F) => !!F.folk && F.folk.id === id && F.folk.mode !== 'gone' && near(r, F.folk);
  const boss = (id, asleep) => (r, F) => !!F.boss && F.boss.id === id && (asleep || F.boss.mode !== 'sleep') && near(r, F.boss), stunt = (id, f) => (r, F) => !!F.stunt && F.stunt.id === id && f(r, F.stunt);

  const cake = l => l.kind === 'cake', gift = k => run => run.load.some(l => l.bag && l.bag.gift === k);

  // A room behind the mystery lift. It is met by stepping out into it. Its id is a number, so that nothing on the page names a room before it is met.
  const odd = (id, lift, name, line, know) => ({ id, group: 'odd', at: 'any', from: 'by the strange old lift', name, line, know, see: (r, F) => F.lift === lift, look: 'A strange old lift stands beside some stairs, from floor 4 up, once you’ve finished five runs. Step inside and see where it opens.' });

  // To add something: one line here and one drawing with the same id in pages.js (PIC). Nothing else.
  // at: its building, or any. from: which floors. line: the joke. know: one true, useful thing. see: how it is met.
  // was: what an older save can prove. 'camera' is a card they have read, '$crown' a thing they have brought home, '#h5' a job done, '@ship' a building they have robbed.
  const GROUPS = [['guards', 'Guards and dogs'], ['owners', 'Light sleepers'], ['folk', 'Night visitors'], ['traps', 'Hazards'], ['handy', 'Handy things'], ['top', 'Top floors'], ['live', 'Live surprises'], ['odd', 'Odd rooms']];
  const LIST = [
    // guards
    { id: 'guard-hotel', group: 'guards', at: 'hotel', from: 'floor 1 and up', name: 'Night porter', line: 'Will carry your bags. To the police station.', know: 'Stay out of the torch beam: about a third of a second in it starts a chase.', see: guard('hotel'), was: ['@hotel'] },
    { id: 'guard-museum', group: 'guards', at: 'museum', from: 'floor 1 and up', name: 'Museum warder', line: 'Has asked the statues to move along.', know: 'Creep up behind a calm one to pick their pocket. It works once on each guard.', see: guard('museum'), was: ['@museum'] },
    { id: 'guard-factory', group: 'guards', at: 'factory', from: 'floor 1 and up', name: 'Toy soldier', line: 'Winds himself up every morning. Then everyone else.', know: 'Run the way a belt’s arrows point when you’re chased: you go faster, the guards don’t. Against the arrows you’re slower.', see: guard('factory'), was: ['@factory'] },
    { id: 'guard-ship', group: 'guards', at: 'ship', from: 'floor 1 and up', name: 'Night sailor', line: 'Joined the navy to see the world. Sees corridors.', know: 'Lead a chaser past a rolling barrel: it flattens guards for two seconds.', see: guard('ship'), was: ['@ship'] },
    { id: 'guard-theatre', group: 'guards', at: 'theatre', from: 'floor 1 and up', name: 'Usher', line: 'You are not in your seat. You have never had a seat.', know: 'Keep still when the music stops: ushers on their rounds stop too, to listen.', see: guard('theatre'), was: ['@theatre'] },
    { id: 'dozy', group: 'guards', at: 'any', from: 'floor 2 and up', name: 'Dozing guard', line: 'Resting his eyes since 1987.', know: 'Tiptoe in and pick the pocket: it pays half as much again as a waking guard’s. Your noise ring wakes them.', see: sort('dozy'), was: ['dozy'] },
    { id: 'chief', group: 'guards', at: 'any', from: 'floor 5 and up', name: 'Head guard', line: 'Got the job by having the biggest moustache.', know: 'Run, don’t throw: loot bounces off, but the head guard is about a sixth slower than the rest.', see: sort('chief'), was: ['chief'] },
    { id: 'jewels', group: 'guards', at: 'any', from: 'when it’s on alert', name: 'Jewel carrier', line: 'Moving the jewels somewhere safer. Bless.', know: 'Pick this guard’s pocket or knock them dizzy, and out drops a case. It’s worth more than most things on the floor.', see: (r, F) => F.guards.some(g => g.jewels && near(r, g)), was: ['jewels', '$case'] },
    { id: 'dog-hotel', group: 'guards', at: 'hotel', from: 'floor 3 and up', name: 'Hotel poodle', line: 'Has its own room. And yours.', know: 'Take small steps: it can’t see you at all, but it hears twice as well as a guard.', see: dog('hotel') },
    { id: 'dog-museum', group: 'guards', at: 'museum', from: 'floor 3 and up', name: 'Museum hound', line: 'Has been told about the dinosaur bones. Many times.', know: 'Don’t bother posing or joining the tour: no dog falls for a disguise.', see: dog('museum') },
    { id: 'dog-factory', group: 'guards', at: 'factory', from: 'floor 3 and up', name: 'Wind-up dog', line: 'Batteries not included. Teeth are.', know: 'Stand still on a belt and ride past: belts are silent, so it hears nothing.', see: dog('factory') },
    { id: 'dog-ship', group: 'guards', at: 'ship', from: 'floor 3 and up', name: 'Sea dog', line: 'Outranks two of the officers.', know: 'Move while the ship leans: the waves hide up to half your noise, even from a dog.', see: dog('ship') },
    { id: 'dog-theatre', group: 'guards', at: 'theatre', from: 'floor 3 and up', name: 'Performing poodle', line: 'Does its own stunts. Has an agent.', know: 'Keep well away in the silence: guards stop to listen, but the poodle carries on.', see: dog('theatre') },
    // owners
    { id: 'chef', group: 'owners', at: 'hotel', from: 'floor 1 and up', name: 'Chef', line: 'Sleeps beside his cheese. Won’t discuss it.', know: 'He only wants the cheese. If you’re cornered and can throw it, do: he collects it and goes straight back to sleep.', see: owner('chef'), was: ['cold', '$cheese', '#v1', '$diamond', '#h6', 'topHotel'] },
    { id: 'singer', group: 'owners', at: 'hotel', from: 'floor 1 and up', name: 'Opera singer', line: 'Hits a top C. Also burglars.', know: 'Get clear fast: every couple of seconds a shout calls guards from half the floor away.', see: owner('singer'), was: ['$tiara', '$diamond', '#h6', 'topHotel'] },
    { id: 'butler', group: 'owners', at: 'hotel', from: 'floor 3 and up', name: 'Butler', line: 'One does not shout, sir. One simply arrives.', know: 'Look behind you: the butler never shouts, and is a little faster than most.', see: owner('butler'), was: ['$teapot', '$diamond', '#h6', 'topHotel'] },
    { id: 'mummy', group: 'owners', at: 'museum', from: 'floor 1 and up', name: 'Mummy', line: 'Four thousand years’ sleep, and you had to have the mask.', know: 'If you can throw, tap when it’s close: a hit leaves it dizzy for nearly two seconds.', see: owner('mummy'), was: ['$mask'] },
    { id: 'rex', group: 'owners', at: 'museum', from: 'floor 1 and up', name: 'Dinosaur', line: 'All bones, no sense of humour.', know: 'Keep running: once it’s awake it always knows where you are, and posing won’t fool it.', see: owner('rex'), was: ['$egg'] },
    { id: 'knight', group: 'owners', at: 'museum', from: 'floor 3 and up', name: 'Suit of armour', line: 'There’s nobody in it. Try not to dwell on that.', know: 'Outrun it: it’s slower than most, but anything you throw bounces off.', see: owner('knight'), was: ['$sword'] },
    { id: 'bear', group: 'owners', at: 'factory', from: 'floor 1 and up', name: 'Giant teddy', line: 'Wants a hug. Then the honey. Then a word.', know: 'Face the way out before you grab the honey: you get just under a second’s start.', see: owner('bear'), was: ['$honey'] },
    { id: 'jack', group: 'owners', at: 'factory', from: 'floor 1 and up', name: 'Jack-in-the-box', line: 'Surprised you? He’s been practising that one.', know: 'Go at once: for the first second it’s awake it isn’t up to full speed.', see: owner('jack'), was: ['$key'] },
    { id: 'duck', group: 'owners', at: 'factory', from: 'floor 3 and up', name: 'Giant rubber duck', line: 'Somebody, somewhere, has a very big bath.', know: 'Expect company: its quack carries half as far again as anybody else’s shout.', see: owner('duck'), was: ['$plug'] },
    { id: 'captain', group: 'owners', at: 'ship', from: 'floor 1 and up', name: 'Captain', line: 'Goes down with his ship. Goes up over his compass.', know: 'Lead the captain past a rolling barrel: it flattens owners as well as guards.', see: owner('captain'), was: ['$compass'] },
    { id: 'pirate', group: 'owners', at: 'ship', from: 'floor 1 and up', name: 'Ghost pirate', line: 'Dead for three hundred years and still working nights.', know: 'Keep running in the open: it floats through furniture, but it’s the slowest owner of all.', see: owner('pirate'), was: ['$goblet', '#s4'] },
    { id: 'walrus', group: 'owners', at: 'ship', from: 'floor 3 and up', name: 'Walrus', line: 'Booked a first-class cabin. Nobody liked to ask.', know: 'Run uphill when the ship leans: the walrus is fast down the slope and slow up it.', see: owner('walrus'), was: ['$fish'] },
    { id: 'panto', group: 'owners', at: 'theatre', from: 'floor 1 and up', name: 'Pantomime horse', line: 'The back half is doing all the work.', know: 'Keep turning corners: it gallops faster and faster in a straight line, but loses it on the bends.', see: owner('panto'), was: ['$shoe'] },
    { id: 'ballerina', group: 'owners', at: 'theatre', from: 'floor 1 and up', name: 'Ballerina', line: 'Swan Lake, but the swan wants its slipper back.', know: 'Don’t hide behind furniture: she hops straight over it, without a sound.', see: owner('ballerina'), was: ['$slipper'] },
    { id: 'magician', group: 'owners', at: 'theatre', from: 'floor 3 and up', name: 'Magician', line: 'For his next trick, your collar.', know: 'Keep running when he vanishes: he pops up not far from you, then stands still for most of a second to enjoy it.', see: owner('magician'), was: ['$wand', '#t4'] },
    { id: 'king', group: 'owners', at: 'any', from: 'floor 3 and up', name: 'Sleepy king', line: 'Abdicated for a nap. Kept the hat.', know: 'Take the crown last, then go: only a wedding cake is heavier.', see: owner('king'), was: ['$crown', '$diamond', '#h6', 'topHotel'] },
    // people who don't work there
    { id: 'walker', group: 'folk', at: 'hotel', from: 'floor 3 and up', name: 'Sleepwalker', line: 'Dreaming of a burglar. Awkward.', know: 'Creep close and the silver candlestick is yours. A big noise ring wakes her, and then everybody.', see: folk('walker'), was: ['walker', '$candlestick'] },
    { id: 'tour', group: 'folk', at: 'museum', from: 'floor 3 and up', name: 'Night tour', line: 'And on your left, a burglar. Don’t feed it.', know: 'Step in among them and let go: they walk you past guards, cameras and spotlights unnoticed.', see: folk('tour'), was: ['tour'] },
    { id: 'wrapper', group: 'folk', at: 'factory', from: 'floor 3 and up', name: 'Gift wrapper', line: 'Would wrap the building if you stood it still.', know: 'Stand beside the elf for a second and guards see a present, for up to 14 seconds. Running tears the paper.', see: folk('wrapper'), was: ['wrapper'] },
    { id: 'conga', group: 'folk', at: 'ship', from: 'floor 3 and up', name: 'Conga line', line: 'Nobody knows who started it. Nobody can stop.', know: 'Run past it when you’re chased: a chaser who touches the line has to dance for over three seconds.', see: folk('conga'), was: ['conga'] },
    { id: 'understudy', group: 'folk', at: 'theatre', from: 'floor 3 and up', name: 'Understudy', line: 'Has waited eleven years for you to be ill.', know: 'Touch them and they run off as you for 8 seconds, with the guards behind them. Dogs know the difference.', see: folk('understudy'), was: ['understudy', '#t2'] },
    { id: 'rival', group: 'folk', at: 'any', from: 'floor 3 and up', name: 'Rival thief', line: 'No honour among thieves. No manners, either.', know: 'Run into them and they drop everything they’ve taken: up to three things.', see: (r, F) => !!F.rival && F.rival.mode !== 'wait' && F.rival.mode !== 'gone' && near(r, F.rival), was: ['rival'] },
    // traps
    { id: 'tiles', group: 'traps', at: 'hotel', from: 'floor 1 and up', name: 'Loud tiles', line: 'Italian marble. It wants you to know.', know: 'Go round by the carpet: your steps are twice as loud on tiles.', see: (r, F) => !!r.tile },
    { id: 'spots', group: 'traps', at: 'museum', from: 'floor 1 and up', name: 'Spotlight', line: 'Everyone gets their moment. Avoid yours.', know: 'Cross behind it: nearly half a second in the light brings the nearest two guards.', see: (r, F) => F.spots.some(s => near(r, C.spotAt(s, F.t))), was: ['spots', '#m3'] },
    { id: 'belts', group: 'traps', at: 'factory', from: 'floor 1 and up', name: 'Conveyor belt', line: 'The only member of staff who never stops.', know: 'Stand still on it to travel without a sound, or run with the arrows to go faster.', see: (r, F) => F.belts.some(b => level(r, b.y)), was: ['belts'] },
    { id: 'roll', group: 'traps', at: 'ship', from: 'floor 1 and up', name: 'Rolling deck', line: 'It isn’t you. It’s the sea. It might also be you.', know: 'Run while the floor leans: the waves hide up to half your noise. It leans every four seconds.', see: (r, F) => r.loc === 'ship' && Math.abs(C.leanAt(F)) > 0.6, was: ['roll'] },
    { id: 'barrel', group: 'traps', at: 'ship', from: 'floor 2 and up', name: 'Loose barrel', line: 'Was tied down by somebody called Kevin.', know: 'Get out of its corridor: it knocks you flat for half a second, but costs you no loot.', see: (r, F) => F.barrels.some(b => near(r, b)), was: ['barrel'] },
    { id: 'silence', group: 'traps', at: 'theatre', from: 'floor 1 and up', name: 'Awkward silence', line: 'Somebody always coughs. Don’t be somebody.', know: 'Stop when the tune stops: for two seconds your steps are nearly four times as loud as in the music.', see: (r, F) => C.hushed(F), was: ['tune', '#t3'] },
    { id: 'camera', group: 'traps', at: 'any', from: 'floor 4 and up', name: 'Camera', line: 'Your best side is the outside.', know: 'Cross behind the beam: half a second in it calls the nearest two guards.', see: (r, F) => F.cams.some(c => near(r, c)), was: ['camera'] },
    { id: 'dark', group: 'traps', at: 'any', from: 'floor 3 and up', name: 'Pitch dark', line: 'Nobody fed the meter.', know: 'Search the furniture anyway: loot on a dark floor is worth half as much again.', see: (r, F) => F.kind === 'dark' },
    { id: 'lanes', group: 'traps', at: 'hotel', from: 'floors 4 and 8', name: 'Carnival lights', line: 'Fun for all the family. Your family isn’t here.', know: 'Cross a lane while it’s dark: it flickers for most of a second before it lights up.', see: (r, F) => !!F.lanes && !F.laser && level(r, F.lanes.y + F.lanes.h * F.lanes.n / 2, 170), was: ['carnival', '$horse', '#h5'] },
    { id: 'laser', group: 'traps', at: 'hotel', from: 'floors 4 and 8', name: 'Laser', line: 'Somebody loves that horse even more than you do.', know: 'Run for the stairs once you lift the horse: every touch stuns you and costs you something from the bag.', see: (r, F) => !!F.laser && F.laser.on && level(r, F.laser.y, 170), was: ['$horse', '#h5'] },
    { id: 'walls', group: 'traps', at: 'museum', from: 'floors 4 and 8', name: 'Turning walls', line: 'The architect also did fairgrounds.', know: 'Slip in once they stop: two sides are always open, and they turn again every five seconds.', see: (r, F) => !!F.turn && F.walls.some(w => near(r, w)), was: ['rotating', '$comet', '#m5'] },
    { id: 'train', group: 'traps', at: 'factory', from: 'floors 4 and 8', name: 'Great train', line: 'Always on time. Never on your side.', know: 'Chase the last carriage for the robot: only the engine knocks loot out of your bag.', see: (r, F) => !!F.train && near(r, C.carAt(F, 0)), was: ['train', '$robot', '#f5'] },
    { id: 'waves', group: 'traps', at: 'ship', from: 'floors 4 and 8', name: 'Storm waves', line: 'The brochure said sea views.', know: 'Tuck in close behind a lifeboat to stay dry. Water marks each lane a second before the wave.', see: (r, F) => !!F.waves && F.waves.list.some(w => level(r, F.waves.y + (w.i + 0.5) * F.waves.h)), was: ['storm', '$anchor', '#s5'] },
    { id: 'traps', group: 'traps', at: 'theatre', from: 'floors 4 and 8', name: 'Trapdoors', line: 'The critics called it a gripping drop in quality.', know: 'Wait on a green square: those never open. A fall costs you something from the bag.', see: (r, F) => !!F.traps && level(r, F.traps.y + F.traps.h * F.traps.r / 2, 200), was: ['number', '$star', '#t5'] },
    // handy
    { id: 'vent', group: 'handy', at: 'any', from: 'floor 3 and up', name: 'Pair of hatches', line: 'Smells of dust and other people’s escapes.', know: 'Step on one when you’re chased: you pop out of the other, and guards run to the wrong one.', see: (r, F) => F.vents.some(v => near(r, v)), was: ['vent'] },
    { id: 'safe', group: 'handy', at: 'any', from: 'floor 3 and up', name: 'Safe', line: 'The combination is somebody’s birthday. It’s always the dog’s.', know: 'Stand still in front for three seconds. The gems are worth more than most things on the floor, but guards hear the clicks.', see: (r, F) => !!F.safe && near(r, F.safe), was: ['safe', '$gems'] },
    { id: 'panel', group: 'handy', at: 'any', from: 'when it’s wary', name: 'Alarm box', line: 'In case of burglar, press burglar.', know: 'Stand still beside it for just over a second to calm the next floor. On this one the guards stay brisk, and the extra one stays.', see: (r, F) => !!F.panel && near(r, F.panel) },
    { id: 'lights', group: 'handy', at: 'any', from: 'floor 2 and up', name: 'Light switch', line: 'The cheapest gadget in the business.', know: 'Stand still beside it for half a second: torches reach half as far, for up to 14 seconds.', see: (r, F) => !!F.sw && near(r, F.sw), was: ['lights'] },
    { id: 'cart', group: 'handy', at: 'any', from: 'floor 2 and up', name: 'Something to ride', line: 'One careful owner. Then you.', know: 'Run straight at it: it rolls at nearly twice your top speed and flattens anybody in the way.', see: (r, F) => !!F.cart && near(r, F.cart), was: ['cart'] },
    { id: 'pose', group: 'handy', at: 'any', from: 'floor 2 and up', name: 'Empty plinth', line: 'The last statue left to pursue other interests.', know: 'Stop on it for a third of a second and guards take you for a statue. Dogs and owners don’t.', see: (r, F) => F.plinths.some(p => near(r, p)), was: ['pose', '#m2'] },
    { id: 'cake', group: 'handy', at: 'any', from: 'floor 2 and up', name: 'Wedding cake', line: 'The happy couple have been told it’s on its way.', know: 'Take corners slowly. Swerve at speed and the top tier slides off, though the first person chasing you slips on it.', see: (r, F) => r.load.some(cake) || F.loot.some(l => cake(l) && near(r, l)), was: ['cake', '$cake'] },
    // left in lost bags. These come with the surprises in core.js (GIFTS), and stay out of the journal without them.
    ...(C.GIFTS ? [
      { id: 'gift-toy', group: 'handy', at: 'any', from: 'in lost bags', name: 'Squeaky toy', line: 'A rubber chicken. Somebody packed it on purpose.', know: `Slow down near guards while you carry it: it squeaks every ${C.GIFTS.toy.every} seconds when you run, and they come to look.`, see: gift('toy') },
      { id: 'gift-paper', group: 'handy', at: 'any', from: 'in lost bags', name: 'Paper double', line: 'It has your eyes. And your fold.', know: `Keep running when it springs out: the first guard to chase you chases it instead, for ${C.GIFTS.paper.secs} seconds.`, see: gift('paper') },
      { id: 'gift-fish', group: 'handy', at: 'any', from: 'in lost bags', name: 'Smelly fish', line: 'Best before last winter.', know: 'Keep away from dogs while you carry it: guards who come close stop to hold their noses, but dogs notice you from further off.', see: gift('fish') }
    ] : []),
    // top floors
    { id: 'feast', group: 'top', at: 'hotel', from: 'floor 10', name: 'Midnight feast', line: 'Four guests, one diamond, no pudding left.', know: 'Run in circles round the table once you have the diamond: the way out takes 6.5 seconds.', see: (r, F) => r.loc === 'hotel' && F.mob.some(o => near(r, o)), was: ['topHotel', '$diamond', '#h6'] },
    { id: 'bones', group: 'top', at: 'museum', from: 'floor 10', name: 'Big skeleton', line: 'Extinct. Took it badly.', know: 'Stand by a pillar, then step aside: it charges in straight lines and knocks itself dizzy.', see: boss('bones', true), was: ['topMuseum', '$skull', '#m6'] },
    { id: 'claw', group: 'top', at: 'factory', from: 'floor 10', name: 'Claw', line: 'Three goes for a pound. It’s had two.', know: 'Keep moving: when its shadow turns red you have half a second to get out from under it.', see: boss('claw'), was: ['$musicbox', '#f6'] },
    { id: 'kraken', group: 'top', at: 'ship', from: 'floor 10', name: 'Kraken', line: 'No running, no diving, no krakens. It can’t read.', know: 'Sidestep when a shadow turns red: the arm slams there, then blocks the way for a second and a half.', see: boss('kraken', true), was: ['topShip', '$pearl', '#s6'] },
    { id: 'curtain', group: 'top', at: 'theatre', from: 'floor 10', name: 'Star’s spotlight', line: 'Finally, some recognition.', know: 'Stay inside it for 11 seconds after you lift the ruby: nobody dares touch the star of the show.', see: boss('show'), was: ['$ruby', '#t6'] },
    { id: 'hand', group: 'top', at: 'theatre', from: 'floor 10', name: 'Stage hand', line: 'Dressed in black so you can’t see him. You can see him.', know: 'Get back in the light if one comes close: a touch costs you one thing, but never the run.', see: (r, F) => F.guards.some(g => g.hand && near(r, g)), was: ['$ruby', '#t6'] },
    // live surprises
    { id: 'bath', group: 'live', at: 'hotel', from: 'floor 2 and up', name: 'Runaway bath', line: 'Room service was told to leave it outside.', know: 'Jump in its path when you’re chased: it carries you across and nobody can catch you. It costs you one thing.', see: stunt('bath', (r, S) => (S.mode === 'go' || S.foam > 0) && level(r, S.y, 170)) },
    { id: 'armour', group: 'live', at: 'museum', from: 'floor 2 and up', name: 'Falling armour', line: 'Nine knights. One careless elbow.', know: 'Tiptoe past and they only wobble. Run into one and the rest fall the way you were running.', see: stunt('armour', (r, S) => level(r, S.y, 130)) },
    { id: 'balloon', group: 'live', at: 'factory', from: 'floor 2 and up', name: 'Balloon dog', line: 'Full of air and bad intentions.', know: 'Wait at the top by the stairs: it never flies that far up. It bounces for 6.5 seconds and flattens guards as well as you.', see: stunt('balloon', (r, S) => near(r, S)) },
    { id: 'cannon', group: 'live', at: 'ship', from: 'floor 2 and up', name: 'Signal cannon', line: 'For emergencies. You are an emergency.', know: 'Run into it when you’re cornered: it fires you to the mark on the floor, bag and all.', see: stunt('cannon', (r, S) => near(r, S)) },
    { id: 'hook', group: 'live', at: 'theatre', from: 'floor 2 and up', name: 'Long hook', line: 'Everyone’s a critic.', know: 'Step out of the corridor when the curtain twitches: the hook takes the first person it meets.', see: stunt('hook', (r, S) => S.mode !== 'wait' && S.mode !== 'warn') },
    // odd rooms
    odd('lift-1', 'pinball', 'Pinball machine', 'High score: 999,990. Set by the cleaner, with a mop.', 'Keep a bumper between you and a chaser: they run straight into it, and it knocks them flat.'),
    odd('lift-2', 'puppies', 'Puppy school', 'Seven pupils. Not one piece of homework has survived.', 'Keep to the walls and the puppies stay sitting. Come close and they follow you, yapping for the guards.'),
    odd('lift-3', 'party', 'Guards’ night off', 'It was fancy dress. They all came as guards.', 'Take the cake last: the dancers don’t mind you until you lift it. The guards still on patrol always do.'),
    odd('lift-4', 'giant', 'Giant’s bed', 'He ordered breakfast in bed. You are in the bed.', 'Take small steps and the hand stays away. Leave his gold tooth till last: after that it comes, however quiet you are.'),
    odd('lift-5', 'ice', 'Ice rink', 'The penguins give marks out of ten. They’ve seen better.', 'Wait by a wall when you’re chased, then step aside: a fast guard can’t turn, hits it and is dizzy for over two seconds.'),
    odd('lift-6', 'contest', 'Lookalike contest', 'Ten people came as you. You came fourth.', 'Walk close beside a lookalike and no guard can tell which one is you. Run, and they can.')
  ];
  const INDEX = new Map(LIST.map(e => [e.id, e])), byId = id => INDEX.get(id), known = a => [...new Set(a)].filter(id => typeof id === 'string' && INDEX.has(id)), NONE = [];
  // Pages of a building that isn't here today. They stay in the save, before the rest, and nothing counts or shows them until it is back.
  const away = a => [...new Set(a)].filter(id => typeof id === 'string' && /^[a-z][a-z0-9-]{1,31}$/i.test(id) && !INDEX.has(id)).slice(0, 200);

  // The first floor of something that can be in any building. A dozing guard, a head guard and a camera each take the place of a second guard, so they wait for a floor with two.
  const ANY = LIST.filter(e => e.at === 'any' && /^floor \d+ and up$/.test(e.from)).map(e => [e, parseInt(e.from.slice(6))]), first = (id, loc) => {
    const own = ((SET[loc] || {}).first || {})[id]; if (Number.isInteger(own)) return own; let f = (ANY.find(([e]) => e.id === id) || [])[1]; if (LATE[id]) while (f < C.T.top && C.guardsOn(loc, f) < 2) f++; return f;
  };
  const and = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0], called = loc => (SET[loc] || {}).called || IN[loc] || `in the ${((C.PLUG || {})[loc] || {}).at || C.LOCATIONS[loc].name.replace('The ', '')}`.toLowerCase();
  function word() { for (const [e, f] of ANY) { const at = new Map(); for (const l in C.LOCATIONS) { const n = first(e.id, l); if (n !== f) at.set(n, [...(at.get(n) || []), called(l)]); } e.from = `floor ${f} and up` + [...at].sort((a, b) => (a[0] || 99) - (b[0] || 99)).map(([n, l]) => n ? `, or ${n} ${and(l)}` : `, but never ${and(l)}`).join(''); } }
  // Takes in every building that has registered since the last time. The first to use an id keeps it. Whatever can't be used is left out and named in refused, and the game goes on.
  function join() {
    const text = v => typeof v === 'string' && v !== '', all = [...Object.entries(C.PLUG || {}).map(([id, p]) => [id, { journal: p.journal, ...p.hideout }, p]), ...(root.Hideouts || []).map(h => [h && h.id, h || {}, h])]; let more = false;
    for (const [loc, h, key] of all) {
      if (joined.has(key)) continue; joined.add(key); if (!text(loc) || !Object.hasOwn(C.LOCATIONS, loc)) { refused.push(`${loc}: no such building`); continue; }
      const had = SET[loc] || {}; SET[loc] = { called: had.called || (text(h.called) ? h.called : ''), first: { ...h.first, ...had.first } }; let list = h.journal;
      try { if (typeof list === 'function') list = list({ C, near, level, guard, dog, sort, owner, folk, boss, stunt }); } catch (x) { refused.push(`${loc}: ${x.message}`); list = []; }
      for (const e0 of Array.isArray(list) ? list : []) {
        const e = e0 && text(e0.id) ? { at: loc, ...usual(e0.id, loc), ...e0 } : {}, see = e.see; if (Number.isInteger(e.from)) e.from = `floor ${e.from}${e.from < C.T.top ? ' and up' : ''}`;
        const why = !text(e.id) ? 'no id' : INDEX.has(e.id) ? 'id already taken' : !/^[a-z][a-z0-9-]{1,31}$/i.test(e.id) ? 'id: letters, numbers and - only' : ['name', 'line', 'know', 'from'].find(k => !text(e[k])) || (!GROUPS.some(g => g[0] === e.group) ? 'group' : e.at !== 'any' && !Object.hasOwn(C.LOCATIONS, e.at) ? 'at' : typeof see !== 'function' ? 'see' : ''); if (why) { refused.push(`${loc}, ${e.id}: ${why}`); continue; }
        e.see = (r, F) => { try { return !!see(r, F); } catch { return false; } }; if (!Array.isArray(e.was)) delete e.was; e.own = loc; LIST.push(e); INDEX.set(e.id, e); more = true;
      }
    }
    if (more) { const row = e => GROUPS.findIndex(g => g[0] === e.group); LIST.sort((a, b) => row(a) - row(b)); } word();
  }
  join();

  // What has been met just now. known: ids already in the journal, which are not looked at again. Reads the run and changes nothing.
  function meet(run, known = NONE) {
    if (!run || !run.floor) return NONE; let got = NONE; for (const e of LIST) if (!known.includes(e.id) && e.see(run, run.floor)) { if (got === NONE) got = []; got.push(e.id); } return got;
  }

  // ---- saved progress: met, a list of ids. A save from before the journal starts with what it can prove, and nothing else.
  function proof(old) {
    const has = (o, k) => Array.isArray(old[o]) && old[o].includes(k), own = Object.keys(C.LOCATIONS), T = old.trophies && typeof old.trophies === 'object' ? old.trophies : {}, O = old.oops && typeof old.oops === 'object' ? old.oops : {}, brought = k => Number(T[k]) > 0;
    const loot = Object.fromEntries(own.map(l => [l, [...C.OWNERS[l].map(o => o[1]), C.LOCATIONS[l].prize, C.LOCATIONS[l].top.prize]])), jobs = Object.fromEntries(own.map(l => [l, [...C.JOBS[l].map(j => j.id), ...(C.RETIRED[l] || [])]]));
    // A building has been robbed if something came out of it, a job was done there, a bag was lost there, or its free go was used.
    const been = l => has('tried', l) || loot[l].some(brought) || jobs[l].some(j => has('jobs', j)) || Object.values(O).some(o => o && o.loc === l) || (Array.isArray(old.bags) && old.bags.some(b => b && b.loc === l && !b.cpu && Array.isArray(b.chain)));
    const sure = t => t[0] === '$' ? brought(t.slice(1)) : t[0] === '#' ? has('jobs', t.slice(1)) : t[0] === '@' ? been(t.slice(1)) : has('seen', t);
    return LIST.filter(e => e.was && e.was.some(sure)).map(e => e.id);
  }
  // jot: two numbers. How many at the end of met have not been looked at in the journal yet, and how many of those no end of a run has named yet.
  const load = old => { const o = old && typeof old === 'object' ? old : {}, raw = 'met' in o ? Array.isArray(o.met) ? o.met : [] : null, met = raw ? known(raw) : proof(o), J = Array.isArray(o.jot) ? o.jot : [], tail = n => { const last = new Set(raw && n >= 1 ? raw.slice(-Math.floor(n)) : []); let k = 0; while (k < met.length && last.has(met[met.length - 1 - k])) k++; return k; }, a = tail(J[0]); return { met: raw ? [...away(raw), ...met] : met, jot: [a, Math.min(a, tail(J[1]))] }; };
  const last = (save, i) => save.jot[i] ? save.met.slice(-save.jot[i]) : NONE;
  const note = (save, ids) => { for (const id of ids) { save.met.push(id); save.jot[0]++; save.jot[1]++; } }, fresh = save => last(save, 0), unsaid = save => last(save, 1), looked = save => { save.jot = [0, 0]; }, told = save => { save.jot[1] = 0; };

  const where = e => `${e.at === 'any' ? 'Any building' : C.LOCATIONS[e.at].name.replace('The ', '')}, ${e.from}`, count = (met, group) => LIST.reduce((n, e) => n + ((!group || e.group === group) && met.includes(e.id) ? 1 : 0), 0), total = group => LIST.reduce((n, e) => n + (!group || e.group === group ? 1 : 0), 0);
  // What the end of a run says: three names at most, then how many more.
  const said = ids => { const names = ids.map(byId).filter(Boolean).map(e => /^The /.test(e.name) ? `the${e.name.slice(3)}` : e.name === 'Grandpa' ? e.name : /^(The|Being) /.test(e.name) ? e.name[0].toLowerCase() + e.name.slice(1) : `the ${e.name[0].toLowerCase()}${e.name.slice(1)}`), show = names.slice(0, names.length === 4 ? 4 : 3), rest = names.length - show.length; if (rest) show.push(`${rest} more`); return show.length > 1 ? `${show.slice(0, -1).join(', ')} and ${show.at(-1)}` : show[0] || ''; };
  // Groups left out of the journal for now. The odd rooms wait until five runs are done, when the lift starts to turn up, or until one has been met in a daily heist.
  // An entry with a rule of its own, ready: save => true or false, is left out by its id until the rule says yes. Nothing shows it or counts it before that.
  const hides = save => [...(save.runs >= 5 || count(save.met, 'odd') ? NONE : ['odd']), ...LIST.filter(e => typeof e.ready === 'function' && !e.ready(save)).map(e => e.id)];
  const api = { join, refused, first, NEAR, GROUPS, LIST, byId, meet, load, note, fresh, unsaid, looked, told, where, count, total, said, hides }; if (typeof module !== 'undefined') module.exports = api; root.Journal = api;
})(globalThis);
