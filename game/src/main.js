// Entrypoint, Canvas 2D viewport scaling, pointer & keyboard input router,
// deterministic ?shot= capture mode, window.__escape API, and ?autotest=1 runner
// for The Clockmaker's Last Hour (钟表匠的最后一小时).

import {
  HUD_TOP_H,
  INV_TOP_Y,
  ITEMS,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  ROOM_HOTSPOTS,
} from './data.js';
import { createAudioEngine } from './audio.js';
import { createGameController, FIXED_SHOT_TIME } from './state.js';
import { drawActiveRoom } from './rooms.js';
import { DIAL_GEOM, drawActiveModal } from './modals.js';
import {
  drawEscapeOverlay,
  drawInventoryBar,
  drawRoomNavChevrons,
  drawTitleOverlay,
  drawToastRibbon,
  drawTopHud,
} from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const audio = createAudioEngine();
const game = createGameController(audio);

// Frame hitboxes collected during render for pixel-exact interaction
let lastUiHits = [];
let lastModalHits = [];
let lastModalBounds = null;

// Viewport mapping (logical 1280x720 -> canvas CSS pixels)
let viewScale = 1;
let viewOffsetX = 0;
let viewOffsetY = 0;

// Dial drag state & inventory double-click tracking
let isDraggingDial = false;
let lastInvClick = { id: null, time: 0 };

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);

  const scaleX = w / LOGICAL_WIDTH;
  const scaleY = h / LOGICAL_HEIGHT;
  viewScale = Math.min(scaleX, scaleY);
  viewOffsetX = (w - LOGICAL_WIDTH * viewScale) / 2;
  viewOffsetY = (h - LOGICAL_HEIGHT * viewScale) / 2;
}

function clientToLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const lx = (clientX - rect.left - viewOffsetX) / viewScale;
  const ly = (clientY - rect.top - viewOffsetY) / viewScale;
  return { x: lx, y: ly };
}

function hitTest(list, x, y) {
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return r;
    }
  }
  return null;
}

function angleToDialNumber(lx, ly) {
  const dx = lx - DIAL_GEOM.cx;
  const dy = ly - DIAL_GEOM.cy;
  const dist = Math.hypot(dx, dy);
  if (dist < 24 || dist > DIAL_GEOM.r + 22) return null;
  // Angle clockwise from 12 o'clock (-PI/2)
  let ang = Math.atan2(dy, dx) + Math.PI / 2;
  while (ang < 0) ang += Math.PI * 2;
  const state = game.getState();
  // Account for current wheel rotation so clicking a drawn numeral rotates it to the pointer
  let wheelAng = ang + state.dialAngle;
  while (wheelAng < 0) wheelAng += Math.PI * 2;
  const idx = Math.round((wheelAng / (Math.PI * 2)) * 12) % 12;
  return idx === 0 ? 12 : idx;
}

function handleUiAction(hit) {
  const state = game.getState();
  if (hit.id === 'title_start') {
    game.startGame();
    return true;
  }
  if (hit.id === 'escape_replay') {
    game.resetGame();
    return true;
  }
  if (hit.id.startsWith('hud_room_')) {
    game.goToRoom(hit.roomId);
    return true;
  }
  if (hit.id === 'hud_journal') {
    game.toggleJournal();
    return true;
  }
  if (hit.id === 'hud_hint') {
    if (state.modal === 'hint') {
      game.closeModal();
    } else {
      game.requestHint(false);
    }
    return true;
  }
  if (hit.id === 'hud_mute') {
    game.toggleMute();
    return true;
  }
  if (hit.id === 'hud_reset') {
    game.resetGame();
    return true;
  }
  if (hit.id === 'nav_prev') {
    game.stepRoom(-1);
    return true;
  }
  if (hit.id === 'nav_next') {
    game.stepRoom(1);
    return true;
  }
  if (hit.id === 'inv_inspect') {
    game.inspectItem(hit.itemId);
    return true;
  }
  if (hit.id.startsWith('inv_slot_')) {
    const now = performance.now();
    const meta = ITEMS[hit.itemId];
    if (meta?.inspectable && lastInvClick.id === hit.itemId && now - lastInvClick.time < 420) {
      game.inspectItem(hit.itemId);
      lastInvClick = { id: null, time: 0 };
    } else {
      game.selectItem(hit.itemId);
      lastInvClick = { id: hit.itemId, time: now };
    }
    return true;
  }
  return false;
}

