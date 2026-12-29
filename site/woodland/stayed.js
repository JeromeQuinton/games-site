// The village that chose to stay behind. Three outings, their scenes and their pages, added to what is there. Bidewell's own ground is in bidewell.js; without it only the words wait here.
(function (root) {
'use strict';
const C = root.Content, say = (...l) => ({ do: 'say', lines: l }), built = !!(C.areas.bidewell && C.areas['bidewell-spring']);

// ---- marks on ground that is already there. Letters no area uses, on bare squares only, so no wall moves and no saved key changes.
function mark(area, c, hx, hy, m) {
  const A = C.areas[area]; if (!A || A.marks[c]) return false; const h = A.high, spots = [];
  for (let y = 0; y < A.map.length; y++) for (let x = 0; x < A.map[y].length; x++) if (A.map[y][x] === '.') { const [a, b] = h ? [y, h - 1 - x] : [x, y]; spots.push([Math.hypot(a - hx, b - hy), x, y]); }
  const [d, x, y] = spots.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])[0]; if (d > 3) { C.problems.push(area + ': no room for ' + c); return false; }
  A.map[y] = A.map[y].slice(0, x) + c + A.map[y].slice(x + 1); A.marks[c] = m; return true;
}
const ON = { 'on-other-promise': true };
mark('root-archive', 'Ⅰ', 33, 63, { if: ON, prop: 'book', name: 'Letters in, B', use: 'Look for Bidewell', then: [say(['nim', 'Badgers. Bells. Biscuits. No Bidewell.', 'cross'], ['kit', 'Biscuits gets its own drawer?', 'happy']), { do: 'spawn', pack: ['clerk', 'blank', 'blank', 'blank'], at: 'Ⅰ' }] });
mark('root-archive', 'Ⅱ', 7, 46, { if: ON, prop: 'book', name: 'Letters in, Complaints', use: 'Look for Bidewell', then: [say(['nim', 'Four hundred about the noise. All from the Quiet Room.', 'calm'], ['kit', 'Try the nice ones. Is there a drawer for nice ones?', 'worried']), { do: 'spawn', pack: ['clerk', 'clerk', 'moth', 'moth', 'moth'], at: 'Ⅱ' }] });
mark('root-archive', 'Ⅲ', 32, 29, { if: ON, prop: 'book', name: 'Letters in, Thank You', use: 'Look for Bidewell', then: [{ do: 'scene', id: 'they-asked' }] });

// ---- one: The Shut Gate
if (built) {
C.scene({ id: 'eleven-names', place: 'orchard', lines: [
  ['', 'Eleven names, cut deep. Somebody goes over the letters every spring.'],
  ['constance', 'All in one night. The houses were walking, and the river came up.', 'sad'],
  ['constance', 'Then one morning the houses stopped. We’ve not lost anybody since.', 'proud'],
  ['sorrel', 'I helped to stop them. I carried the lantern.', 'sad'],
  ['constance', 'Did you? You don’t look old enough.', 'surprised'],
  ['sorrel', 'No. I don’t, do I?', 'worried'],
  ['constance', 'Well. We’ve been wanting to say thank you for a hundred years. So thank you.', 'happy'],
  ['', 'Nobody has ever thanked Sorrel for that. Sorrel looks at the floor.'] ],
  choice: { ask: 'What does Sorrel say?', options: [
    { label: '“You’re welcome.”', sub: 'It’s polite. It’s also very hard to say.', set: { thanked: 'kept' }, lines: [['constance', 'There’s soup. There’s always soup.', 'happy'], ['sorrel', 'I’ll be along in a minute.', 'sad']] },
    { label: '“Another town was shut out.”', sub: 'Somebody here ought to know.', set: { thanked: 'told' }, lines: [['constance', 'We don’t talk about that in front of the children.', 'worried'], ['kit', 'Who do you talk about it in front of?', 'calm'], ['', 'Constance goes to see about the soup.']] } ] } });
C.scene({ id: 'packed-since-six', place: 'inn', lines: [
  ['tansy', 'The hill. I’ve only ever seen this side of it.', 'calm'],
  ['constance', 'We’ve got a perfectly good hill in the picture in the hall.', 'worried'],
  ['tansy', 'It’s a very good picture.', 'sad'],
  ['', 'The bag has been packed since Tansy was six. The socks have been let out twice.'],
  ['tansy', 'Will you come back, and tell me what’s behind it?', 'worried'],
  ['kit', 'I’ll do you a drawing.', 'happy'] ] });
C.page({ id: 'nobody-out', title: 'Rules of the gate', text: 'Painted on a board, very neatly. “Nobody in after dark. Nobody out at all. Supper at six.” Somebody small has added a rule in chalk: “Unless its realy good.” It has not been rubbed out.' });
C.quest({ id: 'shut-gate', chapter: 3, order: 9, optional: true, expedition: true, name: 'The Shut Gate', blurb: 'There’s a village by the Glass Moor that never lost anybody. It hasn’t opened its gate in a hundred years.', prize: '250 buttons', map: { x: .74, y: .14 }, needs: { 'quest-glass-moor': true }, steps: [{ area: 'bidewell' }, { give: { page: 'nobody-out', buttons: 250 } }] });
}

