// CHOIRLIGHT — the Drowned Reach: sites, classes, goods and contracts.
//
// The chart is drawn in canvas coordinates (the chart plate runs from
// x 40..880, y 84..760). Sites are listening grounds: sail to one, take a
// bearing on the Chorus (LISTEN), plant a listener post (POST), work the
// ground for trade goods (WORK). Two harbours keep registers (DOCK).
// The Chorus's heart is not a site: it drifts, and only bearings find it.

// Site classes: the WORK verb each ground answers to, the good it yields,
// and the ink its glyph is drawn in.
export const CLASSES = {
  harbour: { verb: 'DOCK', good: null, ink: '#ffd98a' },
  shoal: { verb: 'SIFT', good: 'shells', ink: '#7fe3d0' },
  reef: { verb: 'CUT', good: 'coral', ink: '#ff9db0' },
  trench: { verb: 'DREDGE', good: 'cores', ink: '#9db8ff' },
  vent: { verb: 'DRAW', good: 'brine', ink: '#ffb37f' },
  wreck: { verb: 'PRY', good: 'salvage', ink: '#d9c27f' },
  spire: { verb: 'CLIMB', good: 'resin', ink: '#c39bff' },
  garden: { verb: 'GATHER', good: 'petals', ink: '#a5e88a' },
  gate: { verb: 'ATTUNE', good: 'echoes', ink: '#8ae6ff' },
};

export const GOODS = {
  shells: { name: 'Choir shells', short: 'Shells', price: 14 },
  coral: { name: 'Hymn coral', short: 'Coral', price: 22 },
  cores: { name: 'Sonde cores', short: 'Cores', price: 31 },
  brine: { name: 'Vesper brine', short: 'Brine', price: 18 },
  salvage: { name: 'Wreck salvage', short: 'Salvage', price: 26 },
  resin: { name: 'Spire resin', short: 'Resin', price: 24 },
  petals: { name: 'Garden petals', short: 'Petals', price: 16 },
  echoes: { name: 'Bottled echoes', short: 'Echoes', price: 38 },
};

// The eighteen listening grounds of the Reach.
export const SITES = [
  { id: 'aulos', name: 'Port Aulos', cls: 'harbour', x: 96, y: 648 },
  { id: 'vesper', name: 'Vesper Shoal', cls: 'shoal', x: 216, y: 528 },
  { id: 'cantor', name: 'Cantor Reef', cls: 'reef', x: 336, y: 606 },
  { id: 'threnody', name: 'Threnody Trench', cls: 'trench', x: 472, y: 664 },
  { id: 'miserere', name: 'Miserere Vent', cls: 'vent', x: 624, y: 692 },
  { id: 'antiphon', name: 'Antiphon Spire', cls: 'spire', x: 744, y: 624 },
  { id: 'litany', name: 'Litany Garden', cls: 'garden', x: 822, y: 496 },
  { id: 'responsory', name: 'Responsory Wreck', cls: 'wreck', x: 700, y: 428 },
  { id: 'gradual', name: 'Gradual Shoal', cls: 'shoal', x: 556, y: 524 },
  { id: 'sequence', name: 'Sequence Reef', cls: 'reef', x: 428, y: 442 },
  { id: 'offertory', name: 'Offertory Spire', cls: 'spire', x: 296, y: 352 },
  { id: 'kyrie', name: 'Kyrie Trench', cls: 'trench', x: 524, y: 330 },
  { id: 'gloria', name: 'Gloria Garden', cls: 'garden', x: 684, y: 258 },
  { id: 'sanctus', name: 'Sanctus Vent', cls: 'vent', x: 828, y: 330 },
  { id: 'agnus', name: 'Agnus Shoal', cls: 'shoal', x: 178, y: 302 },
  { id: 'credo', name: 'Credo Wreck', cls: 'wreck', x: 118, y: 444 },
  { id: 'introit', name: 'Port Introit', cls: 'harbour', x: 424, y: 176 },
  { id: 'throatedge', name: "Throat's Edge", cls: 'gate', x: 604, y: 148 },
];

export const SITE_BY_ID = Object.fromEntries(SITES.map((s) => [s.id, s]));

// Priced contracts on the rail. Each names its test in world.js.
export const CONTRACTS = [
  { id: 'hushedge', text: 'Sound the Hush edge by Day 20', price: 240 },
  { id: 'wreckchoir', text: 'Three bearings on the Wreck', price: 180 },
  { id: 'spireposts', text: 'Listener posts on both spires', price: 300 },
];

// The season and the silence.
export const SEASON_DAYS = 36;
export const HUSH_SPEED = 26; // chart px of silence-front advance per day
export const HUSH_START = -120; // front x at Day 0
export const CLARITY_GOAL = 70; // clarity % the RESONATE verb demands
export const REVEAL_UNCERTAINTY = 95; // uncertainty radius that reveals the Throat
