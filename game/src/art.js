// Hand-drawn canvas art for The Keeper's Last Watch: one lighthouse room in a
// single frame, storm outside, lamplight inside, a cat asleep on the rug.
// Everything is vector shapes drawn each frame — no image files at all.
import { PLAQUE_YEAR, SAFE_COMBINATION } from './config.js';

export const PALETTE = {
  wall: '#1d3a3f', wallDark: '#142a2e', wallLight: '#2a4d4a',
  wood: '#6b4630', woodDark: '#4a2f20', woodLight: '#8a5f3d',
  brass: '#d9a441', brassDark: '#9c7024', cream: '#f2e3c2',
  red: '#b33a2e', teal: '#2e7d74', ink: '#10181c',
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function label(ctx, text, x, y, size = 16, color = PALETTE.cream, align = 'center', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** Deterministic pseudo-random in [0,1) so rain and stars never flicker between frames. */
export function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawWallsAndFloor(ctx) {
  // Back wall with vertical panelling.
  const wallGrad = ctx.createLinearGradient(0, 54, 0, 545);
  wallGrad.addColorStop(0, PALETTE.wallLight);
  wallGrad.addColorStop(1, PALETTE.wall);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 54, 1280, 491);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 80) {
    ctx.beginPath(); ctx.moveTo(x, 54); ctx.lineTo(x, 545); ctx.stroke();
  }
  // Wainscot rail.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 500, 1280, 10);
  ctx.fillStyle = 'rgba(107,70,48,0.55)';
  ctx.fillRect(0, 510, 1280, 35);
  // Floorboards running away from the viewer.
  const floorGrad = ctx.createLinearGradient(0, 545, 0, 640);
  floorGrad.addColorStop(0, '#5d3d27');
  floorGrad.addColorStop(1, '#3c2718');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 545, 1280, 95);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let i = -6; i <= 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 70, 545);
    ctx.lineTo(640 + i * 150, 640);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 578); ctx.lineTo(1280, 578); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 612); ctx.lineTo(1280, 612); ctx.stroke();
  // Ceiling beams.
  ctx.fillStyle = PALETTE.woodDark;
  for (const x of [120, 430, 740, 1050]) ctx.fillRect(x, 54, 34, 26);
  ctx.fillRect(0, 54, 1280, 12);
}

const FLAG_COLORS = ['#b33a2e', '#d9a441', '#2e7d74', '#f2e3c2', '#31597f', '#b33a2e', '#d9a441', '#2e7d74'];
function drawSignalBunting(ctx, t) {
  ctx.strokeStyle = 'rgba(242,227,194,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 78);
  ctx.quadraticCurveTo(640, 128, 1260, 78);
  ctx.stroke();
  for (let i = 0; i < 16; i += 1) {
    const u = (i + 0.5) / 16;
    const x = 20 + u * 1240;
    const y = 78 + Math.sin(u * Math.PI) * 38 + Math.sin(t * 1.6 + i) * 2;
    ctx.fillStyle = FLAG_COLORS[i % FLAG_COLORS.length];
    ctx.beginPath();
    ctx.moveTo(x - 17, y);
    ctx.lineTo(x + 17, y);
    ctx.lineTo(x, y + 34);
    ctx.closePath();
    ctx.fill();
    if (i % 3 === 0) circle(ctx, x, y + 11, 4, 'rgba(16,24,28,0.55)');
    if (i % 4 === 1) { ctx.fillStyle = 'rgba(242,227,194,0.8)'; ctx.fillRect(x - 17, y + 8, 34, 5); }
  }
}

