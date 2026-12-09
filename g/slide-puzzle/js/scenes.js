/* Slide Puzzle pictures - drawn in code, original art, GPL-3.0-or-later, Kadlec IT Services. Each function paints a 480x480 scene. */
(function () {
  'use strict';
  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function sky(g, c1, c2, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 480, 480); }
  function hill(g, cx, cy, rx, ry, col) { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI, 0); g.lineTo(cx + rx, 480); g.lineTo(cx - rx, 480); g.closePath(); g.fill(); }
  function cloud(g, x, y, s) { g.fillStyle = 'rgba(255,255,255,.95)'; [[0, 0, 26], [28, -10, 32], [60, 0, 26], [30, 8, 28]].forEach(function (c) { g.beginPath(); g.arc(x + c[0] * s, y + c[1] * s, c[2] * s, 0, 6.2832); g.fill(); }); }
  function star(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

  function ark(g) {
    sky(g, '#7FB6FF', '#DFF1FF', 300);
    g.fillStyle = '#FFE066'; g.beginPath(); g.arc(400, 70, 40, 0, 6.2832); g.fill();
    var cols = ['#FF4B4B', '#FF9A2E', '#FFD83C', '#4CD07D', '#4FA3FF', '#7A5BFF', '#B06BFF'];
    cols.forEach(function (c, i) { g.strokeStyle = c; g.lineWidth = 20; g.beginPath(); g.arc(240, 340, 215 - i * 20, Math.PI * 1.04, Math.PI * 1.96); g.stroke(); });
    cloud(g, 60, 300, 1.2); cloud(g, 400, 290, 1.1); cloud(g, 150, 70, 0.8);
    hill(g, 90, 400, 200, 70, '#4CAF50'); hill(g, 420, 410, 230, 80, '#3E9A44');
    g.fillStyle = '#2F80D0'; g.fillRect(0, 400, 480, 80);
    g.strokeStyle = '#8CC4FF'; g.lineWidth = 4; for (var i = 0; i < 6; i++) { g.beginPath(); g.moveTo(20 + i * 85, 425 + (i % 2) * 18); g.quadraticCurveTo(45 + i * 85, 410 + (i % 2) * 18, 70 + i * 85, 425 + (i % 2) * 18); g.stroke(); }
    g.fillStyle = '#8B5A2B'; g.beginPath(); g.moveTo(110, 330); g.lineTo(370, 330); g.lineTo(335, 405); g.lineTo(145, 405); g.closePath(); g.fill();
    g.fillStyle = '#6E4520'; g.fillRect(122, 345, 236, 8);
    g.fillStyle = '#C48A4A'; g.fillRect(170, 270, 140, 62);
    g.fillStyle = '#A8481F'; g.beginPath(); g.moveTo(155, 272); g.lineTo(240, 225); g.lineTo(325, 272); g.closePath(); g.fill();
    g.fillStyle = '#FFE9A8'; [195, 230, 265].forEach(function (x) { g.beginPath(); g.arc(x + 8, 300, 9, 0, 6.2832); g.fill(); });
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(255, 200, 14, 8, -0.3, 0, 6.2832); g.fill(); g.beginPath(); g.moveTo(268, 198); g.lineTo(282, 192); g.lineTo(270, 205); g.closePath(); g.fill();
    g.fillStyle = '#FF9A2E'; g.beginPath(); g.moveTo(243, 198); g.lineTo(232, 200); g.lineTo(243, 203); g.fill();
  }
  function garden(g) {
    sky(g, '#9ED8FF', '#F4FBFF', 300);
    g.fillStyle = '#FFD83C'; g.beginPath(); g.arc(80, 80, 46, 0, 6.2832); g.fill();
    g.strokeStyle = '#FFD83C'; g.lineWidth = 6; for (var a = 0; a < 12; a++) { g.beginPath(); g.moveTo(80 + Math.cos(a * 0.5236) * 56, 80 + Math.sin(a * 0.5236) * 56); g.lineTo(80 + Math.cos(a * 0.5236) * 72, 80 + Math.sin(a * 0.5236) * 72); g.stroke(); }
    cloud(g, 300, 90, 1.2); cloud(g, 400, 160, 0.8);
    hill(g, 120, 330, 260, 110, '#6BC46B'); hill(g, 400, 350, 260, 120, '#4CAF50'); g.fillStyle = '#3E9A44'; g.fillRect(0, 380, 480, 100);
    g.fillStyle = '#7A4A22'; g.fillRect(325, 210, 28, 150);
    g.fillStyle = '#2E8B3E'; [[339, 190, 70], [295, 230, 50], [385, 230, 50], [339, 150, 46]].forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 6.2832); g.fill(); });
    g.fillStyle = '#E8403A'; [[310, 200], [365, 215], [335, 165], [300, 245], [380, 250]].forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], 9, 0, 6.2832); g.fill(); });
    var r = rng(7), pc = ['#FF6B9A', '#FFD83C', '#B06BFF', '#FF9A2E', '#FFFFFF'];
    for (var i = 0; i < 16; i++) { var x = 20 + r() * 280, y = 400 + r() * 70; g.strokeStyle = '#2E7D32'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 28); g.stroke(); g.fillStyle = pc[i % 5]; for (var p = 0; p < 5; p++) { g.beginPath(); g.arc(x + Math.cos(p * 1.2566) * 9, y + Math.sin(p * 1.2566) * 9, 7, 0, 6.2832); g.fill(); } g.fillStyle = '#FFE066'; g.beginPath(); g.arc(x, y, 5, 0, 6.2832); g.fill(); }
    g.fillStyle = '#FFA24D'; g.beginPath(); g.ellipse(215, 400, 38, 26, 0, 0, 6.2832); g.fill(); g.beginPath(); g.arc(250, 380, 18, 0, 6.2832); g.fill();
    g.beginPath(); g.moveTo(240, 368); g.lineTo(244, 345); g.lineTo(256, 366); g.fill(); g.beginPath(); g.moveTo(255, 366); g.lineTo(266, 348); g.lineTo(266, 372); g.fill();
    g.fillStyle = '#222'; g.beginPath(); g.arc(256, 378, 3, 0, 6.2832); g.fill();
  }
  function night(g) {
    sky(g, '#0E1A4A', '#3A4C9E', 400);
    var r = rng(11); for (var i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.5 + r() * 0.5) + ')'; g.beginPath(); g.arc(r() * 480, r() * 300, 1 + r() * 2, 0, 6.2832); g.fill(); }
    [[90, 70, 20], [200, 130, 15], [320, 60, 22], [410, 150, 17], [150, 200, 13], [260, 220, 11]].forEach(function (s) { star(g, s[0], s[1], s[2], '#FFE066'); });
    g.fillStyle = '#FFF3B0'; g.beginPath(); g.arc(400, 330, 0, 0, 6.2832); g.fill();
    g.fillStyle = '#FFF3B0'; g.beginPath(); g.arc(390, 70, 38, 0, 6.2832); g.fill(); g.fillStyle = '#2C3B86'; g.beginPath(); g.arc(406, 62, 34, 0, 6.2832); g.fill();
    hill(g, 100, 390, 260, 80, '#1B5E3B'); hill(g, 400, 410, 280, 90, '#164A30'); g.fillStyle = '#123F28'; g.fillRect(0, 430, 480, 50);
    g.fillStyle = '#F5E6C8'; g.beginPath(); g.moveTo(150, 405); g.lineTo(215, 335); g.lineTo(280, 405); g.closePath(); g.fill();
    g.fillStyle = '#FFB347'; g.beginPath(); g.moveTo(200, 405); g.lineTo(215, 365); g.lineTo(232, 405); g.closePath(); g.fill();
    g.fillStyle = '#EDEDED'; [[330, 420], [380, 430], [425, 418]].forEach(function (s) { g.beginPath(); g.ellipse(s[0], s[1], 24, 15, 0, 0, 6.2832); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.arc(s[0] + 20, s[1] - 4, 8, 0, 6.2832); g.fill(); g.fillStyle = '#EDEDED'; });
  }
  window.SCENES = [
    { id: 'ark', name: 'Ark and Rainbow', paint: ark },
    { id: 'garden', name: 'Sunny Garden', paint: garden },
    { id: 'night', name: 'Starry Night', paint: night }
  ];
})();
