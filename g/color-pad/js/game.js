/* Color Pad - GPL-3.0-or-later - Kadlec IT Services. Draw, fill and color original pictures. No network, no storage, no downloads. */
(function () {
  'use strict';
  var N = 640, $ = function (id) { return document.getElementById(id); };
  var paint = $('paint'), lines = $('lines'), cur = $('cur'), pg = paint.getContext('2d', { willReadFrequently: true }), lg = lines.getContext('2d', { willReadFrequently: true }), cg = cur.getContext('2d');
  var COLORS = ['#E53935', '#FB8C00', '#FDD835', '#7CB342', '#2E7D32', '#26C6DA', '#1E88E5', '#3949AB', '#8E24AA', '#EC407A', '#8D6E63', '#14213D', '#FFFFFF'];
  var NAMES = ['red', 'orange', 'yellow', 'light green', 'dark green', 'sky blue', 'blue', 'indigo', 'purple', 'pink', 'brown', 'black', 'white'];
  var S = { tool: 'brush', color: 0, size: 14, page: null, undo: [], down: false, x: 320, y: 320, kb: false, drawing: false, last: null };
  var helpEl = $('help'), msg = $('msg');

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function say(t) { helpEl.textContent = t; }

  /* ---------- line art (all original, drawn in code) ---------- */
  var INK = '#14213D';
  function strokeShape(g, fn) { g.beginPath(); fn(g); g.stroke(); }
  function poly(g, pts) { g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) { g.lineTo(pts[i][0], pts[i][1]); } g.closePath(); }
  function circle(g, x, y, r) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); }
  function cloud(g, x, y, s) {
    g.moveTo(x, y); g.quadraticCurveTo(x - 30 * s, y, x - 24 * s, y - 24 * s); g.quadraticCurveTo(x - 26 * s, y - 56 * s, x + 6 * s, y - 46 * s);
    g.quadraticCurveTo(x + 22 * s, y - 76 * s, x + 52 * s, y - 52 * s); g.quadraticCurveTo(x + 86 * s, y - 56 * s, x + 80 * s, y - 24 * s); g.quadraticCurveTo(x + 100 * s, y, x + 70 * s, y); g.closePath();
  }
  function band(g, cx, cy, r1, r2) { g.moveTo(cx - r2, cy); g.arc(cx, cy, r2, Math.PI, 0); g.lineTo(cx + r1, cy); g.arc(cx, cy, r1, 0, Math.PI, true); g.closePath(); }
  function sun(g, x, y, r) { circle(g, x, y, r); }
  function rays(g, x, y, r) { for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; g.moveTo(x + (r + 14) * Math.cos(a), y + (r + 14) * Math.sin(a)); g.lineTo(x + (r + 44) * Math.cos(a), y + (r + 44) * Math.sin(a)); } }
  function flower(g, x, y, stemH) {
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; circle(g, x + 44 * Math.cos(a), y + 44 * Math.sin(a), 30); }
    circle(g, x, y, 24);
    g.moveTo(x - 6, y + 74); g.lineTo(x - 6, y + stemH); g.lineTo(x + 6, y + stemH); g.lineTo(x + 6, y + 74);
  }
  var PAGES = [
    { id: 'blank', name: 'Blank page', draw: function () {} },
    { id: 'ark', name: "Noah's Ark", draw: function (g) {
      strokeShape(g, function (g) { band(g, 320, 300, 150, 190); }); strokeShape(g, function (g) { band(g, 320, 300, 110, 150); }); strokeShape(g, function (g) { band(g, 320, 300, 70, 110); });
      strokeShape(g, function (g) { cloud(g, 56, 290, 0.85); }); strokeShape(g, function (g) { cloud(g, 520, 290, 0.8); });
      strokeShape(g, function (g) { poly(g, [[60, 390], [580, 390], [520, 520], [120, 520]]); });
      strokeShape(g, function (g) { poly(g, [[190, 390], [190, 300], [320, 220], [450, 300], [450, 390]]); });
      strokeShape(g, function (g) { circle(g, 260, 340, 22); circle(g, 380, 340, 22); });
      strokeShape(g, function (g) { poly(g, [[300, 390], [300, 345], [340, 345], [340, 390]]); });
      strokeShape(g, function (g) { g.moveTo(40, 580); g.quadraticCurveTo(100, 540, 160, 580); g.quadraticCurveTo(220, 620, 280, 580); g.quadraticCurveTo(340, 540, 400, 580); g.quadraticCurveTo(460, 620, 520, 580); g.quadraticCurveTo(560, 555, 600, 580); });
    } },
    { id: 'fish', name: 'Big Fish', draw: function (g) {
      strokeShape(g, function (g) { g.moveTo(90, 320); g.quadraticCurveTo(190, 150, 380, 190); g.quadraticCurveTo(460, 210, 490, 300); g.lineTo(580, 210); g.lineTo(560, 320); g.lineTo(580, 430); g.lineTo(490, 340); g.quadraticCurveTo(460, 430, 380, 450); g.quadraticCurveTo(190, 490, 90, 320); g.closePath(); });
      strokeShape(g, function (g) { circle(g, 200, 290, 30); }); strokeShape(g, function (g) { circle(g, 208, 292, 10); });
      strokeShape(g, function (g) { g.moveTo(290, 190); g.quadraticCurveTo(330, 100, 400, 195); g.closePath(); });
      strokeShape(g, function (g) { g.moveTo(300, 450); g.quadraticCurveTo(330, 520, 390, 448); g.closePath(); });
      strokeShape(g, function (g) { poly(g, [[320, 250], [370, 300], [320, 350], [270, 300]]); });
      strokeShape(g, function (g) { circle(g, 90, 160, 26); circle(g, 140, 90, 18); circle(g, 60, 80, 12); circle(g, 520, 540, 24); circle(g, 570, 500, 14); });
    } },
    { id: 'house', name: 'Little House', draw: function (g) {
      strokeShape(g, function (g) { poly(g, [[140, 330], [140, 560], [440, 560], [440, 330]]); });
      strokeShape(g, function (g) { poly(g, [[110, 340], [290, 180], [470, 340]]); });
      strokeShape(g, function (g) { poly(g, [[360, 235], [360, 150], [410, 150], [410, 280]]); });
      strokeShape(g, function (g) { poly(g, [[250, 560], [250, 440], [330, 440], [330, 560]]); });
      strokeShape(g, function (g) { poly(g, [[170, 390], [170, 450], [225, 450], [225, 390]]); poly(g, [[355, 390], [355, 420], [410, 420], [410, 390]]); });
      strokeShape(g, function (g) { sun(g, 540, 90, 36); }); 
      strokeShape(g, function (g) { poly(g, [[506, 560], [506, 460], [526, 460], [526, 560]]); });
      strokeShape(g, function (g) { circle(g, 516, 410, 56); });
      strokeShape(g, function (g) { g.moveTo(20, 575); g.lineTo(620, 575); });
    } },
    { id: 'garden', name: 'Flowers', draw: function (g) {
      strokeShape(g, function (g) { flower(g, 170, 200, 560); }); strokeShape(g, function (g) { flower(g, 450, 280, 560); });
      strokeShape(g, function (g) { sun(g, 560, 70, 34); });
      strokeShape(g, function (g) { g.moveTo(20, 600); g.lineTo(620, 600); });
    } },
    { id: 'rainbow', name: 'Rainbow', draw: function (g) {
      for (var i = 0; i < 5; i++) { (function (i) { strokeShape(g, function (g) { band(g, 320, 430, 290 - (i + 1) * 40, 290 - i * 40); }); })(i); }
      strokeShape(g, function (g) { cloud(g, 40, 500, 1.0); }); strokeShape(g, function (g) { cloud(g, 460, 500, 1.0); });
      strokeShape(g, function (g) { sun(g, 90, 90, 36); });
    } }
  ];

  /* ---------- state ---------- */
  function snapshot() { try { S.undo.push(pg.getImageData(0, 0, N, N)); if (S.undo.length > 20) { S.undo.shift(); } } catch (e) { /* ignore */ } }
  function newPage(p) {
    S.page = p; S.undo = []; pg.fillStyle = '#FFFFFF'; pg.fillRect(0, 0, N, N); lg.clearRect(0, 0, N, N);
    lg.lineWidth = 8; lg.strokeStyle = INK; lg.lineJoin = 'round'; lg.lineCap = 'round'; p.draw(lg);
    if (p.id === 'house' || p.id === 'ark') { /* sun rays only for the house */ }
    if (p.id === 'house') { strokeShape(lg, function (g) { rays(g, 540, 90, 36); }); }
    S.hasLines = p.id !== 'blank'; msg.hidden = true; S.down = false; cur.focus(); drawCursor(); say('Pick a color and tap the picture. Fill colors a whole area.');
  }
  function drawCursor() {
    cg.clearRect(0, 0, N, N);
    if (!S.kb) { return; }
    cg.lineWidth = 3; cg.strokeStyle = '#14213D'; cg.beginPath(); cg.arc(S.x, S.y, S.tool === 'fill' ? 14 : Math.max(8, S.size / 2 + 3), 0, 6.2832); cg.stroke();
    cg.strokeStyle = '#fff'; cg.lineWidth = 2; cg.beginPath(); cg.arc(S.x, S.y, S.tool === 'fill' ? 11 : Math.max(5, S.size / 2), 0, 6.2832); cg.stroke();
    if (S.down) { cg.fillStyle = COLORS[S.color]; cg.beginPath(); cg.arc(S.x, S.y, 4, 0, 6.2832); cg.fill(); }
  }

  /* ---------- drawing ---------- */
  function stroke(x0, y0, x1, y1) {
    pg.lineCap = 'round'; pg.lineJoin = 'round'; pg.lineWidth = S.tool === 'erase' ? Math.max(S.size, 18) : S.size; pg.strokeStyle = S.tool === 'erase' ? '#FFFFFF' : COLORS[S.color];
    pg.beginPath(); pg.moveTo(x0, y0); pg.lineTo(x1 + 0.01, y1); pg.stroke();
  }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function fillAt(sx, sy) {
    sx = Math.max(0, Math.min(N - 1, Math.round(sx))); sy = Math.max(0, Math.min(N - 1, Math.round(sy)));
    var L = lg.getImageData(0, 0, N, N).data;
    if (L[(sy * N + sx) * 4 + 3] >= 70) { say('That is on a line. Tap inside a shape instead.'); return; }
    snapshot();
    var img = pg.getImageData(0, 0, N, N), d = img.data, seed = [d[(sy * N + sx) * 4], d[(sy * N + sx) * 4 + 1], d[(sy * N + sx) * 4 + 2]], rgb = hex(COLORS[S.color]), useLines = S.hasLines;
    if (!useLines && Math.abs(seed[0] - rgb[0]) + Math.abs(seed[1] - rgb[1]) + Math.abs(seed[2] - rgb[2]) < 8) { S.undo.pop(); return; }
    var seen = new Uint8Array(N * N), stack = [sy * N + sx], n = 0;
    function open(p) {
      if (seen[p]) { return false; }
      if (useLines) { return L[p * 4 + 3] < 70; }
      var o = p * 4; return Math.abs(d[o] - seed[0]) + Math.abs(d[o + 1] - seed[1]) + Math.abs(d[o + 2] - seed[2]) < 150 && L[o + 3] < 70;
    }
    while (stack.length) {
      var p = stack.pop(); if (!open(p)) { continue; }
      var y = (p / N) | 0, x = p - y * N, l = x, r = x;
      while (l > 0 && open(y * N + l - 1)) { l--; } while (r < N - 1 && open(y * N + r + 1)) { r++; }
      for (var i = l; i <= r; i++) {
        var q = y * N + i; seen[q] = 1; var o = q * 4; d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255; n++;
        if (y > 0 && !seen[q - N]) { stack.push(q - N); } if (y < N - 1 && !seen[q + N]) { stack.push(q + N); }
      }
    }
    /* soften the edge: also color the faint anti-aliased pixels next to the area */
    if (useLines) { for (var k = 0; k < N * N; k++) { if (!seen[k] && L[k * 4 + 3] > 0 && L[k * 4 + 3] < 70) { var nb = (k % N > 0 && seen[k - 1]) || (k % N < N - 1 && seen[k + 1]) || (k >= N && seen[k - N]) || (k < N * N - N && seen[k + N]); if (nb) { var o2 = k * 4; d[o2] = rgb[0]; d[o2 + 1] = rgb[1]; d[o2 + 2] = rgb[2]; } } } }
    pg.putImageData(img, 0, 0); say('Filled!');
  }
  function pos(e) { var r = cur.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N]; }
  cur.addEventListener('pointerdown', function (e) {
    if (!S.page) { return; } e.preventDefault(); S.kb = false; drawCursor(); var p = pos(e);
    try { cur.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    if (S.tool === 'fill') { fillAt(p[0], p[1]); return; }
    snapshot(); S.drawing = true; S.last = p; stroke(p[0], p[1], p[0], p[1]);
  });
  cur.addEventListener('pointermove', function (e) { if (!S.drawing) { return; } var p = pos(e); stroke(S.last[0], S.last[1], p[0], p[1]); S.last = p; });
  function up() { S.drawing = false; }
  cur.addEventListener('pointerup', up); cur.addEventListener('pointercancel', up);

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !msg.hidden || !S.page) { return; }
    if (document.activeElement && document.activeElement !== cur && document.activeElement !== document.body) { return; }
    var k = e.key, step = e.shiftKey ? 40 : 12, dx = 0, dy = 0;
    if (k === 'ArrowLeft') { dx = -step; } else if (k === 'ArrowRight') { dx = step; } else if (k === 'ArrowUp') { dy = -step; } else if (k === 'ArrowDown') { dy = step; }
    else if (k === ' ' || k === 'Enter') { e.preventDefault(); S.kb = true; if (S.tool === 'fill') { fillAt(S.x, S.y); } else { S.down = !S.down; if (S.down) { snapshot(); stroke(S.x, S.y, S.x, S.y); } say(S.down ? 'Pen down. Arrow keys draw.' : 'Pen up.'); } drawCursor(); return; }
    else if (k === 'u' || k === 'U') { undo(); return; }
    else if (k === 'c' || k === 'C') { setColor((S.color + 1) % COLORS.length); say('Color: ' + NAMES[S.color]); return; }
    else if (k === 't' || k === 'T') { setTool(S.tool === 'brush' ? 'fill' : S.tool === 'fill' ? 'erase' : 'brush'); say('Tool: ' + S.tool); return; }
    else { return; }
    e.preventDefault(); S.kb = true; var nx = Math.max(0, Math.min(N, S.x + dx)), ny = Math.max(0, Math.min(N, S.y + dy));
    if (S.down && S.tool !== 'fill') { stroke(S.x, S.y, nx, ny); } S.x = nx; S.y = ny; drawCursor();
  });

  function undo() { var s = S.undo.pop(); if (s) { pg.putImageData(s, 0, 0); say('Undone.'); } else { say('Nothing to undo.'); } }
  function setTool(t) { S.tool = t; ['brush', 'fill', 'erase'].forEach(function (x) { $('t-' + x).setAttribute('aria-pressed', x === t ? 'true' : 'false'); }); S.down = false; drawCursor(); }
  function setColor(i) { S.color = i; Array.prototype.forEach.call($('palette').children, function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); if (S.tool === 'erase') { setTool('brush'); } }
  ['brush', 'fill', 'erase'].forEach(function (t) { $('t-' + t).addEventListener('click', function () { setTool(t); cur.focus(); }); });
  $('undo').addEventListener('click', function () { undo(); });
  $('clear').addEventListener('click', function () { snapshot(); pg.fillStyle = '#FFFFFF'; pg.fillRect(0, 0, N, N); say('Cleared. Use Undo to bring it back.'); });
  $('menu').addEventListener('click', function () { msg.hidden = false; var f = $('pics').querySelector('button'); if (f) { f.focus(); } });
  Array.prototype.forEach.call($('sizes').children, function (b) { b.addEventListener('click', function () { S.size = +b.getAttribute('data-s'); Array.prototype.forEach.call($('sizes').children, function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); if (S.tool === 'fill') { setTool('brush'); } cur.focus(); drawCursor(); }); });
  COLORS.forEach(function (c, i) { var b = el('button', 'sw c' + i); b.type = 'button'; b.setAttribute('aria-label', NAMES[i]); b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'); b.addEventListener('click', function () { setColor(i); cur.focus(); }); $('palette').appendChild(b); });
  PAGES.forEach(function (p) { var b = el('button', 'pill', p.name); b.type = 'button'; b.addEventListener('click', function () { newPage(p); }); $('pics').appendChild(b); });
  pg.fillStyle = '#FFFFFF'; pg.fillRect(0, 0, N, N);
})();
