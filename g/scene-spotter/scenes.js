/* Scene Spotter - scene art and spot logic. Copyright (c) 2026 Kadlec IT Services. MIT License (see LICENSE).
   Every scene is drawn in code with canvas calls. No images, fonts or network requests. Classic script (no ES modules).
   A scene draws itself from a list of flags v[0..5]. v[i] === true means "difference i is shown" (right-hand panel). */
(function (root) {
  'use strict';
  var W = 480, H = 360, INK = '#14213D', MIN_R = 34, SLACK = 8;

  function fs(g, fill) { if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = 2.5; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.setLineDash([]); g.stroke(); }
  function circle(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); fs(g, fill); }
  function rect(g, x, y, w, h, fill) { g.beginPath(); g.rect(x, y, w, h); fs(g, fill); }
  function poly(g, pts, fill) { var i; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (i = 1; i < pts.length; i++) { g.lineTo(pts[i][0], pts[i][1]); } g.closePath(); fs(g, fill); }
  function ell(g, x, y, rx, ry, fill, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); fs(g, fill); }
  function line(g, x1, y1, x2, y2, w, col) { g.save(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineWidth = w || 2.5; g.strokeStyle = col || INK; g.lineCap = 'round'; g.stroke(); g.restore(); }
  function fillAll(g, col, y0, y1) { g.fillStyle = col; g.fillRect(0, y0 || 0, W, (y1 || H) - (y0 || 0)); }
  function cloud(g, x, y, s) { circle(g, x - 24 * s, y + 6 * s, 17 * s, '#fff'); circle(g, x + 24 * s, y + 6 * s, 18 * s, '#fff'); circle(g, x, y - 6 * s, 24 * s, '#fff'); rect(g, x - 24 * s, y + 6 * s, 48 * s, 17 * s, '#fff'); g.fillStyle = '#fff'; g.fillRect(x - 22 * s, y + 4 * s, 44 * s, 17 * s); }
  function sun(g, x, y) { var i, a; for (i = 0; i < 10; i++) { a = i * Math.PI / 5; line(g, x + Math.cos(a) * 34, y + Math.sin(a) * 34, x + Math.cos(a) * 46, y + Math.sin(a) * 46, 4, '#f59e0b'); } circle(g, x, y, 28, '#fdd835'); }
  function wavy(g, y, amp, step, col) { var x; g.beginPath(); g.moveTo(0, y); for (x = 0; x < W; x += step) { g.quadraticCurveTo(x + step / 2, y - amp, x + step, y); } g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, y); for (x = 0; x < W; x += step) { g.quadraticCurveTo(x + step / 2, y - amp, x + step, y); } g.stroke(); }
  function person(g, x, y, tunic, hat) { /* x,y = feet; simple friendly figure */
    line(g, x - 7, y, x - 7, y - 14, 5); line(g, x + 7, y, x + 7, y - 14, 5);
    poly(g, [[x - 15, y - 14], [x + 15, y - 14], [x + 11, y - 52], [x - 11, y - 52]], tunic);
    circle(g, x, y - 64, 13, '#f1c9a0');
    if (hat) { poly(g, [[x - 15, y - 71], [x + 15, y - 71], [x + 9, y - 86], [x - 9, y - 86]], hat); }
    circle(g, x + 4, y - 66, 1.8, INK); g.beginPath(); g.arc(x + 1, y - 62, 5, 0.2, Math.PI - 0.2); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
  }
  function sheep(g, x, y) {
    line(g, x - 9, y + 12, x - 9, y + 26, 5); line(g, x + 9, y + 12, x + 9, y + 26, 5);
    circle(g, x - 16, y, 15, '#fff'); circle(g, x + 16, y, 15, '#fff'); circle(g, x, y - 8, 18, '#fff'); circle(g, x, y + 4, 16, '#fff');
    g.fillStyle = '#fff'; g.fillRect(x - 17, y - 2, 34, 12);
    ell(g, x + 30, y + 2, 11, 9, '#4b5563'); circle(g, x + 33, y - 1, 1.6, '#fff');
  }

  var SCENES = [];

  /* ---- 1. Noah's ark ---- */
  SCENES.push({
    id: 'ark', name: "Noah's Ark", ref: 'Genesis 8:11',
    note: 'The dove brought back an olive leaf.',
    diffs: [
      { x: 70, y: 62, r: 48, what: 'the sun' },
      { x: 250, y: 135, r: 40, rx: 96, what: 'the cabin roof' },
      { x: 380, y: 72, r: 44, what: 'the cloud' },
      { x: 96, y: 314, r: 38, what: 'the jumping fish' },
      { x: 430, y: 150, r: 34, what: 'the dove' },
      { x: 250, y: 262, r: 34, what: 'the round windows' }
    ],
    draw: function (g, v) {
      var i, cols = ['#ef5350', '#fdd835', '#66bb6a', '#42a5f5'];
      fillAll(g, '#cfeeff');
      if (!v[0]) { sun(g, 70, 62); }
      if (!v[2]) { cloud(g, 380, 72, 1); }
      for (i = 0; i < 4; i++) { g.beginPath(); g.arc(200, 245, 170 - i * 18, Math.PI, Math.PI * 2); g.lineWidth = 17; g.strokeStyle = cols[i]; g.lineCap = 'butt'; g.stroke(); g.lineCap = 'round'; }
      wavy(g, 275, 7, 40, '#4fa3e0');
      if (!v[3]) { ell(g, 96, 312, 20, 11, '#ff9800', -0.5); poly(g, [[78, 322], [64, 336], [86, 334]], '#ff9800'); circle(g, 104, 308, 2.2, INK); }
      poly(g, [[110, 230], [390, 230], [352, 304], [148, 304]], '#a9744f');
      line(g, 126, 250, 374, 250, 2, '#7a4f2f'); line(g, 138, 272, 362, 272, 2, '#7a4f2f');
      rect(g, 190, 160, 120, 70, '#e0b070');
      poly(g, [[174, 162], [250, 108], [326, 162]], v[1] ? '#3d6fd8' : '#d64545');
      rect(g, 238, 190, 24, 40, '#7a4f2f'); circle(g, 205, 190, 11, '#cfeeff'); circle(g, 295, 190, 11, '#cfeeff');
      circle(g, 190, 264, 9, '#cfeeff'); if (!v[5]) { circle(g, 250, 264, 9, '#cfeeff'); } circle(g, 310, 264, 9, '#cfeeff');
      /* dove */
      ell(g, 400, 150, 21, 12, '#fff'); poly(g, [[390, 150], [372, 138], [384, 158]], '#fff'); ell(g, 398, 142, 11, 6, '#f3f4f6', -0.6);
      circle(g, 418, 144, 9, '#fff'); circle(g, 421, 142, 1.6, INK); poly(g, [[426, 145], [435, 148], [426, 150]], '#ff9800');
      if (!v[4]) { ell(g, 441, 151, 9, 4.5, '#43a047', 0.5); }
    }
  });

  /* ---- 2. Shepherd and sheep ---- */
  SCENES.push({
    id: 'shepherd', name: 'Shepherd and Sheep', ref: 'Psalm 23:1',
    note: 'A shepherd looks after every sheep.',
    diffs: [
      { x: 240, y: 262, r: 42, what: 'the sheep in the middle' },
      { x: 395, y: 182, r: 56, rx: 64, what: 'the tree leaves' },
      { x: 110, y: 250, r: 40, what: "the shepherd's robe" },
      { x: 420, y: 52, r: 48, what: 'the sun' },
      { x: 60, y: 322, r: 36, what: 'the flowers' },
      { x: 232, y: 80, r: 34, what: 'the little bird' }
    ],
    draw: function (g, v) {
      var i;
      fillAll(g, '#d6f0ff');
      if (!v[3]) { sun(g, 420, 52); }
      ell(g, 120, 262, 200, 70, '#9ad78f'); ell(g, 380, 270, 190, 60, '#8fd08a');
      fillAll(g, '#7cc576', 270, H); g.beginPath(); g.moveTo(0, 270); g.lineTo(W, 270); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
      /* tree */
      rect(g, 387, 200, 17, 78, '#8d6e63'); circle(g, 395, 180, 52, v[1] ? '#e0b83c' : '#4f9a4c'); circle(g, 365, 205, 28, v[1] ? '#e0b83c' : '#4f9a4c'); circle(g, 428, 205, 26, v[1] ? '#e0b83c' : '#4f9a4c');
      circle(g, 395, 180, 40, v[1] ? '#ecc953' : '#5fae5c');
      if (!v[0]) { sheep(g, 240, 262); }
      sheep(g, 322, 306); sheep(g, 170, 318);
      /* shepherd */
      line(g, 158, 296, 158, 175, 5, '#8d6e63'); g.beginPath(); g.arc(148, 175, 10, Math.PI, Math.PI * 2.5); g.lineWidth = 5; g.strokeStyle = '#8d6e63'; g.stroke();
      person(g, 112, 298, v[2] ? '#3d6fd8' : '#d64545', '#f5f5f5');
      line(g, 124, 252, 156, 238, 5, '#f1c9a0');
      if (!v[4]) { for (i = 0; i < 3; i++) { line(g, 40 + i * 20, 340, 40 + i * 20, 318 + (i % 2) * 4, 3, '#2e7d32'); circle(g, 40 + i * 20, 316 + (i % 2) * 4, 8, '#f48fb1'); circle(g, 40 + i * 20, 316 + (i % 2) * 4, 3, '#fdd835'); } }
      else { for (i = 0; i < 3; i++) { line(g, 40 + i * 20, 340, 40 + i * 20, 318 + (i % 2) * 4, 3, '#2e7d32'); circle(g, 40 + i * 20, 316 + (i % 2) * 4, 8, '#fdd835'); circle(g, 40 + i * 20, 316 + (i % 2) * 4, 3, '#fb8c00'); } }
      if (!v[5]) { g.beginPath(); g.arc(222, 82, 10, Math.PI * 1.1, Math.PI * 1.95); g.arc(242, 82, 10, Math.PI * 1.05, Math.PI * 1.9); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); }
    }
  });

  /* ---- 3. Wall builders ---- */
  SCENES.push({
    id: 'wall', name: 'Wall Builders', ref: 'Nehemiah 4:6',
    note: 'Everyone worked together to build the wall.',
    diffs: [
      { x: 370, y: 86, r: 40, rx: 68, what: 'the tower roof' },
      { x: 110, y: 62, r: 44, what: 'the cloud' },
      { x: 165, y: 250, r: 34, what: "the builder's hat" },
      { x: 240, y: 237, r: 34, what: 'a brick in the wall' },
      { x: 300, y: 312, r: 34, what: 'the bucket' },
      { x: 84, y: 254, r: 66, rx: 52, what: 'the ladder' }
    ],
    draw: function (g, v) {
      var r, c, x, y, skip;
      fillAll(g, '#ffe9c7');
      sun(g, 240, 55);
      if (!v[1]) { cloud(g, 110, 62, 1.1); }
      fillAll(g, '#c9a46a', 300, H); g.beginPath(); g.moveTo(0, 300); g.lineTo(W, 300); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
      rect(g, 40, 200, 280, 100, '#8c6d4f');
      for (r = 0; r < 4; r++) { for (c = -1; c < 8; c++) {
        x = 40 + c * 40 + (r % 2 ? 20 : 0); y = 200 + r * 25; skip = (r === 1 && c === 4 && v[3]);
        if (skip) { continue; }
        if (x < 40) { x = 40; } if (x + 40 > 320) { if (x >= 320) { continue; } rect(g, x, y, 320 - x, 25, '#e0b070'); continue; }
        rect(g, x, y, 40, 25, '#e0b070'); } }
      rect(g, 320, 108, 100, 192, '#d9b27c'); for (r = 0; r < 7; r++) { line(g, 320, 135 + r * 26, 420, 135 + r * 26, 1.5, '#a07a4b'); }
      poly(g, [[308, 110], [370, 52], [432, 110]], v[0] ? '#3d6fd8' : '#d64545');
      g.beginPath(); g.moveTo(352, 190); g.lineTo(352, 170); g.arc(370, 170, 18, Math.PI, Math.PI * 2); g.lineTo(388, 190); g.closePath(); fs(g, '#3b2f2f');
      /* builders */
      person(g, 165, 330, '#4f9a4c', v[2] ? '#43a047' : '#fdd835');
      person(g, 236, 332, '#3d6fd8', '#f5f5f5');
      line(g, 178, 292, 205, 272, 5, '#f1c9a0'); rect(g, 203, 262, 22, 12, '#9ca3af');
      /* bucket */
      poly(g, [[286, 300], [314, 300], [310, 324], [290, 324]], v[4] ? '#3d6fd8' : '#d64545'); line(g, 286, 300, 314, 300, 3);
      /* ladder */
      if (!v[5]) { line(g, 52, 310, 78, 196, 5, '#8d6e63'); line(g, 84, 310, 110, 196, 5, '#8d6e63'); for (r = 0; r < 5; r++) { line(g, 57 + r * 5.5, 290 - r * 22, 89 + r * 5.5, 290 - r * 22, 4, '#8d6e63'); } }
    }
  });

  /* ---- 4. Boat and big fish ---- */
  SCENES.push({
    id: 'fish', name: 'Boat and Big Fish', ref: 'Jonah 1:17',
    note: 'A great fish was in the sea.',
    diffs: [
      { x: 190, y: 125, r: 56, rx: 50, what: 'the sail' },
      { x: 354, y: 268, r: 76, rx: 116, what: 'the big fish' },
      { x: 410, y: 55, r: 54, what: 'the sun' },
      { x: 198, y: 307, r: 34, what: 'the bubbles' },
      { x: 172, y: 62, r: 34, what: 'the flag' },
      { x: 60, y: 92, r: 36, what: 'the seagull' }
    ],
    draw: function (g, v) {
      var i;
      fillAll(g, '#cfeeff', 0, 172); fillAll(g, '#3f8fd8', 172, H);
      if (!v[2]) { sun(g, 410, 55); }
      if (!v[5]) { g.beginPath(); g.arc(48, 92, 12, Math.PI * 1.1, Math.PI * 1.95); g.arc(72, 92, 12, Math.PI * 1.05, Math.PI * 1.9); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); }
      wavy(g, 190, 6, 36, '#5aa8ec');
      /* boat */
      line(g, 160, 175, 160, 60, 5, '#8d6e63');
      poly(g, [[160, 66], [160, 162], [222, 162]], v[0] ? '#fdd835' : '#ffffff');
      if (!v[4]) { poly(g, [[160, 60], [160, 78], [184, 69]], '#ef5350'); }
      poly(g, [[88, 168], [236, 168], [208, 218], [116, 218]], '#a9744f'); line(g, 100, 186, 224, 186, 2, '#7a4f2f');
      for (i = 0; i < 3; i++) { circle(g, 130 + i * 32, 200, 5, '#cfeeff'); }
      wavy(g, 224, 6, 36, '#4a9be6');
      /* fish */
      poly(g, [[395, 275], [450, 235], [450, 315]], v[1] ? '#3f9a5a' : '#5a6fd6');
      ell(g, 325, 275, 86, 46, v[1] ? '#5aa469' : '#6c7fd6'); ell(g, 322, 295, 60, 22, v[1] ? '#a8d8b0' : '#b5c0f0');
      poly(g, [[300, 235], [330, 205], [355, 240]], v[1] ? '#3f9a5a' : '#5a6fd6');
      circle(g, 265, 262, 9, '#fff'); circle(g, 262, 262, 4, INK);
      g.beginPath(); g.arc(262, 283, 18, 0.2, 1.3); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      if (!v[3]) { circle(g, 212, 290, 8, '#e8f6ff'); circle(g, 196, 309, 6, '#e8f6ff'); circle(g, 184, 326, 5, '#e8f6ff'); }
      for (i = 0; i < 3; i++) { line(g, 30 + i * 12, 352, 24 + i * 12 + (i % 2) * 8, 322, 4, '#2e7d32'); }
    }
  });

  /* ---- pure logic (tested in node) ---- */
  /* every picture starts from the same canvas state and leaves it as it found it */
  SCENES.forEach(function (sc) { var inner = sc.draw; sc.draw = function (g, v) { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([]); inner(g, v); g.restore(); }; });
  function activeDiffs(scene, level) { return level === 'easy' ? scene.diffs.slice(0, 4) : scene.diffs.slice(0, 6); }
  function flags(scene, level) { var out = [false, false, false, false, false, false], n = level === 'easy' ? 4 : 6, i; for (i = 0; i < n; i++) { out[i] = true; } return out; }
  /* index of the nearest not-yet-found difference within reach of (x,y); -1 none; -2 if the tap is on one already found */
  function pick(scene, level, x, y, found) {
    var ds = activeDiffs(scene, level), best = -1, bd = 1e9, i, d, dx, dy, rx, ry, onFound = false;
    for (i = 0; i < ds.length; i++) {
      rx = ds[i].rx || ds[i].r; ry = ds[i].ry || ds[i].r;
      dx = (x - ds[i].x) / rx; dy = (y - ds[i].y) / ry; d = Math.sqrt(dx * dx + dy * dy);
      if (d <= 1 + SLACK / Math.min(rx, ry)) { if (found[i]) { onFound = true; } else if (d < bd) { bd = d; best = i; } }
    }
    return best >= 0 ? best : (onFound ? -2 : -1);
  }
  var api = { SCENES: SCENES, W: W, H: H, INK: INK, MIN_R: MIN_R, SLACK: SLACK, activeDiffs: activeDiffs, flags: flags, pick: pick };
  root.KadlecSpotterScenes = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
}(typeof window !== 'undefined' ? window : this));
