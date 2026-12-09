/* Alex's Arcade grade levels: the play page part (animal picker, grade picker, player cluster, level-up card, "looks tricky" prompt, answer counting).
 * Design: Betsy's package (brand/final/alexs-arcade/grade-levels-20261204). Logic: js/aa-levels-core.js.
 * Everything is saved only in this browser's localStorage (aa_animal, aa_grade:<slug>, aa_hist:<slug>). No fetch, no XHR, no cookie, nothing sent anywhere.
 * Anything that varies (game title) is escaped; the fixed markup strings below are constants.
 * No inline style attributes (the site CSP forbids them): per-piece values go through style.setProperty (CSSOM), which the CSP allows.
 *
 * First play: no animal saved -> "Pick your animal" ("That's me!") -> no grade saved for this game -> "What grade are you in?" ("Let's go!") -> the game opens.
 * Closing either question on first play (Esc, Back, "Back to all games") saves nothing new and goes back to the games list (root).
 *
 * AALevels.init({ game, slug, title, levels, root, getFrame, reload, onLevel }) -> controller
 *   controller.grade()        this game's saved grade ('' = none yet)
 *   controller.ensure(next)   run the first-play steps above, then call next()
 *   controller.openPicker()   what the grade badge does (change mode)
 *   controller.openAnimalPicker()  what the animal button does (change mode)
 *   controller.refresh()      repaint the player cluster
 *   controller.onMessage(ev)  call from the page's message handler for messages from the game frame: aa-answer, kg-gameover, aa-hello
 */
