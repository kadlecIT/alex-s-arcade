/* Dots and Boxes - GPL-3.0-or-later - Kadlec IT Services. Play the computer (easy or smart) or a friend. No network, no storage. */
(function () {
  'use strict';
  var SLUG = 'dots-and-boxes', SIZE = 480, M = 44;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('board'), g = cv.getContext('2d'), msg = $('msg'), helpEl = $('help');
  var COL = { 1: '#2F6FE0', 2: '#F28C28' }, FILL = { 1: 'rgba(47,111,224,.28)', 2: 'rgba(242,140,40,.30)' };
  var S = { n: 4, mode: 'smart', own: [], box: [], turn: 1, score: { 1: 0, 2: 0 }, over: true, cur: [0, 1], kb: false, hover: null, busy: false, left: 0 };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function send(type, score) { try { if (window.parent !== window) { window.parent.postMessage({ type: type, slug: SLUG, score: score }, '*'); } } catch (e) { /* no parent */ } }
  function L() { return 2 * S.n + 1; }
  function isEdge(R, C) { return R >= 0 && C >= 0 && R < L() && C < L() && ((R + C) % 2 === 1); }
  function step() { return (SIZE - 2 * M) / S.n; }
  function pt(R, C) { return [M + C * step() / 2, M + R * step() / 2]; }
  function edgeList() { var out = []; for (var R = 0; R < L(); R++) { for (var C = 0; C < L(); C++) { if (isEdge(R, C)) { out.push([R, C]); } } } return out; }
  function drawn(R, C) { return S.own[R][C] > 0; }
  function boxSides(R, C) { return (drawn(R - 1, C) ? 1 : 0) + (drawn(R + 1, C) ? 1 : 0) + (drawn(R, C - 1) ? 1 : 0) + (drawn(R, C + 1) ? 1 : 0); }
  function boxesOfEdge(R, C) { return (R % 2 === 0) ? [[R - 1, C], [R + 1, C]] : [[R, C - 1], [R, C + 1]]; }
  function validBox(R, C) { return R > 0 && C > 0 && R < L() - 1 && C < L() - 1 && R % 2 === 1 && C % 2 === 1; }

  function render() {
    g.fillStyle = '#F5F8FD'; g.fillRect(0, 0, SIZE, SIZE);
    var n = S.n, st = step(), R, C, p, q;
    for (R = 1; R < L(); R += 2) { for (C = 1; C < L(); C += 2) {
      var o = S.box[R][C]; if (o) {
        p = pt(R - 1, C - 1); g.fillStyle = FILL[o]; g.fillRect(p[0] + 4, p[1] + 4, st - 8, st - 8);
        g.fillStyle = COL[o]; g.font = '900 ' + Math.floor(st * 0.4) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(o), p[0] + st / 2, p[1] + st / 2 + 2);
      } } }
    g.lineCap = 'round';
    edgeList().forEach(function (e) {
      var a = pt(e[0] + (e[0] % 2 ? -1 : 0), e[1] + (e[1] % 2 ? -1 : 0)), b = pt(e[0] + (e[0] % 2 ? 1 : 0), e[1] + (e[1] % 2 ? 1 : 0));
      var o2 = S.own[e[0]][e[1]];
      if (o2) { g.strokeStyle = COL[o2]; g.lineWidth = 10; } else { g.strokeStyle = '#D5DCEB'; g.lineWidth = 3; }
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    });
    var hl = S.kb ? S.cur : S.hover;
    if (hl && !S.over && !S.busy && isEdge(hl[0], hl[1]) && !drawn(hl[0], hl[1])) {
      var a2 = pt(hl[0] + (hl[0] % 2 ? -1 : 0), hl[1] + (hl[1] % 2 ? -1 : 0)), b2 = pt(hl[0] + (hl[0] % 2 ? 1 : 0), hl[1] + (hl[1] % 2 ? 1 : 0));
      g.strokeStyle = S.turn === 1 ? 'rgba(47,111,224,.55)' : 'rgba(242,140,40,.6)'; g.lineWidth = 12; g.beginPath(); g.moveTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); g.stroke();
    } else if (S.kb && hl && !S.over && isEdge(hl[0], hl[1])) {
      var a3 = pt(hl[0] + (hl[0] % 2 ? -1 : 0), hl[1] + (hl[1] % 2 ? -1 : 0)), b3 = pt(hl[0] + (hl[0] % 2 ? 1 : 0), hl[1] + (hl[1] % 2 ? 1 : 0));
      g.strokeStyle = '#14213D'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(a3[0], a3[1]); g.lineTo(b3[0], b3[1]); g.stroke(); g.setLineDash([]);
    }
    g.fillStyle = '#14213D';
    for (R = 0; R <= n; R++) { for (C = 0; C <= n; C++) { p = pt(R * 2, C * 2); g.beginPath(); g.arc(p[0], p[1], 8, 0, 6.2832); g.fill(); } }
  }

  function updateHud() {
    $('c1').textContent = String(S.score[1]); $('c2').textContent = String(S.score[2]);
    $('s1').classList.toggle('turn', !S.over && S.turn === 1); $('s2').classList.toggle('turn', !S.over && S.turn === 2);
    if (S.over) { return; }
    helpEl.textContent = S.mode === 'two' ? 'Player ' + S.turn + ', draw a line.' : (S.turn === 1 ? 'Your turn. Draw a line between two dots.' : 'Computer is thinking...');
  }

  function place(R, C, who) {
    S.own[R][C] = who; var got = 0;
    boxesOfEdge(R, C).forEach(function (b) { if (validBox(b[0], b[1]) && !S.box[b[0]][b[1]] && boxSides(b[0], b[1]) === 4) { S.box[b[0]][b[1]] = who; S.score[who]++; S.left--; got++; } });
    return got;
  }
  function afterPlace(got, who) {
    if (S.left === 0) { finish(); return; }
    if (!got) { S.turn = who === 1 ? 2 : 1; }
    updateHud(); render();
    if (S.mode !== 'two' && S.turn === 2) { S.busy = true; window.setTimeout(computerMove, 550); } else { S.busy = false; }
  }
  function play(R, C) {
    if (S.over || S.busy || !isEdge(R, C) || drawn(R, C)) { return; }
    var who = S.turn, got = place(R, C, who);
    if (got) { send('kg-score', S.score[1] * 10); }
    afterPlace(got, who);
  }

  /* ---------- computer ---------- */
  function freeEdges() { return edgeList().filter(function (e) { return !drawn(e[0], e[1]); }); }
  function completes(e) { return boxesOfEdge(e[0], e[1]).some(function (b) { return validBox(b[0], b[1]) && !S.box[b[0]][b[1]] && boxSides(b[0], b[1]) === 3; }); }
  function givesThird(e) { return boxesOfEdge(e[0], e[1]).some(function (b) { return validBox(b[0], b[1]) && !S.box[b[0]][b[1]] && boxSides(b[0], b[1]) === 2; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  /* how many boxes would the other side grab in a row if we draw this edge? (greedy simulation) */
  function cost(e) {
    var saved = JSON.stringify([S.own, S.box]), grabbed = 0, R = e[0], C = e[1];
    S.own[R][C] = 3;
    var guard = 0;
    for (;;) {
      var take = freeEdges().filter(completes); if (!take.length || guard++ > 80) { break; }
      var t = take[0]; S.own[t[0]][t[1]] = 3;
      boxesOfEdge(t[0], t[1]).forEach(function (b) { if (validBox(b[0], b[1]) && !S.box[b[0]][b[1]] && boxSides(b[0], b[1]) === 4) { S.box[b[0]][b[1]] = 3; grabbed++; } });
    }
    var back = JSON.parse(saved); S.own = back[0]; S.box = back[1];
    return grabbed;
  }
  function computerMove() {
    if (S.over) { return; }
    var free = freeEdges(), take = free.filter(completes), choice;
    if (S.mode === 'easy') {
      choice = (take.length && Math.random() < 0.7) ? pick(take) : pick(free);
    } else if (take.length) {
      choice = pick(take);
    } else {
      var safe = free.filter(function (e) { return !givesThird(e); });
      if (safe.length) { choice = pick(safe); }
      else {
        var best = 999, pool = [];
        free.forEach(function (e) { var c = cost(e); if (c < best) { best = c; pool = [e]; } else if (c === best) { pool.push(e); } });
        choice = pick(pool);
      }
    }
    var got = place(choice[0], choice[1], 2);
    S.busy = false; afterPlace(got, 2);
  }

  function finish() {
    S.over = true; S.busy = false; updateHud(); render();
    var a = S.score[1], b = S.score[2], title, text;
    if (S.mode === 'two') { title = a === b ? 'It is a tie!' : 'Player ' + (a > b ? 1 : 2) + ' wins!'; text = 'Player 1 got ' + a + ' boxes and Player 2 got ' + b + '. Good game, both of you!'; }
    else { title = a > b ? 'You win!' : a === b ? 'It is a tie!' : 'Computer wins this time'; text = 'You got ' + a + ' boxes and the computer got ' + b + '.' + (a > b ? '' : ' Try again!'); var sc = a * 10 + (a > b ? 50 : 0); text += ' You scored ' + sc + ' points.'; send('kg-score', sc); send('kg-gameover', sc); }
    window.setTimeout(function () { $('mtitle').textContent = title; $('mtext').textContent = text; msg.hidden = false; var f = $('modes').querySelector('button'); if (f) { f.focus(); } }, 700);
  }

  function start(mode) {
    S.mode = mode; var l = L(), R, C; S.own = []; S.box = [];
    for (R = 0; R < l; R++) { S.own.push([]); S.box.push([]); for (C = 0; C < l; C++) { S.own[R].push(0); S.box[R].push(0); } }
    S.score = { 1: 0, 2: 0 }; S.turn = 1; S.over = false; S.busy = false; S.left = S.n * S.n; S.kb = false; S.hover = null; S.cur = [0, 1];
    $('n1').textContent = mode === 'two' ? 'Player 1' : 'You'; $('n2').textContent = mode === 'two' ? 'Player 2' : 'Computer';
    msg.hidden = true; updateHud(); render(); cv.focus();
  }

  function toLattice(e) {
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * SIZE, y = (e.clientY - r.top) / r.height * SIZE, best = null, bd = 1e9, st = step();
    edgeList().forEach(function (ed) {
      var a = pt(ed[0] + (ed[0] % 2 ? -1 : 0), ed[1] + (ed[1] % 2 ? -1 : 0)), b = pt(ed[0] + (ed[0] % 2 ? 1 : 0), ed[1] + (ed[1] % 2 ? 1 : 0));
      var dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
      var d = Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy));
      if (d < bd) { bd = d; best = ed; }
    });
    return bd < st * 0.42 ? best : null;
  }
  cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') { return; } S.kb = false; S.hover = toLattice(e); render(); });
  cv.addEventListener('pointerleave', function () { S.hover = null; render(); });
  cv.addEventListener('click', function (e) { var ed = toLattice(e); S.kb = false; if (ed) { play(ed[0], ed[1]); } });
  cv.addEventListener('focus', function () { render(); }); cv.addEventListener('blur', function () { render(); });

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !msg.hidden || S.over) { return; }
    var k = e.key, R = S.cur[0], C = S.cur[1], n2 = 2 * S.n, h = R % 2 === 0, minR = h ? 0 : 1, maxR = h ? n2 : n2 - 1, minC = h ? 1 : 0, maxC = h ? n2 - 1 : n2;
    if (k === 'ArrowLeft') { C = Math.max(minC, C - 2); } else if (k === 'ArrowRight') { C = Math.min(maxC, C + 2); }
    else if (k === 'ArrowUp') { R = Math.max(minR, R - 2); } else if (k === 'ArrowDown') { R = Math.min(maxR, R + 2); }
    else if (k === 'r' || k === 'R') { if (h) { R = Math.min(R + 1, n2 - 1); C = C - 1; } else { R = R - 1; C = Math.min(C + 1, n2 - 1); } }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); S.kb = true; play(S.cur[0], S.cur[1]); render(); return; }
    else { return; }
    e.preventDefault(); S.kb = true; S.cur = [R, C]; render();
    helpEl.textContent = (R % 2 === 0 ? 'Horizontal' : 'Vertical') + ' line' + (drawn(R, C) ? ' (already drawn)' : '') + '. Enter draws it.';
  });

  $('menu').addEventListener('click', function () { S.over = true; S.busy = false; $('mtitle').textContent = 'Dots and Boxes'; $('mtext').textContent = 'Pick a board size and an opponent.'; msg.hidden = false; var f = $('modes').querySelector('button'); if (f) { f.focus(); } });
  Array.prototype.forEach.call($('sizes').children, function (b) {
    b.addEventListener('click', function () { S.n = +b.getAttribute('data-n'); Array.prototype.forEach.call($('sizes').children, function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); });
  });
  [['smart', 'Play the computer (smart)'], ['easy', 'Play the computer (easy)'], ['two', 'Two players']].forEach(function (m) {
    var b = el('button', 'pill' + (m[0] === 'two' ? ' alt' : ''), m[1]); b.type = 'button'; b.addEventListener('click', function () { start(m[0]); }); $('modes').appendChild(b);
  });
  start('smart'); S.over = true; msg.hidden = false; updateHud(); helpEl.textContent = '';
})();
