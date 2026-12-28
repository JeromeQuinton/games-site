(function () {
'use strict';
const M = Content.memory.bind(Content);

/* Six pairs with a story and a move of their own */
M({ id:'shield-toss', pair:['sorrel','kit'], name:'Shield Toss',
  text:'Sorrel throws Kit. Kit bounces off ten of them and comes back pleased.',
  story:'Kit used the shield as a spoon and saved the last warm fire.',
  move:{ do:'toss' }, home:'A stitched badge on both their coats.' });
M({ id:'long-way-round', pair:['sorrel','moss'], name:'Turn the Tide',
  text:'A wall of water rolls ahead and takes everyone with it. Then it rolls back.',
  story:'Moss asked the river nicely. Sorrel held the lever while it thought about it.',
  move:{ do:'stream' }, home:'The bathhouse is open. Pumpkins are banned.' });
M({ id:'everybody-out', pair:['sorrel','moss'], name:'Fire Drill',
  text:'The whole party charges in a line, three times, through whatever is there.',
  story:'Everyone out in good order, including a worker who wanted to go back for his hat.',
  move:{ do:'drill' }, home:'A rescue school practises on the green every morning. Loudly.' });
M({ id:'borrowed-thunder', pair:['kit','purl'], name:'False Forecast',
  text:'A small, rude cloud follows you about and drops lightning on people.',
  story:'Kit borrowed a conductor. Purl lent it some weather.',
  move:{ do:'forecast' }, home:'A weather vane that is right about tomorrow and rude about today.' });
M({ id:'small-hours', pair:['brass','nim'], name:'Soft Strike',
  text:'Everything near floats up, hangs there, and comes down all at once.',
  story:'They mended a bell at midnight and did not wake a soul.',
  move:{ do:'soft' }, home:'The inn has a quiet room, and one very small chair.' });
M({ id:'glassbreaker', pair:['brass','purl'], name:'Glassbreaker',
  text:'Purl freezes the lot of them solid. Brass gives it one thump.',
  story:'Purl made a window. Brass opened it.',
  move:{ do:'glassbreak' }, home:'A new skylight in the workshop, slightly larger than planned.' });

/* Ten more pairs, each with a move of its own */
M({ id:'warm-side', pair:['sorrel','purl'], name:'The Warm Side', text:'A ring of firelight. Friends mend inside it. Nothing else gets in.', story:'Purl was cold. Sorrel stood on the windy side and said nothing about it.', move:{ do:'guard' }, home:'Two mugs on the hook by the door, touching.' });
M({ id:'two-doors', pair:['brass','sorrel'], name:'Two Doors', text:'Two enormous doors slam shut. The foes are what is in between.', story:'Between them they are roughly a wall.', move:{ do:'guard' }, home:'The inn door has been rehung. Twice.' });
M({ id:'for-the-record', pair:['nim','sorrel'], name:'For the Record', text:'Nim writes down every foe near. Hurt one, and all of them feel it.', story:'Nim wrote down what Sorrel said, and did not underline any of it.', move:{ do:'rally' }, home:'One page of the guest book has a ribbon in it.' });
M({ id:'after-you', pair:['kit','moss'], name:'After You', text:'Kit’s stolen puddle drags them in. Moss’s flower throws them out.', story:'Kit stole a puddle. Moss made Kit put it back.', move:{ do:'exchange' }, home:'A bucket labelled “Harriet. Do not empty.”' });
M({ id:'tea-weather', pair:['moss','purl'], name:'Tea Weather', text:'Hot rain. Friends mend, foes get soaked, and the sparks do the rest.', story:'One keeps the kettle full. The other keeps it hot.', move:{ do:'guard' }, home:'A second kettle, in case of company.' });
M({ id:'heavy-watering', pair:['brass','moss'], name:'Heavy Watering', text:'A boulder of marsh, big as a cottage, bounces off the trees and over the foes.', story:'Brass offered to carry the marsh in a wheelbarrow. All of it.', move:{ do:'exchange' }, home:'Water lilies in the forge trough.' });
M({ id:'minutes-of-rain', pair:['moss','nim'], name:'Minutes of the Rain', text:'Every foe near slows to a crawl while Nim gets it all down.', story:'Nim recorded a thunderstorm. Moss corrected the spelling of every puddle.', move:{ do:'rally' }, home:'A rain gauge with extensive notes.' });
M({ id:'finders-keepers', pair:['brass','kit'], name:'Finders Keepers', text:'A very tempting toolbox. They crowd round. It goes off, and it rains buttons.', story:'Kit borrowed the tiny chair. It now has a tiny cushion.', move:{ do:'distract' }, home:'A shelf of tiny chairs, and one spoon.' });
M({ id:'item-seven', pair:['kit','nim'], name:'Item Seven', text:'Three straw foxes. Anybody who looks at one gets an owl.', story:'Item seven: the matter of the missing lunch. Carried over.', move:{ do:'distract' }, home:'A lunch box with a lock, and beside it a lunch box with a better lock.' });
M({ id:'stage-fright', pair:['nim','purl'], name:'Stage Fright', text:'Purl sings one verse. The foes blame each other.', story:'Purl sang one verse. Nim did not write it down, which was the kind thing.', move:{ do:'rally' }, home:'A small stage in the inn. Nobody has admitted to building it.' });
})();
