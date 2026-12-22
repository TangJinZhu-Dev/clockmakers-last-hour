// Interactive Canvas 2D close-up examine views & overlays:
// Mantel Clock, Ornate Music Box, Celestial Painting (with UV Torch),
// Wall Safe Keypad, Brass Combination Dial, Old Photograph, Dial Slip,
// Horologist's Almanac, Blueprint, Clue Journal, and 3-Tier Hint Card.

import {
  CONSTELLATIONS,
  DIAL_SEQUENCE,
  HINT_STAGES,
  HUD_TOP_H,
  INV_TOP_Y,
  LOGICAL_WIDTH,
  VIEW_H,
} from './data.js';
import { getCurrentStageIndex } from './state.js';
import {
  drawBrassFrame,
  drawBrassRivet,
  drawBrassScrew,
  drawGear,
  drawItemIcon,
  drawWoodPanel,
  roundRectPath,
} from './art.js';
import { drawCelestialPaintingArt } from './rooms.js';

export const DIAL_GEOM = {
  cx: 530,
  cy: 344,
  r: 146,
};

function drawModalBackdrop(ctx) {
  ctx.fillStyle = 'rgba(8, 5, 4, 0.72)';
  ctx.fillRect(0, HUD_TOP_H, LOGICAL_WIDTH, VIEW_H);
}

function drawModalShell(ctx, x, y, w, h, titleEn, titleZh, hitboxes) {
  // Drop shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  roundRectPath(ctx, x + 8, y + 10, w, h, 14);
  ctx.fill();

  // Dark mahogany / obsidian modal panel
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#2a1c14');
  bg.addColorStop(1, '#170f0b');
  ctx.fillStyle = bg;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  drawBrassFrame(ctx, x, y, w, h, 4, 14);

  // Header bar
  const hdrH = 48;
  ctx.fillStyle = 'rgba(12, 8, 5, 0.55)';
  roundRectPath(ctx, x + 4, y + 4, w - 8, hdrH, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(218, 175, 92, 0.25)';
  ctx.fillRect(x + 14, y + hdrH + 2, w - 28, 1.5);

  ctx.fillStyle = '#f8e2ad';
  ctx.font = 'bold 18px Georgia, "Noto Serif SC", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${titleEn}  ·  ${titleZh}`, x + 22, y + 28);

  // Close button
  const cbW = 104;
  const cbH = 30;
  const cbX = x + w - cbW - 14;
  const cbY = y + 13;
  drawBrassButton(ctx, cbX, cbY, cbW, cbH, '✕ Close', 'default', false);
  hitboxes.push({ id: 'modal_close', x: cbX, y: cbY, w: cbW, h: cbH });

  ctx.restore();
  return { x, y, w, h, bodyY: y + hdrH + 10 };
}

export function drawBrassButton(ctx, x, y, w, h, label, style = 'default', disabled = false) {
  ctx.save();
  let c0 = '#53351d';
  let c1 = '#2d1a0d';
  let stroke = '#d29e43';
  let text = '#fae7b6';

  if (style === 'primary') {
    c0 = '#b98229';
    c1 = '#734a11';
    stroke = '#fae096';
    text = '#1c1005';
  } else if (style === 'uv') {
    c0 = '#6d3fe0';
    c1 = '#3b1e8a';
    stroke = '#b89eff';
    text = '#f0e6ff';
  } else if (style === 'success') {
    c0 = '#2b7d4c';
    c1 = '#174d2c';
    stroke = '#8af0b0';
    text = '#e7ffef';
  } else if (style === 'danger') {
    c0 = '#822828';
    c1 = '#4d1414';
    stroke = '#eb8d8d';
    text = '#ffe8e8';
  }

  if (disabled) {
    c0 = '#2b2420';
    c1 = '#1c1714';
    stroke = '#594a3c';
    text = '#7c6e60';
  }

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, c0);
  grad.addColorStop(1, c1);
  roundRectPath(ctx, x, y, w, h, 7);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = text;
  ctx.font = 'bold 14px Georgia, "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}

function drawWrappedText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineH;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineH;
  }
  return curY;
}

