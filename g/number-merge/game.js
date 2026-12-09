/* Number Merge - original Kadlec Arcade game (slide the tiles; equal numbers join). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, N = 4, CELL = 78, GAP = 6, BX = 28, BY = 32;
  var COLORS = { 2: '#fde68a', 4: '#fcd34d', 8: '#fdba74', 16: '#fb923c', 32: '#f87171', 64: '#ef4444', 128: '#a3e635', 256: '#4ade80', 512: '#2dd4bf', 1024: '#60a5fa', 2048: '#a78bfa' };
  var BTN = [{ d: 'up', x: 500, y: 118 }, { d: 'left', x: 432, y: 186 }, { d: 'right', x: 568, y: 186 }, { d: 'down', x: 500, y: 254 }], BS = 56;
  var DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  var queue = [], cvEl = null, cur = null;
  function emptyBoard() { var b = []; for (var i = 0; i < N * N; i++) { b.push(0); } return b; }
  function spawn(s) { var e = []; for (var i = 0; i < N * N; i++) { if (!s.b[i]) { e.push(i); } } if (!e.length) { return; } s.b[e[Math.floor(Math.random() * e.length)]] = Math.random() < 0.9 ? 2 : 4; }
  function reset() { queue.length = 0; var s = { b: emptyBoard(), score: 0, moves: 0, best: 2, over: 0, flash: {}, msg: '' }; spawn(s); spawn(s); cur = s; return s; }
  function slideLine(line) {
    var a = line.filter(function (v) { return v; }), out = [], gain = 0, i;
    for (i = 0; i < a.length; i++) { if (a[i + 1] === a[i]) { out.push(a[i] * 2); gain += a[i] * 2; i++; } else { out.push(a[i]); } }
    while (out.length < N) { out.push(0); } return { line: out, gain: gain };
  }
  function tryMove(s, dir) {
    var dx = DIRS[dir][0], dy = DIRS[dir][1], moved = false, gain = 0, r, c, k, idx = [], line, res;
    for (r = 0; r < N; r++) {
      idx = [];
      for (k = 0; k < N; k++) { c = k; idx.push(dx > 0 ? (r * N + (N - 1 - c)) : dx < 0 ? (r * N + c) : dy > 0 ? ((N - 1 - c) * N + r) : (c * N + r)); }
      if (dx === 0) { idx = []; for (k = 0; k < N; k++) { idx.push(dy > 0 ? ((N - 1 - k) * N + r) : (k * N + r)); } }
      line = idx.map(function (i) { return s.b[i]; }); res = slideLine(line);
      for (k = 0; k < N; k++) { if (res.line[k] !== line[k]) { moved = true; } s.b[idx[k]] = res.line[k]; if (res.line[k] > line[k] && res.line[k] > s.best) { s.best = res.line[k]; } }
      gain += res.gain;
    }
    if (!moved) { return false; }
    s.score += gain; s.moves++; if (gain) { s.flash = { t: 0.25 }; } spawn(s); return true;
  }
  function canMove(b) {
    for (var i = 0; i < N * N; i++) { if (!b[i]) { return true; } var x = i % N, y = Math.floor(i / N); if (x < N - 1 && b[i] === b[i + 1]) { return true; } if (y < N - 1 && b[i] === b[i + N]) { return true; } }
    return false;
  }
  function toCanvas(e) { var r = cvEl.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  var start = null;
  function wire() {
    cvEl = document.getElementById('cv'); if (!cvEl) { return; }
    cvEl.addEventListener('pointerdown', function (e) { start = toCanvas(e); });
    cvEl.addEventListener('pointerup', function (e) {
      if (!start) { return; } var p = toCanvas(e), dx = p.x - start.x, dy = p.y - start.y, a = start; start = null;
      if (Math.abs(dx) > 28 || Math.abs(dy) > 28) { queue.push(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); return; }
      for (var i = 0; i < BTN.length; i++) { if (Math.abs(a.x - BTN[i].x) <= BS / 2 + 4 && Math.abs(a.y - BTN[i].y) <= BS / 2 + 4) { queue.push(BTN[i].d); } }
    });
    cvEl.addEventListener('pointercancel', function () { start = null; });
  }
  window.addEventListener('keydown', function (e) {
    var m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' }, k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (m[k]) { queue.push(m[k]); if (k.indexOf('Arrow') === 0 && e.target === cvEl) { e.preventDefault(); } }
  });
  function update(s, dt) {
    if (s.flash && s.flash.t > 0) { s.flash.t -= dt; }
    if (s.over) { s.over -= dt; if (s.over <= 0) { s.over = 0; KL.finish(s.score); s.over = -1; } return; }
    if (s.over < 0) { return; }
    var q = queue.splice(0);
    for (var i = 0; i < q.length; i++) { tryMove(s, q[i]); }
    if (q.length && !canMove(s.b)) { s.over = 1.4; s.msg = KG.t('stuck', 'No more moves!'); }
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) { c.roundRect(x, y, w, h, r); } else { c.rect(x, y, w, h); } }
  function draw(s, c, d) {
    d.sky();
    var size = N * CELL + (N + 1) * GAP;
    c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, BX, BY, size, size, 14); c.fill();
    for (var i = 0; i < N * N; i++) {
      var x = BX + GAP + (i % N) * (CELL + GAP), y = BY + GAP + Math.floor(i / N) * (CELL + GAP), v = s.b[i];
      c.fillStyle = v ? (COLORS[v] || '#c4b5fd') : 'rgba(255,255,255,.14)'; rr(c, x, y, CELL, CELL, 10); c.fill();
      if (v) { d.text(String(v), x + CELL / 2, y + CELL / 2 + (v > 999 ? 9 : 12), v > 999 ? 26 : v > 99 ? 32 : 38, '#3b2a00', 'center'); }
    }
    d.text(KG.t('best', 'Biggest tile') + ': ' + s.best, 500, 52, 22, '#fff', 'center');
    d.text(KG.t('moves', 'Moves') + ': ' + s.moves, 500, 84, 18, '#ffd23f', 'center');
    for (var b = 0; b < BTN.length; b++) {
      var B = BTN[b]; c.fillStyle = 'rgba(255,255,255,.9)'; rr(c, B.x - BS / 2, B.y - BS / 2, BS, BS, 12); c.fill();
      c.fillStyle = '#3b2a00'; c.beginPath();
      if (B.d === 'up') { c.moveTo(B.x, B.y - 15); c.lineTo(B.x + 15, B.y + 10); c.lineTo(B.x - 15, B.y + 10); }
      else if (B.d === 'down') { c.moveTo(B.x, B.y + 15); c.lineTo(B.x + 15, B.y - 10); c.lineTo(B.x - 15, B.y - 10); }
      else if (B.d === 'left') { c.moveTo(B.x - 15, B.y); c.lineTo(B.x + 10, B.y - 15); c.lineTo(B.x + 10, B.y + 15); }
      else { c.moveTo(B.x + 15, B.y); c.lineTo(B.x - 10, B.y - 15); c.lineTo(B.x - 10, B.y + 15); }
      c.closePath(); c.fill();
    }
    d.text(KG.t('hint', 'Arrows, swipe or tap'), 500, 330, 14, '#fff', 'center');
    d.text(KG.t('hint2', 'Equal numbers join into one!'), 500, 352, 14, '#fff', 'center');
    if (s.over) { c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, BX, BY, size, size, 14); c.fill(); d.text(s.msg, BX + size / 2, BY + size / 2 + 10, 34, '#fff', 'center'); }
  }
  KL.run({ typing: true, width: W, height: H, name: 'Number Merge', how: 'Slide all the tiles with the arrow keys, W A S D, a swipe, or the arrow buttons. When two tiles with the same number bump, they join into one bigger number. Keep joining tiles to make big numbers. The game ends when no tile can move.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: s.best }; } });
  wire();
  if (window.__kgTestHook) { window.__MERGE = { BTN: BTN, tryMove: function (d) { return tryMove(cur, d); }, slideLine: slideLine, canMove: canMove, N: N }; }
}());
