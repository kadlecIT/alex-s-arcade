/* Ark Math - original Kadlec Arcade game. MIT (c) 2026 Kadlec IT Services. Steer the ark into the lane with the right answer. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, LANES = [130, 320, 510], TOP = 96, BOTTOM = H - 92;
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  // Alex's Arcade: grade from the game frame's #grade=K..8 (set by the site's play page; never sent to the server). -1 = no grade: original mix.
  var GRADE = window.AA ? window.AA.grade() : -1;   // live: the play page can raise the level while the game runs (js/aa-levels-game.js)
  if (window.__kgTestHook) { window.__AM = { get GRADE() { return GRADE; } }; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function neg(v) { return v < 0 ? '(' + v + ')' : String(v); }
  // Grade-matched question: returns { text, ans } (K = 0 ... 8). step 0 for the first 6 questions, then 1.
  function gradeQ(g, n) {
    var hard = n >= 6, a, b, c, x;
    switch (g) {
      case 0: if (Math.random() < 0.7) { a = rint(0, hard ? 6 : 5); b = rint(0, (hard ? 10 : 5) - a); return { text: a + ' + ' + b + ' = ?', ans: a + b }; }
        a = rint(1, hard ? 10 : 5); b = rint(0, a); return { text: a + ' - ' + b + ' = ?', ans: a - b };
      case 1: if (Math.random() < 0.55) { a = rint(1, hard ? 12 : 9); b = rint(1, (hard ? 20 : 12) - a); return { text: a + ' + ' + b + ' = ?', ans: a + b }; }
        a = rint(5, hard ? 20 : 12); b = rint(0, a); return { text: a + ' - ' + b + ' = ?', ans: a - b };
      case 2: if (Math.random() < 0.5) { a = rint(10, hard ? 60 : 80); b = hard ? rint(10, 99 - a > 10 ? 99 - a : 10) : rint(1, 9); return { text: a + ' + ' + b + ' = ?', ans: a + b }; }
        a = rint(20, 99); b = hard ? rint(10, a) : rint(1, 9); return { text: a + ' - ' + b + ' = ?', ans: a - b };
      case 3: if (Math.random() < 0.55) { a = hard ? rint(2, 10) : pick([2, 3, 4, 5, 10]); b = rint(1, hard ? 10 : 5); return { text: a + ' \u00d7 ' + b + ' = ?', ans: a * b }; }
        if (hard) { a = rint(100, 999); b = rint(10, 99); return { text: a + ' - ' + b + ' = ?', ans: a - b }; }
        a = rint(20, 150); b = rint(10, 50); return { text: a + ' + ' + b + ' = ?', ans: a + b };
      case 4: x = Math.random();
        if (x < 0.4) { a = rint(2, 12); b = rint(2, 12); return { text: a + ' \u00d7 ' + b + ' = ?', ans: a * b }; }
        if (x < 0.7) { b = rint(2, hard ? 12 : 9); c = rint(2, 10); return { text: (b * c) + ' \u00f7 ' + b + ' = ?', ans: c }; }
        a = rint(11, hard ? 49 : 25); b = rint(2, hard ? 9 : 5); return { text: a + ' \u00d7 ' + b + ' = ?', ans: a * b };
      case 5: x = Math.random();
        if (x < 0.35) { b = rint(3, 12); c = rint(2, 12); return { text: (b * c) + ' \u00f7 ' + b + ' = ?', ans: c }; }
        if (x < 0.7) { a = rint(12, 99); b = rint(3, 9); return { text: a + ' \u00d7 ' + b + ' = ?', ans: a * b }; }
        a = rint(2, 9); b = rint(1, 9); c = rint(2, 6); return { text: '(' + a + ' + ' + b + ') \u00d7 ' + c + ' = ?', ans: (a + b) * c };
      case 6: x = Math.random();
        if (x < 0.4) { a = rint(-10, 10); b = rint(-10, 10); return Math.random() < 0.5 ? { text: neg(a) + ' + ' + neg(b) + ' = ?', ans: a + b } : { text: neg(a) + ' - ' + neg(b) + ' = ?', ans: a - b }; }
        if (x < 0.7) { a = rint(2, hard ? 15 : 12); return { text: a + '\u00b2 = ?', ans: a * a }; }
        b = rint(3, 12); c = rint(3, 15); return { text: (b * c) + ' \u00f7 ' + b + ' = ?', ans: c };
      case 7: x = Math.random();
        if (x < 0.4) { a = rint(-12, 12); b = rint(-9, 9); if (!b) { b = -3; } return { text: neg(a) + ' \u00d7 ' + neg(b) + ' = ?', ans: a * b }; }
        if (x < 0.7) { c = pick([10, 20, 25, 50, 75]); b = (c === 10 || c === 20 || c === 50 ? 10 : 4) * rint(2, 20); return { text: c + '% of ' + b + ' = ?', ans: b * c / 100 }; }
        b = rint(-9, 9) || 4; c = rint(-12, 12); return { text: neg(b * c) + ' \u00f7 ' + neg(b) + ' = ?', ans: c };
      default: x = Math.random();
        if (x < 0.35) { a = rint(2, 15); return { text: '\u221a' + (a * a) + ' = ?', ans: a }; }
        if (x < 0.75) { x = rint(-6, 12); a = rint(2, 9); b = rint(-15, 20); return { text: a + 'x ' + (b < 0 ? '- ' + (-b) : '+ ' + b) + ' = ' + (a * x + b) + '   x = ?', ans: x }; }
        a = rint(2, 5); b = rint(2, a === 2 ? 6 : 3); return { text: a + '^' + b + ' = ?', ans: Math.pow(a, b) };
    }
  }
  function makeQ(n) {
    var a, b, op, ans;
    if (GRADE >= 0) { var gq = gradeQ(GRADE, n); return finishQ(gq.text, gq.ans); }
    if (n < 6) { op = Math.random() < 0.65 ? '+' : '-'; a = rint(2, 12); b = rint(1, 9); if (op === '-') { if (b > a) { var t = a; a = b; b = t; } ans = a - b; } else { ans = a + b; } }
    else if (n < 14) { op = Math.random() < 0.5 ? '+' : '-'; a = rint(8, 30); b = rint(3, 19); if (op === '-') { if (b > a) { var u = a; a = b; b = u; } ans = a - b; } else { ans = a + b; } }
    else { op = Math.random() < 0.6 ? '\u00d7' : '+'; if (op === '\u00d7') { a = rint(2, 9); b = rint(2, 9); ans = a * b; } else { a = rint(12, 60); b = rint(8, 40); ans = a + b; } }
    return finishQ(a + ' ' + op + ' ' + b + ' = ?', ans);
  }
  function finishQ(text, ans) {
    var okNeg = GRADE >= 6 || ans < 0;
    var wrong = [], tries = 0; while (wrong.length < 2 && tries++ < 50) { var w = ans + rint(1, 4) * (Math.random() < 0.5 ? -1 : 1); if ((okNeg || w >= 0) && w !== ans && wrong.indexOf(w) < 0) { wrong.push(w); } }
    while (wrong.length < 2) { wrong.push(ans + wrong.length + 5); }
    var slots = [0, 1, 2].sort(function () { return Math.random() - 0.5; }), vals = [];
    vals[slots[0]] = ans; vals[slots[1]] = wrong[0]; vals[slots[2]] = wrong[1];
    return { text: text, vals: vals, right: slots[0] };
  }
  // Seconds per question [start, fastest]: younger grades and the longer upper-grade problems get more time.
  function pace() { return GRADE < 0 ? [5.2, 2.6] : (GRADE <= 1 ? [7, 4.5] : (GRADE <= 3 ? [6, 3.4] : [6.5, 3.8])); }
  var PACE = pace();
  if (window.AA) { window.AA.onChange(function (g) { GRADE = g; PACE = pace(); }); }
  function reset() { var s = { lane: 1, x: LANES[1], n: 0, score: 0, lives: 3, streak: 0, t: 0, dur: PACE[0], q: makeQ(0), pops: [], flash: 0, flashOk: true }; return s; }
  function update(s, dt, inp) {
    var k = inp.keys;
    if ((k.ArrowLeft || k.a) && !s.hl) { s.hl = true; s.lane = Math.max(0, s.lane - 1); } if (!(k.ArrowLeft || k.a)) { s.hl = false; }
    if ((k.ArrowRight || k.d) && !s.hr) { s.hr = true; s.lane = Math.min(2, s.lane + 1); } if (!(k.ArrowRight || k.d)) { s.hr = false; }
    inp.taps.forEach(function (t) { if (!t.key) { s.lane = t.x < 213 ? 0 : (t.x < 427 ? 1 : 2); } });
    s.x += (LANES[s.lane] - s.x) * Math.min(1, dt * 12); s.flash = Math.max(0, s.flash - dt);
    s.t += dt;
    if (s.t >= s.dur) {
      var ok = s.lane === s.q.right;
      if (window.AA) { window.AA.answer(ok); }
      if (ok) { s.streak++; var pts = 10 + Math.min(10, s.streak - 1) * 2; s.score += pts; s.pops.push({ x: s.x, y: BOTTOM - 70, t: 0.8, txt: '+' + pts }); }
      else { s.lives--; s.streak = 0; s.pops.push({ x: s.x, y: BOTTOM - 70, t: 1.0, txt: KG.t('answerWas', 'It was') + ' ' + s.q.vals[s.q.right] }); }
      s.flash = 0.5; s.flashOk = ok;
      if (s.lives <= 0) { KL.finish(s.score); return; }
      s.n++; s.t = 0; s.dur = Math.max(PACE[1], PACE[0] - s.n * 0.12); s.q = makeQ(s.n);
    }
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 0, W, 64); d.text(s.q.text, W / 2, 34, 36, '#fff');
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.setLineDash([10, 12]); [213, 427].forEach(function (x) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x, H); c.stroke(); }); c.setLineDash([]);
    var y = TOP + (BOTTOM - TOP) * Math.min(1, s.t / s.dur);
    for (var i = 0; i < 3; i++) {
      c.fillStyle = '#fff7e0'; c.strokeStyle = '#0b2545'; c.lineWidth = 4; c.beginPath(); c.rect(LANES[i] - 62, y - 30, 124, 60); c.fill(); c.stroke();
      d.text(String(s.q.vals[i]), LANES[i], y + 2, 36, '#0b2545');
    }
    d.img('player', s.x, H - 46, 118, 0, function () { c.fillStyle = '#8a5a2b'; c.strokeStyle = '#0b2545'; c.lineWidth = 4; c.fillRect(s.x - 50, H - 70, 100, 40); c.strokeRect(s.x - 50, H - 70, 100, 40); });
    if (s.flash > 0) { c.fillStyle = s.flashOk ? 'rgba(80,200,120,' + s.flash * 0.5 + ')' : 'rgba(230,80,80,' + s.flash * 0.5 + ')'; c.fillRect(0, 64, W, H - 64); }
    if (s.streak > 1) { d.text('\u00d7' + s.streak, W - 40, 90, 24, '#ffd23f'); }
    s.pops.forEach(function (p) { d.text(p.txt, p.x, p.y - (0.8 - p.t) * 30, 26, '#fff'); });
  }
  KL.run({ width: W, height: H, name: 'Ark Math', how: 'Steer into the lane with the right answer before the boards land. Tap a lane, or use the Left and Right keys. Three wrong answers and the voyage is done.', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, lives: s.lives }; } });
}());
