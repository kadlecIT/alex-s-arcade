/*
 * Nehemiah's Wall. Based on a falling-blocks game by Jake Gordon (MIT, see SOURCE.txt).
 * Changes by Kadlec IT Services: no FPS counter, no texture image, no inline code, touch buttons, skins, score hook.
 */
(function () {
  'use strict';
  var KEY = { ESC: 27, SPACE: 32, ENTER: 13, LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40 },
      DIR = { UP: 0, RIGHT: 1, DOWN: 2, LEFT: 3, MIN: 0, MAX: 3 },
      speed = { start: 0.6, decrement: 0.005, min: 0.1 },
      nx = 10, ny = 20, nu = 5;
  var get = function (id) { return document.getElementById(id); };
  var canvas, ctx, ucanvas, uctx;
  var dx, dy, blocks, actions, playing, dt, current, next, score, vscore, rows, step, last;
  var invalid = {};

  var i = { size: 4, blocks: [0x0F00, 0x2222, 0x00F0, 0x4444], name: 'i' };
  var j = { size: 3, blocks: [0x44C0, 0x8E00, 0x6440, 0x0E20], name: 'j' };
  var l = { size: 3, blocks: [0x4460, 0x0E80, 0xC440, 0x2E00], name: 'l' };
  var o = { size: 2, blocks: [0xCC00, 0xCC00, 0xCC00, 0xCC00], name: 'o' };
  var s = { size: 3, blocks: [0x06C0, 0x8C40, 0x6C00, 0x4620], name: 's' };
  var t = { size: 3, blocks: [0x0E40, 0x4C40, 0x4E00, 0x4640], name: 't' };
  var z = { size: 3, blocks: [0x0C60, 0x4C80, 0xC600, 0x2640], name: 'z' };

  function random(min, max) { return min + Math.random() * (max - min); }
  function eachblock(type, x, y, dir, fn) {
    var bit, row = 0, col = 0, b = type.blocks[dir];
    for (bit = 0x8000; bit > 0; bit = bit >> 1) {
      if (b & bit) { fn(x + col, y + row); }
      if (++col === 4) { col = 0; ++row; }
    }
  }
  function occupied(type, x, y, dir) {
    var result = false;
    eachblock(type, x, y, dir, function (x, y) {
      if (x < 0 || x >= nx || y < 0 || y >= ny || getBlock(x, y)) { result = true; }
    });
    return result;
  }
  function unoccupied(type, x, y, dir) { return !occupied(type, x, y, dir); }
  var pieces = [];
  function randomPiece() {
    if (pieces.length === 0) { pieces = [i,i,i,i,j,j,j,j,l,l,l,l,o,o,o,o,s,s,s,s,t,t,t,t,z,z,z,z]; }
    var type = pieces.splice(Math.round(random(0, pieces.length - 1)), 1)[0];
    return { type: type, dir: DIR.UP, x: Math.round(random(0, nx - type.size)), y: 0 };
  }

  function say(k, fb) { get('msg').textContent = KG.t(k, fb); }

  function resize() {
    canvas.width = canvas.clientWidth || 200;
    canvas.height = canvas.clientHeight || 400;
    dx = canvas.width / nx; dy = canvas.height / ny;
    invalidate(); invalidateNext();
  }

  function keydown(ev) {
    var handled = false, k = ev.keyCode;
    if (playing) {
      switch (k) {
        case KEY.LEFT: actions.push(DIR.LEFT); handled = true; break;
        case KEY.RIGHT: actions.push(DIR.RIGHT); handled = true; break;
        case KEY.UP: actions.push(DIR.UP); handled = true; break;
        case KEY.DOWN: actions.push(DIR.DOWN); handled = true; break;
        case KEY.ESC: lose(); handled = true; break;
      }
    } else if (k === KEY.SPACE || k === KEY.ENTER) {
      if (document.activeElement && document.activeElement.id === 'start' && k === KEY.ENTER) { return; }
      play(); handled = true;
    }
    if (handled) { ev.preventDefault(); }
  }

  function play() { get('start').hidden = true; reset(); playing = true; say('playing', 'Fill every row to clear it!'); }
  function lose() {
    var b = get('start'); b.hidden = false; b.textContent = KG.t('again', 'Play again');
    setVisualScore(); playing = false;
    if (score > 0 || rows > 0) { say('over', 'The stack reached the top! Press Start to try again.'); KG.gameover(score); }
    else { say('idle', ''); }
    try { b.focus(); } catch (e) { /* ignore */ }
  }

  function setVisualScore(n) { vscore = n || score; invalid.score = true; }
  function setScore(n) { score = n; setVisualScore(n); }
  function addScore(n) { score = score + n; }
  function setRows(n) { rows = n; step = Math.max(speed.min, speed.start - speed.decrement * rows); invalid.rows = true; }
  function getBlock(x, y) { return (blocks && blocks[x] ? blocks[x][y] : null); }
  function setBlock(x, y, type) { blocks[x] = blocks[x] || []; blocks[x][y] = type; invalidate(); }
  function invalidate() { invalid.court = true; }
  function invalidateNext() { invalid.next = true; }
  function setCurrentPiece(p) { current = p || randomPiece(); invalidate(); }
  function setNextPiece(p) { next = p || randomPiece(); invalidateNext(); }

  function reset() {
    dt = 0; actions = []; blocks = []; invalidate(); setRows(0); setScore(0);
    setCurrentPiece(next); setNextPiece();
  }

  function update(idt) {
    if (playing) {
      if (vscore < score) { setVisualScore(vscore + Math.max(1, Math.floor((score - vscore) / 8))); }
      handle(actions.shift());
      dt = dt + idt;
      if (dt > step) { dt = dt - step; drop(); }
    }
  }
  function handle(a) {
    switch (a) {
      case DIR.LEFT: move(DIR.LEFT); break;
      case DIR.RIGHT: move(DIR.RIGHT); break;
      case DIR.UP: rotate(); break;
      case DIR.DOWN: drop(); break;
    }
  }
  function move(dir) {
    var x = current.x, y = current.y;
    switch (dir) { case DIR.RIGHT: x++; break; case DIR.LEFT: x--; break; case DIR.DOWN: y++; break; }
    if (unoccupied(current.type, x, y, current.dir)) { current.x = x; current.y = y; invalidate(); return true; }
    return false;
  }
  function rotate() {
    var nd = (current.dir === DIR.MAX ? DIR.MIN : current.dir + 1);
    if (unoccupied(current.type, current.x, current.y, nd)) { current.dir = nd; invalidate(); }
  }
  function drop() {
    if (!move(DIR.DOWN)) {
      addScore(10);
      dropPiece(); removeLines();
      setCurrentPiece(next); setNextPiece(randomPiece()); actions = [];
      KG.score(score);
      if (occupied(current.type, current.x, current.y, current.dir)) { lose(); }
    }
  }
  function dropPiece() {
    eachblock(current.type, current.x, current.y, current.dir, function (x, y) { setBlock(x, y, current.type); });
  }
  function removeLines() {
    var x, y, complete, n = 0;
    for (y = ny; y > 0; --y) {
      complete = true;
      for (x = 0; x < nx; ++x) { if (!getBlock(x, y)) { complete = false; } }
      if (complete) { removeLine(y); y = y + 1; n++; }
    }
    if (n > 0) { setRows(rows + n); addScore(100 * Math.pow(2, n - 1)); }
  }
  function removeLine(n) {
    var x, y;
    for (y = n; y >= 0; --y) { for (x = 0; x < nx; ++x) { setBlock(x, y, (y === 0) ? null : getBlock(x, y - 1)); } }
  }

  /* ---- rendering ---- */
  function color(type) { var c = (KG.def.colors || {})[type.name]; return c || '#999'; }
  function drawBlock(c, x, y, col, w, h) {
    var style = KG.def.style || 'flat';
    if (style === 'brick') {
      var px = x * w + 1, py = y * h + 1, bw = w - 2, bh = h - 2, r = Math.max(2, w * 0.18);
      c.fillStyle = col; c.strokeStyle = '#14213D'; c.lineWidth = Math.max(1.5, w * 0.08);
      c.beginPath();
      c.moveTo(px + r, py); c.lineTo(px + bw - r, py); c.quadraticCurveTo(px + bw, py, px + bw, py + r);
      c.lineTo(px + bw, py + bh - r); c.quadraticCurveTo(px + bw, py + bh, px + bw - r, py + bh);
      c.lineTo(px + r, py + bh); c.quadraticCurveTo(px, py + bh, px, py + bh - r);
      c.lineTo(px, py + r); c.quadraticCurveTo(px, py, px + r, py); c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(px + w * 0.16, py + h * 0.14, bw * 0.55, Math.max(2, h * 0.12));
    } else {
      c.fillStyle = col; c.strokeStyle = '#000'; c.lineWidth = 1;
      c.fillRect(x * w, y * h, w, h); c.strokeRect(x * w, y * h, w, h);
    }
  }
  function drawPiece(c, type, x, y, dir, w, h) {
    eachblock(type, x, y, dir, function (bx, by) { drawBlock(c, bx, by, color(type), w, h); });
  }
  function drawCourt() {
    if (!invalid.court) { return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (playing) { drawPiece(ctx, current.type, current.x, current.y, current.dir, dx, dy); }
    var x, y, b;
    for (y = 0; y < ny; y++) { for (x = 0; x < nx; x++) { if ((b = getBlock(x, y))) { drawBlock(ctx, x, y, color(b), dx, dy); } } }
    invalid.court = false;
  }
  function drawNext() {
    if (!invalid.next) { return; }
    var du = ucanvas.width / nu, pad = (nu - next.type.size) / 2;
    uctx.clearRect(0, 0, ucanvas.width, ucanvas.height);
    drawPiece(uctx, next.type, pad, pad, next.dir, du, du);
    invalid.next = false;
  }
  function draw() {
    drawCourt(); drawNext();
    if (invalid.score) { get('score').textContent = ('00000' + Math.floor(vscore)).slice(-5); invalid.score = false; }
    if (invalid.rows) { get('rows').textContent = rows; invalid.rows = false; }
  }

  function frame() {
    var now = Date.now();
    update(Math.min(1, (now - last) / 1000));
    draw();
    last = now;
    window.requestAnimationFrame(frame);
  }

  /* hold-to-repeat touch buttons */
  function hold(id, act) {
    var el = get(id), timer = 0;
    function stop() { if (timer) { window.clearInterval(timer); timer = 0; } }
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault(); if (!playing) { return; }
      actions.push(act); stop();
      if (act !== DIR.UP) { timer = window.setInterval(function () { if (playing) { actions.push(act); } }, 120); }
    });
    ['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach(function (ev) { el.addEventListener(ev, stop); });
  }

  function init() {
    document.title = KG.t('title', 'Block Stacker');
    canvas = get('canvas'); ctx = canvas.getContext('2d');
    ucanvas = get('upcoming'); uctx = ucanvas.getContext('2d');
    get('l-next').textContent = KG.t('next', 'Next');
    get('l-score').textContent = KG.t('score', 'Score');
    get('l-rows').textContent = KG.t('rows', 'Rows');
    get('start').textContent = KG.t('start', 'Start');
    document.addEventListener('keydown', keydown, false);
    window.addEventListener('resize', resize, false);
    get('start').addEventListener('click', function () { if (!playing) { play(); } });
    hold('b-left', DIR.LEFT); hold('b-right', DIR.RIGHT); hold('b-down', DIR.DOWN); hold('b-rot', DIR.UP);
    canvas.addEventListener('pointerdown', function (e) { if (playing) { e.preventDefault(); actions.push(DIR.UP); } });
    playing = false; resize(); reset(); say('idle', 'Press Start (or Space) to play.');
    last = Date.now(); frame();
  }
  KG.ready(init);
}());