// ---- two: The Other Promise, in the archive as it stands
C.scene({ id: 'they-asked', place: 'underbough', lines: [
  ['nim', 'Here. “Dear Alder. Thank you in advance. Please make the houses stop.”', 'surprised'],
  ['nim', '“We have lost eleven. We would rather be still than sorry.” All of Bidewell has signed it.', 'sad'],
  ['sorrel', 'They said thank you. They never said they’d asked.', 'surprised'],
  ['kit', 'So was it a good idea, then?', 'worried'],
  ['moss', 'It was a good idea for Bidewell.', 'calm'],
  ['', 'Nobody can think of anything to add to that. Nim writes it down.'] ],
  choice: { ask: 'What should Nim do with the letter?', options: [
    { label: 'Take it home to Bidewell', sub: 'It’s theirs. They may have forgotten they sent it.', set: { letter: 'home' }, lines: [['nim', 'It’s a hundred years overdue. I’ll waive the fine.', 'proud']] },
    { label: 'Keep it where anyone can read it', sub: 'On the open shelf, so people can argue with it.', set: { letter: 'shelf' }, lines: [['nim', 'Open shelf. No ticket needed. I’ve left room for replies.', 'calm']] } ] } });
C.page({ id: 'bidewell-letter', title: 'A letter from Bidewell', text: '“Dear Alder. Thank you in advance. Please make the houses stop. We know it is a lot to ask.” There are sixty-two signatures. The last eleven are in the same handwriting, by somebody signing for people who couldn’t.' });
C.quest({ id: 'other-promise', chapter: 4, order: 7, optional: true, name: 'Thank You in Advance', blurb: 'Constance says the houses simply stopped one day. Nim would like to see that in writing.', prize: '200 buttons', map: { x: .6, y: .8 }, needs: { 'quest-shut-gate': true, 'quest-root-archive': true }, steps: [{ area: 'root-archive', goals: [{ do: 'use', at: 'Ⅰ', text: 'Look for Bidewell under B' }, { do: 'use', at: 'Ⅱ', text: 'Look under Complaints' }, { do: 'use', at: 'Ⅲ', text: 'Look under Thank You' }] }, { give: { page: 'bidewell-letter', buttons: 200 } }] });

