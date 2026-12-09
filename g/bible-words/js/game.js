/* Bible Words - GPL-3.0-or-later - Kadlec IT Services. Letter-guessing word game with a rainbow of 6 bands. No network, no storage. */
(function () {
  'use strict';
  var SLUG = 'bible-words', ROUNDS = 5, BANDS = 6;
  var $ = function (id) { return document.getElementById(id); };
  var rainbow = $('rainbow'), wordEl = $('word'), keysEl = $('keys'), clueEl = $('clue'), statusEl = $('status');
  var msg = $('msg'), mtitle = $('mtitle'), mtext = $('mtext'), cats = $('cats');
  var state = { set: 'bible', list: [], idx: 0, score: 0, secret: '', clue: '', got: {}, lost: 0, over: true, locked: true };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function send(type, score) { try { if (window.parent !== window) { window.parent.postMessage({ type: type, slug: SLUG, score: score }, '*'); } } catch (e) { /* no parent */ } }

  function buildKeys() {
    keysEl.textContent = '';
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function (ch) {
      var b = el('button', 'key', ch); b.type = 'button'; b.setAttribute('data-ch', ch); b.setAttribute('aria-label', 'Letter ' + ch);
      b.addEventListener('click', function () { guess(ch); });
      keysEl.appendChild(b);
    });
  }
  function buildRainbow() {
    rainbow.textContent = '';
    for (var i = 1; i <= BANDS; i++) { rainbow.appendChild(el('span', 'band b' + i)); }
  }
  function drawRainbow() {
    var bands = rainbow.children;
    for (var i = 0; i < bands.length; i++) { bands[i].classList.toggle('lost', i >= BANDS - state.lost); }
    rainbow.setAttribute('aria-label', (BANDS - state.lost) + ' rainbow bands left');
  }
  function drawWord(revealAll) {
    wordEl.textContent = '';
    state.secret.split('').forEach(function (ch) {
      var shown = state.got[ch] || revealAll;
      var s = el('span', 'ltr' + (revealAll && !state.got[ch] ? ' miss' : ''), shown ? ch : '');
      wordEl.appendChild(s);
    });
    wordEl.setAttribute('aria-label', 'Word: ' + state.secret.split('').map(function (c) { return state.got[c] || revealAll ? c : 'blank'; }).join(' '));
  }
  function solved() { return state.secret.split('').every(function (c) { return state.got[c]; }); }

  function startRound() {
    var w = state.list[state.idx];
    state.secret = w[0]; state.clue = w[1]; state.got = {}; state.lost = 0; state.locked = false;
    $('wordno').textContent = String(state.idx + 1);
    clueEl.textContent = 'Clue: ' + state.clue;
    statusEl.textContent = 'Pick a letter!';
    Array.prototype.forEach.call(keysEl.children, function (k) { k.disabled = false; k.className = 'key'; });
    $('hint').disabled = false;
    drawRainbow(); drawWord(false);
  }
  function endRound(won) {
    state.locked = true; $('hint').disabled = true;
    Array.prototype.forEach.call(keysEl.children, function (k) { k.disabled = true; });
    if (won) {
      var pts = 10 + (BANDS - state.lost) * 5;
      state.score += pts; $('score').textContent = String(state.score);
      statusEl.textContent = 'You got it! +' + pts + ' points';
      send('kg-score', state.score);
    } else {
      statusEl.textContent = 'The word was ' + state.secret + '. Next one!';
      drawWord(true);
    }
    window.setTimeout(function () {
      if (state.over) { return; }
      state.idx++;
      if (state.idx >= ROUNDS) { finish(); } else { startRound(); }
    }, won ? 1400 : 2200);
  }
  function guess(ch) {
    if (state.locked || state.over) { return; }
    var key = keysEl.querySelector('[data-ch="' + ch + '"]');
    if (!key || key.disabled) { return; }
    key.disabled = true;
    if (state.secret.indexOf(ch) >= 0) {
      state.got[ch] = ch; key.classList.add('hit'); drawWord(false);
      if (solved()) { endRound(true); } else { statusEl.textContent = 'Yes! ' + ch + ' is in the word.'; }
    } else {
      key.classList.add('miss'); state.lost++; drawRainbow();
      if (state.lost >= BANDS) { endRound(false); } else { statusEl.textContent = 'No ' + ch + ' this time.'; }
    }
  }
  function hint() {
    if (state.locked || state.over || state.lost >= BANDS - 1) { statusEl.textContent = 'Keep your last band! No more hints.'; return; }
    var left = state.secret.split('').filter(function (c) { return !state.got[c]; });
    if (!left.length) { return; }
    var ch = left[Math.floor(Math.random() * left.length)];
    state.lost++; drawRainbow(); guess(ch);
    statusEl.textContent = 'Hint: the letter ' + ch + ' (one band used).';
  }
  function pickWords(set) {
    var pool = [];
    if (set === 'mixed') {
      Object.keys(window.WORDSETS).forEach(function (k) { pool = pool.concat(window.WORDSETS[k].words); });
    } else { pool = window.WORDSETS[set].words.slice(); }
    var seen = {}; pool = pool.filter(function (w) { if (seen[w[0]]) { return false; } seen[w[0]] = 1; return true; });
    return shuffle(pool).slice(0, ROUNDS);
  }
  function begin(set) {
    state.set = set; state.list = pickWords(set); state.idx = 0; state.score = 0; state.over = false;
    $('score').textContent = '0'; msg.hidden = true; startRound();
  }
  function finish() {
    state.over = true;
    send('kg-gameover', state.score);
    mtitle.textContent = 'Great job!';
    mtext.textContent = 'You scored ' + state.score + ' points. Play another set?';
    showMenu();
  }
  function showMenu() {
    cats.textContent = '';
    Object.keys(window.WORDSETS).concat(['mixed']).forEach(function (k) {
      var b = el('button', 'pill', k === 'mixed' ? 'Mixed' : window.WORDSETS[k].label); b.type = 'button';
      b.addEventListener('click', function () { begin(k); });
      cats.appendChild(b);
    });
    msg.hidden = false;
    var first = cats.querySelector('button'); if (first) { first.focus(); }
  }

  $('hint').addEventListener('click', hint);
  $('menu').addEventListener('click', function () { state.over = true; mtitle.textContent = 'Bible Words'; mtext.textContent = 'Choose a word set. Five words each. Guess with the letter buttons or your keyboard.'; showMenu(); });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (/^[a-zA-Z]$/.test(e.key) && msg.hidden) { guess(e.key.toUpperCase()); }
  });
  $('wordtotal').textContent = String(ROUNDS);
  buildKeys(); buildRainbow(); drawRainbow();
  $('hint').disabled = true;
  showMenu();
})();
