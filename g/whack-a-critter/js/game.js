/* Whack-a-Critter - GPL-3.0-or-later - Kadlec IT Services. Original code and SVG art. No violence: critters just get a friendly boop and giggle. */
(function () {
  'use strict';
  var O = '<g stroke="#14213D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">';
  function eyes(y, dx) { return '<circle cx="' + (50 - dx) + '" cy="' + y + '" r="4.2" fill="#14213D" stroke="none"/><circle cx="' + (50 + dx) + '" cy="' + y + '" r="4.2" fill="#14213D" stroke="none"/><circle cx="' + (51.4 - dx) + '" cy="' + (y - 1.5) + '" r="1.4" fill="#fff" stroke="none"/><circle cx="' + (51.4 + dx) + '" cy="' + (y - 1.5) + '" r="1.4" fill="#fff" stroke="none"/>'; }
  var CRITTERS = [
    { id: 'bunny', pts: 10, art: O + '<ellipse cx="34" cy="26" rx="9" ry="22" fill="#fff"/><ellipse cx="66" cy="26" rx="9" ry="22" fill="#fff"/><ellipse cx="34" cy="28" rx="4" ry="15" fill="#FFB3C1" stroke="none"/><ellipse cx="66" cy="28" rx="4" ry="15" fill="#FFB3C1" stroke="none"/><circle cx="50" cy="66" r="31" fill="#fff"/>' + eyes(60, 12) + '<path d="M45 70h10l-5 5z" fill="#FF8FA6"/><path d="M50 75q-5 6 -10 2M50 75q5 6 10 2" fill="none"/></g>' },
    { id: 'frog', pts: 10, art: O + '<ellipse cx="50" cy="68" rx="37" ry="27" fill="#5CC27F"/><circle cx="30" cy="42" r="14" fill="#fff"/><circle cx="70" cy="42" r="14" fill="#fff"/><circle cx="32" cy="44" r="6" fill="#14213D" stroke="none"/><circle cx="68" cy="44" r="6" fill="#14213D" stroke="none"/><path d="M28 72q22 18 44 0" fill="none"/><circle cx="24" cy="66" r="5" fill="#FF8FA6" stroke="none"/><circle cx="76" cy="66" r="5" fill="#FF8FA6" stroke="none"/></g>' },
    { id: 'chick', pts: 10, art: O + '<path d="M44 34q6 -14 14 -4" fill="none"/><circle cx="50" cy="64" r="32" fill="#FFD93D"/>' + eyes(56, 13) + '<path d="M42 66h16l-8 10z" fill="#FF9F1C"/></g>' },
    { id: 'kitty', pts: 10, art: O + '<path d="M22 44l2 -28l22 14zM78 44l-2 -28l-22 14z" fill="#FFB86B"/><circle cx="50" cy="64" r="32" fill="#FFB86B"/><path d="M44 36v8M50 34v9M56 36v8" fill="none"/>' + eyes(60, 13) + '<path d="M45 68h10l-5 5z" fill="#FF8FA6"/><path d="M50 73q-5 6 -10 2M50 73q5 6 10 2M20 66l-12 -3M20 72l-12 3M80 66l12 -3M80 72l12 3" fill="none"/></g>' },
    { id: 'star', pts: 30, gold: true, art: O + '<path d="M50 6l13 28 30 3-22 21 6 30L50 72 23 88l6-30L7 37l30-3z" fill="#FFC93C"/><circle cx="50" cy="50" r="2" fill="none"/>' + eyes(46, 11) + '<path d="M40 58q10 10 20 0" fill="none"/></g>' }
  ];
  var CHEERS = ['Hee hee!', 'Boop!', 'Tee-hee!', 'Wheee!', 'Giggle!'];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEYMAP = { '7': 0, '8': 1, '9': 2, '4': 3, '5': 4, '6': 5, '1': 6, '2': 7, '3': 8, q: 0, w: 1, e: 2, a: 3, s: 4, d: 5, z: 6, x: 7, c: 8 };
  var KEYLABEL = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
  var $ = function (id) { return document.getElementById(id); };
  var board = $('board'), holes = [], score = 0, best = 0, endAt = 0, running = false, spawnT = null, clockT = null;
  var TOTAL = 30000;

  KEYLABEL.forEach(function (k, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hole';
    b.setAttribute('aria-label', 'Hole ' + (i + 1) + ', key ' + k);
    b.innerHTML = '<span class="pit"></span><span class="clip"><span class="crit"></span></span><span class="mound"></span><span class="key" aria-hidden="true">' + k + '</span><span class="bubble" hidden></span>';
    var h = { i: i, el: b, crit: b.querySelector('.crit'), bubble: b.querySelector('.bubble'), c: null, t: null };
    b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); boop(h); });
    b.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); boop(h); } });
    board.appendChild(b); holes.push(h);
  });

  function hide(h) {
    clearTimeout(h.t); h.c = null;
    h.el.classList.remove('up', 'booped'); h.el.classList.add('down');
  }
  function popUp(h) {
    var elapsed = TOTAL - (endAt - Date.now()), lvl = Math.min(1, elapsed / TOTAL);
    var gold = Math.random() < 0.12;
    var pool = CRITTERS.filter(function (c) { return !!c.gold === gold; });
    var c = pool[Math.floor(Math.random() * pool.length)];
    h.c = c; h.crit.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + c.art + '</svg>';
    h.bubble.hidden = true;
    h.el.classList.remove('down', 'booped'); h.el.classList.add('up');
    var life = (gold ? 900 : 1300) - lvl * 550;
    h.t = setTimeout(function () { hide(h); }, life);
  }
  function boop(h) {
    if (!running) { return; }
    if (!h.c || h.el.classList.contains('booped')) { return; }
    var pts = h.c.pts; clearTimeout(h.t);
    score += pts; $('score').textContent = score;
    h.bubble.textContent = CHEERS[Math.floor(Math.random() * CHEERS.length)] + ' +' + pts; h.bubble.hidden = false;
    h.el.classList.add('booped');
    $('hint').textContent = h.c.gold ? 'Golden star! Extra points!' : 'Boop! Hee hee!';
    h.t = setTimeout(function () { h.bubble.hidden = true; hide(h); }, reduce ? 450 : 700);
    h.c = { pts: 0 }; // already booped; no double points
  }
  function spawn() {
    if (!running) { return; }
    var elapsed = TOTAL - (endAt - Date.now()), lvl = Math.min(1, elapsed / TOTAL);
    var free = holes.filter(function (h) { return !h.c; });
    var active = holes.length - free.length;
    var maxActive = 1 + Math.floor(lvl * 2.2);
    if (free.length && active < maxActive) { popUp(free[Math.floor(Math.random() * free.length)]); }
    spawnT = setTimeout(spawn, 750 - lvl * 350 + Math.random() * 200);
  }
  function clock() {
    var left = Math.max(0, endAt - Date.now());
    $('time').textContent = Math.ceil(left / 1000);
    if (left <= 0) { finish(); }
  }
  function finish() {
    running = false; clearTimeout(spawnT); clearInterval(clockT);
    holes.forEach(function (h) { hide(h); h.bubble.hidden = true; });
    var isBest = score > best; if (isBest) { best = score; $('best').textContent = best; }
    $('mtitle').textContent = "Time's up!";
    $('mtext').textContent = 'You scored ' + score + ' points' + (isBest && score > 0 ? ' (new best!)' : '') + '. The critters had a great time. Play again?';
    $('go').textContent = 'Play again'; $('msg').hidden = false; $('go').focus();
    $('hint').textContent = 'Nice booping!';
    try { window.parent.postMessage({ type: 'kg-gameover', slug: 'whack-a-critter', score: score }, '*'); } catch (e) { /* no parent */ }
  }
  function start() {
    score = 0; $('score').textContent = '0'; $('time').textContent = '30';
    holes.forEach(function (h) { hide(h); });
    $('msg').hidden = true; running = true; endAt = Date.now() + TOTAL;
    $('hint').textContent = 'Go go go! Boop the critters!';
    clearInterval(clockT); clockT = setInterval(clock, 100);
    clearTimeout(spawnT); spawnT = setTimeout(spawn, 400);
    holes[4].el.focus();
  }
  window.addEventListener('keydown', function (ev) {
    var k = ev.key.toLowerCase();
    if (running && Object.prototype.hasOwnProperty.call(KEYMAP, k)) { boop(holes[KEYMAP[k]]); ev.preventDefault(); }
  });
  $('go').addEventListener('click', start);
  $('go').focus();
})();
