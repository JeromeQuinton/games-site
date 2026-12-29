// Six job stories, four parts each, one part to a job. Words and order only: what has been read is worked out from the jobs already done, so nothing new is saved.
(function (root) {
const LIST = [
  { id: 'star', name: 'The Lonely Star', by: 'Marnie', parts: [
    ['light', 'There is one star at my window and it looks lonely. Somebody ought to ask it.'],
    ['star', 'I pointed the new lens at the child’s lonely star. It is on none of my charts. It is also rather low, and it flickers.'],
    ['lode', 'I keep a jar lit on the roof at night, in case anyone is looking. Nobody ever waves.'],
    ['drift', 'Marnie has joined my class. She practises one signal at the window that faces Cinderwick. Three short, one long.']],
    end: 'It was never a star. It was Pepper on a roof with a jar, and Pepper thought mine was one. We say good night every evening now. Three short, one long.' },
  { id: 'cup', name: 'The Twelfth Cup', by: 'Old Fennick', parts: [
    ['dew', 'The twelfth went out with the first courier. She said she would bring it straight back. I still lay a place for it.'],
    ['serpent', 'You will never guess what she had been hiccuping round. A teacup with no handle. It says Fennick underneath.'],
    ['boom', 'Doctor Quill sent me a teacup and I made it a new handle. Then I packed it with the wrong parcel. It has gone to the Reach.'],
    ['deep', 'There was a teacup in with my lamp glass. Fennick, it says. Maren used to talk about his tea. I will send it home.']],
    end: 'Twelve! TWELVE. I always said she would bring it back. She sent somebody, that is all. Come and sit down. There is a place laid.' },
  { id: 'ten', name: 'Ten Out of Ten', by: 'Ollo', parts: [
    ['fork', 'I give tricks marks out of ten. That was a nine. I have never given a ten, because then what would I do?'],
    ['glass', 'A boy named Ollo asked me how one scores a courier. I told him: generously. He wrote back: fairly.'],
    ['tower', 'Ollo came all this way to watch from my balcony. He has painted a ten. He kept it under his coat.'],
    ['belt', 'There was a lad on my gantry with a card under his coat. My lot cheered so loud he forgot to hold it up.']],
    end: 'I was saving it for a perfect one. Then a whole factory stopped work to cheer, and nobody asked me the score. Here is your ten. I have painted another, just in case.' },
  { id: 'round', name: 'The Long Round', by: 'Nurse Sorrel', parts: [
    ['moth', 'I have been up since Tuesday. I will rest when the round is done. It is a short round.'],
    ['fall', 'Those three from the Moth Garden have drawn you. You have very long legs. I meant to go home today. Perhaps tomorrow.'],
    ['storm', 'The canopy crew posted me some soup. It was cold. It was wonderful. Nobody has ever sent me anything before.'],
    ['pale', 'I sat down for a minute. When I woke there was a blanket on me, and somebody had done the washing up.']],
    end: 'I am going home for a week. The canopy crew have my bag, and a list as long as the road. If anybody needs me, they do not.' },
  { id: 'bell', name: 'The Six O’Clock Bell', by: 'The Bell Keeper', parts: [
    ['bough', 'I ring the bell at six for a friend who went to have his clock mended. That was nineteen years ago. He is a little late.'],
    ['line', 'I have kept one seat back for years. A man went up on a return ticket and never used the other half.'],
    ['wind', 'I remember him. His clock had stopped at ten to six, so he was never in a hurry. I sent him on to Cinderwick.'],
    ['plate', 'That clock is mine. I came here to have it mended and they gave me a job. It struck six just now, and I remembered where I was going.']],
    end: 'He came in on the last car with his old ticket. I told him he was late. He said it had only just gone six. I have rung it again, in case anyone else is out there.' },
  { id: 'duet', name: 'The Unfinished Duet', by: 'Ottoline', parts: [
    ['thrum', 'When Thrum laughed, the windows rang five notes. It is half a tune. I have had it in my head for years and never found the rest.'],
    ['shore', 'My flies know half a tune, and it is the wrong half. All end and no beginning. I have posted it to a clockmaker in Cinderwick.'],
    ['chime', 'Perrin says the fifth note is my third bell. Ottoline has written four pages to say it is my fourth. They have never met.'],
    ['hollow', 'Ottoline came. We played our tune all the way through. He bowed to her as well.']],
    end: 'It was neither the third bell nor the fourth. We both knew, and were both too proud to write it down. We start a second tune on Thursday.' }
].map(t => Object.assign(t, { parts: t.parts.map(([id, text]) => ({ id, text })) }));
const of = id => LIST.find(t => t.parts.some(p => p.id === id)), part = id => of(id).parts.findIndex(p => p.id === id);
// Parts are told in order. A job done early keeps its part until the ones before it are done.
const told = (t, jobs) => { const k = t.parts.findIndex(p => !jobs[p.id]); return k < 0 ? t.parts.length : k; }, ended = (t, jobs) => told(t, jobs) === t.parts.length, over = jobs => LIST.filter(t => ended(t, jobs)).length;
// What a job done for the first time adds. jobs already counts it. wait: the course that has to come first. more: later parts that were waiting for this one.
function news(id, jobs) { const t = of(id), k = part(id), n = told(t, jobs), done = n === t.parts.length; return { tale: t, k, text: n > k ? t.parts[k].text : '', wait: n > k ? '' : t.parts[n].id, more: Math.max(0, n - k - 1), end: done ? t.end : '' }; }
root.Tales = { LIST, of, part, told, ended, over, news };
})(typeof window === 'undefined' ? globalThis : window);
