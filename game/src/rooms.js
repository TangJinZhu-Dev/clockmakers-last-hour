// Panoramic Canvas 2D room renderers for the three connected rooms of
// The Clockmaker's Last Hour (Workshop Main Hall, Study Alcove, Vault Foyer).

import {
  CONSTELLATIONS,
  HUD_TOP_H,
  INV_TOP_Y,
  LOGICAL_WIDTH,
  ROOM_HOTSPOTS,
  VIEW_H,
} from './data.js';
import {
  drawBrassFrame,
  drawBrassRivet,
  drawCandleFlame,
  drawClockFace,
  drawDamaskWall,
  drawDustMotes,
  drawGear,
  drawPersianRug,
  drawRoomVignette,
  drawWainscoting,
  drawWoodFloor,
  drawWoodPanel,
  roundRectPath,
} from './art.js';

// =========================================================================
// ROOM 1: WORKSHOP MAIN HALL (工坊主间)
// =========================================================================
function drawWorkshopRoom(ctx, state, t) {
  const y0 = HUD_TOP_H;

  // Back wall damask (warm Victorian pine-slate) & wainscoting & wood floor
  drawDamaskWall(ctx, 0, y0, LOGICAL_WIDTH, 342, '#222b29', '#141918', 'rgba(182, 146, 86, 0.08)');
  drawWainscoting(ctx, 0, y0 + 340, LOGICAL_WIDTH, 118, 8);
  drawWoodFloor(ctx, 0, y0 + 458, LOGICAL_WIDTH, INV_TOP_Y - (y0 + 458));

  // Decorative crown molding at top
  ctx.fillStyle = '#2d1a0f';
  ctx.fillRect(0, y0, LOGICAL_WIDTH, 14);
  ctx.fillStyle = 'rgba(225, 185, 110, 0.2)';
  ctx.fillRect(0, y0 + 13, LOGICAL_WIDTH, 2);

  // Persian carpet on workshop floor
  drawPersianRug(ctx, 355, 520, 560, 82);

  // --- Tall Arched Mullioned Window (Left: x:78, y:90, w:235, h:280) ---
  drawWorkshopWindow(ctx, 78, 90, 235, 280, t);

  // Moonlight beam slanting diagonally across the floor from the window
  ctx.save();
  const moonRay = ctx.createLinearGradient(120, 180, 440, 560);
  moonRay.addColorStop(0, 'rgba(148, 194, 245, 0.16)');
  moonRay.addColorStop(0.65, 'rgba(128, 174, 230, 0.07)');
  moonRay.addColorStop(1, 'rgba(110, 150, 210, 0)');
  ctx.fillStyle = moonRay;
  ctx.beginPath();
  ctx.moveTo(96, 130);
  ctx.lineTo(298, 130);
  ctx.lineTo(540, 585);
  ctx.lineTo(140, 585);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- Horology Blueprint & Wall Tool Rack (x:345, y:122, w:220, h:158) ---
  drawBlueprintBoard(ctx, 345, 122, 220, 158);

  // --- Master Workbench (spanning x:308..865, y:365..538) ---
  // Drop shadow under workbench
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fillRect(320, 520, 535, 24);

  // Workbench legs & lower crossbeam
  drawWoodPanel(ctx, 326, 392, 26, 146, 'walnut');
  drawWoodPanel(ctx, 822, 392, 26, 146, 'walnut');
  drawWoodPanel(ctx, 350, 496, 474, 18, 'walnut');
  // Main cabinet apron
  drawWoodPanel(ctx, 322, 386, 530, 114, 'walnut');

  // Workbench tabletop overhanging lip
  drawWoodPanel(ctx, 304, 364, 566, 26, 'oak');
  ctx.fillStyle = 'rgba(255, 224, 170, 0.2)';
  ctx.fillRect(306, 365, 562, 3);

  // --- Workbench Drawer (x:332, y:392, w:270, h:98) ---
  const drawerOpen = state.flags.drawerOpened;
  const dx = 342;
  const dy = 400;
  const dw = 250;
  const dh = 82;
  if (drawerOpen) {
    // Dark recessed drawer cavity
    ctx.fillStyle = '#120a05';
    ctx.fillRect(dx, dy, dw, dh);
    // Pulled-out drawer box
    drawWoodPanel(ctx, dx + 10, dy + 16, dw - 20, dh - 6, 'oak');
    ctx.fillStyle = '#24140b';
    ctx.fillRect(dx + 18, dy + 22, dw - 36, 24);
    // Brass shavings inside
    ctx.fillStyle = '#d3a247';
    for (let i = 0; i < 9; i++) {
      ctx.fillRect(dx + 34 + i * 21, dy + 32 + (i % 2) * 5, 6, 2);
    }
    // Drawer front face shifted slightly lower
    drawWoodPanel(ctx, dx + 4, dy + 44, dw - 8, 44, 'walnut');
    drawBrassFrame(ctx, dx + 8, dy + 48, dw - 16, 36, 2, 3);
    drawBrassDrawerPull(ctx, dx + dw / 2, dy + 66);
  } else {
    drawWoodPanel(ctx, dx, dy, dw, dh, 'walnut');
    drawBrassFrame(ctx, dx + 6, dy + 6, dw - 12, dh - 12, 2.5, 4);
    drawBrassDrawerPull(ctx, dx + dw / 2, dy + dh / 2);
    // Small brass label plate
    ctx.fillStyle = '#b98934';
    ctx.fillRect(dx + dw / 2 - 26, dy + 13, 52, 13);
    ctx.fillStyle = '#261408';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TOOLS', dx + dw / 2, dy + 23);
  }

  // Right-side decorative cabinet panel on workbench
  drawWoodPanel(ctx, 616, 400, 194, 82, 'walnut');
  drawBrassFrame(ctx, 624, 408, 178, 66, 2, 3);
  drawBrassRivet(ctx, 634, 418, 3);
  drawBrassRivet(ctx, 792, 418, 3);
  drawBrassRivet(ctx, 634, 464, 3);
  drawBrassRivet(ctx, 792, 464, 3);

  // Small loose tools & brass magnifying loupe on workbench top
  ctx.fillStyle = '#8b99a8';
  ctx.fillRect(520, 358, 48, 4); // brass rule
  ctx.fillStyle = '#d3a040';
  ctx.fillRect(522, 355, 14, 7);
  // Pocket watch parts jar
  ctx.fillStyle = 'rgba(205, 228, 240, 0.25)';
  ctx.fillRect(574, 336, 22, 28);
  ctx.strokeStyle = 'rgba(230, 245, 255, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(574, 336, 22, 28);
  ctx.fillStyle = '#9a6827';
  ctx.fillRect(572, 331, 26, 6);

  // --- Green-Glass Banker's Lamp (x:360, y:285, w:145, h:105) ---
  drawBankersLamp(ctx, 430, 364, t);

  // --- Walnut Mantel Clock on Workbench (x:615, y:112, w:210, h:245) ---
  drawMantelClockProp(ctx, 720, 364, state, t);

  // --- Side Velvet Pedestal & Ornate Music Box (Right: x:922, y:300, w:225, h:156) ---
  drawMusicBoxPedestal(ctx, 922, 300, state, t);

  // --- Wall Brass Sconce Candle (Far Right Wall) ---
  drawWallSconce(ctx, 1185, 215, t);

  // --- Decorative Hanging Wall Gears & Pendulum Silhouettes ---
  ctx.save();
  ctx.globalAlpha = 0.22;
  drawGear(ctx, 975, 158, 38, 14, t * 0.2, 'brass');
  drawGear(ctx, 1028, 198, 26, 10, -t * 0.28 + 0.3, 'copper');
  ctx.restore();

  // Warm floating dust motes illuminated by lamp & moonlight
  drawDustMotes(ctx, 60, y0 + 20, LOGICAL_WIDTH - 120, VIEW_H - 40, t, 34);

  // Subtle room vignette
  drawRoomVignette(ctx, 0, y0, LOGICAL_WIDTH, VIEW_H, 0.38);
}

