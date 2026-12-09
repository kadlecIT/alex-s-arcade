/* Den Puzzle - original Kadlec Arcade game. MIT (c) 2026 Kadlec IT Services. Slide tiles into order, three puzzles per game. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, N = 3, CELL = 118, BX = 24, BY = 23, SHUF = [24, 36, 50];
  var KEYS = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7', 'i8'], CLASSIC = ['#e63946', '#f4a261', '#ffd23f', '#52b788', '#4cc9f0', '#7b2cbf', '#ef476f', '#118ab2'];
  function solvedBoard() { var b = []; for (var i = 0; i < N * N - 1; i++) { b.push(i + 1); } b.push(0); return b; }
  function neighbors(b) { var z = b.indexOf(0), r = Math.floor(z / N), c = z % N, o = []; if (r > 0) { o.push(z - N); } if (r < N - 1) { o.push(z + N); } if (c > 0) { o.push(z - 1); } if (c < N - 1) { o.push(z + 1); } return o; }
  function shuffled(n) {
    var b = solvedBoard(), prev = -1;
    for (var i = 0; i < n || isSolved(b); i++) { var z = b.indexOf(0), nb = neighbors(b).filter(function (x) { return x !== prev; }), m = nb[Math.floor(Math.random() * nb.length)]; b[z] = b[m]; b[m] = 0; prev = z; }
    return b;
  }
  function isSolved(b) { for (var i = 0; i < N * N - 1; i++) { if (b[i] !== i + 1) { return false; } } return true; }
  function newPuzzle(s) { s.board = shuffled(SHUF[s.round]); s.moves = 0; s.time = 0; s.pos = {}; s.board.forEach(function (v, i) { s.pos[v] = { x: (i % N) * CELL, y: Math.floor(i / N) * CELL }; }); s.msg = 0; }
  function reset() { var s = { round: 0, total: 0, pops: [] }; newPuzzle(s); return s; }
  function move(s, idx) {
    var z = s.board.indexOf(0); if (neighbors(s.board).indexOf(idx) < 0) { return; }
    s.board[z] = s.board[idx]; s.board[idx] = 0; s.moves++;
    if (isSolved(s.board)) { var pts = Math.max(20, 220 - s.moves * 3 - Math.floor(s.time)); s.total += pts; s.msg = 1.6; s.last = pts; }
  }
  function update(s, dt, inp) {
    if (s.msg > 0) { s.msg -= dt; if (s.msg <= 0) { s.round++; if (s.round >= 3) { KL.finish(s.total); return; } newPuzzle(s); } return; }
    s.time += dt; var k = inp.keys, z = s.board.indexOf(0), r = Math.floor(z / N), c = z % N;
    inp.taps.forEach(function (t) {
      if (t.key) { return; }
      var cc = Math.floor((t.x - BX) / CELL), rr = Math.floor((t.y - BY) / CELL); if (cc < 0 || rr < 0 || cc >= N || rr >= N) { return; }
      move(s, rr * N + cc);
    });
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(function (a) {
      if (k[a] && !s['h' + a]) { s['h' + a] = true; var zz = s.board.indexOf(0), r0 = Math.floor(zz / N), c0 = zz % N; if (a === 'ArrowLeft' && c0 < N - 1) { move(s, zz + 1); } if (a === 'ArrowRight' && c0 > 0) { move(s, zz - 1); } if (a === 'ArrowUp' && r0 < N - 1) { move(s, zz + N); } if (a === 'ArrowDown' && r0 > 0) { move(s, zz - N); } }
      if (!k[a]) { s['h' + a] = false; }
    });
    s.board.forEach(function (v, i) { var p = s.pos[v], tx = (i % N) * CELL, ty = Math.floor(i / N) * CELL; p.x += (tx - p.x) * Math.min(1, dt * 18); p.y += (ty - p.y) * Math.min(1, dt * 18); });
  }
  function tile(c, d, v, x, y, size) {
    var key = KEYS[v - 1];
    d.img('back', x + size / 2, y + size / 2, size - 6, size - 6, function () { c.fillStyle = CLASSIC[v - 1]; c.strokeStyle = '#0b2545'; c.lineWidth = 4; c.beginPath(); c.rect(x + 3, y + 3, size - 6, size - 6); c.fill(); c.stroke(); });
    if (d.has(key)) { d.img(key, x + size / 2, y + size / 2, size * 0.62, 0); }
    d.text(String(v), x + 14, y + 16, size > 80 ? 20 : 12, d.has(key) ? '#fff' : '#0b2545', 'center');
  }
  function draw(s, c, d) {
    d.sky(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(BX - 6, BY - 6, CELL * N + 12, CELL * N + 12);
    s.board.forEach(function (v) { if (v) { tile(c, d, v, BX + s.pos[v].x, BY + s.pos[v].y, CELL); } });
    d.text(KG.t('goal', 'Goal'), 530, 38, 22, '#fff'); var m = 52;
    for (var i = 1; i < N * N; i++) { tile(c, d, i, 454 + ((i - 1) % N) * m, 62 + Math.floor((i - 1) / N) * m, m); }
    d.text(KG.t('moves', 'Moves') + ': ' + s.moves, 530, 250, 22, '#fff'); d.text(KG.t('time', 'Time') + ': ' + Math.floor(s.time), 530, 282, 22, '#fff');
    d.text(KG.t('puzzleN', 'Puzzle') + ' ' + (s.round + 1) + '/3', 530, 320, 22, '#fff');
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 150, W, 100); d.text(KG.t('solved', 'Solved!') + ' +' + s.last, W / 2, 200, 40, '#ffd23f'); }
  }
  KL.run({ width: W, height: H, name: 'Den Puzzle', how: 'Tap a tile next to the empty space to slide it. Arrow keys slide the tile toward the arrow. Put the tiles in order. Fewer moves score more!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.total, extra: (s.round + 1) + '/3' }; } });
}());
