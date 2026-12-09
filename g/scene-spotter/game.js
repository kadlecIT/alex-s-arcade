/* Scene Spotter - game logic. Copyright (c) 2026 Kadlec IT Services. MIT License (see LICENSE).
   Two pictures, tap the differences. No timer, no score loss, no storage, no network. Classic script. */
(function () {
  'use strict';
  var S = window.KadlecSpotterScenes, SC = S.SCENES, W = S.W, H = S.H;
  var cL = document.getElementById('left'), cR = document.getElementById('right');
  var gL = cL.getContext('2d'), gR = cR.getContext('2d');
  var statusEl = document.getElementById('status'), progEl = document.getElementById('progress'), verseEl = document.getElementById('verse');
  var nextBtn = document.getElementById('next'), hintBtn = document.getElementById('hint');
  var state = { scene: 0, level: 'easy', found: [], cursor: { x: W / 2, y: H / 2 }, kb: false, hint: -1, done: false, misses: 0 };

  function $(id) { return document.getElementById(id); }
  function say(t) { statusEl.textContent = t; }
  function diffs() { return S.activeDiffs(SC[state.scene], state.level); }
  function foundCount() { var n = 0, i; for (i = 0; i < state.found.length; i++) { if (state.found[i]) { n++; } } return n; }

  function marker(g, d) {
    var rx = Math.min(d.rx || d.r, 70), ry = Math.min(d.ry || d.r, 50);
    g.save(); g.beginPath(); g.ellipse(d.x, d.y, rx, ry, 0, 0, Math.PI * 2); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    g.lineWidth = 3.5; g.strokeStyle = '#1f9d55'; g.stroke();
    g.beginPath(); g.moveTo(d.x - 9, d.y); g.lineTo(d.x - 2, d.y + 8); g.lineTo(d.x + 11, d.y - 9);
    g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#1f9d55'; g.stroke(); g.restore();
  }
  function hintRing(g, d) {
    var rx = Math.min((d.rx || d.r) + 6, 76), ry = Math.min((d.ry || d.r) + 6, 56);
    g.save(); g.beginPath(); g.ellipse(d.x, d.y, rx, ry, 0, 0, Math.PI * 2); g.setLineDash([9, 7]); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    g.lineWidth = 3.5; g.strokeStyle = '#ff8f00'; g.stroke(); g.restore();
  }
  function cursor(g) {
    var c = state.cursor; g.save(); g.beginPath(); g.arc(c.x, c.y, 16, 0, Math.PI * 2); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#14213D'; g.stroke();
    g.beginPath(); g.moveTo(c.x - 24, c.y); g.lineTo(c.x + 24, c.y); g.moveTo(c.x, c.y - 24); g.lineTo(c.x, c.y + 24); g.lineWidth = 3; g.stroke(); g.restore();
  }
  function paint(g, flagsArr) {
    var ds = diffs(), i;
    g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H);
    SC[state.scene].draw(g, flagsArr);
    for (i = 0; i < ds.length; i++) { if (state.found[i]) { marker(g, ds[i]); } }
    if (state.hint >= 0 && !state.found[state.hint]) { hintRing(g, ds[state.hint]); }
    if (state.kb) { cursor(g); }
  }
  function redraw() {
    var none = [false, false, false, false, false, false];
    paint(gL, none); paint(gR, S.flags(SC[state.scene], state.level));
    var n = diffs().length, f = foundCount();
    progEl.textContent = 'Found ' + f + ' of ' + n + (state.done ? ' \u2014 all done!' : '');
    nextBtn.hidden = !state.done;
  }
  function syncButtons() {
    var b = $('scenes').children, k;
    for (k = 0; k < b.length; k++) { b[k].setAttribute('aria-pressed', k === state.scene ? 'true' : 'false'); }
    $('lv-easy').setAttribute('aria-pressed', state.level === 'easy' ? 'true' : 'false');
    $('lv-medium').setAttribute('aria-pressed', state.level === 'medium' ? 'true' : 'false');
    verseEl.textContent = SC[state.scene].name + ' \u2014 ' + SC[state.scene].note + ' Read: ' + SC[state.scene].ref + ' (KJV)';
  }
  function start(sceneIdx, level) {
    var i, n;
    state.scene = sceneIdx; state.level = level; n = S.activeDiffs(SC[sceneIdx], level).length;
    state.found = []; for (i = 0; i < n; i++) { state.found.push(false); }
    state.hint = -1; state.done = false; state.misses = 0; state.cursor = { x: W / 2, y: H / 2 };
    syncButtons(); redraw();
    say('Find ' + n + ' differences between the two pictures. Tap a spot when you find one. Take your time.');
  }

  function choose(x, y) {
    if (state.done) { say('You found them all! Press Next picture, or pick another scene.'); return; }
    var i = S.pick(SC[state.scene], state.level, x, y, state.found), n = diffs().length;
    if (i === -2) { say('You already found that one. Keep looking!'); return; }
    if (i < 0) { state.misses++; say(state.misses % 3 === 0 ? 'Oops, not that one. Try the Hint button if you like.' : 'Oops, not quite. Try again!'); redraw(); return; }
    state.found[i] = true; if (state.hint === i) { state.hint = -1; }
    if (foundCount() === n) { state.done = true; say('Well done! You found all ' + n + ' differences!'); nextBtn.hidden = false; redraw(); nextBtn.focus(); return; }
    say('Yes! You found ' + diffs()[i].what + '. ' + (n - foundCount()) + ' to go.'); redraw();
  }
  function hint() {
    if (state.done) { say('You found everything already. Well done!'); return; }
    var i, ds = diffs(); for (i = 0; i < ds.length; i++) { if (!state.found[i]) { break; } }
    state.hint = i; say('Look inside the orange dashed circle in both pictures.'); redraw();
  }

  /* ---- input: pointer events on both panels, keyboard cursor ---- */
  function wire(cv) {
    var down = null;
    cv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    cv.addEventListener('pointercancel', function () { down = null; });
    cv.addEventListener('pointerup', function (e) {
      if (!down) { return; }
      var moved = Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y); down = null;
      if (moved > 14) { return; }
      var rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) * W / rc.width, y = (e.clientY - rc.top) * H / rc.height;
      state.kb = false; state.cursor = { x: x, y: y }; choose(x, y);
    });
    cv.addEventListener('keydown', function (e) {
      var k = e.key, c = state.cursor, step = e.shiftKey ? 48 : 16, used = true;
      if (k === 'ArrowLeft') { c.x = Math.max(0, c.x - step); } else if (k === 'ArrowRight') { c.x = Math.min(W, c.x + step); }
      else if (k === 'ArrowUp') { c.y = Math.max(0, c.y - step); } else if (k === 'ArrowDown') { c.y = Math.min(H, c.y + step); }
      else if (k === 'Enter' || k === ' ') { state.kb = true; choose(c.x, c.y); e.preventDefault(); return; }
      else if (k === 'h' || k === 'H') { hint(); }
      else { used = false; }
      if (used) { state.kb = true; e.preventDefault(); redraw(); }
    });
    cv.addEventListener('focus', function () { if (!state.kb) { return; } redraw(); });
  }
  wire(cL); wire(cR);

  /* ---- build the menu ---- */
  (function () {
    var box = $('scenes'), k;
    SC.forEach(function (s, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = s.name; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { start(i, state.level); }); box.appendChild(b);
    });
    $('lv-easy').addEventListener('click', function () { start(state.scene, 'easy'); });
    $('lv-medium').addEventListener('click', function () { start(state.scene, 'medium'); });
    hintBtn.addEventListener('click', hint);
    $('again').addEventListener('click', function () { start(state.scene, state.level); });
    nextBtn.addEventListener('click', function () { start((state.scene + 1) % SC.length, state.level); cL.focus(); });
    k = 0; start(0, 'easy');
  }());

}());
