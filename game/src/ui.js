// Top HUD bar, bottom velvet inventory tray, room navigation arrows,
// bilingual narrative toast ribbon, Title Screen, and Escape Victory overlay.

import {
  HUD_TOP_H,
  INV_H,
  INV_TOP_Y,
  ITEMS,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  ROOM_ORDER,
  ROOMS,
} from './data.js';
import { computeRating, formatElapsed, formatRemaining } from './state.js';
import {
  drawBrassFrame,
  drawBrassRivet,
  drawClockFace,
  drawGear,
  drawItemIcon,
  drawWoodPanel,
  roundRectPath,
} from './art.js';
import { drawBrassButton } from './modals.js';

export function drawTopHud(ctx, state, t, uiHits) {
  ctx.save();
  // Dark mahogany bar with subtle brass underline
  const barGrad = ctx.createLinearGradient(0, 0, 0, HUD_TOP_H);
  barGrad.addColorStop(0, '#23150e');
  barGrad.addColorStop(1, '#140c08');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, HUD_TOP_H);
  ctx.fillStyle = '#b98630';
  ctx.fillRect(0, HUD_TOP_H - 2, LOGICAL_WIDTH, 2);

  // Room tabs on left (Workshop | Study | Foyer)
  let tabX = 16;
  for (const rId of ROOM_ORDER) {
    const r = ROOMS[rId];
    const active = state.room === rId;
    const w = rId === 'workshop' ? 168 : 138;
    const h = 36;
    const y = 10;
    roundRectPath(ctx, tabX, y, w, h, 7);
    ctx.fillStyle = active ? '#633c1b' : 'rgba(255, 224, 170, 0.06)';
    ctx.fill();
    ctx.strokeStyle = active ? '#f4d078' : 'rgba(205, 165, 92, 0.28)';
    ctx.lineWidth = active ? 2 : 1.2;
    ctx.stroke();

    ctx.fillStyle = active ? '#fff1c9' : '#c8b28e';
    ctx.font = `bold 12px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.nameEn, tabX + w / 2, y + 12);
    ctx.font = '11px "Noto Serif SC", Georgia, serif';
    ctx.fillStyle = active ? '#f1cf7e' : '#9c8a6e';
    ctx.fillText(r.nameZh, tabX + w / 2, y + 26);

    uiHits.push({ id: `hud_room_${rId}`, x: tabX, y, w, h, roomId: rId });
    tabX += w + 8;
  }

  // Center Midnight Countdown Clock Pill
  const clockX = 508;
  const clockW = 264;
  roundRectPath(ctx, clockX, 8, clockW, 40, 20);
  ctx.fillStyle = state.midnightReached ? 'rgba(130, 28, 28, 0.85)' : 'rgba(10, 7, 5, 0.78)';
  ctx.fill();
  ctx.strokeStyle = state.midnightReached ? '#ff857a' : '#d29d40';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Miniature ticking clock icon
  drawClockFace(ctx, clockX + 24, 28, 15, 11 + state.elapsedSec / 3600, (state.elapsedSec / 60) % 60, false);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (state.midnightReached) {
    ctx.fillStyle = '#ffd0cc';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`MIDNIGHT STRUCK · ${formatElapsed(state.elapsedSec)}`, clockX + 48, 28);
  } else {
    ctx.fillStyle = '#fae4ad';
    ctx.font = 'bold 13.5px monospace';
    ctx.fillText(`LEFT ${formatRemaining(state.elapsedSec)}`, clockX + 48, 21);
    ctx.fillStyle = '#bfa67e';
    ctx.font = '11px monospace';
    ctx.fillText(`ELAPSED ${formatElapsed(state.elapsedSec)}  ·  12:00 AM`, clockX + 48, 37);
  }

  // Right utility buttons: Journal [J], Hint [H], Mute [M], Reset
  const buttons = [
    {
      id: 'hud_journal',
      label: 'Journal [J]',
      w: 112,
      badge: state.journalUnread > 0 ? String(state.journalUnread) : null,
      active: state.modal === 'journal',
    },
    {
      id: 'hud_hint',
      label: `Hint [H] (${state.hintsUsed})`,
      w: 114,
      badge: null,
      active: state.modal === 'hint',
    },
    {
      id: 'hud_mute',
      label: state.muted ? '✕ Muted' : '♪ Sound',
      w: 94,
      badge: null,
      active: false,
    },
    {
      id: 'hud_reset',
      label: '↻ Reset',
      w: 84,
      badge: null,
      active: false,
    },
  ];

  let bx = LOGICAL_WIDTH - 16;
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    bx -= b.w;
    drawBrassButton(ctx, bx, 10, b.w, 36, b.label, b.active ? 'primary' : 'default');
    if (b.badge) {
      ctx.fillStyle = '#e6473c';
      ctx.beginPath();
      ctx.arc(bx + b.w - 4, 12, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.badge, bx + b.w - 4, 12.5);
    }
    uiHits.push({ id: b.id, x: bx, y: 10, w: b.w, h: 36 });
    bx -= 8;
  }

  ctx.restore();
}

export function drawRoomNavChevrons(ctx, state, t, uiHits) {
  if (state.screen !== 'play' || state.modal) return;
  ctx.save();
  const idx = ROOM_ORDER.indexOf(state.room);
  const prevRoom = ROOMS[ROOM_ORDER[(idx - 1 + ROOM_ORDER.length) % ROOM_ORDER.length]];
  const nextRoom = ROOMS[ROOM_ORDER[(idx + 1) % ROOM_ORDER.length]];

  const cy = 326;
  const drawArrow = (x, dir, roomMeta, id) => {
    const w = 44;
    const h = 84;
    const y = cy - h / 2;
    roundRectPath(ctx, x, y, w, h, 10);
    ctx.fillStyle = 'rgba(18, 12, 8, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 190, 102, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#fae2a3';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dir < 0 ? '‹' : '›', x + w / 2, cy - 8);

    ctx.font = '10px "Noto Serif SC", Georgia, serif';
    ctx.fillStyle = '#d3be94';
    ctx.fillText(roomMeta.nameZh.slice(0, 2), x + w / 2, cy + 20);

    uiHits.push({ id, x, y, w, h });
  };

  drawArrow(12, -1, prevRoom, 'nav_prev');
  drawArrow(LOGICAL_WIDTH - 56, 1, nextRoom, 'nav_next');
  ctx.restore();
}

export function drawToastRibbon(ctx, state) {
  if (state.screen !== 'play') return;
  if (!state.toast || (!state.shotMode && state.toast.timer <= 0)) return;
  ctx.save();
  const w = 880;
  const h = 44;
  const x = (LOGICAL_WIDTH - w) / 2;
  const y = INV_TOP_Y - h - 8;

  const alpha = state.shotMode ? 0.94 : Math.min(0.94, state.toast.timer * 1.2);
  ctx.globalAlpha = Math.max(0, alpha);

  let border = '#d39f42';
  let bg = 'rgba(18, 12, 8, 0.92)';
  if (state.toast.kind === 'success') {
    border = '#6de89c';
    bg = 'rgba(12, 28, 18, 0.92)';
  } else if (state.toast.kind === 'warn') {
    border = '#f0925b';
    bg = 'rgba(38, 16, 10, 0.92)';
  }

  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff0cc';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.fillText(state.toast.en, x + w / 2, y + 14);
  ctx.fillStyle = '#d5c19c';
  ctx.font = '12px "Noto Serif SC", Georgia, serif';
  ctx.fillText(state.toast.zh, x + w / 2, y + 32);
  ctx.restore();
}

export function drawInventoryBar(ctx, state, t, uiHits) {
  ctx.save();
  // Velvet-lined mahogany inventory tray
  drawWoodPanel(ctx, 0, INV_TOP_Y, LOGICAL_WIDTH, INV_H, 'walnut');
  ctx.fillStyle = '#c89438';
  ctx.fillRect(0, INV_TOP_Y, LOGICAL_WIDTH, 2.5);

  // Left brass inventory title plaque
  ctx.fillStyle = '#1d110a';
  roundRectPath(ctx, 16, INV_TOP_Y + 14, 152, 84, 8);
  ctx.fill();
  drawBrassFrame(ctx, 16, INV_TOP_Y + 14, 152, 84, 2, 8);
  ctx.fillStyle = '#f4d68c';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('INVENTORY', 92, INV_TOP_Y + 38);
  ctx.fillStyle = '#c9b38c';
  ctx.font = '12px "Noto Serif SC", Georgia, serif';
  ctx.fillText('随身物品栏', 92, INV_TOP_Y + 58);
  ctx.fillStyle = 'rgba(218, 190, 140, 0.65)';
  ctx.font = '10.5px monospace';
  ctx.fillText('Keys 1-8 / Tab', 92, INV_TOP_Y + 80);

  // 8 Ornate Brass-Framed Inventory Slots
  const slotCount = 8;
  const slotW = 104;
  const slotH = 84;
  const gap = 10;
  const startX = 184;
  const slotY = INV_TOP_Y + 14;

  for (let i = 0; i < slotCount; i++) {
    const sx = startX + i * (slotW + gap);
    const itemId = state.inventory[i] ?? null;
    const isSel = Boolean(itemId && state.selectedItem === itemId);

    // Velvet interior
    roundRectPath(ctx, sx, slotY, slotW, slotH, 8);
    ctx.fillStyle = isSel ? '#3e2912' : '#1b110c';
    ctx.fill();

    if (isSel) {
      ctx.save();
      ctx.shadowColor = 'rgba(255, 206, 92, 0.9)';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = '#ffe18c';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = itemId ? '#b88532' : 'rgba(180, 140, 75, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Slot shortcut badge (1..8)
    ctx.fillStyle = 'rgba(220, 188, 128, 0.55)';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), sx + 6, slotY + 13);

    if (itemId) {
      const meta = ITEMS[itemId];
      drawItemIcon(ctx, itemId, sx + slotW / 2, slotY + 34, 42);
      ctx.fillStyle = isSel ? '#fff4cf' : '#ead4a4';
      ctx.font = 'bold 10.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(meta.shortEn, sx + slotW / 2, slotY + 65);
      ctx.fillStyle = '#bca57e';
      ctx.font = '10px "Noto Serif SC", Georgia, serif';
      ctx.fillText(meta.shortZh, sx + slotW / 2, slotY + 78);

      uiHits.push({ id: `inv_slot_${i}`, x: sx, y: slotY, w: slotW, h: slotH, itemId });
    }
  }

  // Right-side Selected Item Info & Inspect Button
  const rx = startX + slotCount * (slotW + gap) + 8;
  const rw = LOGICAL_WIDTH - rx - 16;
  ctx.fillStyle = '#180f0a';
  roundRectPath(ctx, rx, slotY, rw, slotH, 8);
  ctx.fill();
  drawBrassFrame(ctx, rx, slotY, rw, slotH, 2, 8);

  if (state.selectedItem && ITEMS[state.selectedItem]) {
    const meta = ITEMS[state.selectedItem];
    ctx.fillStyle = '#fae4ad';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(meta.shortEn, rx + rw / 2, slotY + 20);
    ctx.fillStyle = '#cbb792';
    ctx.font = '11px "Noto Serif SC", Georgia, serif';
    ctx.fillText(meta.shortZh, rx + rw / 2, slotY + 36);

    if (meta.inspectable) {
      drawBrassButton(ctx, rx + 12, slotY + 46, rw - 24, 28, 'Inspect / 查看', 'primary');
      uiHits.push({
        id: 'inv_inspect',
        x: rx + 12,
        y: slotY + 46,
        w: rw - 24,
        h: 28,
        itemId: state.selectedItem,
      });
    } else {
      ctx.fillStyle = '#8fd39f';
      ctx.font = 'italic 11px Georgia, serif';
      ctx.fillText('Click target to use', rx + rw / 2, slotY + 62);
    }
  } else {
    ctx.fillStyle = '#9c886b';
    ctx.font = 'italic 11.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('No item selected', rx + rw / 2, slotY + 35);
    ctx.fillText('点击物品以选用', rx + rw / 2, slotY + 55);
  }

  ctx.restore();
}

// =========================================================================
// TITLE SCREEN OVERLAY (?shot=start)
// =========================================================================
export function drawTitleOverlay(ctx, state, t, uiHits) {
  ctx.save();
  // Rich warm dark radial veil over live Workshop background
  const veil = ctx.createRadialGradient(
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2,
    90,
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2,
    740,
  );
  veil.addColorStop(0, 'rgba(18, 11, 7, 0.72)');
  veil.addColorStop(1, 'rgba(7, 4, 3, 0.9)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Decorative turning brass gears behind plaque
  ctx.save();
  ctx.globalAlpha = 0.24;
  drawGear(ctx, 290, 200, 96, 16, t * 0.22, 'brass');
  drawGear(ctx, 990, 515, 112, 18, -t * 0.18, 'brass');
  drawGear(ctx, 975, 190, 62, 12, t * 0.34, 'copper');
  ctx.restore();

  // Central Mahogany & Brass Title Plaque
  const pw = 760;
  const ph = 520;
  const px = (LOGICAL_WIDTH - pw) / 2;
  const py = (LOGICAL_HEIGHT - ph) / 2;

  const cardBg = ctx.createLinearGradient(px, py, px, py + ph);
  cardBg.addColorStop(0, 'rgba(38, 23, 15, 0.96)');
  cardBg.addColorStop(1, 'rgba(18, 10, 7, 0.98)');
  roundRectPath(ctx, px, py, pw, ph, 16);
  ctx.fillStyle = cardBg;
  ctx.fill();
  drawBrassFrame(ctx, px, py, pw, ph, 5, 16);

  drawBrassRivet(ctx, px + 20, py + 20, 6);
  drawBrassRivet(ctx, px + pw - 20, py + 20, 6);
  drawBrassRivet(ctx, px + 20, py + ph - 20, 6);
  drawBrassRivet(ctx, px + pw - 20, py + ph - 20, 6);

  // Emblematic Clock Face at top of plaque
  drawClockFace(ctx, LOGICAL_WIDTH / 2, py + 84, 54, 11.92, 55, true);

  // Game Title (EN + ZH)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fbe39a';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText("The Clockmaker's Last Hour", LOGICAL_WIDTH / 2, py + 178);

  ctx.fillStyle = '#dfba69';
  ctx.font = 'bold 22px "Noto Serif SC", Georgia, serif';
  ctx.fillText('钟表匠的最后一小时', LOGICAL_WIDTH / 2, py + 216);

  // Decorative brass divider
  ctx.strokeStyle = 'rgba(225, 182, 98, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(px + 120, py + 244);
  ctx.lineTo(px + pw - 120, py + 244);
  ctx.stroke();

  // Premise & Controls summary
  ctx.fillStyle = '#ead9b8';
  ctx.font = '15.5px Georgia, serif';
  ctx.fillText(
    'Locked inside Master Arthur Pendelton’s workshop at 11:00 PM.',
    LOGICAL_WIDTH / 2,
    py + 276,
  );
  ctx.fillText(
    'Explore three rooms, repair clockwork mechanisms, decode the stars, and escape before midnight.',
    LOGICAL_WIDTH / 2,
    py + 300,
  );
  ctx.fillStyle = '#cbb691';
  ctx.font = '14px "Noto Serif SC", Georgia, serif';
  ctx.fillText(
    '探索三间相连密室：寻回工具、修复机巧、破译星象与转盘密码，在午夜十二声钟响前逃离工坊。',
    LOGICAL_WIDTH / 2,
    py + 328,
  );

  // Controls strip
  ctx.fillStyle = 'rgba(12, 7, 5, 0.65)';
  roundRectPath(ctx, px + 56, py + 354, pw - 112, 54, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 175, 92, 0.3)';
  ctx.stroke();
  ctx.fillStyle = '#e5cf9e';
  ctx.font = '12.5px monospace';
  ctx.fillText('MOUSE: Click hotspots & inventory  |  A/D or ←/→: Change Room', LOGICAL_WIDTH / 2, py + 373);
  ctx.fillText('1-8: Select Item  |  H: 3-Tier Hint  |  J: Journal  |  Tab/Enter  |  Esc', LOGICAL_WIDTH / 2, py + 393);

  // Start Button
  const btnW = 310;
  const btnH = 56;
  const btnX = (LOGICAL_WIDTH - btnW) / 2;
  const btnY = py + 432;
  drawBrassButton(ctx, btnX, btnY, btnW, btnH, 'Enter the Workshop · 进入工坊', 'primary');
  uiHits.push({ id: 'title_start', x: btnX, y: btnY, w: btnW, h: btnH });

  ctx.restore();
}

// =========================================================================
// ESCAPE VICTORY OVERLAY (?shot=escape)
// =========================================================================
export function drawEscapeOverlay(ctx, state, t, uiHits) {
  ctx.save();
  // Soft atmospheric vignette only on far right so the open moonlit exit door shines brightly!
  const veil = ctx.createLinearGradient(420, HUD_TOP_H, LOGICAL_WIDTH, HUD_TOP_H);
  veil.addColorStop(0, 'rgba(6, 10, 20, 0.06)');
  veil.addColorStop(0.5, 'rgba(8, 12, 22, 0.32)');
  veil.addColorStop(1, 'rgba(8, 10, 18, 0.62)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, HUD_TOP_H, LOGICAL_WIDTH, INV_TOP_Y - HUD_TOP_H);

  // Ornate Victory Plaque positioned cleanly on the right side (x: 816..1258)
  // leaving the entire swung-open oak door, moonlit sky, courtyard lamps & gas lantern unobstructed!
  const pw = 442;
  const ph = 478;
  const px = 816;
  const py = 92;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  roundRectPath(ctx, px + 8, py + 10, pw, ph, 16);
  ctx.fill();

  const cardBg = ctx.createLinearGradient(px, py, px, py + ph);
  cardBg.addColorStop(0, 'rgba(26, 17, 13, 0.94)');
  cardBg.addColorStop(1, 'rgba(13, 9, 8, 0.97)');
  roundRectPath(ctx, px, py, pw, ph, 16);
  ctx.fillStyle = cardBg;
  ctx.fill();
  drawBrassFrame(ctx, px, py, pw, ph, 4.5, 16);

  drawBrassRivet(ctx, px + 16, py + 16, 4.5);
  drawBrassRivet(ctx, px + pw - 16, py + 16, 4.5);
  drawBrassRivet(ctx, px + 16, py + ph - 16, 4.5);
  drawBrassRivet(ctx, px + pw - 16, py + ph - 16, 4.5);

  const rating = computeRating(state);
  const cx = px + pw / 2;

  // Title banner
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8ef0ab';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('★  DOOR UNLOCKED · MIDNIGHT ESCAPED  ★', cx, py + 34);

  ctx.fillStyle = '#fbe49f';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('You Escaped!', cx, py + 72);

  ctx.fillStyle = '#e0be70';
  ctx.font = 'bold 17px "Noto Serif SC", Georgia, serif';
  ctx.fillText('成功逃出钟表匠的工坊！', cx, py + 104);

  // Rating Seal Medallion
  const sealY = py + 186;
  const sealGrad = ctx.createRadialGradient(cx - 12, sealY - 12, 8, cx, sealY, 54);
  sealGrad.addColorStop(0, '#fff2ba');
  sealGrad.addColorStop(0.6, '#d19836');
  sealGrad.addColorStop(1, '#7a4d11');
  ctx.fillStyle = sealGrad;
  ctx.beginPath();
  ctx.arc(cx, sealY, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff1c2';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#241205';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText(rating, cx, sealY - 2);
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('RANK', cx, sealY + 32);

  // Stats Box below medallion
  const stX = px + 32;
  const stY = py + 260;
  const stW = pw - 64;
  ctx.fillStyle = 'rgba(255, 226, 165, 0.06)';
  roundRectPath(ctx, stX, stY, stW, 120, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 175, 92, 0.35)';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8e6bd';
  ctx.font = 'bold 14.5px Georgia, serif';
  ctx.fillText('Elapsed Time / 用时:', stX + 18, stY + 30);
  ctx.fillText('Hints Used / 提示次数:', stX + 18, stY + 62);
  ctx.fillText('Midnight / 午夜钟声:', stX + 18, stY + 94);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe18c';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(formatElapsed(state.elapsedSec), stX + stW - 18, stY + 30);
  ctx.fillText(String(state.hintsUsed), stX + stW - 18, stY + 62);
  ctx.fillStyle = state.midnightReached ? '#f5a076' : '#8ef0ab';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.fillText(state.midnightReached ? 'Past Midnight' : 'Before Midnight!', stX + stW - 18, stY + 94);

  // Replay Button
  const btnW = 280;
  const btnH = 48;
  const btnX = cx - btnW / 2;
  const btnY = py + 404;
  drawBrassButton(ctx, btnX, btnY, btnW, btnH, 'Play Again · 再玩一次', 'primary');
  uiHits.push({ id: 'escape_replay', x: btnX, y: btnY, w: btnW, h: btnH });

  ctx.restore();
}
