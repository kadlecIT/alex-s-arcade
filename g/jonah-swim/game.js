/* Swim and Dodge - MIT (c) 2026 Kadlec IT Services. Original game; skins supply the art and words. */
(function () {
  'use strict';
  var KG = window.KG, cv = KG.$('cv'), ctx = cv.getContext('2d');
  var W = cv.width, H = cv.height;
  var overlay = KG.$('overlay'), scoreEl = KG.$('score'), livesEl = KG.$('lives');
  var imgs = {}, loaded = false;
  var keys = {}, pointer = null;
  var st = null, raf = 0, last = 0, paused = false;

  function skinDef() { return KG.def || {}; }
  function loadImages(cb) {
    var sp = skinDef().sprites || {}, names = Object.keys(sp), left = names.length;
    if (!left) { cb(); return; }
    names.forEach(function (n) {
      var im = new Image();
      im.onload = im.onerror = function () { left--; if (left === 0) { cb(); } };
      im.src = sp[n]; imgs[n] = im;
    });
  }
  function text() {
    document.title = KG.t('title', 'Swim and Dodge');
    KG.$('title').textContent = KG.t('title', 'Swim and Dodge');
    KG.$('intro').textContent = KG.t('intro', 'Swim around the obstacles and collect treasure!');
    KG.$('l-score').textContent = KG.t('score', 'Score');
  }
  function newState() {
    return { x: 120, y: H / 2, vx: 0, vy: 0, lives: 3, score: 0, time: 0, items: [], spawn: 0.6, invul: 0, over: false, speed: 170, collected: 0 };
  }
  function hearts(n) { var s = ''; for (var i = 0; i < n; i++) { s += '\u2665'; } return s; }
  function spawnItem() {
    var r = Math.random();
    var kind = r < 0.45 ? 'treasure' : 'hazard';
    var it = { kind: kind, x: W + 60, y: 50 + Math.random() * (H - 100), r: 26 };
    if (kind === 'hazard') { it.sprite = 'hazard' + (1 + Math.floor(Math.random() * 4)); it.r = 28; it.bob = Math.random() * 6; }
    else { it.sprite = 'treasure' + (1 + Math.floor(Math.random() * 3)); it.r = 24; }
    st.items.push(it);
  }
  function drawSprite(name, x, y, size, fallback) {
    var im = imgs[name];
    if (im && im.complete && im.naturalWidth) {
      var ratio = im.naturalHeight / im.naturalWidth;
      ctx.drawImage(im, x - size / 2, y - (size * ratio) / 2, size, size * ratio);
    } else { fallback(); }
  }
  function draw() {
    var bg = imgs.bg;
    ctx.fillStyle = skinDef().sky || '#7fc8f8'; ctx.fillRect(0, 0, W, H);
    if (bg && bg.naturalWidth) {
      var off = -((st.time * 20) % bg.naturalWidth);
      var scale = H / bg.naturalHeight, bw = bg.naturalWidth * scale;
      off = -((st.time * 30) % bw);
      for (var x = off; x < W; x += bw) { ctx.drawImage(bg, x, 0, bw, H); }
    }
    st.items.forEach(function (it) {
      var size = it.kind === 'hazard' ? 78 : 64;
      var y = it.y + (it.bob !== undefined ? Math.sin(st.time * 2 + it.bob) * 8 : 0);
      drawSprite(it.sprite, it.x, y, size, function () {
        ctx.beginPath(); ctx.arc(it.x, y, it.r, 0, 6.2832);
        ctx.fillStyle = it.kind === 'hazard' ? (skinDef().hazardColor || '#7b2cbf') : (skinDef().treasureColor || '#ffc93c');
        ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0b2545'; ctx.stroke();
      });
    });
    if (st.invul <= 0 || Math.floor(st.time * 10) % 2 === 0) {
      drawSprite('player', st.x, st.y, 84, function () {
        ctx.beginPath(); ctx.ellipse(st.x, st.y, 34, 20, 0, 0, 6.2832); ctx.fillStyle = skinDef().playerColor || '#e63946'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = '#0b2545'; ctx.stroke();
        ctx.beginPath(); ctx.arc(st.x + 14, st.y - 4, 5, 0, 6.2832); ctx.fillStyle = '#fff'; ctx.fill();
      });
    }
  }
  function update(dt) {
    var s = st;
    s.time += dt; s.invul = Math.max(0, s.invul - dt);
    var ax = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), ay = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    if (pointer) {
      var dx = pointer.x - s.x, dy = pointer.y - s.y;
      s.x += Math.max(-300 * dt, Math.min(300 * dt, dx * 8 * dt)); s.y += Math.max(-300 * dt, Math.min(300 * dt, dy * 8 * dt));
    } else { s.x += ax * 260 * dt; s.y += ay * 260 * dt; }
    s.x = Math.max(40, Math.min(W * 0.6, s.x)); s.y = Math.max(34, Math.min(H - 34, s.y));
    s.speed = 170 + Math.min(140, s.time * 3);
    s.spawn -= dt;
    if (s.spawn <= 0) { spawnItem(); s.spawn = Math.max(0.45, 1.0 - s.time / 120) * (0.7 + Math.random() * 0.6); }
    for (var i = s.items.length - 1; i >= 0; i--) {
      var it = s.items[i]; it.x -= s.speed * dt;
      if (it.x < -80) { s.items.splice(i, 1); continue; }
      var dxx = it.x - s.x, dyy = it.y - s.y, rr = it.r + 24;
      if (dxx * dxx + dyy * dyy < rr * rr) {
        if (it.kind === 'treasure') { s.score += 50; s.collected++; s.items.splice(i, 1); }
        else if (s.invul <= 0) { s.lives--; s.invul = 1.6; livesEl.textContent = hearts(s.lives); s.items.splice(i, 1); }
      }
    }
    s.score += 5 * dt;
    scoreEl.textContent = String(Math.floor(s.score));
    KG.score(s.score);
    if (s.lives <= 0) { end(); }
  }
  function end() {
    st.over = true; cancelAnimationFrame(raf);
    var sc = Math.floor(st.score);
    KG.$('title').textContent = KG.t('overTitle', 'Good swimming!');
    KG.$('intro').textContent = KG.t('overText', 'You scored') + ' ' + sc + '. ' + KG.t('overMore', 'Try again?');
    KG.$('how').textContent = '';
    KG.$('go').textContent = KG.t('again', 'Play again');
    overlay.hidden = false; KG.$('go').focus();
    KG.gameover(sc);
  }
  function frame(t) {
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (!paused) { update(dt); }
    if (!st.over) { draw(); raf = requestAnimationFrame(frame); }
  }
  function start() {
    st = newState(); paused = false; keys = {}; pointer = null;
    livesEl.textContent = hearts(3); scoreEl.textContent = '0'; overlay.hidden = true;
    KG.$('pause').textContent = 'Pause'; cv.focus();
    last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  var map = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };
  window.addEventListener('keydown', function (e) { if (map[e.key]) { keys[map[e.key]] = true; if (e.key.indexOf('Arrow') === 0) { e.preventDefault(); } } });
  window.addEventListener('keyup', function (e) { if (map[e.key]) { keys[map[e.key]] = false; } });
  function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  cv.addEventListener('pointerdown', function (e) { pointer = pt(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
  cv.addEventListener('pointermove', function (e) { if (pointer) { pointer = pt(e); } });
  cv.addEventListener('pointerup', function () { pointer = null; });
  cv.addEventListener('pointercancel', function () { pointer = null; });
  KG.$('go').addEventListener('click', start);
  KG.$('pause').addEventListener('click', function () { if (st && !st.over) { paused = !paused; KG.$('pause').textContent = paused ? 'Resume' : 'Pause'; } });

  KG.ready(function () { text(); loadImages(function () { st = newState(); draw(); }); });
}());