function drawWindow(ctx, state, t) {
  const x = 596, y = 118, w = 252, h = 292;
  // Arched frame.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  // Storm sky and sea.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, state.flags.shutterOpen ? '#1c3350' : '#16222e');
  sky.addColorStop(0.55, '#274b5e');
  sky.addColorStop(1, '#12303c');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y - 50, w, h + 50);
  // Moon, revealed properly once the shutter opens.
  const moonGlow = ctx.createRadialGradient(x + 178, y + 62, 4, x + 178, y + 62, 90);
  moonGlow.addColorStop(0, 'rgba(242,240,210,0.95)');
  moonGlow.addColorStop(0.25, 'rgba(220,225,200,0.45)');
  moonGlow.addColorStop(1, 'rgba(220,225,200,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(x, y - 50, w, 220);
  circle(ctx, x + 178, y + 62, 27, '#f4efcf');
  circle(ctx, x + 168, y + 54, 5, 'rgba(190,185,150,0.7)');
  circle(ctx, x + 188, y + 72, 4, 'rgba(190,185,150,0.7)');
  // Clouds scudding past.
  ctx.fillStyle = 'rgba(20,32,42,0.75)';
  for (let i = 0; i < 4; i += 1) {
    const cx = x + ((seeded(i * 7) * 340 + t * (14 + i * 5)) % 360) - 60;
    const cy = y + 26 + i * 30;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 5, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Waves with foam crests.
  for (let row = 0; row < 4; row += 1) {
    const baseY = y + 196 + row * 27;
    ctx.fillStyle = ['#1d4a5a', '#1a4252', '#163a49', '#12303c'][row];
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 8) {
      ctx.lineTo(x + px, baseY + Math.sin(px / 34 + t * 2.2 + row * 1.7) * 7);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,242,238,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = baseY + Math.sin(px / 34 + t * 2.2 + row * 1.7) * 7;
      if (px === 0) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // A distant ship, pitching, lantern lit — someone out there needs the light.
  const shipX = x + 62, shipY = y + 208 + Math.sin(t * 1.8) * 4;
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.rotate(Math.sin(t * 1.8) * 0.06);
  ctx.fillStyle = '#0d1a22';
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(36, 0); ctx.lineTo(24, 14); ctx.lineTo(-22, 14); ctx.closePath(); ctx.fill();
  ctx.fillRect(-2, -46, 4, 46);
  ctx.beginPath(); ctx.moveTo(2, -44); ctx.lineTo(30, -6); ctx.lineTo(2, -6); ctx.closePath();
  ctx.fillStyle = 'rgba(226,232,220,0.85)'; ctx.fill();
  circle(ctx, 0, -50, 4, '#ffd98a');
  ctx.restore();
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200,225,235,0.4)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i += 1) {
    const rx = x + seeded(i * 3.1) * w;
    const ry = y + ((seeded(i * 5.7) * h + t * 260) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 17);
    ctx.stroke();
  }
  // Storm shutter slats, lifting as the winch turns.
  const lift = state.flags.shutterOpen ? 1 : state.flags.shutterTurns / 3;
  const slatTop = y - 40;
  const slatBottom = y + 150 - lift * 205;
  if (slatBottom > slatTop) {
    for (let sy = slatTop; sy < slatBottom; sy += 24) {
      ctx.fillStyle = '#3d2b1c';
      ctx.fillRect(x - 4, sy, w + 8, 20);
      ctx.fillStyle = 'rgba(255,220,170,0.12)';
      ctx.fillRect(x - 4, sy, w + 8, 4);
    }
  }
  ctx.restore();
  // Frame and mullions over the glass.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 2); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 190); ctx.lineTo(x + w, y + 190); ctx.stroke();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 14, y + h, w + 28, 14);
}

