// REMPAH — card, enemy and relic tables.
// Every name here is invented for this game: a spice-route ledger keeper
// fights harbour spirits with ingredients, tools and stubborn bookkeeping.

export const CARDS = {
  parang:    { name: 'Parang Cut',      cost: 1, kind: 'attack', icon: 'blade',  hue: 8,   text: 'Deal 7 damage.', dmg: 7 },
  parang2:   { name: 'Parang Cut+',     cost: 1, kind: 'attack', icon: 'blade',  hue: 8,   text: 'Deal 10 damage.', dmg: 10 },
  woven:     { name: 'Woven Mat',       cost: 1, kind: 'skill',  icon: 'mat',    hue: 36,  text: 'Gain 7 Block.', block: 7 },
  woven2:    { name: 'Woven Mat+',      cost: 1, kind: 'skill',  icon: 'mat',    hue: 36,  text: 'Gain 11 Block.', block: 11 },
  chili:     { name: 'Bird Chili',      cost: 1, kind: 'attack', icon: 'chili',  hue: 0,   text: 'Deal 4. Apply 3 Scorched.', dmg: 4, scorch: 3 },
  chili2:    { name: 'Bird Chili+',     cost: 0, kind: 'attack', icon: 'chili',  hue: 0,   text: 'Deal 5. Apply 4 Scorched.', dmg: 5, scorch: 4 },
  tamarind:  { name: 'Tamarind Splash', cost: 1, kind: 'skill',  icon: 'drop',   hue: 28,  text: 'Apply 2 Frail and 2 Exposed.', frail: 2, exposed: 2 },
  mortar:    { name: 'Stone Mortar',    cost: 2, kind: 'attack', icon: 'mortar', hue: 260, text: 'Deal 9 to ALL enemies.', dmg: 9, all: true },
  mortar2:   { name: 'Stone Mortar+',   cost: 2, kind: 'attack', icon: 'mortar', hue: 260, text: 'Deal 13 to ALL enemies.', dmg: 13, all: true },
  ledger:    { name: 'Open Ledger',     cost: 1, kind: 'skill',  icon: 'book',   hue: 210, text: 'Draw 3 cards. Exhaust.', draw: 3, exhaust: true },
  ledger2:   { name: 'Open Ledger+',    cost: 0, kind: 'skill',  icon: 'book',   hue: 210, text: 'Draw 3 cards. Exhaust.', draw: 3, exhaust: true },
  coconut:   { name: 'Coconut Guard',   cost: 1, kind: 'skill',  icon: 'nut',    hue: 96,  text: 'Gain 5 Block and 1 Bara next turn.', block: 5, nextBara: 1 },
  galangal:  { name: 'Galangal Root',   cost: 1, kind: 'power',  icon: 'root',   hue: 130, text: 'Power: +2 damage on every attack.', power: 'root' },
  kris:      { name: 'Wave Kris',       cost: 2, kind: 'attack', icon: 'kris',   hue: 190, text: 'Deal 6 damage three times.', dmg: 6, hits: 3 },
  kris2:     { name: 'Wave Kris+',      cost: 2, kind: 'attack', icon: 'kris',   hue: 190, text: 'Deal 8 damage three times.', dmg: 8, hits: 3 },
  sail:      { name: 'Patch the Sail',  cost: 1, kind: 'skill',  icon: 'sail',   hue: 170, text: 'Gain 9 Block. Draw 1.', block: 9, draw: 1 },
  pepper:    { name: 'Pepper Volley',   cost: 1, kind: 'attack', icon: 'pepper', hue: 45,  text: 'Deal 3 to a random enemy, 4 times.', dmg: 3, hits: 4, random: true },
  pepper2:   { name: 'Pepper Volley+',  cost: 1, kind: 'attack', icon: 'pepper', hue: 45,  text: 'Deal 4 to a random enemy, 4 times.', dmg: 4, hits: 4, random: true },
  clove:     { name: 'Clove Smoke',     cost: 1, kind: 'skill',  icon: 'smoke',  hue: 320, text: 'Gain 6 Block. Apply 1 Frail to ALL.', block: 6, frailAll: 1 },
  nutmeg:    { name: 'Nutmeg Fortune',  cost: 0, kind: 'skill',  icon: 'coin',   hue: 48,  text: 'Gain 1 Bara. Draw 1. Exhaust.', bara: 1, draw: 1, exhaust: true },
  turmeric:  { name: 'Turmeric Poultice', cost: 1, kind: 'skill', icon: 'leaf', hue: 52,  text: 'Heal 6. Exhaust.', heal: 6, exhaust: true },
  turmeric2: { name: 'Turmeric Poultice+', cost: 1, kind: 'skill', icon: 'leaf', hue: 52, text: 'Heal 10. Exhaust.', heal: 10, exhaust: true },
  anchor:    { name: 'Drop Anchor',     cost: 2, kind: 'attack', icon: 'anchor', hue: 225, text: 'Deal 16. Gain 8 Block.', dmg: 16, block: 8 },
  anchor2:   { name: 'Drop Anchor+',    cost: 2, kind: 'attack', icon: 'anchor', hue: 225, text: 'Deal 22. Gain 10 Block.', dmg: 22, block: 10 },
  monsoon:   { name: 'Call the Monsoon', cost: 3, kind: 'attack', icon: 'wave',  hue: 200, text: 'Deal 12 to ALL. Apply 2 Scorched to ALL.', dmg: 12, all: true, scorchAll: 2 },
  bargain:   { name: 'Hard Bargain',    cost: 1, kind: 'skill',  icon: 'scale',  hue: 280, text: 'Lose 3 HP. Gain 2 Bara. Draw 2.', selfHarm: 3, bara: 2, draw: 2 },
  lantern:   { name: 'Storm Lantern',   cost: 1, kind: 'power',  icon: 'lamp',   hue: 42,  text: 'Power: gain 3 Block each turn start.', power: 'lantern' },
  betel:     { name: 'Betel Chew',      cost: 0, kind: 'skill',  icon: 'leaf',   hue: 140, text: 'Draw 2. Discard a random card.', draw: 2, discardRandom: 1 },
  salt:      { name: 'Salt the Wound',  cost: 1, kind: 'attack', icon: 'salt',   hue: 0,   text: 'Deal 5, +2 per Scorched on target.', dmg: 5, saltBonus: 2 },
  invoice:   { name: 'Final Invoice',   cost: 2, kind: 'attack', icon: 'book',   hue: 350, text: 'Deal 11. If it kills, gain 25 coins.', dmg: 11, coinOnKill: 25 },
};

