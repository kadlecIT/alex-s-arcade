/* Doves and Olives - original Kadlec Arcade game. MIT (c) 2026 Kadlec IT Services. Three-in-a-row against a computer that makes mistakes early on. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, CELL = 100, BX = 170, BY = 78, ME = 1, AI = 2, P_BEST = [0.3, 0.65, 0.9];
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function winner(b) { for (var i = 0; i < 8; i++) { var l = LINES[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) { return { who: b[l[0]], line: l }; } } return null; }
  function full(b) { return b.indexOf(0) < 0; }
  function minimax(b, turn) { // score from the computer's point of view
    var w = winner(b); if (w) { return w.who === AI ? 10 : -10; } if (full(b)) { return 0; }
    var best = turn === AI ? -99 : 99;
    for (var i = 0; i < 9; i++) { if (!b[i]) { b[i] = turn; var v = minimax(b, turn === AI ? ME : AI); b[i] = 0; best = turn === AI ? Math.max(best, v) : Math.min(best, v); } }
    return best;
  }
  function aiMove(b, p) {
    var free = []; for (var i = 0; i < 9; i++) { if (!b[i]) { free.push(i); } }
    if (Math.random() > p) { return free[Math.floor(Math.random() * free.length)]; }
    var bestV = -99, bests = [];
    free.forEach(function (m) { b[m] = AI; var v = minimax(b, ME); b[m] = 0; if (v > bestV) { bestV = v; bests = [m]; } else if (v === bestV) { bests.push(m); } });
    return bests[Math.floor(Math.random() * bests.length)];
  }
  function newGame(s) { s.b = [0, 0, 0, 0, 0, 0, 0, 0, 0]; s.turn = s.round % 2 === 0 ? ME : AI; s.wait = 0.5; s.end = 0; s.line = null; s.msg = ''; }
  function reset() { var s = { round: 0, score: 0 }; newGame(s); return s; }
  function finishRound(s, r) {
    var pts = r === 'me' ? 100 : (r === 'draw' ? 40 : 10); s.score += pts; s.end = 1.7;
    s.msg = (r === 'me' ? KG.t('mine', 'Three in a row! You got it.') : (r === 'draw' ? KG.t('draw', 'A draw. Nicely played.') : KG.t('theirs', 'The computer got three in a row.'))) + ' +' + pts;
  }
  function place(s, i, who) {
    s.b[i] = who; var w = winner(s.b);
    if (w) { s.line = w.line; finishRound(s, w.who === ME ? 'me' : 'ai'); } else if (full(s.b)) { finishRound(s, 'draw'); } else { s.turn = who === ME ? AI : ME; s.wait = 0.55; }
  }
  function update(s, dt, inp) {
    if (s.end > 0) { s.end -= dt; if (s.end <= 0) { s.round++; if (s.round >= 3) { KL.finish(s.score); return; } newGame(s); } return; }
    if (s.turn === AI) { s.wait -= dt; if (s.wait <= 0) { place(s, aiMove(s.b, P_BEST[s.round]), AI); } return; }
    var pick = -1;
    inp.taps.forEach(function (t) { if (t.key) { return; } var c = Math.floor((t.x - BX) / CELL), r = Math.floor((t.y - BY) / CELL); if (c >= 0 && c < 3 && r >= 0 && r < 3) { pick = r * 3 + c; } });
    for (var n = 1; n <= 9; n++) { if (inp.keys[String(n)] && !s['k' + n]) { s['k' + n] = true; pick = n - 1; } if (!inp.keys[String(n)]) { s['k' + n] = false; } }
    if (pick >= 0 && !s.b[pick]) { place(s, pick, ME); }
  }
  function mark(c, d, who, cx, cy, size) {
    if (who === ME) { d.img('dove', cx, cy, size, 0, function () { c.fillStyle = '#0b5fa5'; c.beginPath(); c.arc(cx, cy, 26, 0, 6.2832); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(cx - 4, cy + 2, 14, 7, -0.5, 0, 6.2832); c.fill(); }); }
    else { d.img('olive', cx, cy, size, 0, function () { c.strokeStyle = '#d1495b'; c.lineWidth = 9; c.beginPath(); c.arc(cx, cy, 28, 0, 6.2832); c.stroke(); }); }
  }
  function draw(s, c, d) {
    d.sky(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(BX - 8, BY - 8, CELL * 3 + 16, CELL * 3 + 16);
    c.strokeStyle = '#0b2545'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath();
    for (var i = 1; i < 3; i++) { c.moveTo(BX + i * CELL, BY + 6); c.lineTo(BX + i * CELL, BY + 3 * CELL - 6); c.moveTo(BX + 6, BY + i * CELL); c.lineTo(BX + 3 * CELL - 6, BY + i * CELL); } c.stroke();
    for (var k = 0; k < 9; k++) { if (s.b[k]) { mark(c, d, s.b[k], BX + (k % 3) * CELL + CELL / 2, BY + Math.floor(k / 3) * CELL + CELL / 2, 78); } }
    if (s.line) { var a = s.line[0], z = s.line[2]; c.strokeStyle = '#f59e0b'; c.lineWidth = 8; c.beginPath(); c.moveTo(BX + (a % 3) * CELL + 50, BY + Math.floor(a / 3) * CELL + 50); c.lineTo(BX + (z % 3) * CELL + 50, BY + Math.floor(z / 3) * CELL + 50); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, W, 52);
    d.text(s.end > 0 ? s.msg : (s.turn === ME ? KG.t('yourTurn', 'Your turn') : KG.t('theirTurn', 'Computer is thinking')), W / 2, 27, 26, '#fff');
    d.text(KG.t('gameN', 'Game') + ' ' + (s.round + 1) + '/3', 70, 380, 20, '#fff');
  }
  KL.run({ width: W, height: H, name: 'Doves and Olives', how: 'Tap a square to place your mark. Get three in a row, across, down or corner to corner. Keys 1 to 9 pick a square too. Three games, and the computer gets cleverer.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: (s.round + 1) + '/3' }; } });
}());
