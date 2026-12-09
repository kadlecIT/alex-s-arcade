/* Day by Day - original Kadlec Arcade game. MIT (c) 2026 Kadlec IT Services. Tap seven picture tiles in order, three rounds. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, TS = 118;
  var KEYS = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'], RAINBOW = ['#e63946', '#f4a261', '#ffd23f', '#52b788', '#4cc9f0', '#3a56d4', '#9b5de5'];
  var SLOTS = [[96, 120], [242, 120], [388, 120], [534, 120], [169, 262], [315, 262], [461, 262]];
  function days() { return (KG.def && KG.def.days) || ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven']; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function newRound(s) { s.order = shuffle([0, 1, 2, 3, 4, 5, 6]); s.next = 0; s.time = 0; s.wrong = 0; s.done = {}; s.shake = {}; s.msg = 0; }
  function reset() { var s = { round: 0, total: 0, pops: [] }; newRound(s); return s; }
  function tapSlot(s, slot) {
    var day = s.order[slot]; if (s.done[day]) { return; }
    if (day === s.next) {
      s.done[day] = true; s.next++; s.pops.push({ x: SLOTS[slot][0], y: SLOTS[slot][1] - 40, t: 0.5, txt: '\u2713' });
      if (s.round === 2 && s.next < 7) { var left = []; for (var i = 0; i < 7; i++) { if (!s.done[s.order[i]]) { left.push(s.order[i]); } } shuffle(left); var k = 0; for (var j = 0; j < 7; j++) { if (!s.done[s.order[j]]) { s.order[j] = left[k++]; } } }
      if (s.next === 7) { var pts = Math.max(30, 100 + Math.max(0, 60 - Math.floor(s.time) * 3) - s.wrong * 15); s.total += pts; s.msg = 1.6; s.last = pts; }
    } else { s.wrong++; s.shake[day] = 0.4; }
  }
  function update(s, dt, inp) {
    if (s.msg > 0) { s.msg -= dt; if (s.msg <= 0) { s.round++; if (s.round >= 3) { KL.finish(s.total); return; } newRound(s); } return; }
    s.time += dt;
    inp.taps.forEach(function (t) {
      if (t.key) { return; }
      for (var i = 0; i < 7; i++) { if (Math.abs(t.x - SLOTS[i][0]) < TS / 2 && Math.abs(t.y - SLOTS[i][1]) < TS / 2) { tapSlot(s, i); break; } }
    });
    Object.keys(s.shake).forEach(function (k) { s.shake[k] = Math.max(0, s.shake[k] - dt); });
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
  }
  function draw(s, c, d) {
    d.sky();
    var names = days(), showName = s.round === 0, nm = s.next < 7 ? names[s.next] : '';
    var prompt = s.msg > 0 ? (KG.t('solved', 'All seven!') + ' +' + s.last) : (KG.t('tapDay', 'Tap day') + ' ' + (s.next + 1) + (nm && s.round < 2 ? ': ' + nm : ''));
    d.text(prompt, W / 2, 34, 28, '#fff');
    d.text(KG.t('roundN', 'Round') + ' ' + (s.round + 1) + '/3   ' + KG.t('time', 'Time') + ' ' + Math.floor(s.time) + '   ' + KG.t('oops', 'Oops') + ' ' + s.wrong, W / 2, 62, 16, '#fff');
    for (var i = 0; i < 7; i++) {
      var day = s.order[i], x = SLOTS[i][0], y = SLOTS[i][1], sh = s.shake[day] > 0 ? Math.sin(s.shake[day] * 60) * 6 : 0, done = s.done[day];
      c.globalAlpha = done ? 0.35 : 1;
      d.img('back', x + sh, y, TS - 6, TS - 6, function () { c.fillStyle = RAINBOW[day]; c.strokeStyle = '#0b2545'; c.lineWidth = 4; c.beginPath(); c.rect(x + sh - 56, y - 56, 112, 112); c.fill(); c.stroke(); });
      if (d.has(KEYS[day])) { d.img(KEYS[day], x + sh, y - 6, 78, 0); } else if (!showName) { c.fillStyle = 'rgba(255,255,255,.0)'; }
      if (showName || !d.has(KEYS[day])) { if (showName || s.round === 0) { d.text(String(day + 1), x + sh - 38, y - 40, 20, d.has(KEYS[day]) ? '#fff' : '#0b2545'); } }
      c.globalAlpha = 1;
    }
    if (s.msg > 0) { d.text('+' + s.last, W / 2, 200, 44, '#ffd23f'); }
    s.pops.forEach(function (p) { d.text(p.txt, p.x, p.y - (0.5 - p.t) * 40, 34, '#fff'); });
  }
  KL.run({ width: W, height: H, name: 'Day by Day', how: 'Tap the seven tiles in order, from 1 to 7. A wrong tap costs points. Round 2 hides the numbers. In round 3 the tiles move!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.total, extra: (s.round + 1) + '/3' }; } });
}());
