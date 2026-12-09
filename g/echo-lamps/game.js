/* Echo Lamps - original Kadlec Arcade game (watch the lamps light up, then repeat the pattern). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, MAXR = 12;
  var PADS = [
    { x: 110, y: 78, w: 200, h: 120, c: '#e63946', k: 'circle', key: 'q' }, { x: 330, y: 78, w: 200, h: 120, c: '#3a86ff', k: 'square', key: 'w' },
    { x: 110, y: 214, w: 200, h: 120, c: '#52b788', k: 'tri', key: 'a' }, { x: 330, y: 214, w: 200, h: 120, c: '#ffd23f', k: 'star', key: 's' }
  ];
  var queue = [];
  window.addEventListener('keydown', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key, i = '1234'.indexOf(k); if (i < 0) { for (var p = 0; p < 4; p++) { if (PADS[p].key === k) { i = p; } } } if (i >= 0) { queue.push(i); } });
  function reset() { queue.length = 0; return { seq: [], round: 0, phase: 'wait', t: 0.8, idx: 0, lit: -1, litT: 0, lives: 3, score: 0, msg: '', done: 0, tapped: 0 }; }
  function nextRound(s) { s.round++; s.seq.push(Math.floor(Math.random() * 4)); s.phase = 'show'; s.idx = 0; s.t = 0.7; s.lit = -1; s.msg = KG.t('watch', 'Watch the lamps...'); }
  function padAt(x, y) { for (var i = 0; i < 4; i++) { var p = PADS[i]; if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) { return i; } } return -1; }
  function update(s, dt, inp) {
    var taps = inp.taps.filter(function (t) { return !t.key; }).map(function (t) { return padAt(t.x, t.y); }).filter(function (i) { return i >= 0; });
    var presses = queue.splice(0).concat(taps);
    s.litT = Math.max(0, s.litT - dt); if (s.litT <= 0 && s.phase !== 'show') { s.lit = -1; }
    var step = Math.max(0.28, 0.62 - s.round * 0.03);
    if (s.phase === 'wait') { s.t -= dt; if (s.t <= 0) { nextRound(s); } return; }
    if (s.phase === 'show') {
      s.t -= dt;
      if (s.t <= 0) {
        if (s.lit >= 0) { s.lit = -1; s.t = 0.18; if (s.idx >= s.seq.length) { s.phase = 'input'; s.idx = 0; s.msg = KG.t('yours', 'Your turn!'); s.tapped = 0; } }
        else if (s.idx < s.seq.length) { s.lit = s.seq[s.idx++]; s.t = step; s.litT = step; }
      }
      return;
    }
    if (s.phase === 'input') {
      for (var q = 0; q < presses.length; q++) {
        var pad = presses[q]; s.lit = pad; s.litT = 0.25;
        if (pad === s.seq[s.idx]) {
          s.idx++;
          if (s.idx >= s.seq.length) { s.score += s.round * 10; s.phase = 'good'; s.t = 0.9; s.msg = KG.t('good', 'Well done!'); break; }
        } else {
          s.lives--; s.phase = 'bad'; s.t = 1.3; s.msg = KG.t('oops', 'Oops! Watch again.'); break;
        }
      }
      return;
    }
    if (s.phase === 'good') { s.t -= dt; if (s.t <= 0) { if (s.round >= MAXR) { s.phase = 'end'; s.t = 1.2; s.msg = KG.t('all', 'All twelve rounds!'); } else { nextRound(s); } } return; }
    if (s.phase === 'bad') {
      s.t -= dt;
      if (s.t <= 0) { if (s.lives <= 0) { s.phase = 'end'; s.t = 1.0; s.msg = KG.t('rest', 'Great try!'); } else { s.phase = 'show'; s.idx = 0; s.t = 0.6; s.lit = -1; s.msg = KG.t('watch', 'Watch the lamps...'); } }
      return;
    }
    if (s.phase === 'end') { s.t -= dt; if (s.t <= 0) { KL.finish(s.score); } }
  }
  function shape(c, k, cx, cy, r, col) {
    c.fillStyle = col; c.beginPath();
    if (k === 'circle') { c.arc(cx, cy, r, 0, 6.3); }
    else if (k === 'square') { c.rect(cx - r, cy - r, r * 2, r * 2); }
    else if (k === 'tri') { c.moveTo(cx, cy - r - 4); c.lineTo(cx + r + 4, cy + r); c.lineTo(cx - r - 4, cy + r); c.closePath(); }
    else { for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.5 : r * 1.15; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); }
    c.fill();
  }
  function draw(s, c, d) {
    d.sky();
    for (var i = 0; i < 4; i++) {
      var p = PADS[i], on = s.lit === i;
      c.fillStyle = on ? '#fff' : 'rgba(0,0,0,.25)'; c.beginPath(); if (c.roundRect) { c.roundRect(p.x - 6, p.y - 6, p.w + 12, p.h + 12, 26); } else { c.rect(p.x - 6, p.y - 6, p.w + 12, p.h + 12); } c.fill();
      c.globalAlpha = on ? 1 : 0.5; c.fillStyle = p.c; c.beginPath(); if (c.roundRect) { c.roundRect(p.x, p.y, p.w, p.h, 22); } else { c.rect(p.x, p.y, p.w, p.h); } c.fill(); c.globalAlpha = 1;
      shape(c, p.k, p.x + p.w / 2, p.y + p.h / 2, on ? 34 : 28, on ? '#fff' : 'rgba(0,0,0,.35)');
      if (on) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.arc(p.x + p.w / 2, p.y + p.h / 2, 58, 0, 6.3); c.stroke(); }
    }
    d.text(s.msg, W / 2, 42, 26, '#fff', 'center');
    if (s.phase === 'input') { d.text(s.idx + ' / ' + s.seq.length, W / 2, 372, 20, '#ffd23f', 'center'); }
    if (s.round <= 1 && s.phase === 'input') { d.text(KG.t('hint', 'Tap the lamps, or press Q W A S, or 1 2 3 4'), W / 2, 392, 15, '#fff', 'center'); }
  }
  KL.run({ typing: true, width: W, height: H, name: 'Echo Lamps', how: 'Watch the lamps light up in order, then repeat the pattern by tapping them (or press Q W A S, or 1 2 3 4). Each round adds one more lamp. You have three hearts. Get all twelve rounds right to finish!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, lives: s.lives, extra: s.round + '/' + MAXR }; } });
  if (window.__kgTestHook) { window.__ECHO = { PADS: PADS, MAXR: MAXR }; }
}());