// =========================================================================
// 1. MANTEL CLOCK BACKPLATE CLOSE-UP
// =========================================================================
function drawClockModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(
    ctx,
    270,
    66,
    740,
    480,
    'Walnut Mantel Clock — Rear Casing',
    '胡桃木座钟后盖',
    hitboxes,
  );
  const f = state.flags;

  // Rear walnut casing box
  const cx = 640;
  const boxX = 370;
  const boxY = 132;
  const boxW = 540;
  const boxH = 330;
  drawWoodPanel(ctx, boxX, boxY, boxW, boxH, 'walnut');
  drawBrassFrame(ctx, boxX, boxY, boxW, boxH, 5, 10);

  if (!f.clockBackOpened) {
    // Closed brushed brass inspection plate
    const px = boxX + 54;
    const py = boxY + 34;
    const pw = boxW - 108;
    const ph = boxH - 68;
    const plate = ctx.createLinearGradient(px, py, px + pw, py + ph);
    plate.addColorStop(0, '#c8953a');
    plate.addColorStop(0.5, '#8c5e1a');
    plate.addColorStop(1, '#b58029');
    ctx.fillStyle = plate;
    roundRectPath(ctx, px, py, pw, ph, 10);
    ctx.fill();
    ctx.strokeStyle = '#3b2207';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Engraved maker's stamp
    ctx.fillStyle = '#2d1906';
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('PENDELTON HOROLOGY', cx, py + 84);
    ctx.font = '14px Georgia, serif';
    ctx.fillText('CALIBRE XII · SERVICE ACCESS PLATE', cx, py + 114);
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Unscrew both brass fasteners with a flat-head screwdriver', cx, py + 150);
    ctx.fillText('用平口螺丝刀拧下左右两颗黄铜螺丝以开启后盖', cx, py + 174);

    // Interactive Left & Right Slotted Screws
    const lx = px + 44;
    const rx = px + pw - 44;
    const sy = py + ph / 2;
    drawBrassScrew(ctx, lx, sy, 22, 0.55, f.clockScrewLeftOut);
    drawBrassScrew(ctx, rx, sy, 22, -0.4, f.clockScrewRightOut);

    if (!f.clockScrewLeftOut) {
      hitboxes.push({ id: 'clock_screw_left', x: lx - 30, y: sy - 30, w: 60, h: 60 });
    }
    if (!f.clockScrewRightOut) {
      hitboxes.push({ id: 'clock_screw_right', x: rx - 30, y: sy - 30, w: 60, h: 60 });
    }

    // Convenience button below casing
    const hasDriver = state.inventory.includes('screwdriver');
    const btnX = cx - 150;
    const btnY = 482;
    drawBrassButton(
      ctx,
      btnX,
      btnY,
      300,
      44,
      hasDriver ? 'Use Screwdriver on Screws / 拧开螺丝' : 'Need Brass Screwdriver / 需要螺丝刀',
      hasDriver ? 'primary' : 'default',
      !hasDriver,
    );
    hitboxes.push({ id: 'clock_unscrew_btn', x: btnX, y: btnY, w: 300, h: 44 });
  } else {
    // Open dark clockwork chamber with meshing gears!
    ctx.fillStyle = '#120b07';
    roundRectPath(ctx, boxX + 34, boxY + 24, boxW - 68, boxH - 48, 8);
    ctx.fill();
    drawBrassFrame(ctx, boxX + 34, boxY + 24, boxW - 68, boxH - 48, 3, 8);

    // Background working clockwork gears rotating steadily
    drawGear(ctx, 480, 244, 56, 16, t * 0.55, 'copper');
    drawGear(ctx, 560, 329, 44, 12, -t * 0.72, 'steel');
    drawGear(ctx, 795, 234, 50, 14, -t * 0.6, 'copper');
    drawGear(ctx, 765, 349, 34, 10, t * 0.85, 'steel');

    if (!f.gearTaken) {
      // Gleaming removable 12-tooth Brass Escapement Gear in center-right cradle
      const gx = 648;
      const gy = 292;
      const halo = ctx.createRadialGradient(gx, gy, 10, gx, gy, 84);
      halo.addColorStop(0, 'rgba(255, 224, 122, 0.45)');
      halo.addColorStop(1, 'rgba(255, 200, 80, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(gx, gy, 84, 0, Math.PI * 2);
      ctx.fill();

      drawGear(ctx, gx, gy, 54, 12, 0.25, 'brass');
      hitboxes.push({ id: 'clock_take_gear', x: gx - 60, y: gy - 60, w: 120, h: 120 });

      const btnX = cx - 165;
      const btnY = 482;
      drawBrassButton(ctx, btnX, btnY, 330, 44, 'Take Escapement Gear / 取出黄铜齿轮', 'primary');
      hitboxes.push({ id: 'clock_take_gear', x: btnX, y: btnY, w: 330, h: 44 });
    } else {
      ctx.fillStyle = '#cbb997';
      ctx.font = 'italic 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('The loose Escapement Gear has been collected.', cx, 504);
    }
  }
  return shell;
}

