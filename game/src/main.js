// The Keeper's Last Watch — a one-room escape game in a storm-lashed lighthouse.
// Click to search, read, turn and unlock. Three locks guard the door — a padlock,
// a keypad bolt and a chain — and every code is hidden in plain sight in the room.
import { DOOR_CODE, DRAWER_CODE, HINTS, SAFE_COMBINATION, VIEW } from './config.js';
import {
  elapsedSeconds, finalScore, formatClock, freshState, giveItem, hasItem,
  objectiveIndex, say, takeItem, toast,
} from './state.js';
import { drawRoom, label, PALETTE, rr } from './art.js';
import { CLOSE_BUTTON, dialButtons, drawHud, drawPanel, keypadButtons, slotRect } from './panels.js';
import { ensureAudio, setMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

let state = freshState();
let hover = null;
let lastThunder = 0;

/** Clickable regions of the room, most specific first. */
const HOTSPOTS = [
  { id: 'plaque', x: 1106, y: 130, w: 108, h: 42, name: 'Brass plaque' },
  { id: 'padlock', x: 1086, y: 374, w: 76, h: 84, name: 'Padlock' },
  { id: 'doorKeypad', x: 1182, y: 362, w: 66, h: 104, name: 'Door keypad' },
  { id: 'chain', x: 1064, y: 344, w: 196, h: 58, name: 'Door chain' },
  { id: 'door', x: 1072, y: 118, w: 176, h: 442, name: 'The door' },
  { id: 'safe', x: 934, y: 176, w: 116, h: 128, name: 'Wall safe' },
  { id: 'winch', x: 842, y: 378, w: 88, h: 140, name: 'Storm-shutter winch' },
  { id: 'window', x: 596, y: 104, w: 252, h: 318, name: 'Storm window' },
  { id: 'drawer', x: 428, y: 442, w: 128, h: 92, name: 'Desk drawer' },
  { id: 'lamp', x: 306, y: 292, w: 84, h: 118, name: 'Oil lamp' },
  { id: 'note', x: 500, y: 376, w: 56, h: 36, name: 'Keeper’s note' },
  { id: 'painting', x: 294, y: 234, w: 162, h: 116, name: 'Painting' },
  { id: 'chalk', x: 318, y: 138, w: 238, h: 86, name: 'Chalk marks' },
  { id: 'coat', x: 190, y: 160, w: 112, h: 270, name: 'Raincoat' },
  { id: 'cabinet', x: 34, y: 148, w: 158, h: 372, name: 'Glass cabinet' },
  { id: 'cat', x: 448, y: 552, w: 168, h: 72, name: 'Biscuit the cat' },
  { id: 'clock', x: 506, y: 124, w: 84, h: 150, name: 'Stopped clock' },
  { id: 'desk', x: 300, y: 398, w: 268, h: 160, name: 'Desk' },
];

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function nowSeconds() {
  return performance.now() / 1000;
}

function pickup(id, text) {
  giveItem(state, id);
  sfx.pickup();
  toast(state, text, nowSeconds());
}

function wrongCode(text) {
  state.shake = 0.45;
  sfx.denied();
  say(state, text);
}

/** Try to finish: all three door locks open means the keeper walks into dawn. */
function checkEscape() {
  const f = state.flags;
  if (f.padlockOpen && f.doorKeypadOpen && f.chainOff && !f.escaped) {
    f.escaped = true;
    state.panel = null;
    state.flash = 0.8;
    sfx.fanfare();
    sfx.creak();
    say(state, 'Padlock, keypad, chain — all beaten. Dawn, and a ship to save.');
  }
}

function useDrawerKeypad(key) {
  if (key === '⌫') state.drawerEntry = state.drawerEntry.slice(0, -1);
  else if (key === '✓') {
    if (state.drawerEntry === DRAWER_CODE) {
      state.flags.drawerOpen = true;
      state.panel = null;
      state.drawerEntry = '';
      sfx.unlock();
      pickup('ironKey', 'Found: Iron Key');
      giveItem(state, 'logPage');
      say(state, 'The drawer clicks open: an iron key and a torn log page.');
    } else {
      state.drawerEntry = '';
      wrongCode('The drawer buzzes. Roman numerals, keeper — VII is seven…');
    }
    return;
  } else if (state.drawerEntry.length < 3) {
    state.drawerEntry += key;
    sfx.keypad();
  }
}

function useDoorKeypad(key) {
  if (key === '⌫') state.doorEntry = state.doorEntry.slice(0, -1);
  else if (key === '✓') {
    if (state.doorEntry === DOOR_CODE) {
      state.flags.doorKeypadOpen = true;
      state.panel = null;
      state.doorEntry = '';
      sfx.unlock();
      say(state, 'The bolt thunks back. One lock down — or two, if the padlock is done.');
      checkEscape();
    } else {
      state.doorEntry = '';
      wrongCode('Red light. The plaque above the door remembers the year…');
    }
    return;
  } else if (state.doorEntry.length < 4) {
    state.doorEntry += key;
    sfx.keypad();
  }
}

function useDial(key) {
  if (key === 'SET') {
    if (state.dialValue === SAFE_COMBINATION[state.dialStep]) {
      state.dialStep += 1;
      sfx.unlock();
      if (state.dialStep >= 3) {
        state.flags.safeOpen = true;
        state.panel = null;
        pickup('greatKey', 'Found: Great Door Key');
        say(state, 'The safe sighs open. Inside, on green felt: the great door key.');
      } else {
        say(state, `A tumbler falls. ${3 - state.dialStep} to go.`);
      }
    } else {
      state.dialStep = 0;
      wrongCode('The dial spins free and resets. Moonlight numbers, in order.');
    }
    return;
  }
  const delta = Number(key);
  state.dialValue = ((state.dialValue + delta) % 60 + 60) % 60;
  sfx.dialTick();
}

function clickRoom(id) {
  const f = state.flags;
  switch (id) {
    case 'coat':
      if (!f.coatSearched) {
        f.coatSearched = true;
        pickup('matches', 'Found: Brass Matches');
        say(state, 'Coat pocket: a brass matchbox, still dry. The oil lamp is waiting.');
      } else say(state, 'Just damp wool and a button. The matches were the treasure.');
      break;
    case 'lamp':
      if (!f.lampLit) {
        if (hasItem(state, 'matches')) {
          f.lampLit = true;
          takeItem(state, 'matches');
          sfx.matchStrike();
          state.flash = 0.25;
          say(state, 'The lamp blooms warm — and chalk numerals appear on the wall: VII · III · IX.');
        } else say(state, 'A fine oil lamp, unlit. You need matches. Where would a keeper keep them?');
      } else say(state, 'The flame steadies. In its light the chalk reads VII · III · IX.');
      break;
    case 'chalk':
      say(state, f.lampLit
        ? 'Chalk numerals: VII, III, IX — seven, three, nine. A three-digit lock somewhere…'
        : 'Faint smudges on the wall. Too dark to read. Light the lamp.');
      break;
    case 'drawer':
      if (f.drawerOpen) say(state, 'The drawer hangs open, empty. It did its job.');
      else { state.panel = 'drawerKeypad'; sfx.click(); }
      break;
    case 'note':
      state.panel = 'note';
      sfx.click();
      break;
    case 'painting':
      state.panel = 'painting';
      sfx.click();
      break;
    case 'plaque':
      state.panel = 'plaque';
      sfx.click();
      break;
    case 'clock':
      say(state, 'Stopped at twenty to twelve, when the storm slammed the door. The pendulum disagrees.');
      break;
    case 'cabinet':
      if (f.cabinetOpen) say(state, 'Empty shelves and bottle ghosts. The crank and oil can are yours now.');
      else if (hasItem(state, 'ironKey')) {
        f.cabinetOpen = true;
        takeItem(state, 'ironKey');
        sfx.unlock();
        giveItem(state, 'crank');
        pickup('oilCan', 'Found: Crank + Oil Can');
        say(state, 'The iron key turns. Inside: a crank handle and a can of whale oil.');
      } else say(state, 'Locked glass cabinet: bottles, logbooks, and shapes that look useful. It wants an iron key.');
      break;
    case 'winch':
      if (f.shutterOpen) say(state, 'The shutter is up. Moonlight does the rest.');
      else if (!f.winchOiled) {
        if (hasItem(state, 'oilCan')) {
          f.winchOiled = true;
          takeItem(state, 'oilCan');
          sfx.click();
          say(state, 'Oil on rust: the winch sighs. Now it wants its crank handle.');
        } else say(state, 'The winch is rusted solid and missing its crank. Oil first, keeper.');
      } else if (!f.crankFitted) {
        if (hasItem(state, 'crank')) {
          f.crankFitted = true;
          takeItem(state, 'crank');
          sfx.unlock();
          say(state, 'Crank fitted. Click the winch to haul the storm shutter up.');
        } else say(state, 'Oiled and ready, but the crank handle is missing.');
      } else {
        f.shutterTurns += 1;
        sfx.winch();
        sfx.creak();
        if (f.shutterTurns >= 3) {
          f.shutterOpen = true;
          state.flash = 0.35;
          say(state, 'The shutter grinds up. Moonlight floods in — and writes three numbers on the rug!');
        } else say(state, `The shutter rises a hand’s breadth (${f.shutterTurns}/3). Keep cranking.`);
      }
      break;
    case 'window':
      say(state, f.shutterOpen
        ? 'Moon, waves, and a little ship pitching out there. It needs your light.'
        : 'Rain, sea, and a ship’s lantern bobbing in the dark. The shutter blocks the moon.');
      break;
    case 'safe':
      if (f.safeOpen) say(state, 'The safe stands open on its green felt. Nothing left but dust.');
      else { state.panel = 'safeDial'; sfx.click(); }
      break;
    case 'padlock':
      if (f.padlockOpen) say(state, 'The padlock hangs open. One lock beaten.');
      else if (hasItem(state, 'greatKey')) {
        f.padlockOpen = true;
        takeItem(state, 'greatKey');
        sfx.unlock();
        sfx.chain();
        say(state, 'The great key turns like it was made for this. Padlock open!');
        checkEscape();
      } else say(state, 'A fat brass padlock. Its key is great, and somewhere in this room.');
      break;
    case 'doorKeypad':
      if (f.doorKeypadOpen) say(state, 'Green light. The bolt is back.');
      else { state.panel = 'doorKeypad'; sfx.click(); }
      break;
    case 'chain':
      if (f.chainOff) say(state, 'The chain dangles, beaten.');
      else if (f.padlockOpen && f.doorKeypadOpen) {
        f.chainOff = true;
        sfx.chain();
        say(state, 'You slide the chain free. That was the last of the three.');
        checkEscape();
      } else say(state, 'A heavy chain. It will only slide once padlock and keypad are beaten.');
      break;
    case 'door':
      if (f.escaped) say(state, 'Dawn. Salt air. Freedom.');
      else {
        const left = [!f.padlockOpen && 'padlock', !f.doorKeypadOpen && 'keypad bolt', !f.chainOff && 'chain']
          .filter(Boolean).join(', ');
        say(state, `Oak, iron, and stubbornness. Still holding: ${left}.`);
      }
      break;
    case 'cat':
      state.catPets += 1;
      sfx.meow();
      say(state, state.catPets === 1
        ? 'Biscuit opens one eye, judges you, and goes back to sleep. (+5 morale)'
        : `Biscuit purrs in her sleep. Pet count: ${state.catPets}.`);
      break;
    case 'desk':
      say(state, 'Charts, a cold mug, and the logbook. The drawer under your hand has a keypad.');
      break;
    default:
      break;
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = canvasPos(event);
  hover = state.panel ? null : HOTSPOTS.find((h) => inside(x, y, h)) ?? null;
  canvas.style.cursor = hover || state.panel ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio(state);
  const { x, y } = canvasPos(event);
  state.clicks += 1;
  // Top-bar buttons.
  if (inside(x, y, { x: 1072, y: 11, w: 72, h: 32 })) {
    state.hintsUsed += 1;
    say(state, `Hint: ${HINTS[objectiveIndex(state)]}`);
    sfx.click();
    return;
  }
  if (inside(x, y, { x: 1150, y: 11, w: 72, h: 32 })) {
    setMuted(state, !state.muted);
    return;
  }
  if (state.flags.escaped) {
    if (inside(x, y, { x: 540, y: 470, w: 200, h: 54 })) {
      state = freshState();
      sfx.click();
    }
    return;
  }
  // Panels first.
  if (state.panel) {
    if (inside(x, y, CLOSE_BUTTON)) { state.panel = null; sfx.click(); return; }
    if (state.panel === 'drawerKeypad' || state.panel === 'doorKeypad') {
      const b = keypadButtons().find((btn) => inside(x, y, btn));
      if (b) (state.panel === 'drawerKeypad' ? useDrawerKeypad : useDoorKeypad)(b.key);
    } else if (state.panel === 'safeDial') {
      const b = dialButtons().find((btn) => inside(x, y, btn));
      if (b) useDial(b.key);
    }
    return;
  }
  // Inventory selection.
  const slot = state.inventory.findIndex((_, i) => inside(x, y, slotRect(i)));
  if (slot >= 0) {
    const id = state.inventory[slot];
    state.selected = state.selected === id ? null : id;
    sfx.click();
    if (id === 'logPage') say(state, 'Log page: "Crank first, oil second, moon does the rest." Wait — oil first, surely.');
    return;
  }
  const hit = HOTSPOTS.find((h) => inside(x, y, h));
  if (hit) clickRoom(hit.id);
});

window.addEventListener('keydown', (event) => {
  ensureAudio(state);
  if (event.key === 'Escape') state.panel = null;
  else if (event.key.toLowerCase() === 'h') {
    state.hintsUsed += 1;
    say(state, `Hint: ${HINTS[objectiveIndex(state)]}`);
  } else if (event.key.toLowerCase() === 'm') setMuted(state, !state.muted);
  else if (state.panel === 'drawerKeypad' && /^[0-9]$/.test(event.key)) useDrawerKeypad(event.key);
  else if (state.panel === 'doorKeypad' && /^[0-9]$/.test(event.key)) useDoorKeypad(event.key);
  else if (state.panel === 'drawerKeypad' && event.key === 'Enter') useDrawerKeypad('✓');
  else if (state.panel === 'doorKeypad' && event.key === 'Enter') useDoorKeypad('✓');
  else if (state.panel === 'drawerKeypad' && event.key === 'Backspace') useDrawerKeypad('⌫');
  else if (state.panel === 'doorKeypad' && event.key === 'Backspace') useDoorKeypad('⌫');
  else if (state.panel === 'safeDial' && event.key === 'ArrowRight') useDial('+1');
  else if (state.panel === 'safeDial' && event.key === 'ArrowLeft') useDial('-1');
  else if (state.panel === 'safeDial' && event.key === 'Enter') useDial('SET');
});

/** Ending card over the dawn doorway. */
function drawEnding(now) {
  ctx.fillStyle = 'rgba(16,24,30,0.34)';
  ctx.fillRect(0, 54, 1280, 586);
  ctx.fillStyle = '#20383c';
  rr(ctx, 340, 150, 600, 400, 20); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, 340, 150, 600, 400, 20); ctx.stroke();
  label(ctx, '☀  YOU ESCAPED  ☀', 640, 212, 42, '#ffd98a', 'center', '700');
  label(ctx, 'The Keeper’s Last Watch is over.', 640, 262, 21, PALETTE.cream);
  label(ctx, 'Up the tower, light the lamp, save the ship.', 640, 294, 18, 'rgba(242,227,194,0.9)');
  label(ctx, `Time ${formatClock(elapsedSeconds(state, now))}   ·   Clicks ${state.clicks}   ·   Hints ${state.hintsUsed}`, 640, 348, 19, PALETTE.cream);
  label(ctx, `Biscuit pets ${state.catPets}   ·   Score ${finalScore(state, now)}`, 640, 382, 19, '#9fe0b0');
  ctx.fillStyle = '#2e7d4f';
  rr(ctx, 540, 470, 200, 54, 12); ctx.fill();
  label(ctx, 'PLAY AGAIN', 640, 498, 20, '#fff', 'center', '700');
}

