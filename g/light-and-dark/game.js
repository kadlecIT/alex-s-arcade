/* Light and Dark - original Kadlec Arcade game (a disc-flipping board game vs the computer). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, CELL = 44, BX = 144, BY = 24;
  var DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  var WEIGHT = [9, 1, 5, 4, 4, 5, 1, 9, 1, 0, 2, 2, 2, 2, 0, 1, 5, 2, 3, 3, 3, 3, 2, 5, 4, 2, 3, 3, 3, 3, 2, 4, 4, 2, 3, 3, 3, 3, 2, 4, 5, 2, 3, 3, 3, 3, 2, 5, 1, 0, 2, 2, 2, 2, 0, 1, 9, 1, 5, 4, 4, 5, 1, 9];
  var ME = 1, AI = 2;
  function flips(b, i, p) {
    if (b[i]) { return []; }
    var r = (i / 8) | 0, c = i % 8, out = [];
    DIRS.forEach(function (d) {
      var line = [], y = r + d[0], x = c + d[1];
      while (y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === 3 - p) { line.push(y * 8 + x); y += d[0]; x += d[1]; }
      if (line.length && y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === p) { out = out.concat(line); }
    });
    return out;
  }
  function moves(b, p) { var m = []; for (var i = 0; i < 64; i++) { if (flips(b, i, p).length) { m.push(i); } } return m; }
  function count(b, p) { var n = 0; for (var i = 0; i < 64; i++) { if (b[i] === p) { n++; } } return n; }
  function reset() {
    var b = []; for (var i = 0; i < 64; i++) { b.push(0); }
    b[27] = AI; b[36] = AI; b[28] = ME; b[35] = ME;
    return { b: b, turn: ME, wait: 0, note: '', noteT: 0, cur: 19, over: 0, last: -1, score: 0, checked: false };
  }
  function play(s, i, p) { flips(s.b, i, p).forEach(function (j) { s.b[j] = p; }); s.b[i] = p; s.last = i; s.checked = false; }
  function finalScore(s) { var a = count(s.b, ME), c = count(s.b, AI); return a + (a > c ? 30 : (a === c ? 10 : 0)); }
  function check(s) {
    s.checked = true;
    var mine = moves(s.b, s.turn);
    if (mine.length) { return; }
    var other = moves(s.b, 3 - s.turn);
    if (!other.length) { s.over = 2.2; s.score = finalScore(s); s.turn = 0; return; }
    s.note = s.turn === ME ? 'passMe' : 'passAi'; s.noteT = 1.4; s.turn = 3 - s.turn; s.wait = 0.8; s.checked = true;
  }
  function pick(s) {
    var m = moves(s.b, AI), best = -1, bw = -99;
    if (Math.random() < 0.4) {
      m.forEach(function (i) { var w = WEIGHT[i] * 3 + flips(s.b, i, AI).length; if (w > bw) { bw = w; best = i; } });
      return best;
    }
    return m[(Math.random() * m.length) | 0];
  }
  function tryMe(s, i) {
    if (i < 0 || i > 63) { return; }
    if (!flips(s.b, i, ME).length) { s.note = 'illegal'; s.noteT = 1.0; return; }
    play(s, i, ME); s.turn = AI; s.wait = 0.7; s.note = ''; s.noteT = 0;
  }
  function update(s, dt, inp) {
    s.noteT = Math.max(0, s.noteT - dt);
    if (s.over > 0) { s.over -= dt; if (s.over <= 0) { KL.finish(s.score); } return; }
    if (!s.checked) { check(s); if (s.over > 0) { return; } }
    if (s.turn === ME) {
      inp.taps.forEach(function (t) {
        if (t.key) {
          var k = t.key, r = (s.cur / 8) | 0, c = s.cur % 8;
          if (k === 'ArrowLeft') { c = Math.max(0, c - 1); } else if (k === 'ArrowRight') { c = Math.min(7, c + 1); }
          else if (k === 'ArrowUp') { r = Math.max(0, r - 1); } else if (k === 'ArrowDown') { r = Math.min(7, r + 1); }
          else if (k === ' ' || k === 'Enter') { tryMe(s, s.cur); return; }
          s.cur = r * 8 + c; return;
        }
        var cx = Math.floor((t.x - BX) / CELL), cy = Math.floor((t.y - BY) / CELL);
        if (cx >= 0 && cx < 8 && cy >= 0 && cy < 8) { s.cur = cy * 8 + cx; tryMe(s, cy * 8 + cx); }
      });
    } else if (s.turn === AI) {
      s.wait -= dt;
      if (s.wait <= 0) { var i = pick(s); if (i >= 0) { play(s, i, AI); } s.turn = ME; s.checked = false; }
    }
  }
  function disc(c, d, key, cx, cy, fill) {
    d.img(key, cx, cy, CELL - 8, CELL - 8, function () { c.fillStyle = fill; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, (CELL - 10) / 2, 0, 6.3); c.fill(); c.stroke(); });
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(BX - 6, BY - 6, CELL * 8 + 12, CELL * 8 + 12);
    var legal = s.turn === ME ? moves(s.b, ME) : [];
    for (var i = 0; i < 64; i++) {
      var x = BX + (i % 8) * CELL, y = BY + ((i / 8) | 0) * CELL;
      c.fillStyle = ((i % 8) + ((i / 8) | 0)) % 2 ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.08)'; c.fillRect(x, y, CELL, CELL);
      if (s.last === i) { c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.strokeRect(x + 2, y + 2, CELL - 4, CELL - 4); }
      if (s.b[i] === ME) { disc(c, d, 'sun', x + CELL / 2, y + CELL / 2, '#ffd23f'); } else if (s.b[i] === AI) { disc(c, d, 'moon', x + CELL / 2, y + CELL / 2, '#c7d2fe'); }
      else if (legal.indexOf(i) >= 0) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x + CELL / 2, y + CELL / 2, 5, 0, 6.3); c.fill(); }
    }
    if (s.turn === ME) { var cx = BX + (s.cur % 8) * CELL, cy = BY + ((s.cur / 8) | 0) * CELL; c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(cx + 1, cy + 1, CELL - 2, CELL - 2); }
    d.img('sun', 70, 90, 56, 56, function () { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(70, 90, 24, 0, 6.3); c.fill(); });
    d.text(KG.t('you', 'You') + ': ' + count(s.b, ME), 70, 140, 20, '#fff', 'center');
    d.img('moon', 570, 90, 56, 56, function () { c.fillStyle = '#c7d2fe'; c.beginPath(); c.arc(570, 90, 24, 0, 6.3); c.fill(); });
    d.text(KG.t('computer', 'Computer') + ': ' + count(s.b, AI), 570, 140, 20, '#fff', 'center');
    var msg = s.over > 0 ? KG.t('end', 'The game is over!') : (s.noteT > 0 ? KG.t(s.note, s.note) : (s.turn === ME ? KG.t('yourTurn', 'Your turn') : KG.t('thinking', 'Computer is thinking')));
    d.text(msg, 70, 200, 17, s.noteT > 0 ? '#ffd23f' : '#fff', 'center');
    d.text(KG.t('hint', 'Tap a dot.'), 70, 330, 15, '#fff', 'center');
  }
  KL.run({ width: W, height: H, name: 'Light and Dark', how: 'You are the sun and go first. Place a piece so that it traps a line of the computer pieces between two of yours. Trapped pieces flip to your side. Tap a dotted square, or use the arrow keys and Space. When nobody can move, whoever has more pieces wins.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: count(s.b, ME), extra: count(s.b, AI) + '' }; } });
}());
