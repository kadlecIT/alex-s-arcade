/* Sudoku - GPL-3.0-or-later - Kadlec IT Services. Original generator with a unique-solution check. 4x4, 6x6 and 9x9. No network, no storage. */
(function () {
  'use strict';
  var SLUG = 'sudoku';
  var LEVELS = [
    { id: '4', label: '4 x 4 Easy', n: 4, bw: 2, bh: 2, clues: 8, base: 100 },
    { id: '6', label: '6 x 6 Easy', n: 6, bw: 3, bh: 2, clues: 18, base: 200 },
    { id: '9e', label: '9 x 9 Easy', n: 9, bw: 3, bh: 3, clues: 40, base: 300 },
    { id: '9m', label: '9 x 9 Medium', n: 9, bw: 3, bh: 3, clues: 32, base: 500 }
  ];
  var $ = function (id) { return document.getElementById(id); };
  var boardEl = $('board'), padEl = $('pad'), helpEl = $('help'), msg = $('msg');
  var S = { lv: null, n: 9, sol: [], cur: [], given: [], hinted: [], sel: 0, hints: 0, t0: 0, timer: 0, over: true, cells: [] };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function send(type, score) { try { if (window.parent !== window) { window.parent.postMessage({ type: type, slug: SLUG, score: score }, '*'); } } catch (e) { /* no parent */ } }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- generator ---------- */
  function Solver(lv, grid) {
    this.n = lv.n; this.bw = lv.bw; this.bh = lv.bh; this.g = grid.slice();
    this.r = []; this.c = []; this.b = [];
    for (var i = 0; i < this.n; i++) { this.r.push(0); this.c.push(0); this.b.push(0); }
    for (var k = 0; k < this.n * this.n; k++) { if (this.g[k]) { this.mark(k, this.g[k], true); } }
  }
  Solver.prototype.box = function (k) { var n = this.n, row = Math.floor(k / n), col = k % n; return Math.floor(row / this.bh) * (n / this.bw) + Math.floor(col / this.bw); };
  Solver.prototype.mark = function (k, v, on) {
    var n = this.n, bit = 1 << v, row = Math.floor(k / n), col = k % n, bx = this.box(k);
    if (on) { this.r[row] |= bit; this.c[col] |= bit; this.b[bx] |= bit; } else { this.r[row] &= ~bit; this.c[col] &= ~bit; this.b[bx] &= ~bit; }
  };
  Solver.prototype.run = function (limit, randomize) {
    var self = this, n = this.n, count = 0, first = null, all = (1 << (n + 1)) - 2;
    function rec() {
      var best = -1, bestMask = 0, bestCount = 99;
      for (var k = 0; k < n * n; k++) {
        if (self.g[k]) { continue; }
        var used = self.r[Math.floor(k / n)] | self.c[k % n] | self.b[self.box(k)], free = all & ~used, cnt = 0, m = free;
        while (m) { cnt++; m &= m - 1; }
        if (cnt < bestCount) { best = k; bestMask = free; bestCount = cnt; if (cnt <= 1) { break; } }
      }
      if (best < 0) { count++; if (!first) { first = self.g.slice(); } return count >= limit; }
      if (bestCount === 0) { return false; }
      var vals = [];
      for (var v = 1; v <= n; v++) { if (bestMask & (1 << v)) { vals.push(v); } }
      if (randomize) { shuffle(vals); }
      for (var i = 0; i < vals.length; i++) {
        self.g[best] = vals[i]; self.mark(best, vals[i], true);
        var stop = rec();
        self.mark(best, vals[i], false); self.g[best] = 0;
        if (stop) { return true; }
      }
      return false;
    }
    rec();
    return { count: count, first: first };
  };
  function generate(lv) {
    var total = lv.n * lv.n, empty = [], i;
    for (i = 0; i < total; i++) { empty.push(0); }
    var sol = new Solver(lv, empty).run(1, true).first;
    var puz = sol.slice(), order = shuffle(Array.apply(null, Array(total)).map(function (_, k) { return k; })), clues = total;
    for (i = 0; i < order.length && clues > lv.clues; i++) {
      var k = order[i], keep = puz[k];
      puz[k] = 0;
      if (new Solver(lv, puz).run(2, false).count !== 1) { puz[k] = keep; } else { clues--; }
    }
    return { sol: sol, puz: puz };
  }

  /* ---------- board ---------- */
  function build() {
    var lv = S.lv, n = lv.n;
    boardEl.className = 'board n' + n; boardEl.textContent = ''; S.cells = [];
    for (var k = 0; k < n * n; k++) {
      var row = Math.floor(k / n), col = k % n;
      var b = el('button', 'cell'); b.type = 'button'; b.setAttribute('data-k', String(k)); b.setAttribute('tabindex', '-1');
      if (row > 0 && row % lv.bh === 0) { b.classList.add('bt'); }
      if (col > 0 && col % lv.bw === 0) { b.classList.add('bl'); }
      b.addEventListener('click', onCell);
      boardEl.appendChild(b); S.cells.push(b);
    }
    padEl.textContent = '';
    for (var v = 1; v <= n; v++) {
      var p = el('button', 'pill', String(v)); p.type = 'button'; p.setAttribute('data-v', String(v)); p.setAttribute('aria-label', 'Number ' + v);
      p.addEventListener('click', onPad); padEl.appendChild(p);
    }
    var er = el('button', 'pill alt erase', 'Erase'); er.type = 'button'; er.setAttribute('data-v', '0'); er.addEventListener('click', onPad); padEl.appendChild(er);
  }
  function conflicts() {
    var n = S.n, bad = {}, lv = S.lv, i, j;
    function boxOf(k) { var row = Math.floor(k / n), col = k % n; return Math.floor(row / lv.bh) * (n / lv.bw) + Math.floor(col / lv.bw); }
    for (i = 0; i < n * n; i++) {
      if (!S.cur[i]) { continue; }
      for (j = i + 1; j < n * n; j++) {
        if (S.cur[j] !== S.cur[i]) { continue; }
        if (Math.floor(i / n) === Math.floor(j / n) || i % n === j % n || boxOf(i) === boxOf(j)) { bad[i] = true; bad[j] = true; }
      }
    }
    return bad;
  }
  function render() {
    var n = S.n, bad = conflicts(), selVal = S.cur[S.sel], sr = Math.floor(S.sel / n), sc = S.sel % n, lv = S.lv, anyBad = false;
    var selBox = Math.floor(sr / lv.bh) * (n / lv.bw) + Math.floor(sc / lv.bw);
    for (var k = 0; k < n * n; k++) {
      var c = S.cells[k], row = Math.floor(k / n), col = k % n, v = S.cur[k];
      c.textContent = v ? String(v) : '';
      var inBox = Math.floor(row / lv.bh) * (n / lv.bw) + Math.floor(col / lv.bw) === selBox;
      c.classList.toggle('given', !!S.given[k]);
      c.classList.toggle('hinted', !!S.hinted[k]);
      c.classList.toggle('bad', !!bad[k]);
      c.classList.toggle('sel', k === S.sel);
      c.classList.toggle('same', k !== S.sel && !!selVal && v === selVal);
      c.classList.toggle('peer', k !== S.sel && !(selVal && v === selVal) && (row === sr || col === sc || inBox));
      c.setAttribute('tabindex', k === S.sel ? '0' : '-1');
      c.setAttribute('aria-label', 'Row ' + (row + 1) + ', column ' + (col + 1) + ', ' + (v ? v : 'empty') + (S.given[k] ? ', given' : '') + (bad[k] ? ', clashes' : ''));
      if (bad[k]) { anyBad = true; }
    }
    var counts = {}; S.cur.forEach(function (v) { if (v) { counts[v] = (counts[v] || 0) + 1; } });
    Array.prototype.forEach.call(padEl.children, function (p) { var v = +p.getAttribute('data-v'); p.classList.toggle('done', v > 0 && counts[v] >= n); });
    helpEl.textContent = anyBad ? 'Red squares have a number that repeats. Can you fix it?' : (S.over ? '' : 'Tap a square, then a number.');
  }
  function setCell(k, v) {
    if (S.over || S.given[k]) { return; }
    S.cur[k] = v; S.hinted[k] = false; render(); checkWin();
  }
  function onCell(e) { S.sel = +e.currentTarget.getAttribute('data-k'); render(); e.currentTarget.focus(); }
  function onPad(e) { setCell(S.sel, +e.currentTarget.getAttribute('data-v')); }

  function fmt(s) { return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function tick() { $('time').textContent = fmt(Math.floor((Date.now() - S.t0) / 1000)); }
  function checkWin() {
    var n = S.n, total = n * n, i;
    for (i = 0; i < total; i++) { if (!S.cur[i]) { return; } }
    if (Object.keys(conflicts()).length) { return; }
    S.over = true; window.clearInterval(S.timer);
    var secs = Math.floor((Date.now() - S.t0) / 1000), base = S.lv.base;
    var score = Math.max(25, base + Math.max(0, Math.floor(base / 2) - Math.floor(secs / 2)) - S.hints * 25);
    send('kg-score', score); send('kg-gameover', score);
    $('mtitle').textContent = 'Solved!';
    $('mtext').textContent = 'You finished in ' + fmt(secs) + ' with ' + S.hints + (S.hints === 1 ? ' hint' : ' hints') + '. You scored ' + score + ' points. Try another puzzle!';
    msg.hidden = false; var f = $('cats').querySelector('button'); if (f) { f.focus(); }
  }
  function hint() {
    if (S.over) { return; }
    var n = S.n, k = S.sel;
    if (S.given[k] || S.cur[k] === S.sol[k]) {
      var open = [];
      for (var i = 0; i < n * n; i++) { if (S.cur[i] !== S.sol[i]) { open.push(i); } }
      if (!open.length) { return; }
      k = open[Math.floor(Math.random() * open.length)];
    }
    S.sel = k; S.cur[k] = S.sol[k]; S.hinted[k] = true; S.hints++; $('hints').textContent = String(S.hints);
    render(); checkWin();
  }

  function start(id) {
    var lv = LEVELS.filter(function (l) { return l.id === id; })[0];
    helpEl.textContent = 'Making a puzzle...';
    msg.hidden = true;
    window.setTimeout(function () {
      var g = generate(lv);
      S.lv = lv; S.n = lv.n; S.sol = g.sol; S.cur = g.puz.slice(); S.given = g.puz.map(function (v) { return v > 0; }); S.hinted = g.puz.map(function () { return false; });
      S.hints = 0; S.over = false; S.sel = S.given.indexOf(false); if (S.sel < 0) { S.sel = 0; }
      $('hints').textContent = '0'; build(); render();
      window.clearInterval(S.timer); S.t0 = Date.now(); tick(); S.timer = window.setInterval(tick, 1000);
      S.cells[S.sel].focus();
    }, 30);
  }
  function showMenu(title, text) { $('mtitle').textContent = title; $('mtext').textContent = text; msg.hidden = false; var f = $('cats').querySelector('button'); if (f) { f.focus(); } }
  function buildMenu() {
    var cats = $('cats'); cats.textContent = '';
    LEVELS.forEach(function (lv) { var b = el('button', 'pill', lv.label); b.type = 'button'; b.addEventListener('click', function () { start(lv.id); }); cats.appendChild(b); });
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !msg.hidden || S.over) { return; }
    var n = S.n, k = S.sel, row = Math.floor(k / n), col = k % n, key = e.key, handled = true;
    if (key === 'ArrowLeft') { col = Math.max(0, col - 1); } else if (key === 'ArrowRight') { col = Math.min(n - 1, col + 1); }
    else if (key === 'ArrowUp') { row = Math.max(0, row - 1); } else if (key === 'ArrowDown') { row = Math.min(n - 1, row + 1); }
    else if (key >= '1' && key <= '9' && +key <= n) { setCell(k, +key); e.preventDefault(); return; }
    else if (key === 'Backspace' || key === 'Delete' || key === '0') { setCell(k, 0); e.preventDefault(); return; }
    else if (key === 'h' || key === 'H') { hint(); return; }
    else { handled = false; }
    if (handled) { e.preventDefault(); S.sel = row * n + col; render(); S.cells[S.sel].focus(); }
  });
  $('hint').addEventListener('click', hint);
  $('menu').addEventListener('click', function () { window.clearInterval(S.timer); S.over = true; showMenu('Sudoku', 'Pick a puzzle size.'); });

  buildMenu(); showMenu('Sudoku', 'Fill the grid so every row, column and box has each number once. Use the arrow keys and number keys, or tap.');
})();