function drawCabinet(ctx, state) {
  const x = 34, y = 148, w = 158, h = 372;
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 6); ctx.fill();
  // Glass doors with shelves of bottles, jars and logbooks.
  const gx = x + 18, gy = y + 22, gw = w - 36, gh = h - 110;
  ctx.fillStyle = state.flags.cabinetOpen ? '#20383a' : '#27484a';
  ctx.fillRect(gx, gy, gw, gh);
  const bottleColors = ['#2e7d74', '#b33a2e', '#d9a441', '#31597f', '#7a4a7e', '#3f7a3a'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const sy = gy + 78 + shelf * 82;
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(gx, sy, gw, 7);
    for (let i = 0; i < 4; i += 1) {
      const bx = gx + 12 + i * 30;
      const bh = 40 + seeded(shelf * 9 + i) * 22;
      ctx.fillStyle = bottleColors[(shelf * 4 + i) % bottleColors.length];
      rr(ctx, bx, sy - bh, 18, bh, 4); ctx.fill();
      ctx.fillRect(bx + 6, sy - bh - 9, 6, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(bx + 3, sy - bh + 6, 4, bh - 14);
    }
  }
  if (!state.flags.cabinetOpen) {
    ctx.fillStyle = 'rgba(200,230,230,0.13)';
    ctx.beginPath();
    ctx.moveTo(gx + 16, gy + gh); ctx.lineTo(gx + 62, gy); ctx.lineTo(gx + 92, gy); ctx.lineTo(gx + 46, gy + gh);
    ctx.closePath(); ctx.fill();
  } else {
    // Door swung open, empty shelf where the crank and oil can sat.
    ctx.fillStyle = 'rgba(74,47,32,0.9)';
    ctx.beginPath();
    ctx.moveTo(gx + gw, gy); ctx.lineTo(gx + gw + 34, gy + 26);
    ctx.lineTo(gx + gw + 34, gy + gh - 10); ctx.lineTo(gx + gw, gy + gh);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.strokeRect(gx, gy, gw, gh);
  ctx.beginPath(); ctx.moveTo(gx + gw / 2, gy); ctx.lineTo(gx + gw / 2, gy + gh); ctx.stroke();
  // Keyhole plate.
  circle(ctx, x + w / 2, y + h - 52, 15, PALETTE.brass);
  circle(ctx, x + w / 2, y + h - 56, 5, PALETTE.ink);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(x + w / 2 - 3, y + h - 56, 6, 11);
  label(ctx, 'CABINET', x + w / 2, y + h - 20, 13, 'rgba(242,227,194,0.75)');
}

function drawCoat(ctx, state, t) {
  const x = 238, y = 168;
  circle(ctx, x, y, 7, PALETTE.brass);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 22); ctx.stroke();
  const sway = Math.sin(t * 0.9) * 3;
  // Yellow oilskin raincoat: collar, sleeves hanging at its sides, belted waist.
  ctx.fillStyle = '#c9972f';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * 26, y + 44);
    ctx.quadraticCurveTo(x + side * 52, y + 110, x + side * 46 + sway, y + 196);
    ctx.lineTo(x + side * 30 + sway, y + 200);
    ctx.quadraticCurveTo(x + side * 34, y + 110, x + side * 18, y + 56);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a87c24';
    ctx.fillRect(x + side * 46 + sway - (side < 0 ? 0 : 16), y + 186, 16, 14);
    ctx.fillStyle = '#c9972f';
  }
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 26);
  ctx.quadraticCurveTo(x - 38, y + 44, x - 34, y + 120);
  ctx.lineTo(x - 28 + sway, y + 254);
  ctx.lineTo(x + 28 + sway, y + 254);
  ctx.lineTo(x + 34, y + 120);
  ctx.quadraticCurveTo(x + 38, y + 44, x + 15, y + 26);
  ctx.quadraticCurveTo(x, y + 40, x - 15, y + 26);
  ctx.closePath(); ctx.fill();
  // Collar and storm flap.
  ctx.fillStyle = '#b3862e';
  ctx.beginPath();
  ctx.moveTo(x - 17, y + 24); ctx.lineTo(x, y + 52); ctx.lineTo(x + 17, y + 24);
  ctx.lineTo(x + 10, y + 16); ctx.lineTo(x - 10, y + 16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(74,47,32,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 4, y + 52); ctx.lineTo(x + 4 + sway, y + 254); ctx.stroke();
  // Belt.
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(x - 32 + sway * 0.6, y + 148, 64, 13);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, x - 9 + sway * 0.6, y + 147, 18, 15, 3); ctx.stroke();
  // Buttons and the all-important pocket.
  for (let i = 0; i < 4; i += 1) circle(ctx, x - 8 + sway * (i / 5), y + 76 + i * 42, 4, PALETTE.woodDark);
  ctx.strokeStyle = 'rgba(74,47,32,0.8)';
  ctx.lineWidth = 3;
  rr(ctx, x - 30 + sway, y + 186, 28, 34, 4); ctx.stroke();
  if (!state.flags.coatSearched) {
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath();
    ctx.moveTo(x - 26 + sway, y + 186); ctx.lineTo(x - 9 + sway, y + 186); ctx.lineTo(x - 18 + sway, y + 174);
    ctx.closePath(); ctx.fill();
  }
  // Sou'wester hat on the next hook.
  ctx.fillStyle = '#b3862e';
  ctx.beginPath();
  ctx.ellipse(x + 52, y + 34, 34, 9, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 52, y + 26, 20, 14, 0, Math.PI, Math.PI * 2); ctx.fill();
}

function drawChalkClue(ctx, state) {
  const lit = state.flags.lampLit;
  ctx.save();
  ctx.globalAlpha = lit ? 0.95 : 0.14;
  ctx.strokeStyle = 'rgba(242,240,225,0.85)';
  ctx.lineWidth = 2;
  rr(ctx, 292, 138, 206, 86, 8); ctx.stroke();
  label(ctx, 'VII  ·  III  ·  IX', 395, 168, 31, '#f6f2df');
  label(ctx, lit ? 'chalk, in a keeper’s hand' : 'faint marks…', 395, 202, 14, 'rgba(246,242,223,0.8)');
  ctx.restore();
}