function drawWorkshopWindow(ctx, x, y, w, h, t) {
  ctx.save();
  // Recessed stone/wood arch surround
  ctx.fillStyle = '#1b110b';
  roundRectPath(ctx, x - 12, y - 10, w + 24, h + 26, 12);
  ctx.fill();
  drawWoodPanel(ctx, x - 8, y - 6, w + 16, h + 18, 'walnut');

  // Arched night sky clip
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 72);
  ctx.arc(x + w / 2, y + 72, w / 2, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();

  // Midnight stormy indigo sky
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#091124');
  sky.addColorStop(0.55, '#142442');
  sky.addColorStop(1, '#1d3252');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Full moon & luminous clouds
  const moonX = x + w * 0.68;
  const moonY = y + 66;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 88);
  moonGlow.addColorStop(0, 'rgba(235, 245, 255, 0.95)');
  moonGlow.addColorStop(0.28, 'rgba(170, 206, 248, 0.45)');
  moonGlow.addColorStop(1, 'rgba(100, 150, 210, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 88, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f2f7ff';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
  ctx.fill();

  // Distant Victorian rooftops & illuminated clock tower spire
  ctx.fillStyle = '#09101d';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 210);
  ctx.lineTo(x + 48, y + 188);
  ctx.lineTo(x + 68, y + 205);
  ctx.lineTo(x + 92, y + 205);
  ctx.lineTo(x + 100, y + 132);
  ctx.lineTo(x + 114, y + 84); // clock tower spire
  ctx.lineTo(x + 128, y + 132);
  ctx.lineTo(x + 136, y + 212);
  ctx.lineTo(x + 185, y + 195);
  ctx.lineTo(x + w, y + 218);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  // Glowing miniature spire clock dial
  ctx.fillStyle = '#ffdf8c';
  ctx.beginPath();
  ctx.arc(x + 114, y + 148, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#24180c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 114, y + 148);
  ctx.lineTo(x + 114, y + 141);
  ctx.moveTo(x + 114, y + 148);
  ctx.lineTo(x + 110, y + 144);
  ctx.stroke();

  // Diagonal rain streaks (deterministic from t)
  ctx.strokeStyle = 'rgba(186, 218, 255, 0.34)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 38; i++) {
    const rx = x + (((i * 67 + t * 55) % (w + 40)) - 20);
    const ry = y + ((i * 53 + t * 230) % (h + 30)) - 15;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 7, ry + 22);
    ctx.stroke();
  }

  // Mullion grid bars
  ctx.strokeStyle = '#24150d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 115);
  ctx.lineTo(x + w, y + 115);
  ctx.moveTo(x, y + 195);
  ctx.lineTo(x + w, y + 195);
  ctx.stroke();

  ctx.restore();

  // Outer arch wooden trim
  ctx.strokeStyle = '#4e2f1b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 72);
  ctx.arc(x + w / 2, y + 72, w / 2, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.stroke();

  // Heavy window sill
  drawWoodPanel(ctx, x - 18, y + h, w + 36, 16, 'walnut');
  ctx.restore();
}

function drawBlueprintBoard(ctx, x, y, w, h) {
  ctx.save();
  // Cork/wood backing frame
  drawWoodPanel(ctx, x - 6, y - 6, w + 12, h + 12, 'walnut');
  // Deep Prussian blue blueprint paper
  const bp = ctx.createLinearGradient(x, y, x + w, y + h);
  bp.addColorStop(0, '#18375a');
  bp.addColorStop(1, '#10243d');
  ctx.fillStyle = bp;
  ctx.fillRect(x, y, w, h);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(170, 215, 255, 0.14)';
  ctx.lineWidth = 0.8;
  for (let gx = x + 16; gx < x + w; gx += 16) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y + 16; gy < y + h; gy += 16) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  // White technical escapement schematic lines
  ctx.strokeStyle = 'rgba(225, 242, 255, 0.72)';
  ctx.lineWidth = 1.3;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
  ctx.beginPath();
  ctx.arc(x + 68, y + 76, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 68, y + 76, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 148, y + 88, 28, 0, Math.PI * 2);
  ctx.stroke();
  // Crosshairs
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 76);
  ctx.lineTo(x + 110, y + 76);
  ctx.moveTo(x + 68, y + 34);
  ctx.lineTo(x + 68, y + 118);
  ctx.stroke();

  ctx.fillStyle = 'rgba(230, 245, 255, 0.85)';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('ESCAPEMENT NO.12', x + 104, y + 28);
  ctx.font = '9px monospace';
  ctx.fillText('12-TOOTH GEAR', x + 112, y + 44);

  // Brass tacks in corners
  drawBrassRivet(ctx, x + 8, y + 8, 4);
  drawBrassRivet(ctx, x + w - 8, y + 8, 4);
  drawBrassRivet(ctx, x + 8, y + h - 8, 4);
  drawBrassRivet(ctx, x + w - 8, y + h - 8, 4);
  ctx.restore();
}

function drawBrassDrawerPull(ctx, cx, cy) {
  ctx.save();
  // Escutcheon backplate
  const grad = ctx.createLinearGradient(cx - 28, cy, cx + 28, cy);
  grad.addColorStop(0, '#8d5f1c');
  grad.addColorStop(0.5, '#f2d07b');
  grad.addColorStop(1, '#794d14');
  ctx.fillStyle = grad;
  roundRectPath(ctx, cx - 28, cy - 8, 56, 16, 6);
  ctx.fill();
  // Bail handle loop
  ctx.strokeStyle = '#e7be62';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 14, 0, Math.PI);
  ctx.stroke();
  drawBrassRivet(ctx, cx - 18, cy, 3);
  drawBrassRivet(ctx, cx + 18, cy, 3);
  ctx.restore();
}

