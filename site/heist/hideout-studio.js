// The television studio in the hideout: its pages in the journal, what the five lodgers say about it, and its loot on the shelves. Words only: the pictures are in telly.js, the rules in rules-studio.js.
((root) => {
  const ID = 'studio', H = {
    id: ID, called: 'at the TV studio',
    // Who lives here first: core.js knows their group, their first floor and how they are met.
    journal: ({ C, near, level, boss, stunt }) => {
      const air = F => F.air || {}, set = { x: 180, y: 280 }, live = F => !!F.air && C.plug(ID).onAir(F);
      return [
        { id: 'guard-studio', name: 'Studio doorkeeper', line: 'Has seen every episode. Could have stopped a few.', know: 'Walk into one who’s watching the show: you get the wallet. Do it again and you only get shushed.' },
        { id: 'dog-studio', name: 'Sound hound', line: 'Long enough to be on two channels at once.', know: 'Move while the red light is on: even this dog can’t hear your steps over the show.' },
        { id: 'quizzer', name: 'Quiz host', line: 'Knows every answer except who has the buzzer.', know: 'Get well clear: the shout carries half the floor. The legs are slower than the mouth.' },
        { id: 'soapstar', name: 'Soap star', line: 'Married five times. Twice to the wrong twin.', know: 'Keep running: this one is fast, but stops for a one-second swoon after every three.' },
        { id: 'weatherman', name: 'Weather presenter', line: 'Promised a quiet night. Wrong again.', know: 'Don’t hide behind furniture: the umbrella floats straight over it. Keep going instead, because it’s slow.' },
        { id: 'manager', name: 'Floor manager', line: 'Has a headset. Nobody is on the other end.', know: 'Touch them and the board snaps: the next show starts early, or this one stops. Then they rest for nine seconds.', was: ['manager'] },
        { id: 'onair', group: 'traps', from: 1, name: 'Red light', line: 'Makes everybody look guilty. You had a head start.', know: 'Rob round the edges while it’s red: the guards all face the set. Step on the set yourself and you’re on television.', was: ['air'], see: (r, F) => live(F) },
        { id: 'burntcake', group: 'traps', from: 3, name: 'Burnt cake', line: 'Here’s one somebody forgot earlier.', know: 'Step onto the set when the cookery show ends: for three seconds the guards can’t see you in the smoke.', see: (r, F) => air(F).smoke > 0 && near(r, set, 200) },
        { id: 'windmachine', group: 'traps', from: 3, name: 'Wind machine', line: 'The outlook is wherever somebody points it.', know: 'Run with it while the weather is on: it carries you along its corridor without a sound. The other way, you crawl.', see: (r, F) => live(F) && !!F.air.gust && level(r, F.air.gust.y, 140) },
        { id: 'weepie', group: 'traps', from: 3, name: 'Tearful ending', line: 'It’s always the nice one who falls off the pier.', know: 'Go as soon as the soap ends: for three seconds the guards see less than half as far through their tears.', see: (r, F) => air(F).weep > 0 },
        { id: 'gunge', group: 'traps', from: 4, name: 'Gunge tank', line: 'It’s green, it’s cold, and the chef won’t discuss it.', know: 'Stand clear when the quiz ends: a second later it tips. A guard underneath has to sit down.', see: (r, F) => !!air(F).gunge && near(r, F.air.gunge, 160) },
        { id: 'flats', group: 'traps', from: 'floors 4 and 8', name: 'Painted scenery', line: 'The jungle is two inches deep.', know: 'Walk along behind it: the big camera can’t see through. Every five seconds it slides somewhere else.', was: ['prize', '$telly', '#tv5'], see: (r, F) => !!F.crane && near(r, { x: 180, y: 290 }, 200) },
        { id: 'wheel', group: 'top', from: 10, name: 'Grand Final wheel', line: 'Round and round it goes. So will you.', know: 'Look where it stops: you get over a second to dodge the gunge, wind or pies. If it’s cash, grab some.', was: ['topStudio', '$mic', '#tv6'], see: boss('wheel') },
        { id: 'monster', name: 'Rubber monster', line: 'Took three hours to put on. Can’t see a thing.', know: 'Let it blunder past: guards it bumps faint for over two seconds. You’d only get a hug, but a loud one.', see: stunt('monster', (r, S) => S.mode === 'go' && near(r, S)) }
      ];
    },
    parts: { air: ['onair'], crane: ['flats'], slide: [] },
    how: { vicar: 'Said grace on live telly', luck: 'Buzzed first. Wrong door', wellies: 'Watered the plastic hedge', crumpet: 'Hid in the prop fridge', tom: 'Nodded off on camera two' },
    more: {
      vicar: 'Thank you. My sermon went out live. Eleven people watched, and one of them was a cat.', luck: 'Thank you, darling. I came second in a quiz. I was the only one playing.',
      wellies: 'Ta. I told the weather lot it’d rain. They said it was a studio. It’s got a leak now.', crumpet: 'Thank you! Sorry! They said just be yourself, so I screamed for a whole programme!',
      tom: 'Much obliged. I watched the late film in there. I was in the late film, it turns out.'
    }
    // The shelves: the Golden Buzzer, Diamond Hankie, Golden Sun, golden telly and Golden Microphone come from core.js by themselves. Nothing else here is worth dusting.
  };
  if (typeof module !== 'undefined') module.exports = H; else (root.Hideouts = root.Hideouts || []).push(H); // in node the rules file hands it over, so that the tests read it
})(globalThis);