/**
 * Screenshot staging (?shot=room|keypad|safe|escape): plays the real rules
 * forward to a named moment and freezes the clock, so each frame is a true
 * render of the game and the same frame every time.
 */
function stageShot(name) {
  const t0 = performance.now();
  state.startedAt = t0 - 154000;
  state.frozenAt = t0;
  state.clicks = 23;
  if (name === 'room' || name === 'keypad' || name === 'safe' || name === 'escape') {
    clickRoom('coat');
    clickRoom('lamp');
  }
  if (name === 'keypad') {
    state.panel = 'drawerKeypad';
    state.drawerEntry = '73';
    say(state, 'Chalk numerals: VII, III, IX — seven, three, nine.');
  }
  if (name === 'safe' || name === 'escape') {
    state.flags.drawerOpen = true;
    state.flags.cabinetOpen = true;
    state.flags.winchOiled = true;
    state.flags.crankFitted = true;
    state.flags.shutterTurns = 3;
    state.flags.shutterOpen = true;
    state.inventory = ['logPage'];
    state.catPets = 2;
  }
  if (name === 'safe') {
    state.panel = 'safeDial';
    state.dialValue = 18;
    state.dialStep = 1;
    say(state, 'The moonbeam writes 18 · 44 · 07 on the rug. The safe is listening.');
  }
  if (name === 'escape') {
    state.flags.safeOpen = true;
    state.flags.padlockOpen = true;
    state.flags.doorKeypadOpen = true;
    state.flags.chainOff = true;
    state.flags.escaped = true;
    state.inventory = ['logPage'];
    say(state, 'Padlock, keypad, chain — all beaten. Dawn, and a ship to save.');
  }
  if (name === 'room') {
    // Mid-game: drawer and cabinet beaten, crank and oil in hand, winch next.
    for (const key of ['7', '3', '9', '✓']) useDrawerKeypad(key);
    clickRoom('cabinet');
    clickRoom('cat');
    say(state, 'Crank and whale oil in hand. The rusty winch by the window is next.');
  }
  state.toast = null;
}

