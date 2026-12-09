/* Remember the Order - game. Copyright (c) 2026 Kadlec IT Services. MIT License (see LICENSE).
   Look at the order, then tap the pictures in the same order. No timer, no lives, no storage, no network. Classic script. */
(function () {
  'use strict';
  var L = window.KadlecOrderLogic, ICONS = window.KadlecOrderIcons, NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  var placesEl = $('places'), trayEl = $('tray'), statusEl = $('status'), infoEl = $('info'), levelsEl = $('levels'), modesEl = $('modes');
  var readyBtn = $('ready'), peekBtn = $('peek'), againBtn = $('again'), nextBtn = $('next'), soundBtn = $('sound'), verseEl = $('verse'), cardEl = $('card');
  var state = { mode: 'creation', level: 1, seq: [], tray: [], pos: 0, phase: 'study', wrong: 0, done: false, sound: false };
  var audio = null, items = {};

  var MODE_TEXT = {
    creation: { study: 'Here are the days of Creation in order. Look at them, then press \u201CI\u2019m ready\u201D.', verse: 'Read Genesis 1 (KJV).', note: 'Six days of Creation and a day of rest.' },
    ark: { study: 'These animals walked onto the ark in this order. Look at them, then press \u201CI\u2019m ready\u201D.', verse: 'Read Genesis 7:9 (KJV).', note: 'The animals came to Noah two by two.' }
  };

  function el(tag, attrs, text) { var e = document.createElement(tag), k; if (attrs) { for (k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) { e.setAttribute(k, attrs[k]); } } } if (text !== undefined) { e.textContent = text; } return e; }
  function icon(def, size) {
    var svg = document.createElementNS(NS, 'svg'), i, node, k, shape;
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('width', size); svg.setAttribute('height', size); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    for (i = 0; i < def.length; i++) {
      shape = def[i]; node = document.createElementNS(NS, shape[0]);
      for (k in shape[1]) { if (Object.prototype.hasOwnProperty.call(shape[1], k)) { node.setAttribute(k, String(shape[1][k])); } }
      svg.appendChild(node);
    }
    return svg;
  }
  function say(t) { statusEl.textContent = t; }
  function modeDef() { return L.modeById(state.mode); }
  function pool() { return state.mode === 'creation' ? ICONS.DAYS : ICONS.ANIMALS; }
  function ids() { var out = [], p = pool(), i; for (i = 0; i < p.length; i++) { out.push(p[i].id); } return out; }
  function labelFor(id) { var it = items[id]; return state.mode === 'creation' ? 'Day ' + it.day + ': ' + it.name : it.name; }

  /* ---------- sound (optional, off by default; the audio object is only made after the player turns sound on) ---------- */
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  function tone(freq, start, dur, vol) {
    if (!audio) { return; }
    try {
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + start;
      o.type = 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* sound is optional */ }
  }
  function setSound(on) {
    if (on && !audio) {
      try { var C = window.AudioContext || window.webkitAudioContext; audio = new C(); if (audio.resume) { audio.resume(); } } catch (e) { audio = null; say('Sound is not available here, so the game stays quiet.'); on = false; }
    }
    state.sound = !!on && !!audio; soundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false'); soundBtn.textContent = state.sound ? 'Sound: on' : 'Sound: off';
    if (state.sound) { tone(SCALE[2], 0, 0.25, 0.04); }
  }

  /* ---------- drawing ---------- */
  function drawPlaces() {
    var i, place, id, wrap;
    placesEl.textContent = '';
    for (i = 0; i < state.seq.length; i++) {
      id = state.seq[i]; place = el('li', { 'class': 'place' });
      place.appendChild(el('span', { 'class': 'num' }, String(i + 1)));
      wrap = el('span', { 'class': 'pic' });
      if (state.phase === 'study' || i < state.pos) { wrap.appendChild(icon(items[id].icon, 64)); place.classList.add('filled'); place.appendChild(wrap); place.appendChild(el('span', { 'class': 'cap' }, labelFor(id))); }
      else { wrap.appendChild(el('span', { 'class': 'q', 'aria-hidden': 'true' }, '?')); place.appendChild(wrap); place.appendChild(el('span', { 'class': 'cap' }, i === state.pos && state.phase === 'recall' ? 'Next' : '\u00A0')); }
      if (state.phase === 'recall' && i === state.pos) { place.classList.add('current'); }
      if (i < state.pos) { place.classList.add('right'); }
      placesEl.appendChild(place);
    }
  }
  function drawTray() {
    var i, id, b;
    trayEl.textContent = '';
    for (i = 0; i < state.tray.length; i++) {
      id = state.tray[i]; b = el('button', { type: 'button', 'class': 'tile', 'data-id': id, 'aria-label': items[id].name });
      b.appendChild(icon(items[id].icon, 72)); b.appendChild(el('span', { 'class': 'tname' }, items[id].name));
      if (isPlaced(id)) { b.disabled = true; b.classList.add('used'); }
      trayEl.appendChild(b);
    }
    trayEl.hidden = state.phase !== 'recall' || state.done;
  }
  function isPlaced(id) { var i; for (i = 0; i < state.pos; i++) { if (state.seq[i] === id) { return true; } } return false; }
  function drawLevels() {
    var i, b, m = modeDef();
    levelsEl.textContent = '';
    for (i = 1; i <= m.levels; i++) {
      b = el('button', { type: 'button', 'class': 'btn lvl', 'data-level': String(i), 'aria-pressed': i === state.level ? 'true' : 'false', 'aria-label': 'Level ' + i + ', remember ' + L.lengthFor(i) }, String(i));
      levelsEl.appendChild(b);
    }
    Array.prototype.forEach.call(modesEl.querySelectorAll('button'), function (b2) { b2.setAttribute('aria-pressed', b2.getAttribute('data-mode') === state.mode ? 'true' : 'false'); });
  }
  function render() {
    var m = modeDef();
    infoEl.textContent = m.title + ' \u2014 Level ' + state.level + ' of ' + m.levels + ': remember ' + state.seq.length + '.';
    drawLevels(); drawPlaces(); drawTray();
    readyBtn.hidden = state.phase !== 'study'; peekBtn.hidden = state.phase !== 'recall' || state.done; againBtn.hidden = false;
    nextBtn.hidden = !state.done; nextBtn.textContent = state.level >= m.levels ? 'Play again from level 1' : 'Next level';
    verseEl.textContent = MODE_TEXT[state.mode].note + ' ' + MODE_TEXT[state.mode].verse;
    cardEl.setAttribute('data-mode', state.mode);
  }
  function focusFirstTile() { var t = trayEl.querySelector('.tile:not(:disabled)'); if (t) { t.focus(); } }

  /* ---------- play ---------- */
  function begin(keepSeq) {
    var m = modeDef();
    if (!keepSeq) { state.seq = L.makeSequence(m, state.level, ids()); state.tray = L.makeTray(state.seq); }
    state.pos = 0; state.wrong = 0; state.done = false; state.phase = 'study';
    say(MODE_TEXT[state.mode].study); render();
  }
  function setMode(id) { state.mode = id; state.level = 1; items = {}; pool().forEach(function (it) { items[it.id] = it; }); begin(false); }
  function setLevel(n) { state.level = n; begin(false); readyBtn.focus(); }
  function ready() { if (state.phase !== 'study') { return; } state.phase = 'recall'; state.pos = 0; state.wrong = 0; say('Tap the pictures in the same order. Start with number 1.'); render(); focusFirstTile(); }
  function peek() { if (state.phase !== 'recall' || state.done) { return; } begin(true); readyBtn.focus(); }
  function tap(id) {
    var n, m = modeDef();
    if (state.phase !== 'recall' || state.done || isPlaced(id)) { return false; }
    if (L.check(state.seq, state.pos, id)) {
      tone(SCALE[Math.min(state.pos, SCALE.length - 1)], 0, 0.3, 0.05);
      state.pos++; state.wrong = 0; n = state.seq.length;
      if (state.pos >= n) {
        state.done = true; render();
        tone(SCALE[0], 0, 0.3, 0.04); tone(SCALE[2], 0.15, 0.3, 0.04); tone(SCALE[3], 0.3, 0.5, 0.04);
        say(state.level >= m.levels ? 'Well done! You remembered all ' + n + ' in order, and you have finished every level!' : 'Well done! You remembered all ' + n + ' in order.');
        nextBtn.focus();
      } else {
        say('Yes! ' + state.pos + ' of ' + n + '. Now number ' + (state.pos + 1) + '.'); render(); focusFirstTile();
      }
      return true;
    }
    state.wrong++; tone(220, 0, 0.25, 0.04);
    say(state.wrong >= 2 ? 'Oops, not quite. Try again! You can also press \u201CLook again\u201D to see the order.' : 'Oops, not quite. Try again!');
    var cur = placesEl.querySelector('.place.current'); if (cur) { cur.classList.remove('wiggle'); void cur.offsetWidth; cur.classList.add('wiggle'); }
    return false;
  }
  function next() {
    var m = modeDef();
    if (!state.done) { return; }
    state.level = state.level >= m.levels ? 1 : state.level + 1; begin(false); readyBtn.focus();
  }

  /* ---------- events ---------- */
  trayEl.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.tile') : null; if (b && !b.disabled) { tap(b.getAttribute('data-id')); } });
  trayEl.addEventListener('keydown', function (e) {
    var list = Array.prototype.slice.call(trayEl.querySelectorAll('.tile:not(:disabled)')), i = list.indexOf(document.activeElement), d = 0;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { d = 1; } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { d = -1; } else { return; }
    if (i < 0 || !list.length) { return; }
    e.preventDefault(); list[(i + d + list.length) % list.length].focus();
  });
  levelsEl.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.lvl') : null; if (b) { setLevel(parseInt(b.getAttribute('data-level'), 10)); } });
  modesEl.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b) { setMode(b.getAttribute('data-mode')); readyBtn.focus(); } });
  readyBtn.addEventListener('click', ready); peekBtn.addEventListener('click', peek); nextBtn.addEventListener('click', next);
  againBtn.addEventListener('click', function () { begin(false); readyBtn.focus(); });
  soundBtn.addEventListener('click', function () { setSound(!state.sound); });
  document.addEventListener('animationend', function (e) { if (e.target && e.target.classList) { e.target.classList.remove('wiggle'); } });

  setMode('creation');
}());
