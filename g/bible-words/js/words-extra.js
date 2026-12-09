/* Bible Words: extra short, easy words for the youngest levels (Alex's Arcade grade levels). Original, kid-safe. GPL-3.0-or-later, Kadlec IT Services.
 * Added to the lists in words.js so Pre-K/K and grade 1 have at least 8 short words (3 to 5 letters) in every set. Format: [WORD, clue]. */
(function () {
  'use strict';
  var add = {
    animals: [['CAT', 'A pet that purrs and says meow.'], ['DOG', 'A pet that barks and wags its tail.'], ['COW', 'A farm animal that gives us milk.'], ['PIG', 'A pink farm animal that says oink.'],
      ['FROG', 'A green animal that hops and says ribbit.'], ['FISH', 'It lives in water and swims.'], ['BEAR', 'A big furry animal that loves honey.'],
      ['LION', 'The big cat with a mane. Daniel met friendly ones.'], ['GOAT', 'A farm animal that can climb hills.'], ['HORSE', 'A big animal you can ride.']],
    food: [['EGG', 'A hen lays it. You can have it for breakfast.'], ['PIE', 'A sweet treat with a crust. Apple is a favorite.'], ['CAKE', 'You eat it on your birthday.'], ['MILK', 'A white drink from a cow.'],
      ['RICE', 'Tiny white grains that we cook.'], ['CORN', 'Yellow kernels on a cob.'], ['SOUP', 'A warm food you eat with a spoon.'], ['PEAR', 'A sweet fruit shaped like a bell.'],
      ['APPLE', 'A round red or green fruit.'], ['BREAD', 'You make toast from it.'], ['GRAPE', 'A small round fruit that grows on a vine.']],
    nature: [['SUN', 'It shines in the sky and keeps us warm.'], ['MOON', 'It glows in the night sky.'], ['STAR', 'A tiny light twinkling at night.'], ['RAIN', 'Drops of water that fall from clouds.'],
      ['SNOW', 'White and cold. You can build a snowman.'], ['WIND', 'Moving air. It makes kites fly.'], ['TREE', 'It has a trunk, branches and leaves.'], ['LEAF', 'A green part of a tree.'],
      ['CLOUD', 'A fluffy white shape in the sky.']],
    usa: [['USA', 'The country we live in (three letters).'], ['BELL', 'The Liberty Bell is a famous one.'], ['JULY', 'The month of Independence Day.'], ['FARM', 'A place with crops and animals.'],
      ['HERO', 'Someone brave who helps others.'], ['VOTE', 'Grown-ups do this to choose a leader.'], ['MAP', 'A drawing of land and cities.'], ['PARK', 'A place to play with grass and trees.']]
  };
  Object.keys(add).forEach(function (k) {
    if (!window.WORDSETS || !window.WORDSETS[k]) { return; }
    var have = {}; window.WORDSETS[k].words.forEach(function (w) { have[w[0]] = 1; });
    add[k].forEach(function (w) { if (!have[w[0]]) { window.WORDSETS[k].words.push(w); have[w[0]] = 1; } });
  });
}());
