/* Let There Be Light - original Kadlec Arcade game (a lamp-toggle puzzle). MIT (c) 2026 Kadlec IT Services.
 * Tap a lamp: it and its four neighbours flip. Light every lamp. Every board is solvable (it is made by tapping from the solved board). */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, N = 5, CELL = 66, BX = 36, BY = 35, PRESSES = [3, 5, 7];
  function flip(b, i) { var r = Math.floor(i / N), c = i % N; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var rr = r + o[0], cc = c + o[1]; if (rr >= 0 && rr < N && cc >= 0 && cc < N) { b[rr * N + cc] = !b[rr * N + cc]; } }); }
  function allOn(b) { return b.every(function (x) { return x; }); }
  function newPuzzle(s) {
    var b, picks;
    do { b = []; for (var i = 0; i < N * N; i++) { b.push(true); } picks = []; while (picks.length < PRESSES[s.round]) { var p = Math.floor(Math.random() * N * N); if (picks.indexOf(p) < 0) { picks.push(p); } } picks.forEach(function (p) { flip(b, p); }); } while (allOn(b));
    s.b = b; s.moves = 0; s.cur = 12; s.msg = 0; s.glow = {}; s.par = PRESSES[s.round];
  }
  function reset() { var s = { round: 0, score: 0 }; newPuzzle(s); return s; }
  function press(s, i) {
    flip(s.b, i); s.moves++; s.glow[i] = 0.35;
    if (allOn(s.b)) { var pts = Math.max(20, 200 - 8 * s.moves); s.score += pts; s.last = pts; s.msg = 1.8; }
  }
  function update(s, dt, inp) {
    if (s.msg > 0) { s.msg -= dt; if (s.msg <= 0) { s.round++; if (s.round >= 3) { KL.finish(s.score); return; } newPuzzle(s); } return; }
    Object.keys(s.glow).forEach(function (k) { s.glow[k] -= dt; if (s.glow[k] <= 0) { delete s.glow[k]; } });
    inp.taps.forEach(function (t) { if (t.key) { return; } var c = Math.floor((t.x - BX) / CELL), r = Math.floor((t.y - BY) / CELL); if (c >= 0 && c < N && r >= 0 && r < N) { s.cur = r * N + c; press(s, s.cur); } });
    var k = inp.keys, mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N };
    Object.keys(mv).forEach(function (a) { if (k[a] && !s['h' + a]) { s['h' + a] = true; var n = s.cur + mv[a], col = s.cur % N; if (n >= 0 && n < N * N && !(a === 'ArrowLeft' && col === 0) && !(a === 'ArrowRight' && col === N - 1)) { s.cur = n; } } if (!k[a]) { s['h' + a] = false; } });
    if ((k[' '] || k.Enter) && !s.hs) { s.hs = true; press(s, s.cur); } if (!(k[' '] || k.Enter)) { s.hs = false; }
  }
  function draw(s, c, d) {
    d.sky(); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(BX - 6, BY - 6, CELL * N + 12, CELL * N + 12);
    for (var i = 0; i < N * N; i++) {
      var x = BX + (i % N) * CELL, y = BY + Math.floor(i / N) * CELL, on = s.b[i], cx = x + CELL / 2, cy = y + CELL / 2;
      d.img(on ? 'on' : 'off', cx, cy, CELL - 6, CELL - 6, function () { c.fillStyle = on ? '#ffd23f' : '#3b4252'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, CELL / 2 - 5, 0, 6.2832); c.fill(); c.stroke(); });
      if (on) { c.fillStyle = 'rgba(255,214,64,.55)'; c.beginPath(); c.arc(cx, cy, CELL / 2 - 1, 0, 6.2832); c.fill(); } else { c.fillStyle = 'rgba(10,12,40,.55)'; c.fillRect(cx - CELL / 2 + 3, cy - CELL / 2 + 3, CELL - 6, CELL - 6); }
      if (s.glow[i]) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, CELL / 2 - 2, 0, 6.2832); c.stroke(); }
      if (i === s.cur) { c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.setLineDash([6, 5]); c.strokeRect(x + 2, y + 2, CELL - 4, CELL - 4); c.setLineDash([]); }
    }
    d.text(KG.t('puzzleN', 'Puzzle') + ' ' + (s.round + 1) + '/3', 520, 70, 24, '#fff');
    d.text(KG.t('moves', 'Moves') + ': ' + s.moves, 520, 110, 24, '#fff');
    d.text(KG.t('goalLine', 'Light every lamp!'), 520, 170, 20, '#ffd23f');
    d.text(KG.t('hintLine', 'Each tap flips a plus shape.'), 520, 205, 16, '#fff');
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 150, W, 100); d.text(KG.t('lit', 'All lit up!') + ' +' + s.last, W / 2, 200, 38, '#ffd23f'); }
  }
  KL.run({ width: W, height: H, name: 'Let There Be Light', how: 'Tap a lamp to flip it and the lamps above, below and beside it. Make every lamp glow. Fewer taps score more! Arrow keys move and Space taps.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: (s.round + 1) + '/3' }; } });
}());
