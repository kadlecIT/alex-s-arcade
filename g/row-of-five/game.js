/* Row of Five - original Kadlec Arcade game. MIT (c) 2026 Kadlec IT Services. Make five in a row on a 9 by 9 board against a computer that starts out easy. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, N = 9, CELL = 38, BX = 149, BY = 48, ME = 1, AI = 2, P_BEST = [0.3, 0.6, 0.9], DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
  var keyq = [], listening = false;
  function at(b, x, y) { return x >= 0 && y >= 0 && x < N && y < N ? b[y * N + x] : -1; }
  function runLen(b, x, y, dx, dy, who) { var n = 0; while (at(b, x + dx * (n + 1), y + dy * (n + 1)) === who) { n++; } return n; }
  function winner(b) {
    for (var y = 0; y < N; y++) { for (var x = 0; x < N; x++) { var who = b[y * N + x]; if (!who) { continue; }
      for (var d = 0; d < 4; d++) { var dx = DIRS[d][0], dy = DIRS[d][1]; if (at(b, x - dx, y - dy) === who) { continue; } if (runLen(b, x, y, dx, dy, who) >= 4) { return { who: who, from: [x, y], to: [x + dx * 4, y + dy * 4] }; } } } }
    return null;
  }
  function full(b) { return b.indexOf(0) < 0; }
  function lineValue(b, x, y, who) { // value of putting `who` on empty (x,y)
    var total = 0;
    for (var d = 0; d < 4; d++) {
      var dx = DIRS[d][0], dy = DIRS[d][1], f = runLen(b, x, y, dx, dy, who), g = runLen(b, x, y, -dx, -dy, who), len = f + g + 1;
      var open = (at(b, x + dx * (f + 1), y + dy * (f + 1)) === 0 ? 1 : 0) + (at(b, x - dx * (g + 1), y - dy * (g + 1)) === 0 ? 1 : 0);
      if (len >= 5) { total += 100000; } else if (len === 4) { total += open === 2 ? 5000 : (open === 1 ? 800 : 0); } else if (len === 3) { total += open === 2 ? 300 : (open === 1 ? 40 : 0); } else if (len === 2) { total += open === 2 ? 20 : (open === 1 ? 4 : 0); } else { total += 1; }
    }
    return total;
  }
  function near(b, i) { var x = i % N, y = Math.floor(i / N); for (var dy = -1; dy <= 1; dy++) { for (var dx = -1; dx <= 1; dx++) { if (at(b, x + dx, y + dy) > 0) { return true; } } } return false; }
  function aiMove(b, p) {
    var free = [], i, anyStone = false; for (i = 0; i < N * N; i++) { if (b[i]) { anyStone = true; } else { free.push(i); } }
    if (!anyStone) { return 4 * N + 4; }
    if (Math.random() > p) { var nb = free.filter(function (q) { return near(b, q); }); var pool = nb.length ? nb : free; return pool[Math.floor(Math.random() * pool.length)]; }
    var best = -1, bests = [];
    free.forEach(function (q) { var x = q % N, y = Math.floor(q / N), v = lineValue(b, x, y, AI) * 1.05 + lineValue(b, x, y, ME); if (v > best) { best = v; bests = [q]; } else if (v === best) { bests.push(q); } });
    return bests[Math.floor(Math.random() * bests.length)];
  }
  function newGame(s) { s.b = []; for (var i = 0; i < N * N; i++) { s.b.push(0); } s.turn = s.round % 2 === 0 ? ME : AI; s.wait = 0.5; s.end = 0; s.line = null; s.msg = ''; s.cx = 4; s.cy = 4; s.last = -1; }
  function reset() { keyq.length = 0; var s = { round: 0, score: 0 }; newGame(s); return s; }
  function finishRound(s, r) {
    var pts = r === 'me' ? 100 : (r === 'draw' ? 40 : 10); s.score += pts; s.end = 1.8;
    s.msg = (r === 'me' ? KG.t('mine', 'Five in a row! You got it.') : (r === 'draw' ? KG.t('draw', 'A draw. Nicely played.') : KG.t('theirs', 'The computer made five in a row.'))) + ' +' + pts;
  }
  function place(s, i, who) {
    s.b[i] = who; s.last = i; var w = winner(s.b);
    if (w) { s.line = w; finishRound(s, w.who === ME ? 'me' : 'ai'); } else if (full(s.b)) { finishRound(s, 'draw'); } else { s.turn = who === ME ? AI : ME; s.wait = 0.55; }
  }
  function update(s, dt, inp) {
    if (s.end > 0) { s.end -= dt; if (s.end <= 0) { s.round++; if (s.round >= 3) { KL.finish(s.score); return; } newGame(s); } inp.taps.length = 0; keyq.length = 0; return; }
    if (s.turn === AI) { s.wait -= dt; if (s.wait <= 0) { place(s, aiMove(s.b, P_BEST[s.round]), AI); } inp.taps.length = 0; keyq.length = 0; return; }
    var pick = -1;
    inp.taps.forEach(function (t) { if (t.key) { return; } var c = Math.floor((t.x - BX) / CELL), r = Math.floor((t.y - BY) / CELL); if (c >= 0 && c < N && r >= 0 && r < N) { pick = r * N + c; s.cx = c; s.cy = r; } });
    keyq.splice(0).forEach(function (k) {
      if (k === 'ArrowLeft') { s.cx = Math.max(0, s.cx - 1); } else if (k === 'ArrowRight') { s.cx = Math.min(N - 1, s.cx + 1); } else if (k === 'ArrowUp') { s.cy = Math.max(0, s.cy - 1); } else if (k === 'ArrowDown') { s.cy = Math.min(N - 1, s.cy + 1); } else if (k === ' ' || k === 'Enter') { pick = s.cy * N + s.cx; }
    });
    if (pick >= 0 && !s.b[pick]) { place(s, pick, ME); }
  }
  function mark(c, d, who, cx, cy, size) {
    if (who === ME) { d.img('dove', cx, cy, size, 0, function () { c.fillStyle = '#0b5fa5'; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy - 14); c.lineTo(cx + 14, cy); c.lineTo(cx, cy + 14); c.lineTo(cx - 14, cy); c.closePath(); c.fill(); c.stroke(); }); }
    else { d.img('olive', cx, cy, size, 0, function () { c.strokeStyle = '#d1495b'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 12, 0, 6.2832); c.stroke(); }); }
  }
  function draw(s, c, d) {
    d.sky(); c.fillStyle = 'rgba(255,255,255,.88)'; c.fillRect(BX - 6, BY - 6, CELL * N + 12, CELL * N + 12);
    c.strokeStyle = '#0b2545'; c.lineWidth = 2; c.beginPath();
    for (var i = 0; i <= N; i++) { c.moveTo(BX + i * CELL, BY); c.lineTo(BX + i * CELL, BY + N * CELL); c.moveTo(BX, BY + i * CELL); c.lineTo(BX + N * CELL, BY + i * CELL); } c.stroke();
    if (s.turn === ME && s.end <= 0) { c.strokeStyle = '#f59e0b'; c.lineWidth = 4; c.strokeRect(BX + s.cx * CELL + 2, BY + s.cy * CELL + 2, CELL - 4, CELL - 4); }
    for (var k = 0; k < N * N; k++) { if (s.b[k]) { mark(c, d, s.b[k], BX + (k % N) * CELL + CELL / 2, BY + Math.floor(k / N) * CELL + CELL / 2, 32); } }
    if (s.last >= 0 && s.end <= 0) { c.strokeStyle = 'rgba(245,158,11,.9)'; c.lineWidth = 2; c.strokeRect(BX + (s.last % N) * CELL + 4, BY + Math.floor(s.last / N) * CELL + 4, CELL - 8, CELL - 8); }
    if (s.line) { var a = s.line; c.strokeStyle = '#f59e0b'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(BX + a.from[0] * CELL + CELL / 2, BY + a.from[1] * CELL + CELL / 2); c.lineTo(BX + a.to[0] * CELL + CELL / 2, BY + a.to[1] * CELL + CELL / 2); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, W, 40);
    d.text(s.end > 0 ? s.msg : (s.turn === ME ? KG.t('yourTurn', 'Your turn') : KG.t('theirTurn', 'Computer is thinking')), W / 2, 21, 22, '#fff');
    d.text(KG.t('extra', 'Game') + ' ' + (s.round + 1) + '/3', 60, 380, 18, '#fff');
  }
  if (!listening) { listening = true; window.addEventListener('keydown', function (e) { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].indexOf(e.key) >= 0) { keyq.push(e.key); } }); }
  KL.run({ width: W, height: H, name: 'Row of Five', how: 'Tap a square to place your mark. Be the first to make a row of five, across, down or corner to corner. Arrow keys move the highlight and Space places a mark. Three games, and the computer gets cleverer.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: s.round + 1 }; } });
  if (window.__kgTestHook) { window.__ROF = { N: N, CELL: CELL, BX: BX, BY: BY, winner: winner, aiMove: aiMove, P_BEST: P_BEST }; }
}());
