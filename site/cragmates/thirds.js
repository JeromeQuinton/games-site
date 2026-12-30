// Third special battles, each open once the tower's first special battle has been won. No drawing, sound or storage. Loads after encores.js and before core.js.
// "special" holds ID during one, the way it holds 2 for a harder battle and 3 for the Boss Climb. In STAGES order; a tower without one is left empty. Wins are kept in the save's "third".
(function (root) {
const ID = 4, THIRDS = [
  // Shelves you can cut down (shelves.js): the lowest first, as [first column, last column, ledge, wave its ropes come in]. The middle one has ropes from the start and the two at the top get theirs at wave 5, so the idea is learnt on one.
  { id: 'shelves', name: 'The Hanging Shelves', short: 'Hanging Shelves', lead: 'Cut the ropes and drop a whole shelf.', hint: 'Swipe across a rope. The shelf falls on everyone below it.', shelves: [[1, 3, 3], [0, 1, 5, 5], [3, 4, 5, 5]], tough: 1.9, grow: 1,
    waves: ['nn nn', 'nnn ss n', 'nnnn ss nn', 'hh nnnn ssss', 'nnn rr ssss nn', 'nnnn mm hh sssss', 'N rr nnnn ssss', 'rrr hh nnnnn B ssss nnnn'] }];
root.Thirds = { ID, THIRDS };
if (typeof module !== 'undefined') module.exports = root.Thirds;
})(globalThis);
