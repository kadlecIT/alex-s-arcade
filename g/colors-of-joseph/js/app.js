/*
 * Colors of Joseph: a Simon-style memory game.
 * Based on Simon-Says by Gaurav Jadhav (MIT), https://github.com/GgauravJ05/Simon-Says (commit fb7b9eb).
 * Changes by Kadlec IT Services: tap/click/Start button start, all four colors in the pick (the original never picked
 * the 4th color), the whole sequence is replayed each level, tones via Web Audio (no sound files), keyboard keys 1-4,
 * skins, score hook, no inline styles.
 */
(function () {
  'use strict';
  var gameSeq = [], userSeq = [];
  var btns = ['red', 'yellow', 'green', 'purple'];
  var started = false, accepting = false, level = 0, best = 0, soundOn = true, actx = null, timers = [];
  var TONES = { red: 262, yellow: 330, green: 392, purple: 523 };
  function $(id) { return document.getElementById(id); }
  function T(k) { return KG.t(k, k); }

  function later(fn, ms) { timers.push(window.setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(window.clearTimeout); timers = []; }

  function tone(color) {
    if (!soundOn) { return; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { return; }
      if (!actx) { actx = new AC(); }
      if (actx.state === 'suspended') { actx.resume(); }
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = 'triangle'; o.frequency.value = TONES[color];
      g.gain.setValueAtTime(0.0001, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.3);
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 0.32);
    } catch (e) { /* no audio */ }
  }

  function flash(btn, cls, color) {
    btn.classList.add(cls);
    tone(color);
    later(function () { btn.classList.remove(cls); }, 300);
  }
  function setPads(enabled) { btns.forEach(function (c) { $(c).disabled = !enabled; }); accepting = enabled; }
  function status(t) { $('status').textContent = t; }
  function refresh() { $('lvl').textContent = level; $('best').textContent = best; }

  function playback() {
    setPads(false);
    status(T('watch'));
    gameSeq.forEach(function (c, i) {
      later(function () { flash($(c), 'flash', c); }, 600 + i * 650);
    });
    later(function () { status(T('turn')); setPads(true); }, 600 + gameSeq.length * 650);
  }

  function levelUp() {
    userSeq = [];
    level++;
    refresh();
    gameSeq.push(btns[Math.floor(Math.random() * btns.length)]);
    playback();
  }

  function checkAns(idx) {
    if (userSeq[idx] === gameSeq[idx]) {
      KG.score(level - 1 + (userSeq.length === gameSeq.length ? 1 : 0));
      if (userSeq.length === gameSeq.length) {
        setPads(false);
        status(T('win'));
        later(levelUp, 1000);
      }
    } else {
      var done = level - 1;
      if (done > best) { best = done; KG.store.set('best', best); }
      status(T('over').replace('%n', done));
      document.body.classList.add('wrong');
      later(function () { document.body.classList.remove('wrong'); }, 150);
      setPads(false);
      started = false;
      gameSeq = []; userSeq = []; level = 0;
      $('go').hidden = false; $('go').textContent = T('again');
      refresh();
      $('lvl').textContent = done;
      KG.gameover(done);
    }
  }

  function press(color) {
    if (!accepting) { return; }
    flash($(color), 'userflash', color);
    userSeq.push(color);
    checkAns(userSeq.length - 1);
  }

  function start() {
    if (started) { return; }
    started = true;
    clearTimers();
    $('go').hidden = true;
    level = 0; gameSeq = []; userSeq = [];
    levelUp();
  }

  function init() {
    document.title = T('title');
    $('title').textContent = T('title');
    $('l-level').textContent = T('level');
    status(T('idle'));
    $('go').textContent = T('start');
    btns.forEach(function (c) {
      var b = $(c);
      b.setAttribute('aria-label', T(c) + ' pad, key ' + (btns.indexOf(c) + 1));
      b.addEventListener('pointerdown', function (e) { if (accepting) { e.preventDefault(); press(c); } });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(c); } });
    });
    setPads(false);
    $('go').addEventListener('click', start);
    $('snd').addEventListener('click', function () {
      soundOn = !soundOn; this.setAttribute('aria-pressed', String(soundOn)); this.textContent = 'Sound: ' + (soundOn ? 'on' : 'off');
    });
    document.addEventListener('keydown', function (e) {
      var i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i >= 0) { press(btns[i]); return; }
      if (!started && e.target.tagName !== 'BUTTON') { start(); }
    });
    var b0 = KG.store.get('best'); if (b0) { best = Number(b0) || 0; }
    refresh();
  }
  KG.ready(init);
}());
