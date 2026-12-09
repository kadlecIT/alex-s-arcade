/* Odd Animal Out - original Kadlec Arcade game (find the one that is different). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, NTYPES = 8, GOAL = 30, START = 45, MAXT = 60;
  var DIMS = [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [6, 4]];
  var COLORS = ['#f59e0b', '#38bdf8', '#a78bfa', '#4ade80', '#f87171', '#fde047', '#fb923c', '#2dd4bf'];
  var keyq = [], listening = false;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function layout(s) {
    var dm = DIMS[Math.min(s.found, DIMS.length - 1)], cols = dm[0], rows = dm[1], cell = Math.min(100, Math.floor(600 / cols), Math.floor(300 / rows));
    s.cols = cols; s.rows = rows; s.cell = cell; s.x0 = Math.round((W - cols * cell) / 2); s.y0 = 56 + Math.round((H - 56 - 10 - rows * cell) / 2);
    var a = rnd(NTYPES), b = (a + 1 + rnd(NTYPES - 1)) % NTYPES, i; s.items = []; for (i = 0; i < cols * rows; i++) { s.items.push(a); }
    s.odd = rnd(cols * rows); s.items[s.odd] = b; s.cur = Math.min(s.cur, cols * rows - 1);
  }
  function reset() { keyq.length = 0; var s = { t: START, found: 0, score: 0, cur: 0, kb: false, pops: [], shake: 0, flash: 0, over: 0, bonus: 0, done: false, miss: 0 }; layout(s); return s; }
  function pick(s, i) {
    if (i === s.odd) {
      s.found++; s.score += 10 + Math.min(s.found, 7) * 2; s.t = Math.min(MAXT, s.t + 1); s.flash = 0.2;
      s.pops.push({ x: s.x0 + (i % s.cols) * s.cell + s.cell / 2, y: s.y0 + Math.floor(i / s.cols) * s.cell, t: 0.6, txt: '+1s' });
      if (s.found >= GOAL) { s.done = true; s.bonus = 100; s.over = 2.2; s.pops.push({ x: W / 2, y: 200, t: 2, txt: KG.t('done', 'All 30 found! +100') }); return; }
      layout(s);
    } else { s.t = Math.max(0, s.t - 2); s.miss++; s.shake = 0.3; s.pops.push({ x: s.x0 + (i % s.cols) * s.cell + s.cell / 2, y: s.y0 + Math.floor(i / s.cols) * s.cell, t: 0.7, txt: '-2s' }); }
  }
  function update(s, dt, inp) {
    var i;
    if (s.shake > 0) { s.shake -= dt; } if (s.flash > 0) { s.flash -= dt; }
    for (i = s.pops.length - 1; i >= 0; i--) { s.pops[i].t -= dt; if (s.pops[i].t <= 0) { s.pops.splice(i, 1); } }
    if (s.over > 0) { s.over -= dt; inp.taps.length = 0; keyq.length = 0; if (s.over <= 0) { KL.finish(s.score + s.bonus); s.over = -1; } return; }
    if (s.over < 0) { return; }
    s.t -= dt; if (s.t <= 0) { s.t = 0; s.over = 1.0; inp.taps.length = 0; keyq.length = 0; return; }
    inp.taps.splice(0).forEach(function (p) {
      if (p.key || s.over !== 0) { return; }
      var c = Math.floor((p.x - s.x0) / s.cell), r = Math.floor((p.y - s.y0) / s.cell);
      if (c >= 0 && c < s.cols && r >= 0 && r < s.rows) { s.kb = false; s.cur = r * s.cols + c; pick(s, r * s.cols + c); }
    });
    keyq.splice(0).forEach(function (k) {
      if (s.over !== 0) { return; }
      var cx = s.cur % s.cols, cy = Math.floor(s.cur / s.cols); s.kb = true;
      if (k === 'ArrowLeft' || k === 'a') { cx = Math.max(0, cx - 1); } else if (k === 'ArrowRight' || k === 'd') { cx = Math.min(s.cols - 1, cx + 1); } else if (k === 'ArrowUp' || k === 'w') { cy = Math.max(0, cy - 1); } else if (k === 'ArrowDown' || k === 's') { cy = Math.min(s.rows - 1, cy + 1); } else if (k === ' ' || k === 'Enter') { pick(s, s.cur); return; }
      s.cur = cy * s.cols + cx;
    });
  }
  function shape(c, type, x, y, r) {
    c.beginPath();
    if (type === 0) { c.arc(x, y, r, 0, 6.3); } else if (type === 1) { c.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7); } else if (type === 2) { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.closePath(); } else if (type === 3) { c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); } else if (type === 4) { var a, k; for (k = 0; k < 10; k++) { a = -1.57 + k * 0.628; c.lineTo(x + Math.cos(a) * (k % 2 ? r * 0.5 : r), y + Math.sin(a) * (k % 2 ? r * 0.5 : r)); } c.closePath(); } else if (type === 5) { for (var j = 0; j < 6; j++) { c.lineTo(x + Math.cos(j * 1.047) * r, y + Math.sin(j * 1.047) * r); } c.closePath(); } else if (type === 6) { c.rect(x - r, y - r * 0.5, r * 2, r); } else { c.moveTo(x - r, y + r * 0.8); c.lineTo(x + r, y + r * 0.8); c.lineTo(x + r, y - r * 0.2); c.lineTo(x, y - r); c.lineTo(x - r, y - r * 0.2); c.closePath(); }
  }
  function draw(s, c, d) {
    d.sky();
    var i, sh = s.shake > 0 ? Math.sin(s.shake * 90) * 4 : 0;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(s.x0 - 6 + sh, s.y0 - 6, s.cols * s.cell + 12, s.rows * s.cell + 12);
    for (i = 0; i < s.items.length; i++) {
      (function (t, cx, cy, sz) { c.fillStyle = (Math.floor(i / s.cols) + i % s.cols) % 2 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.08)'; c.fillRect(cx - s.cell / 2 + sh, cy - s.cell / 2, s.cell, s.cell); d.img('a' + t, cx + sh, cy, sz, sz, function () { c.fillStyle = COLORS[t]; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; shape(c, t, cx + sh, cy, sz * 0.4); c.fill(); c.stroke(); }); }(s.items[i], s.x0 + (i % s.cols) * s.cell + s.cell / 2, s.y0 + Math.floor(i / s.cols) * s.cell + s.cell / 2, s.cell * 0.8));
    }
    if (s.kb) { c.strokeStyle = '#fde047'; c.lineWidth = 3; c.setLineDash([6, 4]); c.strokeRect(s.x0 + (s.cur % s.cols) * s.cell + 3, s.y0 + Math.floor(s.cur / s.cols) * s.cell + 3, s.cell - 6, s.cell - 6); c.setLineDash([]); }
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(20, 24, 600, 14); c.fillStyle = s.t < 8 ? '#f87171' : '#fde047'; c.fillRect(20, 24, 600 * s.t / MAXT, 14);
    d.text(KG.t('time', 'Time') + ' ' + Math.ceil(s.t), 20, 18, 14, '#fff', 'left'); d.text(KG.t('extra', 'Found') + ' ' + s.found + ' / ' + GOAL, 620, 18, 14, '#fff', 'right');
    d.text(KG.t('hint', 'Tap the animal that is different'), W / 2, 18, 13, 'rgba(255,255,255,.85)', 'center');
    s.pops.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 2); d.text(p.txt, p.x, p.y - (0.7 - Math.min(0.7, p.t)) * 24, 20, '#fff', 'center'); c.globalAlpha = 1; });
  }
  if (!listening) { listening = true; window.addEventListener('keydown', function (e) { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter', 'a', 'd', 'w', 's'].indexOf(e.key) >= 0) { keyq.push(e.key); } }); }
  KL.run({ width: W, height: H, name: 'Odd Animal Out', how: 'All the pictures look the same except one. Tap the one that is different! Each right tap adds one second to the clock and the grid gets bigger. A wrong tap costs two seconds. Find 30 odd ones for a bonus. You can also use the arrow keys to move and Space to pick.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: s.found }; } });
  if (window.__kgTestHook) { window.__OA = { GOAL: GOAL, START: START, MAXT: MAXT, DIMS: DIMS }; }
}());
