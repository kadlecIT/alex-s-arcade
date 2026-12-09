/* Den Swap - original Kadlec Arcade game (swap neighbors to match three or more). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, C = 7, R = 6, CELL = 60, BX = 20, BY = 20, NT = 6, MOVES = 25;
  var keyq = [], listening = false;
  var COLORS = ['#f59e0b', '#38bdf8', '#a78bfa', '#4ade80', '#f87171', '#fde047'];
  function rnd(n) { return Math.floor(Math.random() * n); }
  function matches(b) {
    var out = {}, n = 0, r, c, i, k, t;
    for (r = 0; r < R; r++) { for (c = 0; c < C - 2; c++) { i = r * C + c; t = b[i]; if (t >= 0 && b[i + 1] === t && b[i + 2] === t) { out[i] = out[i + 1] = out[i + 2] = 1; } } }
    for (c = 0; c < C; c++) { for (r = 0; r < R - 2; r++) { i = r * C + c; t = b[i]; if (t >= 0 && b[i + C] === t && b[i + 2 * C] === t) { out[i] = out[i + C] = out[i + 2 * C] = 1; } } }
    return Object.keys(out).map(Number);
  }
  function hasMove(b) {
    var i, j, t, ok = false, dirs;
    for (i = 0; i < C * R && !ok; i++) {
      dirs = [];
      if (i % C < C - 1) { dirs.push(i + 1); } if (Math.floor(i / C) < R - 1) { dirs.push(i + C); }
      for (j = 0; j < dirs.length && !ok; j++) { t = b[i]; b[i] = b[dirs[j]]; b[dirs[j]] = t; if (matches(b).length) { ok = true; } t = b[i]; b[i] = b[dirs[j]]; b[dirs[j]] = t; }
    }
    return ok;
  }
  function genBoard() {
    var b, i, g = 0, m;
    do {
      b = []; for (i = 0; i < C * R; i++) { b.push(rnd(NT)); }
      for (g = 0; g < 50; g++) { m = matches(b); if (!m.length) { break; } m.forEach(function (x) { b[x] = rnd(NT); }); }
    } while (matches(b).length || !hasMove(b));
    return b;
  }
  function reset() { keyq.length = 0; return { b: genBoard(), sel: -1, cur: 0, kb: false, moves: MOVES, score: 0, chain: 0, best: 0, pops: [], fx: [], shake: 0, over: 0, msg: 0, msgTxt: '' }; }
  function resolve(s) {
    var chain = 0, m, g = 0, c, r, col, k, gain, lastGain = 0;
    while (g++ < 30) {
      m = matches(s.b); if (!m.length) { break; } chain++;
      gain = (10 * m.length + (m.length > 3 ? 10 * (m.length - 3) : 0)) * chain; s.score += gain; lastGain += gain;
      m.forEach(function (i) { s.fx.push({ x: BX + (i % C) * CELL + CELL / 2, y: BY + Math.floor(i / C) * CELL + CELL / 2, t: 0.4, c: s.b[i] }); s.b[i] = -1; });
      s.pops.push({ x: BX + (m[0] % C) * CELL + CELL / 2, y: BY + Math.floor(m[0] / C) * CELL, t: 0.9, txt: '+' + gain + (chain > 1 ? ' x' + chain : '') });
      for (c = 0; c < C; c++) { col = []; for (r = R - 1; r >= 0; r--) { if (s.b[r * C + c] >= 0) { col.push(s.b[r * C + c]); } } while (col.length < R) { col.push(rnd(NT)); } for (r = 0; r < R; r++) { s.b[(R - 1 - r) * C + c] = col[r]; } }
    }
    if (chain > s.best) { s.best = chain; }
    return chain;
  }
  function trySwap(s, i, j) {
    var t = s.b[i]; s.b[i] = s.b[j]; s.b[j] = t;
    if (!matches(s.b).length) { t = s.b[i]; s.b[i] = s.b[j]; s.b[j] = t; s.shake = 0.3; s.msg = 0.9; s.msgTxt = KG.t('nomatch', 'No match there'); s.sel = -1; return false; }
    s.moves--; s.sel = -1; resolve(s);
    if (s.moves <= 0) { s.over = 1.4; return true; }
    if (!hasMove(s.b)) { s.b = genBoard(); s.msg = 1.2; s.msgTxt = KG.t('shuffle', 'New den!'); }
    return true;
  }
  function adj(a, b) { var d = Math.abs(a - b); return (d === C) || (d === 1 && Math.floor(a / C) === Math.floor(b / C)); }
  function select(s, i) { if (s.sel < 0) { s.sel = i; } else if (s.sel === i) { s.sel = -1; } else if (adj(s.sel, i)) { trySwap(s, s.sel, i); } else { s.sel = i; } }
  function update(s, dt, inp) {
    var i;
    if (s.shake > 0) { s.shake -= dt; } if (s.msg > 0) { s.msg -= dt; }
    for (i = s.pops.length - 1; i >= 0; i--) { s.pops[i].t -= dt; if (s.pops[i].t <= 0) { s.pops.splice(i, 1); } }
    for (i = s.fx.length - 1; i >= 0; i--) { s.fx[i].t -= dt; if (s.fx[i].t <= 0) { s.fx.splice(i, 1); } }
    if (s.over > 0) { s.over -= dt; inp.taps.length = 0; keyq.length = 0; if (s.over <= 0) { KL.finish(s.score); s.over = -1; } return; }
    if (s.over < 0) { return; }
    inp.taps.splice(0).forEach(function (t) {
      if (t.key) { return; }
      var c = Math.floor((t.x - BX) / CELL), r = Math.floor((t.y - BY) / CELL);
      if (c >= 0 && c < C && r >= 0 && r < R && s.over === 0) { s.kb = false; s.cur = r * C + c; select(s, r * C + c); }
    });
    keyq.splice(0).forEach(function (k) {
      if (s.over !== 0) { return; }
      var cx = s.cur % C, cy = Math.floor(s.cur / C), d = null;
      if (k === 'ArrowLeft' || k === 'a') { d = [-1, 0]; } else if (k === 'ArrowRight' || k === 'd') { d = [1, 0]; } else if (k === 'ArrowUp' || k === 'w') { d = [0, -1]; } else if (k === 'ArrowDown' || k === 's') { d = [0, 1]; }
      s.kb = true;
      if (d) {
        var nx = cx + d[0], ny = cy + d[1]; if (nx < 0 || nx >= C || ny < 0 || ny >= R) { return; }
        if (s.sel >= 0) { trySwap(s, s.sel, ny * C + nx); s.cur = ny * C + nx; } else { s.cur = ny * C + nx; }
      } else if (k === ' ' || k === 'Enter') { select(s, s.cur); }
    });
  }
  function shape(c, type, x, y, r) {
    c.beginPath();
    if (type === 0) { c.arc(x, y, r, 0, 6.3); } else if (type === 1) { c.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7); } else if (type === 2) { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.closePath(); } else if (type === 3) { c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); } else if (type === 4) { var a, k; for (k = 0; k < 10; k++) { a = -1.57 + k * 0.628; c.lineTo(x + Math.cos(a) * (k % 2 ? r * 0.5 : r), y + Math.sin(a) * (k % 2 ? r * 0.5 : r)); } c.closePath(); } else { for (var j = 0; j < 6; j++) { c.lineTo(x + Math.cos(j * 1.047) * r, y + Math.sin(j * 1.047) * r); } c.closePath(); }
  }
  function draw(s, c, d) {
    d.sky();
    var r, col, i, t, sh = s.shake > 0 ? Math.sin(s.shake * 80) * 3 : 0;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(BX - 6, BY - 6, C * CELL + 12, R * CELL + 12);
    for (r = 0; r < R; r++) { for (col = 0; col < C; col++) { c.fillStyle = (r + col) % 2 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.07)'; c.fillRect(BX + col * CELL, BY + r * CELL, CELL, CELL); } }
    for (i = 0; i < C * R; i++) {
      t = s.b[i]; var cx = BX + (i % C) * CELL + CELL / 2 + (i === s.sel ? sh : 0), cy = BY + Math.floor(i / C) * CELL + CELL / 2;
      (function (t, cx, cy) { d.img('t' + t, cx, cy, 50, 50, function () { c.fillStyle = COLORS[t]; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; shape(c, t, cx, cy, 21); c.fill(); c.stroke(); }); }(t, cx, cy));
    }
    s.fx.forEach(function (f) { c.globalAlpha = f.t * 2; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(f.x, f.y, 14 + (0.4 - f.t) * 60, 0, 6.3); c.stroke(); c.globalAlpha = 1; });
    if (s.sel >= 0) { c.strokeStyle = '#fde047'; c.lineWidth = 4; c.strokeRect(BX + (s.sel % C) * CELL + 2, BY + Math.floor(s.sel / C) * CELL + 2, CELL - 4, CELL - 4); }
    if (s.kb) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([6, 4]); c.strokeRect(BX + (s.cur % C) * CELL + 5, BY + Math.floor(s.cur / C) * CELL + 5, CELL - 10, CELL - 10); c.setLineDash([]); }
    d.text(KG.t('moves', 'Swaps left'), 535, 60, 18, '#fff', 'center'); d.text(String(s.moves), 535, 108, 44, '#fde047', 'center');
    d.text(KG.t('best', 'Best chain'), 535, 160, 16, '#fff', 'center'); d.text(String(s.best), 535, 190, 26, '#fff', 'center');
    d.text(KG.t('hint', 'Tap one tile, then a neighbor'), 535, 262, 13, 'rgba(255,255,255,.85)', 'center'); d.text(KG.t('hint2', 'Arrows + Space also work'), 535, 282, 13, 'rgba(255,255,255,.85)', 'center');
    s.pops.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 2); d.text(p.txt, p.x, p.y - (0.9 - p.t) * 24, 20, '#fff', 'center'); c.globalAlpha = 1; });
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(BX, 180, C * CELL, 44); d.text(s.msgTxt, BX + C * CELL / 2, 212, 26, '#fff', 'center'); }
  }
  if (!listening) { listening = true; window.addEventListener('keydown', function (e) { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter', 'a', 'd', 'w', 's'].indexOf(e.key) >= 0) { keyq.push(e.key); } }); }
  KL.run({ width: W, height: H, name: 'Den Swap', how: 'Tap one tile, then tap a tile next to it to swap them. Line up three or more of the same picture in a row or column and they disappear, and new ones fall in. Chains of matches score extra. You can also use the arrow keys to move and Space to pick a tile, then an arrow to swap. You have 25 swaps. A swap that makes no match does not count.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: s.moves }; } });
  if (window.__kgTestHook) { window.__DS = { C: C, R: R, CELL: CELL, BX: BX, BY: BY, NT: NT, MOVES: MOVES, matches: matches, hasMove: hasMove }; }
}());