function drawClock(ctx, t) {
  const x = 548, y = 168;
  circle(ctx, x, y, 40, PALETTE.woodDark);
  circle(ctx, x, y, 33, PALETTE.cream);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, x + Math.sin(a) * 27, y - Math.cos(a) * 27, i % 3 === 0 ? 3 : 1.6, PALETTE.ink);
  }
  // Stopped at twenty to twelve — the moment the storm took the door.
  const hourA = ((11 + 40 / 60) / 12) * Math.PI * 2;
  const minA = (40 / 60) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(hourA) * 17, y - Math.cos(hourA) * 17); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(minA) * 26, y - Math.cos(minA) * 26); ctx.stroke();
  circle(ctx, x, y, 4, PALETTE.brassDark);
  // Pendulum still swinging below.
  const swing = Math.sin(t * 2.4) * 0.32;
  const px = x + Math.sin(swing) * 58, py = y + 40 + Math.cos(swing) * 58;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y + 38); ctx.lineTo(px, py); ctx.stroke();
  circle(ctx, px, py, 11, PALETTE.brass);
}

function drawDesk(ctx, state, t) {
  const x = 300, topY = 408;
  // Legs and body.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 12, topY + 16, 20, 128);
  ctx.fillRect(x + 236, topY + 16, 20, 128);
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, x, topY, 268, 22, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.16)';
  ctx.fillRect(x, topY, 268, 5);
  // Desk body: side panels and a back, so the drawer sits in furniture.
  ctx.fillStyle = '#5d3d27';
  ctx.fillRect(x + 8, topY + 22, 252, 122);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(x + 8, topY + 22, 252, 10);
  // Drawer with its little keypad (lock number one).
  const dx = x + 128, dy = topY + 34, dw = 128, dh = 92;
  ctx.fillStyle = state.flags.drawerOpen ? '#3a2618' : '#7a5136';
  rr(ctx, dx, dy, dw, dh, 6); ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  rr(ctx, dx + 7, dy + 7, dw - 14, dh - 14, 5); ctx.stroke();
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#2c1c10';
    ctx.fillRect(dx + 10, dy + 12, dw - 20, 26);
    label(ctx, 'open — empty now', dx + dw / 2, dy + 58, 14, 'rgba(242,227,194,0.8)');
  } else {
    // Mini keypad: a 3x3 grid of brass studs.
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        circle(ctx, dx + 34 + c * 22, dy + 26 + r * 20, 7, PALETTE.brass);
        circle(ctx, dx + 34 + c * 22, dy + 26 + r * 20, 3, PALETTE.woodDark);
      }
    }
    label(ctx, '3-DIGIT', dx + 100, dy + 40, 13, PALETTE.cream);
    label(ctx, 'LOCK', dx + 100, dy + 60, 13, PALETTE.cream);
  }
  // Kneehole shadow, stool, scattered charts.
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 30, topY + 34, 88, 104);
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath(); ctx.ellipse(x + 72, topY + 118, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + 66, topY + 118, 12, 34);
  // Logbook, note, mug, spectacles on the desktop.
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, x + 118, topY - 14, 86, 16, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(16,24,28,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + 128, topY - 9 + i * 5); ctx.lineTo(x + 192, topY - 9 + i * 5); ctx.stroke();
  }
  ctx.fillStyle = '#f6efdb';
  ctx.save();
  ctx.translate(x + 224, topY - 8);
  ctx.rotate(-0.12);
  ctx.fillRect(-24, -16, 48, 32);
  label(ctx, 'read me', 0, 0, 11, '#5a4632');
  ctx.restore();
  ctx.fillStyle = PALETTE.red;
  rr(ctx, x + 88, topY - 24, 22, 24, 4); ctx.fill();
  ctx.strokeStyle = PALETTE.red;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 114, topY - 12, 8, -1.2, 1.2); ctx.stroke();
  // Oil lamp — the room's warm heart.
  const lx = x + 46, ly = topY;
  if (state.flags.lampLit) {
    const flicker = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 23 + 1) * 0.04;
    const glow = ctx.createRadialGradient(lx, ly - 62, 6, lx, ly - 62, 300 * flicker);
    glow.addColorStop(0, 'rgba(255,196,96,0.5)');
    glow.addColorStop(0.4, 'rgba(255,170,70,0.18)');
    glow.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 320, ly - 380, 640, 640);
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath(); ctx.ellipse(lx, ly - 4, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, lx - 17, ly - 40, 34, 38, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, lx - 12, ly - 36, 8, 30, 4); ctx.fill();
  // Glass chimney and flame.
  ctx.fillStyle = 'rgba(210,235,240,0.28)';
  ctx.beginPath();
  ctx.moveTo(lx - 12, ly - 40);
  ctx.quadraticCurveTo(lx - 15, ly - 66, lx - 9, ly - 82);
  ctx.lineTo(lx - 8, ly - 106);
  ctx.lineTo(lx + 8, ly - 106);
  ctx.lineTo(lx + 9, ly - 82);
  ctx.quadraticCurveTo(lx + 15, ly - 66, lx + 12, ly - 40);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,245,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (state.flags.lampLit) {
    const wob = Math.sin(t * 13) * 2;
    const flame = ctx.createRadialGradient(lx, ly - 66, 2, lx, ly - 66, 26);
    flame.addColorStop(0, '#fff6d8');
    flame.addColorStop(0.45, '#ffbe55');
    flame.addColorStop(1, 'rgba(230,110,30,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(lx - 9, ly - 48);
    ctx.quadraticCurveTo(lx - 8 + wob, ly - 78, lx + wob, ly - 94);
    ctx.quadraticCurveTo(lx + 8 + wob, ly - 78, lx + 9, ly - 48);
    ctx.quadraticCurveTo(lx, ly - 40, lx - 9, ly - 48);
    ctx.fill();
  } else {
    label(ctx, 'unlit', lx, ly - 118, 13, 'rgba(242,227,194,0.7)');
  }
}