function handleModalAction(hit, lx, ly) {
  if (hit.id === 'modal_close') {
    game.closeModal();
    return true;
  }
  if (hit.id === 'clock_screw_left') {
    game.clockUnscrew('left');
    return true;
  }
  if (hit.id === 'clock_screw_right') {
    game.clockUnscrew('right');
    return true;
  }
  if (hit.id === 'clock_unscrew_btn') {
    game.clockUnscrew('both');
    return true;
  }
  if (hit.id === 'clock_take_gear') {
    game.clockTakeGear();
    return true;
  }
  if (hit.id === 'mb_insert_gear') {
    game.musicBoxInsertGear();
    return true;
  }
  if (hit.id === 'mb_play') {
    game.musicBoxPlay();
    return true;
  }
  if (hit.id === 'mb_take_key') {
    game.musicBoxTakeKey();
    return true;
  }
  if (hit.id === 'painting_uv_toggle') {
    game.paintingToggleUV();
    return true;
  }
  if (hit.id.startsWith('keypad_')) {
    game.keypadPress(hit.key);
    return true;
  }
  if (hit.id === 'safe_take_key') {
    game.safeTakeItem('door_key');
    return true;
  }
  if (hit.id === 'safe_take_slip') {
    game.safeTakeItem('dial_slip');
    return true;
  }
  if (hit.id === 'dial_ccw') {
    game.dialStep(-1);
    return true;
  }
  if (hit.id === 'dial_cw') {
    game.dialStep(1);
    return true;
  }
  if (hit.id === 'dial_engage') {
    game.dialEngage();
    return true;
  }
  if (hit.id === 'dial_reset') {
    game.dialReset();
    return true;
  }
  if (hit.id === 'dial_wheel') {
    const num = angleToDialNumber(lx, ly);
    if (num !== null) {
      game.dialRotateTo(num);
      isDraggingDial = true;
    }
    return true;
  }
  if (hit.id === 'hint_deeper') {
    game.requestHint(true);
    return true;
  }
  return false;
}

function onPointerDown(e) {
  audio.ensureContext();
  const { x, y } = clientToLogical(e.clientX, e.clientY);
  const state = game.getState();

  // Exit shot mode on real player interaction? Keep shot mode deterministic unless clicked.
  if (state.screen === 'title' || state.screen === 'escape') {
    const uiHit = hitTest(lastUiHits, x, y);
    if (uiHit) {
      handleUiAction(uiHit);
      render(getRenderTime());
    }
    return;
  }

  // Always check Top HUD and Bottom Inventory first so player can switch tools or rooms anytime
  if (y <= HUD_TOP_H || y >= INV_TOP_Y) {
    const uiHit = hitTest(lastUiHits, x, y);
    if (uiHit) {
      handleUiAction(uiHit);
      render(getRenderTime());
    }
    return;
  }

  // If a modal is open, route to modal hitboxes (or close if clicking outside modal panel)
  if (state.modal) {
    const mHit = hitTest(lastModalHits, x, y);
    if (mHit) {
      handleModalAction(mHit, x, y);
      render(getRenderTime());
      return;
    }
    if (
      lastModalBounds &&
      (x < lastModalBounds.x ||
        x > lastModalBounds.x + lastModalBounds.w ||
        y < lastModalBounds.y ||
        y > lastModalBounds.y + lastModalBounds.h)
    ) {
      game.closeModal();
      render(getRenderTime());
    }
    return;
  }

  // Check Room navigation chevrons
  const navHit = hitTest(lastUiHits, x, y);
  if (navHit) {
    handleUiAction(navHit);
    render(getRenderTime());
    return;
  }

  // Check room hotspots
  const spots = ROOM_HOTSPOTS[state.room] ?? [];
  const spot = hitTest(spots, x, y);
  if (spot) {
    game.interactHotspot(spot.id);
    if (statusEl) {
      statusEl.textContent = `${spot.nameEn}: ${state.toast.en}`;
    }
    render(getRenderTime());
  }
}