// =========================================================================
// 2. ORNATE MUSIC BOX CLOSE-UP
// =========================================================================
function drawMusicBoxModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(
    ctx,
    250,
    74,
    780,
    512,
    'Ornate Rosewood Music Box',
    '雕花玫瑰木八音盒',
    hitboxes,
  );
  const f = state.flags;
  const cx = 640;

  // Interior rosewood & crimson velvet box cavity
  drawWoodPanel(ctx, 310, 146, 660, 250, 'rosewood');
  drawBrassFrame(ctx, 310, 146, 660, 250, 4, 10);
  ctx.fillStyle = '#240b0e';
  ctx.fillRect(328, 164, 624, 214);

  // Brass pinned musical cylinder on left-center
  const cylGrad = ctx.createLinearGradient(0, 195, 0, 275);
  cylGrad.addColorStop(0, '#96651d');
  cylGrad.addColorStop(0.35, '#fbe092');
  cylGrad.addColorStop(0.7, '#c48d33');
  cylGrad.addColorStop(1, '#5d390e');
  ctx.fillStyle = cylGrad;
  roundRectPath(ctx, 370, 200, 300, 74, 8);
  ctx.fill();

  // Animated pins moving across cylinder when playing
  const spinOffset = state.musicBoxPlayAnim > 0 ? t * 38 : 0;
  ctx.fillStyle = '#3b2108';
  for (let i = 0; i < 36; i++) {
    const px = 382 + ((i * 23) % 276);
    const py = 208 + ((i * 19 + Math.floor(spinOffset)) % 58);
    ctx.fillRect(px, py, 3, 3);
  }

  // Steel tuned comb teeth below cylinder
  ctx.fillStyle = '#b9c7d6';
  ctx.fillRect(368, 304, 304, 26);
  for (let i = 0; i < 24; i++) {
    const tx = 374 + i * 12.5;
    const len = 36 - i * 0.7;
    const vib = state.musicBoxPlayAnim > 0 ? Math.sin(t * 45 + i * 1.9) * 1.6 : 0;
    ctx.fillStyle = '#dde7f2';
    ctx.fillRect(tx, 304 - len + vib, 7, len);
  }

  // Right-side Brass Drive Spindle (Empty OR Fitted with Escapement Gear)
  const gx = 800;
  const gy = 258;
  ctx.fillStyle = '#150809';
  ctx.beginPath();
  ctx.arc(gx, gy, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(225, 182, 98, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (f.musicBoxGearInserted) {
    const rot = state.musicBoxPlayAnim > 0 ? t * 3.4 : 0.35;
    drawGear(ctx, gx, gy, 58, 12, rot, 'brass');
    // Connecting pinion shaft
    ctx.fillStyle = '#d3a040';
    ctx.fillRect(670, 232, 74, 12);
  } else {
    // Empty steel spindle pin
    ctx.fillStyle = '#8b99a8';
    ctx.beginPath();
    ctx.arc(gx, gy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e7c682';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MISSING GEAR', gx, gy + 48);
    hitboxes.push({ id: 'mb_insert_gear', x: gx - 65, y: gy - 65, w: 130, h: 130 });
  }

  // Floating musical notes while playing
  if (state.musicBoxPlayAnim > 0) {
    ctx.fillStyle = '#fae08c';
    ctx.font = 'bold 26px Georgia, serif';
    for (let n = 0; n < 4; n++) {
      const nx = 440 + n * 78 + Math.sin(t * 4 + n) * 10;
      const ny = 192 - ((t * 36 + n * 18) % 44);
      ctx.fillText(n % 2 === 0 ? '♪' : '♫', nx, ny);
    }
  }

  // Bottom Secret Velvet Tray (pops open once played!)
  const trayX = 360;
  const trayY = 414;
  const trayW = 560;
  const trayH = 82;
  if (f.musicBoxTrayOpen) {
    ctx.fillStyle = '#5c1420';
    roundRectPath(ctx, trayX, trayY, trayW, trayH, 8);
    ctx.fill();
    drawBrassFrame(ctx, trayX, trayY, trayW, trayH, 2.5, 8);
    if (!f.tinyKeyTaken) {
      drawItemIcon(ctx, 'tiny_key', trayX + 110, trayY + 41, 56);
      ctx.fillStyle = '#fae6b4';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('Secret Compartment Opened! / 隐藏暗格已弹出！', trayX + 165, trayY + 28);
      drawBrassButton(ctx, trayX + 165, trayY + 42, 270, 32, 'Take Tiny Silver Key / 取出小钥匙', 'primary');
      hitboxes.push({ id: 'mb_take_key', x: trayX, y: trayY, w: trayW, h: trayH });
    } else {
      ctx.fillStyle = '#c4b195';
      ctx.font = 'italic 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Secret velvet compartment is empty (Tiny Silver Key collected).', cx, trayY + 44);
    }
  } else {
    ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
    roundRectPath(ctx, trayX, trayY, trayW, trayH, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(205, 165, 92, 0.28)';
    ctx.stroke();
    ctx.fillStyle = '#b9a382';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      f.musicBoxGearInserted
        ? 'The drive gear is installed. Wind the key to play the clockmaker’s melody.'
        : 'A brass drive gear is missing from the right spindle.',
      cx,
      trayY + 44,
    );
  }

  // Action buttons at bottom
  const hasGear = state.inventory.includes('brass_gear');
  if (!f.musicBoxGearInserted) {
    drawBrassButton(
      ctx,
      cx - 170,
      514,
      340,
      44,
      hasGear ? 'Install Escapement Gear / 装入黄铜齿轮' : 'Need Escapement Gear / 需要黄铜齿轮',
      hasGear ? 'primary' : 'default',
      !hasGear,
    );
    hitboxes.push({ id: 'mb_insert_gear', x: cx - 170, y: 514, w: 340, h: 44 });
  } else {
    drawBrassButton(
      ctx,
      cx - 165,
      514,
      330,
      44,
      '♪ Wind & Play Melody / 转动发条播放',
      'primary',
    );
    hitboxes.push({ id: 'mb_play', x: cx - 165, y: 514, w: 330, h: 44 });
  }

  return shell;
}

// =========================================================================
// 3. CELESTIAL PAINTING CLOSE-UP (STAR CIPHER: 4-7-2-9)
// =========================================================================
function drawPaintingModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(
    ctx,
    190,
    68,
    900,
    524,
    '“Midnight Over the Observatory”',
    '《午夜星象图》特写',
    hitboxes,
  );
  const uvLit = state.flags.paintingUvLit;
  const hasUv = state.inventory.includes('uv_torch');

  // Large gilded painting frame
  const fx = 230;
  const fy = 132;
  const fw = 820;
  const fh = 376;
  drawBrassFrame(ctx, fx - 4, fy - 4, fw + 8, fh + 8, 6, 8);
  drawCelestialPaintingArt(ctx, fx, fy, fw, fh, uvLit, t, true);

  // Handwritten UV-ink marginalia along bottom of canvas when UV torch is lit
  if (uvLit) {
    ctx.fillStyle = 'rgba(20, 10, 48, 0.78)';
    ctx.fillRect(fx + 140, fy + fh - 34, fw - 280, 28);
    ctx.strokeStyle = 'rgba(155, 220, 255, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(fx + 140, fy + fh - 34, fw - 280, 28);
    ctx.fillStyle = '#c8f7ff';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const counts = CONSTELLATIONS.map((c) => `${c.roman}:${c.count}`).join('   ');
    ctx.fillText(`UV CIPHER REVEALED  →  ${counts}   (ORDER: I → II → III → IV)`, 640, fy + fh - 20);
  }

  // Bottom bar: UV Torch toggle button + clue hint text
  const btnW = 340;
  const btnX = 640 - btnW / 2;
  const btnY = 524;
  if (hasUv) {
    drawBrassButton(
      ctx,
      btnX,
      btnY,
      btnW,
      44,
      uvLit ? 'Switch Off UV Brass Torch / 关闭紫外手电' : 'Shine UV Brass Torch on Canvas / 照射紫外手电',
      'uv',
    );
    hitboxes.push({ id: 'painting_uv_toggle', x: btnX, y: btnY, w: btnW, h: 44 });
  } else {
    drawBrassButton(
      ctx,
      btnX,
      btnY,
      btnW,
      44,
      'Four golden constellations gleam... (Need UV Torch)',
      'default',
      true,
    );
    hitboxes.push({ id: 'painting_uv_toggle', x: btnX, y: btnY, w: btnW, h: 44 });
  }

  return shell;
}

