// CHOIRLIGHT — the renderer: a listening chart on a dark atlas sea.
//
// The chart IS the game: a deep-indigo sea tiled with eight hue plates,
// the Hush's hatched silence eating in from the west, listener posts
// ringing like struck bells, gold bearing rays converging on the
// Chorus's estimated heart, and the song itself drawn as a cluster of
// note glyphs inside its uncertainty ring. The right rail carries the
// branching priced decision, the chorus ledger, the verb panel, priced
// contracts, the priced hold, the discovery log and the save slots.
// Every label is a single tier at 20 px with a dark halo — nothing on
// the cover is smaller than 17 px at capture size.

import { SITES, SITE_BY_ID, CLASSES, GOODS, CONTRACTS, SEASON_DAYS, CLARITY_GOAL } from './config.js';
import { heartAt, hushFrontX, isDeaf, dayOf, holdValue, freshBearings } from './world.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Verdana, Geneva, sans-serif';

const CHART = { x: 24, y: 64, w: 872, h: 712 };
const RAIL = { x: 912, w: 344 };

// The eight atlas plates of the Reach: deep, saturated, hue-spread.
const PLATES = [
  { x: 24, y: 64, w: 300, h: 262, fill: '#2e2360' },
  { x: 330, y: 64, w: 304, h: 232, fill: '#0e444a' },
  { x: 640, y: 64, w: 256, h: 262, fill: '#173d63' },
  { x: 24, y: 332, w: 270, h: 222, fill: '#471d47' },
  { x: 300, y: 302, w: 334, h: 252, fill: '#1e2c5e' },
  { x: 640, y: 332, w: 256, h: 222, fill: '#5e3d12' },
  { x: 24, y: 560, w: 440, h: 216, fill: '#571f31' },
  { x: 470, y: 560, w: 426, h: 216, fill: '#14512f' },
];

const POST_INKS = ['#ffd166', '#6ee7ff', '#ff8fab', '#c39bff'];

// Label placement per site: side and nudge, tuned so no two labels and
// no label and glyph ever touch at cover state.
const LABELS = {
  aulos: { dx: 0, dy: -24, align: 'center' },
  vesper: { dx: 0, dy: 38, align: 'center' },
  cantor: { dx: 0, dy: 38, align: 'center' },
  threnody: { dx: 0, dy: 38, align: 'center' },
  miserere: { dx: 0, dy: 38, align: 'center' },
  antiphon: { dx: 0, dy: -24, align: 'center' },
  litany: { dx: 0, dy: 40, align: 'center' },
  responsory: { dx: 0, dy: -24, align: 'center' },
  gradual: { dx: 0, dy: -24, align: 'center' },
  sequence: { dx: 0, dy: -24, align: 'center' },
  offertory: { dx: 0, dy: -24, align: 'center' },
  kyrie: { dx: 0, dy: -24, align: 'center' },
  gloria: { dx: 0, dy: -24, align: 'center' },
  sanctus: { dx: -20, dy: 7, align: 'right' },
  agnus: { dx: 0, dy: -24, align: 'center' },
  credo: { dx: 0, dy: -24, align: 'center' },
  introit: { dx: 0, dy: -24, align: 'center' },
  throatedge: { dx: 0, dy: -24, align: 'center' },
};

const GLYPHS = {
  harbour: '⚓', shoal: '≋', reef: '✦', trench: '≣', vent: '♨',
  wreck: '✜', spire: '▲', garden: '❀', gate: '◎',
};

function haloText(ctx, text, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(5,7,16,0.92)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

function plainText(ctx, text, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

// Truncate a line to a measured width, ending with an ellipsis.
function fit(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 4 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}

// Word-wrap a line to a measured width; returns at most maxLines lines.
function wrap(ctx, text, maxW, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? line + ' ' + w : w;
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) return lines;
    } else line = next;
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

function card(ctx, x, y, w, h, fill, border) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

function pill(ctx, x, y, text, fill, ink) {
  ctx.font = `bold 17px ${SANS}`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 14, w, 28, 14);
  ctx.fill();
  plainText(ctx, text, x, y + 6, `bold 17px ${SANS}`, ink, 'center');
  return w;
}