function onPointerMove(e) {
  const { x, y } = clientToLogical(e.clientX, e.clientY);
  const state = game.getState();

  if (isDraggingDial && state.modal === 'dial') {
    const dx = x - DIAL_GEOM.cx;
    const dy = y - DIAL_GEOM.cy;
    if (Math.hypot(dx, dy) > 22) {
      let ang = Math.atan2(dy, dx) + Math.PI / 2;
      while (ang < 0) ang += Math.PI * 2;
      const idx = Math.round((ang / (Math.PI * 2)) * 12) % 12;
      const targetNum = idx === 0 ? 12 : idx;
      if (targetNum !== state.dialPosition) {
        game.dialRotateTo(targetNum);
      }
    }
    canvas.style.cursor = 'grabbing';
    return;
  }

  if (state.screen === 'title' || state.screen === 'escape') {
    const overUi = hitTest(lastUiHits, x, y);
    canvas.style.cursor = overUi ? 'pointer' : 'default';
    return;
  }

  if (y <= HUD_TOP_H || y >= INV_TOP_Y) {
    state.hoveredHotspot = null;
    const overUi = hitTest(lastUiHits, x, y);
    canvas.style.cursor = overUi ? 'pointer' : 'default';
    return;
  }

  if (state.modal) {
    state.hoveredHotspot = null;
    const overModal = hitTest(lastModalHits, x, y);
    canvas.style.cursor = overModal ? (overModal.id === 'dial_wheel' ? 'grab' : 'pointer') : 'default';
    return;
  }

  const overNav = hitTest(lastUiHits, x, y);
  if (overNav) {
    state.hoveredHotspot = null;
    canvas.style.cursor = 'pointer';
    return;
  }

  const spots = ROOM_HOTSPOTS[state.room] ?? [];
  const overSpot = hitTest(spots, x, y);
  const prevHover = state.hoveredHotspot;
  state.hoveredHotspot = overSpot ? overSpot.id : null;
  if (state.hoveredHotspot && state.hoveredHotspot !== prevHover) {
    audio.playHover();
  }
  canvas.style.cursor = overSpot ? 'pointer' : 'default';
}

function onPointerUp() {
  isDraggingDial = false;
}

function onKeyDown(e) {
  audio.ensureContext();
  const state = game.getState();
  const key = e.key;

  if (state.screen === 'title') {
    if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      game.startGame();
    }
    return;
  }

  if (state.screen === 'escape') {
    if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      game.resetGame();
    }
    return;
  }

  if (key === 'Escape') {
    if (state.modal) {
      e.preventDefault();
      game.closeModal();
    } else if (state.selectedItem) {
      game.selectItem(null);
    }
    return;
  }

  // Keypad direct keyboard entry
  if (state.modal === 'keypad' && !state.flags.safeUnlocked) {
    if (/^[0-9]$/.test(key)) {
      e.preventDefault();
      game.keypadPress(key);
      return;
    }
    if (key === 'Backspace') {
      e.preventDefault();
      game.keypadPress('BACK');
      return;
    }
    if (key === 'Delete' || key.toLowerCase() === 'c') {
      e.preventDefault();
      game.keypadPress('CLR');
      return;
    }
    if (key === 'Enter') {
      e.preventDefault();
      game.keypadSubmit();
      return;
    }
  }

  // Dial keyboard rotation & engage
  if (state.modal === 'dial' && !state.flags.dialUnlocked) {
    if (key === 'ArrowLeft' || key.toLowerCase() === 'a') {
      e.preventDefault();
      game.dialStep(-1);
      return;
    }
    if (key === 'ArrowRight' || key.toLowerCase() === 'd') {
      e.preventDefault();
      game.dialStep(1);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      game.dialEngage();
      return;
    }
  }

  // Global shortcuts
  const lower = key.toLowerCase();
  if (lower === 'j') {
    e.preventDefault();
    game.toggleJournal();
    return;
  }
  if (lower === 'h') {
    e.preventDefault();
    if (state.modal === 'hint') {
      game.requestHint(true);
    } else {
      game.requestHint(false);
    }
    return;
  }
  if (lower === 'm') {
    e.preventDefault();
    game.toggleMute();
    return;
  }

  // Inventory slot shortcuts 1..8 (when keypad is not active)
  if (/^[1-8]$/.test(key) && state.modal !== 'keypad') {
    e.preventDefault();
    game.selectInventorySlot(Number(key) - 1);
    return;
  }

  // Room navigation & hotspot cycling when no modal is open
  if (!state.modal) {
    if (key === 'ArrowLeft' || lower === 'a') {
      e.preventDefault();
      game.stepRoom(-1);
      return;
    }
    if (key === 'ArrowRight' || lower === 'd') {
      e.preventDefault();
      game.stepRoom(1);
      return;
    }
    if (key === 'Tab') {
      e.preventDefault();
      const spots = ROOM_HOTSPOTS[state.room] ?? [];
      if (spots.length > 0) {
        const dir = e.shiftKey ? -1 : 1;
        state.focusedHotspotIndex = (state.focusedHotspotIndex + dir + spots.length) % spots.length;
        state.hoveredHotspot = null;
        audio.playHover();
      }
      return;
    }
    if (key === 'Enter' || key === ' ') {
      const spots = ROOM_HOTSPOTS[state.room] ?? [];
      const activeIdx = state.focusedHotspotIndex;
      if (activeIdx >= 0 && activeIdx < spots.length) {
        e.preventDefault();
        game.interactHotspot(spots[activeIdx].id);
      }
    }
  }
}

