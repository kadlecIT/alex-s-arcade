/* Remember the Order - pure game rules. Copyright (c) 2026 Kadlec IT Services. MIT License (see LICENSE).
   No page access here, so the rules can be tested on their own. Classic script. */
(function (root) {
  'use strict';
  var MODES = [
    { id: 'creation', title: 'Days of Creation', levels: 6, fixed: true, ref: 'Genesis 1', total: 7 },
    { id: 'ark', title: 'Two by Two', levels: 5, fixed: false, ref: 'Genesis 7:9', total: 6 }
  ];
  function modeById(id) { var i; for (i = 0; i < MODES.length; i++) { if (MODES[i].id === id) { return MODES[i]; } } return MODES[0]; }
  /* how many pictures a level asks for: level 1 asks for 2, then one more each level */
  function lengthFor(level) { return level + 1; }
  function shuffle(list, rng) {
    var a = list.slice(), i, j, t; rng = rng || Math.random;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(rng() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* ids is the list of item ids in story order. Creation uses the first N days in story order; the ark uses N animals in a fresh random order. */
  function makeSequence(mode, level, ids, rng) {
    var n = Math.min(lengthFor(level), ids.length);
    return mode.fixed ? ids.slice(0, n) : shuffle(ids, rng).slice(0, n);
  }
  /* the tray shows the same pictures in a different order (never the answer order when there are 2 or more) */
  function makeTray(seq, rng) {
    var tray = shuffle(seq, rng), tries = 0, same, i;
    function isSame() { for (i = 0; i < seq.length; i++) { if (seq[i] !== tray[i]) { return false; } } return true; }
    same = isSame();
    while (seq.length > 1 && same && tries < 30) { tray = shuffle(seq, rng); same = isSame(); tries++; }
    if (seq.length > 1 && same) { tray = seq.slice(1).concat(seq.slice(0, 1)); }
    return tray;
  }
  function check(seq, pos, id) { return pos < seq.length && seq[pos] === id; }
  var api = { MODES: MODES, modeById: modeById, lengthFor: lengthFor, shuffle: shuffle, makeSequence: makeSequence, makeTray: makeTray, check: check };
  root.KadlecOrderLogic = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
}(typeof window !== 'undefined' ? window : this));