// ---- three: The Village That Chose to Stay Behind, whichever ending was chosen
if (built) {
C.scene({ id: 'only-knocked', place: 'road', lines: [
  ['constance', 'We’re staying! You can’t make us go!', 'cross'],
  ['sorrel', 'Nobody’s making anybody. We only knocked.', 'calm'],
  ['', 'A small door opens in the gate. It’s the furthest out Constance has ever been.'],
  ['constance', 'You said “you’re welcome”. I’ve been thinking you didn’t mean it.', 'worried', { thanked: 'kept' }],
  ['sorrel', 'I meant some of it.', 'calm', { thanked: 'kept' }],
  ['constance', 'That other town. We did know. I’ve not slept well since you said it out loud.', 'sad', { thanked: 'told' }],
  ['sorrel', 'No. I don’t, either.', 'calm', { thanked: 'told' }],
  ['constance', 'The houses woke up this morning. So I’ve got them on a rope.', 'worried'] ] });
C.scene({ id: 'let-go', place: 'road', lines: [
  ['constance', 'If I let go, some won’t come back. Some never do.', 'sad'],
  ['moss', 'No. Some don’t. You could still ask them.', 'calm'],
  ['constance', 'Ask them, then. Quickly. Before I say no.', 'worried'],
  ['', 'Constance opens both hands. The rope stays exactly where it is.'],
  ['alder', 'That’s mine. That’s the last of what I tied. It never did know when to let go.', 'sad'],
  ['brass', 'Then we’ll cut it. One rope to a house. Let’s see what they want.', 'calm'],
  ['tansy', 'I’ve opened the gate. We can vote afterwards.', 'proud'] ] });
C.scene({ id: 'small-light', place: 'inn', lines: [
  ['nim', '“Nobody in. Nobody out.” Every night, for a hundred years. One page is folded over.', 'worried'],
  ['constance', 'Great-gran wrote that, the first winter. “A light in the snow. Very small. We did not open the gate.”', 'sad'],
  ['constance', 'We tell the children it was a star.', 'sad'],
  ['sorrel', 'It was me.', 'calm'],
  ['', 'Nobody in Bidewell says anything.'],
  ['sorrel', 'I could see your windows. I think they helped.', 'sad'],
  ['sorrel', 'I’d have liked the gate, though.', 'calm'],
  ['constance', 'Then you’d better say what happens to it.', 'sad'] ],
  choice: { ask: 'What becomes of the gate?', options: [
    { label: 'Take it off its hinges', sub: 'It’s a very good gate. It would make a very good table.', set: { gate: 'table' }, lines: [['brass', 'It’ll seat twelve, once it’s sanded.', 'proud'], ['constance', 'Twelve. Yes. That’ll do.', 'sad']] },
    { label: 'Leave it, and hang a lamp on it', sub: 'Shut at night, like anybody’s. But somebody answers it.', set: { gate: 'lamp' }, lines: [['constance', 'And if there’s a light in the snow?', 'worried'], ['sorrel', 'You say “Who’s there?” I’d have told you.', 'calm']] } ] } });
C.scene({ id: 'very-late', place: 'road', lines: [
  ['tansy', 'I’m only going to see what’s behind the hill.', 'happy'],
  ['constance', 'That’s what they said. All eleven.', 'sad'],
  ['', 'Constance picks up the chisel for the wall of names. Then puts it down, and fetches a spoon.'],
  ['constance', 'You’re not going on the wall. You’re going on the supper list.', 'cross'],
  ['tansy', 'I won’t be here for supper.', 'worried'],
  ['constance', 'Then you’ll be late for it. Every night. I’ll keep it warm.', 'sad'],
  ['sorrel', 'That’s all right, then. Late’s all right.', 'happy'] ] });
C.page({ id: 'supper-list', title: 'Supper in Bidewell', text: 'A list of names, with a tick by each. The last one is Tansy. Instead of a tick it says “Late”, in the same careful writing, every single night. The spoon has not been put away.' });
C.quest({ id: 'chose-to-stay', chapter: 4, order: 38, optional: true, expedition: true, name: 'The Village That Stayed', blurb: 'The houses can walk again. Bidewell isn’t taking any chances. It has tied its own down.', prize: '350 buttons', map: { x: .7, y: .28 }, needs: { 'quest-hundred-year-table': true, 'quest-other-promise': true }, steps: [{ area: 'bidewell-spring' }, { scene: 'very-late' }, { give: { page: 'supper-list', buttons: 350 } }] });
}

// ---- what it adds to scenes that are already there: one line each, only for those who know Bidewell
const after = (id, text, ...rows) => { const s = C.scenes[id]; if (!s) return; const i = text ? s.lines.findIndex(l => l[1].startsWith(text)) : s.lines.length - 1; if (i < 0) { C.problems.push('stayed: ' + id + ' has changed'); return; } s.lines.splice(i + 1, 0, ...rows); };
after('hearing', 'I’ve only just put', ['alder', 'One village did write and ask me. I took it for everybody’s answer.', 'sad', { 'quest-other-promise': true }]);
after('ending-travel', '', ['', 'Bidewell doesn’t come. But there’s somebody at every window, waving.', 'calm', { 'quest-shut-gate': true }]);
after('ending-anchor', '', ['', 'Bidewell sends a card. It says “We did tell you.” There’s soup with it.', 'happy', { 'quest-shut-gate': true }]);
after('ending-seasons', '', ['', 'Bidewell minds the spare key. It has never lost a key.', 'happy', { 'quest-shut-gate': true }]);
if (C.afterChats) C.afterChats.push(
  ['quest:shut-gate', 'sorrel', 'Somebody thanked me. I didn’t like it.', 'moss', 'You don’t have to like it. Have some soup.'],
  ['quest:shut-gate', 'kit', 'Nothing’s been pinched in Bidewell for a hundred years.', 'sorrel', 'No, Kit.'],
  ['quest:other-promise', 'nim', 'They wrote and asked for it.', 'purl', 'I’d have signed it. I’d have signed it twice.'],
  ['flag:letter=shelf', 'nim', 'Bidewell’s letter is on the open shelf.', 'brass', 'Has anybody argued with it yet?'],
  ['quest:chose-to-stay', 'brass', 'We untied those houses. They sat back down.', 'miller', 'I’d want asking as well, if I was a house.'],
  ['flag:gate=table', 'kit', 'They made the gate into a table.', 'sorrel', 'It’s doing more good lying down.'],
  ['flag:gate=lamp', 'sorrel', 'There’s a lamp on Bidewell’s gate.', 'purl', 'Can you see it from here?']);
})(typeof window === 'undefined' ? globalThis : window);
