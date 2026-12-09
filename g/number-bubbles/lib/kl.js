/* kl.js - tiny canvas game loop for Kadlec Arcade originals. MIT (c) 2026 Kadlec IT Services. Same file in each original game folder.
 * Needs kg.js first (skins, score hooks). No network, no storage except KG.store, no inline code.
 * KL.run({ width, height, name, how, reset(), update(st, dt, inp), draw(st, ctx, d), hud(st) -> {score, lives} })
 * d.img(key, cx, cy, w, h, fallbackFn) draws the skin sprite centered at (cx, cy), or calls fallbackFn. d.sky() fills the backdrop. */
(function () {
  'use strict';
  var KG = window.KG, KL = window.KL = {};
  var cv, ctx, W, H, cfg, st = null, imgs = {}, raf = 0, last = 0, paused = false, running = false, over = false;
  var keys = {}, inp = { keys: keys, x: -1, y: -1, down: false, taps: [], hit: {} };
  function $(id) { return document.getElementById(id); }
  function loadImages(cb) {
    var sp = (KG.def && KG.def.sprites) || {}, names = Object.keys(sp), left = names.length;
    if (!left) { cb(); return; }
    names.forEach(function (n) { var im = new Image(); im.onload = im.onerror = function () { left--; if (!left) { cb(); } }; im.src = sp[n]; imgs[n] = im; });
  }
  var d = {
    img: function (key, cx, cy, w, h, fb) {
      var im = imgs[key];
      if (im && im.complete && im.naturalWidth) { var hh = h || w * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, cx - w / 2, cy - hh / 2, w, hh); return true; }
      if (fb) { fb(); } return false;
    },
    has: function (key) { var im = imgs[key]; return !!(im && im.complete && im.naturalWidth); },
    sky: function () {
      ctx.fillStyle = (KG.def && KG.def.sky) || '#bfe6ff'; ctx.fillRect(0, 0, W, H);
      var bt = imgs.bgtile; if (bt && bt.complete && bt.naturalWidth) { ctx.fillStyle = ctx.createPattern(bt, 'repeat'); ctx.fillRect(0, 0, W, H); }
      var bg = imgs.bg;
      if (bg && bg.complete && bg.naturalWidth) { var sc = Math.max(H / bg.naturalHeight, W / bg.naturalWidth), bw = bg.naturalWidth * sc; ctx.drawImage(bg, (W - bw) / 2, 0, bw, bg.naturalHeight * sc); }
    },
    color: function (k, fb) { return (KG.def && KG.def[k]) || fb; },
    text: function (s, x, y, size, color, align) { ctx.font = '800 ' + size + 'px system-ui, Arial, sans-serif'; ctx.fillStyle = color || '#fff'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }
  };
  KL.d = d; KL.W = function () { return W; }; KL.H = function () { return H; };
  function hearts(n) { var s = ''; for (var i = 0; i < n; i++) { s += '\u2665'; } return s || '-'; }
  function updateHud() {
    var h = cfg.hud ? cfg.hud(st) : {};
    if (h.score !== undefined) { $('score').textContent = h.score; KG.score(h.score); }
    $('lives').hidden = h.lives === undefined; if (h.lives !== undefined) { $('lives').textContent = hearts(h.lives); }
    if (h.extra !== undefined && $('extra')) { $('extra').textContent = h.extra; }
  }
  function show(title, intro, how, btn) {
    $('title').textContent = title; $('intro').textContent = intro; $('how').textContent = how; $('go').textContent = btn; $('overlay').hidden = false; $('go').focus();
  }
  function text() {
    document.title = KG.t('title', cfg.name);
    $('l-score').textContent = KG.t('score', 'Score');
    if ($('l-extra')) { $('l-extra').textContent = KG.t('extra', ''); }
    if (cv) { cv.setAttribute('aria-label', KG.t('canvasLabel', cfg.name + ' game area')); }
  }
  KL.finish = function (score) {
    if (over) { return; }
    over = true; running = false; score = Math.max(0, Math.floor(score));
    KG.gameover(score);
    var best = parseInt(KG.store.get('best') || '0', 10) || 0; if (score > best) { best = score; KG.store.set('best', best); }
    show(KG.t('overTitle', 'Good game!'), KG.t('overText', 'You scored') + ' ' + score + '. ' + KG.t('bestText', 'Best') + ': ' + best + '. ' + KG.t('overMore', ''), cfg.how, KG.t('again', 'Play again'));
  };
  function begin() {
    st = cfg.reset(); over = false; running = true; paused = false; inp.taps.length = 0; last = 0;
    $('overlay').hidden = true; $('pause').textContent = KG.t('pause', 'Pause'); updateHud(); cv.focus();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function frame(t) {
    if (!running) { return; }
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    if (!paused) { cfg.update(st, dt, inp); inp.taps.length = 0; }
    if (running) { cfg.draw(st, ctx, d); updateHud(); raf = requestAnimationFrame(frame); }
  }
  function setPause(p) { if (!running) { return; } paused = p; $('pause').textContent = p ? KG.t('resume', 'Resume') : KG.t('pause', 'Pause'); if (!p) { last = 0; } }
  // phone-landscape fit (playtest 2026-10-28): keep HUD + canvas inside a short window instead of scrolling inside the frame
  function fitCanvas() {
    var wrap = document.querySelector('.wrap'); if (!wrap || !cv) { return; }
    wrap.style.maxWidth = '';
    if (window.innerHeight > 560 || window.innerWidth <= window.innerHeight) { return; }
    var h = window.innerHeight - (wrap.offsetHeight - cv.offsetHeight) - 2;
    var w = Math.floor(h * W / H);
    if (w < 240) { return; }
    wrap.style.maxWidth = Math.min(680, w + 16) + 'px';
  }
  window.addEventListener('resize', fitCanvas);
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  KL.run = function (c) {
    cfg = c; cv = $('cv'); ctx = cv.getContext('2d'); W = cv.width = c.width; H = cv.height = c.height; fitCanvas();
    KG.ready(function () {
      text();
      loadImages(function () {
        st = cfg.reset(); cfg.draw(st, ctx, d);
        show(KG.t('title', cfg.name), KG.t('intro', ''), cfg.how, KG.t('play', 'Play'));
        $('go').addEventListener('click', begin);
        $('pause').addEventListener('click', function () { setPause(!paused); });
        document.addEventListener('visibilitychange', function () { if (document.hidden) { setPause(true); } });
        window.addEventListener('keydown', function (e) {
          var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = true;
          if (k === 'Escape' || (k === 'p' && !cfg.typing)) { setPause(!paused); }
          if ((k === ' ' || k === 'Enter') && running && e.target === cv) { inp.taps.push({ x: inp.x, y: inp.y, key: true }); }
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].indexOf(k) >= 0 && e.target === cv) { e.preventDefault(); }
        });
        window.addEventListener('keyup', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; });
        cv.addEventListener('pointerdown', function (e) { var p = pos(e); inp.x = p.x; inp.y = p.y; inp.down = true; inp.taps.push({ x: p.x, y: p.y }); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
        cv.addEventListener('pointermove', function (e) { var p = pos(e); inp.x = p.x; inp.y = p.y; });
        cv.addEventListener('pointerup', function () { inp.down = false; });
        cv.addEventListener('pointercancel', function () { inp.down = false; });
        if (window.__kgTestHook) { window.__kgTestHook(KL); }
      });
    });
  };
  KL.state = function () { return st; };
  KL.begin = function () { begin(); };
}());