// --- the sea ---------------------------------------------------------------

function drawSea(ctx, state) {
  ctx.fillStyle = '#101830';
  ctx.fillRect(CHART.x, CHART.y, CHART.w, CHART.h);
  for (const p of PLATES) ctx.fillStyle = p.fill, ctx.fillRect(p.x, p.y, p.w, p.h);
  // soundings: faint dotted depth grid
  ctx.fillStyle = 'rgba(220,230,255,0.16)';
  for (let gx = CHART.x + 44; gx < CHART.x + CHART.w - 20; gx += 54) {
    for (let gy = CHART.y + 40; gy < CHART.y + CHART.h - 16; gy += 54) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(240,235,210,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(CHART.x, CHART.y, CHART.w, CHART.h);
}

function drawHush(ctx, state) {
  const front = Math.min(hushFrontX(state), CHART.x + CHART.w);
  if (front <= CHART.x) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(CHART.x, CHART.y, front - CHART.x, CHART.h);
  ctx.clip();
  ctx.fillStyle = 'rgba(168,164,190,0.20)';
  ctx.fillRect(CHART.x, CHART.y, front - CHART.x, CHART.h);
  ctx.strokeStyle = 'rgba(205,200,225,0.22)';
  ctx.lineWidth = 2;
  for (let i = -CHART.h; i < front - CHART.x; i += 26) {
    ctx.beginPath();
    ctx.moveTo(CHART.x + i, CHART.y + CHART.h);
    ctx.lineTo(CHART.x + i + CHART.h, CHART.y);
    ctx.stroke();
  }
  ctx.restore();
  // the front edge, and its five-day forecast twin
  ctx.strokeStyle = '#d8d2ea';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(front, CHART.y);
  ctx.lineTo(front, CHART.y + CHART.h);
  ctx.stroke();
  const fx = Math.min(front + 130, CHART.x + CHART.w);
  ctx.strokeStyle = 'rgba(216,210,234,0.75)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.moveTo(fx, CHART.y);
  ctx.lineTo(fx, CHART.y + CHART.h);
  ctx.stroke();
  ctx.setLineDash([]);
  if (front > CHART.x + 90) {
    pill(ctx, front - 6, CHART.y + 34, 'THE HUSH', '#d8d2ea', '#241f3a');
  }
  if (fx < CHART.x + CHART.w - 30) {
    pill(ctx, fx, CHART.y + 34, 'D+5', '#3a3552', '#e8e2f5');
  }
}

function drawPosts(ctx, state) {
  let i = 0;
  for (const id of state.posts) {
    const site = SITE_BY_ID[id];
    if (!site) continue;
    const ink = POST_INKS[i % POST_INKS.length];
    i++;
    for (let r = 0; r < 3; r++) {
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.75 - r * 0.22;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(site.x, site.y, 18 + r * 15, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(site.x, site.y - 8);
    ctx.lineTo(site.x + 6, site.y);
    ctx.lineTo(site.x, site.y + 8);
    ctx.lineTo(site.x - 6, site.y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBearings(ctx, state) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(CHART.x, CHART.y, CHART.w, CHART.h);
  ctx.clip();
  const fresh = new Set(freshBearings(state).map((b) => b.siteId + '@' + b.day));
  for (const b of state.bearings) {
    const isFresh = fresh.has(b.siteId + '@' + b.day);
    ctx.strokeStyle = isFresh ? 'rgba(255,209,102,0.85)' : 'rgba(190,195,215,0.30)';
    ctx.lineWidth = isFresh ? 2.5 : 2;
    ctx.setLineDash(isFresh ? [10, 6] : [4, 7]);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x + Math.cos(b.angle) * 620, b.y + Math.sin(b.angle) * 620);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawCourse(ctx, state) {
  const course = state.displayCourse ?? (state.course ? {
    points: [[state.course.fromX, state.course.fromY], [state.course.toX, state.course.toY]],
    pills: [{ x: (state.course.fromX + state.course.toX) / 2, y: (state.course.fromY + state.course.toY) / 2 - 16, text: `${Math.ceil(Math.hypot(state.course.toX - state.course.fromX, state.course.toY - state.course.fromY) / 44)} FUEL` }],
  } : null);
  if (!course) return;
  ctx.strokeStyle = 'rgba(244,236,216,0.9)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  course.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
  for (const p of course.pills) pill(ctx, p.x, p.y, p.text, '#141b31', '#ffd166');
}

function drawChorus(ctx, state) {
  if (!state.estimate) return;
  const { x, y } = state.estimate;
  const unc = state.uncertainty ?? 120;
  ctx.fillStyle = 'rgba(255,233,168,0.07)';
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, unc, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,168,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, unc * (0.72 + state.pulse * 0.1), 0, Math.PI * 2);
  ctx.stroke();
  // the song itself: note glyphs clustered at the heart
  const notes = [[-30, 2], [-12, -14], [4, 4], [-16, 15]];
  const inks = ['#ffd166', '#6ee7ff', '#ff8fab', '#a5e88a'];
  notes.forEach(([dx, dy], i) => {
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.rotate(-0.3 + i * 0.18);
    ctx.fillStyle = inks[i];
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 5.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(5.4, -24, 3, 24);
    ctx.beginPath();
    ctx.moveTo(5.4, -24);
    ctx.quadraticCurveTo(16, -20, 14, -9);
    ctx.quadraticCurveTo(10, -14, 5.4, -13);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
  haloText(ctx, `THE CHORUS · CLARITY ${state.clarity}%`, x, y + unc + 30, `bold 20px ${SERIF}`, '#ffe9a8', 'center');
}

function drawSites(ctx, state) {
  for (const site of SITES) {
    const cls = CLASSES[site.cls];
    const charted = state.charted.has(site.id);
    const deaf = isDeaf(state, site);
    ctx.globalAlpha = deaf ? 0.45 : charted ? 1 : 0.62;
    ctx.fillStyle = '#0d1326';
    ctx.strokeStyle = cls.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(site.x, site.y, charted ? 14 : 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    plainText(ctx, GLYPHS[site.cls], site.x, site.y + 6, `${charted ? 17 : 14}px ${SERIF}`, deaf ? '#8b8fa8' : cls.ink, 'center');
    ctx.globalAlpha = 1;
    const L = LABELS[site.id];
    haloText(ctx, site.name, site.x + L.dx, site.y + L.dy, `bold 20px ${SERIF}`, deaf ? '#a9adc2' : '#f4ecd8', L.align);
  }
  if (state.throat) {
    const t = state.throat;
    ctx.strokeStyle = '#8ae6ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 17, 0, Math.PI * 2);
    ctx.stroke();
    plainText(ctx, '◎', t.x, t.y + 7, `20px ${SERIF}`, '#8ae6ff', 'center');
    haloText(ctx, 'THE THROAT', t.x, t.y - 28, `bold 20px ${SERIF}`, '#bdf1ff', 'center');
  }
}

function drawShip(ctx, state) {
  const { x, y } = state.ship;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 20 + state.pulse * 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f4ecd8';
  ctx.beginPath();
  ctx.moveTo(x + 13, y);
  ctx.lineTo(x - 9, y - 8);
  ctx.lineTo(x - 5, y);
  ctx.lineTo(x - 9, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 1, y - 3);
  ctx.lineTo(x - 1, y - 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(x - 1, y - 18, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawCompassScale(ctx) {
  const cx = CHART.x + CHART.w - 42, cy = CHART.y + 44;
  ctx.strokeStyle = 'rgba(244,236,216,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 19, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 14);
  ctx.lineTo(cx + 5, cy + 4);
  ctx.lineTo(cx - 5, cy + 4);
  ctx.closePath();
  ctx.fill();
  haloText(ctx, 'N', cx, cy - 26, `bold 17px ${SERIF}`, '#f4ecd8', 'center');
  const sx = CHART.x + 26, sy = CHART.y + CHART.h - 24;
  ctx.strokeStyle = '#f4ecd8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + 100, sy);
  ctx.stroke();
  haloText(ctx, '20 LEAGUES', sx + 50, sy - 10, `bold 17px ${SANS}`, '#f4ecd8', 'center');
}

// --- the rail ----------------------------------------------------------------

function drawHud(ctx, state) {
  ctx.fillStyle = '#0a0e1d';
  ctx.fillRect(0, 0, 1280, 52);
  ctx.fillStyle = '#ffd166';
  ctx.font = `bold 26px ${SERIF}`;
  ctx.fillText('CHOIRLIGHT', 24, 36);
  pill(ctx, 438, 27, `THE VESPER CHORUS · DAY ${dayOf(state)} OF ${SEASON_DAYS}`, '#232c4e', '#f4ecd8');
  const figs = [
    [`${state.cr}`, 'CR'],
    [`${Math.floor(state.fuel)}`, 'FUEL'],
    [`${Math.floor(state.hull)}`, 'HULL'],
    [`${state.clarity}%`, 'CLARITY'],
    [`${state.posts.size}`, 'POSTS'],
    [`${state.postKits}`, 'KITS'],
  ];
  let fx = 1256;
  ctx.textAlign = 'right';
  for (let i = figs.length - 1; i >= 0; i--) {
    const [v, label] = figs[i];
    ctx.font = `bold 21px ${SANS}`;
    ctx.fillStyle = label === 'CLARITY' ? '#ffe9a8' : '#f4ecd8';
    ctx.fillText(v, fx, 30);
    const w = ctx.measureText(v).width;
    ctx.font = `bold 17px ${SANS}`;
    ctx.fillStyle = '#9aa3c4';
    ctx.fillText(label, fx, 48);
    fx -= Math.max(w, ctx.measureText(label).width) + 30;
  }
  ctx.textAlign = 'left';
}

function drawFocal(ctx, state) {
  const x = RAIL.x, y = 64, w = RAIL.w;
  const ev = state.event;
  card(ctx, x, y, w, 256, '#2a1430', '#ff8fab');
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 40, [10, 10, 0, 0]);
  ctx.fill();
  plainText(ctx, ev ? ev.title : 'THE CHORUS DRIFTS', x + 14, y + 27, `bold 18px ${SERIF}`, '#2a0e1e');
  if (ev) {
    ctx.font = `17px ${SERIF}`;
    plainText(ctx, fit(ctx, ev.sub, w - 32), x + 16, y + 64, `17px ${SERIF}`, '#f4ecd8');
    ev.choices.forEach((c, i) => {
      const cy = y + 96 + i * 54;
      ctx.fillStyle = i % 2 ? 'rgba(255,143,171,0.10)' : 'rgba(255,209,102,0.10)';
      ctx.beginPath();
      ctx.roundRect(x + 10, cy - 26, w - 20, 52, 8);
      ctx.fill();
      ctx.font = `bold 17px ${SANS}`;
      plainText(ctx, fit(ctx, `${c.key} · ${c.label}`, w - 92), x + 18, cy - 6, `bold 17px ${SANS}`, '#f4ecd8');
      ctx.font = `bold 17px ${SANS}`;
      ctx.fillStyle = '#ffd166';
      ctx.textAlign = 'right';
      ctx.fillText(c.price, x + w - 18, cy - 6);
      ctx.textAlign = 'left';
      ctx.font = `17px ${SERIF}`;
      wrap(ctx, c.note, w - 36, 2).forEach((line, li) => {
        plainText(ctx, line, x + 18, cy + 12 + li * 17, `17px ${SERIF}`, '#cfc6e8');
      });
    });
  } else {
    const fresh = freshBearings(state).length;
    plainText(ctx, `Bearings fresh: ${fresh} · stale: ${state.bearings.length - fresh}`, x + 16, y + 66, `17px ${SERIF}`, '#f4ecd8');
    plainText(ctx, state.estimate ? `Uncertainty ${Math.round(state.uncertainty)} leagues` : 'Two bearings open the estimate', x + 16, y + 92, `17px ${SERIF}`, '#f4ecd8');
    plainText(ctx, state.throat ? 'The Throat is charted — RESONATE (G)' : `Resolve the Chorus at clarity ${CLARITY_GOAL}%`, x + 16, y + 118, `17px ${SERIF}`, '#ffe9a8');
    plainText(ctx, 'LISTEN wide, POST the spires,', x + 16, y + 152, `17px ${SERIF}`, '#cfc6e8');
    plainText(ctx, 'and never let the Hush take a ground', x + 16, y + 176, `17px ${SERIF}`, '#cfc6e8');
    plainText(ctx, 'you still need to hear from.', x + 16, y + 200, `17px ${SERIF}`, '#cfc6e8');
  }
}

function drawLedger(ctx, state) {
  const x = RAIL.x, y = 328, w = RAIL.w;
  card(ctx, x, y, w, 92, '#0f2a33', '#6ee7ff');
  plainText(ctx, 'CHORUS LEDGER', x + 16, y + 25, `bold 17px ${SANS}`, '#6ee7ff');
  const gardenDays = Math.max(0, Math.ceil((SITE_BY_ID.litany.x - hushFrontX(state)) / 26));
  const rows = [
    state.estimate ? `Estimate holds at ${Math.round(state.estimate.x)}, ${Math.round(state.estimate.y)} — moving` : 'No estimate yet — two bearings open one',
    `The Hush stands ${gardenDays} days from Litany Garden`,
    state.throat ? 'The Throat is on the chart' : 'Bearings converge east of Kyrie',
  ];
  ctx.font = `17px ${SERIF}`;
  rows.forEach((r, i) => plainText(ctx, fit(ctx, r, w - 32), x + 16, y + 47 + i * 18, `17px ${SERIF}`, '#e8e4d2'));
}

function drawVerbs(ctx, state) {
  const x = RAIL.x, y = 428, w = RAIL.w;
  card(ctx, x, y, w, 92, '#2c2210', '#ffd166');
  const site = SITE_BY_ID[state.atSite];
  plainText(ctx, site ? `ALONGSIDE — ${site.name.toUpperCase()}` : 'UNDER WAY', x + 16, y + 25, `bold 17px ${SANS}`, '#ffd166');
  const cls = site ? CLASSES[site.cls] : null;
  const rows = [
    `E · LISTEN — a bearing on the Chorus`,
    site && site.cls === 'harbour' ? 'F · DOCK — the register opens' : `J · POST — raise a listener · kits ${state.postKits}`,
    site && cls && cls.good ? `K · ${cls.verb} — work the ground` : state.throat && state.atSite === 'throat' ? 'G · RESONATE — resolve the Chorus' : 'Click a ground to sail there',
  ];
  ctx.font = `17px ${SANS}`;
  rows.forEach((r, i) => plainText(ctx, fit(ctx, r, w - 32), x + 16, y + 47 + i * 18, `17px ${SANS}`, '#e8e4d2'));
}

function drawContracts(ctx, state) {
  const x = RAIL.x, y = 528, w = RAIL.w;
  card(ctx, x, y, w, 96, '#152a10', '#a5e88a');
  plainText(ctx, 'CONTRACTS', x + 16, y + 25, `bold 17px ${SANS}`, '#a5e88a');
  CONTRACTS.forEach((c, i) => {
    const done = state.contractsDone.has(c.id);
    ctx.font = `17px ${SERIF}`;
    plainText(ctx, fit(ctx, `${done ? '✓' : '·'} ${c.text}`, w - 96), x + 16, y + 49 + i * 19, `17px ${SERIF}`, done ? '#a5e88a' : '#e8e4d2');
    ctx.font = `bold 17px ${SANS}`;
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'right';
    ctx.fillText(`${c.price} cr`, x + w - 16, y + 49 + i * 19);
    ctx.textAlign = 'left';
  });
}

function drawHoldLog(ctx, state) {
  const x = RAIL.x, y = 632, w = RAIL.w;
  card(ctx, x, y, w, 144, '#251238', '#c39bff');
  const goods = Object.entries(state.hold).map(([g, n]) => `${GOODS[g].short} ×${n}`).join(' · ');
  ctx.font = `bold 17px ${SANS}`;
  plainText(ctx, `HOLD — worth ${holdValue(state)} cr`, x + 16, y + 26, `bold 17px ${SANS}`, '#e8e4d2');
  ctx.font = `17px ${SERIF}`;
  plainText(ctx, fit(ctx, goods || 'The hold is empty', w - 32), x + 16, y + 48, `17px ${SERIF}`, '#ffe9a8');
  const lines = state.log.slice(-3);
  lines.forEach((l, i) => plainText(ctx, fit(ctx, l, w - 32), x + 16, y + 74 + i * 19, `17px ${SERIF}`, '#cfc6e8'));
  plainText(ctx, state.saves[1] || state.saves[2] || state.saves[3] ? 'Slots: F5 F6 F7 keep · F9 recalls' : 'Save slots F5 · F6 · F7 — untouched', x + 16, y + 136, `17px ${SANS}`, '#9aa3c4');
}

// --- overlays ------------------------------------------------------------------

function drawDock(ctx, state) {
  const site = SITE_BY_ID[state.atSite];
  const x = 190, y = 218, w = 560, h = 330;
  card(ctx, x, y, w, h, '#101830', '#ffd98a');
  plainText(ctx, `THE REGISTER — ${site ? site.name.toUpperCase() : ''}`, x + 24, y + 42, `bold 22px ${SERIF}`, '#ffd98a');
  const rows = [
    ['1', `Sell the hold`, `+${holdValue(state)} cr`],
    ['2', 'Fuel, ten measures', '3 cr'],
    ['3', 'Repair, ten plates', '2 cr'],
    ['4', 'A listener post kit', '25 cr'],
    ['F', 'Close the register', ''],
  ];
  rows.forEach(([k, label, price], i) => {
    const ry = y + 92 + i * 46;
    ctx.fillStyle = 'rgba(255,217,138,0.08)';
    ctx.beginPath();
    ctx.roundRect(x + 16, ry - 26, w - 32, 38, 8);
    ctx.fill();
    plainText(ctx, `${k} · ${label}`, x + 28, ry, `bold 18px ${SANS}`, '#f4ecd8');
    ctx.font = `bold 18px ${SANS}`;
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'right';
    ctx.fillText(price, x + w - 28, ry);
    ctx.textAlign = 'left';
  });
  plainText(ctx, `You hold ${state.cr} cr · fuel ${Math.floor(state.fuel)} · hull ${Math.floor(state.hull)} · kits ${state.postKits}`, x + 24, y + h - 18, `17px ${SANS}`, '#9aa3c4');
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(6,8,18,0.82)';
  ctx.fillRect(0, 0, 1280, 800);
  const won = state.phase === 'won';
  haloText(ctx, won ? 'THE CHORUS RESOLVES' : 'THE REACH FALLS SILENT', 640, 330, `bold 44px ${SERIF}`, won ? '#ffe9a8' : '#d8d2ea', 'center');
  haloText(ctx, won ? `Score ${state.score} — the song is a map at last.` : state.lostReason, 640, 382, `20px ${SERIF}`, '#f4ecd8', 'center');
  haloText(ctx, `Clarity ${state.clarity}% · posts ${state.posts.size} · day ${dayOf(state)} of ${SEASON_DAYS}`, 640, 424, `18px ${SANS}`, '#9aa3c4', 'center');
  haloText(ctx, 'R — sing again', 640, 478, `bold 20px ${SANS}`, '#ffd166', 'center');
}

export function render(ctx, state) {
  ctx.fillStyle = '#0b0f1e';
  ctx.fillRect(0, 0, 1280, 800);
  drawSea(ctx, state);
  drawHush(ctx, state);
  drawBearings(ctx, state);
  drawPosts(ctx, state);
  drawCourse(ctx, state);
  drawChorus(ctx, state);
  drawSites(ctx, state);
  drawShip(ctx, state);
  drawCompassScale(ctx);
  drawHud(ctx, state);
  drawFocal(ctx, state);
  drawLedger(ctx, state);
  drawVerbs(ctx, state);
  drawContracts(ctx, state);
  drawHoldLog(ctx, state);
  if (state.dockOpen) drawDock(ctx, state);
  if (state.phase !== 'play') drawEnd(ctx, state);
}