function drawBankersLamp(ctx, cx, baseY, t) {
  ctx.save();
  const pulse = 1 + Math.sin(t * 2.5) * 0.025;

  // Lush warm golden pool radiating across workbench & wall
  const glow = ctx.createRadialGradient(cx, baseY - 48, 12, cx, baseY - 22, 250 * pulse);
  glow.addColorStop(0, 'rgba(255, 220, 128, 0.44)');
  glow.addColorStop(0.45, 'rgba(245, 175, 65, 0.16)');
  glow.addColorStop(1, 'rgba(245, 150, 40, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, baseY - 22, 250 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Weighted stepped brass base
  const brass = ctx.createLinearGradient(cx - 32, baseY, cx + 32, baseY);
  brass.addColorStop(0, '#784e17');
  brass.addColorStop(0.45, '#f4d37e');
  brass.addColorStop(1, '#684110');
  ctx.fillStyle = brass;
  roundRectPath(ctx, cx - 30, baseY - 12, 60, 12, 4);
  ctx.fill();
  roundRectPath(ctx, cx - 18, baseY - 20, 36, 9, 3);
  ctx.fill();

  // Curved brass neck
  ctx.strokeStyle = '#d3a043';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 18);
  ctx.lineTo(cx, baseY - 62);
  ctx.stroke();

  // Emerald glass shade
  const shade = ctx.createLinearGradient(cx - 48, baseY - 84, cx + 48, baseY - 46);
  shade.addColorStop(0, '#0f5c3a');
  shade.addColorStop(0.45, '#259d65');
  shade.addColorStop(0.75, '#146a44');
  shade.addColorStop(1, '#083a24');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(cx - 44, baseY - 46);
  ctx.quadraticCurveTo(cx - 40, baseY - 84, cx, baseY - 84);
  ctx.quadraticCurveTo(cx + 40, baseY - 84, cx + 44, baseY - 46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c8953a';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Warm bulb glow peeking beneath shade
  ctx.fillStyle = 'rgba(255, 240, 175, 0.85)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 46, 36, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pull chain
  ctx.strokeStyle = '#e4be64';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx + 12, baseY - 45);
  ctx.lineTo(cx + 12, baseY - 27);
  ctx.stroke();
  ctx.fillStyle = '#f2d07a';
  ctx.beginPath();
  ctx.arc(cx + 12, baseY - 25, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMantelClockProp(ctx, cx, baseY, state, t) {
  ctx.save();
  // Walnut stepped pedestal base
  drawWoodPanel(ctx, cx - 94, baseY - 24, 188, 24, 'walnut');
  drawWoodPanel(ctx, cx - 80, baseY - 216, 160, 194, 'walnut');

  // Arched pediment hood
  ctx.beginPath();
  ctx.arc(cx, baseY - 210, 74, Math.PI, 0);
  ctx.closePath();
  const hood = ctx.createLinearGradient(cx - 74, baseY - 284, cx + 74, baseY - 210);
  hood.addColorStop(0, '#5d3720');
  hood.addColorStop(0.5, '#3b2011');
  hood.addColorStop(1, '#221008');
  ctx.fillStyle = hood;
  ctx.fill();
  ctx.strokeStyle = '#b98632';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brass finial at apex
  ctx.fillStyle = '#e5be63';
  ctx.beginPath();
  ctx.arc(cx, baseY - 291, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 2.5, baseY - 286, 5, 8);

  // Side carved pilasters
  drawWoodPanel(ctx, cx - 78, baseY - 210, 14, 186, 'oak');
  drawWoodPanel(ctx, cx + 64, baseY - 210, 14, 186, 'oak');

  // Lower pendulum glass window
  ctx.fillStyle = '#120b07';
  roundRectPath(ctx, cx - 44, baseY - 120, 88, 86, 6);
  ctx.fill();
  drawBrassFrame(ctx, cx - 44, baseY - 120, 88, 86, 3, 6);

  // Swinging brass pendulum inside window
  const swing = Math.sin(t * 2.4) * 0.24;
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - 41, baseY - 117, 82, 80);
  ctx.clip();
  ctx.translate(cx, baseY - 118);
  ctx.rotate(swing);
  ctx.strokeStyle = '#d4a347';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 58);
  ctx.stroke();
  const bob = ctx.createRadialGradient(-4, 58, 2, 0, 60, 15);
  bob.addColorStop(0, '#fff1bd');
  bob.addColorStop(0.55, '#cb9436');
  bob.addColorStop(1, '#6d4412');
  ctx.fillStyle = bob;
  ctx.beginPath();
  ctx.arc(0, 62, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Clock dial face (advances subtly with elapsed time)
  const totalMin = Math.min(59.9, state.elapsedSec / 60);
  drawClockFace(ctx, cx, baseY - 186, 50, 11 + totalMin / 60, totalMin, true);

  // Subtle brass tag if backplate is already opened
  if (state.flags.clockBackOpened) {
    ctx.fillStyle = 'rgba(235, 198, 110, 0.85)';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.flags.gearTaken ? 'OPENED' : 'GEAR INSIDE', cx, baseY - 10);
  }
  ctx.restore();
}

