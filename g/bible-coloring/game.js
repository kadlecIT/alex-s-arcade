/* Bible Coloring Pad. Copyright (c) 2026 Kadlec IT Services. MIT License (see LICENSE).
   Tap a shape to fill it with the chosen color. Shapes are vector regions, so fills never leak.
   Works offline: no network, no cookies, no storage. Classic script. */
(function () {
  'use strict';
  var PICS = window.KadlecColoringPictures.PICTURES, INK = window.KadlecColoringPictures.INK;
  var COLORS = [
    ['red', '#e53935'], ['orange', '#fb8c00'], ['yellow', '#fdd835'], ['light green', '#9ccc65'], ['green', '#2e7d32'],
    ['teal', '#26a69a'], ['sky blue', '#4fc3f7'], ['blue', '#1e5fd8'], ['purple', '#8e24aa'], ['pink', '#f48fb1'],
    ['brown', '#8d6e63'], ['tan', '#e6c79c'], ['gray', '#9e9e9e'], ['black', '#263238'], ['white', '#ffffff']
  ];
  var W = 800, H = 600;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), g = cv.getContext('2d');
  var statusEl = $('status'), verseEl = $('verse');
  var state = { pic: 0, color: 0, sel: 0, kb: false, fills: [], undo: [], paths: [], clearArmed: false, clearTimer: 0 };
  var thumbs = [];
  var savedUrl = '';

  function say(t) { statusEl.textContent = t; }

  /* ---- data ---- */
  PICS.forEach(function (p) {
    state.fills.push({});
    state.paths.push(p.regions.map(function (r) {
      return { main: new Path2D(r.d), extra: r.extra.map(function (e) { return { path: new Path2D(e.d), fill: e.fill, line: e.line }; }) };
    }));
  });

  /* ---- drawing ---- */
  function drawPicture(ctx, pi, fills, scale, selIndex) {
    var pic = PICS[pi], paths = state.paths[pi], i, j, r, e, col;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (i = 0; i < pic.regions.length; i++) {
      r = paths[i]; col = fills[pic.regions[i].id] || '#ffffff';
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(r.main);   /* thick line first ... */
      ctx.fillStyle = col; ctx.fill(r.main);                          /* ... fill covers its inner half: a clean outline */
      for (j = 0; j < r.extra.length; j++) {
        e = r.extra[j];
        if (e.line) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(e.path); } else { ctx.fillStyle = e.fill; ctx.fill(e.path); }
      }
    }
    if (selIndex !== undefined && selIndex >= 0) {
      ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; ctx.stroke(paths[selIndex].main);
      ctx.lineWidth = 5; ctx.strokeStyle = '#ff8f00'; ctx.setLineDash([14, 10]); ctx.stroke(paths[selIndex].main); ctx.setLineDash([]);
    }
    ctx.restore();
  }
  function redraw() {
    drawPicture(g, state.pic, state.fills[state.pic], 1, state.kb ? state.sel : -1);
    var t = thumbs[state.pic];
    if (t) { drawPicture(t.getContext('2d'), state.pic, state.fills[state.pic], 72 / W, -1); }
  }

  /* ---- actions ---- */
  function fillRegion(index, colorIndex) {
    var pic = PICS[state.pic], reg = pic.regions[index], fills = state.fills[state.pic], prev = fills[reg.id];
    if (prev === COLORS[colorIndex][1]) { say('The ' + reg.name + ' is already ' + COLORS[colorIndex][0] + '.'); return; }
    state.undo.push({ pic: state.pic, id: reg.id, prev: prev });
    if (state.undo.length > 200) { state.undo.shift(); }
    fills[reg.id] = COLORS[colorIndex][1];
    say('Colored the ' + reg.name + ' ' + COLORS[colorIndex][0] + '.');
    updateUndo(); redraw();
  }
  function hit(x, y) {
    var paths = state.paths[state.pic], i;
    for (i = paths.length - 1; i >= 0; i--) { if (g.isPointInPath(paths[i].main, x, y)) { return i; } }
    return -1;
  }
  function undo() {
    var u = state.undo.pop();
    if (!u) { say('Nothing to undo yet.'); return; }
    if (u.bulk) { state.fills[u.pic] = u.bulk; } else if (u.prev === undefined) { delete state.fills[u.pic][u.id]; } else { state.fills[u.pic][u.id] = u.prev; }
    if (u.pic !== state.pic) { state.pic = u.pic; syncPics(); }
    say('Undone.'); updateUndo(); redraw();
  }
  function updateUndo() { $('undo').disabled = state.undo.length === 0; }
  function disarmClear() { state.clearArmed = false; $('clear').textContent = 'Start over'; if (state.clearTimer) { clearTimeout(state.clearTimer); state.clearTimer = 0; } }
  function clearAll() {
    if (!state.clearArmed) {
      state.clearArmed = true; $('clear').textContent = 'Tap again to clear';
      say('Tap Start over again to clear this picture. You can still press Undo.');
      state.clearTimer = setTimeout(disarmClear, 4000); return;
    }
    disarmClear();
    var cur = state.fills[state.pic];
    if (Object.keys(cur).length === 0) { say('This picture is already empty.'); return; }
    state.undo.push({ pic: state.pic, bulk: cur });
    state.fills[state.pic] = {};
    say('Cleared. Press Undo to bring your colors back.'); updateUndo(); redraw();
  }
  function chooseColor(i) {
    state.color = (i + COLORS.length) % COLORS.length;
    var sw = $('palette').children, k;
    for (k = 0; k < sw.length; k++) { sw[k].setAttribute('aria-pressed', k === state.color ? 'true' : 'false'); }
    say('Color: ' + COLORS[state.color][0] + '.');
  }
  function choosePic(i) {
    disarmClear();
    state.pic = i; state.sel = 0; state.kb = false;
    syncPics(); redraw();
    say(PICS[i].name + '. Tap a shape to color it.');
  }
  function syncPics() {
    var b = $('pics').children, k;
    for (k = 0; k < b.length; k++) { b[k].setAttribute('aria-pressed', k === state.pic ? 'true' : 'false'); }
    verseEl.textContent = PICS[state.pic].name + ' \u2014 read: ' + PICS[state.pic].ref + ' (KJV)';
  }

  /* ---- save as PNG ---- */
  function exportPng() {
    var off = document.createElement('canvas'); off.width = W; off.height = H;
    drawPicture(off.getContext('2d'), state.pic, state.fills[state.pic], 1, -1);
    if (!off.toBlob) { say('Saving is not available in this browser.'); return; }
    off.toBlob(function (blob) {
      if (!blob) { say('Oops, the picture could not be saved. Please try again.'); return; }
      if (savedUrl) { URL.revokeObjectURL(savedUrl); }
      savedUrl = URL.createObjectURL(blob);
      var name = 'bible-coloring-' + PICS[state.pic].id + '.png';
      var a = document.createElement('a');
      a.href = savedUrl; a.download = name; a.style.display = 'none';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      $('savedimg').src = off.toDataURL('image/png'); $('savelink').href = savedUrl; $('savelink').setAttribute('download', name);
      $('saved').hidden = false;
      say('Well done! Your picture is ready to save.');
      $('closesaved').focus();
    }, 'image/png');
  }

  /* ---- input ---- */
  var down = null;
  cv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  cv.addEventListener('pointercancel', function () { down = null; });
  cv.addEventListener('pointerup', function (e) {
    if (!down) { return; }
    var moved = Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y); down = null;
    if (moved > 14) { return; }
    var rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) * W / rc.width, y = (e.clientY - rc.top) * H / rc.height, i = hit(x, y);
    state.kb = false;
    if (i < 0) { say('Tap inside a shape to color it.'); redraw(); return; }
    state.sel = i; disarmClear(); fillRegion(i, state.color);
  });
  cv.addEventListener('keydown', function (e) {
    var n = PICS[state.pic].regions.length, k = e.key, used = true;
    if (k === 'ArrowRight' || k === 'ArrowDown') { state.sel = (state.sel + 1) % n; state.kb = true; }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { state.sel = (state.sel + n - 1) % n; state.kb = true; }
    else if (k === 'Enter' || k === ' ') { state.kb = true; fillRegion(state.sel, state.color); }
    else if (k === 'PageUp') { chooseColor(state.color - 1); }
    else if (k === 'PageDown') { chooseColor(state.color + 1); }
    else if (k === 'u' || k === 'U') { undo(); }
    else { used = false; }
    if (used) {
      e.preventDefault();
      if (k.indexOf('Arrow') === 0) { say('Shape: ' + PICS[state.pic].regions[state.sel].name + '. Press Enter to color it ' + COLORS[state.color][0] + '.'); }
      redraw();
    }
  });
  cv.addEventListener('focus', function () { state.kb = true; redraw(); });
  cv.addEventListener('blur', function () { state.kb = false; redraw(); });
  $('undo').addEventListener('click', undo);
  $('clear').addEventListener('click', clearAll);
  $('save').addEventListener('click', exportPng);
  $('closesaved').addEventListener('click', function () { $('saved').hidden = true; cv.focus(); });

  /* ---- build UI ---- */
  COLORS.forEach(function (c, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sw' + (c[0] === 'white' || c[0] === 'yellow' || c[0] === 'tan' ? ' light' : '');
    b.style.background = c[1]; b.setAttribute('aria-label', c[0]); b.title = c[0]; b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.addEventListener('click', function () { chooseColor(i); });
    $('palette').appendChild(b);
  });
  PICS.forEach(function (p, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pic'; b.setAttribute('aria-pressed', 'false');
    var c = document.createElement('canvas'); c.width = 72; c.height = 54; c.setAttribute('aria-hidden', 'true');
    var s = document.createElement('span'); s.textContent = p.name;
    b.appendChild(c); b.appendChild(s); thumbs.push(c);
    b.addEventListener('click', function () { choosePic(i); });
    $('pics').appendChild(b);
  });
  PICS.forEach(function (p, i) { drawPicture(thumbs[i].getContext('2d'), i, state.fills[i], 72 / W, -1); });
  syncPics(); updateUndo(); redraw();

  /* a tiny hook so the test script can read the state; it does nothing for players */
}());