let elapsedRealTime = 0;
function getRenderTime() {
  const st = game.getState();
  return st.fixedTime !== null ? st.fixedTime : elapsedRealTime;
}

function render(t) {
  const state = game.getState();
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0c0806';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Transform into crisp 1280x720 logical space
  ctx.setTransform(
    viewScale * dpr,
    0,
    0,
    viewScale * dpr,
    viewOffsetX * dpr,
    viewOffsetY * dpr,
  );

  // Clip logical frame cleanly
  ctx.beginPath();
  ctx.rect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  ctx.clip();

  lastUiHits = [];
  lastModalHits = [];
  lastModalBounds = null;

  // 1. Always render the active panoramic room
  drawActiveRoom(ctx, state, t);

  // 2. Render HUD + Inventory + Overlay based on current screen
  if (state.screen === 'title') {
    drawTitleOverlay(ctx, state, t, lastUiHits);
  } else {
    drawTopHud(ctx, state, t, lastUiHits);
    drawRoomNavChevrons(ctx, state, t, lastUiHits);
    drawInventoryBar(ctx, state, t, lastUiHits);

    if (state.screen === 'play') {
      if (state.modal) {
        const modalResult = drawActiveModal(ctx, state, t);
        lastModalHits = modalResult.hitboxes;
        lastModalBounds = modalResult.bounds;
      }
      drawToastRibbon(ctx, state);
    } else if (state.screen === 'escape') {
      drawEscapeOverlay(ctx, state, t, lastUiHits);
    }
  }

  ctx.restore();
}

// =========================================================================
// BOOTSTRAP, ?shot= HANDLING, ?autotest=1, AND window.__escape EXPORT
// =========================================================================
resizeCanvas();
window.addEventListener('resize', () => {
  resizeCanvas();
  render(getRenderTime());
});
canvas.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('keydown', onKeyDown);

// Expose test & automation hooks on window
window.__escape = {
  getState: () => game.getState(),
  actions: game,
  runAutotest: () => {
    const result = game.runAutotest();
    window.__autotestResult = result;
    document.title = `${result.pass ? 'PASS' : 'FAIL'} (${result.passed}/${result.total}) - The Clockmaker's Last Hour`;
    let outEl = document.getElementById('autotest-output');
    if (!outEl) {
      outEl = document.createElement('pre');
      outEl.id = 'autotest-output';
      outEl.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;overflow:hidden;';
      document.body.appendChild(outEl);
    }
    outEl.textContent = JSON.stringify(result);
    render(FIXED_SHOT_TIME);
    return result;
  },
};

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const autotestParam = params.get('autotest');

if (shotParam) {
  game.applyShotPreset(shotParam);
  render(FIXED_SHOT_TIME);
} else if (autotestParam === '1' || autotestParam === 'true') {
  window.__escape.runAutotest();
} else {
  render(0);
  let lastFrame = performance.now();
  function tick(now) {
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    elapsedRealTime += dt;
    game.update(dt);
    render(elapsedRealTime);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
