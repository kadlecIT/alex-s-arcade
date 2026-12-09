/* Dove Glide - original Kadlec Arcade game (tap to flap through gaps in friendly storm clouds). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, DX = 150, PW = 58, GATES = 25, SPACING = 230;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function reset() { return { y: 200, vy: 0, lives: 3, inv: 0, pillars: [], dist: 0, next: 380, made: 0, gates: 0, olives: 0, score: 0, t: 0, flap: 0, held: 0, end: 0, pops: [], bonus: 0 }; }
  function flap(s) { s.vy = -330; s.flap = 0.18; }
  function addPillar(s) {
    var gh = Math.max(122, 160 - s.made * 1.6), gy = rnd(105 + gh / 2 - 40, H - 70 - gh / 2);
    s.pillars.push({ x: W + 40, gy: gy, gh: gh, passed: false, olive: s.made % 3 === 1, got: false }); s.made++;
  }
  function update(s, dt, inp) {
    if (s.end > 0) { s.end -= dt; if (s.end <= 0) { KL.finish(s.score + s.bonus); } return; }
    s.t += dt; s.flap = Math.max(0, s.flap - dt); s.inv = Math.max(0, s.inv - dt);
    var go = inp.taps.length > 0, up = !!(inp.keys.ArrowUp || inp.keys.w);
    if (up && !s.held) { go = true; } s.held = up ? 1 : 0;
    if (go) { flap(s); }
    s.vy = Math.min(480, s.vy + 1100 * dt); s.y += s.vy * dt;
    if (s.y < 26) { s.y = 26; s.vy = Math.max(0, s.vy); }
    if (s.y > H - 34) { s.y = H - 34; s.vy = -260; }
    var sp = 170 + Math.min(60, s.gates * 2.4), dx = sp * dt; s.dist += dx; s.next -= dx;
    if (s.next <= 0 && s.made < GATES) { addPillar(s); s.next = SPACING; }
    for (var i = s.pillars.length - 1; i >= 0; i--) {
      var p = s.pillars[i]; p.x -= dx;
      var hx = Math.abs(p.x - DX) < PW / 2 + 22;
      if (hx && s.inv <= 0 && (s.y - 20 < p.gy - p.gh / 2 || s.y + 20 > p.gy + p.gh / 2)) {
        s.lives--; s.inv = 1.6; s.vy = 0; s.pops.push({ x: DX, y: s.y - 40, t: 0.9, txt: KG.t('oops', 'Oops!') });
        if (s.lives <= 0) { s.end = 1.2; }
      }
      if (p.olive && !p.got && Math.abs(p.x - DX) < 34 && Math.abs(s.y - p.gy) < 42) { p.got = true; s.olives++; s.pops.push({ x: DX, y: s.y - 40, t: 0.9, txt: '+20' }); }
      if (!p.passed && p.x + PW / 2 < DX - 22) { p.passed = true; s.gates++; }
      if (p.x < -80) { s.pillars.splice(i, 1); }
    }
    s.score = s.gates * 10 + s.olives * 20;
    if (s.gates >= GATES && s.end <= 0) { s.bonus = 50; s.end = 1.8; s.pops.push({ x: W / 2, y: 150, t: 1.6, txt: KG.t('landed', 'Land at last! +50') }); }
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
  }
  function cloud(c, x, y, w, h) {
    c.fillStyle = '#7b8aa6'; c.strokeStyle = '#3d4a66'; c.lineWidth = 3;
    c.beginPath(); if (c.roundRect) { c.roundRect(x - w / 2, y, w, h, 18); } else { c.rect(x - w / 2, y, w, h); } c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - w / 2 + 8, y + 6, 8, Math.max(0, h - 12));
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = 'rgba(255,255,255,.18)'; for (var q = 0; q < 4; q++) { var qx = ((q * 190 - s.dist * 0.25) % 760 + 760) % 760 - 60; c.beginPath(); c.arc(qx, 70 + q * 70, 30, 0, 6.3); c.arc(qx + 34, 78 + q * 70, 24, 0, 6.3); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, H - 14, W, 14);
    s.pillars.forEach(function (p) {
      cloud(c, p.x, -20, PW, p.gy - p.gh / 2 + 20); cloud(c, p.x, p.gy + p.gh / 2, PW, H - (p.gy + p.gh / 2) + 20);
      if (p.olive && !p.got) { d.img('olive', p.x, p.gy, 52, 52, function () { c.fillStyle = '#6a994e'; c.beginPath(); c.arc(p.x, p.gy, 14, 0, 6.3); c.fill(); c.fillStyle = '#2d3a1a'; c.fillRect(p.x - 3, p.gy - 3, 6, 6); }); }
    });
    if (s.inv <= 0 || Math.floor(s.t * 10) % 2 === 0) {
      var tilt = Math.max(-0.4, Math.min(0.5, s.vy / 700)); c.save(); c.translate(DX, s.y); c.rotate(tilt); 
      d.img('dove', 0, 0, 74, 74, function () { c.fillStyle = '#fff'; c.strokeStyle = '#0c2d48'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 26, 18, 0, 0, 6.3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-6, -2); c.lineTo(-24, s.flap > 0 ? -34 : -22); c.lineTo(8, -4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffb703'; c.beginPath(); c.moveTo(26, -3); c.lineTo(38, 0); c.lineTo(26, 4); c.fill(); c.fillStyle = '#0c2d48'; c.beginPath(); c.arc(14, -5, 3, 0, 6.3); c.fill(); });
      c.restore();
    }
    s.pops.forEach(function (p) { d.text(p.txt, p.x, p.y - (0.9 - p.t) * 25, 22, '#ffd23f', 'center'); });
    var pr = Math.min(1, s.gates / GATES); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(120, 10, W - 240, 8); c.fillStyle = '#ffd23f'; c.fillRect(120, 10, (W - 240) * pr, 8);
    if (s.t < 3.5) { d.text(KG.t('hint', 'Tap, click or press Space to flap!'), W / 2, 110, 24, '#fff', 'center'); }
    if (s.end > 0) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 170, W, 60); d.text(s.lives > 0 ? KG.t('done', 'Land at last!') : KG.t('rest', 'Time to rest your wings'), W / 2, 212, 30, '#ffd23f', 'center'); }
  }
  KL.run({ width: W, height: H, name: 'Dove Glide', how: 'Tap, click or press Space (or the Up arrow) to flap and fly your dove through the gaps between the storm clouds. Pick up olive branches for bonus points. Bumping a cloud costs a heart. Fly through 25 gaps to land safely!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, lives: s.lives, extra: s.gates + '/' + GATES }; } });
  if (window.__kgTestHook) { window.__GLIDE = { GATES: GATES, PW: PW, DX: DX }; }
}());