function drawWinch(ctx, state, t) {
  const x = 884, y = 452;
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x - 34, y - 66, 68, 128, 8); ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, x - 26, y - 58, 52, 112, 6); ctx.fill();
  // Rope drum winding up to the shutter.
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 6, y - 58); ctx.lineTo(x - 34, 262); ctx.stroke();
  circle(ctx, x, y - 18, 27, '#3a3f44');
  circle(ctx, x, y - 18, 19, '#565d63');
  for (let i = 0; i < 5; i += 1) {
    ctx.strokeStyle = 'rgba(201,177,138,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 18, 8 + i * 4, 0.4, 5.4); ctx.stroke();
  }
  if (state.flags.crankFitted) {
    const angle = state.flags.shutterTurns * 2.1 + (state.flags.shutterOpen ? 0.6 : 0);
    const hx = x + Math.cos(angle) * 44, hy = y - 18 + Math.sin(angle) * 44;
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(hx, hy); ctx.stroke();
    circle(ctx, hx, hy, 11, PALETTE.woodLight);
    circle(ctx, hx, hy, 5, PALETTE.woodDark);
  } else {
    circle(ctx, x, y - 18, 8, PALETTE.ink);
    label(ctx, 'no crank', x, y + 30, 13, 'rgba(242,227,194,0.85)');
  }
  label(ctx, state.flags.winchOiled ? 'WINCH · oiled' : 'WINCH · rusty', x, y + 48, 12, PALETTE.cream);
  if (!state.flags.winchOiled && !state.flags.shutterOpen) {
    ctx.fillStyle = 'rgba(160,80,40,0.8)';
    for (let i = 0; i < 6; i += 1) circle(ctx, x - 22 + seeded(i * 4) * 44, y - 44 + seeded(i * 9) * 70, 3.5, 'rgba(160,80,40,0.8)');
  }
}

function drawSafe(ctx, state) {
  const x = 934, y = 176, w = 116, h = 128;
  ctx.fillStyle = '#232a2e';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = '#31393e';
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 8); ctx.fill();
  if (state.flags.safeOpen) {
    ctx.fillStyle = '#141a1d';
    rr(ctx, x + 16, y + 16, w - 32, h - 32, 6); ctx.fill();
    label(ctx, 'open', x + w / 2, y + h / 2 - 8, 17, PALETTE.cream);
    label(ctx, 'the key was here', x + w / 2, y + h / 2 + 16, 12, 'rgba(242,227,194,0.7)');
    // Door swung wide.
    ctx.fillStyle = '#3c454b';
    ctx.beginPath();
    ctx.moveTo(x + w, y + 8); ctx.lineTo(x + w + 18, y + 24);
    ctx.lineTo(x + w + 18, y + h - 12); ctx.lineTo(x + w, y + h - 8);
    ctx.closePath(); ctx.fill();
  } else {
    // Round combination dial.
    const cx = x + w / 2, cy = y + 56;
    circle(ctx, cx, cy, 36, PALETTE.brassDark);
    circle(ctx, cx, cy, 30, '#e9e2cc');
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * 23, cy - Math.cos(a) * 23);
      ctx.lineTo(cx + Math.sin(a) * 28, cy - Math.cos(a) * 28);
      ctx.stroke();
    }
    const needle = (state.dialValue / 60) * Math.PI * 2;
    ctx.strokeStyle = PALETTE.red;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(needle) * 24, cy - Math.cos(needle) * 24); ctx.stroke();
    circle(ctx, cx, cy, 6, PALETTE.brassDark);
    label(ctx, 'WALL SAFE', cx, y + h - 18, 13, PALETTE.cream);
  }
  // Shelf of logbooks under the safe.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y + h + 26, w + 16, 9);
  const bookColors = ['#7a2e28', '#2e5a50', '#31597f', '#8a6a2a', '#5a3a6e', '#7a2e28'];
  let bx = x;
  for (let i = 0; i < 6; i += 1) {
    const bw = 15 + seeded(i * 3) * 6;
    ctx.fillStyle = bookColors[i];
    ctx.fillRect(bx, y + h - 4, bw, 30);
    ctx.fillStyle = 'rgba(242,227,194,0.75)';
    ctx.fillRect(bx + 3, y + h + 3, bw - 6, 3);
    bx += bw + 3;
  }
}

