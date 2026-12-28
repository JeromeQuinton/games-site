/* Named troublemakers: one ordinary foe grown big and given a name. hello and beaten are said out loud; poster goes on the notice board. */
(function (root) {
'use strict';
const Content = root.Content = root.Content || {};
Content.wanted = [
  { id: 'big-colin', name: 'Big Colin', foe: 'mite', areas: ['seed-path', 'flour-road'], quirk: 'quick',
    hello: '“I used to be a crumb. Look at me NOW.”', beaten: 'Colin has gone to pieces. Small ones.', poster: 'Wanted: one very large crumb. Last seen on the Seed Path or the Flour Road, running.' },
  { id: 'mrs-prickett', name: 'Mrs Prickett', foe: 'husk', areas: ['seed-path', 'nettlecombe'], quirk: 'splitting',
    hello: '“Get off my lawn. All of this is my lawn.”', beaten: 'She’ll be writing to somebody about this.', poster: 'Wanted for shouting at grass. Try the Seed Path, or anywhere green in Nettlecombe.' },
  { id: 'pip', name: 'Pip, Aged Four', foe: 'spitter', areas: ['flour-road', 'millrace'], quirk: 'magnetic',
    hello: '“I can spit further than YOU.”', beaten: 'Somebody needs a nap. It might be you.', poster: 'Wanted: whoever keeps spitting at the miller. Flour Road and the Millrace. Bring a hat.' },
  { id: 'sir-reginald', name: 'Sir Reginald Brolly', foe: 'beetle', areas: ['millrace', 'nettlecombe'], quirk: 'shielded',
    hello: '“It isn’t raining, and I intend to keep it that way.”', beaten: 'It has started to rain. He looks heartbroken.', poster: 'Wanted: umbrella thief, still under umbrella. The Millrace or Nettlecombe, any weather.' },
  { id: 'slippery-maud', name: 'Slippery Maud', foe: 'eel', areas: ['ferry-queue', 'eel-locks'], quirk: 'quick',
    hello: '“Catch me! Nobody ever does. It’s quite lonely.”', beaten: 'Caught! She seems rather pleased.', poster: 'Wanted: Maud. Cannot be held. The Ferry Queue or the Eel Locks. Wear gloves.' },
  { id: 'old-faithless', name: 'Old Faithless', foe: 'geyser', areas: ['eel-locks', 'bell-barge'], quirk: 'frosted',
    hello: 'It gurgles at you. It’s a rude gurgle.', beaten: 'One last drip, for spite.', poster: 'Wanted: a burst pipe that does it on purpose. Under the Eel Locks, or by the Bell Barge.' },
  { id: 'heavy-gordon', name: 'Heavy Gordon', foe: 'porter', areas: ['bell-barge', 'high-street'], quirk: 'magnetic',
    hello: '“Any luggage? No? I’ll carry you, then.”', beaten: 'Gordon puts everything down. He sighs for a week.', poster: 'Wanted: a porter who won’t give things back. The Bell Barge or the High Street.' },
  { id: 'auntie-cinders', name: 'Auntie Cinders', foe: 'finch', areas: ['ash-nursery', 'glass-kiln'], quirk: 'burning',
    hello: '“Ooh, you look cold, dear. Hold still.”', beaten: 'Out, at last. She’ll want relighting.', poster: 'Wanted: a finch who is far too warm. The Ash Nursery or the Glass Kiln. Smells of toast.' },
  { id: 'rolling-stan', name: 'Rolling Stan', foe: 'clinker', areas: ['ash-nursery', 'glass-moor'], quirk: 'splitting',
    hello: '“Can’t stop! No, really! CAN’T!”', beaten: 'He’s stopped. He says thank you, dizzily.', poster: 'Wanted: stopped. Downhill in the Ash Nursery, or going round and round the Glass Moor.' },
  { id: 'lady-vanity', name: 'Lady Vanity Glass', foe: 'looking-glass', areas: ['glass-kiln', 'glass-moor'], quirk: 'frosted',
    hello: '“You may look at me. One at a time.”', beaten: 'Seven years’ bad luck. She started it.', poster: 'Wanted: a mirror with opinions. The Glass Kiln or the Glass Moor. Do your hair first.' },
  { id: 'mr-pendleton', name: 'Mr Pendleton, Acting', foe: 'clerk', areas: ['root-archive', 'high-street'], quirk: 'shielded',
    hello: '“You’ll need a form for that. And for this. And for me.”', beaten: 'He has approved your request to be hit back.', poster: 'Wanted, form 9b: a clerk nobody appointed. The Root Archive or High Street, till five.' },
  { id: 'nobody-much', name: 'Nobody Much', foe: 'blank', areas: ['high-street', 'root-archive', 'hundred-year-table'], quirk: 'quick',
    hello: '“You’ve forgotten me. People do. I’ve brought a list.”', beaten: 'You’ll remember this one. It nods.', poster: 'Wanted: can’t recall who. Tall? The High Street, the Archive or the Table.' }
];
})(typeof window === 'undefined' ? globalThis : window);
