/* Remember the Order - drawn icons. Copyright (c) 2026 Kadlec IT Services. MIT License (see LICENSE).
   Every icon is a list of simple SVG shapes in a 100 x 100 box: [tag, {attributes}]. Built with createElementNS, no images. */
(function (root) {
  'use strict';
  var INK = '#1d2b4a';
  function S(tag, a) { a = a || {}; if (a.stroke === undefined && tag !== 'line' && tag !== 'polyline') { a.stroke = INK; a['stroke-width'] = a['stroke-width'] || 2.5; } return [tag, a]; }
  function F(tag, fill, a) { a = a || {}; a.fill = fill; return S(tag, a); }
  function L(x1, y1, x2, y2, col, w) { return ['line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || INK, 'stroke-width': w || 3, 'stroke-linecap': 'round' }]; }
  function star(cx, cy, R, r, fill) {
    var pts = [], i, a;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; pts.push((cx + Math.cos(a) * (i % 2 ? r : R)).toFixed(1) + ',' + (cy + Math.sin(a) * (i % 2 ? r : R)).toFixed(1)); }
    return F('polygon', fill, { points: pts.join(' '), 'stroke-linejoin': 'round', 'stroke-width': 2 });
  }
  function rays(cx, cy, r1, r2, n, col) {
    var out = [], i, a;
    for (i = 0; i < n; i++) { a = i * 2 * Math.PI / n; out.push(L(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, col, 4)); }
    return out;
  }
  var days = {
    light: [F('rect', '#16264a', { x: 4, y: 4, width: 92, height: 92, rx: 14 })].concat(rays(50, 50, 26, 40, 8, '#ffd23f'), [F('circle', '#ffd23f', { cx: 50, cy: 50, r: 18 })]),
    sky: [F('rect', '#bfe3ff', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      F('circle', '#fff', { cx: 38, cy: 40, r: 13 }), F('circle', '#fff', { cx: 54, cy: 34, r: 16 }), F('circle', '#fff', { cx: 68, cy: 44, r: 12 }), F('rect', '#fff', { x: 30, y: 42, width: 46, height: 14, rx: 7 }),
      F('path', '#4a9fe0', { d: 'M4 70 Q16 62 28 70 T52 70 T76 70 T96 68 L96 82 Q96 96 82 96 L18 96 Q4 96 4 82 Z' })],
    land: [F('rect', '#d9f2ff', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      F('path', '#7cc576', { d: 'M4 68 Q50 54 96 68 L96 82 Q96 96 82 96 L18 96 Q4 96 4 82 Z' }),
      F('rect', '#8d6e63', { x: 45, y: 40, width: 10, height: 30 }), F('circle', '#4caf50', { cx: 50, cy: 32, r: 20 }), F('circle', '#66bb6a', { cx: 36, cy: 42, r: 12 }), F('circle', '#66bb6a', { cx: 64, cy: 42, r: 12 }),
      L(20, 80, 20, 70, '#2e7d32', 3), L(26, 82, 28, 72, '#2e7d32', 3), L(78, 82, 76, 72, '#2e7d32', 3)],
    lights: [F('rect', '#16264a', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      F('circle', '#ffd23f', { cx: 32, cy: 38, r: 14 }),
      F('path', '#f4f1c9', { d: 'M72 44 A20 20 0 1 0 84 74 A16 16 0 1 1 72 44 Z', 'stroke-width': 2 }),
      star(62, 20, 8, 3.5, '#fff176'), star(24, 74, 7, 3, '#fff176'), star(48, 70, 6, 2.6, '#fff176')],
    fishbirds: [F('rect', '#cfeeff', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      F('rect', '#4a9fe0', { x: 4, y: 56, width: 92, height: 40, rx: 14 }), F('rect', '#4a9fe0', { x: 4, y: 56, width: 92, height: 20, rx: 0, stroke: 'none' }),
      F('ellipse', '#ff9800', { cx: 46, cy: 76, rx: 18, ry: 10 }), F('polygon', '#ff9800', { points: '62,76 76,66 76,86', 'stroke-linejoin': 'round' }), F('circle', '#fff', { cx: 38, cy: 74, r: 3, 'stroke-width': 1.5 }),
      ['path', { d: 'M18 30 Q26 20 34 30 Q42 20 50 30', fill: 'none', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' }],
      ['path', { d: 'M58 22 Q64 14 70 22 Q76 14 82 22', fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }]],
    animals: [F('rect', '#d9f2ff', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      F('path', '#7cc576', { d: 'M4 72 Q50 62 96 72 L96 82 Q96 96 82 96 L18 96 Q4 96 4 82 Z' }),
      L(28, 70, 28, 82, INK, 4), L(40, 70, 40, 82, INK, 4), L(60, 70, 60, 82, INK, 4), L(72, 70, 72, 82, INK, 4),
      F('circle', '#fff', { cx: 34, cy: 58, r: 12 }), F('circle', '#fff', { cx: 48, cy: 52, r: 14 }), F('circle', '#fff', { cx: 64, cy: 58, r: 12 }), F('rect', '#fff', { x: 30, y: 56, width: 38, height: 14, rx: 7, stroke: 'none' }),
      F('ellipse', '#5b5f6b', { cx: 78, cy: 56, rx: 9, ry: 8 }), F('circle', '#fff', { cx: 80, cy: 54, r: 1.6, stroke: 'none' })],
    rest: [F('rect', '#2a3a6e', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      F('rect', '#cdb8ff', { x: 16, y: 54, width: 68, height: 30, rx: 14 }), F('rect', '#e7dcff', { x: 20, y: 48, width: 36, height: 18, rx: 9 }),
      ['polyline', { points: '58,16 72,16 58,32 72,32', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
      ['polyline', { points: '24,28 32,28 24,38 32,38', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
      star(82, 30, 6, 2.6, '#fff176')]
  };
  var animals = {
    sheep: [F('rect', '#d9f2ff', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      L(34, 68, 34, 84, INK, 5), L(46, 70, 46, 84, INK, 5), L(60, 70, 60, 84, INK, 5), L(72, 68, 72, 84, INK, 5),
      F('circle', '#fff', { cx: 32, cy: 56, r: 14 }), F('circle', '#fff', { cx: 48, cy: 48, r: 16 }), F('circle', '#fff', { cx: 66, cy: 56, r: 14 }), F('rect', '#fff', { x: 30, y: 54, width: 40, height: 18, rx: 9, stroke: 'none' }),
      F('ellipse', '#5b5f6b', { cx: 80, cy: 50, rx: 10, ry: 9 }), F('circle', '#fff', { cx: 82, cy: 47, r: 1.8, stroke: 'none' })],
    rabbit: [F('rect', '#e9f7e4', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      F('ellipse', '#e0d2c4', { cx: 42, cy: 14, rx: 7, ry: 15, transform: 'rotate(-8 42 14)' }), F('ellipse', '#e0d2c4', { cx: 60, cy: 14, rx: 7, ry: 15, transform: 'rotate(8 60 14)' }),
      F('ellipse', '#f4a6b8', { cx: 42, cy: 15, rx: 3, ry: 9, stroke: 'none', transform: 'rotate(-8 42 15)' }), F('ellipse', '#f4a6b8', { cx: 60, cy: 15, rx: 3, ry: 9, stroke: 'none', transform: 'rotate(8 60 15)' }),
      F('ellipse', '#e0d2c4', { cx: 50, cy: 74, rx: 26, ry: 18 }), F('circle', '#fff', { cx: 74, cy: 78, r: 7 }),
      F('circle', '#e0d2c4', { cx: 50, cy: 42, r: 17 }), F('circle', INK, { cx: 43, cy: 40, r: 2.5, stroke: 'none' }), F('circle', INK, { cx: 57, cy: 40, r: 2.5, stroke: 'none' }), F('circle', '#f4a6b8', { cx: 50, cy: 48, r: 3, stroke: 'none' })],
    elephant: [F('rect', '#fff3d6', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      L(34, 70, 34, 86, INK, 5), L(62, 70, 62, 86, INK, 5),
      F('ellipse', '#9aa5b5', { cx: 50, cy: 58, rx: 30, ry: 20 }), F('circle', '#9aa5b5', { cx: 28, cy: 44, r: 16 }),
      F('circle', '#b9c2cf', { cx: 40, cy: 42, r: 11 }),
      F('path', '#9aa5b5', { d: 'M16 46 Q8 62 14 78 Q16 84 22 80 Q20 66 24 54 Z', 'stroke-linejoin': 'round' }),
      F('circle', INK, { cx: 24, cy: 40, r: 2.4, stroke: 'none' }), F('path', '#9aa5b5', { d: 'M80 54 Q92 56 88 68', fill: 'none', 'stroke-linecap': 'round' })],
    giraffe: [F('rect', '#e6f4ff', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      L(40, 70, 40, 88, INK, 5), L(62, 70, 62, 88, INK, 5),
      F('rect', '#ffcc4d', { x: 54, y: 18, width: 14, height: 46, rx: 6 }), F('ellipse', '#ffcc4d', { cx: 46, cy: 66, rx: 26, ry: 14 }),
      F('ellipse', '#ffcc4d', { cx: 70, cy: 18, rx: 14, ry: 9 }), L(60, 10, 60, 5, INK, 3), L(70, 9, 70, 4, INK, 3),
      F('circle', INK, { cx: 74, cy: 16, r: 2, stroke: 'none' }),
      F('circle', '#c8861c', { cx: 36, cy: 64, r: 4, stroke: 'none' }), F('circle', '#c8861c', { cx: 52, cy: 70, r: 4, stroke: 'none' }), F('circle', '#c8861c', { cx: 61, cy: 36, r: 3.2, stroke: 'none' }), F('circle', '#c8861c', { cx: 62, cy: 52, r: 3.2, stroke: 'none' })],
    turtle: [F('rect', '#e2f6ff', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      L(30, 70, 30, 82, '#4c8a3c', 7), L(62, 70, 62, 82, '#4c8a3c', 7),
      F('circle', '#7bc05c', { cx: 82, cy: 58, r: 9 }), F('circle', INK, { cx: 85, cy: 55, r: 2, stroke: 'none' }),
      F('path', '#4c9a3c', { d: 'M18 72 Q18 32 50 32 Q82 32 82 72 Z', 'stroke-linejoin': 'round' }),
      ['path', { d: 'M34 72 Q34 48 50 44 Q66 48 66 72 M50 36 L50 72', fill: 'none', stroke: '#2e6b25', 'stroke-width': 2.5 }]],
    duck: [F('rect', '#e2f6ff', { x: 4, y: 4, width: 92, height: 92, rx: 14 }),
      F('path', '#ffd93d', { d: 'M18 56 Q22 80 50 80 Q80 80 84 52 Q70 62 58 52 Q56 42 44 44 Q22 44 18 56 Z', 'stroke-linejoin': 'round' }),
      F('circle', '#ffd93d', { cx: 60, cy: 32, r: 16 }), F('path', '#ff8f1f', { d: 'M74 30 L90 34 L74 40 Z', 'stroke-linejoin': 'round' }),
      F('circle', INK, { cx: 62, cy: 28, r: 2.6, stroke: 'none' }), F('path', '#f4c000', { d: 'M32 58 Q44 70 56 58', fill: 'none' }),
      F('path', '#4a9fe0', { d: 'M4 86 Q16 80 28 86 T52 86 T76 86 T96 84 L96 90 Q96 96 90 96 L10 96 Q4 96 4 90 Z', stroke: 'none' })]
  };
  var api = {
    INK: INK,
    DAYS: [
      { id: 'light', name: 'Light', day: 1, icon: days.light },
      { id: 'sky', name: 'Sky and sea', day: 2, icon: days.sky },
      { id: 'land', name: 'Land and plants', day: 3, icon: days.land },
      { id: 'lights', name: 'Sun, moon and stars', day: 4, icon: days.lights },
      { id: 'fishbirds', name: 'Fish and birds', day: 5, icon: days.fishbirds },
      { id: 'animals', name: 'Animals', day: 6, icon: days.animals },
      { id: 'rest', name: 'Rest', day: 7, icon: days.rest }
    ],
    ANIMALS: [
      { id: 'sheep', name: 'Sheep', icon: animals.sheep },
      { id: 'rabbit', name: 'Rabbit', icon: animals.rabbit },
      { id: 'elephant', name: 'Elephant', icon: animals.elephant },
      { id: 'giraffe', name: 'Giraffe', icon: animals.giraffe },
      { id: 'turtle', name: 'Turtle', icon: animals.turtle },
      { id: 'duck', name: 'Duck', icon: animals.duck }
    ]
  };
  root.KadlecOrderIcons = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
}(typeof window !== 'undefined' ? window : this));