function drawPainting(ctx) {
  const x = 300, y = 240, w = 150, h = 104;
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, x - 6, y - 6, w + 12, h + 12, 4); ctx.fill();
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#7fa8b8');
  sea.addColorStop(0.6, '#3d6a7a');
  sea.addColorStop(1, '#274b5e');
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  // The lighthouse itself, beam sweeping, in calmer days.
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(x + 58, y + h); ctx.lineTo(x + 66, y + 30); ctx.lineTo(x + 84, y + 30); ctx.lineTo(x + 92, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(x + 63, y + 52, 24, 12);
  ctx.fillRect(x + 60, y + 78, 30, 12);
  circle(ctx, x + 75, y + 24, 8, '#ffd98a');
  ctx.fillStyle = 'rgba(255,217,138,0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 75, y + 24); ctx.lineTo(x + w, y + 4); ctx.lineTo(x + w, y + 44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,248,246,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 24 + i * 8, y + h - 12 - i * 4, 12, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  label(ctx, 'the light, in summer', x + w / 2, y + h + 20, 12, 'rgba(242,227,194,0.7)');
}

function drawDoor(ctx, state, t) {
  const x = 1072, y = 118, w = 176, h = 442;
  const open = state.flags.escaped;
  // Frame.
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x - 12, y - 12, w + 24, h + 12, 8); ctx.fill();
  if (open) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#f7c873');
    dawn.addColorStop(0.55, '#f2a65e');
    dawn.addColorStop(1, '#7fb0b5');
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    circle(ctx, x + w / 2, y + 150, 42, '#fff3cf');
    ctx.fillStyle = 'rgba(38,80,90,0.85)';
    ctx.beginPath();
    ctx.moveTo(x, y + 320);
    for (let px = 0; px <= w; px += 10) ctx.lineTo(x + px, y + 320 + Math.sin(px / 26 + t * 1.6) * 6);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    // Door swung inward.
    ctx.fillStyle = '#54382a';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 52, y + 44); ctx.lineTo(x - 52, y + h - 20); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
    return;
  }
  // Heavy oak door with iron bands.
  const doorGrad = ctx.createLinearGradient(x, y, x + w, y);
  doorGrad.addColorStop(0, '#6e4a32');
  doorGrad.addColorStop(0.5, '#7d563c');
  doorGrad.addColorStop(1, '#5d3d27');
  ctx.fillStyle = doorGrad;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let px = x + 36; px < x + w; px += 36) {
    ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke();
  }
  ctx.fillStyle = '#2c3134';
  for (const by of [y + 64, y + 212, y + 368]) {
    ctx.fillRect(x, by, w, 20);
    for (let px = x + 16; px < x + w; px += 34) circle(ctx, px, by + 10, 4, '#4a5157');
  }
  // Brass plaque, in plain sight: the year the light first burned.
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, x + 34, y + 14, w - 68, 38, 6); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, x + 38, y + 18, w - 76, 30, 5); ctx.stroke();
  label(ctx, `EST. ${PLAQUE_YEAR}`, x + w / 2, y + 34, 21, '#4a3410', 'center', '700');
  // Porthole with storm glass.
  circle(ctx, x + w / 2, y + 128, 34, PALETTE.brassDark);
  circle(ctx, x + w / 2, y + 128, 27, '#1c3644');
  ctx.strokeStyle = 'rgba(200,225,235,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i += 1) {
    const rx = x + w / 2 - 20 + seeded(i * 6) * 40;
    const ry = y + 108 + ((seeded(i * 8) * 40 + t * 90) % 42);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 10); ctx.stroke();
  }
  // Chain across the door (lock three), padlock hanging from it (lock one).
  if (!state.flags.chainOff) {
    ctx.strokeStyle = '#3c4348';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 238);
    ctx.quadraticCurveTo(x + w / 2, y + 286, x + w + 4, y + 238);
    ctx.stroke();
    ctx.strokeStyle = '#6a7278';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 238);
    ctx.quadraticCurveTo(x + w / 2, y + 286, x + w + 4, y + 238);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.strokeStyle = '#3c4348';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + w - 6, y + 238);
    ctx.quadraticCurveTo(x + w + 16, y + 330, x + w - 2, y + 410);
    ctx.stroke();
  }
  const lockX = x + 52, lockY = y + 272;
  if (!state.flags.padlockOpen) {
    ctx.strokeStyle = '#9aa2a8';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(lockX, lockY, 19, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, lockX - 26, lockY, 52, 46, 8); ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    rr(ctx, lockX - 26, lockY + 34, 52, 12, 6); ctx.fill();
    circle(ctx, lockX, lockY + 18, 7, PALETTE.ink);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(lockX - 3, lockY + 18, 6, 13);
    label(ctx, 'PADLOCK', lockX, lockY + 62, 12, PALETTE.cream);
  } else {
    label(ctx, 'padlock ✓', lockX, lockY + 30, 15, '#9fe0b0');
  }
  // Keypad bolt (lock two) on the door's right side.
  const kx = x + w - 62, ky = y + 252;
  ctx.fillStyle = '#232a2e';
  rr(ctx, kx, ky, 50, 76, 7); ctx.fill();
  const lampColor = state.flags.doorKeypadOpen ? '#57d977' : '#e05252';
  circle(ctx, kx + 25, ky + 13, 6, lampColor);
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      circle(ctx, kx + 13 + c * 12, ky + 30 + r * 13, 4.4, '#c8cfd4');
    }
  }
  label(ctx, state.flags.doorKeypadOpen ? 'bolt ✓' : 'KEYPAD', kx + 25, ky + 90, 12, PALETTE.cream);
  // Handle.
  circle(ctx, x + 24, y + 392, 13, PALETTE.brassDark);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + 24, y + 408, 14, 0.2, Math.PI - 0.2); ctx.stroke();
}

