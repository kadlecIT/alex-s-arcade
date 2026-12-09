/* Quiz Time - GPL-3.0-or-later - Kadlec IT Services. Ten-question multiple-choice quiz. No network, no storage. */
(function () {
  'use strict';
  var SLUG = 'quiz-time', ROUNDS = 10;
  var TOPICS = [['mixed', 'Mixed'], ['bible', 'Bible'], ['verses', 'Bible Verses'], ['nature', 'Nature and Science'], ['usa', 'USA and World'], ['math', 'Math'], ['fun', 'Words and Fun']];
  var NAMES = { bible: 'Bible', verses: 'Bible Verses', nature: 'Nature and Science', usa: 'USA and World', math: 'Math', fun: 'Words and Fun' };
  var $ = function (id) { return document.getElementById(id); };
  var answersEl = $('answers'), msg = $('msg'), nextBtn = $('next'), fb = $('fb');
  var used = {};
  var state = { list: [], idx: 0, score: 0, streak: 0, right: 0, best: 0, current: null, answered: true, over: true, topic: 'mixed' };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function send(type, score) { try { if (window.parent !== window) { window.parent.postMessage({ type: type, slug: SLUG, score: score }, '*'); } } catch (e) { /* no parent */ } }

  // Alex's Arcade grade levels: each question has a level band (bands.js): 1 = K-2, 2 = grades 3-5, 3 = grades 6-8. The player's level picks the band.
  // No level chosen = every question, as before.
  var GRADE = window.AA ? window.AA.grade() : -1;
  if (window.AA) { window.AA.onChange(function (g) { GRADE = g; }); }
  function bandOf(g) { return g < 0 ? 0 : (g <= 2 ? 1 : (g <= 5 ? 2 : 3)); }
  function qBand(i) { var c = window.QBANDS ? window.QBANDS.charAt(i) : ''; return c === '1' || c === '2' || c === '3' ? +c : 2; }
  function nearest(b) { return b === 1 ? [1, 2, 3] : (b === 3 ? [3, 2, 1] : [2, 1, 3]); }
  function pickQuestions(topic) {
    var pool = window.QUESTIONS.map(function (q, i) { return { q: q, i: i }; }).filter(function (o) { return topic === 'mixed' || o.q[0] === topic; });
    var band = bandOf(GRADE), picked = [], fresh;
    if (!band) {
      fresh = pool.filter(function (o) { return !used[o.i]; });
      if (fresh.length < ROUNDS) { pool.forEach(function (o) { delete used[o.i]; }); fresh = pool.slice(); }
      picked = shuffle(fresh).slice(0, ROUNDS);
    } else {
      var mine = pool.filter(function (o) { return qBand(o.i) === band; });
      if (mine.length >= ROUNDS) {
        fresh = mine.filter(function (o) { return !used[o.i]; });
        if (fresh.length < ROUNDS) { mine.forEach(function (o) { delete used[o.i]; }); fresh = mine.slice(); }
        picked = shuffle(fresh).slice(0, ROUNDS);
      } else {
        // Not enough in this band for this topic (for example Bible Verses at K-2): fill with the nearest other bands.
        nearest(band).forEach(function (b) {
          if (picked.length >= ROUNDS) { return; }
          picked = picked.concat(shuffle(pool.filter(function (o) { return qBand(o.i) === b; })).slice(0, ROUNDS - picked.length));
        });
      }
    }
    picked.forEach(function (o) { used[o.i] = true; });
    return picked.map(function (o) { return o.q; });
  }

  function showMenu(title, text) {
    $('mtitle').textContent = title; $('mtext').textContent = text; msg.hidden = false;
    var first = $('cats').querySelector('button'); if (first) { first.focus(); }
  }
  function buildCats() {
    var cats = $('cats'); cats.textContent = '';
    TOPICS.forEach(function (t) {
      var b = el('button', 'pill' + (t[0] === 'mixed' ? ' big' : ''), t[1]); b.type = 'button';
      if (t[0] === 'mixed') { b.classList.add('wide'); }
      b.addEventListener('click', function () { start(t[0]); });
      cats.appendChild(b);
    });
  }

  function start(topic) {
    state.topic = topic; state.list = pickQuestions(topic); state.idx = 0; state.score = 0; state.streak = 0; state.right = 0; state.best = 0; state.over = false;
    $('score').textContent = '0'; $('streak').textContent = '0'; $('qtotal').textContent = String(state.list.length);
    msg.hidden = true; ask();
  }

  function ask() {
    var q = state.list[state.idx]; state.current = q; state.answered = false;
    $('qno').textContent = String(state.idx + 1);
    $('qcat').textContent = NAMES[q[0]];
    $('qtext').textContent = q[1];
    fb.textContent = 'Pick an answer.'; nextBtn.hidden = true;
    answersEl.textContent = '';
    var opts = shuffle(q.slice(2).map(function (t, i) { return { t: t, ok: i === 0 }; }));
    opts.forEach(function (o, i) {
      var b = el('button', 'ans'); b.type = 'button'; b.setAttribute('data-ok', o.ok ? '1' : '0');
      b.appendChild(el('span', 'lt', 'ABCD'.charAt(i)));
      b.appendChild(el('span', 'tx', o.t));
      b.addEventListener('click', function () { choose(b); });
      answersEl.appendChild(b);
    });
  }

  function choose(btn) {
    if (state.answered || state.over) { return; }
    state.answered = true;
    var ok = btn.getAttribute('data-ok') === '1';
    if (window.AA) { window.AA.answer(ok); }
    Array.prototype.forEach.call(answersEl.children, function (b) {
      b.disabled = true;
      if (b.getAttribute('data-ok') === '1') { b.classList.add('right'); }
    });
    if (ok) {
      state.streak++; state.right++; if (state.streak > state.best) { state.best = state.streak; }
      var pts = 10 + Math.min(state.streak - 1, 5) * 2;
      state.score += pts;
      fb.textContent = 'Correct! +' + pts + ' points' + (state.streak > 1 ? ' (streak ' + state.streak + ')' : '');
      send('kg-score', state.score);
    } else {
      btn.classList.add('wrong'); state.streak = 0;
      fb.textContent = 'Not this time. The right answer is highlighted.';
    }
    $('score').textContent = String(state.score); $('streak').textContent = String(state.streak);
    nextBtn.textContent = state.idx + 1 >= state.list.length ? 'See my score' : 'Next';
    nextBtn.hidden = false; nextBtn.focus();
  }

  function next() {
    if (!state.answered || state.over) { return; }
    state.idx++;
    if (state.idx >= state.list.length) { finish(); } else { ask(); }
  }
  function finish() {
    state.over = true;
    var n = state.list.length, r = state.right;
    var line = r === n ? 'A perfect score!' : r >= n * 0.7 ? 'Great job!' : r >= n * 0.4 ? 'Nice work!' : 'Good try! You learned something new.';
    send('kg-gameover', state.score);
    showMenu(line, 'You got ' + r + ' of ' + n + ' right and scored ' + state.score + ' points. Best streak: ' + state.best + '. Pick a topic to play again!');
  }

  nextBtn.addEventListener('click', next);
  $('menu').addEventListener('click', function () { state.over = true; showMenu('Quiz Time', 'Pick a topic for ten new questions.'); });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || msg.hidden === false) { return; }
    var k = e.key;
    var idx = '1234'.indexOf(k);
    if (idx < 0 && k.length === 1) { idx = 'abcd'.indexOf(k.toLowerCase()); }
    if (idx >= 0 && !state.answered) { var b = answersEl.children[idx]; if (b) { e.preventDefault(); choose(b); } return; }
    if (state.answered && (k === 'Enter' || k === ' ') && !nextBtn.hidden && document.activeElement !== nextBtn) { e.preventDefault(); next(); }
  });

  if (window.__kgTestHook) { window.__QT = { get GRADE() { return GRADE; }, pickQuestions: pickQuestions, qBand: qBand, bandOf: bandOf }; }
  buildCats(); showMenu('Quiz Time', 'Ten questions. Pick a topic! Press 1 to 4 or A to D to answer.');
})();