(function () {
  'use strict';
  var C = window.AALevelsCore;
  if (!C) { return; }
  var store = C.createStore((function () { try { return window.localStorage; } catch (e) { return null; } }()));
  var DATA = {"conf": [[221.7, -22.6, 78, "#FFC93C", "rect", 16, 0.44, 1.23], [212.8, -0.9, 154, "#5EE0B8", "circle", 12, 0.33, 1.14], [244.6, 39.4, -139, "#FF6B5E", "star", 16, 0.57, 1.25], [116.4, 58.0, -153, "#6495ED", "tri", 10, 0.32, 1.11], [91.5, 56.0, 77, "#FFFFFF", "rect", 14, 0.42, 1.3], [81.4, 132.4, 95, "#8A5CF6", "circle", 10, 0.49, 1.19], [57.2, 175.7, -118, "#FFC93C", "rect", 14, 0.39, 1.12], [-6.7, 83.2, -105, "#5EE0B8", "circle", 16, 0.33, 1.14], [-28.8, 75.7, -160, "#FF6B5E", "star", 12, 0.36, 1.32], [-159.1, 144.1, 43, "#6495ED", "tri", 16, 0.32, 1.24], [-144.6, 52.6, -116, "#FFFFFF", "rect", 14, 0.39, 1.34], [-143.9, 21.2, -34, "#8A5CF6", "circle", 10, 0.3, 1.19], [-232.7, 20.7, -64, "#FFC93C", "rect", 16, 0.44, 1.35], [-199.7, -33.5, 36, "#5EE0B8", "circle", 10, 0.41, 1.35], [-266.7, -31.5, 143, "#FF6B5E", "star", 14, 0.58, 1.06], [-267.4, -92.3, 148, "#6495ED", "tri", 10, 0.31, 1.09], [-106.3, -82.8, 152, "#FFFFFF", "rect", 14, 0.53, 1.17], [-116.3, -105.5, -36, "#8A5CF6", "circle", 10, 0.47, 1.16], [-104.2, -201.8, 87, "#FFC93C", "rect", 12, 0.54, 1.1], [-66.5, -204.8, 152, "#5EE0B8", "circle", 12, 0.5, 1.1], [36.8, -171.5, 38, "#FF6B5E", "star", 16, 0.47, 1.18], [31.4, -117.6, -30, "#6495ED", "tri", 12, 0.51, 1.17], [148.8, -179.5, 91, "#FFFFFF", "rect", 14, 0.45, 1.33], [133.5, -77.3, 85, "#8A5CF6", "circle", 10, 0.38, 1.33], [116.7, -74.4, -23, "#FFC93C", "rect", 16, 0.42, 1.07], [180.9, -67.1, 132, "#5EE0B8", "circle", 12, 0.33, 1.09]], "bot": "<g class=\"bot-body\"><path d=\"M50,87 H58 A8,8 0 0 1 66,95 V99 A8,8 0 0 1 58,107 H50 A8,8 0 0 1 42,99 V95 A8,8 0 0 1 50,87 Z M54.00,93.00 L55.29,95.62 L58.18,96.04 L56.09,98.08 L56.59,100.96 L54.00,99.60 L51.41,100.96 L51.91,98.08 L49.82,96.04 L52.71,95.62 Z\" fill=\"#FFC93C\" fill-rule=\"evenodd\"/></g><g class=\"bot-arm-l\"><path d=\"M44.5,94 Q31,93 27,75\" fill=\"none\" stroke=\"#FFC93C\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"26.2\" cy=\"70\" r=\"5.6\" fill=\"#FFC93C\"/></g><g class=\"bot-arm-r\"><path d=\"M63.5,94 Q77,93 81,75\" fill=\"none\" stroke=\"#FFC93C\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"81.8\" cy=\"70\" r=\"5.6\" fill=\"#FFC93C\"/></g><g class=\"bot-head\"><circle class=\"bot-ball\" cx=\"54\" cy=\"32.5\" r=\"6.5\" fill=\"#FFC93C\"/><rect x=\"50.5\" y=\"37\" width=\"7\" height=\"11\" rx=\"3.5\" fill=\"#FFC93C\"/><path d=\"M48,47 H60 A12,12 0 0 1 72,59 V71 A12,12 0 0 1 60,83 H48 A12,12 0 0 1 36,71 V59 A12,12 0 0 1 48,47 Z M41.0,67.5 a5.5,5.5 0 0 1 11.0,0 h-3.2 a2.3,2.3 0 0 0 -4.6,0 Z M56.0,67.5 a5.5,5.5 0 0 1 11.0,0 h-3.2 a2.3,2.3 0 0 0 -4.6,0 Z\" fill=\"#FFC93C\" fill-rule=\"evenodd\"/></g>", "head": "<circle cx=\"54\" cy=\"32.5\" r=\"6.5\" fill=\"#FFC93C\"/><rect x=\"50.5\" y=\"37\" width=\"7\" height=\"11\" rx=\"3.5\" fill=\"#FFC93C\"/><path fill=\"#FFC93C\" fill-rule=\"evenodd\" d=\"M48,47 H60 A12,12 0 0 1 72,59 V71 A12,12 0 0 1 60,83 H48 A12,12 0 0 1 36,71 V59 A12,12 0 0 1 48,47 Z M 41,66 a 5.5,5.5 0 1 1 11,0 a 5.5,5.5 0 1 1 -11,0 M 56,66 a 5.5,5.5 0 1 1 11,0 a 5.5,5.5 0 1 1 -11,0\"/>", "ring": [[-150, 96], [-90, 104], [-30, 96], [30, 96], [90, 104], [150, 96]]};
  var ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth'];
  function tileInfo(g) {
    if (g === 'PK') { return { key: 'prek', name: 'Pre-K', sub: 'Preschool', aria: 'Pre-K, preschool' }; }
    if (g === 'K') { return { key: 'k', name: 'K', sub: 'Kindergarten', aria: 'K, kindergarten' }; }
    var n = +g, suf = { 1: 'st', 2: 'nd', 3: 'rd' }[n] || 'th';
    return { key: g, name: n + suf, sub: ORD[n - 1] + ' grade', aria: n + suf + ', ' + ORD[n - 1].toLowerCase() + ' grade' };
  }
  function pickTitle(g) { return g === 'K' ? 'Kindergarten' : (g === 'PK' ? 'Pre-K' : 'Grade ' + g); }
  function pickSub(g) { return g === 'K' ? 'Kindergarten level' : tileInfo(g).sub; }
  function lowestLabel(g) { return g === 'K' ? 'Kindergarten' : (g === 'PK' ? 'Pre-K' : 'Grade ' + g); }
  function icon(name, cls) { return '<svg class="' + cls + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>'; }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function q(name) { return document.querySelector('[data-aa="' + name + '"]'); }
  function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function wide() { try { return window.matchMedia('(min-width: 720px)').matches; } catch (e) { return false; } }
  var STORE_LINE = 'Saved on this device only. We never ask your name or age.';
  function setInert(on) {
    ['site-header', 'main', 'site-footer'].forEach(function (id) {
      var el = document.getElementById(id); if (!el) { return; }
      if (on) { el.setAttribute('inert', ''); } else { el.removeAttribute('inert'); }
    });
    document.documentElement.classList.toggle('ga-lock', !!on);
  }
  var sess = {};
  try { sess = window.sessionStorage ? null : {}; } catch (e) { sess = {}; }
  function sget(k) { try { if (sess === null) { return window.sessionStorage.getItem(k); } } catch (e) { /* ignore */ } return sess && sess[k] || null; }
  function sset(k, v) { try { if (sess === null) { window.sessionStorage.setItem(k, v); return; } } catch (e) { /* ignore */ } sess = sess || {}; sess[k] = v; }

  window.AALevels = {
    store: store,
    init: function (o) {
      var slug = o.slug, game = o.game || {}, title = o.title || game.title || 'this game', levels = o.levels || {};
      var cfg = C.configFor(levels, slug), range = C.rangeFor(game);
      var player = q('player'), badge = q('badge'), badgeTxt = q('badge-txt'), abtn = q('animal');
      var root = document.body;
      var st = { open: false, kind: '', mode: '', sel: null, easy: false, opener: null, pushed: false, popIgnore: false, onDone: null, celebrating: false, trickyOpen: false, mastered: false };
      var els = {}, leveledThisPage = false;

      function grade() { var g = store.grade(slug); return C.inRange(g, range) ? g : ''; }
      function animalSrc(a) { return o.root + 'img/animals/' + a + '.svg'; }

      // ---------- player cluster: animal button (left) + grade badge ----------
      function paintPlayer(leveled) {
        if (player) { player.hidden = false; }
        var a = store.animal(), g = grade();
        if (abtn) {
          abtn.hidden = !a;
          if (a) {
            abtn.setAttribute('aria-label', C.animalLabel(a) + '. Tap to change your animal.'); abtn.setAttribute('data-animal', a);
            var im = abtn.querySelector('img'); if (im && im.getAttribute('src') !== animalSrc(a)) { im.setAttribute('src', animalSrc(a)); }
          }
        }
        if (!badge) { return; }
        if (badgeTxt) { badgeTxt.textContent = g ? C.badgeText(g) : 'Pick grade'; }
        var mastered = !!(st.mastered && g && !leveled);
        badge.setAttribute('aria-label', g ? C.badgeText(g) + (mastered ? ', mastered' : '') + '. Tap to change your grade.' : 'Grade: not picked yet. Tap to pick your grade.');
        badge.setAttribute('data-grade', g);
        var chev = badge.querySelector('.ga-badge-chev use'); if (chev) { chev.setAttribute('href', leveled ? '#i-up' : (mastered ? '#i-star' : '#i-chev')); }
        badge.classList.toggle('is-leveled', !!leveled);
        badge.classList.toggle('is-mastered', mastered);
      }

      // ---------- pickers (animal step and grade step share one shell) ----------
      function headHTML(kind) {
        var a = store.animal();
        if (kind === 'grade' && a) { return '<img class="ga-head-animal" src="' + animalSrc(a) + '" alt="' + esc(C.animalLabel(a)) + '" width="44" height="44">'; }
        return '<svg class="ga-head-bot" viewBox="26 22 56 64" aria-hidden="true" focusable="false">' + DATA.head + '</svg>';
      }
      function pickerHTML(kind, mode) {
        var first = mode === 'first', t = esc(title), isA = kind === 'animal', body, titleTxt, sub, close;
        var top = first
          ? '<div class="ga-picker-top"><button type="button" class="ga-link">' + icon('back', 'ico') + 'Back to all games</button><span class="ga-game">' + t + '</span></div>'
          : '<div class="ga-picker-top"><span class="ga-game">' + t + '</span><button type="button" class="ga-x" aria-label="' + (isA ? 'Close. Keep my animal.' : 'Close. Keep my grade.') + '">' + icon('x', 'ico') + '</button></div>';
        if (isA) {
          var cur = store.animal();
          body = '<div class="ga-grid ga-agrid">' + C.ANIMALS.map(function (a) {
            var isCur = !first && a[0] === cur;
            return '<button type="button" role="radio" class="ga-tile ga-atile' + (isCur ? ' is-current' : '') + '" data-animal="' + a[0] + '" aria-checked="false" tabindex="-1" aria-label="' + a[1] + (isCur ? '. Your animal now.' : '') + '">' +
              '<img class="ga-tile-ico" src="' + animalSrc(a[0]) + '" alt="" width="80" height="80"><span class="ga-atile-label"><span class="ga-tile-name">' + a[1] + '</span>' + (isCur ? '<span class="ga-now">Now</span>' : '') + '</span>' +
              '<span class="ga-tile-check">' + icon('check', 'ico') + '</span></button>';
          }).join('') + '</div>';
          titleTxt = first ? 'Pick your animal' : 'Change your animal';
          sub = first ? 'Tap the one you like. You can change it any time.' : 'Tap a new animal. This is you in every game.';
        } else {
          var vis = C.visibleGrades(range), curg = grade();
          body = '<div class="ga-grid">' + vis.map(function (g) {
            var i = tileInfo(g), isCur = !first && g === curg;
            return '<button type="button" role="radio" class="ga-tile' + (isCur ? ' is-current' : '') + '" data-grade="' + g + '" aria-checked="false" tabindex="-1" aria-label="' + i.aria + (isCur ? '. Your grade now.' : '') + '">' +
              '<img class="ga-tile-ico" src="' + o.root + 'img/grades/tile-' + i.key + '.svg" alt="" width="48" height="48">' +
              '<span class="ga-tile-txt"><span class="ga-tile-name">' + i.name + '</span><span class="ga-tile-sub">' + i.sub + '</span></span>' +
              '<span class="ga-tile-check">' + icon('check', 'ico') + '</span>' + (isCur ? '<span class="ga-now">Now</span>' : '') + '</button>';
          }).join('') + '</div>' +
            '<button type="button" role="radio" class="ga-easy" data-easy="1" aria-checked="false" tabindex="-1" aria-label="Not sure? Start easy. ' + t + ' starts at the easiest level.">' + icon('sprout', 'ico') +
            '<span><span class="ga-easy-t">Not sure? Start easy</span><span class="ga-easy-s">' + t + ' starts at ' + lowestLabel(range.min) + ' level</span></span><span class="ga-tile-check">' + icon('check', 'ico') + '</span></button>';
          titleTxt = first ? 'What grade are you in?' : 'Change your grade';
          sub = first ? 'Tap one. You can change it any time.' : 'Tap a new grade. The game gets ready for it.';
        }
        return '<div class="ga-scrim" data-ga-scrim></div>' +
          '<div class="ga-picker" role="dialog" aria-modal="true" aria-labelledby="ga-t" aria-describedby="ga-s" data-mode="' + mode + '" data-kind="' + kind + '">' + top +
          '<div class="ga-head">' + headHTML(kind) + '<h1 id="ga-t" class="ga-title">' + titleTxt + '</h1></div>' +
          '<p id="ga-s" class="ga-sub">' + sub + '</p>' +
          '<div class="ga-picker-body"><div role="radiogroup" aria-labelledby="ga-t" class="ga-choices">' + body + '</div></div>' +
          '<div class="ga-confirm"><p class="ga-store">' + icon('device', 'ico') + '<span>' + STORE_LINE + '</span></p>' +
          '<div class="ga-pick" aria-live="polite"><span class="ga-pick-ico empty" aria-hidden="true"></span><div><div class="ga-pick-t"></div><div class="ga-pick-s"></div></div></div>' +
          '<div class="ga-acts">' + (first ? '' : '<button type="button" class="ga-ghost" data-ga-cancel>Cancel</button>') + '<button type="button" class="ga-go" aria-disabled="true" data-ga-go></button></div></div></div>';
      }
      function items() { return Array.prototype.slice.call(els.wrap.querySelectorAll('.ga-tile, .ga-easy')); }
      function select(item, focus) {
        var its = items();
        its.forEach(function (b) { var on = b === item; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; b.classList.toggle('is-selected', on); });
        st.easy = item.hasAttribute('data-easy');
        st.sel = st.easy ? range.min : (st.kind === 'animal' ? item.getAttribute('data-animal') : item.getAttribute('data-grade'));
        if (focus) { item.focus(); }
        paintConfirm();
      }
      function paintConfirm() {
        var w = els.wrap, pt = w.querySelector('.ga-pick-t'), ps = w.querySelector('.ga-pick-s'), go = w.querySelector('[data-ga-go]'), ico = w.querySelector('.ga-pick > :first-child');
        var isA = st.kind === 'animal', first = st.mode === 'first';
        if (!st.sel) {
          if (!w.querySelector('.ga-pick-ico.empty')) { var e = document.createElement('span'); e.className = 'ga-pick-ico empty'; e.setAttribute('aria-hidden', 'true'); ico.replaceWith(e); }
          pt.textContent = isA ? 'No animal picked yet' : 'No grade picked yet'; ps.textContent = isA ? 'Tap an animal above.' : 'Tap a grade above.';
          go.textContent = isA ? 'Pick an animal first' : 'Pick a grade first'; go.setAttribute('aria-disabled', 'true'); return;
        }
        var img = document.createElement('img'); img.className = 'ga-pick-ico' + (isA ? ' ga-pick-animal' : ''); img.alt = ''; img.width = 44; img.height = 44;
        img.src = isA ? animalSrc(st.sel) : o.root + 'img/grades/tile-' + tileInfo(st.sel).key + '.svg';
        ico.replaceWith(img);
        if (isA) {
          var lab = C.animalLabel(st.sel), cur = store.animal();
          pt.textContent = lab; ps.textContent = 'This is you in the arcade.';
          go.textContent = first ? 'That\u2019s me!' : (st.sel === cur ? 'Keep the ' + lab : 'Switch to ' + lab);
        } else {
          if (st.easy) { pt.textContent = 'Starting easy'; ps.textContent = lowestLabel(range.min) + ' level. Change any time.'; }
          else { pt.textContent = pickTitle(st.sel); ps.textContent = pickSub(st.sel); }
          var curg = grade();
          go.textContent = first ? 'Let\u2019s go!' : (st.sel === curg ? 'Keep ' + C.badgeText(curg) : 'Switch to ' + C.badgeText(st.sel));
        }
        go.removeAttribute('aria-disabled');
      }
      function onKey(ev) {
        if (!st.open) { return; }
        if (ev.key === 'Escape') { ev.preventDefault(); dismiss(); return; }
        if (ev.key === 'Tab') {
          var f = Array.prototype.slice.call(els.wrap.querySelectorAll('button')).filter(function (b) { return b.tabIndex !== -1; });
          if (!f.length) { return; }
          var i = f.indexOf(document.activeElement), n = ev.shiftKey ? i - 1 : i + 1;
          if (i < 0 || n < 0 || n >= f.length) { ev.preventDefault(); f[n < 0 ? f.length - 1 : 0].focus(); }
          return;
        }
        var t = ev.target && ev.target.closest && ev.target.closest('.ga-tile, .ga-easy');
        if (!t) { return; }
        var its = items(), tiles = its.filter(function (b) { return b.classList.contains('ga-tile'); }), idx = its.indexOf(t), cols = wide() ? 5 : 2, ni = -1;
        if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); select(t, false); return; }
        if (ev.key === 'ArrowRight') { ni = idx + 1; }
        else if (ev.key === 'ArrowLeft') { ni = idx - 1; }
        else if (ev.key === 'ArrowDown') { ni = idx + cols; if (ni >= tiles.length) { ni = its.length - 1; } if (t.classList.contains('ga-easy')) { ni = idx; } }
        else if (ev.key === 'ArrowUp') { ni = t.classList.contains('ga-easy') ? tiles.length - 1 : idx - cols; }
        else { return; }
        ev.preventDefault();
        if (ni >= 0 && ni < its.length) { select(its[ni], true); }
      }
      function onClick(ev) {
        if (!st.open) { return; }
        var t = ev.target.closest ? ev.target : ev.target.parentNode;
        var b;
        if ((b = t.closest('.ga-tile, .ga-easy'))) { select(b, true); return; }
        if (t.closest('[data-ga-go]')) { if (st.sel) { confirm(); } return; }
        if (t.closest('.ga-link, .ga-x, [data-ga-cancel], [data-ga-scrim]')) { dismiss(); }
      }
      function openPicker(kind, mode, onDone) {
        if (st.open) { return; }
        st.open = true; st.kind = kind; st.mode = mode; st.sel = null; st.easy = false; st.onDone = onDone || null;
        if (!st.opener) { st.opener = document.activeElement; }
        els.wrap = document.createElement('div'); els.wrap.setAttribute('data-aa', 'picker-root'); els.wrap.innerHTML = pickerHTML(kind, mode); root.appendChild(els.wrap);
        setInert(true);
        // Pre-select. Change mode: the current choice. First play, grade step: the old one-grade-for-all value (v1.1) if this game has that grade; the player still has to tap "Let's go!".
        var pre = '', pick = null, sel;
        if (kind === 'animal') { pre = mode === 'change' ? store.animal() : ''; sel = '.ga-tile[data-animal="' + pre + '"]'; }
        else { pre = mode === 'change' ? grade() : (C.inRange(store.legacyGrade(), range) ? store.legacyGrade() : ''); sel = '.ga-tile[data-grade="' + pre + '"]'; }
        var its = items(); if (pre) { pick = els.wrap.querySelector(sel); }
        paintConfirm();
        if (pick) { select(pick, false); } else { its[0].tabIndex = 0; }
        document.addEventListener('keydown', onKey, true); els.wrap.addEventListener('click', onClick);
        if (!st.pushed) { try { window.history.pushState({ aaPicker: 1 }, ''); st.pushed = true; } catch (e) { st.pushed = false; } }
        (els.wrap.querySelector('.ga-tile[tabindex="0"], .ga-easy[tabindex="0"]') || its[0]).focus();
      }
      // keep = leave the history entry (and the focus origin) alone: used for every close, then popThen() takes the entry off before anything else happens.
      function closePicker(fromPop, keep) {
        if (!st.open) { return; }
        st.open = false; document.removeEventListener('keydown', onKey, true);
        els.wrap.remove(); els.wrap = null; setInert(false);
        if (fromPop) { st.pushed = false; }
        if (keep) { return; }
        restoreFocus();
      }
      function restoreFocus() {
        var op = st.opener; st.opener = null;
        if (op && op.focus && document.contains(op)) { try { op.focus(); } catch (e) { /* ignore */ } }
      }
      // Take the picker's history entry off (so the phone's Back button works), THEN run fn. Waiting matters: the game frame must not start loading while the
      // history is still moving, or the browser can step the frame back instead.
      function popThen(fn) {
        if (!st.pushed) { fn(); return; }
        st.pushed = false; st.popIgnore = true;
        var fired = false;
        function go() { if (fired) { return; } fired = true; window.removeEventListener('popstate', go); st.popIgnore = false; fn(); }
        window.addEventListener('popstate', go);
        setTimeout(go, 400);
        try { window.history.back(); } catch (e) { go(); }
      }
      function confirm() {
        var v = st.sel, kind = st.kind, mode = st.mode, was = kind === 'animal' ? store.animal() : grade(), done = st.onDone;
        if (!v) { return; }
        var changed = !(mode === 'change' && v === was);
        closePicker(false, true);
        if (changed) {
          if (kind === 'animal') { store.setAnimal(v); paintPlayer(false); }
          else { store.setGrade(slug, v); st.mastered = false; paintPlayer(false); if (typeof o.onLevel === 'function') { o.onLevel(v, mode); } }
        }
        if (mode === 'first') { if (done) { done(v); } return; }   // the first-play steps: open the next question, or finish
        popThen(function () { restoreFocus(); if (changed && kind === 'grade' && typeof o.reload === 'function') { o.reload(); } });
      }
      function dismiss(fromPop) {
        if (!st.open) { return; }
        var first = st.mode === 'first';
        closePicker(!!fromPop, true);
        // First play, no pick: nothing new is saved (it asks again next time) and we go back to the games list.
        if (first) { st.opener = null; window.location.href = o.root; return; }
        popThen(restoreFocus);
      }
      window.addEventListener('popstate', function () {
        if (st.popIgnore) { st.popIgnore = false; return; }
        if (st.open) { st.pushed = false; dismiss(true); }
      });
      if (badge) { badge.addEventListener('click', function () { openPicker('grade', 'change', null); }); }
      if (abtn) { abtn.addEventListener('click', function () { openPicker('animal', 'change', null); }); }

      // ---------- level-up / top-grade card ----------
      function luHTML(res) {
        var top = res.top, t = esc(top ? 'Grade ' + res.to : C.badgeText(res.to)), a = store.animal();
        var ring = '';
        DATA.ring.forEach(function (r, i) { ring += '<i class="lu-rs" data-i="' + i + '"></i>'; });
        var conf = '';
        DATA.conf.forEach(function (c, i) { conf += '<i class="lu-c ' + c[4] + '" data-i="' + i + '"></i>'; });
        var pal = a ? '<div class="lu-pal"><img src="' + animalSrc(a) + '" alt="" width="88" height="88"><span class="vh">' + esc(C.animalLabel(a)) + '</span></div>' : '';
        return '<div class="lu-scrim"></div><div class="lu-stage"><div class="lu-ring" aria-hidden="true">' + ring + '</div><div class="lu-conf" aria-hidden="true">' + conf + '</div>' +
          '<div class="lu-row">' + pal + '<div class="lu-bot"><svg viewBox="14 22 80 90" aria-hidden="true" focusable="false">' + DATA.bot + '</svg></div></div>' +
          (top ? '<h2 class="lu-h">You did it!</h2><p class="lu-s">You\u2019ve mastered <b>' + t + '</b></p>' : '<h2 class="lu-h">Level up!</h2><p class="lu-s">You\u2019re on <b>' + t + '</b> now</p>') +
          '<p class="lu-hint">Tap to keep playing</p><button type="button" class="lu-keep">Keep playing</button></div>';
      }
      function celebrate(res, done) {
        if (st.celebrating) { return; }
        st.celebrating = true;
        var lu = document.createElement('div'); lu.className = 'lu' + (res.top ? ' is-mastered' : ''); lu.id = 'lu'; lu.setAttribute('role', 'status'); lu.setAttribute('aria-live', 'polite'); lu.setAttribute('tabindex', '-1');
        lu.setAttribute('aria-label', res.top ? 'You did it! You\u2019ve mastered Grade ' + res.to : 'Level up! You\u2019re on ' + C.badgeText(res.to) + ' now');
        lu.innerHTML = luHTML(res);
        Array.prototype.forEach.call(lu.querySelectorAll('.lu-rs'), function (e) { var r = DATA.ring[+e.getAttribute('data-i')]; e.style.setProperty('--a', r[0] + 'deg'); e.style.setProperty('--rr', r[1] + 'px'); });
        Array.prototype.forEach.call(lu.querySelectorAll('.lu-c'), function (e) {
          var c = DATA.conf[+e.getAttribute('data-i')];
          e.style.setProperty('--sx', c[0] + 'px'); e.style.setProperty('--sy', c[1] + 'px'); e.style.setProperty('--r', c[2] + 'deg'); e.style.setProperty('--c', c[3]);
          e.style.setProperty('--s', c[5] + 'px'); e.style.setProperty('--delay', c[6] + 's'); e.style.setProperty('--dur', c[7] + 's');
        });
        var still = reduced(); if (still) { lu.classList.add('lu-still'); }
        var op = document.activeElement, finished = false, timer = null;
        function finish() {
          if (finished) { return; } finished = true; if (timer) { clearTimeout(timer); }
          lu.classList.add('is-skip'); document.removeEventListener('keydown', key, true);
          setTimeout(function () { lu.remove(); st.celebrating = false; if (op && op.focus && document.contains(op)) { try { op.focus(); } catch (e) { /* ignore */ } } if (done) { done(); } }, 140);
        }
        function key(ev) { if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); finish(); } }
        lu.addEventListener('click', finish); document.addEventListener('keydown', key, true);
        document.body.appendChild(lu);
        try { var fr = o.getFrame && o.getFrame(); if (fr && fr.blur) { fr.blur(); } } catch (e) { /* ignore */ }
        try { lu.focus(); } catch (e) { /* ignore */ }
        // 2.2 s, skippable. Reduced motion: a still card that stays until the player taps (no timer).
        if (!still) { timer = setTimeout(finish, 2200); }
        else { var k = lu.querySelector('.lu-keep'); if (k) { k.focus(); } }
        lu.setAttribute('data-ready', '1');
      }
      function sendLevel() {
        try { var fr = o.getFrame && o.getFrame(); if (fr && fr.contentWindow) { fr.contentWindow.postMessage({ type: 'aa-level', grade: grade() }, '*'); } } catch (e) { /* ignore */ }
      }

      // ---------- tricky prompt (optional, off unless levels.json tricky.enabled) ----------
      function showTricky() {
        var g = grade(), easier = C.prevGrade(g, range); if (!g || !easier || st.trickyOpen) { return; }
        st.trickyOpen = true; sset('aa_tricky:' + slug, '1');
        var s = document.createElement('section'); s.className = 'ga-tricky'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'false'); s.setAttribute('aria-labelledby', 'tr-t'); s.setAttribute('aria-describedby', 'tr-d'); s.tabIndex = -1;
        s.innerHTML = '<div class="ga-tricky-row"><span class="ga-tricky-ico"><svg viewBox="26 22 56 64" aria-hidden="true" focusable="false">' + DATA.head + '</svg></span><div><h2 id="tr-t">This grade looks tricky. Want to try an easier one?</h2>' +
          '<p id="tr-d">Hard puzzles help you grow, so staying is great too. You can switch back any time.</p></div></div>' +
          '<div class="ga-tricky-acts"><button type="button" class="ga-go" data-tr="down">Try ' + esc(C.badgeText(easier)) + '</button><button type="button" class="ga-ghost" data-tr="keep">Keep ' + esc(C.badgeText(g)) + '</button></div>';
        var op = document.activeElement;
        function close() { st.trickyOpen = false; s.remove(); document.removeEventListener('keydown', key, true); if (op && op.focus && document.contains(op)) { try { op.focus(); } catch (e) { /* ignore */ } } }
        function key(ev) { if (ev.key === 'Escape') { ev.preventDefault(); close(); } }
        s.addEventListener('click', function (ev) {
          var b = ev.target.closest && ev.target.closest('[data-tr]'); if (!b) { return; }
          if (b.getAttribute('data-tr') === 'down') { var ng = store.stepDown(slug, range); close(); if (ng) { st.mastered = false; paintPlayer(false); if (typeof o.onLevel === 'function') { o.onLevel(ng, 'down'); } if (typeof o.reload === 'function') { o.reload(); } } }
          else { close(); }
        });
        document.addEventListener('keydown', key, true);
        document.body.appendChild(s);
        try { var fr = o.getFrame && o.getFrame(); if (fr && fr.blur) { fr.blur(); } } catch (e) { /* ignore */ }
        s.focus();
      }

      // ---------- messages from the game frame ----------
      function onMessage(ev) {
        var d = ev && ev.data; if (!d || typeof d !== 'object') { return; }
        if (d.type === 'aa-answer') {
          if (grade()) { store.record(slug, d.ok === true, cfg); }
        } else if (d.type === 'kg-gameover') {
          pause();
        } else if (d.type === 'aa-hello') {
          sendLevel();
        }
      }
      // A natural pause (the game's round ended): the one moment a level-up or the tricky prompt may appear.
      function pause() {
        if (!grade() || st.open || st.celebrating || st.trickyOpen) { return; }
        var e = store.evaluate(slug, cfg);
        if (e.mastered && !leveledThisPage) {
          var res = store.levelUp(slug, cfg, range); if (!res) { return; }
          leveledThisPage = true; sendLevel();
          if (res.top) { if (cfg.topCelebration) { st.mastered = true; paintPlayer(false); celebrate(res, null); } return; }
          paintPlayer(true); if (typeof o.onLevel === 'function') { o.onLevel(res.to, 'up'); }
          celebrate(res, function () { setTimeout(function () { paintPlayer(false); }, 6000); });
          return;
        }
        if (cfg.trickyEnabled && e.tricky && !sget('aa_tricky:' + slug)) { showTricky(); }
      }

      paintPlayer(false);
      // First play: animal (if none saved) -> grade (if none saved for this game) -> next().
      function ensure(next) {
        function step() {
          if (!store.animal()) { openPicker('animal', 'first', step); return; }
          if (!grade()) { openPicker('grade', 'first', step); return; }
          paintPlayer(false); popThen(function () { st.opener = null; next(); });
        }
        step();
      }
      return {
        grade: grade, cfg: cfg, range: range, refresh: function () { paintPlayer(false); },
        openPicker: function () { openPicker('grade', 'change', null); },
        openAnimalPicker: function () { openPicker('animal', 'change', null); },
        ensure: ensure, onMessage: onMessage, sendLevel: sendLevel
      };
    }
  };
}());