function drawRugAndCat(ctx, state, t) {
  // Braided rug.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(640, 592, 300, 46, 0, 0, Math.PI * 2);
  ctx.clip();
  const bands = ['#7a2e28', '#a34a32', '#c98a4a', '#2e5a50', '#7a2e28'];
  bands.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(640, 592, 300 - i * 42, 46 - i * 7, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  // Moonbeam through the opened shutter, writing the safe combination on the rug.
  if (state.flags.shutterOpen) {
    ctx.save();
    ctx.globalAlpha = 0.32 + Math.sin(t * 1.3) * 0.04;
    ctx.fillStyle = '#e8ecce';
    ctx.beginPath();
    ctx.moveTo(700, 150);
    ctx.lineTo(820, 150);
    ctx.lineTo(880, 610);
    ctx.lineTo(560, 610);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(718, 596);
    ctx.transform(1, 0, -0.22, 0.62, 0, 0);
    label(ctx, SAFE_COMBINATION.map((n) => String(n).padStart(2, '0')).join(' · '), 0, 0, 40, 'rgba(246,244,214,0.95)', 'center', '700');
    ctx.restore();
    label(ctx, 'the moon writes on the rug', 718, 626, 13, 'rgba(246,244,214,0.85)');
  }
  // Biscuit the cat, asleep through all of it. Breathing slowly.
  const cx = 520, cy = 592;
  const breathe = Math.sin(t * 1.7) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 20, 62, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c47a3a';
  ctx.beginPath(); ctx.ellipse(cx, cy + 4 - breathe * 0.4, 56, 24 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  // Stripes.
  ctx.strokeStyle = 'rgba(120,60,20,0.7)';
  ctx.lineWidth = 5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.arc(cx + i * 20, cy + 2, 16, Math.PI * 1.15, Math.PI * 1.65);
    ctx.stroke();
  }
  // Head tucked in, ears, tail curled round.
  circle(ctx, cx - 48, cy - 2, 21, '#cf8442');
  ctx.fillStyle = '#cf8442';
  ctx.beginPath();
  ctx.moveTo(cx - 64, cy - 14); ctx.lineTo(cx - 60, cy - 32); ctx.lineTo(cx - 48, cy - 18); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 44, cy - 18); ctx.lineTo(cx - 34, cy - 32); ctx.lineTo(cx - 30, cy - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8a8a0';
  ctx.beginPath();
  ctx.moveTo(cx - 60, cy - 17); ctx.lineTo(cx - 58, cy - 27); ctx.lineTo(cx - 51, cy - 18); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,10,0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(cx - 54, cy - 4, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.strokeStyle = '#c47a3a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const tailWag = Math.sin(t * 0.8) * 6;
  ctx.beginPath();
  ctx.moveTo(cx + 52, cy + 10);
  ctx.quadraticCurveTo(cx + 86, cy + 16, cx + 78, cy - 12 + tailWag);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,60,20,0.7)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx + 82, cy - 2 + tailWag * 0.6); ctx.lineTo(cx + 72, cy - 4 + tailWag * 0.6); ctx.stroke();
  ctx.lineCap = 'butt';
  // Sleepy Zzz.
  ctx.fillStyle = 'rgba(242,227,194,0.85)';
  const zz = (t * 0.35) % 1;
  label(ctx, 'z', cx - 66, cy - 34 - zz * 16, 15 + zz * 8, `rgba(242,227,194,${0.9 - zz * 0.7})`);
  label(ctx, 'Biscuit', cx + 6, cy + 34, 12, 'rgba(242,227,194,0.75)');
}

