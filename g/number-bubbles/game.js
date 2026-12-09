/* Number Bubbles - original Kadlec Arcade game (tap the numbers in order). MIT (c) 2026 Kadlec IT Services.
 * Numbered bubbles drift and bounce around the sea. Pop them in order, 1, 2, 3... A wrong tap costs 5 points. 60 seconds. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, R = 28, LEN = 60, BASE = 8, MAXN = 14;
  // Alex's Arcade: grade from the game frame's #grade=K..8 (set by the site's play page; never sent to the server). -1 = no grade: original mix.
  var GRADE = window.AA ? window.AA.grade() : -1;   // live: the play page can raise the level while the game runs (js/aa-levels-game.js)
  // K: 5 to 8 slow bubbles; grade 1: 6 to 12; grade 2 and up count by a step (2s, 5s, 3s, 4s, 6s, 7s, 9s).
  var STEP = 1, SLOW = 1;
  // Settings for one grade; read again at the start of each new set of bubbles, so a level-up applies from the next set.
  function applyGrade() {
    STEP = GRADE < 2 ? 1 : [2, 5, 3, 4, 6, 7, 9][GRADE - 2];
    BASE = 8; MAXN = 14;
    if (GRADE === 0) { BASE = 5; MAXN = 8; } else if (GRADE === 1) { BASE = 6; MAXN = 12; }
    SLOW = GRADE === 0 ? 0.6 : (GRADE === 1 ? 0.8 : 1);
  }
  applyGrade();
  if (window.AA) { window.AA.onChange(function (g) { GRADE = g; }); }
  function mk(round) {
    applyGrade();
    var n = Math.min(MAXN, BASE + round), out = [], sp = (30 + round * 8) * SLOW, i, tries;
    for (i = 1; i <= n; i++) {
      var b = { n: i, x: 0, y: 0, vx: 0, vy: 0, pop: 0, shake: 0, ph: Math.random() * 6 };
      for (tries = 0; tries < 80; tries++) {
        b.x = R + 6 + Math.random() * (W - 2 * R - 12); b.y = R + 6 + Math.random() * (H - 2 * R - 12);
        if (out.every(function (o) { return Math.hypot(o.x - b.x, o.y - b.y) > 2 * R + 6; })) { break; }
      }
      var a = Math.random() * 6.283, v = sp * (0.6 + Math.random() * 0.8); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; out.push(b);
    }
    return out;
  }
  function reset() { return { round: 0, next: 1, bubbles: mk(0), t: LEN, score: 0, msg: 0, idle: 0, wrong: 0, fx: [] }; }
  function hit(s, x, y) {
    var cand = s.bubbles.filter(function (b) { return !b.pop && Math.hypot(b.x - x, b.y - y) <= R + 5; });
    if (!cand.length) { return; }
    var right = cand.filter(function (b) { return b.n === s.next; })[0];
    if (window.AA) { window.AA.answer(!!right); }
    if (right) {
      right.pop = 0.25; s.next++; s.idle = 0; var gain = 10 + (s.next - 1 === right.n ? 0 : 0); s.score += gain; s.fx.push({ x: right.x, y: right.y, t: 0.6, txt: '+' + gain });
      if (s.next > s.bubbles.length) { s.score += 40 + s.round * 5; s.msg = 0.9; s.fx.push({ x: W / 2, y: 120, t: 0.9, txt: '+' + (40 + s.round * 5) }); }
    } else { cand[cand.length - 1].shake = 0.35; s.score = Math.max(0, s.score - 5); s.wrong++; }
  }
  function update(s, dt, inp) {
    var i, b;
    s.t -= dt; s.idle += dt; if (s.t <= 0) { KL.finish(s.score); return; }
    for (i = s.fx.length - 1; i >= 0; i--) { s.fx[i].t -= dt; if (s.fx[i].t <= 0) { s.fx.splice(i, 1); } }
    for (i = 0; i < s.bubbles.length; i++) {
      b = s.bubbles[i]; b.ph += dt; b.shake = Math.max(0, b.shake - dt); if (b.pop > 0) { b.pop -= dt; if (b.pop < 0) { b.pop = -1; } continue; } if (b.pop < 0) { continue; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); } else if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); }
      if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); } else if (b.y > H - R) { b.y = H - R; b.vy = -Math.abs(b.vy); }
    }
    if (s.msg > 0) { s.msg -= dt; inp.taps.length = 0; if (s.msg <= 0) { s.round++; s.next = 1; s.bubbles = mk(s.round); s.idle = 0; } return; }
    inp.taps.forEach(function (t) { if (!t.key) { hit(s, t.x, t.y); } });
  }
  function draw(s, c, d) {
    d.sky(); var i, b;
    var fx = ((s.t * 40) % (W + 300)) - 150; d.img('fish', W - fx, 360, 110, 68, function () {});
    d.text(KG.t('time', 'Time') + ': ' + Math.max(0, Math.ceil(s.t)), W - 14, 24, 20, '#fff', 'right');
    d.text(KG.t('next', 'Next') + ': ' + Math.min(s.next, s.bubbles.length) * STEP, 14, 24, 20, '#fff', 'left');
    for (i = 0; i < s.bubbles.length; i++) {
      b = s.bubbles[i]; if (b.pop < 0) { continue; }
      var sc = b.pop > 0 ? 1 + (0.25 - b.pop) * 3 : 1, x = b.x + (b.shake > 0 ? Math.sin(b.shake * 60) * 4 : 0), y = b.y + Math.sin(b.ph * 2) * 1.5, hint = s.idle > 6 && b.n === s.next && !b.pop;
      c.globalAlpha = b.pop > 0 ? Math.max(0, b.pop / 0.25) : 1;
      c.fillStyle = 'rgba(190,235,255,.55)'; c.strokeStyle = hint ? '#fbbf24' : 'rgba(255,255,255,.95)'; c.lineWidth = hint ? 5 : 3; c.beginPath(); c.arc(x, y, R * sc, 0, 6.3); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x - R * 0.35, y - R * 0.38, R * 0.18, 0, 6.3); c.fill();
      c.globalAlpha = 1;
    }
    for (i = 0; i < s.bubbles.length; i++) { b = s.bubbles[i]; if (b.pop !== 0) { continue; } d.text(String(b.n * STEP), b.x + (b.shake > 0 ? Math.sin(b.shake * 60) * 4 : 0), b.y + Math.sin(b.ph * 2) * 1.5 + 8, 22, '#0b2545'); }
    s.fx.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 2); d.text(p.txt, p.x, p.y - (0.6 - Math.min(0.6, p.t)) * 30, 22, '#fff'); c.globalAlpha = 1; });
    if (s.msg > 0) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 170, W, 60); d.text(KG.t('cleared', 'All popped!'), W / 2, 212, 32, '#fff'); }
  }
  KL.run({ width: W, height: H, name: 'Number Bubbles', how: 'Numbered bubbles drift around the screen. Tap them in order: 1, then 2, then 3, and so on. Each pop is 10 points and clearing them all gives a bonus and a bigger sea. A wrong tap costs 5 points. You have 60 seconds.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: s.round + 1 }; } });
  if (window.__kgTestHook) { window.__NB = { get GRADE() { return GRADE; }, get STEP() { return STEP; }, R: R, W: W, H: H, LEN: LEN, BASE: BASE, MAXN: MAXN }; }
}());
