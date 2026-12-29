// The gifts for the villages: names, prices, thanks, and the rules for the saved list. Words and rules only; gifts.js draws and shows them.
// save.gifts holds the ids of what has been given. Never rename an id.
(function (root) {
// at: where the page looks (in village units, up from the middle of the ground) and how close.
// lay: the layer it is painted in. from: the point it grows out of when it is new.
const LIST = [[
  { id: 'bunting', name: 'Bunting', ask: 'the bunting', cost: 300, text: 'Flags from roof to roof', lay: 'near', from: [0, -4.5], at: [0, -4, 1.25], who: 'Old Fennick', thanks: 'It is nobody’s birthday. We have decided not to mind.' },
  { id: 'slide', name: 'Tree slide', ask: 'the tree slide', cost: 600, text: 'Round and round the great tree', lay: 'near', from: [0, -1], at: [.6, -3.6, 1.9], who: 'Marnie', thanks: 'I went down it in the dark. On purpose.' },
  { id: 'band', name: 'Bandstand', ask: 'the bandstand', cost: 1000, text: 'With a band in it', lay: 'mid', from: [-3.4, -.5], at: [-3.4, -3, 2], who: 'Ollo', thanks: 'We know four songs. You are going to hear all of them.' },
  { id: 'train', name: 'Little railway', ask: 'the little railway', cost: 1600, text: 'Right across the village', lay: 'front', from: [0, 1], at: [0, -.5, 1.3], who: 'Nurse Sorrel', thanks: 'It always comes back. I find that very restful.' },
  { id: 'balloon', name: 'Balloon', ask: 'the balloon', cost: 2500, text: 'Up over the roofs', lay: 'back', from: [-12, -3], at: [-9, -6, 1.45], who: 'The Bell Keeper', thanks: 'From up there I counted every light you brought. Twice.' }
], [
  { id: 'snowlamps', name: 'Snow lamps', ask: 'the snow lamps', cost: 500, text: 'A candle in every pile', lay: 'mid', from: [0, 0], at: [0, -2, 1.25], who: 'Tamsin', thanks: 'Nobody has asked me the way home since Tuesday. They just look down.' },
  { id: 'socks', name: 'Windsocks', ask: 'the windsocks', cost: 900, text: 'They show which way it blows', lay: 'back', from: [0, 0], at: [0, -3.5, 1.2], who: 'Doctor Quill', thanks: 'Now I can see the wind before it sees my hat.' },
  { id: 'sledge', name: 'Sledge run', ask: 'the sledge run', cost: 1400, text: 'Down from the big dome', lay: 'mid', from: [8, 0], at: [8.4, -2.4, 1.8], who: 'Vesper', thanks: 'I came down it faster than you would. I am only saying.' },
  { id: 'owl', name: 'Snow owl', ask: 'the snow owl', cost: 2000, text: 'Twice as tall as a house', lay: 'back', from: [-10.1, 1.5], at: [-9.6, -3.4, 1.8], who: 'The Night Clerk', thanks: 'It watches the day shift for me. We have never once disagreed.' },
  { id: 'ship', name: 'Sky ship', ask: 'the sky ship', cost: 2800, text: 'Tied to a chimney', lay: 'back', from: [-12.6, -2], at: [-8, -8.6, 1.4], who: 'Ysolde', thanks: 'I waved it in from the balcony. It is not going anywhere, and I still wave.' }
], [
  { id: 'whirl', name: 'Whirligigs', ask: 'the whirligigs', cost: 700, text: 'One on every roof', lay: 'mid', from: [0, -2], at: [0, -4.5, 1.2], who: 'Pepper', thanks: 'I blew on every one. I had to sit down after.' },
  { id: 'fireworks', name: 'Fireworks', ask: 'the fireworks', cost: 1200, text: 'Every evening, over the roofs', lay: 'back', from: [0, -4], at: [0, -9, 1], who: 'Gaffer Tull', thanks: 'First bang in this town that nobody has had to sweep up.' },
  { id: 'dancers', name: 'Clock dancers', ask: 'the clock dancers', cost: 1800, text: 'Round and round the tower', lay: 'mid', from: [.6, -4], at: [.6, -5.2, 2.2], who: 'Ottoline', thanks: 'One of them bows to the wrong side. I have decided to leave it.' },
  { id: 'bird', name: 'Brass bird', ask: 'the brass bird', cost: 2500, text: 'It carries one at a time', lay: 'back near', from: [.6, -9], at: [0, -8, 1.15], who: 'The night shift', thanks: 'It comes past the window every night. We all wave. It is in the rota.' },
  { id: 'wheel', name: 'Big wheel', ask: 'the big wheel', cost: 3400, text: 'Eight cars, lit all the way round', lay: 'back', from: [9.2, 1.5], at: [8.6, -3.6, 1.6], who: 'Nurse Sorrel', thanks: 'I went round four times. Somebody had to check it was safe.' }
], [
  { id: 'lilies', name: 'Lantern lilies', ask: 'the lantern lilies', cost: 900, text: 'They glow on the water', lay: 'water', from: [0, 3], at: [0, 1, 1.25], who: 'Nurse Sorrel', thanks: 'Some of us like a small light left on. I will not say which of us.' },
  { id: 'boat', name: 'Book boat', ask: 'the book boat', cost: 1500, text: 'A library that floats', lay: 'water', from: [7.5, 5], at: [7.5, 1.6, 2], who: 'Miss Amberley', thanks: 'Every book is late back. I could not be happier.' },
  { id: 'lanterns', name: 'Sky lanterns', ask: 'the sky lanterns', cost: 2200, text: 'Up they go, all night', lay: 'back', from: [0, -4], at: [0, -8, 1], who: 'The choir', thanks: 'We sing until the last one is out of sight. It takes some breath.' },
  { id: 'swing', name: 'Star swing', ask: 'the star swing', cost: 3000, text: 'It hangs from a real star', lay: 'mid', from: [5.7, -12.9], at: [8.6, -8.4, 1.35], who: 'Bettan', thanks: 'You can hear the bells from up there. They sound pleased with themselves.' },
  { id: 'light', name: 'Lighthouse', ask: 'the lighthouse', cost: 4000, text: 'You can see it from the next lake', lay: 'back', from: [9.6, .3], at: [8, -4.6, 1.45], who: 'Perrin', thanks: 'For nine years I left one candle in the window. Look at it now.' }
]], ALL = LIST.flat();
const find = id => ALL.find(q => q.id === id), fresh = () => ({ gifts: [] }), left = (s, z) => LIST[z].filter(q => !s.gifts.includes(q.id));
const mend = s => { s.gifts = ALL.map(q => q.id).filter(id => Array.isArray(s.gifts) && s.gifts.includes(id)); return s; };
root.Gifts = { LIST, ALL, find, fresh, mend, left };
})(typeof window === 'undefined' ? globalThis : window);
