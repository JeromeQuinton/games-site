// Maren, the first courier. Twelve old lamp posts with a line carved on each, one line at the last camp of a journey, and her last letter.
// Words only. Nothing here changes a ride, and nothing has to be read.
(function (root) {
// Course, which lamp by day (counted from 1, always one with quiet road after it), and the carving.
const POSTS = [
  ['dew', 3, 'Lit this one on my way to say hello. Maren.'],
  ['moth', 2, 'They called good morning across the gap, and it glowed. I put it in my bag. Maren.'],
  ['fall', 3, 'Six greetings today. I did not drop one. Maren.'],
  ['wind', 3, 'The bridge-keeper has gone home. I said I would look after it. Maren.'],
  ['star', 4, 'Nobody answered from the far side. I will go and ask why. Maren.'],
  ['tower', 3, 'Eleven villages now. I can fit them all in, if I run. Maren.'],
  ['boom', 2, 'Did not stop for supper. If I stop, who goes? Maren.'],
  ['lode', 3, 'Somebody offered to carry half. I said I could manage. Maren.'],
  ['storm', 5, 'My bag is very bright, and I am very tired. Maren.'],
  ['chime', 2, 'I can hear nothing out here. I keep saying good morning anyway. Maren.'],
  ['pale', 3, 'I sat down for a minute. The quiet sat down too. It is not unkind. Maren.'],
  ['deep', 2, 'One greeting left. I am keeping it for whoever comes next. Maren.']
].map(([id, lamp, text]) => ({ id, lamp, text }));
const CAMP = { dough: 'Carved under the table: Maren slept here, eleven minutes.', kite: 'Carved on the post: Maren. Too windy to stop.', clock: 'Carved by the door: they kept supper for me. I did not stay. Maren.', jar: 'Carved by the fire: somebody sang. I stayed until the end. Maren.' };
const LETTER = ['If you are reading this, you came all the way.', 'I thought the world needed someone who would never stop running. Perhaps it only needed us to remember where to find one another.', 'The quiet was good company. Say good morning to it for me. The kettle is on.', 'Maren'];
const LAST = 'For once, there is nowhere you need to be. There are only places you want to go.';
const plain = id => String(id).replace(/-night$/, ''), post = id => POSTS.find(p => p.id === plain(id));
// Marks the old post on a course, by day or by night, and says which item it is.
const mark = C => { const p = post(C.id), day = p && root.Courses.list.find(c => c.id === p.id), x = p && day.items.filter(o => o.t === 'beacon').map(o => o.x).sort((a, b) => a - b)[p.lamp - 1]; let k = -1; C.items.forEach((o, i) => { if (o.t === 'beacon') { o.old = p ? Math.abs(o.x - x) < .1 : false; if (o.old) k = i; } }); return k; };
root.Maren = { POSTS, CAMP, LETTER, LAST, post, mark };
})(typeof window === 'undefined' ? globalThis : window);
