// CHOIRLIGHT — the game loop: clock, rendering, idle autopilot.
//
// A requestAnimationFrame loop advances the world clock (a real second
// is a tenth of a day under sail), renders every frame, and — after six
// seconds without a hand on it — lets an attract autopilot sail the
// Aulos between grounds so a hosted page is never a still life. Shot
// states (?shot=…) freeze the clock: the maker's screenshots are exact.

import { createGame, update, applyChoice, sailTo } from './world.js';
import { SITES } from './config.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7);
const shotName = params.get('shot');

let state = shotName ? shotState(shotName, seed) : createGame(seed);
if (!state) state = createGame(seed);
const frozen = Boolean(shotName);

let lastTouch = performance.now();
let lastFrame = performance.now();
let autoTarget = null;

const hooks = {
  wake() { lastTouch = performance.now(); autoTarget = null; },
  note() { /* save notes ride the render loop's next frame */ },
  choose(fx) { applyChoice(state, fx); },
  restart() {
    state = createGame(seed);
    bind(state);
  },
};

function bind(s) {
  bindInput(canvas, s, hooks);
}
bind(state);

function autopilot(now) {
  if (frozen || state.phase !== 'play' || state.event || state.dockOpen) return;
  if (now - lastTouch < 6000) return;
  if (state.course) return;
  if (!autoTarget || state.atSite === autoTarget) {
    const uncharted = SITES.filter((s) => !state.charted.has(s.id) && s.id !== state.atSite);
    const pool = uncharted.length ? uncharted : SITES.filter((s) => s.id !== state.atSite);
    autoTarget = pool[Math.floor((now / 1000) % pool.length)].id;
    sailTo(state, autoTarget);
  }
}

function frame(now) {
  const dtReal = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!frozen) {
    const wasSailing = Boolean(state.course);
    update(state, dtReal * 0.1);
    // An arrival (or a decision opening) restarts the idle clock: the
    // autopilot never snatches the ship out from under a fresh landfall.
    if ((wasSailing && !state.course && state.atSite) || state.event) lastTouch = now;
    autopilot(now);
  }
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__game = {
  get state() { return state; },
  canvas,
};
