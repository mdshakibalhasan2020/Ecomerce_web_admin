const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`;

export const SAMPLE_CATALOG = [
  {
    category: 'Kitchen',
    products: [
      { name: 'Stoneware pour-over set', price: 4950, stock: 18, image: img('pourover'),
        description: 'A hand-glazed dripper and 600 ml carafe. Fits standard #2 filters and keeps coffee warm without a hot plate.' },
      { name: 'Walnut cutting board', price: 6800, stock: 12, image: img('walnutboard'),
        description: 'End-grain walnut, 40 × 28 cm. Gentle on knife edges and finished with food-safe mineral oil.' },
      { name: 'Linen tea towels (set of 3)', price: 2800, stock: 40, image: img('teatowel'),
        description: 'Stonewashed European linen that gets softer with every wash. Hanging loop on each corner.' },
    ],
  },
  {
    category: 'Home',
    products: [
      { name: 'Ceramic table lamp', price: 10500, stock: 9, image: img('tablelamp'),
        description: 'Matte ceramic base with a cotton shade. Warm 2700K bulb included, inline dimmer switch.' },
      { name: 'Wool throw blanket', price: 8900, stock: 15, image: img('woolthrow'),
        description: 'Woven from undyed merino wool, 130 × 180 cm. Breathable in summer, warm in winter.' },
      { name: 'Glass bud vases (set of 4)', price: 3750, stock: 25, image: img('budvase'),
        description: 'Mouth-blown recycled glass in four heights. Each one holds a single stem or a small sprig.' },
    ],
  },
  {
    category: 'Desk',
    products: [
      { name: 'Leather desk mat', price: 7500, stock: 20, image: img('deskmat'),
        description: 'Vegetable-tanned leather, 80 × 35 cm. Gives a smooth mouse surface and protects your desk.' },
      { name: 'Brass pen', price: 4450, stock: 30, image: img('brasspen'),
        description: 'Solid brass body that develops a patina over time. Takes standard Parker-style refills.' },
    ],
  },
];
