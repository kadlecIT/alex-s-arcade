/* Rain Dodge - original Kadlec Arcade game (steer the ark under the raindrops; pick up little animals). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, LEN = 40, AY = 318, HALF = 38;
  function reset() { return { px: W / 2, drops: [], t: 0, spawn: 0.6, lives: 3, inv: 0, leaves: 0, score: 0, pops: [], end: 0, bonus: 0, hits: 0, done: false }; }
  function update(s, dt, inp) {
    if (s.end > 0) { s.end -= dt; if (s.end <= 0) { KL.finish(s.score + s.bonus); } return; }
    var k = inp.keys, sp = 400;
    if (k.ArrowLeft || k.a) { s.px -= sp * dt; inp.x = -1; } else if (k.ArrowRight || k.d) { s.px += sp * dt; inp.x = -1; } else if (inp.x >= 0) { s.px += Math.max(-sp * dt * 1.3, Math.min(sp * dt * 1.3, inp.x - s.px)); }
    s.px = Math.max(HALF, Math.min(W - HALF, s.px)); s.t += dt; s.inv = Math.max(0, s.inv - dt);
    if (s.t < LEN) {
      s.spawn -= dt;
      var rate = Math.max(0.3, 0.75 - s.t * 0.011), fall = 170 + Math.min(120, s.t * 3.2);
      if (s.spawn <= 0) {
        s.spawn = rate * (0.75 + 0.5 * Math.random());
        var leaf = Math.random() < 0.16;
        s.drops.push({ x: 24 + Math.random() * (W - 48), y: -24, leaf: leaf, kind: Math.floor(Math.random() * 3), v: fall * (leaf ? 0.8 : 0.9 + Math.random() * 0.25), r: leaf ? 0 : 11 + Math.random() * 4 });
      }
    }
    for (var i = s.drops.length - 1; i >= 0; i--) {
      var d = s.drops[i]; d.y += d.v * dt;
      if (d.y > AY - 30 && d.y < AY + 20 && Math.abs(d.x - s.px) < HALF + (d.leaf ? 14 : d.r - 4)) {
        s.drops.splice(i, 1);
        if (d.leaf) { s.leaves++; s.pops.push({ x: d.x, y: d.y - 20, t: 0.7, txt: '+25' }); }
        else if (s.inv <= 0) { s.lives--; s.hits++; s.inv = 1.4; s.pops.push({ x: s.px, y: AY - 60, t: 0.9, txt: KG.t('oops', 'Oops!') }); if (s.lives <= 0) { s.end = 1.2; } }
        continue;
      }
      if (d.y > H + 20) { s.drops.splice(i, 1); }
    }
    s.score = Math.floor(Math.min(s.t, LEN) * 5) + s.leaves * 25;
    if (s.t >= LEN && s.drops.length === 0 && !s.done) { s.done = true; s.bonus = 150; s.end = 2.4; s.pops.push({ x: W / 2, y: 130, t: 2.2, txt: KG.t('dry', 'The rain stopped! +150') }); }
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, AY + 46, W, H - AY - 46);
    if (s.done) { d.img('rainbow', W / 2, 150, 420, 200, function () { var cols = ['#e63946', '#f4a261', '#ffd23f', '#52b788', '#3a86ff']; for (var q = 0; q < 5; q++) { c.strokeStyle = cols[q]; c.lineWidth = 12; c.beginPath(); c.arc(W / 2, 250, 160 - q * 13, Math.PI, 0); c.stroke(); } }); }
    s.drops.forEach(function (o) {
      if (o.leaf) { d.img('pet' + o.kind, o.x, o.y, 46, 46, function () { c.fillStyle = '#ffd23f'; c.strokeStyle = '#8a6d00'; c.lineWidth = 3; c.beginPath(); for (var q = 0; q < 10; q++) { var a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 8 : 18; c.lineTo(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); }); }
      else { c.fillStyle = '#6ec1ff'; c.strokeStyle = '#1d4e89'; c.lineWidth = 3; c.beginPath(); c.moveTo(o.x, o.y - o.r * 1.7); c.quadraticCurveTo(o.x + o.r * 1.1, o.y, o.x, o.y + o.r); c.quadraticCurveTo(o.x - o.r * 1.1, o.y, o.x, o.y - o.r * 1.7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(o.x - o.r * 0.3, o.y, 3, 0, 6.3); c.fill(); }
    });
    c.globalAlpha = (s.inv > 0 && Math.floor(s.t * 12) % 2) ? 0.4 : 1;
    d.img('ark', s.px, AY, 110, 82, function () { c.fillStyle = '#9c6b30'; c.strokeStyle = '#3b2a00'; c.lineWidth = 4; c.beginPath(); c.moveTo(s.px - 50, AY); c.lineTo(s.px + 50, AY); c.lineTo(s.px + 36, AY + 30); c.lineTo(s.px - 36, AY + 30); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c28a4a'; c.fillRect(s.px - 26, AY - 26, 52, 26); c.strokeRect(s.px - 26, AY - 26, 52, 26); });
    c.globalAlpha = 1;
    s.pops.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 2); d.text(p.txt, p.x, p.y - (0.9 - p.t) * 20, 22, '#fff', 'center'); c.globalAlpha = 1; });
    var left = Math.max(0, Math.ceil(LEN - s.t));
    d.text(KG.t('days', 'Rain left') + ': ' + left, W / 2, 28, 18, '#fff', 'center');
  }
  KL.run({ width: W, height: H, name: 'Rain Dodge', how: 'Steer the ark left and right under the falling raindrops. Use the arrow keys or A and D, or drag with your finger or mouse. A drop that lands on the ark costs a heart. Catch the little animals that float by to bring them aboard for bonus points. Stay safe until the rain stops!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, lives: s.lives, extra: s.leaves }; } });
  if (window.__kgTestHook) { window.__RAIN = { LEN: LEN, AY: AY, HALF: HALF }; }
}());