export const REWARD_POOL = [
  'chili', 'tamarind', 'mortar', 'ledger', 'coconut', 'galangal', 'kris',
  'sail', 'pepper', 'clove', 'nutmeg', 'turmeric', 'anchor', 'monsoon',
  'bargain', 'lantern', 'betel', 'salt', 'invoice',
];

export const RELICS = {
  brassScale: { name: 'Brass Scale',   icon: 'scale',  text: 'Start each combat with 8 Block.' },
  driedChili: { name: 'Dried Chili',   icon: 'chili',  text: 'Enemies start with 2 Scorched.' },
  coinPouch:  { name: 'Coin Pouch',    icon: 'coin',   text: 'Earn 40% more coins.' },
  spareSail:  { name: 'Spare Sail',    icon: 'sail',   text: 'Draw 1 extra card on turn one.' },
  ironMortar: { name: 'Iron Mortar',   icon: 'mortar', text: 'Your first attack each combat deals +6.' },
  monsoonBell:{ name: 'Monsoon Bell',  icon: 'lamp',   text: '+1 max Bara. Heal 4 after elites.' },
};

export const ENEMIES = {
  saltGolem:  { name: 'Salt Golem',      hp: 34, shape: 'golem',  hue: 200, moves: ['hit', 'hit', 'guard', 'heavy'] },
  pepperImp:  { name: 'Pepper Imp',      hp: 24, shape: 'imp',    hue: 8,   moves: ['hit', 'scorch', 'hit', 'dance'] },
  ledgerBat:  { name: 'Ledger Bat',      hp: 22, shape: 'bat',    hue: 270, moves: ['hit', 'hit', 'frail', 'guard'] },
  crabBroker: { name: 'Crab Broker',     hp: 40, shape: 'crab',   hue: 18,  moves: ['guard', 'hit', 'heavy', 'hit'] },
  smokeAuntie:{ name: 'Smoke Auntie',    hp: 30, shape: 'auntie', hue: 320, moves: ['frail', 'hit', 'scorch', 'hit'] },
  tollTurtle: { name: 'Toll Turtle',     hp: 52, shape: 'turtle', hue: 140, moves: ['guard', 'hit', 'guard', 'heavy'] },
  auditor:    { name: 'The Monsoon Auditor', hp: 128, shape: 'auditor', hue: 215, moves: ['heavy', 'summon', 'hit', 'storm', 'guard'] },
};

export function starterDeck() {
  return ['parang', 'parang', 'parang', 'parang', 'woven', 'woven', 'woven', 'woven',
          'chili', 'sail', 'ledger', 'coconut'];
}

export function upgraded(id) {
  return CARDS[id + '2'] ? id + '2' : null;
}

export function cardPrice(id) {
  const c = CARDS[id];
  return 45 + c.cost * 25 + (c.kind === 'power' ? 30 : 0);
}
