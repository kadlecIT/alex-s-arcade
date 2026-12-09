/* Shofar Bricks - original Kadlec Arcade game (bounce the ball, clear the wall). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, PY = 360, HALF = 50, R = 9, COLS = 8, BW = 76, BH = 22, TOP = 54, LEVELS = 3;
  function speedFor(l) { return 300 + l * 45; }
  function makeBricks(l) {
    var rows = 4 + l, out = [], r, c, color;
    for (r = 0; r < rows; r++) {
      for (c = 0; c < COLS; c++) {
        if (l === 1 && r % 2 === 1 && (c === 0 || c === COLS - 1)) { continue; }
        if (l === 2 && r % 2 === 0 && (c === 3 || c === 4) && r > 0) { continue; }
        color = 1 + (r % 6);
        out.push({ x: c * 80 + 2, y: TOP + r * (BH + 4), c: color, alive: true });
      }
    }
    return out;
  }
  function serve(s) { s.ball = { x: s.px, y: PY - 20, vx: 0, vy: 0, wait: 0.9 }; }
  function reset() { var s = { px: W / 2, lives: 3, level: 0, score: 0, bricks: makeBricks(0), pops: [], end: 0, bonus: 0, done: false, broken: 0, clearT: 0, ball: null }; serve(s); return s; }
  function launch(s) { var b = s.ball, sp = speedFor(s.level), a = (Math.random() - 0.5) * 0.9; b.vx = sp * Math.sin(a); b.vy = -sp * Math.cos(a); }
  function fixSpeed(b, sp) { var m = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1; b.vx *= sp / m; b.vy *= sp / m; if (Math.abs(b.vy) < sp * 0.3) { b.vy = (b.vy < 0 ? -1 : 1) * sp * 0.3; var t = Math.sqrt(Math.max(0, sp * sp - b.vy * b.vy)); b.vx = (b.vx < 0 ? -1 : 1) * t; } }
  function step(s, b, dt) {
    var sp = speedFor(s.level), i, k, hit = false, cx, cy, dx, dy, ox, oy;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); }
    if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); }
    if (b.vy > 0 && b.y + R >= PY - 8 && b.y + R <= PY + 14 && Math.abs(b.x - s.px) < HALF + R) {
      b.y = PY - 8 - R; var off = Math.max(-1, Math.min(1, (b.x - s.px) / HALF)), a = off * 1.05; b.vx = sp * Math.sin(a); b.vy = -sp * Math.cos(a);
    }
    for (i = 0; i < s.bricks.length && !hit; i++) {
      k = s.bricks[i]; if (!k.alive) { continue; }
      cx = Math.max(k.x, Math.min(k.x + BW, b.x)); cy = Math.max(k.y, Math.min(k.y + BH, b.y)); dx = b.x - cx; dy = b.y - cy;
      if (dx * dx + dy * dy < R * R) {
        k.alive = false; hit = true; s.broken++; s.score += 10 + s.level * 5;
        s.pops.push({ x: k.x + BW / 2, y: k.y, t: 0.5, txt: '+' + (10 + s.level * 5) });
        ox = R - Math.abs(dx); oy = R - Math.abs(dy);
        if (dx === 0 && dy === 0) { b.vy = -b.vy; } else if (Math.abs(dx) > Math.abs(dy)) { b.vx = (dx < 0 ? -1 : 1) * Math.abs(b.vx); b.x += (dx < 0 ? -1 : 1) * ox * 0.5; } else { b.vy = (dy < 0 ? -1 : 1) * Math.abs(b.vy); b.y += (dy < 0 ? -1 : 1) * oy * 0.5; }
        fixSpeed(b, sp);
      }
    }
  }
  function update(s, dt, inp) {
    var i, alive = 0;
    if (s.end > 0) { s.end -= dt; if (s.end <= 0) { KL.finish(s.score + s.bonus); } return; }
    var k = inp.keys, sp = 460;
    if (k.ArrowLeft || k.a) { s.px -= sp * dt; inp.x = -1; } else if (k.ArrowRight || k.d) { s.px += sp * dt; inp.x = -1; } else if (inp.x >= 0) { s.px += Math.max(-sp * dt * 1.3, Math.min(sp * dt * 1.3, inp.x - s.px)); }
    s.px = Math.max(HALF, Math.min(W - HALF, s.px));
    for (i = s.pops.length - 1; i >= 0; i--) { s.pops[i].t -= dt; if (s.pops[i].t <= 0) { s.pops.splice(i, 1); } }
    if (s.clearT > 0) { s.clearT -= dt; if (s.clearT <= 0) { s.level++; s.bricks = makeBricks(s.level); serve(s); } return; }
    var b = s.ball;
    if (b.wait > 0) { b.x = s.px; b.y = PY - 20; b.wait -= dt; if (b.wait <= 0) { launch(s); } return; }
    step(s, b, dt / 2); step(s, b, dt / 2);
    for (i = 0; i < s.bricks.length; i++) { if (s.bricks[i].alive) { alive++; } }
    if (alive === 0) {
      s.score += 40 + s.level * 20;
      if (s.level >= LEVELS - 1) { s.done = true; s.bonus = 100; s.end = 2.4; s.pops.push({ x: W / 2, y: 200, t: 2.2, txt: KG.t('done', 'The walls came down! +100') }); } else { s.clearT = 1.4; s.pops.push({ x: W / 2, y: 200, t: 1.3, txt: '+' + (40 + s.level * 20) }); }
      return;
    }
    if (b.y > H + 30) {
      s.lives--; s.pops.push({ x: Math.max(60, Math.min(W - 60, b.x)), y: H - 40, t: 0.9, txt: KG.t('oops', 'Oops!') });
      if (s.lives <= 0) { s.end = 1.2; } else { serve(s); }
    }
  }
  function draw(s, c, d) {
    d.sky();
    s.bricks.forEach(function (k) {
      if (!k.alive) { return; }
      d.img('b' + k.c, k.x + BW / 2, k.y + BH / 2, BW + 2, BH + 3, function () { c.fillStyle = ['', '#ef6f5e', '#f4c542', '#7ed9a5', '#6ec1ee', '#a47be0', '#f59a43'][k.c]; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.fillRect(k.x, k.y, BW, BH); c.strokeRect(k.x, k.y, BW, BH); });
    });
    d.img('paddle', s.px, PY + 4, HALF * 2 + 10, 34, function () { c.fillStyle = '#e8e8f0'; c.strokeStyle = '#223'; c.lineWidth = 3; c.fillRect(s.px - HALF, PY - 6, HALF * 2, 14); c.strokeRect(s.px - HALF, PY - 6, HALF * 2, 14); });
    var b = s.ball;
    d.img('ball', b.x, b.y, R * 3, R * 3, function () { c.fillStyle = '#fff'; c.strokeStyle = '#223'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, R, 0, 6.3); c.fill(); c.stroke(); });
    s.pops.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 2); d.text(p.txt, p.x, p.y - (0.9 - Math.min(0.9, p.t)) * 20, 20, '#fff', 'center'); c.globalAlpha = 1; });
    d.text(KG.t('extra', 'Wall') + ' ' + (s.level + 1) + ' / ' + LEVELS, W / 2, 28, 18, '#fff', 'center');
  }
  KL.run({ width: W, height: H, name: 'Shofar Bricks', how: 'Slide the beam left and right to bounce the ball upward and knock out every brick in the wall. Use the arrow keys or A and D, or drag with your finger or mouse. Where the ball lands on the beam changes its angle. If it falls past the beam you lose a heart. Clear all 3 walls for a big bonus!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, lives: s.lives, extra: s.level + 1 }; } });
  if (window.__kgTestHook) { window.__SB = { PY: PY, HALF: HALF, R: R, COLS: COLS, LEVELS: LEVELS, BW: BW, BH: BH }; }
}());
