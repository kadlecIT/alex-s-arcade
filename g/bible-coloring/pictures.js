/* Bible Coloring Pad - picture data. Copyright (c) 2026 Kadlec IT Services. MIT License (see LICENSE).
   Every picture is drawn in code: a list of closed shapes ("regions") written as SVG path strings.
   No images, fonts or network requests. Classic script (no ES modules). */
(function (root) {
  'use strict';
  function n(v) { return Math.round(v * 10) / 10; }
  function rect(x, y, w, h) { return 'M' + x + ' ' + y + 'H' + (x + w) + 'V' + (y + h) + 'H' + x + 'Z'; }
  function poly(pts) { return 'M' + pts.map(function (p) { return n(p[0]) + ' ' + n(p[1]); }).join('L') + 'Z'; }
  function ellr(cx, cy, rx, ry, deg) {
    var a = (deg || 0) * Math.PI / 180, dx = rx * Math.cos(a), dy = rx * Math.sin(a);
    var x1 = n(cx - dx), y1 = n(cy - dy), x2 = n(cx + dx), y2 = n(cy + dy);
    return 'M' + x1 + ' ' + y1 + 'A' + rx + ' ' + ry + ' ' + (deg || 0) + ' 1 1 ' + x2 + ' ' + y2 + 'A' + rx + ' ' + ry + ' ' + (deg || 0) + ' 1 1 ' + x1 + ' ' + y1 + 'Z';
  }
  function ell(cx, cy, rx, ry) { return ellr(cx, cy, rx, ry, 0); }
  function circ(cx, cy, r) { return ellr(cx, cy, r, r, 0); }
  function leaf(x1, y1, x2, y2, w) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var px = -dy / len * w, py = dx / len * w;
    return 'M' + n(x1) + ' ' + n(y1) + 'Q' + n(mx + px) + ' ' + n(my + py) + ' ' + n(x2) + ' ' + n(y2) + 'Q' + n(mx - px) + ' ' + n(my - py) + ' ' + n(x1) + ' ' + n(y1) + 'Z';
  }
  function band(cx, cy, r0, r1) {
    return 'M' + (cx - r1) + ' ' + cy + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + (cx + r1) + ' ' + cy + 'L' + (cx + r0) + ' ' + cy + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + (cx - r0) + ' ' + cy + 'Z';
  }
  function star(cx, cy, R, r) {
    var pts = [], i, a;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; pts.push([cx + (i % 2 ? r : R) * Math.cos(a), cy + (i % 2 ? r : R) * Math.sin(a)]); }
    return poly(pts);
  }
  function cloud(cx, cy, s) {
    return circ(cx - 38 * s, cy + 8 * s, 28 * s) + circ(cx, cy - 8 * s, 38 * s) + circ(cx + 42 * s, cy + 6 * s, 30 * s) + rect(cx - 38 * s, cy + 8 * s, 80 * s, 30 * s);
  }
  function wave(y, amp, x0, x1, bottom, step) {
    var d = 'M' + x0 + ' ' + y, x = x0, up = true;
    while (x < x1) { d += 'Q' + (x + step / 2) + ' ' + (up ? y - amp : y + amp) + ' ' + (x + step) + ' ' + y; x += step; up = !up; }
    return d + 'V' + bottom + 'H' + x0 + 'Z';
  }
  var INK = '#14213D';
  function dot(cx, cy, r) { return { d: circ(cx, cy, r), fill: INK }; }
  function line(d) { return { d: d, line: true }; }
  function R(id, name, d, extra) { return { id: id, name: name, d: d, extra: extra || [] }; }

  var PICTURES = [];

  /* 1. Noah's ark */
  PICTURES.push({ id: 'ark', name: "Noah's Ark", ref: 'Genesis 6:14', regions: [
    R('sky', 'sky', rect(0, 0, 800, 600)),
    R('sun', 'sun', circ(690, 100, 52)),
    R('cloud', 'cloud', cloud(560, 130, 1.1)),
    R('band1', 'outer rainbow band', band(215, 440, 175, 205)),
    R('band2', 'middle rainbow band', band(215, 440, 145, 175)),
    R('band3', 'inner rainbow band', band(215, 440, 115, 145)),
    R('hull', 'ark hull', poly([[150, 370], [670, 370], [610, 490], [400, 520], [210, 490]]), [line('M190 420H630'), line('M230 465H590')]),
    R('cabin', 'ark house', rect(290, 275, 230, 100)),
    R('roof', 'roof', poly([[265, 280], [405, 195], [545, 280]])),
    R('door', 'door', rect(385, 310, 50, 65)),
    R('win1', 'left window', circ(330, 322, 20)),
    R('win2', 'right window', circ(480, 322, 20)),
    R('water', 'water', wave(480, 14, 0, 800, 600, 80))
  ] });

  /* 2. Lamb */
  PICTURES.push({ id: 'lamb', name: 'Little Lamb', ref: 'Psalm 23:1', regions: [
    R('sky', 'sky', rect(0, 0, 800, 600)),
    R('sun', 'sun', circ(110, 105, 58)),
    R('hill', 'far hill', 'M0 380Q200 280 420 360Q620 430 800 330V600H0Z'),
    R('grass', 'grass', 'M0 470Q260 410 520 470Q680 500 800 450V600H0Z'),
    R('leg1', 'back left leg', rect(300, 400, 44, 120)),
    R('leg2', 'front left leg', rect(360, 410, 44, 120)),
    R('leg3', 'back right leg', rect(500, 410, 44, 120)),
    R('leg4', 'front right leg', rect(560, 400, 44, 120)),
    R('body', 'fluffy wool', circ(360, 340, 80) + circ(450, 300, 95) + circ(550, 340, 85) + circ(440, 390, 85) + circ(350, 400, 50)),
    R('ear1', 'left ear', ellr(615, 215, 48, 22, -35)),
    R('ear2', 'right ear', ellr(745, 215, 48, 22, 35)),
    R('head', 'face', ell(680, 280, 70, 85), [dot(655, 262, 8), dot(705, 262, 8), { d: 'M665 315Q680 330 695 315', line: true }]),
    R('flower1', 'flower', circ(120, 530, 30)),
    R('flower2', 'flower', circ(230, 560, 28)),
    R('flower3', 'flower', circ(690, 540, 30))
  ] });

  /* 3. Dove with an olive branch */
  PICTURES.push({ id: 'dove', name: 'Dove and Olive Leaf', ref: 'Genesis 8:11', regions: [
    R('sky', 'sky', rect(0, 0, 800, 600)),
    R('sun', 'sun', circ(110, 110, 55)),
    R('cloud1', 'big cloud', cloud(620, 110, 1.2)),
    R('cloud2', 'small cloud', cloud(170, 280, 0.8)),
    R('sea', 'sea', wave(500, 16, 0, 800, 600, 100)),
    R('tail', 'tail feathers', poly([[250, 330], [120, 380], [140, 300], [90, 260], [230, 280]])),
    R('wingback', 'far wing', 'M300 275Q215 200 245 115Q330 60 415 52Q395 130 350 195Z'),
    R('body', 'dove body', ellr(390, 320, 160, 80, -12)),
    R('wing', 'near wing', 'M325 305Q295 190 375 112Q450 55 525 82Q505 195 445 288Q390 335 325 305Z', [line('M350 250L410 165'), line('M395 270L460 175')]),
    R('head', 'head', circ(545, 255, 48), [dot(560, 245, 7)]),
    R('beak', 'beak', poly([[585, 245], [635, 262], [585, 275]])),
    R('leaf1', 'olive leaf', leaf(630, 265, 740, 330, 38)),
    R('leaf2', 'olive leaf', leaf(630, 268, 725, 205, 34)),
    R('leaf3', 'olive leaf', leaf(682, 297, 780, 270, 32))
  ] });

  /* 4. Wall of Jerusalem (Nehemiah) */
  var wallRegions = [
    R('sky', 'sky', rect(0, 0, 800, 600)),
    R('sun', 'sun', circ(690, 95, 50)),
    R('cloud', 'cloud', cloud(200, 105, 1.1)),
    R('ground', 'ground', 'M0 470Q300 440 560 470Q700 485 800 460V600H0Z')
  ];
  (function () {
    var row, i, x, w, y, k = 0;
    for (row = 0; row < 3; row++) {
      y = 320 + row * 52;
      for (i = 0; i < 6; i++) {
        x = 60 + i * 110 + (row % 2 ? 55 : 0); w = 110;
        if (x + w > 720) { w = 720 - x; }
        if (w < 40) { continue; }
        k++; wallRegions.push(R('brick' + k, 'brick', rect(x, y, w, 52)));
      }
      if (row % 2) { wallRegions.push(R('brickL' + row, 'brick', rect(60, y, 55, 52))); }
    }
    for (i = 0; i < 3; i++) { wallRegions.push(R('top' + i, 'wall top block', rect(60 + i * 165, 270, 75, 50))); }
  }());
  wallRegions.push(R('tower', 'tower', rect(540, 150, 130, 170)));
  wallRegions.push(R('towertop', 'tower roof', poly([[525, 155], [605, 85], [685, 155]])));
  wallRegions.push(R('gate', 'gate', 'M300 478V420Q300 372 350 372Q400 372 400 420V478Z'));
  PICTURES.push({ id: 'wall', name: 'Wall of Jerusalem', ref: 'Nehemiah 4:6', regions: wallRegions });

  /* 5. Big fish */
  PICTURES.push({ id: 'fish', name: 'Big Fish', ref: 'Jonah 1:17', regions: [
    R('sky', 'sky', rect(0, 0, 800, 150)),
    R('sea', 'deep sea', rect(0, 150, 800, 450)),
    R('sand', 'sand', 'M0 520Q200 480 400 520Q600 560 800 500V600H0Z'),
    R('weed1', 'seaweed', leaf(80, 540, 110, 380, 28)),
    R('weed2', 'seaweed', leaf(150, 545, 185, 410, 24)),
    R('tail', 'tail', poly([[170, 330], [60, 230], [90, 330], [60, 430]])),
    R('body', 'big fish body', ell(400, 330, 250, 130), [dot(570, 290, 12), { d: 'M600 350Q640 375 650 340', line: true }]),
    R('belly', 'belly', 'M200 345Q400 460 600 345Q400 405 200 345Z'),
    R('fin1', 'top fin', poly([[330, 215], [400, 130], [470, 220]])),
    R('fin2', 'side fin', ellr(380, 360, 60, 26, -25)),
    R('spot1', 'spot', circ(290, 300, 22)),
    R('spot2', 'spot', circ(350, 270, 18)),
    R('spot3', 'spot', circ(440, 255, 22)),
    R('bub1', 'bubble', circ(700, 250, 24)),
    R('bub2', 'bubble', circ(730, 180, 30)),
    R('bub3', 'bubble', circ(680, 420, 22)),
    R('star', 'starfish', star(670, 545, 42, 18))
  ] });

  /* 6. Lamp (Psalm 119:105) */
  PICTURES.push({ id: 'lamp', name: 'Lamp and Path', ref: 'Psalm 119:105', regions: [
    R('sky', 'night sky', rect(0, 0, 800, 600)),
    R('moon', 'moon', 'M120 60A70 70 0 1 0 190 160A58 58 0 1 1 120 60Z'),
    R('star1', 'star', star(330, 90, 36, 15)),
    R('star2', 'star', star(520, 60, 30, 13)),
    R('star3', 'star', star(660, 140, 38, 16)),
    R('hill', 'hill', 'M0 440Q220 380 430 430Q640 480 800 410V600H0Z'),
    R('path', 'path', 'M560 600Q640 520 520 470Q480 450 520 420L560 415Q540 450 600 480Q720 530 700 600Z'),
    R('glow', 'warm glow', circ(400, 330, 160)),
    R('handle', 'lamp handle', ell(245, 425, 32, 40), [line(ell(245, 425, 15, 22))]),
    R('spout', 'lamp spout', poly([[505, 385], [600, 358], [612, 380], [520, 430]])),
    R('foot', 'lamp foot', poly([[320, 530], [480, 530], [455, 495], [345, 495]])),
    R('stem', 'lamp stem', rect(380, 455, 40, 45)),
    R('bowl', 'lamp bowl', 'M270 385Q270 462 400 462Q530 462 530 385Z'),
    R('lid', 'lamp lid', 'M285 385Q400 322 515 385Z'),
    R('flame', 'flame', 'M607 268Q652 318 628 360Q608 388 586 360Q566 318 607 268Z')
  ] });

  var API = { PICTURES: PICTURES, INK: INK };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  root.KadlecColoringPictures = API;
}(typeof window !== 'undefined' ? window : this));