// =========================================================================
// 4. WALL SAFE KEYPAD CLOSE-UP (CODE: 4729)
// =========================================================================
function drawKeypadModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(
    ctx,
    270,
    64,
    740,
    482,
    'Recessed Brass Wall Safe',
    '壁龛黄铜密码保险箱',
    hitboxes,
  );
  const f = state.flags;

  if (!f.safeUnlocked) {
    // Heavy riveted steel safe door plate
    const sx = 310;
    const sy = 124;
    const sw = 660;
    const sh = 404;
    const steel = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
    steel.addColorStop(0, '#363d47');
    steel.addColorStop(0.5, '#21262e');
    steel.addColorStop(1, '#14171d');
    ctx.fillStyle = steel;
    roundRectPath(ctx, sx, sy, sw, sh, 12);
    ctx.fill();
    drawBrassFrame(ctx, sx, sy, sw, sh, 5, 12);

    drawBrassRivet(ctx, sx + 20, sy + 20, 6);
    drawBrassRivet(ctx, sx + sw - 20, sy + 20, 6);
    drawBrassRivet(ctx, sx + 20, sy + sh - 20, 6);
    drawBrassRivet(ctx, sx + sw - 20, sy + sh - 20, 6);

    // LEFT COLUMN: Vault Wheel Handle + Engraving + Status LEDs
    const wx = 445;
    const wy = 310;
    ctx.fillStyle = '#c9a66b';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PENDELTON SAFE CO.', wx, 168);
    ctx.fillStyle = '#9aa6b5';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('4-Digit Astronomical Lock', wx, 188);
    ctx.fillText('四位星象数字密码锁', wx, 206);

    // Spoked brass vault handle
    ctx.save();
    ctx.strokeStyle = '#d8a545';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(wx, wy, 70, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + 0.35;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(ang) * 70, wy - Math.sin(ang) * 70);
      ctx.lineTo(wx + Math.cos(ang) * 70, wy + Math.sin(ang) * 70);
      ctx.stroke();
    }
    drawBrassRivet(ctx, wx, wy, 18);
    ctx.restore();

    // Status LED indicators below wheel
    const isErr = state.keypadStatus === 'error';
    ctx.fillStyle = isErr ? '#ff4a4a' : '#803232';
    ctx.beginPath();
    ctx.arc(wx - 44, 422, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#244d30';
    ctx.beginPath();
    ctx.arc(wx + 44, 422, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8b89b';
    ctx.font = '11px monospace';
    ctx.fillText('LOCKED', wx - 44, 444);
    ctx.fillText('OPEN', wx + 44, 444);

    ctx.fillStyle = 'rgba(230, 210, 175, 0.65)';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText('Keyboard 0-9 / Enter supported', wx, 488);
    ctx.fillText('支持鼠标点击或键盘数字键输入', wx, 506);

    // RIGHT COLUMN: Nixie Display + 3x4 Brass Keypad
    const kx = 602;
    const ky = 148;
    const kw = 328;
    const kh = 356;
    ctx.fillStyle = '#15181e';
    roundRectPath(ctx, kx, ky, kw, kh, 10);
    ctx.fill();
    drawBrassFrame(ctx, kx, ky, kw, kh, 3, 10);

    // 4-Digit Glowing Nixie Tube Readout
    const dispX = kx + 22;
    const dispY = ky + 18;
    const dispW = kw - 44;
    const dispH = 62;
    ctx.fillStyle = isErr ? '#3a1111' : '#1b1106';
    roundRectPath(ctx, dispX, dispY, dispW, dispH, 8);
    ctx.fill();
    ctx.strokeStyle = isErr ? '#ff6464' : '#b7842e';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw 4 individual Nixie slots
    const slotW = (dispW - 36) / 4;
    for (let i = 0; i < 4; i++) {
      const sxSlot = dispX + 12 + i * (slotW + 4);
      ctx.fillStyle = 'rgba(255, 170, 60, 0.07)';
      roundRectPath(ctx, sxSlot, dispY + 8, slotW, dispH - 16, 5);
      ctx.fill();
      const ch = state.keypadInput[i] ?? '';
      if (ch) {
        ctx.save();
        ctx.shadowColor = '#ff9d2e';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffd070';
        ctx.font = 'bold 34px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch, sxSlot + slotW / 2, dispY + dispH / 2 + 2);
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(255, 190, 95, 0.25)';
        ctx.font = 'bold 26px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('_', sxSlot + slotW / 2, dispY + dispH / 2 + 4);
      }
    }

    // 3x4 Keypad Buttons
    const keys = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['CLR', '0', 'ENT'],
    ];
    const btnW = 86;
    const btnH = 52;
    const gapX = 14;
    const gapY = 11;
    const gridX = kx + 22;
    const gridY = dispY + dispH + 18;

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const key = keys[r][c];
        const bx = gridX + c * (btnW + gapX);
        const by = gridY + r * (btnH + gapY);
        const style = key === 'ENT' ? 'success' : key === 'CLR' ? 'danger' : 'default';
        drawBrassButton(ctx, bx, by, btnW, btnH, key, style);
        hitboxes.push({ id: `keypad_${key}`, x: bx, y: by, w: btnW, h: btnH, key });
      }
    }
  } else {
    // --- OPEN SAFE INTERIOR WITH DOOR KEY & DIAL CALIBRATION SLIP ---
    const ix = 330;
    const iy = 132;
    const iw = 620;
    const ih = 392;
    ctx.fillStyle = '#0e1116';
    roundRectPath(ctx, ix, iy, iw, ih, 10);
    ctx.fill();
    drawBrassFrame(ctx, ix, iy, iw, ih, 4, 10);

    ctx.fillStyle = '#8ef0a8';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAFE UNLOCKED — CODE 4729 ACCEPTED / 保险箱已开启', 640, iy + 36);

    // Velvet interior shelf
    ctx.fillStyle = '#5c1824';
    roundRectPath(ctx, ix + 30, iy + 62, iw - 60, 286, 8);
    ctx.fill();
    ctx.strokeStyle = '#c8953a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Left slot: Master Brass Key
    const leftX = ix + 64;
    const cardY = iy + 90;
    const cardW = 230;
    const cardH = 228;
    ctx.fillStyle = 'rgba(18, 10, 8, 0.72)';
    roundRectPath(ctx, leftX, cardY, cardW, cardH, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(225, 185, 102, 0.45)';
    ctx.stroke();

    if (!f.doorKeyTaken) {
      drawItemIcon(ctx, 'door_key', leftX + cardW / 2, cardY + 74, 72);
      ctx.fillStyle = '#fae7b4';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('Master Brass Key', leftX + cardW / 2, cardY + 136);
      ctx.fillStyle = '#d3be94';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('大门黄铜钥匙', leftX + cardW / 2, cardY + 156);
      drawBrassButton(ctx, leftX + 25, cardY + 174, cardW - 50, 38, 'Take Key / 拾取', 'primary');
      hitboxes.push({ id: 'safe_take_key', x: leftX, y: cardY, w: cardW, h: cardH });
    } else {
      ctx.fillStyle = '#92d8a6';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('✓ Master Brass Key', leftX + cardW / 2, cardY + 106);
      ctx.fillStyle = '#b6a890';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('Collected / 已收入物品栏', leftX + cardW / 2, cardY + 130);
    }

    // Right slot: Dial Calibration Slip
    const rightX = ix + iw - 64 - cardW;
    ctx.fillStyle = 'rgba(18, 10, 8, 0.72)';
    roundRectPath(ctx, rightX, cardY, cardW, cardH, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(225, 185, 102, 0.45)';
    ctx.stroke();

    if (!f.dialSlipTaken) {
      drawItemIcon(ctx, 'dial_slip', rightX + cardW / 2, cardY + 74, 72);
      ctx.fillStyle = '#fae7b4';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('Dial Calibration Slip', rightX + cardW / 2, cardY + 136);
      ctx.fillStyle = '#d3be94';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('转盘刻度纸条', rightX + cardW / 2, cardY + 156);
      drawBrassButton(ctx, rightX + 25, cardY + 174, cardW - 50, 38, 'Take Slip / 拾取', 'primary');
      hitboxes.push({ id: 'safe_take_slip', x: rightX, y: cardY, w: cardW, h: cardH });
    } else {
      ctx.fillStyle = '#92d8a6';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('✓ Dial Calibration Slip', rightX + cardW / 2, cardY + 106);
      ctx.fillStyle = '#b6a890';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('Collected / 已收入物品栏', rightX + cardW / 2, cardY + 130);
    }
  }

  return shell;
}

// =========================================================================
// 5. FOYER BRASS COMBINATION DIAL CLOSE-UP (3 -> 9 -> 6)
// =========================================================================
function drawDialModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(
    ctx,
    220,
    72,
    840,
    516,
    'Astral Brass Combination Dial',
    '黄铜十二刻度转盘锁',
    hitboxes,
  );
  const f = state.flags;
  const { cx, cy, r } = DIAL_GEOM;

  // Left: Interactive Brass Rotary Wheel
  // Outer bevelled housing ring
  const housing = ctx.createRadialGradient(cx - 24, cy - 24, 16, cx, cy, r + 26);
  housing.addColorStop(0, '#444c58');
  housing.addColorStop(1, '#191d24');
  ctx.fillStyle = housing;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9963b';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Rotating engraved brass dial disc
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-state.dialAngle);

  const discGrad = ctx.createRadialGradient(-30, -30, 12, 0, 0, r);
  discGrad.addColorStop(0, '#fbe39a');
  discGrad.addColorStop(0.55, '#c28b30');
  discGrad.addColorStop(1, '#664010');
  ctx.fillStyle = discGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#382107';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Dark enamel numeral ring
  ctx.fillStyle = '#1b130b';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#dfb55c';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 12 crisp hour numerals (1..12) + Roman ticks
  const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) {
    const num = i === 0 ? 12 : i;
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isActive = num === state.dialPosition;
    // Radial tick
    ctx.strokeStyle = isActive ? '#ffe794' : 'rgba(225, 185, 102, 0.55)';
    ctx.lineWidth = isActive ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r * 0.76, Math.sin(ang) * r * 0.76);
    ctx.lineTo(Math.cos(ang) * r * 0.86, Math.sin(ang) * r * 0.86);
    ctx.stroke();

    // Label
    const tx = Math.cos(ang) * r * 0.62;
    const ty = Math.sin(ang) * r * 0.62;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = isActive ? '#fff3c4' : '#e0ba6c';
    ctx.font = `bold ${isActive ? 17 : 14}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), 0, -5);
    ctx.font = '10px Georgia, serif';
    ctx.fillStyle = isActive ? '#ffd56e' : 'rgba(224, 186, 108, 0.7)';
    ctx.fillText(romans[i], 0, 10);
    ctx.restore();
  }

  // Inner brass knurled grip knob
  const knob = ctx.createRadialGradient(-12, -12, 4, 0, 0, r * 0.36);
  knob.addColorStop(0, '#fae298');
  knob.addColorStop(0.65, '#b6802a');
  knob.addColorStop(1, '#58350b');
  ctx.fillStyle = knob;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#382107';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Fixed red enamel pointer triangle at 12 o'clock top
  ctx.fillStyle = '#e84a3c';
  ctx.beginPath();
  ctx.moveTo(cx, cy - r + 14);
  ctx.lineTo(cx - 12, cy - r - 18);
  ctx.lineTo(cx + 12, cy - r - 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f8e09e';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Current aligned number displayed in center hub
  ctx.fillStyle = '#241406';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(state.dialPosition), cx, cy + 1);

  // Register interactive circular dial region for drag/click-to-number
  hitboxes.push({
    id: 'dial_wheel',
    x: cx - r - 10,
    y: cy - r - 10,
    w: (r + 10) * 2,
    h: (r + 10) * 2,
  });

  // Right Panel: Tumbler Lamps, Controls, and Sliding Iron Crossbar Status
  const rx = 732;
  const rw = 294;
  ctx.fillStyle = 'rgba(14, 10, 7, 0.65)';
  roundRectPath(ctx, rx, 146, rw, 410, 10);
  ctx.fill();
  drawBrassFrame(ctx, rx, 146, rw, 410, 2.5, 10);

  ctx.fillStyle = '#f6dfaa';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Tumbler Progress / 卡榫进度', rx + rw / 2, 178);

  // 3 Tumbler Indicator Lamps
  for (let i = 0; i < 3; i++) {
    const lx = rx + 62 + i * 85;
    const ly = 224;
    const lockedVal = state.dialProgress[i];
    const lit = lockedVal !== undefined || f.dialUnlocked;
    const err = state.dialStatus === 'error';
    ctx.fillStyle = lit ? '#45e684' : err ? '#e84949' : '#3a2020';
    ctx.beginPath();
    ctx.arc(lx, ly, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d3a043';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = lit ? '#0c2916' : '#c9b394';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(lit ? String(lockedVal ?? DIAL_SEQUENCE[i]) : ['I', 'II', 'III'][i], lx, ly + 1);
  }

  ctx.fillStyle = '#c8b698';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Drag wheel or use − / + to align', rx + rw / 2, 272);
  ctx.fillText('拖动转盘或按左右按钮对准刻度', rx + rw / 2, 292);

  // Rotate CCW / CW buttons
  drawBrassButton(ctx, rx + 22, 316, 118, 44, '⟲  -1', 'default', f.dialUnlocked);
  drawBrassButton(ctx, rx + 154, 316, 118, 44, '+1  ⟳', 'default', f.dialUnlocked);
  hitboxes.push({ id: 'dial_ccw', x: rx + 22, y: 316, w: 118, h: 44 });
  hitboxes.push({ id: 'dial_cw', x: rx + 154, y: 316, w: 118, h: 44 });

  // Engage Mark button
  drawBrassButton(
    ctx,
    rx + 22,
    376,
    250,
    50,
    f.dialUnlocked ? '✓ Crossbar Retracted / 铁栓已收回' : `Engage Hour ${state.dialPosition} / 锁定刻度`,
    f.dialUnlocked ? 'success' : 'primary',
    f.dialUnlocked,
  );
  hitboxes.push({ id: 'dial_engage', x: rx + 22, y: 376, w: 250, h: 50 });

  // Reset tumblers button
  if (!f.dialUnlocked) {
    drawBrassButton(ctx, rx + 62, 440, 170, 36, 'Reset Tumblers / 复位', 'danger');
    hitboxes.push({ id: 'dial_reset', x: rx + 62, y: 440, w: 170, h: 36 });
  }

  // Visual sliding iron bolt preview at bottom of right panel
  const barY = 502;
  ctx.fillStyle = '#181c22';
  roundRectPath(ctx, rx + 22, barY, 250, 32, 6);
  ctx.fill();
  const boltW = f.dialUnlocked ? 64 : 210;
  ctx.fillStyle = f.dialUnlocked ? '#45b870' : '#7b8796';
  roundRectPath(ctx, rx + 262 - boltW, barY + 5, boltW - 8, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#11151b';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(f.dialUnlocked ? 'OPEN' : 'IRON BOLT ENGAGED', rx + 147, barY + 17);

  return shell;
}

// =========================================================================
// 6. DOCUMENT / LORE CLOSE-UPS (PHOTO, DIAL SLIP, ALMANAC, BLUEPRINT)
// =========================================================================
function drawPhotoModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(ctx, 290, 82, 700, 496, 'Old Workshop Photograph', '泛黄旧照片', hitboxes);

  // Sepia photograph card
  const px = 350;
  const py = 150;
  const pw = 580;
  const ph = 398;
  ctx.fillStyle = '#efe0c0';
  roundRectPath(ctx, px, py, pw, ph, 6);
  ctx.fill();
  ctx.strokeStyle = '#8b6d42';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Sepia image area
  const imgX = px + 28;
  const imgY = py + 24;
  const imgW = pw - 56;
  const imgH = 230;
  const sep = ctx.createLinearGradient(imgX, imgY, imgX, imgY + imgH);
  sep.addColorStop(0, '#5a422b');
  sep.addColorStop(1, '#362516');
  ctx.fillStyle = sep;
  ctx.fillRect(imgX, imgY, imgW, imgH);

  // Miniature framed celestial chart inside photo
  ctx.fillStyle = '#251a12';
  ctx.fillRect(imgX + 38, imgY + 26, 230, 138);
  ctx.strokeStyle = '#c49d64';
  ctx.lineWidth = 4;
  ctx.strokeRect(imgX + 38, imgY + 26, 230, 138);
  ctx.fillStyle = '#e8cf97';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('I. Crown   |   II. Hourglass', imgX + 153, imgY + 72);
  ctx.fillText('III. Crescent  |  IV. Pendulum', imgX + 153, imgY + 124);

  // Silhouette of Arthur Pendelton pointing up toward the painting with a torch
  ctx.fillStyle = '#1e140c';
  ctx.beginPath();
  ctx.arc(imgX + 386, imgY + 74, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(imgX + 344, imgY + imgH);
  ctx.lineTo(imgX + 354, imgY + 104);
  ctx.lineTo(imgX + 418, imgY + 104);
  ctx.lineTo(imgX + 432, imgY + imgH);
  ctx.closePath();
  ctx.fill();
  // Pocket watch chain on coat
  ctx.strokeStyle = '#c9a66b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(imgX + 386, imgY + 148, 22, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Handwritten ink note along bottom polaroid/cabinet-card border
  ctx.fillStyle = '#382210';
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 16px Georgia, serif';
  ctx.fillText('“My study safe remembers the four bright constellations in order:”', 640, py + 286);
  ctx.fillStyle = '#5a2315';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('I. Crown  →  II. Hourglass  →  III. Crescent  →  IV. Pendulum', 640, py + 314);
  ctx.fillStyle = '#47301c';
  ctx.font = '14px Georgia, "Noto Serif SC", serif';
  ctx.fillText('Shine violet light on the canvas to read the true linked stars. — A.P.', 640, py + 344);
  ctx.fillText('用紫外手电照射《午夜星象图》，按 I→II→III→IV 数出连线亮星。', 640, py + 368);

  return shell;
}

function drawSlipModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(ctx, 310, 96, 660, 468, 'Dial Calibration Slip', '转盘刻度纸条', hitboxes);

  // Aged parchment sheet
  const px = 365;
  const py = 166;
  const pw = 550;
  const ph = 364;
  const pg = ctx.createLinearGradient(px, py, px + pw, py + ph);
  pg.addColorStop(0, '#f7e9c7');
  pg.addColorStop(1, '#dec28d');
  ctx.fillStyle = pg;
  roundRectPath(ctx, px, py, pw, ph, 8);
  ctx.fill();
  ctx.strokeStyle = '#7e5a2b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120, 82, 34, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(px + 14, py + 14, pw - 28, ph - 28);

  ctx.fillStyle = '#2d1a0a';
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('FOYER ASTRAL DIAL — CALIBRATION', 640, py + 52);

  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#4f3317';
  ctx.fillText('“To retract the iron crossbar on the oak exit door,', 640, py + 90);
  ctx.fillText('align and engage the Three Hours of Escapement in order:”', 640, py + 114);

  // Three prominent brass medallions showing III (3) -> IX (9) -> VI (6)
  const stops = [
    { roman: 'III', num: '3', tag: 'Dawn / 晨' },
    { roman: 'IX', num: '9', tag: 'Dusk / 暮' },
    { roman: 'VI', num: '6', tag: 'Half / 半' },
  ];
  stops.forEach((st, idx) => {
    const mx = 468 + idx * 172;
    const my = py + 200;
    ctx.fillStyle = '#331d0c';
    ctx.beginPath();
    ctx.arc(mx, my, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b98229';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fbe39a';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(st.roman, mx, my - 6);
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#e5be64';
    ctx.fillText(`(${st.num})`, mx, my + 20);
    ctx.fillStyle = '#4e3116';
    ctx.font = 'bold 13px Georgia, "Noto Serif SC", serif';
    ctx.fillText(st.tag, mx, my + 66);

    if (idx < 2) {
      ctx.fillStyle = '#7b4f1b';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.fillText('→', mx + 86, my + 4);
    }
  });

  ctx.fillStyle = '#3f240e';
  ctx.font = 'bold 14px Georgia, "Noto Serif SC", serif';
  ctx.fillText('保险门厅转盘锁顺序：依次对准并锁定  3  →  9  →  6', 640, py + 314);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('Then turn the Master Brass Key in the oak door keyhole.', 640, py + 338);

  return shell;
}

function drawAlmanacModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(ctx, 270, 92, 740, 476, "Horologist's Almanac (1894)", '《制表师年鉴》', hitboxes);

  // Open two-page leather book spread
  const bx = 314;
  const by = 160;
  const bw = 652;
  const bh = 372;
  ctx.fillStyle = '#4e161d';
  roundRectPath(ctx, bx - 10, by - 8, bw + 20, bh + 16, 10);
  ctx.fill();

  const page = ctx.createLinearGradient(bx, by, bx + bw, by);
  page.addColorStop(0, '#efe1c0');
  page.addColorStop(0.47, '#f7edd5');
  page.addColorStop(0.5, '#c4ad82');
  page.addColorStop(0.53, '#f7edd5');
  page.addColorStop(1, '#e8d5ac');
  ctx.fillStyle = page;
  roundRectPath(ctx, bx, by, bw, bh, 5);
  ctx.fill();

  // Left page text
  ctx.fillStyle = '#2c190a';
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('Ch. IV — Invisible Starlight Ink', bx + 26, by + 44);
  ctx.font = '14px Georgia, serif';
  let y = drawWrappedText(
    ctx,
    'Master Arthur Pendelton disliked written passcodes left in plain view. Instead, he painted his favorite observatory constellations in gold leaf, then traced only the true cipher stars with violet-reactive phosphorus ink.',
    bx + 26,
    by + 82,
    272,
    22,
  );
  y += 16;
  ctx.font = '13px "Noto Serif SC", Georgia, serif';
  drawWrappedText(
    ctx,
    '摘录：钟表匠亚瑟从不把密码直接写在纸上，而是用紫外荧光墨水在星象挂画上连接真正的密码星辰。',
    bx + 26,
    y,
    272,
    22,
  );

  // Right page sketch + note
  const rx = bx + bw / 2 + 28;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('Workshop Inventory Note', rx, by + 44);
  ctx.font = '14px Georgia, serif';
  y = drawWrappedText(
    ctx,
    '1. Precision UV inspection torch kept locked inside the study writing desk drawer.',
    rx,
    by + 82,
    272,
    22,
  );
  y += 10;
  y = drawWrappedText(
    ctx,
    '2. Small silver desk key hidden inside the rosewood music box secret compartment.',
    rx,
    y,
    272,
    22,
  );
  y += 16;
  ctx.font = 'italic 13px "Noto Serif SC", Georgia, serif';
  ctx.fillStyle = '#5a361a';
  drawWrappedText(
    ctx,
    '备忘：紫外手电锁在书桌抽屉里；抽屉银钥匙藏在工坊八音盒暗格中。',
    rx,
    y,
    272,
    22,
  );

  return shell;
}

function drawBlueprintModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(ctx, 270, 92, 740, 476, 'Horology Blueprint — No. 12', '钟表结构蓝图', hitboxes);
  const bx = 316;
  const by = 160;
  const bw = 648;
  const bh = 370;

  ctx.fillStyle = '#153252';
  roundRectPath(ctx, bx, by, bw, bh, 8);
  ctx.fill();
  ctx.strokeStyle = '#9ac8f5';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 12, by + 12, bw - 24, bh - 24);

  // Technical gear schematic
  ctx.save();
  ctx.globalAlpha = 0.85;
  drawGear(ctx, bx + 170, by + 175, 76, 12, t * 0.3, 'brass');
  drawGear(ctx, bx + 292, by + 218, 46, 10, -t * 0.45, 'steel');
  ctx.restore();

  ctx.fillStyle = '#e5f2ff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('ESCAPEMENT GEAR NO. 12', bx + 356, by + 64);
  ctx.font = '14px Georgia, serif';
  let y = drawWrappedText(
    ctx,
    'Spec: 12-tooth milled brass gear stored inside the rear casing of the Walnut Mantel Clock (secured by two slotted brass screws).',
    bx + 356,
    by + 104,
    264,
    22,
  );
  y += 14;
  y = drawWrappedText(
    ctx,
    'Interchangeable with the drive spindle of the Rosewood Music Box on the east pedestal.',
    bx + 356,
    y,
    264,
    22,
  );
  y += 18;
  ctx.fillStyle = '#a8d5ff';
  ctx.font = '13px "Noto Serif SC", Georgia, serif';
  drawWrappedText(
    ctx,
    '图纸注释：十二齿黄铜齿轮藏在胡桃木座钟后盖内，拆下后可装入八音盒驱动发条。',
    bx + 356,
    y,
    264,
    22,
  );

  return shell;
}

// =========================================================================
// 7. CLUE JOURNAL OVERLAY
// =========================================================================
function drawJournalModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(ctx, 210, 74, 860, 512, 'Clockmaker Investigation Journal', '线索笔记本', hitboxes);

  const entries = state.journal;
  const startY = 144;
  const maxVisible = 8;
  const visible = entries.slice(-maxVisible);

  ctx.textAlign = 'left';
  let y = startY;
  for (let i = 0; i < visible.length; i++) {
    const item = visible[i];
    const rowH = 50;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 165, 0.06)' : 'rgba(255, 224, 165, 0.025)';
    roundRectPath(ctx, 240, y, 800, rowH - 4, 6);
    ctx.fill();

    ctx.fillStyle = item.done ? '#7de89d' : '#f2c96d';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(item.done ? '✓' : '◆', 254, y + 18);

    ctx.fillStyle = '#f8e6bd';
    ctx.font = '13.5px Georgia, serif';
    ctx.fillText(item.en, 276, y + 17);

    ctx.fillStyle = '#cbb792';
    ctx.font = '12.5px "Noto Serif SC", Georgia, serif';
    ctx.fillText(item.zh, 276, y + 36);

    y += rowH;
  }

  ctx.fillStyle = 'rgba(220, 198, 158, 0.72)';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `Clues recorded automatically as you explore (${entries.length} notes) · Press J or Esc to close`,
    640,
    562,
  );

  return shell;
}

// =========================================================================
// 8. PROGRESSIVE 3-TIER HINT OVERLAY
// =========================================================================
function drawHintModal(ctx, state, t, hitboxes) {
  const shell = drawModalShell(ctx, 280, 108, 720, 444, 'Progressive Hint — Pocket Watch Guide', '三级渐进提示', hitboxes);

  const stageIdx = getCurrentStageIndex(state);
  const stage = HINT_STAGES[stageIdx];
  const level = Math.max(1, Math.min(3, state.hintStageTracker[stage.id] ?? 1));
  const tier = stage.tiers[level - 1];

  // Stage title & Tier progress pills
  ctx.fillStyle = '#fae1a2';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${stage.titleEn}  ·  ${stage.titleZh}`, 640, 190);

  const tierNames = ['Tier 1 · Gentle Nudge', 'Tier 2 · Clear Direction', 'Tier 3 · Direct Solution'];
  for (let i = 0; i < 3; i++) {
    const px = 342 + i * 204;
    const active = i + 1 === level;
    const unlocked = i + 1 <= level;
    roundRectPath(ctx, px, 214, 188, 30, 15);
    ctx.fillStyle = active ? '#b98229' : unlocked ? 'rgba(185, 130, 41, 0.3)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = active ? '#fbe49f' : 'rgba(218, 175, 92, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = active ? '#1b0f05' : '#dfd0b4';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(tierNames[i], px + 94, 230);
  }

  // Hint message card
  ctx.fillStyle = 'rgba(15, 9, 6, 0.65)';
  roundRectPath(ctx, 326, 266, 628, 170, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(225, 185, 102, 0.4)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff0cb';
  ctx.font = '16px Georgia, serif';
  let y = drawWrappedText(ctx, tier.en, 354, 304, 572, 26);
  y += 14;
  ctx.fillStyle = '#d7c39d';
  ctx.font = '15px "Noto Serif SC", Georgia, serif';
  drawWrappedText(ctx, tier.zh, 354, y, 572, 24);

  // Deeper Hint button (if level < 3) + Hints used counter
  if (level < 3) {
    drawBrassButton(ctx, 455, 464, 370, 44, `Reveal Tier ${level + 1} Hint / 查看更深一级提示`, 'primary');
    hitboxes.push({ id: 'hint_deeper', x: 455, y: 464, w: 370, h: 44 });
  } else {
    ctx.fillStyle = '#92d8a6';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Full solution for this stage revealed above.', 640, 488);
  }

  ctx.fillStyle = 'rgba(225, 200, 160, 0.72)';
  ctx.font = '12.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Total hints used: ${state.hintsUsed}  ·  (0 hints & under 8 min = S Rank)`, 640, 532);

  return shell;
}

