/* Sand Maze - original Kadlec Arcade game (three mazes between walls of water). MIT (c) 2026 Kadlec IT Services.
 * Every maze is made fresh by a depth-first carve, so there is exactly one clean way through plus little dead ends. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, STEP = 0.11;
  var LEVELS = [{ c: 8, r: 6, cell: 52 }, { c: 11, r: 8, cell: 42 }, { c: 14, r: 10, cell: 34 }];
  var DIRS = [{ k: 'ArrowUp', a: 'w', dx: 0, dy: -1, b: 1 }, { k: 'ArrowRight', a: 'd', dx: 1, dy: 0, b: 2 }, { k: 'ArrowDown', a: 's', dx: 0, dy: 1, b: 4 }, { k: 'ArrowLeft', a: 'a', dx: -1, dy: 0, b: 8 }];
  function opp(b) { return b === 1 ? 4 : b === 4 ? 1 : b === 2 ? 8 : 2; }
  function carve(L) {
    var n = L.c * L.r, open = [], seen = [], i, st = [0];
    for (i = 0; i < n; i++) { open.push(0); seen.push(false); } seen[0] = true;
    while (st.length) {
      var cur = st[st.length - 1], x = cur % L.c, y = Math.floor(cur / L.c), opts = [];
      DIRS.forEach(function (d) { var nx = x + d.dx, ny = y + d.dy; if (nx >= 0 && ny >= 0 && nx < L.c && ny < L.r && !seen[ny * L.c + nx]) { opts.push(d); } });
      if (!opts.length) { st.pop(); continue; }
      var d = opts[Math.floor(Math.random() * opts.length)], nb = (y + d.dy) * L.c + x + d.dx;
      open[cur] |= d.b; open[nb] |= opp(d.b); seen[nb] = true; st.push(nb);
    }
    return open;
  }
  function bfsFrom(open, L, start) {
    var dist = {}, q = [start]; dist[start] = 0;
    while (q.length) { var c = q.shift(), x = c % L.c, y = Math.floor(c / L.c); DIRS.forEach(function (d) { if ((open[c] & d.b) && dist[(y + d.dy) * L.c + x + d.dx] === undefined) { dist[(y + d.dy) * L.c + x + d.dx] = dist[c] + 1; q.push((y + d.dy) * L.c + x + d.dx); } }); }
    return dist;
  }
  function newMaze(s) {
    var L = LEVELS[s.round], open = carve(L), dist = bfsFrom(open, L, 0), far = 0, i;
    for (i = 0; i < L.c * L.r; i++) { if (dist[i] > dist[far]) { far = i; } }
    var shells = [], tries = 0; while (shells.length < 5 && tries++ < 200) { var p = Math.floor(Math.random() * L.c * L.r); if (p !== 0 && p !== far && shells.indexOf(p) < 0) { shells.push(p); } }
    s.L = L; s.open = open; s.goal = far; s.shells = shells; s.got = 0; s.cx = 0; s.cy = 0; s.px = 0; s.py = 0; s.mv = null; s.t = 0; s.msg = 0; s.pops = [];
    s.ox = Math.round((W - L.c * L.cell) / 2); s.oy = 46;
  }
  function reset() { var s = { round: 0, score: 0, facing: 1 }; newMaze(s); return s; }
  function tryStep(s, d) {
    var cell = s.cy * s.L.c + s.cx; if (!(s.open[cell] & d.b)) { return false; }
    s.mv = { fx: s.cx, fy: s.cy, tx: s.cx + d.dx, ty: s.cy + d.dy, t: 0 }; if (d.dx) { s.facing = d.dx; } return true;
  }
  function wantDir(s, inp) {
    var k = inp.keys, i;
    for (i = 0; i < 4; i++) { if (k[DIRS[i].k] || k[DIRS[i].a]) { return [DIRS[i]]; } }
    if (inp.down) {
      var cxp = s.ox + (s.cx + 0.5) * s.L.cell, cyp = s.oy + (s.cy + 0.5) * s.L.cell, dx = inp.x - cxp, dy = inp.y - cyp;
      if (Math.abs(dx) < s.L.cell * 0.4 && Math.abs(dy) < s.L.cell * 0.4) { return []; }
      var h = dx > 0 ? DIRS[1] : DIRS[3], v = dy > 0 ? DIRS[2] : DIRS[0];
      return Math.abs(dx) > Math.abs(dy) ? [h, v] : [v, h];
    }
    return [];
  }
  function update(s, dt, inp) {
    if (s.msg > 0) { s.msg -= dt; if (s.msg <= 0) { s.round++; if (s.round >= LEVELS.length) { KL.finish(s.score); return; } newMaze(s); } return; }
    s.t += dt; s.pops = s.pops.filter(function (p) { p.t -= dt; return p.t > 0; });
    if (s.mv) {
      s.mv.t += dt / STEP;
      if (s.mv.t >= 1) {
        s.cx = s.mv.tx; s.cy = s.mv.ty; s.mv = null; var cell = s.cy * s.L.c + s.cx, si = s.shells.indexOf(cell);
        if (si >= 0) { s.shells.splice(si, 1); s.got++; s.score += 10; s.pops.push({ x: s.cx, y: s.cy, t: 0.6 }); }
        if (cell === s.goal) { var bonus = Math.max(0, Math.round(100 - 1.2 * s.t)); s.last = 100 + bonus; s.score += s.last; s.msg = 2; return; }
      }
    }
    if (!s.mv) { var ds = wantDir(s, inp); for (var i = 0; i < ds.length; i++) { if (tryStep(s, ds[i])) { break; } } }
    var fx = s.mv ? s.mv.fx + (s.mv.tx - s.mv.fx) * s.mv.t : s.cx, fy = s.mv ? s.mv.fy + (s.mv.ty - s.mv.fy) * s.mv.t : s.cy; s.px = fx; s.py = fy;
  }
  function draw(s, c, d) {
    var L = s.L, cs = L.cell, ox = s.ox, oy = s.oy, i;
    d.sky(); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(ox - 8, oy - 8, L.c * cs + 16, L.r * cs + 16);
    c.fillStyle = '#e8cf95'; c.fillRect(ox, oy, L.c * cs, L.r * cs);
    c.fillStyle = 'rgba(255,255,255,.18)'; for (i = 0; i < L.c * L.r; i++) { if (((i % L.c) + Math.floor(i / L.c)) % 2) { c.fillRect(ox + (i % L.c) * cs, oy + Math.floor(i / L.c) * cs, cs, cs); } }
    var gx = ox + (s.goal % L.c + 0.5) * cs, gy = oy + (Math.floor(s.goal / L.c) + 0.5) * cs;
    d.img('goal', gx, gy, cs * 0.9, 0, function () { c.fillStyle = '#2f9e44'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx - 8, gy + 12); c.lineTo(gx - 8, gy - 14); c.lineTo(gx + 12, gy - 7); c.lineTo(gx - 8, gy); c.closePath(); c.fill(); c.stroke(); });
    s.shells.forEach(function (p) { var x = ox + (p % L.c + 0.5) * cs, y = oy + (Math.floor(p / L.c) + 0.5) * cs; d.img('shell', x, y, cs * 0.55, 0, function () { c.fillStyle = '#ffd23f'; c.strokeStyle = '#0b2545'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, cs * 0.18, 0, 6.2832); c.fill(); c.stroke(); }); });
    c.lineCap = 'round'; c.strokeStyle = '#1d6fb8'; c.lineWidth = 7; c.beginPath();
    c.rect(ox, oy, L.c * cs, L.r * cs);
    for (i = 0; i < L.c * L.r; i++) {
      var x0 = ox + (i % L.c) * cs, y0 = oy + Math.floor(i / L.c) * cs;
      if (!(s.open[i] & 2)) { c.moveTo(x0 + cs, y0); c.lineTo(x0 + cs, y0 + cs); }
      if (!(s.open[i] & 4)) { c.moveTo(x0, y0 + cs); c.lineTo(x0 + cs, y0 + cs); }
    }
    c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.stroke();
    var px = ox + (s.px + 0.5) * cs, py = oy + (s.py + 0.5) * cs;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(px, py + cs * 0.3, cs * 0.28, cs * 0.1, 0, 0, 6.2832); c.fill();
    d.img('player', px, py, cs * 0.85, 0, function () { c.fillStyle = '#d1495b'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.beginPath(); c.arc(px, py, cs * 0.3, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + 4 * s.facing, py - 3, 3.5, 0, 6.2832); c.fill(); });
    s.pops.forEach(function (p) { d.text('+10', ox + (p.x + 0.5) * cs, oy + p.y * cs - (0.6 - p.t) * 30, 20, '#ffd23f', 'center'); });
    d.text(KG.t('mazeN', 'Maze') + ' ' + (s.round + 1) + '/' + LEVELS.length, 16, 26, 20, '#fff', 'left');
    d.text(KG.t('time', 'Time') + ' ' + Math.floor(s.t) + 's', 320, 26, 20, '#fff', 'center');
    d.text(KG.t('shellsLbl', 'Shells') + ' ' + s.got + '/5', 624, 26, 20, '#ffd23f', 'right');
    d.text(KG.t('hint', 'Arrow keys, or press and hold on the maze to walk that way.'), W / 2, 392, 13, '#fff', 'center');
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 150, W, 100); d.text(KG.t('done', 'You made it!') + ' +' + s.last, W / 2, 200, 38, '#ffd23f', 'center'); }
  }
  if (window.__kgTestHook) { window.__MAZE = { DIRS: DIRS, LEVELS: LEVELS }; }
  KL.run({ width: W, height: H, name: 'Sand Maze', how: 'Walk to the flag at the far end of each maze. Use the arrow keys or W A S D. On a touch screen, press and hold on the maze and the walker heads that way. Pick up the shells for bonus points. Be quick: finishing sooner scores more!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: (s.round + 1) + '/' + LEVELS.length }; } });
}());
