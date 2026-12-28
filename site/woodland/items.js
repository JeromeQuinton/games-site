// Village buildings, as data. Gear is in loot.js, level-up cards in perks.js. Loads in Node.
(function (root) {
const C = root.Content; if (!C || !C.project) return;
const project = (id, name, door, text) => C.project && C.project({ id, name, door, building: id, text });
project('bathhouse', 'The bathhouse', 'Mind the pumpkins.', 'The bathhouse is open. Towels are compulsory. Pumpkins are banned.');
project('rescue-school', 'The rescue school', 'Everybody out. Even the cat.', 'The rescue school is open. First lesson: leaving.');
project('sanctuary', 'The sanctuary', 'No cages. Very few rules.', 'The gate is open. It was never locked.');
project('ferry-market', 'The ferry market', 'Today’s catch includes a wardrobe.', 'The ferry market has tied up. It sells one oar.');
project('brass-workshop', 'Brass’s workshop', 'Bring the broken bits as well.', 'Brass has moved in. The kettle is now load-bearing.');
project('bell-archive', 'The bell archive', 'Silence is optional. Accuracy isn’t.', 'Nim has alphabetised the shelves. And the dust.');
project('kiln-hall', 'The kiln hall', 'Warm bricks. Warmer arguments.', 'The kiln hall is lit. Everyone has a mug they claim to have made.');
})(globalThis);
