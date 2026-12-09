/* Stack the Wall - original Kadlec Arcade game (a timing tower game). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 420, BH = 40, BASE = 380, GOAL = 40;
  function keyFor(w) { var u = Math.max(1, Math.min(5, Math.round(w / 48))); return 'b' + u; }
  function spawn(s) {
    var top = s.blocks[s.blocks.length - 1];
    s.cur = { x: s.dir > 0 ? top.w / 2 + 10 : W - top.w / 2 - 10, w: top.w, dir: s.dir };
    s.dir = -s.dir;
  }
  function reset() {
    var s = { blocks: [{ x: W / 2, w: 240 }], n: 0, perfect: 0, score: 0, dir: 1, cam: 0, fall: [], spark: 0, sx: 0, dead: 0, flash: 0, done: 0 };
    spawn(s); return s;
  }
  function drop(s) {
    var top = s.blocks[s.blocks.length - 1], c = s.cur;
    var l = Math.max(c.x - c.w / 2, top.x - top.w / 2), r = Math.min(c.x + c.w / 2, top.x + top.w / 2), ow = r - l;
    if (ow < 8) { s.fall.push({ x: c.x, y: 0, w: c.w, vy: 0, vx: 0, off: s.n + 1 }); s.cur = null; s.dead = 1.0; return; }
    if (Math.abs(c.x - top.x) <= 5) {
      s.perfect++; s.score += 5; s.spark = 0.5; s.sx = top.x; s.flash = 0.9;
      s.blocks.push({ x: top.x, w: top.w });
    } else {
      var nx = (l + r) / 2;
      if (c.x < top.x) { s.fall.push({ x: (c.x - c.w / 2 + l) / 2, y: 0, w: l - (c.x - c.w / 2), vy: 0, vx: -60, off: s.n + 1 }); }
      else { s.fall.push({ x: (r + c.x + c.w / 2) / 2, y: 0, w: (c.x + c.w / 2) - r, vy: 0, vx: 60, off: s.n + 1 }); }
      s.blocks.push({ x: nx, w: ow });
    }
    s.n++; s.score += 10;
    if (s.n >= GOAL) { s.cur = null; s.done = 1.4; s.score += 100; return; }
    spawn(s);
  }
  function update(s, dt, inp) {
    s.cam += ((Math.max(0, s.n - 6)) - s.cam) * Math.min(1, dt * 6);
    s.spark = Math.max(0, s.spark - dt); s.flash = Math.max(0, s.flash - dt);
    s.fall.forEach(function (f) { f.vy += 900 * dt; f.y += f.vy * dt; f.x += f.vx * dt; });
    s.fall = s.fall.filter(function (f) { return f.y < 600; });
    if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0) { KL.finish(s.score); } return; }
    if (s.done > 0) { s.done -= dt; if (s.done <= 0) { KL.finish(s.score); } return; }
    var c = s.cur, sp = Math.min(360, 140 + 7 * s.n);
    c.x += c.dir * sp * dt;
    if (c.x < c.w / 2 + 6) { c.x = c.w / 2 + 6; c.dir = 1; }
    if (c.x > W - c.w / 2 - 6) { c.x = W - c.w / 2 - 6; c.dir = -1; }
    var go = false;
    inp.taps.forEach(function (t) { if (!t.key || t.key === ' ' || t.key === 'Enter' || t.key === 'ArrowDown') { go = true; } });
    if (go) { drop(s); }
  }
  function blk(c, d, x, y, w) {
    d.img(keyFor(w), x, y + BH / 2, w, BH, function () {
      c.fillStyle = '#4cc9f0'; c.strokeStyle = '#0b2545'; c.lineWidth = 3; c.beginPath(); c.rect(x - w / 2, y, w, BH); c.fill(); c.stroke();
    });
  }
  function draw(s, c, d) {
    d.sky();
    var cy = s.cam * BH;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, BASE + BH - cy, W, 300);
    s.blocks.forEach(function (b, i) { var y = BASE - i * BH + cy; if (y > -BH && y < H + BH) { blk(c, d, b.x, y, b.w); } });
    if (s.cur) { var top = s.blocks.length; blk(c, d, s.cur.x, BASE - top * BH + cy, s.cur.w); }
    s.fall.forEach(function (f) { var y = BASE - f.off * BH + cy + f.y; blk(c, d, f.x, y, Math.max(6, f.w)); });
    if (s.spark > 0) { d.img('spark', s.sx, BASE - s.n * BH + cy + BH / 2, 110, 70, function () { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(s.sx, BASE - s.n * BH + cy + BH / 2, 22, 0, 6.3); c.fill(); }); }
    d.text(KG.t('floors', 'Floors') + ': ' + s.n + ' / ' + GOAL, W / 2, 30, 22, '#fff');
    if (s.n === 0 && s.cur) { d.text(KG.t('hint', 'Tap or press Space to drop the stone.'), W / 2, 62, 20, '#fff'); }
    if (s.flash > 0) { d.text(KG.t('perfect', 'Perfect fit!'), W / 2, 100, 28, '#ffd23f'); }
    if (s.done > 0) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 150, W, 100); d.text(KG.t('wallDone', 'The wall is finished!'), W / 2, 200, 34, '#ffd23f'); }
    if (s.dead > 0) { d.text(KG.t('missed', 'It missed the wall!'), W / 2, 100, 28, '#ffd23f'); }
  }
  KL.run({ width: W, height: H, name: 'Stack the Wall', how: 'A stone slides back and forth. Tap, click or press Space to drop it onto the wall. Any part that hangs over falls off, so line it up well! A perfect fit keeps the stone big. Build 40 floors to finish the wall.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: s.n + '' }; } });
}());
