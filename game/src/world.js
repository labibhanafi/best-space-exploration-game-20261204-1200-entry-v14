// CHOIRLIGHT — the world: state, sailing, listening, triangulation.
//
// The Chorus is a singer nobody can see. Its heart drifts across the
// Reach on a seeded path; a LISTEN at any ground returns a bearing ray
// toward the heart, wrong by a seeded error that listener posts shrink.
// Three or more fresh bearings triangulate an estimate with an
// uncertainty radius; clarity is what the estimate is worth. When the
// uncertainty falls under the reveal line, the Throat — the place the
// song comes from — is charted, and RESONATE there at clarity 70 wins
// the season. Against all of it, the Hush: a silence front sweeping in
// from the west that leaves every ground it covers deaf.

import { createStream, nextFloat, between } from './random.js';
import {
  SITES, SITE_BY_ID, CLASSES, GOODS, CONTRACTS,
  SEASON_DAYS, HUSH_SPEED, HUSH_START, CLARITY_GOAL, REVEAL_UNCERTAINTY,
} from './config.js';
import { EVENTS } from './events.js';

export function heartAt(day) {
  // The heart's drift: a slow seeded Lissajous over the eastern Reach,
  // pure function of the day so bearings and renders always agree.
  const t = day / SEASON_DAYS;
  return {
    x: 618 + 118 * Math.sin(t * 4.1 + 0.7) + 40 * Math.sin(t * 9.3),
    y: 268 + 96 * Math.sin(t * 5.2 + 2.1) + 30 * Math.cos(t * 7.7),
  };
}

export function hushFrontX(state) {
  const effDay = Math.max(0, state.dayFloat - state.hushStall);
  return HUSH_START + HUSH_SPEED * effDay;
}

export function isDeaf(state, site) {
  if (state.gardenRinged && site.id === 'litany') return false;
  return site.x < hushFrontX(state);
}

export function createGame(seed) {
  const s = {
    seed,
    stream: createStream(seed * 7919 + 13),
    phase: 'play',
    lostReason: '',
    dayFloat: 1,
    cr: 300,
    fuel: 60,
    hull: 100,
    postKits: 2,
    posts: new Set(),
    bearings: [],
    charted: new Set(['aulos']),
    hold: {},
    log: ['Day 1 — The Aulos casts off; the Reach is singing'],
    ship: { x: SITE_BY_ID.aulos.x, y: SITE_BY_ID.aulos.y },
    atSite: 'aulos',
    course: null,
    channel: null,
    event: null,
    eventsSeen: new Set(),
    dockOpen: false,
    estimate: null,
    uncertainty: null,
    clarity: 0,
    throat: null,
    hushStall: 0,
    gardenRinged: false,
    gardenStripped: false,
    harmony: false,
    contractsDone: new Set(),
    contractsPaid: new Set(),
    saves: {},
    pulse: 0,
    score: 0,
  };
  return s;
}

export function dayOf(state) {
  return Math.floor(state.dayFloat);
}