function drawProps(ctx, state, t) {
  // Barrel and crates, bottom left.
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.moveTo(52, 636); ctx.lineTo(58, 556); ctx.quadraticCurveTo(104, 544, 150, 556);
  ctx.lineTo(156, 636); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c3134';
  ctx.lineWidth = 6;
  for (const by of [572, 606]) {
    ctx.beginPath(); ctx.moveTo(55, by); ctx.quadraticCurveTo(104, by + 8, 153, by); ctx.stroke();
  }
  label(ctx, 'oil', 104, 592, 15, 'rgba(242,227,194,0.8)');
  ctx.fillStyle = '#7a5636';
  rr(ctx, 172, 578, 74, 58, 4); ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  rr(ctx, 172, 578, 74, 58, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(172, 578); ctx.lineTo(246, 636); ctx.moveTo(246, 578); ctx.lineTo(172, 636); ctx.stroke();
  // Telescope on a tripod, aimed at the window.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(952, 540); ctx.lineTo(928, 636); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(952, 540); ctx.lineTo(978, 636); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(952, 540); ctx.lineTo(952, 636); ctx.stroke();
  ctx.save();
  ctx.translate(952, 528);
  ctx.rotate(-0.5);
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, -64, -11, 104, 22, 9); ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, -64, -11, 26, 22, 8); ctx.fill();
  circle(ctx, 42, 0, 12, '#9fc4d4');
  ctx.restore();
  // Dust motes drifting in the lamplight.
  if (state.flags.lampLit) {
    for (let i = 0; i < 26; i += 1) {
      const mx = 200 + seeded(i * 11) * 760 + Math.sin(t * 0.4 + i) * 14;
      const my = 160 + ((seeded(i * 13) * 380 + t * 9) % 380);
      circle(ctx, mx, my, 1.8, 'rgba(255,225,170,0.4)');
    }
  }
}

/** Draw the whole room for time t (seconds). Panels and HUD are drawn separately. */
export function drawRoom(ctx, state, t) {
  drawWallsAndFloor(ctx);
  drawSignalBunting(ctx, t);
  drawChalkClue(ctx, state);
  drawPainting(ctx);
  drawClock(ctx, t);
  drawWindow(ctx, state, t);
  drawCabinet(ctx, state);
  drawCoat(ctx, state, t);
  drawSafe(ctx, state);
  drawWinch(ctx, state, t);
  drawDesk(ctx, state, t);
  drawDoor(ctx, state, t);
  drawRugAndCat(ctx, state, t);
  drawProps(ctx, state, t);
  // Vignette: dark corners until the lamp is lit, gentle after.
  const vig = ctx.createRadialGradient(640, 350, 320, 640, 350, 880);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, state.flags.lampLit ? 'rgba(4,10,14,0.42)' : 'rgba(2,6,10,0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(54 - 54, 54, 1280, 586);
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(230,240,255,${Math.min(0.55, state.flash)})`;
    ctx.fillRect(0, 54, 1280, 586);
  }
}
