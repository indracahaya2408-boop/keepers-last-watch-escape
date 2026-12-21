// Close-up panels and HUD for The Keeper's Last Watch: the drawer keypad,
// the safe dial, the door keypad, readable notes, inventory and objectives.
import { ITEMS, PLAQUE_YEAR } from './config.js';
import { elapsedSeconds, formatClock, objectiveText } from './state.js';
import { PALETTE, circle, label, rr } from './art.js';

export const PANEL = { x: 390, y: 84, w: 500, h: 508 };
export const CLOSE_BUTTON = { x: PANEL.x + PANEL.w - 52, y: PANEL.y + 14, w: 38, h: 38 };

/** Button rectangles for a numeric keypad panel, shared by drawing and hit-testing. */
export function keypadButtons() {
  const buttons = [];
  const startX = PANEL.x + 144, startY = PANEL.y + 192, size = 64, gap = 10;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'];
  keys.forEach((key, i) => {
    buttons.push({
      key,
      x: startX + (i % 3) * (size + gap),
      y: startY + Math.floor(i / 3) * (size + gap),
      w: size, h: size,
    });
  });
  return buttons;
}

/** Buttons for the safe-dial panel: nudge the dial, or SET the current number. */
export function dialButtons() {
  const cy = PANEL.y + 268;
  return [
    { key: '-10', x: PANEL.x + 52, y: cy - 30, w: 64, h: 60 },
    { key: '-1', x: PANEL.x + 128, y: cy - 30, w: 56, h: 60 },
    { key: '+1', x: PANEL.x + PANEL.w - 184, y: cy - 30, w: 56, h: 60 },
    { key: '+10', x: PANEL.x + PANEL.w - 116, y: cy - 30, w: 64, h: 60 },
    { key: 'SET', x: PANEL.x + PANEL.w / 2 - 62, y: PANEL.y + 428, w: 124, h: 56 },
  ];
}

function panelShell(ctx, state, title, subtitle) {
  ctx.fillStyle = 'rgba(6,12,16,0.62)';
  ctx.fillRect(0, 54, 1280, 586);
  const shakeX = state.shake > 0 ? Math.sin(state.shake * 55) * 7 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  ctx.fillStyle = '#20383c';
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.stroke();
  label(ctx, title, PANEL.x + PANEL.w / 2, PANEL.y + 44, 30, PALETTE.cream, 'center', '700');
  label(ctx, subtitle, PANEL.x + PANEL.w / 2, PANEL.y + 80, 16, 'rgba(242,227,194,0.8)');
  // Close button.
  ctx.fillStyle = PALETTE.red;
  rr(ctx, CLOSE_BUTTON.x, CLOSE_BUTTON.y, CLOSE_BUTTON.w, CLOSE_BUTTON.h, 9); ctx.fill();
  label(ctx, '✕', CLOSE_BUTTON.x + 19, CLOSE_BUTTON.y + 20, 19, '#fff');
  return shakeX;
}

function drawKeypadPanel(ctx, state, which) {
  const isDrawer = which === 'drawer';
  const entry = isDrawer ? state.drawerEntry : state.doorEntry;
  const digits = isDrawer ? 3 : 4;
  panelShell(
    ctx, state,
    isDrawer ? 'Desk Drawer Keypad' : 'Door Keypad Bolt',
    isDrawer ? 'Three digits. The lamplight showed chalk on the wall…'
      : 'Four digits. Keepers love a year worth remembering.',
  );
  // Display.
  ctx.fillStyle = '#10181c';
  rr(ctx, PANEL.x + 130, PANEL.y + 112, 240, 58, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, PANEL.x + 130, PANEL.y + 112, 240, 58, 10); ctx.stroke();
  const shown = entry.padEnd(digits, '·').split('').join(' ');
  label(ctx, shown, PANEL.x + PANEL.w / 2, PANEL.y + 142, 38, '#9fe0b0', 'center', '700');
  for (const b of keypadButtons()) {
    const isEnter = b.key === '✓';
    ctx.fillStyle = isEnter ? '#2e7d4f' : '#2c4a4e';
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.55)';
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    label(ctx, b.key, b.x + b.w / 2, b.y + b.h / 2 + 2, 30, PALETTE.cream, 'center', '700');
  }
  ctx.restore();
}

