/* Alex's Arcade grade levels: pure logic (no DOM). Used by the play page (js/aa-levels.js) and by the Node unit tests.
 * Saved ONLY in this browser's localStorage, per game:
 *   aa_animal        the player's Noah's Ark animal, one for the whole arcade: lion, elephant, giraffe, zebra, sheep, bear, monkey, rabbit, turtle, dove
 *   aa_grade:<slug>  the grade for that game: PK, K or 1..8
 *   aa_hist:<slug>   the right/wrong pattern of the last answers at that grade, e.g. "1101111011" (1 = right). No times, no scores, no names.
 * The old global key aa_grade (set by the first-name box) is only read, to pre-select a grade in the picker.
 * Nothing is ever sent anywhere. Works with a missing, blocked, full or corrupt localStorage: it falls back to memory and never throws. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); } else { root.AALevelsCore = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var GRADES = ['PK', 'K', '1', '2', '3', '4', '5', '6', '7', '8'];
  // Mastery: at least minAnswers answers at this grade, and at least need right out of the last window. Default 9 of the last 10, 10 answers.
  // Tricky (optional prompt, off unless tricky.enabled): at least minAnswers answers and at most trickyMax right out of the last window. Default 4 of 10.
  var DEFAULTS = { window: 10, need: 9, minAnswers: 10, trickyMax: 4 };
  var ANIMALS = [['lion', 'Lion'], ['elephant', 'Elephant'], ['giraffe', 'Giraffe'], ['zebra', 'Zebra'], ['sheep', 'Sheep'], ['bear', 'Bear'], ['monkey', 'Monkey'], ['rabbit', 'Rabbit'], ['turtle', 'Turtle'], ['dove', 'Dove']];
  var K_ANIMAL = 'aa_animal';
  var P_GRADE = 'aa_grade:', P_HIST = 'aa_hist:', K_LEGACY = 'aa_grade';
  var SLUG_RE = /^[a-z0-9-]{1,32}$/;

  function cleanGrade(v) { v = String(v === undefined || v === null ? '' : v).toUpperCase(); return GRADES.indexOf(v) >= 0 ? v : ''; }
  function cleanAnimal(v) { v = String(v === undefined || v === null ? '' : v); for (var i = 0; i < ANIMALS.length; i++) { if (ANIMALS[i][0] === v) { return v; } } return ''; }
  function animalLabel(v) { v = cleanAnimal(v); for (var i = 0; i < ANIMALS.length; i++) { if (ANIMALS[i][0] === v) { return ANIMALS[i][1]; } } return ''; }
  function cleanSlug(v) { return typeof v === 'string' && SLUG_RE.test(v) ? v : ''; }
  function gradeIndex(g) { return GRADES.indexOf(cleanGrade(g)); }
  function gradeLabel(g) { g = cleanGrade(g); return g === 'PK' ? 'Pre-K' : (g ? 'Grade ' + g : ''); }
  // The text after "You're on ..." and in the badge: "Grade 3", "Grade K", "Pre-K".
  function badgeText(g) { return gradeLabel(g); }

  function isInt(n, lo, hi) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= lo && n <= hi; }
  // Config: { window 3..30, need 1..window, minAnswers 1..window, trickyMax 0..window-1 }. Anything else falls back to the default.
  function cleanConfig(c, base) {
    base = base || DEFAULTS; c = c && typeof c === 'object' ? c : {};
    var w = isInt(c.window, 3, 30) ? c.window : base.window;
    var need = isInt(c.need, 1, w) ? c.need : Math.min(base.need, w);
    var min = isInt(c.minAnswers, 1, w) ? c.minAnswers : Math.min(base.minAnswers, w);
    var tr = isInt(c.trickyMax, 0, w - 1) ? c.trickyMax : Math.min(base.trickyMax, w - 1);
    return { window: w, need: need, minAnswers: min, trickyMax: tr };
  }
  // Site config (data/levels.json): { default:{...}, tricky:{enabled,max}, topCelebration, games:{ slug:{...} } }
  function configFor(levels, slug) {
    levels = levels && typeof levels === 'object' ? levels : {};
    var base = cleanConfig(levels['default'], DEFAULTS);
    var g = levels.games && typeof levels.games === 'object' && Object.prototype.hasOwnProperty.call(levels.games, slug) ? levels.games[slug] : null;
    var cfg = g ? cleanConfig(g, base) : base;
    var tr = levels.tricky && typeof levels.tricky === 'object' ? levels.tricky : {};
    if (isInt(tr.max, 0, cfg.window - 1) && !(g && isInt(g.trickyMax, 0, cfg.window - 1))) { cfg.trickyMax = tr.max; }
    cfg.trickyEnabled = tr.enabled === true;
    cfg.topCelebration = levels.topCelebration !== false;
    return cfg;
  }
  // Grade range of a game from games.json: grade_min / grade_max, default K to 8. Pre-K only when the game says grade_min "PK".
  function rangeFor(game) {
    var lo = cleanGrade(game && game.grade_min) || 'K', hi = cleanGrade(game && game.grade_max) || '8';
    if (gradeIndex(lo) > gradeIndex(hi)) { lo = 'K'; hi = '8'; }
    return { min: lo, max: hi };
  }
  function visibleGrades(range) { return GRADES.filter(function (g) { var i = gradeIndex(g); return i >= gradeIndex(range.min) && i <= gradeIndex(range.max); }); }
  function inRange(g, range) { g = cleanGrade(g); return !!g && visibleGrades(range).indexOf(g) >= 0; }
  function nextGrade(g, range) { var v = visibleGrades(range), i = v.indexOf(cleanGrade(g)); return i >= 0 && i < v.length - 1 ? v[i + 1] : ''; }
  function prevGrade(g, range) { var v = visibleGrades(range), i = v.indexOf(cleanGrade(g)); return i > 0 ? v[i - 1] : ''; }
  function cleanHist(h, window) { return typeof h === 'string' && /^[01]*$/.test(h) && h.length <= 30 ? h.slice(-(window || 30)) : ''; }

  // A store over a storage-like object ({getItem,setItem,removeItem,key,length}); null/undefined/throwing storage = memory only.
  function createStore(storage) {
    var mem = {};
    function get(k) { try { if (storage) { var v = storage.getItem(k); if (v !== null && v !== undefined) { return String(v); } } } catch (e) { /* blocked */ } return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }
    function set(k, v) { mem[k] = String(v); try { if (storage) { storage.setItem(k, String(v)); } } catch (e) { /* full or blocked: memory only */ } }
    function del(k) { delete mem[k]; try { if (storage) { storage.removeItem(k); } } catch (e) { /* ignore */ } }
    function allKeys() {
      var out = Object.keys(mem);
      try { if (storage && typeof storage.length === 'number' && typeof storage.key === 'function') { for (var i = 0; i < storage.length; i++) { var k = storage.key(i); if (k && out.indexOf(k) < 0) { out.push(k); } } } } catch (e) { /* ignore */ }
      return out;
    }
    var S = {
      // The player's animal (global): '' until the player confirms one.
      animal: function () { return cleanAnimal(get(K_ANIMAL)); },
      // Changing the animal (or picking a new one) clears every aa_hist:* so a new "That's me!" starts a fresh window, the same way setGrade clears one game's history. Same animal again is a no-op for history.
      setAnimal: function (a) { a = cleanAnimal(a); if (!a) { return ''; } var prev = cleanAnimal(get(K_ANIMAL)); set(K_ANIMAL, a); if (prev !== a) { allKeys().forEach(function (k) { if (k.indexOf(P_HIST) === 0) { del(k); } }); } return a; },
      // This game's grade: '' until the player confirms one.
      grade: function (slug) { slug = cleanSlug(slug); return slug ? cleanGrade(get(P_GRADE + slug)) : ''; },
      // The old one-grade-for-everything value (from the name box), only used to pre-select a tile.
      legacyGrade: function () { return cleanGrade(get(K_LEGACY)); },
      history: function (slug, window) { slug = cleanSlug(slug); return slug ? cleanHist(get(P_HIST + slug), window) : ''; },
      // Save a grade for a game (the picker's confirm button). Counting restarts.
      setGrade: function (slug, g) { slug = cleanSlug(slug); g = cleanGrade(g); if (!slug || !g) { return ''; } set(P_GRADE + slug, g); del(P_HIST + slug); return g; },
      // Record one answer. Only plain true counts as right.
      record: function (slug, ok, cfg) {
        slug = cleanSlug(slug); cfg = cleanConfig(cfg); if (!slug || !S.grade(slug)) { return ''; }
        var h = (S.history(slug, cfg.window) + (ok === true ? '1' : '0')).slice(-cfg.window); set(P_HIST + slug, h); return h;
      },
      // { mastered, tricky, right, answers }: see DEFAULTS. Never changes anything.
      evaluate: function (slug, cfg) {
        cfg = cleanConfig(cfg); var h = S.history(slug, cfg.window), right = h.split('1').length - 1, n = h.length;
        return { right: right, answers: n, mastered: n >= cfg.minAnswers && right >= cfg.need, tricky: n >= cfg.minAnswers && right <= cfg.trickyMax };
      },
      // Mastered: go up exactly one grade inside the game's range. At the top grade nothing changes except counting restarts.
      // Returns { from, to, top } or null when not mastered. Never goes down.
      levelUp: function (slug, cfg, range) {
        var e = S.evaluate(slug, cfg), g = S.grade(slug); if (!e.mastered || !g) { return null; }
        var nx = nextGrade(g, range);
        if (!nx) { del(P_HIST + slug); return { from: g, to: g, top: true }; }
        S.setGrade(slug, nx); return { from: g, to: nx, top: false };
      },
      // The optional "tricky" prompt's "Try Grade N": one grade down, never below the game's lowest. Returns the new grade or ''.
      stepDown: function (slug, range) { var g = S.grade(slug), pv = prevGrade(g, range); if (!pv) { return ''; } S.setGrade(slug, pv); return pv; },
      // "Forget me": the animal, every grade and every history on this device (and the old one-grade value).
      forget: function () { allKeys().forEach(function (k) { if (k.indexOf(P_GRADE) === 0 || k.indexOf(P_HIST) === 0 || k === K_ANIMAL || k === K_LEGACY) { del(k); } }); }
    };
    return S;
  }

  return { GRADES: GRADES, ANIMALS: ANIMALS, DEFAULTS: DEFAULTS, KEYS: { animal: K_ANIMAL, gradePrefix: P_GRADE, histPrefix: P_HIST, legacy: K_LEGACY }, cleanAnimal: cleanAnimal, animalLabel: animalLabel,
    cleanGrade: cleanGrade, cleanSlug: cleanSlug, gradeLabel: gradeLabel, badgeText: badgeText, gradeIndex: gradeIndex,
    cleanConfig: cleanConfig, configFor: configFor, rangeFor: rangeFor, visibleGrades: visibleGrades, inRange: inRange, nextGrade: nextGrade, prevGrade: prevGrade, createStore: createStore };
}));
