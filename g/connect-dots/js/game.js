/* Connect the Dots - GPL-3.0-or-later - Kadlec IT Services. Original pictures. No network, no storage. */
(function () {
  'use strict';
  var SLUG = 'connect-dots', SIZE = 480, M = 40, K = (SIZE - 2 * M) / 100;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('board'), g = cv.getContext('2d'), msg = $('msg'), helpEl = $('help');

  function star(n, ro, ri, cx, cy) { var p = [], i, a, r; for (i = 0; i < n * 2; i++) { a = -Math.PI / 2 + i * Math.PI / n; r = i % 2 ? ri : ro; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; }
  function heart() {
    var d = [], i, t, N = 600, tot = 0, p = [], n = 18;
    for (i = 0; i <= N; i++) { t = Math.PI + i * 2 * Math.PI / N; d.push([50 + 2.7 * 16 * Math.pow(Math.sin(t), 3), 46 - 2.7 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); }
    var cum = [0]; for (i = 1; i <= N; i++) { tot += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); cum.push(tot); }
    for (i = 0; i < n; i++) { var want = tot * i / n, j = 0; while (cum[j] < want) { j++; } p.push(d[j]); }
    return p;
  }
  var HEART = heart();
  /* sort heart so it starts at the bottom tip and goes round: t=PI starts at bottom (cos=-1 => y = 46 + 2.7*(13 -5*1... ) fine */
  var PICS = [
    { id: 'star', name: 'Star', color: '#FFC93C', pts: star(5, 44, 18, 50, 54), deco: 'face' },
    { id: 'crown', name: 'Crown', color: '#FFC93C', pts: [[15, 78], [10, 32], [30, 52], [50, 22], [70, 52], [90, 32], [85, 78]], deco: 'jewels' },
    { id: 'ark', name: "Noah's Ark", color: '#C98B4B', pts: [[8, 58], [24, 84], [76, 84], [92, 58], [72, 58], [72, 42], [50, 22], [28, 42], [28, 58]], deco: 'ark' },
    { id: 'cross', name: 'Cross', color: '#8FB5FF', pts: [[42, 12], [58, 12], [58, 38], [84, 38], [84, 54], [58, 54], [58, 88], [42, 88], [42, 54], [16, 54], [16, 38], [42, 38]], deco: 'none' },
    { id: 'house', name: 'House', color: '#F28C28', pts: [[20, 85], [20, 50], [50, 20], [60, 30], [60, 12], [72, 12], [72, 42], [80, 50], [80, 85], [60, 85], [60, 62], [40, 62], [40, 85]], deco: 'house' },
    { id: 'fish', name: 'Fish', color: '#5EE0B8', pts: [[10, 50], [28, 33], [48, 27], [66, 35], [75, 42], [93, 28], [88, 50], [93, 72], [75, 58], [66, 65], [48, 73], [28, 67]], deco: 'fish' },
    { id: 'heart', name: 'Heart', color: '#F06C6C', pts: HEART, deco: 'none' },
    { id: 'sun', name: 'Sun', color: '#FFC93C', pts: star(12, 45, 31, 50, 50), deco: 'face' }
  ];
  var S = { pic: null, next: 0, done: {}, total: 0, mistakes: 0, cur: 0, kb: false, over: true, hint: 0, shake: 0, flash: '' };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function send(type, score) { try { if (window.parent !== window) { window.parent.postMessage({ type: type, slug: SLUG, score: score }, '*'); } } catch (e) { /* no parent */ } }
  function P(i) { var p = S.pic.pts[i % S.pic.pts.length]; return [M + p[0] * K, M + p[1] * K]; }
  function finished() { return S.next > S.pic.pts.length; }

  function fillPic() {
    var pts = S.pic.pts; g.beginPath();
    pts.forEach(function (p, i) { var x = M + p[0] * K, y = M + p[1] * K; if (i) { g.lineTo(x, y); } else { g.moveTo(x, y); } });
    g.closePath(); g.fillStyle = S.pic.color; g.fill();
  }
  function decorate() {
    var d = S.pic.deco, xy = function (x, y) { return [M + x * K, M + y * K]; }, a;
    g.lineCap = 'round';
    if (d === 'face') { a = xy(50, S.pic.id === 'sun' ? 50 : 56); g.fillStyle = '#14213D'; g.beginPath(); g.arc(a[0] - 26, a[1] - 8, 8, 0, 6.2832); g.arc(a[0] + 26, a[1] - 8, 8, 0, 6.2832); g.fill(); g.strokeStyle = '#14213D'; g.lineWidth = 6; g.beginPath(); g.arc(a[0], a[1] + 4, 28, 0.2, Math.PI - 0.2); g.stroke(); }
    if (d === 'jewels') { [[30, 70, '#F06C6C'], [50, 70, '#5EE0B8'], [70, 70, '#8FB5FF']].forEach(function (j) { a = xy(j[0], j[1]); g.fillStyle = j[2]; g.beginPath(); g.arc(a[0], a[1], 14, 0, 6.2832); g.fill(); g.strokeStyle = '#14213D'; g.lineWidth = 3; g.stroke(); }); }
    if (d === 'ark') { [[40, 52], [60, 52]].forEach(function (j) { a = xy(j[0], j[1]); g.fillStyle = '#FFF'; g.beginPath(); g.arc(a[0], a[1], 12, 0, 6.2832); g.fill(); g.strokeStyle = '#14213D'; g.lineWidth = 3; g.stroke(); }); g.strokeStyle = '#FFF'; g.lineWidth = 5; var b = xy(14, 70), c = xy(86, 70); g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke(); }
    if (d === 'house') { a = xy(50, 72); g.fillStyle = '#8B5A2B'; g.fillRect(xy(40, 62)[0], xy(40, 62)[1], 20 * K, 23 * K); g.fillStyle = '#FFF'; g.strokeStyle = '#14213D'; g.lineWidth = 3; a = xy(46, 44); g.beginPath(); g.arc(a[0], a[1], 13, 0, 6.2832); g.fill(); g.stroke(); }
    if (d === 'fish') { a = xy(28, 48); g.fillStyle = '#fff'; g.beginPath(); g.arc(a[0], a[1], 14, 0, 6.2832); g.fill(); g.fillStyle = '#14213D'; g.beginPath(); g.arc(a[0] + 2, a[1], 7, 0, 6.2832); g.fill(); g.strokeStyle = '#14213D'; g.lineWidth = 4; var m1 = xy(60, 42), m2 = xy(60, 58); g.beginPath(); g.arc(m1[0] + 10, (m1[1] + m2[1]) / 2, 18, 1.9, 4.4); g.stroke(); }
  }
  function render(t) {
    g.fillStyle = '#FFFDF5'; g.fillRect(0, 0, SIZE, SIZE);
    if (!S.pic) { return; }
    var pts = S.pic.pts, n = pts.length, i, p, q;
    if (finished()) { fillPic(); }
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = finished() ? '#14213D' : '#2F6FE0'; g.lineWidth = 7;
    for (i = 1; i < Math.min(S.next, n + 1); i++) { p = P(i - 1); q = P(i); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
    if (finished()) { decorate(); }
    var target = S.next < n ? S.next : (S.next === n ? 0 : -1);
    for (i = 0; i < n; i++) {
      p = P(i); var done = S.next > i && !(i === 0 && S.next <= n && S.next < 1), isT = i === target;
      if (finished()) { continue; }
      var pulse = (isT && S.hint > t) ? 6 + 5 * Math.sin(t / 90) : 0;
      if (isT && S.hint > t) { g.strokeStyle = 'rgba(255,201,60,.9)'; g.lineWidth = 6; g.beginPath(); g.arc(p[0], p[1], 21 + pulse, 0, 6.2832); g.stroke(); }
      var sx = (isT && S.shake > t) ? Math.sin(t / 30) * 4 : 0;
      g.fillStyle = isT ? '#FFC93C' : (done ? '#5EE0B8' : '#FFFFFF'); g.strokeStyle = '#14213D'; g.lineWidth = 3;
      g.beginPath(); g.arc(p[0] + sx, p[1], 17, 0, 6.2832); g.fill(); g.stroke();
      g.fillStyle = '#14213D'; g.font = '800 ' + (n > 9 ? 24 : 26) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), p[0] + sx, p[1] + 1);
    }
    if (S.kb && !finished() && !S.over) { p = P(S.cur); g.strokeStyle = '#14213D'; g.lineWidth = 4; g.setLineDash([6, 5]); g.beginPath(); g.arc(p[0], p[1], 26, 0, 6.2832); g.stroke(); g.setLineDash([]); }
  }
  var raf = 0;
  function loop(t) { render(t); if (S.pic && !S.over && (S.hint > t || S.shake > t)) { raf = window.requestAnimationFrame(loop); } else { raf = 0; } }
  function kick() { if (!raf) { raf = window.requestAnimationFrame(loop); } }

  function hud() {
    var n = S.pic ? S.pic.pts.length : 0;
    $('pname').textContent = S.pic ? S.pic.name : 'Picture'; $('pstep').textContent = S.pic ? Math.min(Math.max(S.next - 1, 0), n) + '/' + n : '0/0'; $('score').textContent = String(S.total);
    if (S.pic && !S.over) { helpEl.textContent = S.flash || (S.next === 0 ? 'Start at dot 1.' : S.next < n ? 'Great! Now find dot ' + (S.next + 1) + '.' : 'Almost there! Tap dot 1 to finish the picture.'); }
  }
  function tapDot(i) {
    if (S.over || finished()) { return; }
    var n = S.pic.pts.length, want = S.next < n ? S.next : 0;
    if (i !== want) { S.mistakes++; S.flash = 'That is dot ' + (i + 1) + '. Look for dot ' + (want + 1) + '!'; S.shake = performance.now() + 500; hud(); kick(); return; }
    S.flash = ''; S.next++; S.cur = S.next < n ? S.next : 0;
    if (S.next > n) { win(); return; }
    hud(); render(performance.now());
  }
  function win() {
    S.over = true; var n = S.pic.pts.length, pts = Math.max(n * 5, n * 10 - S.mistakes * 5);
    S.total += pts; S.done[S.pic.id] = true; hud(); render(performance.now());
    helpEl.textContent = 'You drew a picture!';
    send('kg-score', S.total); send('kg-gameover', S.total);
    var name = S.pic.name, all = PICS.every(function (p) { return S.done[p.id]; });
    window.setTimeout(function () {
      $('mtitle').textContent = all ? 'All pictures done!' : 'Nice drawing!';
      $('mtext').textContent = 'You finished the ' + name + ' for ' + pts + ' points. Pick another picture!';
      buildMenu(); msg.hidden = false; var f = $('pics').querySelector('button'); if (f) { f.focus(); }
    }, 1400);
  }
  function startPic(p) {
    S.pic = p; S.next = 0; S.mistakes = 0; S.cur = 0; S.over = false; S.kb = false; S.flash = ''; S.hint = 0; S.shake = 0;
    msg.hidden = true; hud(); render(performance.now()); cv.focus();
  }
  function buildMenu() {
    var box = $('pics'); while (box.firstChild) { box.removeChild(box.firstChild); }
    PICS.forEach(function (p) {
      var b = el('button', 'pill' + (S.done[p.id] ? ' on' : ''), (S.done[p.id] ? '\u2713 ' : '') + p.name + ' (' + p.pts.length + ')'); b.type = 'button';
      b.addEventListener('click', function () { startPic(p); }); box.appendChild(b);
    });
  }
  function dotAt(e) {
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * SIZE, y = (e.clientY - r.top) / r.height * SIZE, best = -1, bd = 1e9, n = S.pic.pts.length, i, p, d;
    for (i = 0; i < n; i++) { p = P(i); d = Math.hypot(x - p[0], y - p[1]); if (d < bd) { bd = d; best = i; } }
    return bd < 30 ? best : -1;
  }
  cv.addEventListener('click', function (e) { if (S.over || !S.pic) { return; } S.kb = false; var i = dotAt(e); if (i >= 0) { tapDot(i); } });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !msg.hidden || S.over || !S.pic) { return; }
    var k = e.key, dx = 0, dy = 0;
    if (k === 'ArrowLeft') { dx = -1; } else if (k === 'ArrowRight') { dx = 1; } else if (k === 'ArrowUp') { dy = -1; } else if (k === 'ArrowDown') { dy = 1; }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); S.kb = true; tapDot(S.cur); return; }
    else if (k === 'h' || k === 'H') { doHint(); return; }
    else { return; }
    e.preventDefault(); S.kb = true;
    var c = P(S.cur), best = -1, bs = 1e9, n = S.pic.pts.length;
    for (var i = 0; i < n; i++) {
      if (i === S.cur) { continue; } var p = P(i), vx = p[0] - c[0], vy = p[1] - c[1], along = vx * dx + vy * dy; if (along <= 4) { continue; }
      var across = Math.abs(dx ? vy : vx), score = along + across * 2.2; if (score < bs) { bs = score; best = i; }
    }
    if (best >= 0) { S.cur = best; }
    render(performance.now());
    helpEl.textContent = 'Dot ' + (S.cur + 1) + '. Press Enter to connect it.';
  });
  function doHint() { if (S.over || !S.pic) { return; } S.hint = performance.now() + 2200; S.cur = S.next < S.pic.pts.length ? S.next : 0; kick(); }
  $('hint').addEventListener('click', doHint);
  $('menu').addEventListener('click', function () { $('mtitle').textContent = 'Connect the Dots'; $('mtext').textContent = 'Pick a picture to draw.'; S.over = true; buildMenu(); msg.hidden = false; var f = $('pics').querySelector('button'); if (f) { f.focus(); } });
  buildMenu(); render(0); helpEl.textContent = '';
})();