function drawSafePanel(ctx, state) {
  panelShell(ctx, state, 'Wall Safe Dial', 'Three numbers, in order. The moon wrote them on the rug.');
  const cx = PANEL.x + PANEL.w / 2, cy = PANEL.y + 268;
  // Progress pips.
  for (let i = 0; i < 3; i += 1) {
    circle(ctx, cx - 44 + i * 44, PANEL.y + 122, 13, i < state.dialStep ? '#57d977' : '#3c4a4e');
    label(ctx, String(i + 1), cx - 44 + i * 44, PANEL.y + 123, 14, i < state.dialStep ? '#0d2416' : PALETTE.cream, 'center', '700');
  }
  // The dial itself.
  circle(ctx, cx, cy, 92, PALETTE.brassDark);
  circle(ctx, cx, cy, 80, '#e9e2cc');
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = major ? 3 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * (major ? 62 : 68), cy - Math.cos(a) * (major ? 62 : 68));
    ctx.lineTo(cx + Math.sin(a) * 76, cy - Math.cos(a) * 76);
    ctx.stroke();
    if (i % 10 === 0) {
      label(ctx, String(i), cx + Math.sin(a) * 48, cy - Math.cos(a) * 48, 15, PALETTE.ink, 'center', '700');
    }
  }
  const needle = (state.dialValue / 60) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.red;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(needle) * 68, cy - Math.cos(needle) * 68); ctx.stroke();
  circle(ctx, cx, cy, 13, PALETTE.brassDark);
  ctx.fillStyle = '#10181c';
  rr(ctx, cx - 44, cy + 104, 88, 40, 9); ctx.fill();
  label(ctx, String(state.dialValue).padStart(2, '0'), cx, cy + 125, 26, '#9fe0b0', 'center', '700');
  for (const b of dialButtons()) {
    ctx.fillStyle = b.key === 'SET' ? '#2e7d4f' : '#2c4a4e';
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.55)';
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    label(ctx, b.key, b.x + b.w / 2, b.y + b.h / 2 + 1, b.key === 'SET' ? 24 : 21, PALETTE.cream, 'center', '700');
  }
  ctx.restore();
}

function drawNotePanel(ctx, state) {
  panelShell(ctx, state, 'The Keeper’s Note', 'Pinned under the logbook, in a hurried hand.');
  ctx.fillStyle = '#f2e6c8';
  rr(ctx, PANEL.x + 70, PANEL.y + 120, PANEL.w - 140, 280, 6); ctx.fill();
  const lines = [
    'Storm coming. Door locks itself,',
    'the stubborn old thing.',
    '',
    'Matches in my coat. Lamp first —',
    'the chalk only shows in warm light.',
    '',
    'Drawer, cabinet, winch, safe.',
    'Then padlock, keypad, chain.',
    '',
    'Feed Biscuit. — E.',
  ];
  lines.forEach((line, i) => {
    label(ctx, line, PANEL.x + PANEL.w / 2, PANEL.y + 152 + i * 26, 19, '#4a3826');
  });
  ctx.restore();
}

function drawPlaquePanel(ctx, state) {
  panelShell(ctx, state, 'Brass Plaque', 'Above the door, polished by a hundred thumbs.');
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, PANEL.x + 80, PANEL.y + 150, PANEL.w - 160, 130, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, PANEL.x + 92, PANEL.y + 162, PANEL.w - 184, 106, 9); ctx.stroke();
  label(ctx, 'THE LIGHT FIRST BURNED', PANEL.x + PANEL.w / 2, PANEL.y + 196, 19, '#4a3410', 'center', '700');
  label(ctx, PLAQUE_YEAR, PANEL.x + PANEL.w / 2, PANEL.y + 242, 52, '#4a3410', 'center', '700');
  label(ctx, 'Some locks just want to be remembered.', PANEL.x + PANEL.w / 2, PANEL.y + 330, 17, 'rgba(242,227,194,0.9)');
  ctx.restore();
}

function drawPaintingPanel(ctx, state) {
  panelShell(ctx, state, 'The Light, in Summer', 'Painted by the keeper before last. Calmer seas.');
  label(ctx, 'No code hides here — only the reason', PANEL.x + PANEL.w / 2, PANEL.y + 210, 20, PALETTE.cream);
  label(ctx, 'you have to get out and light it.', PANEL.x + PANEL.w / 2, PANEL.y + 244, 20, PALETTE.cream);
  label(ctx, 'A ship is waiting on your lamp.', PANEL.x + PANEL.w / 2, PANEL.y + 300, 17, 'rgba(242,227,194,0.85)');
  ctx.restore();
}

/** Draw whichever close-up panel is open, if any. */
export function drawPanel(ctx, state) {
  if (!state.panel) return;
  if (state.panel === 'drawerKeypad') drawKeypadPanel(ctx, state, 'drawer');
  else if (state.panel === 'doorKeypad') drawKeypadPanel(ctx, state, 'door');
  else if (state.panel === 'safeDial') drawSafePanel(ctx, state);
  else if (state.panel === 'note') drawNotePanel(ctx, state);
  else if (state.panel === 'plaque') drawPlaquePanel(ctx, state);
  else if (state.panel === 'painting') drawPaintingPanel(ctx, state);
}

