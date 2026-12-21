// Game state for The Keeper's Last Watch: one room, a chain of locks,
// an inventory, and a cat who is not helping.
import { OBJECTIVES } from './config.js';

export function freshState() {
  return {
    startedAt: performance.now(),
    frozenAt: null,          // set by screenshot staging so frames are reproducible
    clicks: 0,
    hintsUsed: 0,
    catPets: 0,
    muted: false,
    inventory: [],           // item ids, in the order found
    selected: null,          // selected inventory item id
    panel: null,             // 'drawerKeypad' | 'safeDial' | 'doorKeypad' | 'note' | 'plaque' | 'painting'
    message: 'Rain hammers the glass. The door will not budge — padlock, keypad and chain.',
    flags: {
      coatSearched: false,
      lampLit: false,
      drawerOpen: false,
      cabinetOpen: false,
      winchOiled: false,
      crankFitted: false,
      shutterTurns: 0,
      shutterOpen: false,
      safeOpen: false,
      padlockOpen: false,
      doorKeypadOpen: false,
      chainOff: false,
      escaped: false,
    },
    drawerEntry: '',
    doorEntry: '',
    dialValue: 0,
    dialStep: 0,             // how many combination numbers are set
    shake: 0,                // panel shake timer after a wrong code
    flash: 0,                // lightning / success flash timer
    toast: null,             // { text, until }
  };
}

/** Which objective line the player should see, derived from progress flags. */
export function objectiveIndex(state) {
  const f = state.flags;
  if (f.escaped) return 8;
  if (f.safeOpen) return 7;
  if (f.shutterOpen) return 6;
  if (f.crankFitted || f.winchOiled) return 5;
  if (f.cabinetOpen) return 4;
  if (f.drawerOpen) return 3;
  if (f.lampLit) return 2;
  if (state.inventory.includes('matches')) return 1;
  return 0;
}

export function objectiveText(state) {
  return OBJECTIVES[objectiveIndex(state)];
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}

export function say(state, text) {
  state.message = text;
}

export function toast(state, text, now) {
  state.toast = { text, until: now + 2.6 };
}

export function elapsedSeconds(state, now) {
  const end = state.frozenAt ?? now;
  return Math.max(0, (end - state.startedAt) / 1000);
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** A gentle score: fast and hint-free is best, but escaping at all is the point. */
export function finalScore(state, now) {
  const base = 1000;
  const timePenalty = Math.min(500, Math.floor(elapsedSeconds(state, now) / 2));
  const hintPenalty = state.hintsUsed * 40;
  return Math.max(100, base - timePenalty - hintPenalty) + state.catPets * 5;
}
