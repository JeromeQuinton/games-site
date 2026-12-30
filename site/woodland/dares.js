/* Dares and the festival: words only.
   Dares: one optional dare a trip, rewarded only with looks. text is plain about what to do; say is what you hear when it's done.
   Festival: called whenever the player likes, never by the calendar. */
(function (root) {
'use strict';
const Content = root.Content = root.Content || {};

Content.dares = [
  { id: 'sendback', hero: 'sorrel', name: 'Return to sender', text: 'Send 5 blows back with Sorrel’s shield.', say: 'That’s all their post dealt with.' },
  { id: 'foxfire3', hero: 'sorrel', name: 'Three’s a bonfire', text: 'Catch 3 foes in one Foxfire.', say: 'Toasty. Nobody asked for toasty.' },
  { id: 'pockets', hero: 'kit', name: 'Just looking after it', text: 'Pick 8 pockets with Kit. Dodge through foes to do it.', say: 'Finders keepers. Kit found it in a pocket.' },
  { id: 'junk', hero: 'kit', name: 'Kit’s best rubbish', text: 'Hit foes 6 times with thrown junk.', say: 'Kit would like the junk back, please.' },
  { id: 'bloom4', hero: 'moss', name: 'Flower arranging', text: 'Catch 4 foes in one of Moss’s blooms.', say: 'A lovely bunch. Some of it’s cross.' },
  { id: 'soaked', hero: 'moss', name: 'Bath night', text: 'Get 10 foes wet.', say: 'Behind the ears as well.' },
  { id: 'sneeze4', hero: 'purl', name: 'Nobody had a hanky', text: 'Catch 4 foes in one of Purl’s sneezes.', say: 'Bless you. Bless them, too.' },
  { id: 'pepper3', hero: 'purl', name: 'All the best sneezes', text: 'Sneeze 3 different kinds of sneeze.', say: 'There’s a fourth. Purl won’t discuss it.' },
  { id: 'clank2', hero: 'brass', name: 'A clanker for company', text: 'Build 3 clankers with Brass.', say: 'They’ve already started a union.' },
  { id: 'overkill', hero: 'brass', name: 'Mind the furniture', text: 'Send 6 foes flying into things.', say: 'The things are fine. Brass checked.' },
  { id: 'read4', hero: 'nim', name: 'Taking the register', text: 'Hold Strike with Nim to hit 4 noted foes at once.', say: 'All present. All regretting it.' },
  { id: 'hush', hero: 'nim', name: 'No talking', text: 'Stop 4 attacks before they land.', say: 'Thank you. That’s much better.' },
  { id: 'untouched', hero: null, name: 'Not a crumb on you', text: 'Clear a whole group without being hit.', say: 'Not a scratch. Not even a crease.' },
  { id: 'ontime8', hero: null, name: 'Keeping time', text: 'Land 8 strikes in a row, right on time.', say: 'Somebody’s foot was tapping. It was yours.' },
  { id: 'barrel3', hero: null, name: 'Roll out the barrel', text: 'Hit 3 foes with one barrel.', say: 'The barrel says it was happy to help.' },
  { id: 'counter5', hero: null, name: 'After you. No, me', text: 'Hit straight after a dodge, 5 times.', say: 'They never saw it coming. You’d moved.' }
];

Content.festival = {
  name: 'The Any Day Fair',
  intro: 'It’s nobody’s birthday. That’s no reason not to.',
  games: {
    skittles: { name: 'Rude Skittles', text: 'Shove the straw folk out of the ring.', start: 'They’ve been told to stand still. They’re made of straw.', good: 'Nicely shoved. One’s asked for its hat back.', best: 'Hardly a hat left! The scarecrow is taking notes.' },
    buns: { name: 'The Bun Fight', text: 'Dodge the buns, or send them back.', start: 'The neighbours have brought buns. They aren’t sharing them.', good: 'You smell delicious. That counts as a win.', best: 'They’ve run out of buns! The baker is so proud.' },
    cheese: { name: 'The Big Cheese', text: 'Hit the cheese over the line before time runs out.', start: 'It’s taller than the miller. It’s had a long run-up.', good: 'Over the line! It’s only lost a little rind.', best: 'A record! They’ve found it two villages away.' }
  }
};
})(typeof window === 'undefined' ? globalThis : window);