/** Small vector icons for inventory items, drawn centred at (x, y). */
export function drawItemIcon(ctx, icon, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (icon === 'matches') {
    ctx.fillStyle = '#b33a2e';
    rr(ctx, -16, -10, 32, 22, 3); ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(-16, -2, 32, 6);
    for (let i = -1; i <= 1; i += 1) {
      ctx.strokeStyle = '#d9b878';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(i * 8, -10); ctx.lineTo(i * 9, -22); ctx.stroke();
      circle(ctx, i * 9, -23, 3.4, '#7a2e28');
    }
  } else if (icon === 'ironKey' || icon === 'greatKey') {
    const big = icon === 'greatKey';
    ctx.strokeStyle = big ? PALETTE.brass : '#9aa2a8';
    ctx.lineWidth = big ? 7 : 5;
    ctx.beginPath(); ctx.arc(-12, 0, big ? 12 : 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(big ? 26 : 20, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(big ? 18 : 14, 0); ctx.lineTo(big ? 18 : 14, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(big ? 26 : 20, 0); ctx.lineTo(big ? 26 : 20, 13); ctx.stroke();
  } else if (icon === 'logPage') {
    ctx.fillStyle = '#f2e6c8';
    ctx.save(); ctx.rotate(-0.1);
    ctx.fillRect(-15, -20, 30, 40);
    ctx.strokeStyle = 'rgba(74,56,38,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath(); ctx.moveTo(-10, -12 + i * 8); ctx.lineTo(10, -12 + i * 8); ctx.stroke();
    }
    ctx.restore();
  } else if (icon === 'crank') {
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-18, 14); ctx.lineTo(2, -6); ctx.lineTo(16, -6); ctx.stroke();
    circle(ctx, -18, 14, 7, PALETTE.woodLight);
    circle(ctx, 18, -6, 6, PALETTE.ink);
  } else if (icon === 'oilCan') {
    ctx.fillStyle = '#7a8a8e';
    rr(ctx, -13, -6, 26, 26, 5); ctx.fill();
    ctx.strokeStyle = '#7a8a8e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(22, -22); ctx.stroke();
    circle(ctx, 23, -23, 3.5, PALETTE.brass);
    label(ctx, 'oil', 0, 8, 11, PALETTE.cream);
  }
  ctx.restore();
}

export const INVENTORY_Y = 640;
export const SLOT = { w: 118, h: 68, gap: 10, x: 150 };

/** Inventory slot rectangle for index i, shared by drawing and hit-testing. */
export function slotRect(i) {
  return { x: SLOT.x + i * (SLOT.w + SLOT.gap), y: INVENTORY_Y + 6, w: SLOT.w, h: SLOT.h };
}

export function drawHud(ctx, state, now) {
  // Top bar: title, objective, clock, buttons.
  ctx.fillStyle = '#101e22';
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 54, 1280, 3);
  label(ctx, '⚓ THE KEEPER’S LAST WATCH', 18, 28, 19, PALETTE.cream, 'left', '700');
  label(ctx, objectiveText(state), 640, 28, 17, '#ffd98a');
  label(ctx, `⏱ ${formatClock(elapsedSeconds(state, now))}`, 1032, 28, 17, PALETTE.cream);
  for (const [text, x] of [['HINT', 1108], [state.muted ? 'SOUND OFF' : 'SOUND ON', 1186]]) {
    ctx.fillStyle = '#24444a';
    rr(ctx, x - 36, 11, 72, 32, 8); ctx.fill();
    label(ctx, text, x, 28, 12.5, PALETTE.cream, 'center', '700');
  }
  // Message line above the inventory.
  ctx.fillStyle = 'rgba(10,18,22,0.82)';
  rr(ctx, 150, 604, 980, 32, 9); ctx.fill();
  label(ctx, state.message, 640, 621, 16.5, PALETTE.cream);
  // Inventory bar.
  ctx.fillStyle = '#101e22';
  ctx.fillRect(0, INVENTORY_Y, 1280, 80);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, INVENTORY_Y, 1280, 3);
  label(ctx, 'INVENTORY', 74, INVENTORY_Y + 40, 14, 'rgba(242,227,194,0.8)', 'center', '700');
  if (state.inventory.length === 0) {
    label(ctx, 'empty pockets — click things in the room to search them', 640, INVENTORY_Y + 40, 15, 'rgba(242,227,194,0.55)');
  }
  state.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3d5a3a' : '#1d3238';
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#9fe0b0' : 'rgba(217,164,65,0.5)';
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    drawItemIcon(ctx, ITEMS[id].icon, r.x + r.w / 2, r.y + 26, 0.95);
    label(ctx, ITEMS[id].name, r.x + r.w / 2, r.y + 56, 12.5, PALETTE.cream, 'center', '700');
  });
  if (state.selected && ITEMS[state.selected]) {
    label(ctx, ITEMS[state.selected].blurb, 1150, INVENTORY_Y + 40, 13, '#ffd98a');
  }
  // Toast for pickups.
  if (state.toast && now < state.toast.until) {
    const alpha = Math.min(1, (state.toast.until - now) / 0.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#24444a';
    rr(ctx, 440, 70, 400, 44, 12); ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    rr(ctx, 440, 70, 400, 44, 12); ctx.stroke();
    label(ctx, state.toast.text, 640, 93, 18, PALETTE.cream, 'center', '700');
    ctx.restore();
  }
}
