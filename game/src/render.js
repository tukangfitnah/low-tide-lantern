// Every picture in Low Tide Lantern is painted here with canvas calls — no
// image files. The same painters draw the game and the screenshot scenes, so
// a screenshot is always a real frame of the game.

import { FIELD, FONT, FONT_UI, OBJECTIVES, PALETTE } from './config.js';
import { FLOOR_Y, ITEMS, SCREEN_LOSE, SCREEN_PAUSE, SCREEN_TITLE, SCREEN_WIN, hotspotDefs } from './world.js';

const { width: W, height: H } = FIELD;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, font, align) {
  ctx.fillStyle = color;
  ctx.font = `${size}px ${font || FONT_UI}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function sky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, PALETTE.duskTop);
  g.addColorStop(0.55, PALETTE.duskMid);
  g.addColorStop(0.85, PALETTE.duskLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 470);
  // Stars, twinkling on the sim clock.
  for (const s of state.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 0.7 + s.p));
    ctx.globalAlpha = a;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.29);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1080, 96, 34, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = 'rgba(26,35,64,0.35)';
  ctx.beginPath();
  ctx.arc(1068, 88, 8, 0, 6.29);
  ctx.arc(1092, 104, 6, 0, 6.29);
  ctx.fill();
}

function sea(ctx, state, top) {
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, top, W, H - top);
  ctx.strokeStyle = 'rgba(232,163,92,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = top + 18 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.012 + state.time * 1.4 + row * 1.7 + state.wavePhase) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function lighthouseTower(ctx, x, baseY, h, lit) {
  // Stone tower with red bands, gallery and lamp room on top.
  const wTop = 74;
  const wBot = 110;
  ctx.fillStyle = PALETTE.stone;
  ctx.beginPath();
  ctx.moveTo(x - wTop / 2, baseY - h);
  ctx.lineTo(x + wTop / 2, baseY - h);
  ctx.lineTo(x + wBot / 2, baseY);
  ctx.lineTo(x - wBot / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerRed;
  ctx.fillRect(x - wBot / 2 + 4, baseY - h * 0.42, wBot - 8, 26);
  ctx.fillRect(x - wTop / 2 - 2, baseY - h * 0.72, wTop + 4, 22);
  // Gallery railing.
  ctx.fillStyle = '#2c2f3a';
  ctx.fillRect(x - 62, baseY - h - 26, 124, 8);
  for (let i = 0; i < 9; i += 1) ctx.fillRect(x - 58 + i * 14, baseY - h - 40, 3, 16);
  // Lamp room glass.
  const glow = ctx.createRadialGradient(x, baseY - h - 62, 6, x, baseY - h - 62, lit ? 150 : 60);
  glow.addColorStop(0, lit ? 'rgba(255,233,168,0.95)' : 'rgba(160,170,190,0.5)');
  glow.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 160, baseY - h - 210, 320, 300);
  ctx.fillStyle = lit ? '#ffe9a8' : '#5c6478';
  rr(ctx, x - 44, baseY - h - 92, 88, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#2c2f3a';
  ctx.fillRect(x - 50, baseY - h - 100, 100, 10);
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY - h - 100);
  ctx.lineTo(x, baseY - h - 128);
  ctx.lineTo(x + 52, baseY - h - 100);
  ctx.closePath();
  ctx.fill();
  // Door.
  ctx.fillStyle = '#3a2c1c';
  rr(ctx, x - 16, baseY - 52, 32, 52, 6);
  ctx.fill();
}

export function drawNara(ctx, state) {
  const n = state.nara;
  const bob = n.walking ? Math.abs(Math.sin(n.bob)) * 3 : 0;
  const y = n.y - bob;
  ctx.save();
  ctx.translate(n.x, y);
  ctx.scale(n.facing, 1);
  // Cloak.
  ctx.fillStyle = PALETTE.naraCloak;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-9, -44);
  ctx.lineTo(9, -44);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = PALETTE.naraHood;
  ctx.beginPath();
  ctx.arc(0, -52, 13, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(3, -51, 8, 0, 6.29);
  ctx.fill();
  // Lantern in the raised hand.
  const lit = state.lanternLit && state.oil > 0;
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, -34);
  ctx.lineTo(20, -26);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(22, -22, 2, 22, -22, 46);
    glow.addColorStop(0, 'rgba(255,233,168,0.9)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(22, -22, 46, 0, 6.29);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffe9a8' : '#8a7a5c';
  rr(ctx, 17, -30, 10, 14, 3);
  ctx.fill();
  ctx.restore();
}

function drawBram(ctx, state) {
  const x = 436;
  const y = FLOOR_Y.cottage;
  // Chair.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 34, y - 78, 10, 78);
  ctx.fillRect(x - 34, y - 78, 68, 10);
  // Coat and beard.
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(x - 22, y);
  ctx.lineTo(x - 14, y - 62);
  ctx.lineTo(x + 14, y - 62);
  ctx.lineTo(x + 22, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4f2ea';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 46);
  ctx.lineTo(x + 8, y - 46);
  ctx.lineTo(x, y - 22);
  ctx.closePath();
  ctx.fill();
  // Head, hat, pipe.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, y - 70, 12, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#5c4632';
  ctx.beginPath();
  ctx.arc(x, y - 78, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, y - 80, 32, 4);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 64);
  ctx.lineTo(x + 22, y - 58);
  ctx.stroke();
  // Pipe smoke, drifting on the sim clock.
  ctx.strokeStyle = 'rgba(220,220,220,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const sx = x + 22;
  const sy = y - 58;
  ctx.moveTo(sx, sy);
  ctx.bezierCurveTo(sx + 8, sy - 14, sx - 4, sy - 26, sx + 6 + Math.sin(state.time * 1.5) * 4, sy - 40);
  ctx.stroke();
}

function drawGull(ctx, gull, state) {
  if (gull.state === 'fled') return;
  const flap = Math.sin(state.time * 6 + gull.x) * 0.25;
  ctx.save();
  ctx.translate(gull.x, gull.y);
  // Label and mischief bar.
  ctx.fillStyle = 'rgba(20,26,44,0.85)';
  rr(ctx, -30, -64, 60, 18, 4);
  ctx.fill();
  text(ctx, gull.name, 0, -55, 12, '#f2ead8', FONT_UI, 'center');
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(-28, -44, 56, 7);
  ctx.fillStyle = PALETTE.danger;
  ctx.fillRect(-28, -44, 56 * (gull.mischief / 100), 7);
  text(ctx, 'MISCHIEF', 0, -33, 9, '#f2ead8', FONT_UI, 'center');
  // Body, wing, head, beak.
  ctx.fillStyle = PALETTE.gull;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, 0, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#c9cdd6';
  ctx.save();
  ctx.rotate(-0.3 + flap);
  ctx.beginPath();
  ctx.ellipse(-6, -12, 20, 8, 0, 0, 6.29);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = PALETTE.gull;
  ctx.beginPath();
  ctx.arc(24, -10, 10, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#e8912f';
  ctx.beginPath();
  ctx.moveTo(32, -12);
  ctx.lineTo(44, -8);
  ctx.lineTo(32, -5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(26, -12, 2, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

function drawFire(ctx, state) {
  const x = 582;
  const y = FLOOR_Y.cottage;
  // Hearth.
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(x - 58, y - 150, 116, 150);
  ctx.fillStyle = '#241a12';
  rr(ctx, x - 44, y - 96, 88, 96, 10);
  ctx.fill();
  // Flames, wobbling on the sim clock.
  for (let i = 0; i < 3; i += 1) {
    const wob = Math.sin(state.time * 7 + i * 2.1) * 6;
    const hgt = 52 - i * 12;
    ctx.fillStyle = i === 0 ? PALETTE.fire : i === 1 ? PALETTE.fireHot : '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(x - 22 + i * 7 + wob * 0.4, y);
    ctx.quadraticCurveTo(x - 26 + wob, y - hgt * 0.6, x + wob * 0.5, y - hgt);
    ctx.quadraticCurveTo(x + 26 - wob, y - hgt * 0.6, x + 22 - i * 7 + wob * 0.4, y);
    ctx.closePath();
    ctx.fill();
  }
  // Glow.
  const glow = ctx.createRadialGradient(x, y - 40, 10, x, y - 40, 130);
  glow.addColorStop(0, 'rgba(255,154,60,0.35)');
  glow.addColorStop(1, 'rgba(255,154,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 130, y - 170, 260, 260);
  // Logs.
  ctx.fillStyle = '#4a2e18';
  ctx.fillRect(x - 30, y - 12, 60, 9);
  ctx.fillRect(x - 26, y - 20, 52, 9);
}

function drawGreatLamp(ctx, state) {
  const x = 640;
  const baseY = 386;
  const lit = state.objectives.light;
  // Pedestal.
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(x - 90, baseY, 180, 26);
  ctx.fillStyle = PALETTE.stone;
  ctx.fillRect(x - 60, baseY - 60, 120, 60);
  // Glass dome.
  if (lit) {
    const glow = ctx.createRadialGradient(x, baseY - 140, 10, x, baseY - 140, 320);
    glow.addColorStop(0, 'rgba(255,233,168,0.95)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 320, baseY - 460, 640, 640);
    // Rotating beams.
    ctx.save();
    ctx.translate(x, baseY - 140);
    ctx.rotate(Math.sin(state.time * 0.4) * 0.35);
    ctx.fillStyle = 'rgba(255,233,168,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-520, -60);
    ctx.lineTo(-520, 60);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(520, -60);
    ctx.lineTo(520, 60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = lit ? '#ffe9a8' : '#5c6478';
  ctx.beginPath();
  ctx.ellipse(x, baseY - 140, 92, 108, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#2c2f3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(x, baseY - 140, 92, 108, 0, 0, 6.29);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 92, baseY - 140);
  ctx.lineTo(x + 92, baseY - 140);
  ctx.moveTo(x, baseY - 248);
  ctx.lineTo(x, baseY - 32);
  ctx.stroke();
  // Cap and wick stub.
  ctx.fillStyle = '#2c2f3a';
  ctx.beginPath();
  ctx.moveTo(x - 60, baseY - 246);
  ctx.lineTo(x, baseY - 272);
  ctx.lineTo(x + 60, baseY - 246);
  ctx.closePath();
  ctx.fill();
  if (!state.objectives.wick) {
    ctx.strokeStyle = '#8a7a5c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 30, baseY - 60);
    ctx.lineTo(x + 20, baseY - 70);
    ctx.stroke();
  }
  if (lit) {
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(x, baseY - 140, 34, 0, 6.29);
    ctx.fill();
  }
}

function hotspotMarker(ctx, h, state) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2;
  const hovered = state.hover === h.id;
  const pulse = 0.55 + 0.45 * Math.sin(state.time * 4);
  if (!hovered) {
    // At rest a hotspot is a small pulsing gold glint — it reads as usable
    // without turning the scene into a wireframe.
    ctx.save();
    ctx.globalAlpha = 0.5 + pulse * 0.4;
    ctx.fillStyle = PALETTE.gold;
    ctx.translate(cx, h.y + 14);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -state.time * 24;
  rr(ctx, h.x, h.y, h.w, h.h, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(20,26,44,0.9)';
  const label = h.label;
  ctx.font = `13px ${FONT_UI}`;
  const tw = ctx.measureText(label).width;
  rr(ctx, cx - tw / 2 - 10, h.y - 30, tw + 20, 22, 6);
  ctx.fill();
  text(ctx, label, cx, h.y - 19, 13, '#f2ead8', FONT_UI, 'center');
  ctx.restore();
}

function sceneLamp(ctx, state) {
  // Round stone room.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a3040');
  g.addColorStop(1, '#3d3a33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Windows onto the dusk.
  ctx.fillStyle = '#1a2340';
  rr(ctx, 950, 130, 180, 180, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.horizon;
  ctx.fillRect(962, 240, 156, 58);
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(962, 298, 156, 0);
  // Floor.
  ctx.fillStyle = '#54483a';
  ctx.fillRect(0, FLOOR_Y.lamp, W, H - FLOOR_Y.lamp);
  ctx.fillStyle = '#453a2e';
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, FLOOR_Y.lamp, 2, H - FLOOR_Y.lamp);
  drawGreatLamp(ctx, state);
  if (state.objectives.light) {
    // A lit lamp warms the whole room.
    ctx.fillStyle = 'rgba(255,210,130,0.10)';
    ctx.fillRect(0, 0, W, H);
  }
  // Crank.
  ctx.fillStyle = '#6b6357';
  ctx.fillRect(860, 470, 50, 90);
  ctx.fillStyle = state.objectives.crank ? '#c9a24c' : '#7a5a3a';
  ctx.beginPath();
  ctx.arc(885, 450, 30, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(885, 450, 30, 0, 6.29);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(885, 450);
  ctx.lineTo(885 + 34 * Math.cos(state.objectives.crank ? state.time * 0.8 : 0.6), 450 + 34 * Math.sin(state.objectives.crank ? state.time * 0.8 : 0.6));
  ctx.stroke();
  if (!state.objectives.crank) {
    ctx.strokeStyle = '#a8442f';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(862 + i * 12, 432);
      ctx.lineTo(872 + i * 12, 468);
      ctx.stroke();
    }
  }
  // Oil drum.
  ctx.fillStyle = '#4a5a6e';
  rr(ctx, 150, 440, 90, 120, 10);
  ctx.fill();
  ctx.fillStyle = '#35424f';
  ctx.fillRect(150, 480, 90, 8);
  ctx.fillRect(150, 520, 90, 8);
  text(ctx, `OIL ${state.drum}`, 195, 580, 12, '#b9ac93', FONT_UI, 'center');
  // Stairs door.
  ctx.fillStyle = '#3a2c1c';
  rr(ctx, 56, 380, 104, 204, 8);
  ctx.fill();
  ctx.fillStyle = '#6e4f2e';
  rr(ctx, 66, 392, 84, 192, 6);
  ctx.fill();
  text(ctx, '▼', 108, 480, 20, '#f2ead8', FONT_UI, 'center');
}

function sceneCottage(ctx, state) {
  ctx.fillStyle = '#5c4632';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#6e4f2e';
  for (let x = 0; x < W; x += 96) ctx.fillRect(x, 0, 4, H);
  // Back wall band and rug.
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(0, 0, W, 210);
  ctx.fillStyle = '#7a3a2e';
  ctx.beginPath();
  ctx.ellipse(640, 620, 420, 46, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 620, 380, 36, 0, 0, 6.29);
  ctx.stroke();
  // Floor.
  ctx.fillStyle = '#3d2f1f';
  ctx.fillRect(0, FLOOR_Y.cottage, W, H - FLOOR_Y.cottage);
  drawFire(ctx, state);
  drawBram(ctx, state);
  // Stairs door (back wall).
  ctx.fillStyle = '#3a2c1c';
  rr(ctx, 596, 226, 104, 194, 8);
  ctx.fill();
  ctx.fillStyle = '#8a653c';
  rr(ctx, 606, 238, 84, 182, 6);
  ctx.fill();
  text(ctx, '▲', 648, 330, 20, '#f2ead8', FONT_UI, 'center');
  // Workbench.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(716, 480, 204, 16);
  ctx.fillRect(728, 496, 12, 70);
  ctx.fillRect(896, 496, 12, 70);
  ctx.fillStyle = '#8a653c';
  ctx.fillRect(716, 464, 204, 16);
  // Tools on the bench.
  ctx.fillStyle = '#c9a24c';
  ctx.beginPath();
  ctx.arc(770, 452, 12, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#5c6478';
  ctx.fillRect(800, 446, 40, 8);
  ctx.fillStyle = '#a8442f';
  ctx.fillRect(850, 440, 26, 18);
  text(ctx, state.flags.upgraded ? 'STORM LANTERN ✓' : `GEARS ${(state.inventory.find((i) => i.id === 'gear')?.count || 0)}/3`, 818, 520, 12, '#b9ac93', FONT_UI, 'center');
  // Pantry.
  ctx.fillStyle = PALETTE.woodLight;
  rr(ctx, 976, 356, 114, 204, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 3;
  ctx.strokeRect(986, 372, 94, 70);
  ctx.strokeRect(986, 452, 94, 70);
  text(ctx, `CRUMBS ${state.pantry}`, 1033, 545, 12, '#b9ac93', FONT_UI, 'center');
  // Drawer cabinet.
  ctx.fillStyle = '#6e4f2e';
  rr(ctx, 196, 436, 104, 124, 8);
  ctx.fill();
  ctx.fillStyle = state.flags.drawerOiled ? '#8a653c' : '#5c4632';
  ctx.fillRect(206, 452, 84, 40);
  ctx.fillRect(206, 500, 84, 40);
  if (!state.flags.drawerOiled) {
    ctx.strokeStyle = '#a8442f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(210, 456);
    ctx.lineTo(286, 488);
    ctx.moveTo(286, 456);
    ctx.lineTo(210, 488);
    ctx.stroke();
  }
  // Chest.
  ctx.fillStyle = state.flags.chestOpen ? '#8a653c' : '#5c4632';
  rr(ctx, 1128, 470, 112, 110, 8);
  ctx.fill();
  ctx.fillStyle = '#c9a24c';
  ctx.fillRect(1176, 516, 16, 16);
  if (state.flags.chestOpen) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(1184, 480, 18, 0, 6.29);
    ctx.fill();
  }
  // Shore door.
  ctx.fillStyle = '#3a2c1c';
  rr(ctx, 36, 380, 100, 220, 8);
  ctx.fill();
  ctx.fillStyle = '#6e4f2e';
  rr(ctx, 46, 392, 80, 208, 6);
  ctx.fill();
  text(ctx, '➜', 86, 490, 20, '#f2ead8', FONT_UI, 'center');
}

function sceneShore(ctx, state) {
  sky(ctx, state);
  sea(ctx, state, 330);
  // Distant lighthouse on the headland, its foot on the rocks.
  lighthouseTower(ctx, 180, 480, 220, state.objectives.light);
  // Rocky ground.
  ctx.fillStyle = '#3d3a33';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(300, 430, 640, 470);
  ctx.quadraticCurveTo(980, 510, 1280, 460);
  ctx.lineTo(1280, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a463e';
  for (let i = 0; i < 14; i += 1) {
    const rx = (i * 97) % 1280;
    const ry = 500 + ((i * 53) % 120);
    ctx.beginPath();
    ctx.ellipse(rx, ry, 26 + (i % 3) * 12, 14 + (i % 2) * 6, 0, 0, 6.29);
    ctx.fill();
  }
  // Tide pool.
  const poolGlow = ctx.createRadialGradient(800, 560, 8, 800, 560, 110);
  poolGlow.addColorStop(0, 'rgba(120,180,220,0.75)');
  poolGlow.addColorStop(1, 'rgba(120,180,220,0.15)');
  ctx.fillStyle = poolGlow;
  ctx.beginPath();
  ctx.ellipse(800, 560, 100, 42, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,255,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(800, 560, 100, 42, 0, 0, 6.29);
  ctx.stroke();
  if (!state.flags.flintTaken || !state.flags.gearPool) {
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(790, 556, 5, 0, 6.29);
    ctx.arc(818, 566, 4, 0, 6.29);
    ctx.fill();
  }
  // Nest.
  ctx.strokeStyle = '#8a653c';
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(1034, 540 + i * 3, 62 - i * 6, 12, 0, 0, 6.29);
    ctx.stroke();
  }
  // Driftwood.
  if (!state.flags.driftwoodTaken) {
    ctx.strokeStyle = '#7a5a3a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(200, 560);
    ctx.quadraticCurveTo(260, 520, 320, 556);
    ctx.quadraticCurveTo(350, 572, 380, 552);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(250, 548);
    ctx.lineTo(280, 516);
    ctx.stroke();
  }
  // Path back.
  ctx.fillStyle = '#3a2c1c';
  rr(ctx, 36, 420, 104, 200, 8);
  ctx.fill();
  ctx.fillStyle = '#6e4f2e';
  rr(ctx, 46, 432, 84, 188, 6);
  ctx.fill();
  text(ctx, '➜', 88, 520, 20, '#f2ead8', FONT_UI, 'center');
  for (const gull of state.gulls) {
    if (gull.scene === 'shore') drawGull(ctx, gull, state);
  }
}

/* ---------------- darkness: the cold places are dark ---------------- */

function darkness(ctx, state) {
  const lit = state.lanternLit && state.oil > 0;
  const lampLit = state.scene === 'lamp' && state.objectives.light;
  if (lampLit) return;
  if (state.scene === 'cottage') return;
  const n = state.nara;
  const radius = lit ? 260 : 120;
  const g = ctx.createRadialGradient(n.x, n.y - 40, 20, n.x, n.y - 40, radius * 2.4);
  g.addColorStop(0, 'rgba(8,10,24,0)');
  g.addColorStop(0.45, 'rgba(8,10,24,0.25)');
  g.addColorStop(1, 'rgba(8,10,24,0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/* ---------------- item icons ---------------- */

export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const u = s / 32;
  ctx.lineWidth = 2 * u;
  if (id === 'lantern' || id === 'stormlantern') {
    ctx.strokeStyle = '#3a2c1c';
    ctx.beginPath();
    ctx.arc(0, -6 * u, 7 * u, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = id === 'stormlantern' ? '#ffe9a8' : '#c9a24c';
    rr(ctx, -8 * u, -6 * u, 16 * u, 18 * u, 3 * u);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.fillRect(-4 * u, -2 * u, 8 * u, 10 * u);
    if (id === 'stormlantern') {
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath();
      ctx.arc(10 * u, -10 * u, 3 * u, 0, 6.29);
      ctx.fill();
    }
  } else if (id === 'oilcan') {
    ctx.fillStyle = '#4a5a6e';
    rr(ctx, -8 * u, -4 * u, 16 * u, 16 * u, 3 * u);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8 * u, -2 * u);
    ctx.lineTo(16 * u, -12 * u);
    ctx.lineTo(14 * u, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(16 * u, -12 * u, 2.5 * u, 0, 6.29);
    ctx.fill();
  } else if (id === 'flint') {
    ctx.fillStyle = '#8b93a3';
    ctx.beginPath();
    ctx.moveTo(-10 * u, 6 * u);
    ctx.lineTo(-4 * u, -10 * u);
    ctx.lineTo(10 * u, -6 * u);
    ctx.lineTo(6 * u, 8 * u);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.beginPath();
    ctx.moveTo(-6 * u, -4 * u);
    ctx.lineTo(4 * u, 2 * u);
    ctx.stroke();
  } else if (id === 'wick') {
    ctx.strokeStyle = '#f4f2ea';
    ctx.lineWidth = 4 * u;
    ctx.beginPath();
    ctx.moveTo(-12 * u, 10 * u);
    ctx.quadraticCurveTo(0, -12 * u, 12 * u, -8 * u);
    ctx.stroke();
  } else if (id === 'crumbs') {
    ctx.fillStyle = '#a8763e';
    ctx.beginPath();
    ctx.arc(-6 * u, 4 * u, 4 * u, 0, 6.29);
    ctx.arc(4 * u, -2 * u, 5 * u, 0, 6.29);
    ctx.arc(8 * u, 8 * u, 3 * u, 0, 6.29);
    ctx.fill();
  } else if (id === 'gear') {
    ctx.fillStyle = '#c9a24c';
    for (let i = 0; i < 8; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.fillRect(-2 * u, -15 * u, 4 * u, 6 * u);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 10 * u, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = '#3a2c1c';
    ctx.beginPath();
    ctx.arc(0, 0, 4 * u, 0, 6.29);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.arc(-6 * u, -6 * u, 6 * u, 0, 6.29);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1 * u, -1 * u);
    ctx.lineTo(12 * u, 12 * u);
    ctx.moveTo(8 * u, 8 * u);
    ctx.lineTo(12 * u, 4 * u);
    ctx.moveTo(11 * u, 11 * u);
    ctx.lineTo(14 * u, 8 * u);
    ctx.stroke();
  } else if (id === 'driftwood') {
    ctx.strokeStyle = '#7a5a3a';
    ctx.lineWidth = 6 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-13 * u, 6 * u);
    ctx.quadraticCurveTo(0, -8 * u, 13 * u, 4 * u);
    ctx.stroke();
  } else if (id === 'spyglass') {
    ctx.fillStyle = '#c9a24c';
    ctx.fillRect(-14 * u, -5 * u, 18 * u, 10 * u);
    ctx.fillStyle = '#8a653c';
    ctx.fillRect(4 * u, -3 * u, 12 * u, 6 * u);
    ctx.fillStyle = '#9fc4e8';
    ctx.beginPath();
    ctx.arc(17 * u, 0, 3 * u, 0, 6.29);
    ctx.fill();
  }
  ctx.restore();
}

/* ---------------- HUD ---------------- */

function bar(ctx, x, y, w, h, frac, fill, label, valueText) {
  // Label left of the bar, value right of it: both stay readable whatever
  // the fill level is.
  text(ctx, label, x - 8, y + h / 2 + 0.5, 11, '#f2ead8', FONT_UI, 'right');
  ctx.fillStyle = 'rgba(10,14,28,0.8)';
  rr(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = fill;
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  if (fw > 0) {
    rr(ctx, x + 2, y + 2, fw, h - 4, 4);
    ctx.fill();
  }
  if (valueText) text(ctx, valueText, x + w + 8, y + h / 2 + 0.5, 11, '#f2ead8', FONT_UI);
}

function drawHUD(ctx, state) {
  // Top bar.
  ctx.fillStyle = 'rgba(12,16,32,0.82)';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 46, W, 2);
  text(ctx, `SCORE ${state.score}`, 18, 24, 18, '#f2ead8', FONT_UI);
  text(ctx, `BEST ${Math.max(state.best, state.score)}`, 150, 24, 13, '#b9ac93', FONT_UI);
  // Objective banner, centre.
  const doneCount = OBJECTIVES.filter((o) => state.objectives[o.id]).length;
  const banner = `RELIGHT THE GREAT LAMP — ${doneCount}/4`;
  ctx.font = `bold 15px ${FONT_UI}`;
  const bw = ctx.measureText(banner).width;
  const bx = W / 2 - bw / 2 - 14;
  ctx.fillStyle = 'rgba(232,182,76,0.16)';
  rr(ctx, bx, 8, bw + 28, 30, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, banner, W / 2, 24, 15, PALETTE.gold, FONT_UI, 'center');
  // Tide, right.
  const mm = Math.floor(state.tide / 60);
  const ss = Math.floor(state.tide % 60);
  const tideText = `TIDE ${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  text(ctx, tideText, W - 18, 24, 16, state.tide < 120 ? PALETTE.danger : '#f2ead8', FONT_UI, 'right');
  // Meters row.
  bar(ctx, 92, 56, 170, 20, state.warmth / 100, state.warmth < 30 ? PALETTE.danger : '#e8912f', 'WARMTH', `${Math.round(state.warmth)}`);
  const oilFrac = state.oil / 100;
  bar(ctx, 400, 56, 170, 20, oilFrac, oilFrac < 0.25 ? PALETTE.danger : '#e8b64c', state.flags.upgraded ? 'STORM OIL' : 'LANTERN OIL', `${Math.round(state.oil)}`);
  text(ctx, `CAN ${state.oilInCan}`, 620, 66, 12, '#b9ac93', FONT_UI);
  // Objective checklist, right.
  ctx.fillStyle = 'rgba(12,16,32,0.7)';
  rr(ctx, W - 308, 56, 290, 24 + OBJECTIVES.length * 20, 8);
  ctx.fill();
  OBJECTIVES.forEach((o, i) => {
    const y = 56 + 22 + i * 20;
    const doneO = state.objectives[o.id];
    text(ctx, doneO ? '✓' : '○', W - 292, y, 13, doneO ? PALETTE.good : '#b9ac93', FONT_UI);
    text(ctx, o.label, W - 272, y, 12, doneO ? '#8fae8f' : '#f2ead8', FONT_UI);
  });
  text(ctx, state.flags.upgraded ? '✓ Storm lantern fitted' : '○ Upgrade: storm lantern (3 gears)', W - 292, 56 + 22 + OBJECTIVES.length * 20 - 8, 11, '#b9ac93', FONT_UI);
  // Event log: bottom-left above the inventory — or top-left while a dialogue
  // box is open, so the two never overlap and the speaker stays visible.
  ctx.fillStyle = 'rgba(12,16,32,0.65)';
  const logH = state.log.length * 18 + 10;
  const logTop = state.dialogue ? 88 : 632 - logH;
  rr(ctx, 14, logTop, 420, logH, 8);
  ctx.fill();
  state.log.forEach((line, i) => {
    text(ctx, line, 26, logTop + 12 + i * 18, 12, i === state.log.length - 1 ? '#f2ead8' : '#b9ac93', FONT_UI);
  });
  // Inventory strip.
  ctx.fillStyle = 'rgba(12,16,32,0.88)';
  ctx.fillRect(0, 640, W, 80);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 640, W, 2);
  text(ctx, 'PACK', 18, 682, 13, PALETTE.gold, FONT_UI);
  state.inventory.forEach((item, i) => {
    const x = 300 + i * 84;
    const y = 648;
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(232,182,76,0.3)' : 'rgba(60,70,100,0.55)';
    rr(ctx, x, y, 76, 58, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : '#4a5578';
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    drawItemIcon(ctx, item.id, x + 38, y + 24, 30);
    text(ctx, ITEMS[item.id].name, x + 38, y + 48, 10, '#f2ead8', FONT_UI, 'center');
    if (item.count > 1) text(ctx, `×${item.count}`, x + 68, y + 12, 12, PALETTE.gold, FONT_UI, 'right');
    if (item.id === 'oilcan') text(ctx, `${state.oilInCan}`, x + 68, y + 12, 12, PALETTE.gold, FONT_UI, 'right');
  });
  const hint = state.selected
    ? `${ITEMS[state.selected].name}: ${ITEMS[state.selected].blurb} (click a hotspot to use it, or click again to put it away)`
    : 'Click a glowing hotspot to use it · Tab cycles hotspots · 1-8 picks an item · M mutes';
  ctx.fillStyle = '#b9ac93';
  ctx.font = `11px ${FONT_UI}`;
  wrapText(ctx, hint, 992, 664, 272, 15);
  // Thought bubble above Nara.
  if (state.thought) {
    const t = state.thought.text;
    ctx.font = `italic 14px ${FONT}`;
    const tw = ctx.measureText(t).width;
    const bx2 = Math.max(10, Math.min(W - tw - 20, state.nara.x - tw / 2));
    const by = state.nara.y - 130;
    ctx.fillStyle = 'rgba(244,242,234,0.95)';
    rr(ctx, bx2 - 10, by - 16, tw + 20, 30, 10);
    ctx.fill();
    text(ctx, t, bx2 + tw / 2, by - 1, 14, '#2c2f3a', FONT, 'center');
  }
  // Dialogue box: short and low on the right, so the speaker's face stays
  // visible above it on the left.
  if (state.dialogue) {
    const d = state.dialogue;
    ctx.fillStyle = 'rgba(20,26,44,0.94)';
    rr(ctx, 620, 528, 640, 100, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, d.speaker, 650, 548, 15, PALETTE.gold, FONT_UI);
    ctx.fillStyle = '#f2ead8';
    ctx.font = `italic 16px ${FONT}`;
    wrapText(ctx, d.lines[d.idx], 650, 572, 580, 20);
    text(ctx, `(${d.idx + 1}/${d.lines.length}) — click or press Enter to continue`, 650, 616, 12, '#b9ac93', FONT_UI);
  }
}

function wrapText(ctx, str, x, y, maxW, lh) {
  const words = str.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

/* ---------------- screens ---------------- */

function drawTitle(ctx, state) {
  sky(ctx, state);
  sea(ctx, state, 380);
  lighthouseTower(ctx, 960, 470, 300, false);
  // Rocky shore silhouette.
  ctx.fillStyle = '#232030';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(300, 500, 640, 550);
  ctx.quadraticCurveTo(980, 590, 1280, 540);
  ctx.lineTo(1280, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  // Nara silhouette with lantern on the shore.
  ctx.save();
  ctx.globalAlpha = 0.95;
  drawNara(ctx, { ...state, nara: { x: 420, y: 600, tx: 420, facing: 1, walking: false, bob: 0 }, lanternLit: true, oil: 100 });
  ctx.restore();
  // Title block.
  ctx.fillStyle = 'rgba(12,16,32,0.55)';
  ctx.fillRect(0, 150, W, 210);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 150, W, 3);
  ctx.fillRect(0, 357, W, 3);
  text(ctx, 'THE LANTERN', 640, 210, 64, '#f2ead8', FONT, 'center');
  text(ctx, 'OF LOW TIDE', 640, 278, 64, '#f2ead8', FONT, 'center');
  text(ctx, 'A point-and-click tale in three scenes — relight the great lamp before the tide turns.', 640, 330, 17, '#d8cdb4', FONT, 'center');
  const blink = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.globalAlpha = blink;
  text(ctx, 'Click or press Enter to begin', 640, 440, 22, PALETTE.gold, FONT_UI, 'center');
  ctx.globalAlpha = 1;
  if (state.best > 0) text(ctx, `Best score: ${state.best}`, 640, 480, 15, '#b9ac93', FONT_UI, 'center');
  text(ctx, 'Mouse to walk and use things · Tab cycles hotspots · 1-8 picks an item · M mutes', 640, 660, 13, '#b9ac93', FONT_UI, 'center');
}

function drawEnd(ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(8,10,24,0.35)' : 'rgba(8,10,24,0.45)';
  ctx.fillRect(0, 0, W, H);
  // The end card sits low (y 470-650) so the great lamp itself — dome up to
  // y ~354, pedestal to y 412 — stays visible above it with its beams.
  ctx.fillStyle = 'rgba(20,26,44,0.96)';
  rr(ctx, 290, 470, 700, 180, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, won ? 'THE LAMP IS LIT' : 'THE TIDE TURNED', 640, 508, 36, won ? PALETTE.lampGlow : PALETTE.danger, FONT, 'center');
  text(
    ctx,
    won
      ? 'The beam sweeps the black water, and the ships turn for home.'
      : 'The ships passed in darkness. The lamp waits for another night.',
    640, 544, 15, '#d8cdb4', FONT, 'center',
  );
  text(ctx, `FINAL SCORE  ${state.finalScore}`, 640, 578, 24, PALETTE.gold, FONT_UI, 'center');
  const doneCount = OBJECTIVES.filter((o) => state.objectives[o.id]).length;
  text(ctx, `Lamp steps finished: ${doneCount}/4   ·   Time used: ${Math.floor(state.wonAt || state.time)}s   ·   Best: ${Math.max(state.best, state.finalScore)}`, 640, 606, 13, '#b9ac93', FONT_UI, 'center');
  const blink = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.globalAlpha = blink;
  text(ctx, 'Press R to play again', 640, 632, 16, '#f2ead8', FONT_UI, 'center');
  ctx.globalAlpha = 1;
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(8,10,24,0.6)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'PAUSED', 640, 340, 48, '#f2ead8', FONT, 'center');
  text(ctx, 'Press Esc to carry on', 640, 400, 16, '#b9ac93', FONT_UI, 'center');
}

/* ---------------- the frame ---------------- */

export function draw(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  if (state.screen === SCREEN_TITLE) {
    drawTitle(ctx, state);
    return;
  }
  if (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
    // Keep the scene behind the end card: lamp room for a win, the shore for a loss.
    if (state.screen === SCREEN_WIN) sceneLamp(ctx, state);
    else sceneShore(ctx, state);
    drawNara(ctx, state);
    drawEnd(ctx, state, state.screen === SCREEN_WIN);
    return;
  }
  if (state.scene === 'lamp') sceneLamp(ctx, state);
  else if (state.scene === 'cottage') sceneCottage(ctx, state);
  else sceneShore(ctx, state);

  // Hotspot markers.
  const defs = hotspotDefs()[state.scene];
  const highlighted = state.highlight >= 0 ? defs[state.highlight] : null;
  for (const h of defs) {
    if (highlighted && h.id === highlighted.id) continue;
    hotspotMarker(ctx, h, state);
  }
  if (highlighted) hotspotMarker(ctx, highlighted, { ...state, hover: highlighted.id });

  drawNara(ctx, state);
  darkness(ctx, state);
  drawHUD(ctx, state);
  if (state.screen === SCREEN_PAUSE) drawPause(ctx);
}
