// The tally: how many times the loot of each floor was got out of each building. Rules only; street.js draws the damage.
((root) => {
  const C = root.Core || (typeof require === 'function' ? require('./core.js') : null), TOP = C.T.top, CAP = 99;
  const none = () => Array(TOP).fill(0), whole = v => Number.isFinite(v) && v > 0 ? Math.min(CAP, Math.floor(v)) : 0, count = k => `${k} time${k === 1 ? '' : 's'}`;
  const clean = a => none().map((_, i) => whole(Array.isArray(a) ? a[i] : 0));
  // Saves from before the tally: a top prize on the shelf proves floors 3 to 10 (a lift can skip the first two). Nothing else is guessed.
  function load(old, places = C.LOCATIONS) { const had = old && old.rooms, shelf = old && old.trophies || {}; return { rooms: Object.fromEntries(Object.entries(places).map(([id, l]) => [id, had && Array.isArray(had[id]) ? clean(had[id]) : l.top && whole(shelf[l.top.prize]) ? none().map((_, i) => i > 1 ? 1 : 0) : none()])) }; }
  // A floor counts once something was taken there. The mystery lift's odd room is not one of the building's floors. A lift pass skips floors, and a lockpick can walk past the loot.
  function mark(run) { const l = run.took || (run.took = []); if ((run.floor && run.floor.taken > 0 && !run.floor.lift || run.cold) && !l.includes(run.f)) l.push(run.f); }
  function resume(s) { if (Array.isArray(s.took)) return [...new Set(s.took)].filter(f => Number.isInteger(f) && f > 0 && f <= TOP); const from = Math.max(1, whole(s.from)); return none().map((_, i) => i + 1).filter(f => f >= from && f <= whole(s.f)); }
  // Got out with it. Gives back the counts from before, for the lights going out.
  function add(rooms, run, total) { const was = clean(rooms[run.loc]), now = [...was]; if (total > 0) for (const f of run.took || []) now[f - 1] = Math.min(CAP, now[f - 1] + 1); rooms[run.loc] = now; return { loc: run.loc, was }; }
  const say = k => k ? `Robbed ${k === 1 ? 'once' : k >= CAP ? `${CAP} times or more` : count(k)}` : 'Not robbed yet', sum = a => `Floors. ${clean(a).filter(Boolean).length} of ${TOP} robbed`;
  root.Tally = { load, clean, mark, resume, add, say, sum, CAP };
  if (typeof module !== 'undefined') module.exports = root.Tally;
})(globalThis);
