/* Bread Bounce - original Kadlec Arcade game (keep the loaf bouncing on your basket). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, PY = 336, HALF = 70, R = 24, GOAL = 40, G = 720;
  // Alex's Arcade (2026-10-30): easier for small hands - wider basket (52->70), lower gravity with the same bounce height, taller catch window,
  // longer serve pause, gentler sideways speed, document-wide drag and big on-screen left/right buttons (keyboard unchanged: arrows / A / D).
  var lastS = null, VB = 475, ext = { l: false, r: false, x: -1 }, cvEl = document.getElementById('cv');
  function toX(e) { var r = cvEl.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; }
  document.addEventListener('pointerdown', function (e) { if (e.target === cvEl || (e.target.closest && e.target.closest('.wrap') && !e.target.closest('button,.overlay,.hud'))) { ext.x = toX(e); } });
  document.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch') { if (!(e.target.closest && e.target.closest('button,.overlay,.hud'))) { ext.x = toX(e); } } });
  function hold(id, side) {
    var el = document.getElementById(id); if (!el) { return; }
    var on = function (e) { e.preventDefault(); ext[side] = true; ext.x = -1; try { el.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } };
    var off = function () { ext[side] = false; };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  hold('bl', 'l'); hold('br', 'r');
  function serve(s) { s.ball = { x: 120 + Math.random() * 400, y: -30, vx: (Math.random() - 0.5) * 90, vy: 0, wait: 1.2 }; }
  function reset() { var s = { px: W / 2, lives: 3, bounces: 0, score: 0, pops: [], end: 0, bonus: 0, done: false, hits: 0, misses: 0, spin: 0, ball: null }; serve(s); return s; }
  function update(s, dt, inp) {
    lastS = s;
    if (s.end > 0) { s.end -= dt; if (s.end <= 0) { KL.finish(s.score + s.bonus); } return; }
    var k = inp.keys, sp = 460;
    if (ext.x >= 0) { inp.x = ext.x; ext.x = -1; }
    if (k.ArrowLeft || k.a || ext.l) { s.px -= sp * dt; inp.x = -1; } else if (k.ArrowRight || k.d || ext.r) { s.px += sp * dt; inp.x = -1; } else if (inp.x >= 0) { s.px += Math.max(-sp * dt * 2.2, Math.min(sp * dt * 2.2, inp.x - s.px)); }
    s.px = Math.max(HALF, Math.min(W - HALF, s.px));
    var b = s.ball;
    if (b.wait > 0) { b.wait -= dt; } else {
      b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; s.spin += b.vx * dt * 0.01;
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); }
      if (b.y < R && b.vy < 0) { b.y = R; b.vy = Math.abs(b.vy) * 0.6; }
      if (b.vy > 0 && b.y + R >= PY - 14 && b.y + R <= PY + 40 && Math.abs(b.x - s.px) < HALF + R) {
        s.bounces++; s.hits++; b.y = PY - 14 - R; b.vy = -(VB + Math.min(68, s.bounces * 1.7));
        b.vx = Math.max(-200, Math.min(200, (b.x - s.px) / HALF * 160 + (Math.random() - 0.5) * 60));
        s.pops.push({ x: b.x, y: PY - 50, t: 0.5, txt: '+5' });
        if (s.bounces >= GOAL) { s.done = true; s.bonus = 100; s.end = 2.4; s.pops.push({ x: W / 2, y: 140, t: 2.2, txt: KG.t('done', 'Bread for everyone! +100') }); }
      } else if (b.y > H + 40) {
        s.lives--; s.misses++; s.pops.push({ x: Math.max(60, Math.min(W - 60, b.x)), y: H - 40, t: 0.9, txt: KG.t('oops', 'Oops!') });
        if (s.lives <= 0) { s.end = 1.2; } else { serve(s); }
      }
    }
    s.score = s.bounces * 5;
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(0, PY + 44, W, H - PY - 44);
    var b = s.ball;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(b.x, PY + 52, 20, 6, 0, 0, 6.3); c.fill();
    c.save(); c.translate(b.x, b.y); c.rotate(s.spin);
    d.img('loaf', 0, 0, R * 2.3, R * 2.3, function () { c.fillStyle = '#e8a33d'; c.strokeStyle = '#7a4a05'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, 0, 6.3); c.fill(); c.stroke(); c.beginPath(); c.arc(-7, -7, 5, 0, 6.3); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); });
    c.restore();
    d.img('boy', s.px, PY + 8, 160, 124, function () { c.fillStyle = '#b8803a'; c.strokeStyle = '#4a2d00'; c.lineWidth = 4; c.beginPath(); c.moveTo(s.px - HALF, PY - 6); c.lineTo(s.px + HALF, PY - 6); c.lineTo(s.px + HALF - 16, PY + 30); c.lineTo(s.px - HALF + 16, PY + 30); c.closePath(); c.fill(); c.stroke(); });
    s.pops.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 2); d.text(p.txt, p.x, p.y - (0.9 - p.t) * 20, 22, '#fff', 'center'); c.globalAlpha = 1; });
    d.text(KG.t('extra', 'Bounces') + ': ' + s.bounces + ' / ' + GOAL, W / 2, 28, 18, '#fff', 'center');
  }
  KL.run({ width: W, height: H, name: 'Bread Bounce', how: 'Slide the basket left and right under the bouncing loaf to keep it in the air. Use the arrow keys or A and D, hold the big arrow buttons, or drag with your finger or mouse. Each bounce scores points. If the loaf drops past the basket you lose a heart. Reach 40 bounces for a big bonus!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, lives: s.lives, extra: s.bounces }; } });
  if (window.__kgTestHook) { window.__BB = { PY: PY, HALF: HALF, R: R, GOAL: GOAL, G: G, VB: VB, state: function () { return lastS; } }; }
}());
