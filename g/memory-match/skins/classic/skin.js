/* Classic skin: simple colored shapes made from text characters. No images. */
KG.defineSkin({
  id: 'classic',
  strings: { title: 'Memory Match', sub: 'Flip two cards. Find all the pairs!', moves: 'Moves', time: 'Time', pairs: 'Pairs', win: 'You found them all!' },
  glyphs: [
    { text: '\u2605', color: '#d98200', name: 'Star' }, { text: '\u2665', color: '#c1121f', name: 'Heart' },
    { text: '\u25CF', color: '#1d4ed8', name: 'Circle' }, { text: '\u25B2', color: '#2a9d3f', name: 'Triangle' },
    { text: '\u25A0', color: '#7b2cbf', name: 'Square' }, { text: '\u2666', color: '#0a8f9c', name: 'Diamond' },
    { text: '\u2600', color: '#e08a00', name: 'Sun' }, { text: '\u273F', color: '#c2185b', name: 'Flower' }
  ]
});
