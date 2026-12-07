// CHOIRLIGHT — staged states for the maker's screenshots.
//
// Each shot builds a real game state (createGame, then the state an
// honest player could have reached by that day) and freezes it:
// ?shot=cover|flight|work|dock. Nothing here draws; it only arranges
// state, and main.js stops the clock for shot states.

import { createGame, triangulate } from './world.js';
import { EVENTS } from './events.js';

function base(seed, day) {
  const s = createGame(seed);
  s.dayFloat = day;
  s.log = [];
  return s;
}

function bearing(s, siteId, x, y, day, angleDeg) {
  s.bearings.push({ siteId, x, y, day, angle: (angleDeg * Math.PI) / 180, edge: false });
}

// The cover: Day 17, four posts ringing, five bearings flown (three
// fresh, two gone stale), the Chorus estimated east of Kyrie with its
// uncertainty ring drawn, a course laid for Gloria Garden, and the
// Hush decision frozen open on the rail.
function shotCover(seed) {
  const s = base(seed, 17);
  s.cr = 436;
  s.fuel = 44;
  s.hull = 94;
  s.postKits = 1;
  s.posts = new Set(['offertory', 'kyrie', 'gloria', 'cantor']);
  s.charted = new Set(['aulos', 'credo', 'vesper', 'agnus', 'offertory', 'introit', 'sequence', 'kyrie', 'gloria', 'gradual', 'cantor']);
  s.ship = { x: 556, y: 524 };
  s.atSite = 'gradual';
  s.hold = { coral: 2, resin: 1, cores: 1 };
  bearing(s, 'offertory', 296, 352, 10.2, -18);
  bearing(s, 'cantor', 336, 606, 10.8, -52);
  bearing(s, 'kyrie', 524, 330, 15.4, -44);
  bearing(s, 'gloria', 684, 258, 16.1, 174);
  bearing(s, 'sequence', 428, 442, 16.6, -46);
  triangulate(s);
  s.throat = null;
  s.estimate = { x: 588, y: 232 };
  s.uncertainty = 96;
  s.clarity = 71;
  s.displayCourse = {
    points: [[556, 524], [612, 392], [684, 258]],
    pills: [
      { x: 584, y: 448, text: '4 FUEL' },
      { x: 648, y: 316, text: '4 FUEL' },
    ],
  };
  s.event = EVENTS.hushGarden;
  s.eventsSeen = new Set(['hushGarden']);
  s.log = [
    'Day 15 — Bearing from Kyrie — clarity 58%',
    'Day 16 — Post raised at Gloria Garden',
    'Day 17 — The Chorus holds east of Kyrie',
    'Day 17 — The Hush closes on the Garden',
  ];
  return s;
}

// Under sail: Day 9, course laid from Port Aulos roads to Vesper Shoal,
// one bearing flown and the estimate not yet open.
function shotFlight(seed) {
  const s = base(seed, 9);
  s.cr = 318;
  s.fuel = 52;
  s.hull = 100;
  s.postKits = 2;
  s.charted = new Set(['aulos', 'credo']);
  s.ship = { x: 152, y: 588 };
  s.atSite = null;
  s.course = { to: 'vesper', fromX: 96, fromY: 648, toX: 216, toY: 528, daysTotal: 0.76, daysLeft: 0.34 };
  bearing(s, 'aulos', 96, 648, 8.2, -34);
  triangulate(s);
  s.log = [
    'Day 8 — Bearing from Port Aulos — clarity 8%',
    'Day 9 — Course laid for Vesper Shoal',
  ];
  return s;
}

// At work: Day 13 alongside Kyrie Trench, DREDGE running, two posts up
// and the estimate open with the Chorus ringed.
function shotWork(seed) {
  const s = base(seed, 13);
  s.cr = 372;
  s.fuel = 47;
  s.hull = 96;
  s.postKits = 1;
  s.posts = new Set(['offertory', 'introit']);
  s.charted = new Set(['aulos', 'agnus', 'offertory', 'introit', 'sequence', 'kyrie']);
  s.ship = { x: 524, y: 330 };
  s.atSite = 'kyrie';
  s.channel = { verb: 'DREDGE', siteId: 'kyrie', daysLeft: 0.2, daysTotal: 0.5 };
  s.hold = { cores: 2, shells: 1 };
  bearing(s, 'offertory', 296, 352, 11.5, -26);
  bearing(s, 'introit', 424, 176, 12.2, -2);
  bearing(s, 'sequence', 428, 442, 12.8, -40);
  triangulate(s);
  s.log = [
    'Day 12 — Bearing from Sequence Reef — clarity 52%',
    'Day 13 — Dredging the Kyrie Trench',
  ];
  return s;
}

// Docked: Day 6 at Port Aulos with the register open over the chart.
function shotDock(seed) {
  const s = base(seed, 6);
  s.cr = 355;
  s.fuel = 38;
  s.hull = 88;
  s.postKits = 2;
  s.charted = new Set(['aulos', 'credo']);
  s.ship = { x: 96, y: 648 };
  s.atSite = 'aulos';
  s.dockOpen = true;
  s.hold = { salvage: 2, shells: 1 };
  s.log = [
    'Day 5 — PRY at Credo Wreck — wreck salvage +2',
    'Day 6 — Alongside Port Aulos',
    'Day 6 — The register opens',
  ];
  return s;
}

export function shotState(name, seed) {
  switch (name) {
    case 'cover': return shotCover(seed);
    case 'flight': return shotFlight(seed);
    case 'work': return shotWork(seed);
    case 'dock': return shotDock(seed);
    default: return null;
  }
}
