/* Snack Snake - GPL-3.0-or-later - Kadlec IT Services. Original code and art. */
(function () {
  'use strict';
  var N = 18;                       // board is N x N cells; edges wrap around (no walls to bump)
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var field = document.getElementById('field');
  var scoreEl = document.getElementById('score'), bestEl = document.getElementById('best');
  var msg = document.getElementById('msg'), goBtn = document.getElementById('go'), pauseBtn = document.getElementById('pause');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var snake, dir, queue, snack, score, best = 0, timer = null, running = false, paused = false, over = false, cell = 20, tick = 0;

  function resize() {
    var side = Math.floor(Math.min(field.clientWidth - 16, field.clientHeight - 4));
    side = Math.max(160, side - (side % N));
    var dpr = window.devicePixelRatio || 1;
    cv.width = side * dpr; cv.height = side * dpr;
    cv.style.width = side + 'px'; cv.style.height = side + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = side / N; draw();
  }

  function reset() {
    snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }];
    dir = 'right'; queue = []; score = 0; over = false; paused = false; tick = 0;
    placeSnack(); scoreEl.textContent = '0'; pauseBtn.textContent = 'Pause'; draw();
  }
  function placeSnack() {
    var free = [];
    for (var x = 0; x < N; x++) for (var y = 0; y < N; y++) { if (!snake.some(function (s) { return s.x === x && s.y === y; })) free.push({ x: x, y: y }); }
    var p = free[Math.floor(Math.random() * free.length)];
    snack = { x: p.x, y: p.y, kind: Math.floor(Math.random() * 3) };
  }
  function speed() { return Math.max(70, 170 - score * 1.4); }
  function schedule() { clearTimeout(timer); if (running && !paused && !over) { timer = setTimeout(step, speed()); } }

  function turn(d) {
    if (over) { return; }
    if (!running) { start(); }
    var last = queue.length ? queue[queue.length - 1] : dir;
    if (d === last) { return; }
    var a = DIRS[d], b = DIRS[last];
    if (a[0] + b[0] === 0 && a[1] + b[1] === 0) { return; }   // no U-turns
    if (queue.length < 3) { queue.push(d); }
  }

  function step() {
    if (queue.length) { dir = queue.shift(); }
    var d = DIRS[dir], h = snake[0];
    var nx = (h.x + d[0] + N) % N, ny = (h.y + d[1] + N) % N;
    var tail = snake[snake.length - 1], eating = (nx === snack.x && ny === snack.y);
    for (var i = 0; i < snake.length - (eating ? 0 : 1); i++) {
      if (snake[i].x === nx && snake[i].y === ny) { return end(); }
    }
    snake.unshift({ x: nx, y: ny });
    if (eating) { score += 10; scoreEl.textContent = score; placeSnack(); } else { snake.pop(); }
    tick++; draw(); schedule();
  }

  function end() {
    over = true; running = false; clearTimeout(timer);
    var isBest = score > best; if (isBest) { best = score; bestEl.textContent = best; }
    document.getElementById('mtitle').textContent = 'Boing! Tangled up!';
    document.getElementById('mtext').textContent = 'You ate ' + (score / 10) + ' snack' + (score === 10 ? '' : 's') + '. Score: ' + score + (isBest && score > 0 ? ' (new best!)' : '');
    goBtn.textContent = 'Play again'; msg.hidden = false; goBtn.focus();
    try { window.parent.postMessage({ type: 'kg-gameover', slug: 'snack-snake', score: score }, '*'); } catch (e) { /* no parent */ }
    draw();
  }

  function start() {
    if (over) { reset(); }
    running = true; paused = false; msg.hidden = true; schedule();
  }
  function togglePause() {
    if (!running && !paused) { return; }
    paused = !paused; pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    if (paused) { clearTimeout(timer); } else { schedule(); }
  }

  // ---- drawing (all art is drawn with canvas paths) ----
  function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = fill; ctx.fill(); }
  function drawSnack(s) {
    var cx = (s.x + .5) * cell, cy = (s.y + .5) * cell, r = cell * .38;
    if (s.kind === 0) {            // apple
      circle(cx, cy + r * .1, r, '#E63946'); circle(cx - r * .3, cy - r * .2, r * .2, 'rgba(255,255,255,.55)');
      ctx.strokeStyle = '#5B3A1E'; ctx.lineWidth = cell * .07; ctx.beginPath(); ctx.moveTo(cx, cy - r * .8); ctx.lineTo(cx + r * .1, cy - r * 1.2); ctx.stroke();
      circle(cx + r * .4, cy - r * 1.0, r * .3, '#2FBF71');
    } else if (s.kind === 1) {     // cookie
      circle(cx, cy, r, '#C98A4B'); [[-.3, -.3], [.35, -.1], [-.05, .4], [.3, .35]].forEach(function (p) { circle(cx + p[0] * r, cy + p[1] * r, r * .16, '#5B3A1E'); });
    } else {                       // cupcake
      ctx.fillStyle = '#FF9EB5'; ctx.beginPath(); ctx.arc(cx, cy - r * .1, r * .85, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#6495ED'; ctx.beginPath(); ctx.moveTo(cx - r * .85, cy - r * .1); ctx.lineTo(cx + r * .85, cy - r * .1); ctx.lineTo(cx + r * .6, cy + r * .9); ctx.lineTo(cx - r * .6, cy + r * .9); ctx.fill();
      circle(cx, cy - r * 1.0, r * .22, '#E63946');
    }
  }
  function draw() {
    var side = N * cell;
    for (var x = 0; x < N; x++) for (var y = 0; y < N; y++) { ctx.fillStyle = (x + y) % 2 ? '#BFE8A8' : '#CDEFB8'; ctx.fillRect(x * cell, y * cell, cell + 1, cell + 1); }
    if (!snake) { return; }
    drawSnack(snack);
    for (var i = snake.length - 1; i >= 0; i--) {
      var s = snake[i], cx = (s.x + .5) * cell, cy = (s.y + .5) * cell;
      var r = cell * (i === 0 ? .48 : .42 - Math.min(i, 8) * .004);
      circle(cx, cy, r, i === 0 ? '#2B59C3' : (i % 2 ? '#3F73E0' : '#FFC93C'));
      if (i === 0) {
        var d = DIRS[dir], px = -d[1], py = d[0];
        [-1, 1].forEach(function (k) {
          var ex = cx + d[0] * cell * .12 + px * k * cell * .17, ey = cy + d[1] * cell * .12 + py * k * cell * .17;
          circle(ex, ey, cell * .13, '#fff'); circle(ex + d[0] * cell * .04, ey + d[1] * cell * .04, cell * .07, '#14213D');
        });
        ctx.strokeStyle = '#E63946'; ctx.lineWidth = cell * .06; ctx.beginPath();
        var tx = cx + d[0] * cell * .5, ty = cy + d[1] * cell * .5;
        ctx.moveTo(tx, ty); ctx.lineTo(tx + d[0] * cell * .22, ty + d[1] * cell * .22); ctx.stroke();
      }
    }
  }

  // ---- input: keyboard, D-pad buttons, swipe ----
  var KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
  window.addEventListener('keydown', function (ev) {
    if (KEYS[ev.key]) { turn(KEYS[ev.key]); ev.preventDefault(); }
    else if (ev.key === 'p' || ev.key === 'P' || ev.key === 'Escape') { togglePause(); }
    else if (ev.key === ' ' && document.activeElement && document.activeElement.tagName !== 'BUTTON') { if (!running) { start(); } else { togglePause(); } ev.preventDefault(); }
  });
  Array.prototype.forEach.call(document.querySelectorAll('.dpad button'), function (b) {
    b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); turn(b.getAttribute('data-dir')); });
    b.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); turn(b.getAttribute('data-dir')); } });
  });
  var sx = 0, sy = 0, swiping = false;
  field.addEventListener('pointerdown', function (ev) { if (ev.target === cv) { sx = ev.clientX; sy = ev.clientY; swiping = true; } });
  field.addEventListener('pointerup', function (ev) {
    if (!swiping) { return; } swiping = false;
    var dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { return; }
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });
  goBtn.addEventListener('click', function () { start(); });
  pauseBtn.addEventListener('click', togglePause);
  window.addEventListener('resize', resize);
  reset(); resize();
  if (reduce) { /* game has no decorative animation, nothing else to turn off */ }
})();
