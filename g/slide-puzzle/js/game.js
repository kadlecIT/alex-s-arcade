/* Slide Puzzle - GPL-3.0-or-later - Kadlec IT Services. 3x3 or 4x4 sliding tiles with picture or number faces. No network, no storage. */
(function () {
  'use strict';
  var SLUG = 'slide-puzzle', SIZE = 480;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('board'), g = cv.getContext('2d'), msg = $('msg'), helpEl = $('help');
  var S = { n: 3, scene: null, picture: null, tiles: [], moves: 0, t0: 0, timer: 0, over: true, anim: null, peek: false, sel: 0 };
  var NUMCOL = ['#FF6B5E', '#FFA24D', '#FFC93C', '#5EE0B8', '#6495ED', '#9A6BFF'];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function send(type, score) { try { if (window.parent !== window) { window.parent.postMessage({ type: type, slug: SLUG, score: score }, '*'); } } catch (e) { /* no parent */ } }
  function fmt(s) { return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }

  function paintPicture(sc) {
    var off = document.createElement('canvas'); off.width = SIZE; off.height = SIZE;
    var og = off.getContext('2d');
    if (sc) { sc.paint(og); } else { og.fillStyle = '#1E2F57'; og.fillRect(0, 0, SIZE, SIZE); }
    return off;
  }
  function rrect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  function drawTile(home, x, y, ts) {
    var n = S.n, hr = Math.floor(home / n), hc = home % n, pad = 3;
    g.save(); rrect(x + pad, y + pad, ts - pad * 2, ts - pad * 2, 12); g.clip();
    if (S.scene) {
      g.drawImage(S.picture, hc * ts, hr * ts, ts, ts, x, y, ts, ts);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + ts - 26, y + 26, 20, 0, 6.2832); g.fill();
      g.fillStyle = '#fff'; g.font = '800 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(home + 1), x + ts - 26, y + 27);
    } else {
      g.fillStyle = NUMCOL[(hr + hc) % NUMCOL.length]; g.fillRect(x, y, ts, ts);
      g.fillStyle = '#14213D'; g.font = '900 ' + Math.floor(ts * 0.5) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(home + 1), x + ts / 2, y + ts / 2 + 3);
    }
    g.restore();
    g.strokeStyle = '#14213D'; g.lineWidth = 3; rrect(x + pad, y + pad, ts - pad * 2, ts - pad * 2, 12); g.stroke();
  }
  function draw(t) {
    var n = S.n, ts = SIZE / n, blank = n * n - 1;
    g.fillStyle = '#0E1A38'; g.fillRect(0, 0, SIZE, SIZE);
    if ((S.peek || S.over) && S.scene) { g.drawImage(S.picture, 0, 0); return; }
    for (var pos = 0; pos < n * n; pos++) {
      var home = S.tiles[pos];
      if (home === blank && !S.over) { continue; }
      var x = (pos % n) * ts, y = Math.floor(pos / n) * ts;
      if (S.anim) {
        var m = S.anim.moves.filter(function (a) { return a.home === home; })[0];
        if (m) { var f = Math.min(1, t === undefined ? 1 : t); x = (m.from % n + ((m.to % n) - (m.from % n)) * f) * ts; y = (Math.floor(m.from / n) + (Math.floor(m.to / n) - Math.floor(m.from / n)) * f) * ts; }
      }
      drawTile(home, x, y, ts);
    }
    if (document.activeElement === cv && !S.over) {
      var bp = S.tiles.indexOf(blank); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.setLineDash([10, 8]); rrect((bp % n) * ts + 6, Math.floor(bp / n) * ts + 6, ts - 12, ts - 12, 12); g.stroke(); g.setLineDash([]);
    }
  }
  function animate(moves) {
    S.anim = { moves: moves, start: performance.now() };
    function step(now) {
      if (!S.anim) { return; }
      var t = (now - S.anim.start) / 130;
      draw(t);
      if (t < 1) { window.requestAnimationFrame(step); } else { S.anim = null; draw(); afterMove(); }
    }
    window.requestAnimationFrame(step);
  }

  function slideTo(pos) {
    if (S.over || S.anim) { return false; }
    var n = S.n, blank = n * n - 1, bp = S.tiles.indexOf(blank), br = Math.floor(bp / n), bc = bp % n, pr = Math.floor(pos / n), pc = pos % n;
    if (pos === bp || (pr !== br && pc !== bc)) { return false; }
    var step = pr === br ? (pc < bc ? -1 : 1) : (pr < br ? -n : n), moves = [], cur = bp;
    while (cur !== pos) { var from = cur + step; moves.push({ home: S.tiles[from], from: from, to: cur }); S.tiles[cur] = S.tiles[from]; cur = from; }
    S.tiles[pos] = blank; S.moves++; $('moves').textContent = String(S.moves);
    animate(moves);
    return true;
  }
  function solved() { for (var i = 0; i < S.tiles.length; i++) { if (S.tiles[i] !== i) { return false; } } return true; }
  function afterMove() {
    if (!solved()) { return; }
    S.over = true; window.clearInterval(S.timer); draw();
    var secs = Math.floor((Date.now() - S.t0) / 1000), base = S.n === 3 ? 300 : 700;
    var score = Math.max(25, base - S.moves * 2 - Math.floor(secs / 2));
    send('kg-score', score); send('kg-gameover', score);
    window.setTimeout(function () {
      $('mtitle').textContent = 'You did it!';
      $('mtext').textContent = 'Puzzle solved in ' + S.moves + ' moves and ' + fmt(secs) + '. You scored ' + score + ' points. Play again?';
      msg.hidden = false; var f = $('pics').querySelector('button'); if (f) { f.focus(); }
    }, 900);
  }

  function shuffle() {
    var n = S.n, blank = n * n - 1, tiles = [], i;
    for (i = 0; i < n * n; i++) { tiles.push(i); }
    var bp = blank, prev = -1;
    for (i = 0; i < n * n * 40 || tiles.every(function (v, k) { return v === k; }); i++) {
      var r = Math.floor(bp / n), c = bp % n, opts = [];
      if (r > 0) { opts.push(bp - n); } if (r < n - 1) { opts.push(bp + n); } if (c > 0) { opts.push(bp - 1); } if (c < n - 1) { opts.push(bp + 1); }
      opts = opts.filter(function (p) { return p !== prev; });
      var p = opts[Math.floor(Math.random() * opts.length)];
      tiles[bp] = tiles[p]; tiles[p] = blank; prev = bp; bp = p;
    }
    return tiles;
  }
  function tick() { $('time').textContent = fmt(Math.floor((Date.now() - S.t0) / 1000)); }
  function start(scene) {
    S.scene = scene; S.picture = paintPicture(scene); S.tiles = shuffle(); S.moves = 0; S.over = false; S.anim = null; S.peek = false;
    $('peek').setAttribute('aria-pressed', 'false'); $('peek').disabled = !scene; $('moves').textContent = '0';
    S.sel = 0; msg.hidden = true; window.clearInterval(S.timer); S.t0 = Date.now(); tick(); S.timer = window.setInterval(tick, 1000);
    helpEl.textContent = 'Tap a tile next to the empty space, or press an arrow key.'; draw(); cv.focus();
  }

  function posFromEvent(e) {
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    var c = Math.min(S.n - 1, Math.max(0, Math.floor(x * S.n))), rr = Math.min(S.n - 1, Math.max(0, Math.floor(y * S.n)));
    return rr * S.n + c;
  }
  cv.addEventListener('click', function (e) { slideTo(posFromEvent(e)); });
  cv.addEventListener('focus', function () { draw(); }); cv.addEventListener('blur', function () { draw(); });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !msg.hidden || S.over) { return; }
    var n = S.n, bp = S.tiles.indexOf(n * n - 1), r = Math.floor(bp / n), c = bp % n, k = e.key, from = -1;
    /* the arrow shows which way the tile moves: Left slides the tile on the right of the gap leftwards, and so on */
    if (k === 'ArrowLeft' && c < n - 1) { from = bp + 1; } else if (k === 'ArrowRight' && c > 0) { from = bp - 1; }
    else if (k === 'ArrowUp' && r < n - 1) { from = bp + n; } else if (k === 'ArrowDown' && r > 0) { from = bp - n; }
    else if (k !== 'ArrowLeft' && k !== 'ArrowRight' && k !== 'ArrowUp' && k !== 'ArrowDown') { return; }
    e.preventDefault(); if (from >= 0) { slideTo(from); }
  });

  $('peek').addEventListener('click', function () { S.peek = !S.peek; $('peek').setAttribute('aria-pressed', S.peek ? 'true' : 'false'); draw(); });
  $('menu').addEventListener('click', function () { S.over = true; window.clearInterval(S.timer); S.peek = false; $('mtitle').textContent = 'Slide Puzzle'; $('mtext').textContent = 'Pick a size and a picture.'; msg.hidden = false; var f = $('pics').querySelector('button'); if (f) { f.focus(); } });
  Array.prototype.forEach.call($('sizes').children, function (b) {
    b.addEventListener('click', function () { S.n = +b.getAttribute('data-n'); Array.prototype.forEach.call($('sizes').children, function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); });
  });
  window.SCENES.forEach(function (sc) { var b = el('button', 'pill', sc.name); b.type = 'button'; b.addEventListener('click', function () { start(sc); }); $('pics').appendChild(b); });
  var nb = el('button', 'pill alt', 'Numbers'); nb.type = 'button'; nb.addEventListener('click', function () { start(null); }); $('pics').appendChild(nb);
  draw();
})();