function drawMusicBoxPedestal(ctx, x, y, state, t) {
  ctx.save();
  const cx = x + 112;

  // Floor shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, 548, 86, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ornate wooden side stand
  drawWoodPanel(ctx, cx - 74, 412, 148, 18, 'mahogany');
  drawWoodPanel(ctx, cx - 58, 430, 16, 118, 'mahogany');
  drawWoodPanel(ctx, cx + 42, 430, 16, 118, 'mahogany');
  drawWoodPanel(ctx, cx - 52, 500, 104, 12, 'mahogany');

  // Deep crimson velvet runner cloth on top of stand
  ctx.fillStyle = '#6c1824';
  ctx.fillRect(cx - 70, 408, 140, 8);
  ctx.fillStyle = '#c89b44';
  ctx.fillRect(cx - 70, 415, 140, 2);

  // Ornate Rosewood Music Box body (resting on stand)
  const bx = cx - 64;
  const by = 342;
  const bw = 128;
  const bh = 66;
  drawWoodPanel(ctx, bx, by, bw, bh, 'rosewood');
  drawBrassFrame(ctx, bx + 4, by + 4, bw - 8, bh - 8, 2.5, 4);

  // Open propped glass lid showing interior cylinder
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bx + 4, by);
  ctx.lineTo(bx + 18, by - 36);
  ctx.lineTo(bx + bw - 18, by - 36);
  ctx.lineTo(bx + bw - 4, by);
  ctx.closePath();
  ctx.fillStyle = '#321417';
  ctx.fill();
  ctx.strokeStyle = '#c8953a';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Tiny gleaming brass cylinder & gear indicator inside
  ctx.fillStyle = '#dfb55c';
  ctx.fillRect(bx + 26, by - 14, 54, 11);
  if (state.flags.musicBoxGearInserted) {
    drawGear(ctx, bx + 92, by - 9, 9, 8, state.musicBoxPlayAnim > 0 ? t * 4 : 0.4, 'brass');
  } else {
    ctx.strokeStyle = 'rgba(255, 210, 130, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(bx + 92, by - 9, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Brass musical note emblem on box front
  ctx.fillStyle = '#ecc872';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('♪', cx, by + 38);

  // Secret bottom tray popped out if played!
  if (state.flags.musicBoxTrayOpen) {
    ctx.fillStyle = '#4f1218';
    ctx.fillRect(cx - 38, by + bh - 12, 76, 16);
    ctx.strokeStyle = '#e7be62';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx - 38, by + bh - 12, 76, 16);
    if (!state.flags.tinyKeyTaken) {
      // Shimmering silver key glint
      ctx.fillStyle = '#e6f0ff';
      ctx.beginPath();
      ctx.arc(cx, by + bh - 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Brass winding key sticking out right side
  ctx.strokeStyle = '#e6be64';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx + bw, by + 34);
  ctx.lineTo(bx + bw + 14, by + 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(bx + bw + 17, by + 28, 5, 0, Math.PI * 2);
  ctx.arc(bx + bw + 17, by + 40, 5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawWallSconce(ctx, cx, cy, t) {
  ctx.save();
  // Brass backplate
  const g = ctx.createLinearGradient(cx - 12, cy - 28, cx + 12, cy + 28);
  g.addColorStop(0, '#f3d485');
  g.addColorStop(0.5, '#b6812d');
  g.addColorStop(1, '#5d390e');
  ctx.fillStyle = g;
  roundRectPath(ctx, cx - 10, cy - 28, 20, 56, 8);
  ctx.fill();
  // Curved arm & candle cup
  ctx.strokeStyle = '#d39e3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 8);
  ctx.quadraticCurveTo(cx - 18, cy + 16, cx - 22, cy - 2);
  ctx.stroke();
  ctx.fillStyle = '#efe2c0';
  ctx.fillRect(cx - 26, cy - 26, 8, 24);
  drawCandleFlame(ctx, cx - 22, cy - 26, 0.8, t + 1.3);
  ctx.restore();
}

// =========================================================================
// ROOM 2: STUDY ALCOVE (书房角落)
// =========================================================================
function drawStudyRoom(ctx, state, t) {
  const y0 = HUD_TOP_H;

  // Deep burgundy damask library wall
  drawDamaskWall(ctx, 0, y0, LOGICAL_WIDTH, 344, '#32191e', '#1a0c10', 'rgba(218, 175, 98, 0.09)');
  drawWainscoting(ctx, 0, y0 + 342, LOGICAL_WIDTH, 116, 8);
  drawWoodFloor(ctx, 0, y0 + 458, LOGICAL_WIDTH, INV_TOP_Y - (y0 + 458));

  // Crown molding
  ctx.fillStyle = '#2d1710';
  ctx.fillRect(0, y0, LOGICAL_WIDTH, 14);

  // Study rug
  drawPersianRug(ctx, 350, 524, 520, 76);

  // --- Floor-to-ceiling Mahogany Bookshelf (Left: x:76, y:112, w:224, h:395) ---
  drawStudyBookshelf(ctx, 76, 112, 224, 395);

  // --- Framed Celestial Painting (Center-top: x:378, y:88, w:414, h:242) ---
  drawCelestialPaintingWall(ctx, 378, 88, 414, 242, state.flags.paintingUvLit, t);

  // --- Clockmaker's Writing Desk (Center-bottom: x:356..824, y:392..546) ---
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fillRect(368, 530, 444, 20);
  drawWoodPanel(ctx, 370, 412, 32, 134, 'mahogany');
  drawWoodPanel(ctx, 778, 412, 32, 134, 'mahogany');
  drawWoodPanel(ctx, 368, 412, 442, 108, 'mahogany');
  // Leather-inlaid desk top
  drawWoodPanel(ctx, 354, 392, 472, 22, 'walnut');
  ctx.fillStyle = '#18362a'; // green desk blotter
  ctx.fillRect(496, 394, 232, 10);
  ctx.strokeStyle = '#c89b44';
  ctx.lineWidth = 1;
  ctx.strokeRect(496, 394, 232, 10);

  // Desk accessories: inkwell, quill, scattered correspondence
  ctx.fillStyle = '#f1e3c4';
  ctx.fillRect(540, 384, 58, 9);
  ctx.fillStyle = '#1e2530';
  ctx.fillRect(622, 376, 16, 17);
  ctx.strokeStyle = '#efe5d2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(630, 378);
  ctx.quadraticCurveTo(646, 354, 662, 344);
  ctx.stroke();

  // --- Brass Candlestick on Desk (x:390, y:344, w:98, h:88) ---
  drawDeskCandlestick(ctx, 436, 394, t);

  // --- Locked / Unlocked Brass Desk Drawer (x:500, y:424, w:268, h:92) ---
  drawStudyDeskDrawer(ctx, 500, 424, 268, 92, state.flags.deskUnlocked);

  // --- Recessed Wall Safe Alcove (Right: x:896, y:162, w:268, h:264) ---
  drawRecessedSafeWall(ctx, 896, 162, 268, 264, state, t);

  // Floating dust motes
  drawDustMotes(ctx, 80, y0 + 25, LOGICAL_WIDTH - 160, VIEW_H - 50, t + 4.1, 28, 'rgba(255, 215, 150,');

  drawRoomVignette(ctx, 0, y0, LOGICAL_WIDTH, VIEW_H, 0.42);
}

function drawStudyBookshelf(ctx, x, y, w, h) {
  ctx.save();
  // Pediment crown
  drawWoodPanel(ctx, x - 12, y - 14, w + 24, 18, 'mahogany');
  drawWoodPanel(ctx, x, y, w, h, 'mahogany');

  const shelfCount = 5;
  const innerX = x + 14;
  const innerW = w - 28;
  const shelfH = (h - 32) / shelfCount;
  const bookPalette = ['#5e1d22', '#1d3847', '#26422c', '#61411d', '#3e2242', '#702a1d', '#242e3b', '#4d3a1e'];

  for (let s = 0; s < shelfCount; s++) {
    const sy = y + 14 + s * shelfH;
    // Recessed shelf back
    ctx.fillStyle = '#180a08';
    ctx.fillRect(innerX, sy, innerW, shelfH - 10);

    // Individual leather-bound books with gold bands
    let bx = innerX + 4;
    let bIdx = s * 13;
    while (bx < innerX + innerW - 14) {
      const bw = 11 + ((bIdx * 7) % 10);
      const bh = shelfH - 18 - ((bIdx * 5) % 16);
      const by = sy + shelfH - 10 - bh;
      const isAlmanac = s === 2 && bIdx === s * 13 + 4;
      ctx.fillStyle = isAlmanac ? '#8a232b' : bookPalette[bIdx % bookPalette.length];
      ctx.fillRect(bx, by, Math.min(bw, innerX + innerW - bx - 2), bh);
      // Spine shadow & highlight
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(bx + 1, by, 2, bh);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(bx + bw - 2, by, 2, bh);
      // Gold horizontal foil bands
      ctx.fillStyle = isAlmanac ? '#fae08c' : 'rgba(225, 186, 102, 0.65)';
      ctx.fillRect(bx + 2, by + 7, bw - 4, 2);
      ctx.fillRect(bx + 2, by + bh - 11, bw - 4, 2);
      if (isAlmanac) {
        ctx.fillRect(bx + 3, by + bh * 0.45, bw - 6, 4);
      }
      bx += bw + 1.5;
      bIdx++;
    }

    // Wooden shelf plank
    drawWoodPanel(ctx, innerX - 4, sy + shelfH - 10, innerW + 8, 10, 'walnut');
  }

  // Brass label plaque on shelf middle
  ctx.fillStyle = '#c89438';
  ctx.fillRect(x + w / 2 - 42, y + h - 18, 84, 13);
  ctx.fillStyle = '#241208';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOROLOGY', x + w / 2, y + h - 8);
  ctx.restore();
}

export function drawCelestialPaintingArt(ctx, x, y, w, h, uvLit, t, detailed = false) {
  ctx.save();
  // Deep indigo observatory sky canvas
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  if (uvLit) {
    bg.addColorStop(0, '#0f0b2e');
    bg.addColorStop(0.5, '#191247');
    bg.addColorStop(1, '#0d0924');
  } else {
    bg.addColorStop(0, '#0b1428');
    bg.addColorStop(0.55, '#13203d');
    bg.addColorStop(1, '#0c162b');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Subtle celestial astrolabe rings & quadrant dividers
  ctx.strokeStyle = uvLit ? 'rgba(135, 170, 255, 0.25)' : 'rgba(218, 182, 106, 0.18)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 10);
  ctx.lineTo(x + w / 2, y + h - 10);
  ctx.moveTo(x + 10, y + h / 2);
  ctx.lineTo(x + w - 10, y + h / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  // Faint background starfield (small non-cipher dust stars)
  for (let i = 0; i < 42; i++) {
    const sx = x + 12 + (((i * 137 + 29) % 97) / 97) * (w - 24);
    const sy = y + 12 + (((i * 89 + 41) % 83) / 83) * (h - 24);
    const alpha = uvLit ? 0.14 : 0.25;
    ctx.fillStyle = `rgba(220, 232, 255, ${alpha})`;
    ctx.fillRect(sx, sy, 1.4, 1.4);
  }

  // UV radial violet torch spotlight wash
  if (uvLit) {
    const uvGlow = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.5,
      w * 0.08,
      x + w * 0.5,
      y + h * 0.5,
      w * 0.62,
    );
    uvGlow.addColorStop(0, 'rgba(135, 78, 255, 0.28)');
    uvGlow.addColorStop(0.65, 'rgba(92, 48, 210, 0.14)');
    uvGlow.addColorStop(1, 'rgba(40, 18, 110, 0)');
    ctx.fillStyle = uvGlow;
    ctx.fillRect(x, y, w, h);
  }

  // Render the 4 cipher constellations from single source of truth CONSTELLATIONS
  for (const c of CONSTELLATIONS) {
    const pts = c.stars.map((s) => ({ px: x + s.x * w, py: y + s.y * h }));

    // Constellation connecting filaments (bright cyan-violet under UV, very faint gold otherwise)
    ctx.strokeStyle = uvLit ? 'rgba(118, 238, 255, 0.85)' : 'rgba(220, 190, 118, 0.22)';
    ctx.lineWidth = uvLit ? (detailed ? 2.6 : 1.6) : 1;
    ctx.beginPath();
    for (const [a, b] of c.edges) {
      ctx.moveTo(pts[a].px, pts[a].py);
      ctx.lineTo(pts[b].px, pts[b].py);
    }
    ctx.stroke();

    // Stars
    for (let idx = 0; idx < pts.length; idx++) {
      const { px, py } = pts[idx];
      const twinkle = 0.88 + 0.12 * Math.sin(t * 2.5 + idx * 1.4);
      const r = (detailed ? 5.2 : 3.2) * twinkle;

      if (uvLit) {
        const sg = ctx.createRadialGradient(px, py, 1, px, py, r * 3.4);
        sg.addColorStop(0, 'rgba(195, 252, 255, 1)');
        sg.addColorStop(0.45, 'rgba(110, 215, 255, 0.55)');
        sg.addColorStop(1, 'rgba(110, 120, 255, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(px, py, r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp 4-point star diamond + core
      ctx.fillStyle = uvLit ? '#e4fdff' : '#f8df96';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();

      if (detailed) {
        ctx.strokeStyle = uvLit ? 'rgba(180, 250, 255, 0.85)' : 'rgba(255, 234, 168, 0.7)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px - r * 2.1, py);
        ctx.lineTo(px + r * 2.1, py);
        ctx.moveTo(px, py - r * 2.1);
        ctx.lineTo(px, py + r * 2.1);
        ctx.stroke();
      }
    }

    // Quadrant labels (Roman numeral + Constellation name; in UV detailed view also shows glowing count badge)
    const lx = x + c.labelPos.x * w;
    const ly = y + c.labelPos.y * h;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (detailed) {
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillStyle = uvLit ? '#b4f5ff' : '#e6ca85';
      ctx.fillText(`${c.roman}. ${c.nameEn} (${c.nameZh})`, lx, ly);
      if (uvLit) {
        ctx.font = 'bold 14px monospace';
        ctx.fillStyle = '#d4b3ff';
        ctx.fillText(`★ ${c.count} stars`, lx, ly + 19);
      }
    } else {
      ctx.font = 'bold 10px Georgia, serif';
      ctx.fillStyle = uvLit ? '#9af2ff' : 'rgba(235, 206, 134, 0.78)';
      ctx.fillText(`${c.roman}. ${c.nameEn}`, lx, ly);
    }
  }
  ctx.restore();
}

function drawCelestialPaintingWall(ctx, x, y, w, h, uvLit, t) {
  ctx.save();
  // Wall drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(x + 8, y + 10, w, h);

  // Ornate carved gilt frame
  const frameGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  frameGrad.addColorStop(0, '#f3d27d');
  frameGrad.addColorStop(0.3, '#a67223');
  frameGrad.addColorStop(0.6, '#d9ab4e');
  frameGrad.addColorStop(1, '#684110');
  ctx.fillStyle = frameGrad;
  roundRectPath(ctx, x, y, w, h, 6);
  ctx.fill();

  // Inner dark velvet mat
  ctx.fillStyle = '#1b110d';
  ctx.fillRect(x + 14, y + 14, w - 28, h - 28);

  // Painting canvas
  drawCelestialPaintingArt(ctx, x + 20, y + 20, w - 40, h - 40, uvLit, t, false);

  // Inner brass lip
  drawBrassFrame(ctx, x + 19, y + 19, w - 38, h - 38, 2, 2);

  // Brass picture lamp mounted above frame
  ctx.fillStyle = '#c89236';
  roundRectPath(ctx, x + w / 2 - 48, y - 14, 96, 10, 4);
  ctx.fill();
  const picGlow = ctx.createRadialGradient(x + w / 2, y + 16, 12, x + w / 2, y + 60, 175);
  picGlow.addColorStop(0, uvLit ? 'rgba(150, 110, 255, 0.24)' : 'rgba(255, 222, 140, 0.22)');
  picGlow.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = picGlow;
  ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  ctx.restore();
}

function drawDeskCandlestick(ctx, cx, baseY, t) {
  ctx.save();
  // Brass saucer base & stem
  const g = ctx.createLinearGradient(cx - 22, baseY, cx + 22, baseY);
  g.addColorStop(0, '#784e16');
  g.addColorStop(0.5, '#f2d07a');
  g.addColorStop(1, '#603b0f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 3, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 5, baseY - 26, 10, 22);
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 26, 12, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ivory wax taper with slight drip
  ctx.fillStyle = '#f3e7ca';
  ctx.fillRect(cx - 5, baseY - 62, 10, 36);
  ctx.fillStyle = '#e2cfa6';
  ctx.fillRect(cx + 2, baseY - 58, 3, 14);

  drawCandleFlame(ctx, cx, baseY - 62, 1.05, t);
  ctx.restore();
}

function drawStudyDeskDrawer(ctx, x, y, w, h, unlocked) {
  ctx.save();
  if (unlocked) {
    ctx.fillStyle = '#120806';
    ctx.fillRect(x, y, w, h);
    drawWoodPanel(ctx, x + 8, y + 18, w - 16, h - 10, 'mahogany');
    drawBrassFrame(ctx, x + 12, y + 24, w - 24, h - 22, 2, 3);
    drawBrassDrawerPull(ctx, x + w / 2, y + h / 2 + 12);
    ctx.fillStyle = '#8fd39f';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('UNLOCKED', x + w / 2, y + 14);
  } else {
    drawWoodPanel(ctx, x, y, w, h, 'mahogany');
    drawBrassFrame(ctx, x + 6, y + 6, w - 12, h - 12, 2.5, 4);
    // Silver filigree keyhole plate
    ctx.fillStyle = '#d3dfec';
    roundRectPath(ctx, x + w / 2 - 12, y + 14, 24, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#161114';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 23, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + 25, 4, 9);
    drawBrassDrawerPull(ctx, x + w / 2, y + 62);
  }
  ctx.restore();
}

function drawRecessedSafeWall(ctx, x, y, w, h, state, t) {
  ctx.save();
  // Recessed dark masonry niche
  ctx.fillStyle = '#120b0d';
  roundRectPath(ctx, x - 12, y - 12, w + 24, h + 24, 10);
  ctx.fill();
  drawWoodPanel(ctx, x - 8, y - 8, w + 16, h + 16, 'walnut');

  // Heavy riveted steel & brass safe cabinet
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#3a424c');
  steel.addColorStop(0.5, '#262c34');
  steel.addColorStop(1, '#171b21');
  ctx.fillStyle = steel;
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fill();
  drawBrassFrame(ctx, x, y, w, h, 6, 8);

  if (state.flags.safeUnlocked) {
    // Open interior dark vault cavity
    ctx.fillStyle = '#0d1014';
    ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
    // Velvet shelf
    ctx.fillStyle = '#5a1922';
    ctx.fillRect(x + 20, y + h * 0.56, w - 40, 14);
    ctx.fillStyle = '#8ef0a8';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAFE OPEN', x + w / 2, y + 48);
    if (!state.flags.doorKeyTaken || !state.flags.dialSlipTaken) {
      ctx.fillStyle = '#f8dc8c';
      ctx.font = '12px Georgia, serif';
      ctx.fillText('Items Inside — Click to Collect', x + w / 2, y + h * 0.45);
    } else {
      ctx.fillStyle = 'rgba(220,210,190,0.55)';
      ctx.font = '12px Georgia, serif';
      ctx.fillText('Vault Empty', x + w / 2, y + h * 0.45);
    }
  } else {
    // Closed vault door with brass corner rivets
    const rivets = [
      [x + 18, y + 18],
      [x + w - 18, y + 18],
      [x + 18, y + h - 18],
      [x + w - 18, y + h - 18],
    ];
    for (const [rx, ry] of rivets) drawBrassRivet(ctx, rx, ry, 5);

    // Mini keypad faceplate
    ctx.fillStyle = '#181c22';
    roundRectPath(ctx, x + 36, y + 28, w - 72, 118, 6);
    ctx.fill();
    drawBrassFrame(ctx, x + 36, y + 28, w - 72, 118, 2.5, 6);

    // Amber readout strip
    ctx.fillStyle = '#241406';
    ctx.fillRect(x + 52, y + 40, w - 104, 24);
    ctx.fillStyle = '#ffb84d';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    const preview = (state.keypadInput + '____').slice(0, 4).split('').join(' ');
    ctx.fillText(preview, x + w / 2, y + 57);

    // Tiny brass key grid
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = '#b98934';
        ctx.fillRect(x + 68 + col * 48, y + 74 + row * 21, 34, 15);
      }
    }

    // Heavy vault spoked wheel handle below keypad
    const wx = x + w / 2;
    const wy = y + 202;
    ctx.strokeStyle = '#d7a444';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(wx, wy, 34, 0, Math.PI * 2);
    ctx.stroke();
    for (let s = 0; s < 4; s++) {
      const a = (s * Math.PI) / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(a) * 34, wy - Math.sin(a) * 34);
      ctx.lineTo(wx + Math.cos(a) * 34, wy + Math.sin(a) * 34);
      ctx.stroke();
    }
    drawBrassRivet(ctx, wx, wy, 9);

    // Pulsing red locked indicator LED
    const pulse = 0.55 + 0.45 * Math.sin(t * 3.2);
    ctx.fillStyle = `rgba(255, 72, 62, ${pulse})`;
    ctx.beginPath();
    ctx.arc(x + w - 48, y + 48, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// ROOM 3: VAULT FOYER (保险门厅)
// =========================================================================
function drawFoyerRoom(ctx, state, t) {
  const y0 = HUD_TOP_H;

  // Deep slate-stone architectural foyer walls
  drawDamaskWall(ctx, 0, y0, LOGICAL_WIDTH, 412, '#1f232c', '#12151c', 'rgba(180, 165, 130, 0.06)');

  // Carved stone pilasters flanking exit archway
  drawStonePilaster(ctx, 374, y0 + 14, 56, 456);
  drawStonePilaster(ctx, 830, y0 + 14, 56, 456);

  // Checkered marble foyer floor
  drawCheckeredMarbleFloor(ctx, 0, y0 + 462, LOGICAL_WIDTH, INV_TOP_Y - (y0 + 462));

  // Runner carpet leading to the door
  drawPersianRug(ctx, 430, 526, 400, 76);

  // --- Stained-Glass Fanlight Transom above Door (x:446, y:78, w:368, h:112) ---
  drawStainedGlassTransom(ctx, 446, 78, 368, 112, t);

  // --- Brass Gas Lantern (Left Wall: x:158, y:168, w:120, h:180) ---
  drawGasLantern(ctx, 218, 250, t);

  // --- Clockmaker Brass Plaque (Left Lower Wall: x:144, y:382, w:184, h:114) ---
  drawFoyerPlaque(ctx, 144, 382, 184, 114);

  // --- Heavy Oak & Brass Exit Door (Center: x:454, y:196, w:352, h:366) ---
  drawExitDoor(ctx, 454, 196, 352, 366, state, t);

  // --- Wall-Mounted Brass Combination Dial Housing (Right: x:856, y:238, w:222, h:222) ---
  drawFoyerDialWall(ctx, 856, 238, 222, 222, state, t);

  // Brass umbrella stand on far right corner
  ctx.save();
  const ug = ctx.createLinearGradient(1130, 440, 1188, 440);
  ug.addColorStop(0, '#6a4312');
  ug.addColorStop(0.5, '#e2b95c');
  ug.addColorStop(1, '#55330b');
  ctx.fillStyle = ug;
  roundRectPath(ctx, 1134, 434, 48, 92, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a2208';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Floating dust motes
  drawDustMotes(
    ctx,
    90,
    y0 + 30,
    LOGICAL_WIDTH - 180,
    VIEW_H - 60,
    t + 7.2,
    24,
    state.flags.doorOpened ? 'rgba(185, 225, 255,' : 'rgba(255, 218, 150,',
  );

  drawRoomVignette(ctx, 0, y0, LOGICAL_WIDTH, VIEW_H, state.flags.doorOpened ? 0.25 : 0.42);
}

function drawStonePilaster(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#272b34');
  g.addColorStop(0.35, '#3b414d');
  g.addColorStop(0.75, '#2b303a');
  g.addColorStop(1, '#191c23');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  // Fluted grooves
  ctx.strokeStyle = 'rgba(0,0,0,0.38)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const gx = x + (w / 4) * i;
    ctx.beginPath();
    ctx.moveTo(gx, y + 24);
    ctx.lineTo(gx, y + h - 24);
    ctx.stroke();
  }
  // Capital & plinth
  ctx.fillStyle = '#474e5c';
  ctx.fillRect(x - 6, y, w + 12, 18);
  ctx.fillRect(x - 6, y + h - 22, w + 12, 22);
}

function drawCheckeredMarbleFloor(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#181a21';
  ctx.fillRect(x, y, w, h);
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const rows = 5;
  const cols = 14;
  for (let r = 0; r < rows; r++) {
    const yTop = y + (r / rows) * h;
    const yBot = y + ((r + 1) / rows) * h;
    const spreadTop = 1 + (r / rows) * 0.45;
    const spreadBot = 1 + ((r + 1) / rows) * 0.45;
    const cx = x + w / 2;
    const baseTileW = w / cols;
    for (let c = -cols; c <= cols; c++) {
      const isLight = (r + c + 100) % 2 === 0;
      ctx.fillStyle = isLight ? '#3d3a36' : '#1b1d24';
      ctx.beginPath();
      ctx.moveTo(cx + c * baseTileW * spreadTop, yTop);
      ctx.lineTo(cx + (c + 1) * baseTileW * spreadTop, yTop);
      ctx.lineTo(cx + (c + 1) * baseTileW * spreadBot, yBot);
      ctx.lineTo(cx + c * baseTileW * spreadBot, yBot);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Floor sheen
  const sheen = ctx.createLinearGradient(x, y, x, y + h);
  sheen.addColorStop(0, 'rgba(0,0,0,0.45)');
  sheen.addColorStop(0.5, 'rgba(255, 220, 165, 0.05)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function drawStainedGlassTransom(ctx, x, y, w, h, t) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h;
  const rx = w / 2;
  const ry = h;

  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0);
  ctx.closePath();
  ctx.save();
  ctx.clip();

  // Luminous moonlit stained glass panes
  const bg = ctx.createRadialGradient(cx, cy - 20, 10, cx, cy - 10, rx);
  bg.addColorStop(0, '#ffd480');
  bg.addColorStop(0.45, '#466ba6');
  bg.addColorStop(1, '#1b2c4d');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Radial lead muntins
  ctx.strokeStyle = '#1b1817';
  ctx.lineWidth = 4;
  for (let i = 1; i <= 7; i++) {
    const ang = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.52, ry * 0.52, 0, Math.PI, 0);
  ctx.stroke();

  // Gentle shimmer
  const sh = 0.08 + 0.04 * Math.sin(t * 1.4);
  ctx.fillStyle = `rgba(210, 235, 255, ${sh})`;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // Stone arch rim
  ctx.strokeStyle = '#4e5461';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawGasLantern(ctx, cx, cy, t) {
  ctx.save();
  const flicker = 1 + Math.sin(t * 8.1) * 0.03;

  // Warm ambient lantern aura
  const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 195 * flicker);
  halo.addColorStop(0, 'rgba(255, 206, 118, 0.42)');
  halo.addColorStop(0.5, 'rgba(235, 145, 50, 0.14)');
  halo.addColorStop(1, 'rgba(220, 120, 30, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 195 * flicker, 0, Math.PI * 2);
  ctx.fill();

  // Wall bracket & top cap
  ctx.fillStyle = '#c48f35';
  roundRectPath(ctx, cx - 28, cy - 64, 56, 12, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy - 52);
  ctx.lineTo(cx, cy - 78);
  ctx.lineTo(cx + 24, cy - 52);
  ctx.closePath();
  ctx.fill();

  // Glass hexagonal lantern body
  ctx.fillStyle = 'rgba(255, 230, 165, 0.25)';
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy - 52);
  ctx.lineTo(cx + 24, cy - 52);
  ctx.lineTo(cx + 18, cy + 28);
  ctx.lineTo(cx - 18, cy + 28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d39f42';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner gas flame
  drawCandleFlame(ctx, cx, cy + 12, 1.35, t + 2.4);

  // Lower brass finial
  ctx.fillStyle = '#a47222';
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy + 28);
  ctx.lineTo(cx + 18, cy + 28);
  ctx.lineTo(cx, cy + 54);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFoyerPlaque(ctx, x, y, w, h) {
  ctx.save();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#e8c166');
  g.addColorStop(0.5, '#b6802a');
  g.addColorStop(1, '#754c13');
  ctx.fillStyle = g;
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#3d2409';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 244, 200, 0.45)';
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, x + 7, y + 7, w - 14, h - 14, 4);
  ctx.stroke();

  drawBrassRivet(ctx, x + 13, y + 13, 3.5);
  drawBrassRivet(ctx, x + w - 13, y + 13, 3.5);
  drawBrassRivet(ctx, x + 13, y + h - 13, 3.5);
  drawBrassRivet(ctx, x + w - 13, y + h - 13, 3.5);

  ctx.fillStyle = '#251407';
  ctx.textAlign = 'center';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('A. PENDELTON', x + w / 2, y + 36);
  ctx.font = '10px Georgia, serif';
  ctx.fillText('MASTER HOROLOGIST', x + w / 2, y + 54);
  ctx.fillText('EST. 1889', x + w / 2, y + 71);
  ctx.font = 'italic 10px Georgia, serif';
  ctx.fillText('“Mind the Three Hours”', x + w / 2, y + 92);
  ctx.restore();
}

function drawExitDoor(ctx, x, y, w, h, state, t) {
  ctx.save();
  // Door jamb surround
  drawWoodPanel(ctx, x - 14, y - 8, w + 28, h + 12, 'walnut');

  if (state.flags.doorOpened) {
    // --- OPEN EXIT DOOR REVEALING MOONLIT COURTYARD ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Starry midnight blue sky & luminous full moon outside
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#0a1630');
    sky.addColorStop(0.55, '#19325c');
    sky.addColorStop(1, '#264470');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Radiant moon & halo
    const mx = x + w * 0.52;
    const my = y + 98;
    const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 155);
    mg.addColorStop(0, 'rgba(245, 250, 255, 0.98)');
    mg.addColorStop(0.32, 'rgba(175, 212, 255, 0.52)');
    mg.addColorStop(1, 'rgba(100, 150, 220, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, 155, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fbff';
    ctx.beginPath();
    ctx.arc(mx, my, 34, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling night stars
    for (let i = 0; i < 36; i++) {
      const sx = x + 16 + (((i * 97 + 13) % 91) / 91) * (w - 32);
      const sy = y + 14 + (((i * 53 + 29) % 55) / 55) * 190;
      const a = 0.45 + 0.5 * Math.sin(t * 2.2 + i);
      ctx.fillStyle = `rgba(235, 245, 255, ${a})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Courtyard cobblestone pathway & distant iron archway + glowing streetlamps
    ctx.fillStyle = '#0e1726';
    ctx.fillRect(x, y + 258, w, h - 258);
    // Perspective cobblestone path lit by moonlight
    const pathGrad = ctx.createLinearGradient(x + w / 2, y + 258, x + w / 2, y + h);
    pathGrad.addColorStop(0, '#30496d');
    pathGrad.addColorStop(1, '#587aa6');
    ctx.fillStyle = pathGrad;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.36, y + 258);
    ctx.lineTo(x + w * 0.64, y + 258);
    ctx.lineTo(x + w * 0.92, y + h);
    ctx.lineTo(x + w * 0.08, y + h);
    ctx.closePath();
    ctx.fill();

    // Courtyard lampposts glowing warmly
    for (const lx of [x + 86, x + w - 86]) {
      ctx.fillStyle = '#121822';
      ctx.fillRect(lx - 3, y + 190, 6, 82);
      const lg = ctx.createRadialGradient(lx, y + 186, 2, lx, y + 186, 36);
      lg.addColorStop(0, 'rgba(255, 224, 130, 0.95)');
      lg.addColorStop(1, 'rgba(255, 190, 80, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, y + 186, 36, 0, Math.PI * 2);
      ctx.fill();
    }

    // Heavy oak door panel swung inward on the left hinge (perspective trapezoid)
    ctx.fillStyle = '#4c2c16';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 76, y + 18);
    ctx.lineTo(x + 76, y + h - 18);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c8953a';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
    // Bright moonlight pouring onto the foyer threshold
    const spill = ctx.createLinearGradient(x + w / 2, y + h - 10, x + w / 2, INV_TOP_Y);
    spill.addColorStop(0, 'rgba(180, 220, 255, 0.34)');
    spill.addColorStop(1, 'rgba(140, 190, 255, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + h);
    ctx.lineTo(x + w - 20, y + h);
    ctx.lineTo(x + w + 90, INV_TOP_Y);
    ctx.lineTo(x - 90, INV_TOP_Y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  // --- CLOSED HEAVY OAK & BRASS EXIT DOOR ---
  drawWoodPanel(ctx, x, y, w, h, 'oak');

  // Vertical plank grooves
  ctx.strokeStyle = 'rgba(20, 10, 4, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    const px = x + (w / 6) * i;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }

  // Carved double recessed panels
  drawBrassFrame(ctx, x + 26, y + 26, w - 52, 134, 3, 6);
  drawBrassFrame(ctx, x + 26, y + 186, w - 52, 154, 3, 6);

  // Decorative brass clockwork rosette emblem in upper panel
  ctx.save();
  ctx.globalAlpha = 0.8;
  drawGear(ctx, x + w / 2, y + 92, 34, 12, 0.2, 'brass');
  ctx.restore();

  // Heavy forged brass hinge straps on left side
  for (const hy of [y + 52, y + 296]) {
    ctx.fillStyle = '#a87624';
    roundRectPath(ctx, x, hy, 84, 18, 4);
    ctx.fill();
    drawBrassRivet(ctx, x + 16, hy + 9, 4);
    drawBrassRivet(ctx, x + 46, hy + 9, 4);
    drawBrassRivet(ctx, x + 70, hy + 9, 4);
  }

  // Master Brass Keyhole & Ring Handle on right side of door
  const kx = x + w - 62;
  const ky = y + 216;
  const plateGrad = ctx.createLinearGradient(kx - 20, ky - 42, kx + 20, ky + 42);
  plateGrad.addColorStop(0, '#f3d27d');
  plateGrad.addColorStop(0.5, '#b6802a');
  plateGrad.addColorStop(1, '#663f0e');
  ctx.fillStyle = plateGrad;
  roundRectPath(ctx, kx - 20, ky - 42, 40, 88, 10);
  ctx.fill();
  ctx.strokeStyle = '#3c2408';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Keyhole slot
  ctx.fillStyle = '#120b06';
  ctx.beginPath();
  ctx.arc(kx, ky + 12, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(kx - 3.5, ky + 16, 7, 17);

  // Brass door handle ring
  ctx.strokeStyle = '#f2cf78';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(kx, ky - 14, 15, 0, Math.PI * 2);
  ctx.stroke();

  // --- Sliding Iron Crossbar connected to the Brass Combination Dial ---
  const barY = y + 158;
  const barShift = state.flags.dialUnlocked ? 195 : 0;
  ctx.save();
  // Heavy iron bracket guides
  ctx.fillStyle = '#252a33';
  ctx.fillRect(x + 12, barY - 8, 22, 34);
  ctx.fillRect(x + w - 34, barY - 8, 22, 34);

  // The sliding steel/brass bolt bar itself
  const barGrad = ctx.createLinearGradient(0, barY, 0, barY + 18);
  barGrad.addColorStop(0, '#8d99a8');
  barGrad.addColorStop(0.5, '#4b5563');
  barGrad.addColorStop(1, '#262c35');
  ctx.fillStyle = barGrad;
  const barStartX = x + 16 + barShift;
  const barEndX = Math.min(866, x + w + 56);
  if (barStartX < barEndX) {
    ctx.fillRect(barStartX, barY, barEndX - barStartX, 18);
    ctx.strokeStyle = '#14181f';
    ctx.lineWidth = 2;
    ctx.strokeRect(barStartX, barY, barEndX - barStartX, 18);
  }
  ctx.restore();

  // Small lock status badge above keyhole
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  if (state.flags.dialUnlocked) {
    ctx.fillStyle = '#92f0aa';
    ctx.fillText('BAR CLEAR — USE KEY', x + w / 2, y + h - 14);
  } else {
    ctx.fillStyle = '#f3b778';
    ctx.fillText('LOCKED: DIAL BAR + MASTER KEY', x + w / 2, y + h - 14);
  }

  ctx.restore();
}

function drawFoyerDialWall(ctx, x, y, w, h, state, t) {
  ctx.save();
  // Wall mounting plate
  const plate = ctx.createLinearGradient(x, y, x + w, y + h);
  plate.addColorStop(0, '#363d48');
  plate.addColorStop(1, '#1c2028');
  ctx.fillStyle = plate;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  drawBrassFrame(ctx, x, y, w, h, 5, 14);

  const cx = x + w / 2;
  const cy = y + h / 2 + 10;
  const r = 68;

  // Three tumbler status lamps across top
  for (let i = 0; i < 3; i++) {
    const lx = cx - 42 + i * 42;
    const ly = y + 26;
    const lit = i < state.dialProgress.length || state.flags.dialUnlocked;
    ctx.fillStyle = lit ? '#46e885' : '#4a2020';
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 16);
      lg.addColorStop(0, 'rgba(90, 255, 150, 0.7)');
      lg.addColorStop(1, 'rgba(90, 255, 150, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#c89438';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Rotary brass dial wheel preview
  const wheelGrad = ctx.createRadialGradient(cx - 18, cy - 18, 6, cx, cy, r);
  wheelGrad.addColorStop(0, '#f8dc8c');
  wheelGrad.addColorStop(0.6, '#b8832c');
  wheelGrad.addColorStop(1, '#5c390e');
  ctx.fillStyle = wheelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#331e08';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner dark ring & 12 tick marks
  ctx.fillStyle = '#1b140d';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-state.dialAngle);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#e7c165';
    ctx.lineWidth = i % 3 === 0 ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r * 0.62, Math.sin(ang) * r * 0.62);
    ctx.lineTo(Math.cos(ang) * r * 0.74, Math.sin(ang) * r * 0.74);
    ctx.stroke();
  }
  ctx.restore();

  // Red pointer triangle at top
  ctx.fillStyle = '#e6493e';
  ctx.beginPath();
  ctx.moveTo(cx, cy - r + 10);
  ctx.lineTo(cx - 7, cy - r - 6);
  ctx.lineTo(cx + 7, cy - r - 6);
  ctx.closePath();
  ctx.fill();

  // Center knob showing current number
  ctx.fillStyle = '#d39e40';
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241407';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(state.dialPosition), cx, cy + 1);

  // Subtle ambient shine if unlocked
  if (state.flags.dialUnlocked) {
    ctx.strokeStyle = `rgba(110, 245, 160, ${0.45 + 0.25 * Math.sin(t * 2)})`;
    ctx.lineWidth = 3;
    roundRectPath(ctx, x - 3, y - 3, w + 6, h + 6, 16);
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// MAIN ROOM DISPATCH + HOTSPOT HIGHLIGHT OVERLAY
// =========================================================================
export function drawActiveRoom(ctx, state, t) {
  if (state.room === 'workshop') {
    drawWorkshopRoom(ctx, state, t);
  } else if (state.room === 'study') {
    drawStudyRoom(ctx, state, t);
  } else {
    drawFoyerRoom(ctx, state, t);
  }

  // Highlight currently hovered or keyboard-focused hotspot (when no modal blocks the view)
  if (state.screen === 'play' && !state.modal) {
    const spots = ROOM_HOTSPOTS[state.room] ?? [];
    const focusedId =
      state.focusedHotspotIndex >= 0 && state.focusedHotspotIndex < spots.length
        ? spots[state.focusedHotspotIndex].id
        : null;
    const activeId = state.hoveredHotspot || focusedId;
    if (activeId) {
      const spot = spots.find((s) => s.id === activeId);
      if (spot) {
        drawHotspotHighlight(ctx, spot, t);
      }
    }
  }
}

function drawHotspotHighlight(ctx, spot, t) {
  ctx.save();
  const pulse = 0.72 + 0.28 * Math.sin(t * 4.2);

  // Soft golden aura border around hovered object
  roundRectPath(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
  ctx.strokeStyle = `rgba(250, 214, 122, ${(0.82 * pulse).toFixed(3)})`;
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255, 200, 90, 0.85)';
  ctx.shadowBlur = 14;
  ctx.stroke();

  // Subtle corner ticks
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 224, 138, 0.08)';
  ctx.fill();

  // Floating bilingual name badge positioned cleanly without clipping
  const label = `${spot.nameEn} · ${spot.nameZh}`;
  ctx.font = 'bold 14px Georgia, "Noto Serif SC", serif';
  const tw = ctx.measureText(label).width;
  const bw = tw + 26;
  const bh = 30;
  let bx = spot.x + spot.w / 2 - bw / 2;
  bx = Math.max(18, Math.min(LOGICAL_WIDTH - bw - 18, bx));
  let by = spot.y - bh - 10;
  if (by < HUD_TOP_H + 8) {
    by = spot.y + 10;
  }

  roundRectPath(ctx, bx, by, bw, bh, 7);
  ctx.fillStyle = 'rgba(18, 12, 8, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#e5be64';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#fae7b4';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + bw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}
