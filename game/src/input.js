// CHOIRLIGHT — input: mouse sails, keys work the verbs.
//
// Clicking a charted or uncharted ground (or the Throat, once revealed)
// lays a course for it. Keys: E LISTEN · J POST · K WORK (the ground's
// own verb) · F DOCK at a harbour · G RESONATE at the Throat · 1/2/3
// answer an open decision (or work the register while docked) ·
// F5/F6/F7 keep a save slot, F9 recalls the last one kept · R restarts
// a finished season.

import { SITE_BY_ID } from './config.js';
import {
  sailTo, listen, plantPost, work, resonate,
  sellHold, buyFuel, buyRepair, buyPostKit,
  snapshot, restore,
} from './world.js';

export function siteAt(state, x, y) {
  let best = null;
  let bestD = 30;
  const spots = [...Object.values(SITE_BY_ID)];
  if (state.throat) spots.push({ id: 'throat', x: state.throat.x, y: state.throat.y });
  for (const s of spots) {
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < bestD) { bestD = d; best = s.id; }
  }
  return best;
}

export function bindInput(canvas, state, hooks) {
  canvas.addEventListener('mousedown', (ev) => {
    hooks.wake();
    if (state.phase !== 'play' || state.event) return;
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    const id = siteAt(state, x, y);
    if (id && !state.dockOpen) sailTo(state, id);
  });

  window.addEventListener('keydown', (ev) => {
    hooks.wake();
    const k = ev.key.toLowerCase();
    if (k === 'f5' || k === 'f6' || k === 'f7') {
      ev.preventDefault();
      const slot = Number(k[1]) - 4;
      state.saves[slot] = snapshot(state);
      hooks.note(`Slot ${slot} kept`);
      return;
    }
    if (k === 'f9') {
      ev.preventDefault();
      const slots = Object.keys(state.saves).sort();
      if (slots.length) {
        restore(state, state.saves[slots[slots.length - 1]]);
        hooks.note('Slot recalled');
      }
      return;
    }
    if (state.phase !== 'play') {
      if (k === 'r') hooks.restart();
      return;
    }
    if (state.event) {
      const choice = state.event.choices.find((c) => c.key === k);
      if (choice) hooks.choose(choice.fx);
      return;
    }
    if (state.dockOpen) {
      if (k === '1') sellHold(state);
      else if (k === '2') buyFuel(state);
      else if (k === '3') buyRepair(state);
      else if (k === '4') buyPostKit(state);
      else if (k === 'f') state.dockOpen = false;
      return;
    }
    if (k === 'e') listen(state);
    else if (k === 'j') plantPost(state);
    else if (k === 'k') work(state);
    else if (k === 'g') resonate(state);
    else if (k === 'f') {
      const site = SITE_BY_ID[state.atSite];
      if (site && site.cls === 'harbour') state.dockOpen = true;
    }
  });
}