// =========================================================================
// DISPATCHER
// =========================================================================
export function drawActiveModal(ctx, state, t) {
  if (!state.modal || state.screen !== 'play') {
    return { hitboxes: [], bounds: null };
  }
  const hitboxes = [];
  drawModalBackdrop(ctx);

  let bounds = null;
  switch (state.modal) {
    case 'clock':
      bounds = drawClockModal(ctx, state, t, hitboxes);
      break;
    case 'musicbox':
      bounds = drawMusicBoxModal(ctx, state, t, hitboxes);
      break;
    case 'painting':
      bounds = drawPaintingModal(ctx, state, t, hitboxes);
      break;
    case 'keypad':
      bounds = drawKeypadModal(ctx, state, t, hitboxes);
      break;
    case 'dial':
      bounds = drawDialModal(ctx, state, t, hitboxes);
      break;
    case 'photo':
      bounds = drawPhotoModal(ctx, state, t, hitboxes);
      break;
    case 'slip':
      bounds = drawSlipModal(ctx, state, t, hitboxes);
      break;
    case 'almanac':
      bounds = drawAlmanacModal(ctx, state, t, hitboxes);
      break;
    case 'blueprint':
      bounds = drawBlueprintModal(ctx, state, t, hitboxes);
      break;
    case 'journal':
      bounds = drawJournalModal(ctx, state, t, hitboxes);
      break;
    case 'hint':
      bounds = drawHintModal(ctx, state, t, hitboxes);
      break;
    default:
      break;
  }

  return { hitboxes, bounds };
}
