/* Checkers (American rules) - GPL-3.0-or-later - Kadlec IT Services. Play the computer or a friend. No network, no storage. */
(function () {
  'use strict';
  var SLUG = 'checkers', SIZE = 480, SQ = 60;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('board'), g = cv.getContext('2d'), msg = $('msg'), helpEl = $('help');
  /* board: 64 cells, index = r*8+c. 1 red man, 2 red king, -1 cream man, -2 cream king. Red starts at the bottom and moves up. */
  var S = { b: [], turn: 1, mode: 'normal', sel: -1, chain: -1, dests: [], over: true, busy: false, cur: 52, kb: false, quiet: 0, caps: 0, last: [] };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function send(type, score) { try { if (window.parent !== window) { window.parent.postMessage({ type: type, slug: SLUG, score: score }, '*'); } } catch (e) { /* no parent */ } }
  function side(v) { return v > 0 ? 1 : v < 0 ? -1 : 0; }

  function fresh() {
    var b = [], r, c;
    for (r = 0; r < 8; r++) { for (c = 0; c < 8; c++) { var v = 0; if ((r + c) % 2 === 1) { if (r < 3) { v = -1; } else if (r > 4) { v = 1; } } b.push(v); } }
    return b;
  }

  /* ---------- rules ---------- */
  function dirsFor(v) { var s = side(v), fwd = -s, out = [[fwd, -1], [fwd, 1]]; if (Math.abs(v) === 2) { out.push([-fwd, -1], [-fwd, 1]); } return out; }
  function kingRow(s) { return s === 1 ? 0 : 7; }
  /* all jump chains from a square: returns [{path:[...], caps:[...]}] */
  function jumpsFrom(b, pos, v, path, caps, out) {
    var r = (pos / 8) | 0, c = pos % 8, found = false, s = side(v);
    dirsFor(v).forEach(function (d) {
      var r1 = r + d[0], c1 = c + d[1], r2 = r + 2 * d[0], c2 = c + 2 * d[1];
      if (r2 < 0 || r2 > 7 || c2 < 0 || c2 > 7) { return; }
      var mid = r1 * 8 + c1, land = r2 * 8 + c2;
      if (side(b[mid]) === -s && b[mid] !== 99 && b[land] === 0) {
        found = true;
        var saved = b[mid]; b[mid] = 99;
        var promoted = Math.abs(v) === 1 && r2 === kingRow(s);
        var np = path.concat([land]), nc = caps.concat([mid]);
        if (promoted) { out.push({ path: np, caps: nc }); } else { jumpsFrom(b, land, v, np, nc, out); }
        b[mid] = saved;
      }
    });
    if (!found && caps.length) { out.push({ path: path, caps: caps }); }
  }
  function movesFor(b, s) {
    var jumps = [], steps = [], i, v;
    for (i = 0; i < 64; i++) {
      v = b[i]; if (side(v) !== s) { continue; }
      b[i] = 0; jumpsFrom(b, i, v, [i], [], jumps); b[i] = v;
      var r = (i / 8) | 0, c = i % 8;
      dirsFor(v).forEach(function (d) { var r1 = r + d[0], c1 = c + d[1]; if (r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8 && b[r1 * 8 + c1] === 0) { steps.push({ path: [i, r1 * 8 + c1], caps: [] }); } });
    }
    return jumps.length ? jumps : steps;
  }
  function applyMove(b, m) {
    var from = m.path[0], to = m.path[m.path.length - 1], v = b[from]; b[from] = 0;
    m.caps.forEach(function (x) { b[x] = 0; });
    if (Math.abs(v) === 1 && ((to / 8) | 0) === kingRow(side(v))) { v = 2 * side(v); }
    b[to] = v;
  }

  /* ---------- computer ---------- */
  function evaluate(b) {
    var sc = 0, i, v, r;
    for (i = 0; i < 64; i++) {
      v = b[i]; if (!v) { continue; }
      r = (i / 8) | 0; var c = i % 8, s = side(v), val = Math.abs(v) === 2 ? 170 : 100 + (s === 1 ? (7 - r) : r) * 4;
      if (c > 1 && c < 6 && r > 1 && r < 6) { val += 3; }
      sc += s * val;
    }
    return sc;
  }
  function search(b, s, depth, alpha, beta, noise) {
    var ms = movesFor(b, s);
    if (!ms.length) { return -9000 - depth; }
    if (depth === 0) { return s * evaluate(b) + (noise ? (Math.random() - 0.5) * noise : 0); }
    var best = -1e9, i;
    for (i = 0; i < ms.length; i++) {
      var nb = b.slice(); applyMove(nb, ms[i]);
      var sc = -search(nb, -s, depth - 1, -beta, -alpha, noise);
      if (sc > best) { best = sc; }
      if (best > alpha) { alpha = best; }
      if (alpha >= beta) { break; }
    }
    return best;
  }
  function chooseAI(s) {
    var ms = movesFor(S.b, s), depth = S.mode === 'easy' ? 1 : 5, noise = S.mode === 'easy' ? 160 : 0, best = -1e9, pool = [];
    ms.forEach(function (m) {
      var nb = S.b.slice(); applyMove(nb, m);
      var sc = -search(nb, -s, depth - 1, -1e9, 1e9, noise) + (noise ? (Math.random() - 0.5) * noise : Math.random() * 0.5);
      if (sc > best + 0.0001) { best = sc; pool = [m]; } else if (Math.abs(sc - best) <= 0.0001) { pool.push(m); }
    });
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* ---------- drawing ---------- */
  function sqXY(i) { return [(i % 8) * SQ, ((i / 8) | 0) * SQ]; }
  function piece(i, v) {
    var xy = sqXY(i), x = xy[0] + SQ / 2, y = xy[1] + SQ / 2, red = v > 0;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x + 1, y + 4, 24, 0, 6.2832); g.fill();
    g.fillStyle = red ? '#D64545' : '#F6EFE0'; g.beginPath(); g.arc(x, y, 24, 0, 6.2832); g.fill();
    g.lineWidth = 3; g.strokeStyle = red ? '#8E1F1F' : '#B9A98A'; g.stroke();
    g.lineWidth = 2; g.strokeStyle = red ? '#F08A8A' : '#D9CBAE'; g.beginPath(); g.arc(x, y, 16, 0, 6.2832); g.stroke();
    if (Math.abs(v) === 2) {
      g.fillStyle = '#FFC93C'; g.strokeStyle = '#8A6100'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x - 12, y + 8); g.lineTo(x - 13, y - 8); g.lineTo(x - 6, y - 1); g.lineTo(x, y - 10); g.lineTo(x + 6, y - 1); g.lineTo(x + 13, y - 8); g.lineTo(x + 12, y + 8); g.closePath(); g.fill(); g.stroke();
    }
  }
  function movable() {
    var s = S.turn, out = {}; movesFor(S.b, s).forEach(function (m) { out[m.path[0]] = true; }); return out;
  }
  function render() {
    var i, xy;
    for (i = 0; i < 64; i++) {
      xy = sqXY(i); g.fillStyle = ((((i / 8) | 0) + i % 8) % 2 === 1) ? '#8B5A2B' : '#F3E3C3'; g.fillRect(xy[0], xy[1], SQ, SQ);
    }
    S.last.forEach(function (i2) { xy = sqXY(i2); g.fillStyle = 'rgba(255,201,60,.35)'; g.fillRect(xy[0], xy[1], SQ, SQ); });
    var mv = (!S.over && !S.busy && S.sel < 0) ? movable() : {};
    for (i = 0; i < 64; i++) {
      if (S.b[i]) { piece(i, S.b[i]); }
      if (mv[i] && (S.mode === 'two' || S.turn === 1)) { xy = sqXY(i); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.arc(xy[0] + SQ / 2, xy[1] + SQ / 2, 28, 0, 6.2832); g.stroke(); g.setLineDash([]); }
    }
    if (S.sel >= 0) { xy = sqXY(S.sel); g.strokeStyle = '#FFC93C'; g.lineWidth = 5; g.beginPath(); g.arc(xy[0] + SQ / 2, xy[1] + SQ / 2, 29, 0, 6.2832); g.stroke(); }
    S.dests.forEach(function (d) { xy = sqXY(d); g.fillStyle = 'rgba(94,224,184,.9)'; g.beginPath(); g.arc(xy[0] + SQ / 2, xy[1] + SQ / 2, 11, 0, 6.2832); g.fill(); g.strokeStyle = '#14213D'; g.lineWidth = 2; g.stroke(); });
    if (S.kb && !S.over) { xy = sqXY(S.cur); g.strokeStyle = '#14213D'; g.lineWidth = 4; g.strokeRect(xy[0] + 3, xy[1] + 3, SQ - 6, SQ - 6); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(xy[0] + 6, xy[1] + 6, SQ - 12, SQ - 12); }
  }
  function counts() { var a = 0, b = 0; S.b.forEach(function (v) { if (v > 0) { a++; } else if (v < 0) { b++; } }); return [a, b]; }
  function updateHud() {
    var c = counts(); $('c1').textContent = String(c[0]); $('c2').textContent = String(c[1]);
    $('s1').classList.toggle('turn', !S.over && S.turn === 1); $('s2').classList.toggle('turn', !S.over && S.turn === -1);
    if (S.over) { return; }
    var who = S.mode === 'two' ? (S.turn === 1 ? 'Red' : 'Cream') + ', your turn.' : (S.turn === 1 ? 'Your turn.' : 'Computer is thinking...');
    var forced = movesFor(S.b, S.turn); var mustJump = forced.length && forced[0].caps.length;
    if (S.chain >= 0) { who = 'Keep jumping with the same piece!'; } else if (mustJump && (S.mode === 'two' || S.turn === 1)) { who += ' You must jump!'; }
    helpEl.textContent = who;
  }

  /* ---------- play ---------- */
  function humanTurn() { return S.mode === 'two' || S.turn === 1; }
  function stepsFor(from) {
    var ms = movesFor(S.b, S.turn).filter(function (m) { return m.path[0] === from; });
    return ms;
  }
  function select(i) {
    S.sel = i; S.dests = [];
    stepsFor(i).forEach(function (m) { if (S.dests.indexOf(m.path[1]) < 0) { S.dests.push(m.path[1]); } });
  }
  function onSquare(i) {
    if (S.over || S.busy || !humanTurn()) { return; }
    if (S.dests.indexOf(i) >= 0) { doStep(i); return; }
    if (S.chain >= 0) { return; }
    if (side(S.b[i]) === S.turn && stepsFor(i).length) { select(i); } else { S.sel = -1; S.dests = []; }
    render();
  }
  function doStep(to) {
    var from = S.sel, m = stepsFor(from).filter(function (x) { return x.path[1] === to; })[0];
    var v = S.b[from], first = m.path.slice(0, 2), cap = m.caps.length ? [m.caps[0]] : [];
    var before = S.chain >= 0 ? 0 : 0; void before;
    var s = S.turn;
    S.b[from] = 0; cap.forEach(function (x) { S.b[x] = 0; });
    var crowned = Math.abs(v) === 1 && ((to / 8) | 0) === kingRow(s); if (crowned) { v = 2 * s; }
    S.b[to] = v; S.last = [from, to];
    if (cap.length) { S.caps++; S.quiet = 0; if (s === 1) { send('kg-score', S.caps * 10); } } else { S.quiet++; }
    if (crowned) { S.quiet = 0; }
    /* more jumps for this piece? */
    var more = [];
    if (cap.length && !crowned) { var tmp = S.b.slice(); tmp[to] = 0; jumpsFrom(tmp, to, v, [to], [], more); more = more.filter(function (x) { return x.caps.length; }); }
    if (more.length) { S.chain = to; select(to); S.dests = []; more.forEach(function (x) { if (S.dests.indexOf(x.path[1]) < 0) { S.dests.push(x.path[1]); } }); S.cur = to; updateHud(); render(); return; }
    endTurn();
  }
  function endTurn() {
    S.chain = -1; S.sel = -1; S.dests = []; S.turn = -S.turn;
    updateHud(); render();
    if (!movesFor(S.b, S.turn).length) { finish(S.turn === 1 ? -1 : 1); return; }
    if (S.quiet >= 80) { finish(0); return; }
    if (S.mode !== 'two' && S.turn === -1) { S.busy = true; window.setTimeout(aiTurn, 500); }
  }
  function aiTurn() {
    if (S.over) { return; }
    var m = chooseAI(-1), k = 0;
    (function stepAnim() {
      if (S.over) { return; }
      var from = m.path[k], to = m.path[k + 1], v = S.b[from];
      S.b[from] = 0; if (m.caps[k] !== undefined) { S.b[m.caps[k]] = 0; S.quiet = 0; }
      var crowned = Math.abs(v) === 1 && ((to / 8) | 0) === 7; if (crowned) { v = -2; S.quiet = 0; }
      S.b[to] = v; S.last = [from, to];
      if (m.caps.length === 0) { S.quiet++; }
      k++; updateHud(); render();
      if (k < m.path.length - 1) { window.setTimeout(stepAnim, 380); } else { S.busy = false; endTurn(); }
    })();
  }
  function finish(w) {
    S.over = true; S.busy = false; updateHud(); render();
    var title, text, sc = S.caps * 10 + (w === 1 && S.mode !== 'two' ? 100 : 0);
    if (S.mode === 'two') { title = w === 0 ? 'It is a draw!' : (w === 1 ? 'Red' : 'Cream') + ' wins!'; text = 'Good game, both of you!'; }
    else { title = w === 1 ? 'You win!' : w === 0 ? 'It is a draw!' : 'Computer wins this time'; text = (w === 1 ? 'Great jumping! ' : w === 0 ? 'Nobody could break through. ' : 'Try again! ') + 'You scored ' + sc + ' points.'; send('kg-score', sc); send('kg-gameover', sc); }
    window.setTimeout(function () { $('mtitle').textContent = title; $('mtext').textContent = text; msg.hidden = false; var f = $('modes').querySelector('button'); if (f) { f.focus(); } }, 800);
  }
  function start(mode) {
    S.mode = mode; S.b = fresh(); S.turn = 1; S.sel = -1; S.chain = -1; S.dests = []; S.over = false; S.busy = false; S.quiet = 0; S.caps = 0; S.last = []; S.kb = false; S.cur = 5 * 8 + 0;
    $('n1').textContent = mode === 'two' ? 'Red' : 'You (red)'; $('n2').textContent = mode === 'two' ? 'Cream' : 'Computer';
    msg.hidden = true; updateHud(); render(); cv.focus();
  }

  cv.addEventListener('click', function (e) {
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * SIZE, y = (e.clientY - r.top) / r.height * SIZE;
    S.kb = false; var i = Math.floor(y / SQ) * 8 + Math.floor(x / SQ); S.cur = i; onSquare(i);
  });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !msg.hidden || S.over) { return; }
    var k = e.key, r = (S.cur / 8) | 0, c = S.cur % 8;
    if (k === 'ArrowLeft') { c = Math.max(0, c - 1); } else if (k === 'ArrowRight') { c = Math.min(7, c + 1); }
    else if (k === 'ArrowUp') { r = Math.max(0, r - 1); } else if (k === 'ArrowDown') { r = Math.min(7, r + 1); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); S.kb = true; onSquare(S.cur); render(); return; }
    else if (k === 'Escape') { if (S.chain < 0) { S.sel = -1; S.dests = []; render(); } return; }
    else { return; }
    e.preventDefault(); S.kb = true; S.cur = r * 8 + c; render();
  });
  $('menu').addEventListener('click', function () { S.over = true; S.busy = false; $('mtitle').textContent = 'Checkers'; $('mtext').textContent = 'Pick an opponent to start a new game.'; msg.hidden = false; var f = $('modes').querySelector('button'); if (f) { f.focus(); } });
  [['normal', 'Play the computer (normal)'], ['easy', 'Play the computer (easy)'], ['two', 'Two players']].forEach(function (m) {
    var b = el('button', 'pill' + (m[0] === 'two' ? ' alt' : ''), m[1]); b.type = 'button'; b.addEventListener('click', function () { start(m[0]); }); $('modes').appendChild(b);
  });
  S.b = fresh(); S.over = true; render(); helpEl.textContent = '';
})();
