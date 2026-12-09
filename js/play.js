(function () {
  'use strict';
  var KA = window.KA;
  var p = KA.params();
  var slug = p.get('g') || '';
  var frame = document.getElementById('frame');
  var stage = document.getElementById('stage');
  var titleEl = document.getElementById('title');
  var lic = document.getElementById('licline');
  var story = document.getElementById('story');
  var errEl = document.getElementById('err');
  var hintEl = document.getElementById('hint');
  var fsBtn = document.getElementById('fs');
  var game = null, loadedGrade = '', lv = null, levelsCfg = {};

  function fail() {
    titleEl.textContent = 'Game not found';
    stage.hidden = true; document.getElementById('fs').hidden = true; hintEl.hidden = true; errEl.hidden = false;
  }

  function currentSkin() {
    var q = p.get('skin');
    var skins = (game && game.skins) || [];
    if (q && skins.indexOf(q) >= 0 && document.body.getAttribute('data-userskin') !== '1') { return q; }
    return KA.skinFor(game);
  }

  function load() {
    var skin = currentSkin();
    // Grade goes in the #hash only (never sent to the server), and only to games marked grade_levels.
    var gr = game.grade_levels ? levelGrade() : '';
    loadedGrade = gr;
    var src = KA.root + 'g/' + game.slug + '/' + (skin ? '?skin=' + skin : '') + (gr ? '#grade=' + gr : '');
    var old = frame.getAttribute('src');
    // A src that differs only in the #hash would not reload the game, so swap in a fresh iframe in that case.
    if (old && old !== src && old.split('#')[0] === src.split('#')[0]) {
      var nf = frame.cloneNode(false); nf.addEventListener('load', onFrameLoad); nf.setAttribute('src', src); frame.parentNode.replaceChild(nf, frame); frame = nf;
    } else { frame.setAttribute('src', src); }
    frame.setAttribute('title', shownTitle() + (skin ? ' (' + skin + ' skin)' : ''));
  }

  // Story Corner: shown for any game that has a story card / story and verse in its manifest entry (textContent only).
  function renderStory() {
    story.textContent = '';
    if (!game.story && !game.verse_ref) { story.hidden = true; return; }
    if (currentSkin() === 'classic') { story.hidden = true; return; }   // Classic skin: no Bible story under the game
    story.hidden = false;
    story.appendChild(KA.el('h2', { text: 'Story Corner' }));
    var t = game.story_title || game.theme;
    if (t) { story.appendChild(KA.el('h3', { text: t })); }
    if (game.story) { story.appendChild(KA.el('p', { text: game.story })); }
    if (game.verse_ref) {
      var bq = KA.el('blockquote', { 'class': 'verse' });
      if (game.verse_text) { bq.appendChild(document.createTextNode('\u201C' + game.verse_text + '\u201D')); }
      bq.appendChild(KA.el('cite', { text: game.verse_ref + (game.verse_text && game.verse_version ? ' (' + game.verse_version + ')' : '') }));
      story.appendChild(bq);
    }
    if (game.passage) { story.appendChild(KA.el('p', { 'class': 'passage', text: 'Read the whole story in your Bible: ' + game.passage + '.' })); }
  }

  // data/levels.json holds the level-up setting (default 9 of the last 10, 10 answers), the optional tricky prompt (on by default; set tricky.enabled to false to turn it off) and per-game overrides. If it is missing the defaults are used.
  var levelsP = KA.getJSON('data/levels.json').catch(function () { return {}; });
  Promise.all([KA.getJSON('data/games.json'), levelsP]).then(function (res) {
    var d = res[0]; levelsCfg = res[1] || {};
    (d.games || []).forEach(function (g) { if (g.slug === slug) { game = g; } });
    if (!/^[a-z0-9-]+$/.test(slug) || !game) { fail(); return; }
    setTitle();
    var line = KA.el('span', { text: 'License: ' + game.license + ' \u00B7 By ' + game.author + ' \u00B7 ' });
    lic.appendChild(line);
    lic.appendChild(KA.el('a', { href: KA.root + 'credits/#' + game.slug, text: 'Credits and source' }));
    renderStory();
    var hint = controlsHint();
    if (hint) { hintEl.textContent = hint; hintEl.hidden = false; }
    fit();
    // Alex's Arcade: graded games ask for an animal (once, if none is saved) and then a grade (once per game), then the game opens.
    // Closing either question on first play goes back to the games list and asks again next time. Other games open at once.
    if (game.grade_levels && window.AALevels) {
      lv = window.AALevels.init({
        slug: game.slug, game: game, title: game.title, levels: levelsCfg, root: KA.root,
        getFrame: function () { return frame; },
        reload: load,
        onLevel: function () { loadedGrade = levelGrade(); setTitle(); }
      });
      setTitle();
      lv.ensure(load);
    } else { load(); }
    // When the visitor flips the global skin toggle, follow it.
    document.addEventListener('ka-skin', function () { if (!(game.skins && game.skins.length)) { return; } document.body.setAttribute('data-userskin', '1'); renderStory(); load(); });
  }).catch(fail);

  // ---- Grade levels: the game frame reports answers (aa-answer) and round ends (kg-gameover); js/aa-levels.js decides. Only our own frame is believed. ----
  window.addEventListener('message', function (ev) {
    if (!lv || !frame || ev.source !== frame.contentWindow) { return; }
    var d = ev.data;
    if (d && d.type && (d.type === 'kg-gameover' || d.type === 'aa-answer' || d.type === 'aa-hello')) { lv.onMessage(ev); }
  });

  // Alex's Arcade v1.1: a game can show another name at some grades (Times Table Climb is "Addition Climb" at K and 1).
  function shownTitle() {
    var g = game.title_by_grade ? levelGrade() : '';
    return (g && Object.prototype.hasOwnProperty.call(game.title_by_grade, g)) ? game.title_by_grade[g] : game.title;
  }
  function setTitle() { var t = shownTitle(); document.title = t + " - Alex's Arcade"; titleEl.textContent = t; }

  // The level this game is played at: its own saved grade (aa_grade:<slug>), else none.
  function levelGrade() { return lv ? lv.grade() : ''; }

  // ---- Controls hint (from game.json: controls_hint string, else the "controls" list) ----
  function controlsHint() {
    var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (touch && typeof game.controls_hint_touch === 'string' && game.controls_hint_touch.trim()) {
      var th = game.controls_hint_touch.trim();
      // Canvas games draw 640 px wide and shrink on a tall phone; a sideways phone gives a bigger game.
      if (game.landscape_tip && window.matchMedia('(orientation: portrait)').matches) { th += ' Tip: turn your phone sideways for a bigger game.'; }
      return th;
    }
    if (typeof game.controls_hint === 'string' && game.controls_hint.trim()) { return game.controls_hint.trim(); }
    var c = game.controls || [];
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var has = function (x) { return c.indexOf(x) >= 0; };
    if (coarse && has('touch')) { return 'Controls: tap or swipe on the game. Tip: tap the game once to start.'; }
    var parts = [];
    if (has('mouse')) { parts.push('mouse'); }
    if (has('touch')) { parts.push('touch'); }
    if (has('keyboard')) { parts.push('keyboard'); }
    if (!parts.length) { return 'Click or tap the game to begin.'; }
    var line = 'Controls: ' + parts.join(', ') + '.';
    if (has('keyboard')) { line += ' Click the game first, then use the arrow keys and Space.'; }
    return line;
  }

  // ---- Fit the game frame to the screen, and keep keys from scrolling the page ----
  function fit() {
    if (stage.hidden || stage.classList.contains('is-pseudo-fs') || document.fullscreenElement) { return; }
    var root = document.documentElement;
    var h = window.innerHeight;
    root.style.removeProperty('--stage-h');
    var top = stage.getBoundingClientRect().top + window.pageYOffset;
    var avail = h - top - 14;               // room left under the header, title and hint
    var narrow = h <= 560 || avail < 480;   // phone in landscape, or a small screen: the game takes the full screen height
    var target = narrow ? h - 16 : Math.min(avail, 820);
    // Graded games: keep the play bar (with the grade badge) on screen above the game, so the badge is always easy to find.
    if (narrow && game && game.grade_levels) { var pbar = document.querySelector('.playbar'); if (pbar) { target = h - (top - (pbar.getBoundingClientRect().top + window.pageYOffset)) - 12; } }
    root.style.setProperty('--stage-h', Math.max(280, Math.round(target)) + 'px');
    return narrow;
  }
  var scrolledOnce = false;
  function fitAndShow() {
    var narrow = fit();
    if (narrow && !scrolledOnce && !stage.hidden) {
      scrolledOnce = true;
      var y = stage.getBoundingClientRect().top + window.pageYOffset - 8;
      if (game && game.grade_levels) { var pb2 = document.querySelector('.playbar'); if (pb2) { y = pb2.getBoundingClientRect().top + window.pageYOffset - 4; } }
      if (y > 0) { window.scrollTo(0, y); }
    }
  }
  var rt = null;
  function onResize() { clearTimeout(rt); rt = setTimeout(fit, 120); }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', function () { scrolledOnce = false; setTimeout(fitAndShow, 250); });

  // While the game frame has keyboard focus, the page must not scroll from arrow keys or Space.
  var GAME_KEYS = { ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, ' ': 1, Spacebar: 1, PageUp: 1, PageDown: 1, Home: 1, End: 1 };
  var root = document.documentElement;
  function setPlaying(on) { root.classList.toggle('is-playing', !!on); }
  window.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement === frame) { setPlaying(true); } }, 0); });
  window.addEventListener('focus', function () { setPlaying(false); });
  document.addEventListener('pointerdown', function (ev) { if (!stage.contains(ev.target)) { setPlaying(false); } });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { setPlaying(false); }
    if (!GAME_KEYS[ev.key]) { return; }
    var t = ev.target;
    var onControl = t && t.closest && t.closest('a,button,input,select,textarea,summary,[contenteditable]');
    if (!onControl && (document.activeElement === frame || root.classList.contains('is-playing'))) { ev.preventDefault(); }
  });
  function focusGame() { try { frame.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  function onFrameLoad() {
    fitAndShow();
    // Put the keyboard in the game right away, unless the visitor already moved to something else on the page.
    if (!document.activeElement || document.activeElement === document.body) { focusGame(); }
  }
  frame.addEventListener('load', onFrameLoad);
  stage.addEventListener('click', focusGame);

  // ---- Full screen: real fullscreen when the browser has it, otherwise a full-window fallback (iPhone) ----
  var exitBtn = null;
  function setFs(on) {
    fsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    fsBtn.textContent = on ? 'Exit full screen' : 'Full screen';
    if (!on) { fit(); }
  }
  function pseudoFs(on) {
    stage.classList.toggle('is-pseudo-fs', on);
    root.classList.toggle('pseudo-fs', on);
    if (on && !exitBtn) {
      exitBtn = KA.el('button', { type: 'button', 'class': 'btn btn-sm fs-exit', text: 'Exit full screen' });
      exitBtn.addEventListener('click', function () { pseudoFs(false); fsBtn.focus(); });
      stage.appendChild(exitBtn);
    }
    if (exitBtn) { exitBtn.hidden = !on; }
    setFs(on);
    if (on) { exitBtn.focus(); } else { fit(); }
  }
  fsBtn.addEventListener('click', function () {
    if (stage.classList.contains('is-pseudo-fs')) { pseudoFs(false); return; }
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document); return;
    }
    var req = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (!req) { pseudoFs(true); return; }
    var r;
    try { r = req.call(stage); } catch (e) { pseudoFs(true); return; }
    if (r && r.then) { r.then(focusGame, function () { pseudoFs(true); }); } else { focusGame(); }
  });
  function onFsChange() { var on = !!(document.fullscreenElement || document.webkitFullscreenElement); setFs(on); if (on) { focusGame(); } }
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && stage.classList.contains('is-pseudo-fs')) { pseudoFs(false); fsBtn.focus(); } });
})();
