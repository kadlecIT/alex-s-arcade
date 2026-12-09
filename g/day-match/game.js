/* Day Match - original Kadlec Arcade game (swap neighbors, match three). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, N = 7, CELL = 48, BX = 152, BY = 28, K = 6, MOVES = 25;
  var COLS = ['#fde047', '#60a5fa', '#34d399', '#fb923c', '#f472b6', '#a78bfa'];
  var keyq = [], listening = false;
  function matches(g) {
    var m = {}, r, c, k, run, v;
    for (r = 0; r < N; r++) { c = 0; while (c < N) { v = g[r * N + c]; run = 1; while (v >= 0 && c + run < N && g[r * N + c + run] === v) { run++; } if (run >= 3) { for (k = 0; k < run; k++) { m[r * N + c + k] = 1; } } c += run; } }
    for (c = 0; c < N; c++) { r = 0; while (r < N) { v = g[r * N + c]; run = 1; while (v >= 0 && r + run < N && g[(r + run) * N + c] === v) { run++; } if (run >= 3) { for (k = 0; k < run; k++) { m[(r + k) * N + c] = 1; } } r += run; } }
    return m;
  }
  function swapIdx(g, a, b) { var t = g[a]; g[a] = g[b]; g[b] = t; }
  function findMove(g) {
    for (var i = 0; i < N * N; i++) {
      var c = i % N, r = Math.floor(i / N), nb = [];
      if (c < N - 1) { nb.push(i + 1); } if (r < N - 1) { nb.push(i + N); }
      for (var k = 0; k < nb.length; k++) { swapIdx(g, i, nb[k]); var ok = Object.keys(matches(g)).length > 0; swapIdx(g, i, nb[k]); if (ok) { return [i, nb[k]]; } }
    }
    return null;
  }
  function rnd() { return Math.floor(Math.random() * K); }
  function freshBoard() {
    var g, i;
    do {
      g = [];
      for (i = 0; i < N * N; i++) { var v, tries = 0; do { v = rnd(); tries++; } while (tries < 30 && ((i % N >= 2 && g[i - 1] === v && g[i - 2] === v) || (i >= 2 * N && g[i - N] === v && g[i - 2 * N] === v))); g.push(v); }
    } while (Object.keys(matches(g)).length || !findMove(g));
    return g;
  }
  function zeros() { var a = []; for (var i = 0; i < N * N; i++) { a.push(0); } return a; }
  function reset() { keyq.length = 0; return { g: freshBoard(), dy: zeros(), sx: zeros(), sy: zeros(), phase: 'idle', t: 0, sel: -1, cur: 24, moves: MOVES, score: 0, combo: 1, clear: {}, sw: null, idle: 0, pops: [], msg: 0, popped: 0 }; }
  function resolve(s) {
    var m = matches(s.g), n = Object.keys(m).length;
    if (!n) { s.combo = 1; if (!findMove(s.g)) { s.g = freshBoard(); s.dy = zeros(); s.msg = 1.4; } s.phase = 'idle'; s.idle = 0; if (s.moves <= 0) { s.phase = 'over'; s.t = 0.9; } return; }
    s.clear = m; s.phase = 'clearing'; s.t = 0.26;
    var pts = n * 10 * s.combo; s.score += pts; s.popped += n;
    var sumx = 0, sumy = 0; Object.keys(m).forEach(function (i) { sumx += i % N; sumy += Math.floor(i / N); });
    s.pops.push({ x: BX + (sumx / n) * CELL + CELL / 2, y: BY + (sumy / n) * CELL + CELL / 2, t: 0.9, txt: '+' + pts }); if (s.combo > 1) { s.pops.push({ x: W / 2, y: 22, t: 0.9, txt: KG.t('combo', 'Combo') + ' \u00d7' + s.combo }); } s.combo++;
  }
  function dropAndFill(s) {
    var c, r, w;
    for (c = 0; c < N; c++) {
      w = N - 1; for (r = N - 1; r >= 0; r--) { if (!s.clear[r * N + c]) { if (w !== r) { s.g[w * N + c] = s.g[r * N + c]; s.dy[w * N + c] = -(w - r) * CELL; } else { s.dy[w * N + c] = 0; } w--; } }
      for (r = w; r >= 0; r--) { s.g[r * N + c] = rnd(); s.dy[r * N + c] = -(w + 1 + (w - r) + 1) * CELL; }
    }
    s.clear = {}; s.phase = 'falling';
  }
  function trySwap(s, a, b) {
    s.sw = { a: a, b: b }; swapIdx(s.g, a, b); s.phase = 'swapping'; s.t = 0.16; s.sel = -1;
    s.valid = Object.keys(matches(s.g)).length > 0;
  }
  function pickCell(s, i) {
    if (s.sel < 0) { s.sel = i; return; }
    if (s.sel === i) { s.sel = -1; return; }
    var dc = Math.abs((i % N) - (s.sel % N)), dr = Math.abs(Math.floor(i / N) - Math.floor(s.sel / N));
    if (dc + dr === 1) { trySwap(s, s.sel, i); } else { s.sel = i; }
  }
  function update(s, dt, inp) {
    var i, pick = -1;
    for (i = s.pops.length - 1; i >= 0; i--) { s.pops[i].t -= dt; if (s.pops[i].t <= 0) { s.pops.splice(i, 1); } } s.msg = Math.max(0, s.msg - dt);
    if (s.phase === 'over') { s.t -= dt; if (s.t <= 0) { KL.finish(s.score); } inp.taps.length = 0; keyq.length = 0; return; }
    if (s.phase === 'swapping') { s.t -= dt; if (s.t <= 0) { if (s.valid) { s.moves--; s.sw = null; resolve(s); } else { swapIdx(s.g, s.sw.a, s.sw.b); s.phase = 'back'; s.t = 0.16; } } inp.taps.length = 0; keyq.length = 0; return; }
    if (s.phase === 'back') { s.t -= dt; if (s.t <= 0) { s.sw = null; s.phase = 'idle'; } inp.taps.length = 0; keyq.length = 0; return; }
    if (s.phase === 'clearing') { s.t -= dt; if (s.t <= 0) { dropAndFill(s); } inp.taps.length = 0; keyq.length = 0; return; }
    if (s.phase === 'falling') { var any = false; for (i = 0; i < N * N; i++) { if (s.dy[i] < 0) { s.dy[i] = Math.min(0, s.dy[i] + (300 + (-s.dy[i]) * 2) * dt * 1.6); if (s.dy[i] < 0) { any = true; } } } if (!any) { resolve(s); } inp.taps.length = 0; keyq.length = 0; return; }
    // idle
    s.idle += dt;
    inp.taps.forEach(function (t) { if (t.key) { return; } var c = Math.floor((t.x - BX) / CELL), r = Math.floor((t.y - BY) / CELL); if (c >= 0 && c < N && r >= 0 && r < N) { pick = r * N + c; s.cur = pick; } });
    if (pick >= 0) { pickCell(s, pick); s.idle = 0; }
    keyq.splice(0).forEach(function (k) {
      var c = s.cur % N, r = Math.floor(s.cur / N); s.idle = 0;
      if (k === ' ' || k === 'Enter') { pickCell(s, s.cur); return; }
      var dc = k === 'ArrowLeft' ? -1 : (k === 'ArrowRight' ? 1 : 0), dr = k === 'ArrowUp' ? -1 : (k === 'ArrowDown' ? 1 : 0);
      var nc = Math.max(0, Math.min(N - 1, c + dc)), nr = Math.max(0, Math.min(N - 1, r + dr)), ni = nr * N + nc;
      if (s.sel >= 0 && s.phase === 'idle') { if (ni !== s.cur) { var sel = s.sel; s.cur = ni; if (sel === s.cur - 0 || Math.abs((ni % N) - (sel % N)) + Math.abs(Math.floor(ni / N) - Math.floor(sel / N)) === 1) { pickCell(s, ni); } } } else { s.cur = ni; }
    });
  }
  function piece(c, d, type, x, y, size, a) {
    c.globalAlpha = a; d.img('p' + type, x, y, size, 0, function () {
      c.fillStyle = COLS[type]; c.strokeStyle = '#0f1f4a'; c.lineWidth = 3; c.beginPath();
      if (type === 0) { c.arc(x, y, size * 0.42, 0, 6.3); } else if (type === 1) { c.rect(x - size * 0.38, y - size * 0.38, size * 0.76, size * 0.76); } else if (type === 2) { c.moveTo(x, y - size * 0.44); c.lineTo(x + size * 0.44, y + size * 0.36); c.lineTo(x - size * 0.44, y + size * 0.36); c.closePath(); } else if (type === 3) { c.moveTo(x, y - size * 0.46); c.lineTo(x + size * 0.4, y); c.lineTo(x, y + size * 0.46); c.lineTo(x - size * 0.4, y); c.closePath(); } else if (type === 4) { for (var q = 0; q < 10; q++) { var an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? size * 0.2 : size * 0.45; c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.closePath(); } else { for (var h = 0; h < 6; h++) { var ah = h * Math.PI / 3; c.lineTo(x + Math.cos(ah) * size * 0.44, y + Math.sin(ah) * size * 0.44); } c.closePath(); }
      c.fill(); c.stroke();
    }); c.globalAlpha = 1;
  }
  function draw(s, c, d) {
    d.sky(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(BX - 5, BY - 5, CELL * N + 10, CELL * N + 10);
    c.save(); c.beginPath(); c.rect(BX - 5, BY - 5, CELL * N + 10, CELL * N + 10); c.clip();
    var hint = (s.phase === 'idle' && s.idle > 6) ? findMove(s.g) : null, i;
    for (i = 0; i < N * N; i++) {
      var x = BX + (i % N) * CELL + CELL / 2, y = BY + Math.floor(i / N) * CELL + CELL / 2 + s.dy[i], sc = 1, a = 1;
      if (s.sw && (i === s.sw.a || i === s.sw.b)) { var oth = i === s.sw.a ? s.sw.b : s.sw.a, k = Math.max(0, s.t) / 0.16; x += ((oth % N) - (i % N)) * CELL * k; y += (Math.floor(oth / N) - Math.floor(i / N)) * CELL * k; }
      if (s.clear[i]) { sc = Math.max(0, s.t / 0.26); a = sc; }
      if (hint && (i === hint[0] || i === hint[1]) && Math.floor(s.idle * 3) % 2) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - CELL / 2 + 2, y - CELL / 2 + 2, CELL - 4, CELL - 4); }
      if (s.g[i] >= 0) { piece(c, d, s.g[i], x, y, (CELL - 6) * (0.6 + 0.4 * sc), a); }
    }
    c.restore();
    if (s.sel >= 0) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(BX + (s.sel % N) * CELL + 3, BY + Math.floor(s.sel / N) * CELL + 3, CELL - 6, CELL - 6); }
    if (s.phase === 'idle') { c.strokeStyle = '#fbbf24'; c.lineWidth = 2; c.strokeRect(BX + (s.cur % N) * CELL + 1, BY + Math.floor(s.cur / N) * CELL + 1, CELL - 2, CELL - 2); }
    d.text(KG.t('hint', 'Tap a piece, then a neighbor'), W / 2, 387, 16, 'rgba(255,255,255,.8)');
    if (s.msg > 0) { d.text(KG.t('shuffle', 'New mix!'), W / 2, 200, 34, '#fff'); }
    s.pops.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 2); d.text(p.txt, p.x, p.y - (0.9 - p.t) * 24, 24, '#fff'); c.globalAlpha = 1; });
  }
  if (!listening) { listening = true; window.addEventListener('keydown', function (e) { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].indexOf(e.key) >= 0) { keyq.push(e.key); } }); }
  KL.run({ width: W, height: H, name: 'Day Match', how: 'Tap a piece, then tap a neighbor to swap them. Line up three or more of the same piece, across or down, and they pop. Pieces fall and can make combos. You have 25 moves. Arrow keys move the highlight, Space picks a piece, then an arrow swaps it.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: s.moves }; } });
  if (window.__kgTestHook) { window.__DM = { N: N, CELL: CELL, BX: BX, BY: BY, K: K, MOVES: MOVES, matches: matches, findMove: findMove }; }
}());