function logLine(state, text) {
  state.log.push(`Day ${dayOf(state)} — ${text}`);
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

export function holdValue(state) {
  let v = 0;
  for (const [good, n] of Object.entries(state.hold)) v += GOODS[good].price * n;
  return v;
}

export function holdCount(state) {
  let v = 0;
  for (const n of Object.values(state.hold)) v += n;
  return v;
}

// --- triangulation -------------------------------------------------------

function rayIntersect(a, b) {
  // Closest point between two bearing rays (least squares on the pair).
  const d1 = { x: Math.cos(a.angle), y: Math.sin(a.angle) };
  const d2 = { x: Math.cos(b.angle), y: Math.sin(b.angle) };
  const w = { x: a.x - b.x, y: a.y - b.y };
  const A = d1.x * d1.x + d1.y * d1.y;
  const B = d1.x * d2.x + d1.y * d2.y;
  const C = d2.x * d2.x + d2.y * d2.y;
  const D = d1.x * w.x + d1.y * w.y;
  const E = d2.x * w.x + d2.y * w.y;
  const den = A * C - B * B;
  if (Math.abs(den) < 1e-6) return null;
  const t = (B * E - C * D) / den;
  return { x: a.x + d1.x * t, y: a.y + d1.y * t };
}

export function freshBearings(state) {
  return state.bearings.filter((b) => state.dayFloat - b.day <= 6);
}

export function triangulate(state) {
  const fresh = freshBearings(state);
  const postFactor = Math.max(0.55, 1 - 0.07 * state.posts.size - (state.harmony ? 0.07 : 0));
  if (fresh.length < 2) {
    state.estimate = null;
    state.uncertainty = null;
    state.clarity = fresh.length === 1 ? 8 : 0;
    return;
  }
  const points = [];
  for (let i = 0; i < fresh.length; i++) {
    for (let j = i + 1; j < fresh.length; j++) {
      const p = rayIntersect(fresh[i], fresh[j]);
      if (p && p.x > 0 && p.x < 920 && p.y > 40 && p.y < 800) points.push(p);
    }
  }
  if (!points.length) {
    state.estimate = null;
    state.uncertainty = null;
    state.clarity = 12;
    return;
  }
  const cx = points.reduce((v, p) => v + p.x, 0) / points.length;
  const cy = points.reduce((v, p) => v + p.y, 0) / points.length;
  let uncertainty;
  if (points.length === 1) {
    uncertainty = 132 * postFactor;
  } else {
    const spread = points.reduce((v, p) => v + Math.hypot(p.x - cx, p.y - cy), 0) / points.length;
    uncertainty = (24 + spread * 0.92) * postFactor;
  }
  state.estimate = { x: cx, y: cy };
  state.uncertainty = uncertainty;
  state.clarity = Math.max(0, Math.min(97, Math.round(97 * (1 - uncertainty / 470) + 2 * state.posts.size)));
  if (uncertainty <= REVEAL_UNCERTAINTY && !state.throat) {
    state.throat = { x: Math.round(cx), y: Math.round(cy) };
    logLine(state, 'The Throat is charted — sail there and RESONATE (G)');
  }
}

// --- time, season, endings ----------------------------------------------

function advance(state, days) {
  state.dayFloat += days;
  checkContracts(state);
  checkEndings(state);
  maybeEvent(state);
}

function checkEndings(state) {
  if (state.phase !== 'play') return;
  if (state.hull <= 0) {
    state.phase = 'lost';
    state.lostReason = 'The Aulos broke up on a reef inside the Hush.';
  } else if (state.dayFloat >= SEASON_DAYS) {
    state.phase = 'lost';
    state.lostReason = 'The Long Silence fell; the Chorus was never resolved.';
  } else if (!state.course && !state.dockOpen && state.atSite) {
    const site = SITE_BY_ID[state.atSite];
    if (site && site.cls !== 'harbour') {
      const ports = SITES.filter((p) => p.cls === 'harbour');
      const minFuel = Math.min(...ports.map((p) => Math.ceil(Math.hypot(p.x - site.x, p.y - site.y) / 44)));
      if (state.fuel < minFuel) {
        state.phase = 'lost';
        state.lostReason = 'Adrift: tanks too dry to reach any harbour.';
      }
    }
  }
}

function maybeEvent(state) {
  if (state.phase !== 'play' || state.event) return;
  if (!state.eventsSeen.has('hushGarden') && hushFrontX(state) >= 640) {
    state.event = EVENTS.hushGarden;
    state.eventsSeen.add('hushGarden');
  }
}

function checkContracts(state) {
  for (const c of CONTRACTS) {
    if (state.contractsDone.has(c.id) || state.contractsPaid.has(c.id)) continue;
    let done = false;
    if (c.id === 'hushedge') {
      done = state.bearings.some((b) => b.day <= 20 && b.edge === true);
    } else if (c.id === 'wreckchoir') {
      done = state.bearings.filter((b) => b.siteId === 'responsory').length >= 3;
    } else if (c.id === 'spireposts') {
      done = state.posts.has('offertory') && state.posts.has('antiphon');
    }
    if (done) {
      state.contractsDone.add(c.id);
      state.contractsPaid.add(c.id);
      state.cr += c.price;
      logLine(state, `Contract paid: ${c.text} (+${c.price} cr)`);
    }
  }
}

// --- verbs ----------------------------------------------------------------

export function sailTo(state, siteId) {
  if (state.phase !== 'play' || state.event || state.dockOpen) return false;
  const site = SITE_BY_ID[siteId] ?? (siteId === 'throat' ? { id: 'throat', name: 'The Throat', cls: 'gate', x: state.throat?.x, y: state.throat?.y } : null);
  if (!site || site.x == null) return false;
  const dist = Math.hypot(site.x - state.ship.x, site.y - state.ship.y);
  if (dist < 4) { state.atSite = site.id; return true; }
  const fuelCost = Math.ceil(dist / 44);
  if (state.fuel < fuelCost) { logLine(state, 'Not enough fuel for that leg'); return false; }
  const front = hushFrontX(state);
  const crossesHush = (state.ship.x - front) * (site.x - front) < 0;
  state.fuel -= fuelCost;
  state.course = {
    to: site.id, fromX: state.ship.x, fromY: state.ship.y,
    toX: site.x, toY: site.y,
    daysTotal: dist / 230, daysLeft: dist / 230,
  };
  state.atSite = null;
  state.channel = null;
  if (crossesHush) {
    state.hull -= 8;
    logLine(state, 'Through the Hush’s edge — the hull groans (−8)');
  }
  advance(state, dist / 230);
  // Arrival is staged by update() as the course clock runs out; for the
  // headless verbs the course completes in update ticks.
  return true;
}

export function update(state, dtDays) {
  if (state.phase !== 'play') return;
  state.pulse = (state.pulse + dtDays * 2.2) % 1;
  if (state.course) {
    const c = state.course;
    c.daysLeft -= dtDays;
    const t = 1 - Math.max(0, c.daysLeft) / c.daysTotal;
    state.ship.x = c.fromX + (c.toX - c.fromX) * t;
    state.ship.y = c.fromY + (c.toY - c.fromY) * t;
    if (c.daysLeft <= 0) {
      state.ship.x = c.toX;
      state.ship.y = c.toY;
      state.atSite = c.to;
      state.course = null;
      const site = SITE_BY_ID[c.to];
      if (site) {
        state.charted.add(site.id);
        logLine(state, `Alongside ${site.name}`);
        if (site.id === 'responsory' && state.bearings.length >= 2 && !state.eventsSeen.has('wreckVoice')) {
          state.event = EVENTS.wreckVoice;
          state.eventsSeen.add('wreckVoice');
        }
      } else if (c.to === 'throat') {
        logLine(state, 'Alongside the Throat — the song is deafening');
      }
    }
  }
  if (state.channel) {
    state.channel.daysLeft -= dtDays;
    if (state.channel.daysLeft <= 0) finishChannel(state);
  }
}

export function listen(state) {
  const site = SITE_BY_ID[state.atSite];
  if (!site || state.course || state.event || state.dockOpen) return false;
  if (isDeaf(state, site)) { logLine(state, `${site.name} is deaf — the Hush holds it`); return false; }
  const heart = heartAt(state.dayFloat);
  const nearPosts = [...state.posts].filter((id) => {
    const p = SITE_BY_ID[id];
    return Math.hypot(p.x - site.x, p.y - site.y) <= 300;
  }).length;
  const errDeg = between(state.stream, -1, 1) * 13 * Math.pow(0.78, nearPosts) * (state.harmony ? 0.85 : 1);
  const trueAngle = Math.atan2(heart.y - site.y, heart.x - site.x);
  const angle = trueAngle + (errDeg * Math.PI) / 180;
  const edge = site.x - hushFrontX(state) < 110;
  state.bearings.push({ siteId: site.id, x: site.x, y: site.y, day: state.dayFloat, angle, edge });
  advance(state, 0.4);
  triangulate(state);
  logLine(state, `Bearing from ${site.name} — clarity ${state.clarity}%`);
  checkContracts(state);
  return true;
}

export function plantPost(state) {
  const site = SITE_BY_ID[state.atSite];
  if (!site || state.course || state.event || state.dockOpen) return false;
  if (state.posts.has(site.id)) { logLine(state, 'A post already stands here'); return false; }
  if (state.postKits <= 0) { logLine(state, 'No post kits in the rack — buy at a harbour'); return false; }
  state.postKits -= 1;
  state.posts.add(site.id);
  advance(state, 0.3);
  triangulate(state);
  logLine(state, `Listener post raised at ${site.name}`);
  checkContracts(state);
  return true;
}

export function work(state) {
  const site = SITE_BY_ID[state.atSite];
  if (!site || state.course || state.event || state.dockOpen) return false;
  const cls = CLASSES[site.cls];
  if (!cls.good) return false;
  state.channel = { verb: cls.verb, siteId: site.id, daysLeft: 0.5, daysTotal: 0.5 };
  advance(state, 0.5);
  return true;
}

function finishChannel(state) {
  const ch = state.channel;
  state.channel = null;
  const site = SITE_BY_ID[ch.siteId];
  const good = CLASSES[site.cls].good;
  const n = nextFloat(state.stream) < 0.35 ? 2 : 1;
  state.hold[good] = (state.hold[good] ?? 0) + n;
  logLine(state, `${ch.verb} at ${site.name} — ${GOODS[good].name.toLowerCase()} +${n}`);
}

export function resonate(state) {
  if (state.atSite !== 'throat' || !state.throat) return false;
  if (state.clarity < CLARITY_GOAL) {
    logLine(state, `Clarity ${state.clarity}% — the Chorus slips away (need ${CLARITY_GOAL}%)`);
    return false;
  }
  state.phase = 'won';
  state.score = state.cr + state.clarity * 4 + state.hull * 2
    + Math.max(0, SEASON_DAYS - dayOf(state)) * 30 + state.posts.size * 15 + holdValue(state);
  return true;
}

// --- dock register ----------------------------------------------------------

export function sellHold(state) {
  const v = holdValue(state);
  if (v <= 0) return false;
  state.cr += v;
  state.hold = {};
  logLine(state, `Hold sold at the register (+${v} cr)`);
  return true;
}

export function buyFuel(state) {
  if (state.cr < 3 || state.fuel >= 120) return false;
  state.cr -= 3;
  state.fuel = Math.min(120, state.fuel + 10);
  return true;
}

export function buyRepair(state) {
  if (state.cr < 2 || state.hull >= 100) return false;
  state.cr -= 2;
  state.hull = Math.min(100, state.hull + 10);
  return true;
}

export function buyPostKit(state) {
  if (state.cr < 25 || state.postKits >= 4) return false;
  state.cr -= 25;
  state.postKits += 1;
  return true;
}

// --- event choices ------------------------------------------------------------

export function applyChoice(state, fx) {
  if (fx === 'ringGarden') {
    state.cr -= 60;
    state.gardenRinged = true;
    state.posts.add('litany');
    state.posts.add('antiphon');
    logLine(state, 'Posts rise at the Garden and the Spire — the Garden will keep its ears');
  } else if (fx === 'singBack') {
    state.hushStall += 3;
    logLine(state, 'The counter-hymn holds the Hush for 3 days');
  } else if (fx === 'stripGarden') {
    state.gardenStripped = true;
    state.hold.petals = (state.hold.petals ?? 0) + 6;
    state.cr += 120;
    logLine(state, 'The Garden is stripped bare (+120 cr, petals +6)');
  } else if (fx === 'recordHarmony') {
    state.harmony = true;
    advance(state, 1);
    logLine(state, 'The harmony is recorded — every bearing sharpens');
  } else if (fx === 'pryVoice') {
    state.cr -= 40;
    state.hold.salvage = (state.hold.salvage ?? 0) + 3;
    logLine(state, 'The voice-box comes free — salvage +3, and quiet');
  } else if (fx === 'leaveVoice') {
    logLine(state, 'The wreck keeps singing; the Chorus leans toward it');
  }
  state.event = null;
  triangulate(state);
  checkEndings(state);
}

// --- saves ----------------------------------------------------------------------

export function snapshot(state) {
  return JSON.stringify(state, (k, v) => {
    if (v instanceof Set) return { __set: [...v] };
    if (k === 'saves') return {};
    return v;
  });
}

export function restore(state, snap) {
  const data = JSON.parse(snap, (k, v) => {
    if (v && typeof v === 'object' && Array.isArray(v.__set)) return new Set(v.__set);
    return v;
  });
  const saves = state.saves;
  Object.assign(state, data);
  state.saves = saves;
  state.stream = createStream(0);
  state.stream.a = data.stream.a;
}
