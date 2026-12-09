/* Noah's Ark skin. Art: original Kadlec Arcade SVGs (MIT). */
KG.defineSkin({
  id: 'bible',
  strings: { title: "Noah's Ark Match", sub: 'Two by two! Match the animals to bring them aboard the ark.', moves: 'Moves', time: 'Time', pairs: 'Pairs aboard', win: 'All the animals are aboard! Look, a rainbow!' },
  names: ['Lion', 'Elephant', 'Giraffe', 'Sheep', 'Zebra', 'Rabbit', 'Bear', 'Duck'],
  sprites: { items: [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return 'skins/bible/art/item-' + n + '.svg'; }) }
});