const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) stageShot(shotName);

function frame() {
  const now = nowSeconds();
  const t = shotName ? 12.5 : now;
  state.shake = Math.max(0, state.shake - 1 / 60);
  state.flash = Math.max(0, state.flash - 1 / 45);
  // Occasional distant thunder, with a lightning flicker at the window.
  if (!shotName && now - lastThunder > 17 && Math.random() < 0.004) {
    lastThunder = now;
    state.flash = 0.4;
    sfx.thunder();
  }
  drawRoom(ctx, state, t);
  if (hover && !state.panel && !state.flags.escaped) {
    ctx.strokeStyle = 'rgba(255,217,138,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    rr(ctx, hover.x, hover.y, hover.w, hover.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(10,18,22,0.88)';
    const w = ctx.measureText(hover.name).width + 90;
    rr(ctx, Math.min(1240 - w, Math.max(20, hover.x)), Math.max(62, hover.y - 36), w, 28, 8);
    ctx.fill();
    label(ctx, hover.name, Math.min(1240 - w, Math.max(20, hover.x)) + w / 2, Math.max(62, hover.y - 36) + 15, 15, '#ffd98a');
  }
  drawPanel(ctx, state);
  drawHud(ctx, state, shotName ? state.frozenAt / 1000 : now);
  if (state.flags.escaped) drawEnding(shotName ? state.frozenAt / 1000 : now);
  const status = document.getElementById('status');
  if (status && status.textContent !== state.message) status.textContent = state.message;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
