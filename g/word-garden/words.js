/* Word Garden word tiers by grade (Alex's Arcade grade levels). Original wording, MIT (c) 2026 Kadlec IT Services.
 * Every word is exactly 5 letters A-Z. Tiers 0 and 1 carry a short clue that the game shows; tiers 2 and 3 have no clue.
 *   tier 0: K-2   tier 1: grades 3-4   tier 2: grades 5-6   tier 3: grades 7-8
 * Best-guess placement by Kadlec IT Services (listed in PLACEHOLDERS.md). Adam can edit it. Format: [WORD, clue] */
window.WG_TIERS = [
  [ // tier 0: K-2, picture words, short clue
    ['APPLE', 'A round red fruit from a tree.'], ['HAPPY', 'How you feel when things go great.'], ['WATER', 'You drink it. Rain is made of it.'],
    ['BREAD', 'You make toast from it.'], ['SHEEP', 'A fluffy farm animal that says baa.'], ['PLANT', 'A flower or a tree is one.'],
    ['GREEN', 'The color of grass.'], ['SMILE', 'What your mouth does when you are happy.'], ['CLOUD', 'A fluffy white shape in the sky.'],
    ['STARS', 'They twinkle in the night sky.'], ['LIGHT', 'A lamp gives you this to see.'], ['HEART', 'It beats in your chest.'],
    ['EARTH', 'The planet we live on.'], ['HORSE', 'A big animal you can ride.'], ['TIGER', 'A big striped cat.'],
    ['PIZZA', 'A round food with cheese on top.'], ['MOUSE', 'A tiny animal that likes cheese.'], ['CHAIR', 'You sit on it.'],
    ['BEACH', 'A sandy place by the sea.'], ['DAISY', 'A flower with white petals.'], ['LEMON', 'A sour yellow fruit.'],
    ['SNAIL', 'A slow animal with a shell.'], ['HONEY', 'Bees make this sweet food.'], ['TREES', 'Birds build nests in them.']
  ],
  [ // tier 1: grades 3-4, common words and Bible words, short clue
    ['ANGEL', 'A messenger from God.'], ['FAITH', 'Trusting in God.'], ['GRACE', 'A free gift of kindness.'],
    ['MANNA', 'Bread from heaven in the desert.'], ['PSALM', 'A song or prayer in the Bible.'], ['MOSES', 'He led the people out of Egypt.'],
    ['JONAH', 'He spent three days in a big fish.'], ['DAVID', 'The shepherd boy who became king.'], ['PEACE', 'A calm and quiet feeling.'],
    ['CROWN', 'A king wears it on his head.'], ['STONE', 'David picked up five smooth ones.'], ['FIELD', 'A big open place where crops grow.'],
    ['GRAIN', 'Wheat and rice are kinds of it.'], ['TRUST', 'To believe someone will help you.'], ['GIANT', 'Goliath was a very big one.'],
    ['ISAAC', 'The son of Abraham and Sarah.'], ['JACOB', 'He dreamed of a ladder to heaven.'], ['DOVES', 'White birds that bring peace.'],
    ['OLIVE', 'A small fruit. A dove carried a leaf.'], ['RIVER', 'Water that flows to the sea.'], ['OCEAN', 'A huge body of salt water.'],
    ['FLOCK', 'A group of sheep or birds.'], ['WHALE', 'The biggest animal in the sea.'], ['STORM', 'Wind, rain and thunder.'],
    ['CAMEL', 'A desert animal with a hump.'], ['FEAST', 'A big meal for lots of people.'], ['WHEAT', 'A plant we use to make flour.'],
    ['VINES', 'Grapes grow on these.'], ['SEEDS', 'Plant them and plants will grow.'], ['LAMBS', 'Baby sheep.'],
    ['BRAVE', 'Not afraid to do the right thing.'], ['SHINE', 'What the sun and stars do.'], ['LEARN', 'To find out something new.']
  ],
  [ // tier 2: grades 5-6, no clue
    ['MERCY', ''], ['NOBLE', ''], ['BLESS', ''], ['PEARL', ''], ['JUDAH', ''], ['GLOBE', ''], ['WORLD', ''], ['SONGS', ''],
    ['KINGS', ''], ['JOLLY', ''], ['CLIMB', ''], ['DREAM', ''], ['FLAME', ''], ['GLORY', ''], ['GRAPE', ''], ['HONOR', ''],
    ['JUICE', ''], ['KNEEL', ''], ['MAGIC', ''], ['OFFER', ''], ['PRIZE', ''], ['QUEST', ''], ['RELAX', ''], ['SCOUT', ''],
    ['TRAIL', ''], ['UNITY', ''], ['VALOR', ''], ['TEACH', ''], ['SERVE', '']
  ],
  [ // tier 3: grades 7-8, no clue, harder vocabulary
    ['ABIDE', ''], ['ALTAR', ''], ['AMEND', ''], ['ARDOR', ''], ['ARISE', ''], ['CHANT', ''], ['CIVIC', ''], ['CLAIM', ''],
    ['CREED', ''], ['DELVE', ''], ['DOUBT', ''], ['DWELL', ''], ['EAGER', ''], ['ENVOY', ''], ['EPOCH', ''], ['EQUAL', ''],
    ['EXILE', ''], ['FABLE', ''], ['GLEAN', ''], ['IDEAL', ''], ['JUROR', ''], ['LOYAL', ''], ['MORAL', ''], ['NOVEL', ''],
    ['PIVOT', ''], ['QUOTA', ''], ['RELIC', ''], ['THEME', ''], ['TRAIT', ''], ['UNITE', ''], ['YIELD', '']
  ]
];
// Grade number (K = 0 ... 8) -> tier index; -1 (no level chosen) -> -1 = the original mixed list in game.js.
window.WG_TIER_OF = function (g) { return g < 0 ? -1 : (g <= 2 ? 0 : (g <= 4 ? 1 : (g <= 6 ? 2 : 3))); };
