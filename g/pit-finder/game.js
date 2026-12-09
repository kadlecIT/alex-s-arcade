/* Pit Finder - original Kadlec Arcade game (a logic puzzle: numbers tell how many hidden pits touch a spot). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, N = 9, CELL = 40, BX = 20, BY = 20, PITS = [10, 13, 16], NUMC = ['', '#1d4ed8', '#15803d', '#b91c1c', '#6d28d9', '#b45309', '#0e7490', '#111827', '#4b5563'];
  var cvEl = null, queue = [], down = null, cur = null, MODE = { x: 400, y: 128, w: 220, h: 56 };
  function cellAt(x, y) { var cx = Math.floor((x - BX) / CELL), cy = Math.floor((y - BY) / CELL); return (cx >= 0 && cy >= 0 && cx < N && cy < N) ? cy * N + cx : -1; }
  function nbrs(i) { var x = i % N, y = Math.floor(i / N), o = []; for (var dy = -1; dy <= 1; dy++) { for (var dx = -1; dx <= 1; dx++) { if ((dx || dy) && x + dx >= 0 && y + dy >= 0 && x + dx < N && y + dy < N) { o.push((y + dy) * N + x + dx); } } } return o; }
  function newBoard(s) {
    s.pit = []; s.open = []; s.flag = []; s.hit = []; s.count = []; s.placed = false; s.left = N * N - PITS[s.board];
    for (var i = 0; i < N * N; i++) { s.pit.push(false); s.open.push(false); s.flag.push(false); s.hit.push(false); s.count.push(0); }
  }
  function placePits(s, safe) {
    var ban = {}; ban[safe] = 1; nbrs(safe).forEach(function (n) { ban[n] = 1; });
    var pool = []; for (var i = 0; i < N * N; i++) { if (!ban[i]) { pool.push(i); } }
    for (var k = 0; k < PITS[s.board]; k++) { var j = k + Math.floor(Math.random() * (pool.length - k)), t = pool[k]; pool[k] = pool[j]; pool[j] = t; s.pit[pool[k]] = true; }
    for (i = 0; i < N * N; i++) { s.count[i] = nbrs(i).filter(function (n) { return s.pit[n]; }).length; }
    s.placed = true;
  }
  function reset() { queue.length = 0; var s = { board: 0, score: 0, lives: 3, flagMode: false, msg: '', msgT: 0, wait: 0, end: 0 }; newBoard(s); cur = s; return s; }
  function say(s, m) { s.msg = m; s.msgT = 1.4; }
  function reveal(s, i) {
    var stack = [i], got = 0;
    while (stack.length) {
      var c = stack.pop(); if (s.open[c] || s.flag[c] || s.pit[c]) { continue; }
      s.open[c] = true; got++; s.left--;
      if (s.count[c] === 0) { nbrs(c).forEach(function (n) { if (!s.open[n]) { stack.push(n); } }); }
    }
    return got;
  }
  function dig(s, i) {
    if (s.open[i] || s.flag[i] || s.hit[i]) { return; }
    if (!s.placed) { placePits(s, i); }
    if (s.pit[i]) { s.hit[i] = true; s.lives--; say(s, KG.t('oops', 'Oops! A pit. Careful!')); if (s.lives <= 0) { s.end = 1.3; s.wait = 1; } return; }
    s.score += reveal(s, i) * 10;
    if (s.left <= 0) { s.score += 100 * (s.board + 1); s.wait = 1.4; say(s, KG.t('clear', 'Board cleared!')); }
  }
  function flag(s, i) { if (s.open[i] || s.hit[i]) { return; } s.flag[i] = !s.flag[i]; }
  function toCanvas(e) { var r = cvEl.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  function wire() {
    cvEl = document.getElementById('cv'); if (!cvEl) { return; }
    cvEl.addEventListener('contextmenu', function (e) { e.preventDefault(); var p = toCanvas(e), i = cellAt(p.x, p.y); if (i >= 0) { queue.push({ k: 'flag', i: i }); } });
    cvEl.addEventListener('pointerdown', function (e) {
      if (e.button === 2) { return; } var p = toCanvas(e); down = { p: p, long: false, t: setTimeout(function () { if (down) { down.long = true; var i = cellAt(down.p.x, down.p.y); if (i >= 0) { queue.push({ k: 'flag', i: i }); } } }, 450) };
    });
    cvEl.addEventListener('pointerup', function (e) {
      if (!down || e.button === 2) { return; } clearTimeout(down.t); var d = down; down = null; if (d.long) { return; }
      var p = toCanvas(e);
      if (p.x >= MODE.x && p.x <= MODE.x + MODE.w && p.y >= MODE.y && p.y <= MODE.y + MODE.h) { queue.push({ k: 'mode' }); return; }
      var i = cellAt(p.x, p.y); if (i >= 0) { queue.push({ k: 'tap', i: i }); }
    });
    cvEl.addEventListener('pointercancel', function () { if (down) { clearTimeout(down.t); } down = null; });
  }
  window.addEventListener('keydown', function (e) { if (e.key === 'f' || e.key === 'F') { queue.push({ k: 'mode' }); } });
  function update(s, dt) {
    if (s.msgT > 0) { s.msgT -= dt; }
    if (s.wait > 0) {
      s.wait -= dt;
      if (s.wait <= 0) { if (s.end || s.lives <= 0) { KL.finish(s.score); s.end = 0; s.wait = 99; } else { s.board++; if (s.board >= PITS.length) { KL.finish(s.score + 150); s.wait = 99; } else { newBoard(s); } } }
      queue.length = 0; return;
    }
    var q = queue.splice(0);
    for (var k = 0; k < q.length; k++) {
      var a = q[k];
      if (a.k === 'mode') { s.flagMode = !s.flagMode; } else if (a.k === 'flag') { flag(s, a.i); } else if (a.k === 'tap') { if (s.flagMode) { flag(s, a.i); } else { dig(s, a.i); } }
      if (s.wait > 0) { break; }
    }
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) { c.roundRect(x, y, w, h, r); } else { c.rect(x, y, w, h); } }
  function draw(s, c, d) {
    d.sky();
    for (var i = 0; i < N * N; i++) {
      var x = BX + (i % N) * CELL, y = BY + Math.floor(i / N) * CELL, o = s.open[i];
      c.fillStyle = o ? '#f3e5c0' : '#b9894d'; c.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
      if (!o) { c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x + 1, y + 1, CELL - 2, 5); }
      if (o && s.count[i]) { d.text(String(s.count[i]), x + CELL / 2, y + CELL / 2 + 8, 24, NUMC[s.count[i]], 'center'); }
      if (s.hit[i]) { c.fillStyle = '#2b1a0a'; c.beginPath(); c.arc(x + CELL / 2, y + CELL / 2, 14, 0, 6.3); c.fill(); c.fillStyle = '#0a0503'; c.beginPath(); c.arc(x + CELL / 2, y + CELL / 2, 9, 0, 6.3); c.fill(); }
      else if (s.flag[i]) { c.fillStyle = '#4b2e10'; c.fillRect(x + 17, y + 8, 3, 24); c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(x + 20, y + 8); c.lineTo(x + 33, y + 14); c.lineTo(x + 20, y + 20); c.closePath(); c.fill(); }
    }
    var pitsLeft = PITS[s.board]; for (i = 0; i < N * N; i++) { if (s.flag[i] || s.hit[i]) { pitsLeft--; } }
    d.text(KG.t('board', 'Board') + ' ' + (s.board + 1) + ' / ' + PITS.length, 510, 56, 24, '#fff', 'center');
    d.text(KG.t('pits', 'Pits') + ': ' + PITS[s.board] + '   ' + KG.t('marked', 'Marked') + ': ' + (PITS[s.board] - pitsLeft), 510, 92, 18, '#ffd23f', 'center');
    c.fillStyle = s.flagMode ? '#e63946' : '#fff'; rr(c, MODE.x, MODE.y, MODE.w, MODE.h, 14); c.fill();
    d.text(s.flagMode ? KG.t('modeFlag', 'Mode: put a flag') : KG.t('modeDig', 'Mode: dig'), MODE.x + MODE.w / 2, MODE.y + 36, 22, s.flagMode ? '#fff' : '#3b2a00', 'center');
    d.text(KG.t('h1', 'Tap a spot to dig. A number tells how'), 510, 232, 14, '#fff', 'center');
    d.text(KG.t('h2', 'many pits touch it (all 8 sides).'), 510, 250, 14, '#fff', 'center');
    d.text(KG.t('h3', 'Flag a pit: press and hold, right-click,'), 510, 276, 14, '#fff', 'center');
    d.text(KG.t('h4', 'or tap the mode button, or press F.'), 510, 294, 14, '#fff', 'center');
    if (s.msgT > 0) { d.text(s.msg, 510, 350, 20, '#ffd23f', 'center'); }
  }
  KL.run({ width: W, height: H, name: 'Pit Finder', how: 'Tap a square to dig it. If it is safe, it shows a number: how many hidden pits touch that square, counting all eight sides. Use the numbers to work out where the pits are, and dig every safe square. To mark a pit with a flag, press and hold a square, or right-click it, or switch the mode button to flag. The first dig is always safe. If you dig into a pit you lose a heart. Clear three boards!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, lives: s.lives, extra: (s.board + 1) + '/' + PITS.length }; } });
  wire();
  if (window.__kgTestHook) { window.__PIT = { N: N, CELL: CELL, BX: BX, BY: BY, MODE: MODE, PITS: PITS }; }
}());
