/* Alex's Arcade grade levels: the small helper that graded games load inside their sandboxed frame.
 * The sandbox has no localStorage and no network, so a game never stores or sends anything. It
 *   - reads its starting level from the frame address #grade=PK, or #grade=K..8 (the play page puts it there; a #hash is never sent to a server),
 *   - hears about a level-up from the play page (postMessage {type:'aa-level', grade}),
 *   - tells the play page when an answer was right or wrong (postMessage {type:'aa-answer', ok}). The play page keeps the score card.
 * Load it like:  <script src="../../js/aa-levels-game.js" data-slug="ark-math"></script>  before the game's own script.
 * AA.gradeId() -> '' (no level chosen), or 'PK', 'K', '1'..'8'
 * AA.grade()   -> -1 (no level chosen: play the original mix), -2 (Pre-K), or 0 (K) ... 8
 *   Math games keep using AA.grade() as 0 = K ... 8. They are not offered Pre-K, so they never see -2.
 *   Spelling games that support Pre-K should also read AA.gradeId().
 * AA.answer(true|false)  report one answer
 * AA.onChange(fn)  fn(newGradeNumber) when the play page raises the level (Pre-K is -2)
 */
(function () {
  'use strict';
  var me = document.currentScript;
  var SLUG = (me && me.getAttribute('data-slug')) || '';
  var IDS = ['PK', 'K', '1', '2', '3', '4', '5', '6', '7', '8'];
  var fns = [];
  function parseId(v) {
    v = String(v === undefined || v === null ? '' : v).toUpperCase();
    return IDS.indexOf(v) >= 0 ? v : '';
  }
  function numOf(id) {
    if (!id) { return -1; }
    if (id === 'PK') { return -2; }
    if (id === 'K') { return 0; }
    return parseInt(id, 10);
  }
  function idOfNum(n) {
    if (n === -2) { return 'PK'; }
    if (n === 0) { return 'K'; }
    if (n >= 1 && n <= 8) { return String(n); }
    return '';
  }
  var curId = (function () {
    var m = /(?:^#|[#&])grade=(PK|K|[1-8])(?:&|$)/.exec(window.location.hash || '');
    return m ? parseId(m[1]) : '';
  }());
  var cur = numOf(curId);
  function post(msg) {
    msg.v = 1; msg.slug = SLUG;
    try { if (window.parent && window.parent !== window) { window.parent.postMessage(msg, '*'); } } catch (e) { /* no parent */ }
  }
  function applyId(id) {
    if (!id || id === curId) { return false; }
    curId = id;
    cur = numOf(id);
    return true;
  }
  var AA = window.AA = {
    slug: SLUG,
    grade: function () { return cur; },
    gradeId: function () { return curId; },
    answer: function (ok) { post({ type: 'aa-answer', ok: ok === true }); },
    onChange: function (fn) { if (typeof fn === 'function') { fns.push(fn); } }
  };
  window.addEventListener('message', function (ev) {
    if (ev.source !== window.parent) { return; }
    var d = ev.data;
    if (!d || typeof d !== 'object' || d.type !== 'aa-level' || typeof d.grade !== 'string') { return; }
    if (!applyId(parseId(d.grade))) { return; }
    fns.slice().forEach(function (f) { try { f(cur); } catch (e) { /* a game bug must not break the others */ } });
  });
  if (window.__kgTestHook) {
    AA.__set = function (g) {
      var id = typeof g === 'string' ? parseId(g) : idOfNum(g);
      curId = id;
      cur = numOf(id);
      fns.slice().forEach(function (f) { f(cur); });
    };
  }
  post({ type: 'aa-hello' });
}());
