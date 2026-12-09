/* Times Table Climb - original Kadlec Arcade game (answer multiplication questions for one minute). MIT (c) 2026 Kadlec IT Services. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL, W = 640, H = 400, LEN = 60, TOP_AT = 16, BW = 190, BH = 74, CX = [322, 530], CY = [196, 284];
  var keyq = [], listening = false;
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  // Alex's Arcade: grade from the game frame's #grade=K..8 (set by the site's play page; never sent to the server). -1 = no grade: original mix.
  var GRADE = window.AA ? window.AA.grade() : -1;   // live: the play page can raise the level while the game runs (js/aa-levels-game.js)
  function gradeQ(g, n) {
    var a, b, c, x = Math.random();
    if (g === 0) { a = rint(0, 5); b = rint(0, Math.min(5, 10 - a)); return { a: a, b: b, text: a + ' + ' + b + ' = ?', ans: a + b }; }
    if (g === 1) { if (x < 0.55) { a = rint(1, 10); b = rint(1, 10); return { a: a, b: b, text: a + ' + ' + b + ' = ?', ans: a + b }; } a = rint(5, 20); b = rint(0, Math.min(10, a)); return { a: a, b: b, text: a + ' - ' + b + ' = ?', ans: a - b, sub: true }; }
    if (g === 2) { a = x < 0.25 ? 10 : rint(1, 5); b = rint(1, n < 6 ? 5 : 10); }
    else if (g === 3) { a = rint(2, n < 4 ? 5 : 10); b = rint(1, 10); }
    else if (g === 4) { a = rint(2, n < 4 ? 9 : 12); b = rint(2, 12); }
    else {
      var divShare = g === 5 ? 0.35 : 0.45;
      if (x < divShare) { b = rint(2, 12); c = rint(2, 12); return { a: b * c, b: b, text: (b * c) + ' \u00f7 ' + b + ' = ?', ans: c, div: true }; }
      if (g >= 7 && x > 0.8) { a = rint(13, 25); b = rint(2, 9); }
      else if (g === 8 && x > 0.65) { a = rint(11, 15); b = a; }
      else { a = rint(2, 12); b = rint(2, 12); }
    }
    return { a: a, b: b, text: a + ' \u00d7 ' + b + ' = ?', ans: a * b };
  }
  function makeQ(n, prev) {
    if (GRADE >= 0) {
      var q, t = 0; do { q = gradeQ(GRADE, n); t++; } while (prev && q.text === prev.text && t < 20);
      var o = [q.ans], gd = 0;
      while (o.length < 4 && gd++ < 200) {
        var w = (q.div || q.sub || GRADE <= 1) ? q.ans + rint(-3, 3) : (Math.random() < 0.5 ? q.a * (q.b + rint(-2, 2)) : q.ans + rint(-4, 4));
        if (w >= 0 && o.indexOf(w) < 0) { o.push(w); }
      }
      for (var f2 = 1; o.length < 4; f2++) { if (o.indexOf(q.ans + f2) < 0) { o.push(q.ans + f2); } }
      o.sort(function () { return Math.random() - 0.5; });
      return { a: q.a, b: q.b, text: q.text, vals: o, right: o.indexOf(q.ans) };
    }
    var hi = n < 4 ? 5 : (n < 9 ? 9 : 12), a, b, tries = 0;
    do { a = rint(2, hi); b = rint(2, hi); tries++; } while (prev && a === prev.a && b === prev.b && tries < 20);
    var ans = a * b, opts = [ans], guard = 0;
    while (opts.length < 4 && guard++ < 200) {
      var w = Math.random() < 0.5 ? a * (b + rint(-2, 2)) : (a + rint(-2, 2)) * b; if (Math.random() < 0.25) { w = ans + rint(-3, 3); }
      if (w > 0 && opts.indexOf(w) < 0) { opts.push(w); }
    }
    for (var f = 1; opts.length < 4; f++) { if (opts.indexOf(ans + f) < 0) { opts.push(ans + f); } }
    opts.sort(function () { return Math.random() - 0.5; });
    return { a: a, b: b, text: a + ' \u00d7 ' + b + ' = ?', vals: opts, right: opts.indexOf(ans) };
  }
  function reset() { keyq.length = 0; return { t: 0, n: 0, right: 0, wrong: 0, streak: 0, score: 0, bonus: 0, q: makeQ(0), pops: [], flash: 0, flashOk: true, pick: -1, end: 0, topped: false, shown: 0 }; }
  function answer(s, i) {
    var ok = i === s.q.right;
    if (window.AA) { window.AA.answer(ok); }
    if (ok) { s.right++; s.streak++; var pts = 10 + Math.min(10, s.streak - 1) * 2; s.score += pts; s.pops.push({ x: 440, y: 130, t: 0.8, txt: '+' + pts }); }
    else { s.wrong++; s.streak = 0; s.t += 3; s.pops.push({ x: 440, y: 130, t: 1.1, txt: KG.t('itWas', 'It was') + ' ' + s.q.vals[s.q.right] }); }
    s.flash = 0.4; s.flashOk = ok; s.n++; s.q = makeQ(s.n, s.q);
    if (s.right >= TOP_AT && !s.topped) { s.topped = true; s.bonus = 100; s.end = 2.2; s.pops.push({ x: 440, y: 330, t: 2.0, txt: KG.t('top', 'Top of the tree! +100') }); }
  }
  function update(s, dt, inp) {
    if (s.end > 0) { s.end -= dt; if (s.end <= 0) { KL.finish(s.score + s.bonus); } return; }
    s.t += dt; s.flash = Math.max(0, s.flash - dt); s.shown += (s.right - s.shown) * Math.min(1, dt * 6);
    var pick = -1;
    inp.taps.forEach(function (t) { if (t.key) { return; } for (var i = 0; i < 4; i++) { if (Math.abs(t.x - CX[i % 2]) < BW / 2 && Math.abs(t.y - CY[Math.floor(i / 2)]) < BH / 2) { pick = i; } } });
    keyq.splice(0).forEach(function (k) { var i = '1234'.indexOf(k); if (i >= 0) { pick = i; } });
    if (pick >= 0) { answer(s, pick); }
    for (var j = s.pops.length - 1; j >= 0; j--) { s.pops[j].t -= dt; if (s.pops[j].t <= 0) { s.pops.splice(j, 1); } }
    if (!s.topped && s.t >= LEN) { s.end = 1.4; s.t = LEN; s.pops.push({ x: 440, y: 330, t: 1.3, txt: KG.t('time', 'Time') + '!' }); }
  }
  function draw(s, c, d) {
    d.sky();
    c.fillStyle = '#7a5230'; c.strokeStyle = '#3b2410'; c.lineWidth = 4; c.fillRect(70, 40, 60, 360); c.strokeRect(70, 40, 60, 360);
    c.fillStyle = 'rgba(64,140,60,.9)'; c.beginPath(); c.arc(100, 40, 70, 0, 6.3); c.fill();
    for (var r = 0; r < 4; r++) { d.img('branch', r % 2 ? 150 : 50, 330 - r * 80, 80, 0, function () { c.fillStyle = '#7a5230'; c.fillRect(r % 2 ? 130 : 20, 326 - r * 80, 80, 10); }); }
    var zy = 350 - Math.min(1, s.shown / TOP_AT) * 270;
    d.img('zac', 100, zy, 64, 0, function () { c.fillStyle = '#c28a4a'; c.strokeStyle = '#3b2410'; c.lineWidth = 3; c.beginPath(); c.arc(100, zy, 20, 0, 6.3); c.fill(); c.stroke(); });
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(200, 0, W - 200, 58);
    d.text(s.q.text, 420, 32, 40, '#fff');
    var left = Math.max(0, LEN - s.t); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(200, 60, W - 200, 10); c.fillStyle = left < 10 ? '#ef4444' : '#ffd23f'; c.fillRect(200, 60, (W - 200) * (left / LEN), 10);
    for (var i = 0; i < 4; i++) {
      var x = CX[i % 2], y = CY[Math.floor(i / 2)];
      c.fillStyle = '#fff7e0'; c.strokeStyle = '#1b3a0c'; c.lineWidth = 4; c.beginPath(); c.rect(x - BW / 2, y - BH / 2, BW, BH); c.fill(); c.stroke();
      d.text(String(s.q.vals[i]), x, y + 2, 38, '#1b3a0c'); d.text(String(i + 1), x - BW / 2 + 16, y - BH / 2 + 16, 16, '#6b7280');
    }
    if (s.flash > 0) { c.fillStyle = s.flashOk ? 'rgba(80,200,120,' + s.flash * 0.35 + ')' : 'rgba(230,80,80,' + s.flash * 0.35 + ')'; c.fillRect(200, 70, W - 200, H - 70); }
    d.text(KG.t('time', 'Time') + ': ' + Math.ceil(left), 300, 372, 20, '#fff'); if (s.streak > 1) { d.text('\u00d7' + s.streak, 580, 372, 22, '#ffd23f'); }
    s.pops.forEach(function (p) { c.globalAlpha = Math.min(1, p.t * 2); d.text(p.txt, p.x, p.y - (0.8 - p.t) * 24, 24, '#fff'); c.globalAlpha = 1; });
  }
  // Alex's Arcade v1.1: at K and 1 the questions are adding (and grade 1 taking away), so the game is called "Addition Climb".
  var EARLY = GRADE === 0 || GRADE === 1;   // the title is chosen when the game opens; a later level-up changes the questions, not this title
  if (window.AA) { window.AA.onChange(function (g) { GRADE = g; }); }
  if (EARLY) {
    KG.ready(function () {
      var s = KG.def.strings = KG.def.strings || {};
      s.title = 'Addition Climb';
      if (s.intro) { s.intro = s.intro.replace('times-table question', 'math question'); }
    });
  }
  if (!listening) { listening = true; window.addEventListener('keydown', function (e) { if (e.key >= '1' && e.key <= '4') { keyq.push(e.key); } }); }
  KL.run({ width: W, height: H, name: EARLY ? 'Addition Climb' : 'Times Table Climb', how: (EARLY ? 'Pick the right answer to each math question.' : 'Pick the right answer to each times-table question.') + ' Tap a box, or press 1, 2, 3 or 4. Each right answer lifts Zacchaeus up the tree. A wrong answer costs 3 seconds. You have one minute, and 16 right answers reach the top for a bonus!', reset: reset, update: update, draw: draw, hud: function (s) { return { score: s.score, extra: s.right }; } });
  if (window.__kgTestHook) { window.__TC = { get GRADE() { return GRADE; }, CX: CX, CY: CY, BW: BW, BH: BH, LEN: LEN, TOP_AT: TOP_AT }; }
}());
