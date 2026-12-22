// Core game state, puzzle actions, journal logging, progressive hints,
// deterministic screenshot presets, and automated walkthrough verifier.

import {
  DIAL_SEQUENCE,
  HINT_STAGES,
  ITEMS,
  MIDNIGHT_LIMIT_SEC,
  ROOM_ORDER,
  ROOMS,
  SAFE_CODE,
} from './data.js';

export const FIXED_SHOT_TIME = 12.4;

export function createInitialState() {
  return {
    screen: 'title', // 'title' | 'play' | 'escape'
    room: 'workshop', // 'workshop' | 'study' | 'foyer'
    elapsedSec: 0,
    midnightReached: false,
    midnightBannerDismissed: false,
    hintsUsed: 0,
    hintStageTracker: {}, // { [stageId]: 1 | 2 | 3 }
    inventory: [], // array of item IDs
    selectedItem: null,
    hoveredHotspot: null,
    focusedHotspotIndex: -1,
    modal: null, // null | 'clock' | 'musicbox' | 'painting' | 'keypad' | 'dial' | 'photo' | 'slip' | 'almanac' | 'blueprint' | 'journal' | 'hint'
    toast: {
      en: 'Midnight approaches. Search the workshop for tools and clues.',
      zh: '午夜将至。搜寻钟表匠的工坊，寻找工具与线索。',
      kind: 'info', // 'info' | 'success' | 'warn'
      timer: 6,
    },
    journal: [
      {
        id: 'intro',
        en: 'Locked inside Arthur Pendelton’s workshop at 11:00 PM. Escape before the twelfth chime.',
        zh: '23:00 被反锁在钟表匠亚瑟的工坊中，必须在午夜十二声钟响前逃出去。',
        done: false,
      },
    ],
    journalUnread: 0,
    flags: {
      drawerOpened: false,
      screwdriverTaken: false,
      clockScrewLeftOut: false,
      clockScrewRightOut: false,
      clockBackOpened: false,
      gearTaken: false,
      musicBoxGearInserted: false,
      musicBoxPlayed: false,
      musicBoxTrayOpen: false,
      tinyKeyTaken: false,
      deskUnlocked: false,
      uvTorchTaken: false,
      photoTaken: false,
      photoInspected: false,
      paintingUvLit: false,
      safeUnlocked: false,
      doorKeyTaken: false,
      dialSlipTaken: false,
      dialSlipInspected: false,
      dialUnlocked: false,
      doorOpened: false,
    },
    // Interactive sub-states inside modals
    keypadInput: '',
    keypadStatus: 'idle', // 'idle' | 'error' | 'unlocked'
    keypadFlashTimer: 0,
    dialPosition: 12, // 1..12
    dialAngle: 0, // visual smooth angle in radians (0 = 12 o'clock)
    dialProgress: [], // matched numbers so far, e.g. [3, 9]
    dialStatus: 'idle', // 'idle' | 'error' | 'unlocked'
    dialFlashTimer: 0,
    musicBoxPlayAnim: 0, // >0 while playing melody animation
    doorOpenAnim: 0, // 0..1 smooth opening
    // Shot mode overrides
    shotMode: null,
    fixedTime: null,
    muted: false,
  };
}

export function formatElapsed(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function formatRemaining(sec) {
  const rem = Math.max(0, MIDNIGHT_LIMIT_SEC - Math.floor(sec));
  const mins = Math.floor(rem / 60);
  const secs = rem % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeRating(state) {
  if (state.midnightReached || state.hintsUsed > 5) return 'C';
  if (state.elapsedSec <= 480 && state.hintsUsed === 0) return 'S';
  if (state.elapsedSec <= 900 && state.hintsUsed <= 2) return 'A';
  return 'B';
}

export function getCurrentStageIndex(state) {
  const f = state.flags;
  if (!f.screwdriverTaken) return 0;
  if (!f.gearTaken) return 1;
  if (!f.tinyKeyTaken) return 2;
  if (!f.deskUnlocked) return 3;
  if (!f.paintingUvLit && !f.safeUnlocked) return 4;
  if (!f.safeUnlocked || !f.doorKeyTaken || !f.dialSlipTaken) return 5;
  if (!f.dialUnlocked) return 6;
  return 7;
}

export function createGameController(audio) {
  let state = createInitialState();

  function setToast(en, zh, kind = 'info', duration = 5.5) {
    state.toast = { en, zh, kind, timer: duration };
  }

  function addJournal(id, en, zh) {
    if (state.journal.some((entry) => entry.id === id)) return;
    state.journal.push({ id, en, zh, done: false });
    if (state.modal !== 'journal') {
      state.journalUnread += 1;
    }
  }

  function markJournalDone(id) {
    const item = state.journal.find((entry) => entry.id === id);
    if (item) item.done = true;
  }

  function addItem(itemId) {
    if (!ITEMS[itemId]) return false;
    if (!state.inventory.includes(itemId)) {
      state.inventory.push(itemId);
    }
    return true;
  }

  function hasItem(itemId) {
    return state.inventory.includes(itemId);
  }

  function startGame() {
    if (state.screen === 'title') {
      state.screen = 'play';
      audio?.playClick();
      audio?.playClockChime(1);
      setToast(
        'The door clicks shut behind you. Find a way out before midnight!',
        '身后的大门悄然落锁。在午夜钟声敲满前找到逃脱的方法！',
        'info',
        6,
      );
    }
  }

  function resetGame() {
    const wasMuted = state.muted;
    state = createInitialState();
    state.muted = wasMuted;
    state.screen = 'play';
    audio?.playClick();
    setToast(
      'Workshop reset. Begin your investigation anew.',
      '已重置工坊进度，重新开始探索。',
      'info',
      4.5,
    );
  }

  function goToRoom(roomId) {
    if (!ROOMS[roomId]) return false;
    if (state.room === roomId) return true;
    state.room = roomId;
    state.modal = null;
    state.hoveredHotspot = null;
    state.focusedHotspotIndex = -1;
    audio?.playFootstep();
    const r = ROOMS[roomId];
    setToast(`${r.nameEn} — ${r.subtitleEn}`, `${r.nameZh} — ${r.subtitleZh}`, 'info', 4);
    return true;
  }

  function stepRoom(delta) {
    const idx = ROOM_ORDER.indexOf(state.room);
    const next = (idx + delta + ROOM_ORDER.length) % ROOM_ORDER.length;
    return goToRoom(ROOM_ORDER[next]);
  }

  function selectItem(itemId, force = false) {
    if (itemId === null) {
      state.selectedItem = null;
      return true;
    }
    if (!hasItem(itemId)) return false;
    state.selectedItem = !force && state.selectedItem === itemId ? null : itemId;
    audio?.playClick();
    if (state.selectedItem) {
      const meta = ITEMS[itemId];
      setToast(
        `Selected: ${meta.nameEn} — ${meta.descEn}`,
        `已选中：${meta.nameZh} — ${meta.descZh}`,
        'info',
        4,
      );
    }
    return true;
  }

  function selectInventorySlot(index) {
    if (index < 0 || index >= state.inventory.length) return false;
    return selectItem(state.inventory[index]);
  }

  function inspectItem(itemId) {
    if (!hasItem(itemId)) return false;
    const meta = ITEMS[itemId];
    if (!meta) return false;
    audio?.playPageTurn();
    if (meta.inspectable && meta.modalId) {
      state.modal = meta.modalId;
      if (itemId === 'old_photo') {
        state.flags.photoInspected = true;
        addJournal(
          'clue_photo',
          'Old Photo: Safe code follows I. Crown → II. Hourglass → III. Crescent → IV. Pendulum under UV light.',
          '旧照片线索：密码按 I.星冕 → II.沙漏 → III.双月 → IV.钟摆 的顺序，用紫外光照射挂画显影。',
        );
      } else if (itemId === 'dial_slip') {
        state.flags.dialSlipInspected = true;
        addJournal(
          'clue_slip',
          'Dial Calibration Slip: Engage the foyer brass dial at III (3) → IX (9) → VI (6).',
          '刻度纸条线索：大门旁的黄铜转盘依次对准并锁定 III (3) → IX (9) → VI (6)。',
        );
      }
      return true;
    }
    setToast(`${meta.nameEn}: ${meta.descEn}`, `${meta.nameZh}：${meta.descZh}`, 'info', 4.5);
    return true;
  }

  function openModal(modalId) {
    state.modal = modalId;
    if (modalId === 'journal') {
      state.journalUnread = 0;
    }
    audio?.playClick();
    return true;
  }

  function closeModal() {
    if (!state.modal) return false;
    state.modal = null;
    audio?.playClick();
    return true;
  }

  function toggleJournal() {
    if (state.modal === 'journal') {
      closeModal();
    } else {
      openModal('journal');
      audio?.playPageTurn();
    }
  }

  function requestHint(advance = true) {
    const stageIdx = getCurrentStageIndex(state);
    const stage = HINT_STAGES[stageIdx];
    const currentLevel = state.hintStageTracker[stage.id] ?? 0;
    if (advance) {
      if (currentLevel < 3) {
        state.hintStageTracker[stage.id] = currentLevel + 1;
        state.hintsUsed += 1;
      }
    } else if (currentLevel === 0) {
      state.hintStageTracker[stage.id] = 1;
      state.hintsUsed += 1;
    }
    state.modal = 'hint';
    audio?.playHintChime();
    return {
      stage,
      level: state.hintStageTracker[stage.id],
    };
  }

  // --- Specific Puzzle Actions ---

  function clockUnscrew(side) {
    if (!hasItem('screwdriver')) {
      audio?.playError();
      setToast(
        'The brass screws are tight. You need a flat-head screwdriver.',
        '后盖上的黄铜螺丝拧得很紧，你需要一把螺丝刀。',
        'warn',
      );
      return false;
    }
    if (side === 'left' && !state.flags.clockScrewLeftOut) {
      state.flags.clockScrewLeftOut = true;
      audio?.playUnscrew();
    } else if (side === 'right' && !state.flags.clockScrewRightOut) {
      state.flags.clockScrewRightOut = true;
      audio?.playUnscrew();
    } else if (side === 'both') {
      if (!state.flags.clockScrewLeftOut || !state.flags.clockScrewRightOut) {
        state.flags.clockScrewLeftOut = true;
        state.flags.clockScrewRightOut = true;
        audio?.playUnscrew();
      }
    } else {
      return false;
    }

    if (state.flags.clockScrewLeftOut && state.flags.clockScrewRightOut) {
      state.flags.clockBackOpened = true;
      audio?.playUnlock();
      setToast(
        'Both screws removed! The brass backplate swings open, revealing a loose escapement gear.',
        '两颗螺丝都已拧下！黄铜后盖弹开，里面藏着一枚闪亮的黄铜齿轮。',
        'success',
      );
    } else {
      setToast(
        'One brass screw removed. Unscrew the remaining one to open the casing.',
        '已拧下一颗螺丝，再拧开另一颗即可打开后盖。',
        'info',
      );
    }
    return true;
  }

  function clockTakeGear() {
    if (!state.flags.clockBackOpened) {
      audio?.playError();
      setToast(
        'Unscrew both fasteners on the rear casing plate first.',
        '请先用螺丝刀拧开后盖上的两颗螺丝。',
        'warn',
      );
      return false;
    }
    if (state.flags.gearTaken) return false;
    state.flags.gearTaken = true;
    addItem('brass_gear');
    state.selectedItem = 'brass_gear';
    audio?.playCollect();
    markJournalDone('step_clock');
    addJournal(
      'clue_gear',
      'Retrieved a 12-tooth Brass Escapement Gear from inside the walnut mantel clock.',
      '从胡桃木座钟后盖中取出了一枚十二齿黄铜齿轮。',
    );
    setToast(
      'Collected: Escapement Gear! Where in the workshop is a gear missing?',
      '获得：黄铜齿轮！工坊里有什么机械缺了一枚齿轮？',
      'success',
    );
    return true;
  }

  function musicBoxInsertGear() {
    if (state.flags.musicBoxGearInserted) return false;
    if (!hasItem('brass_gear')) {
      audio?.playError();
      setToast(
        'The drive spindle is empty. It needs a precision 12-tooth brass gear.',
        '传动轴空着，缺少一枚精密的黄铜齿轮。',
        'warn',
      );
      return false;
    }
    state.flags.musicBoxGearInserted = true;
    if (state.selectedItem === 'brass_gear') state.selectedItem = null;
    audio?.playGearClick();
    setToast(
      'The Escapement Gear meshes smoothly into the spindle! Wind the key to play it.',
      '黄铜齿轮严丝合缝地卡进了传动轴！现在可以转动发条播放了。',
      'success',
    );
    return true;
  }

  function musicBoxPlay() {
    if (!state.flags.musicBoxGearInserted) {
      audio?.playError();
      setToast(
        'The winding key spins freely without a drive gear installed.',
        '缺少传动齿轮，转动发条没有任何反应。',
        'warn',
      );
      return false;
    }
    state.musicBoxPlayAnim = 4.2;
    audio?.playMusicBoxMelody();
    if (!state.flags.musicBoxPlayed) {
      state.flags.musicBoxPlayed = true;
      state.flags.musicBoxTrayOpen = true;
      setToast(
        'A haunting waltz chimes out — a secret velvet tray pops open beneath the box!',
        '悠扬的八音盒旋律响起，底座暗格“咔哒”一声弹了出来！',
        'success',
        6,
      );
    } else {
      setToast(
        'The clockmaker’s midnight waltz rings brightly across the workshop.',
        '钟表匠的午夜华尔兹再次在工坊中清脆回响。',
        'info',
      );
    }
    return true;
  }

  function musicBoxTakeKey() {
    if (!state.flags.musicBoxTrayOpen || state.flags.tinyKeyTaken) return false;
    state.flags.tinyKeyTaken = true;
    addItem('tiny_key');
    state.selectedItem = 'tiny_key';
    audio?.playCollect();
    addJournal(
      'clue_tiny_key',
      'Repaired and played the Ornate Music Box; retrieved a Tiny Silver Key from its secret tray.',
      '修复并播放雕花八音盒后，从弹出的暗格中取得了一把银质小钥匙。',
    );
    setToast(
      'Collected: Tiny Silver Key! Looks sized for a small writing desk drawer.',
      '获得：银质小钥匙！大小正好适合书桌的锁孔。',
      'success',
    );
    return true;
  }

  function paintingToggleUV() {
    if (!hasItem('uv_torch')) {
      audio?.playError();
      setToast(
        'You see four constellations painted in gold leaf, though hidden markings may need special light.',
        '画布上绘有四组金箔星座，但似乎需要特殊光线才能看清隐藏标记。',
        'warn',
      );
      return false;
    }
    state.flags.paintingUvLit = !state.flags.paintingUvLit;
    audio?.playUvToggle(state.flags.paintingUvLit);
    if (state.flags.paintingUvLit) {
      addJournal(
        'clue_star_code',
        'UV light on Celestial Painting reveals linked cipher stars: I. Crown (4), II. Hourglass (7), III. Crescent (2), IV. Pendulum (9) → Safe Code 4729.',
        '紫外手电照射《午夜星象图》显影连线亮星：I.星冕(4)、II.沙漏(7)、III.双月(2)、IV.钟摆(9) → 保险箱密码 4729。',
      );
      setToast(
        'UV ink blazes to life! Linked stars read I:4, II:7, III:2, IV:9 → 4729.',
        '紫外荧光显影！四组星座连线亮星依次为 I:4、II:7、III:2、IV:9 → 密码 4729！',
        'success',
        6.5,
      );
    } else {
      setToast('UV Torch switched off.', '已关闭紫外手电照射。', 'info', 3);
    }
    return true;
  }

  function keypadPress(key) {
    if (state.flags.safeUnlocked) return false;
    if (key === 'CLR') {
      state.keypadInput = '';
      state.keypadStatus = 'idle';
      audio?.playKeypadBeep(280);
      return true;
    }
    if (key === 'BACK') {
      state.keypadInput = state.keypadInput.slice(0, -1);
      state.keypadStatus = 'idle';
      audio?.playKeypadBeep(320);
      return true;
    }
    if (key === 'ENT') {
      return keypadSubmit();
    }
    if (/^[0-9]$/.test(String(key))) {
      if (state.keypadInput.length < 4) {
        state.keypadInput += String(key);
        state.keypadStatus = 'idle';
        audio?.playKeypadBeep(520 + Number(key) * 32);
        return true;
      }
      return false;
    }
    return false;
  }

  function keypadSubmit() {
    if (state.flags.safeUnlocked) return true;
    if (state.keypadInput === SAFE_CODE) {
      state.flags.safeUnlocked = true;
      state.keypadStatus = 'unlocked';
      state.keypadFlashTimer = 1.5;
      audio?.playUnlock();
      audio?.playSuccessArpeggio(false);
      addJournal(
        'clue_safe_open',
        'Unlocked the study wall safe with code 4729.',
        '使用密码 4729 成功打开了书房壁龛里的黄铜保险箱。',
      );
      setToast(
        'Click-clack! The safe bolts retract and the door swings open!',
        '“咔嚓！”保险箱栓锁弹开，里面放着大门钥匙和一张纸条！',
        'success',
        6,
      );
      return true;
    }
    state.keypadStatus = 'error';
    state.keypadFlashTimer = 0.85;
    state.keypadInput = '';
    audio?.playError();
    setToast(
      'Incorrect 4-digit code. Check the UV-lit constellations in order I → II → III → IV.',
      '四位密码错误。请对照旧照片顺序与紫外光下的星象图星数。',
      'warn',
    );
    return false;
  }

  function safeTakeItem(itemId) {
    if (!state.flags.safeUnlocked) return false;
    if (itemId === 'door_key' && !state.flags.doorKeyTaken) {
      state.flags.doorKeyTaken = true;
      addItem('door_key');
      audio?.playCollect();
      setToast(
        'Collected: Master Brass Key for the Vault Foyer exit door!',
        '获得：大门黄铜钥匙！这是开启保险门厅主锁的钥匙。',
        'success',
      );
      return true;
    }
    if (itemId === 'dial_slip' && !state.flags.dialSlipTaken) {
      state.flags.dialSlipTaken = true;
      addItem('dial_slip');
      state.flags.dialSlipInspected = true;
      audio?.playPageTurn();
      addJournal(
        'clue_slip',
        'Dial Calibration Slip: Engage the foyer brass dial at III (3) → IX (9) → VI (6).',
        '刻度纸条线索：大门旁的黄铜转盘依次对准并锁定 III (3) → IX (9) → VI (6)。',
      );
      setToast(
        'Collected: Dial Calibration Slip! It lists III (3) → IX (9) → VI (6).',
        '获得：转盘刻度纸条！上面写着三组时刻：III (3) → IX (9) → VI (6)。',
        'success',
        6,
      );
      return true;
    }
    return false;
  }

  function dialRotateTo(num) {
    if (state.flags.dialUnlocked) return false;
    const normalized = ((((num - 1) % 12) + 12) % 12) + 1;
    state.dialPosition = normalized;
    state.dialStatus = 'idle';
    audio?.playDialTick();
    return true;
  }

  function dialStep(delta) {
    return dialRotateTo(state.dialPosition + delta);
  }

  function dialReset() {
    if (state.flags.dialUnlocked) return false;
    state.dialProgress = [];
    state.dialStatus = 'idle';
    audio?.playClick();
    setToast('Dial tumblers reset to start.', '转盘卡榫已复位。', 'info', 3);
    return true;
  }

  function dialEngage() {
    if (state.flags.dialUnlocked) return true;
    const expected = DIAL_SEQUENCE[state.dialProgress.length];
    if (state.dialPosition === expected) {
      state.dialProgress.push(state.dialPosition);
      audio?.playTumblerLock(state.dialProgress.length);
      if (state.dialProgress.length === DIAL_SEQUENCE.length) {
        state.flags.dialUnlocked = true;
        state.dialStatus = 'unlocked';
        state.dialFlashTimer = 1.5;
        audio?.playHeavyBolt();
        addJournal(
          'clue_dial_open',
          'Disengaged the Foyer Brass Combination Dial (3 → 9 → 6). The iron crossbar retracted!',
          '按 3 → 9 → 6 解除了保险门厅的黄铜刻度转盘锁，沉重的铁栓已收回！',
        );
        setToast(
          'All three tumblers lock in! The heavy iron crossbar slides clear of the door!',
          '三道卡榫全部咬合！大门旁的铁栓缓缓收回，第二道锁已解除！',
          'success',
          6,
        );
      } else {
        setToast(
          `Tumbler ${state.dialProgress.length}/3 engaged at Hour ${state.dialPosition}!`,
          `第 ${state.dialProgress.length}/3 道刻度（${state.dialPosition} 点）咬合成功！`,
          'success',
          4,
        );
      }
      return true;
    }
    state.dialProgress = [];
    state.dialStatus = 'error';
    state.dialFlashTimer = 0.85;
    audio?.playError();
    setToast(
      `Wrong dial mark (${state.dialPosition}). Tumblers reset — check the Calibration Slip (III → IX → VI).`,
      `刻度 ${state.dialPosition} 不对，卡榫已弹回复位。请查看转盘刻度纸条。`,
      'warn',
    );
    return false;
  }

  function dialSetAndEngage(num) {
    dialRotateTo(num);
    return dialEngage();
  }

  function useDoorKey() {
    if (state.flags.doorOpened) return true;
    if (!hasItem('door_key')) {
      audio?.playError();
      setToast(
        'The master deadbolt requires a heavy brass key.',
        '主锁孔需要一把沉重的黄铜大门钥匙。',
        'warn',
      );
      return false;
    }
    if (!state.flags.dialUnlocked) {
      audio?.playError();
      setToast(
        'The brass key fits, but the iron crossbar from the Combination Dial still blocks the door! Release the dial first.',
        '钥匙能插进锁孔，但旁边刻度转盘连接的铁栓仍封住大门！请先解除转盘锁。',
        'warn',
        6,
      );
      return false;
    }
    state.flags.doorOpened = true;
    state.doorOpenAnim = 1;
    state.modal = null;
    state.screen = 'escape';
    audio?.playUnlock();
    audio?.playSuccessArpeggio(true);
    addJournal(
      'clue_escaped',
      'Unlocked the Oak Exit Door with the Master Brass Key and escaped into the moonlit night!',
      '用黄铜主钥匙打开橡木大门，在午夜前成功逃出了钟表匠工坊！',
    );
    return true;
  }

  // --- Unified Room Hotspot Interaction ---

  function interactHotspot(hotspotId) {
    const sel = state.selectedItem;
    switch (hotspotId) {
      // WORKSHOP
      case 'ws_window':
        audio?.playClick();
        setToast(
          'Rain lashes the leaded glass. Across the square, the spire clock nears midnight.',
          '细雨敲打着铅框高窗，广场对面钟楼的指针正缓缓逼近午夜十二点。',
        );
        return true;

      case 'ws_blueprint':
        openModal('blueprint');
        audio?.playPageTurn();
        addJournal(
          'clue_blueprint',
          'Blueprint note: "A 12-tooth escapement gear drives both timepieces and music boxes."',
          '蓝图批注：“十二齿黄铜齿轮既用于精密座钟，也可驱动同轴八音盒。”',
        );
        return true;

      case 'ws_lamp':
        audio?.playClick();
        setToast(
          'The green-glass banker’s lamp casts a warm pool of amber light over the workbench.',
          '复古绿罩黄铜台灯在工作台上投下一片温暖的琥珀色光晕。',
        );
        return true;

      case 'ws_rug':
        audio?.playClick();
        setToast(
          'A worn Persian carpet woven with clockwork motifs. Nothing hidden beneath its fringe.',
          '一块织有齿轮暗纹的波斯地毯，边角下并没有藏着东西。',
        );
        return true;

      case 'ws_drawer':
        if (!state.flags.screwdriverTaken) {
          state.flags.drawerOpened = true;
          state.flags.screwdriverTaken = true;
          addItem('screwdriver');
          state.selectedItem = 'screwdriver';
          audio?.playDrawerSlide();
          audio?.playCollect();
          addJournal(
            'clue_screwdriver',
            'Found a Brass Screwdriver in the workbench drawer.',
            '在工作台抽屉里找到了一把黄铜螺丝刀。',
          );
          setToast(
            'Opened the Workbench Drawer and found a Brass Screwdriver!',
            '拉开工作台抽屉，找到了一把「黄铜螺丝刀」！',
            'success',
          );
        } else {
          audio?.playClick();
          setToast(
            'The workbench drawer now holds only brass shavings and old springs.',
            '工作台抽屉里只剩下一些黄铜碎屑和旧发条。',
          );
        }
        return true;

      case 'ws_clock':
        if (sel === 'screwdriver' && !state.flags.clockBackOpened) {
          openModal('clock');
          setToast(
            'You turn the clock around. Click both brass screws to open the rear casing.',
            '你把胡桃木座钟转到背面。点击两颗黄铜螺丝即可拧开后盖。',
            'info',
          );
        } else {
          openModal('clock');
          if (!state.flags.clockBackOpened) {
            setToast(
              'The mantel clock ticks steadily. Its brass rear plate is fastened by two slotted screws.',
              '胡桃木座钟滴答作响，背面盖板由两颗平口黄铜螺丝固定。',
            );
          }
        }
        return true;

      case 'ws_musicbox':
        openModal('musicbox');
        if (sel === 'brass_gear' && !state.flags.musicBoxGearInserted) {
          musicBoxInsertGear();
        } else if (!state.flags.musicBoxGearInserted) {
          setToast(
            'An exquisite rosewood music box. Looking inside, a drive gear is missing from the brass spindle.',
            '一只精美的玫瑰木八音盒，里面的黄铜传动轴缺了一枚齿轮。',
          );
        }
        return true;

      // STUDY
      case 'st_bookshelf':
        openModal('almanac');
        audio?.playPageTurn();
        addJournal(
          'clue_almanac',
          'Horologist’s Almanac: "Arthur marked his beloved star charts with violet-reactive ink."',
          '《制表师年鉴》记载：“亚瑟习惯用紫外荧光墨水在星象图上记录重要数字。”',
        );
        return true;

      case 'st_candle':
        audio?.playClick();
        setToast(
          'The tallow candle flickers warmly beside Arthur’s quill and wax seal.',
          '黄铜烛台上的蜡烛静静摇曳，映照着羽毛笔与封蜡。',
        );
        return true;

      case 'st_desk_drawer':
        if (!state.flags.deskUnlocked) {
          if (sel === 'tiny_key') {
            state.flags.deskUnlocked = true;
            state.flags.uvTorchTaken = true;
            state.flags.photoTaken = true;
            addItem('uv_torch');
            addItem('old_photo');
            state.selectedItem = 'uv_torch';
            audio?.playUnlock();
            audio?.playDrawerSlide();
            addJournal(
              'clue_desk_open',
              'Unlocked the Study Desk Drawer with the Tiny Silver Key. Found a UV Brass Torch and an Old Photograph.',
              '用银质小钥匙打开了书桌抽屉，获得「紫外黄铜手电」与「泛黄旧照片」。',
            );
            setToast(
              'Unlocked the desk drawer! Found a UV Brass Torch and an Old Photograph (inspect it in inventory!).',
              '书桌抽屉已打开！获得「紫外黄铜手电」与「泛黄旧照片」（可在物品栏点击查看）。',
              'success',
              6.5,
            );
          } else {
            audio?.playError();
            setToast(
              sel
                ? `The ${ITEMS[sel]?.nameEn} does not fit this tiny filigree keyhole.`
                : 'The brass desk drawer is locked. Its keyhole is small and delicate.',
              sel
                ? `「${ITEMS[sel]?.nameZh}」无法打开这个精细的小锁孔。`
                : '书桌抽屉上着锁，锁孔十分精细小巧。',
              'warn',
            );
          }
        } else {
          audio?.playClick();
          setToast(
            'The study desk drawer is open and empty.',
            '书桌抽屉已经打开，里面空空如也。',
          );
        }
        return true;

      case 'st_painting':
        openModal('painting');
        if (sel === 'uv_torch' && !state.flags.paintingUvLit) {
          paintingToggleUV();
        } else if (!state.flags.paintingUvLit) {
          setToast(
            '“Midnight Over the Observatory” — four golden constellations gleam in four quadrants.',
            '《午夜星象图》——四个象限里绘制着四组镀金星座。',
          );
        }
        return true;

      case 'st_safe':
        openModal('keypad');
        if (!state.flags.safeUnlocked) {
          setToast(
            'A recessed steel-and-brass wall safe with a 4-digit keypad.',
            '嵌在墙体里的黄铜密码保险箱，需要输入四位数字密码。',
          );
        }
        return true;

      // FOYER
      case 'fy_transom':
        audio?.playClick();
        setToast(
          'Pale moonlight filters through stained amber and indigo glass above the archway.',
          '清冷的月光透过门楣上方的彩绘玻璃洒入玄关。',
        );
        return true;

      case 'fy_lantern':
        audio?.playClick();
        setToast(
          'The brass gas lantern hisses softly, casting long shadows across the checkered marble.',
          '黄铜煤气壁灯发出轻微的嘶嘶声，在黑白大理石地面拉出长影。',
        );
        return true;

      case 'fy_plaque':
        audio?.playClick();
        setToast(
          'Brass Plaque: "A. Pendelton — Master Horologist, Est. 1889. Mind the Three Hours of Escapement."',
          '黄铜铭牌：“亚瑟·彭德尔顿 精密制表工坊，始于1889年。谨记擒纵三时。”',
        );
        return true;

      case 'fy_dial':
        openModal('dial');
        if (!state.flags.dialUnlocked) {
          setToast(
            'A 12-hour brass combination dial connected to the heavy iron crossbar on the exit door.',
            '十二刻度黄铜转盘锁，直接连着封死大门的粗重铁栓。',
          );
        }
        return true;

      case 'fy_door':
        if (state.flags.doorOpened) {
          state.screen = 'escape';
          return true;
        }
        if (sel === 'door_key') {
          return useDoorKey();
        }
        if (!state.flags.dialUnlocked && !hasItem('door_key')) {
          audio?.playError();
          setToast(
            'The oak exit door is doubly sealed: an iron crossbar from the brass dial AND a heavy master keyhole.',
            '厚重的橡木大门被双重封死：既被刻度转盘的铁栓挡住，又锁着主锁孔。',
            'warn',
          );
        } else if (!state.flags.dialUnlocked) {
          audio?.playError();
          setToast(
            'The iron crossbar from the Brass Combination Dial still bars the door. Disengage the dial first!',
            '刻度转盘的铁栓仍横在门前，必须先解除转盘锁！',
            'warn',
          );
        } else if (!hasItem('door_key')) {
          audio?.playError();
          setToast(
            'The iron crossbar is clear, but the master deadbolt is still locked. You need the brass door key.',
            '铁栓已收回，但大门主锁仍锁着，需要找到大门黄铜钥匙。',
            'warn',
          );
        } else {
          // Player has door_key and dial is unlocked; nudge them to select key (or allow direct use if convenient? Let's instruct clearly to select key, OR click again).
          setToast(
            'The crossbar is retracted! Select the Master Brass Key in your inventory and click the door to escape!',
            '铁栓已收回！请在底部物品栏选中「大门黄铜钥匙」，再点击大门即可逃脱！',
            'info',
          );
        }
        return true;

      default:
        return false;
    }
  }

  function update(dt) {
    if (state.shotMode) return;
    if (state.screen === 'play') {
      state.elapsedSec += dt;
      if (!state.midnightReached && state.elapsedSec >= MIDNIGHT_LIMIT_SEC) {
        state.midnightReached = true;
        audio?.playClockChime(4);
        setToast(
          'Midnight has struck! Twelve chimes echo through the workshop — yet you may still finish your escape.',
          '午夜钟声已响！十二声钟鸣回荡在工坊中——你仍可继续完成逃脱。',
          'warn',
          8,
        );
      }
    }

    if (state.toast.timer > 0) {
      state.toast.timer = Math.max(0, state.toast.timer - dt);
    }
    if (state.keypadFlashTimer > 0) {
      state.keypadFlashTimer = Math.max(0, state.keypadFlashTimer - dt);
      if (state.keypadFlashTimer === 0 && state.keypadStatus === 'error') {
        state.keypadStatus = 'idle';
      }
    }
    if (state.dialFlashTimer > 0) {
      state.dialFlashTimer = Math.max(0, state.dialFlashTimer - dt);
      if (state.dialFlashTimer === 0 && state.dialStatus === 'error') {
        state.dialStatus = 'idle';
      }
    }
    if (state.musicBoxPlayAnim > 0) {
      state.musicBoxPlayAnim = Math.max(0, state.musicBoxPlayAnim - dt);
    }

    // Smooth dial rotation toward dialPosition
    const targetAngle = ((state.dialPosition % 12) / 12) * Math.PI * 2;
    let diff = targetAngle - state.dialAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.dialAngle += diff * Math.min(1, dt * 12);
  }

  function applyShotPreset(shotName) {
    state = createInitialState();
    state.shotMode = shotName;
    state.fixedTime = FIXED_SHOT_TIME;

    if (shotName === 'start') {
      state.screen = 'title';
      state.room = 'workshop';
      return true;
    }

    if (shotName === 'room') {
      state.screen = 'play';
      state.room = 'workshop';
      state.elapsedSec = 705; // 11:45 elapsed -> 48:15 remaining
      state.flags.drawerOpened = true;
      state.flags.screwdriverTaken = true;
      state.flags.clockScrewLeftOut = true;
      state.flags.clockScrewRightOut = true;
      state.flags.clockBackOpened = true;
      state.flags.gearTaken = true;
      state.flags.musicBoxGearInserted = false;
      state.inventory = ['screwdriver', 'brass_gear', 'tiny_key', 'old_photo'];
      state.selectedItem = 'brass_gear';
      state.hoveredHotspot = 'ws_musicbox';
      state.journalUnread = 2;
      state.journal.push(
        {
          id: 'clue_screwdriver',
          en: 'Found a Brass Screwdriver in the workbench drawer.',
          zh: '在工作台抽屉里找到了一把黄铜螺丝刀。',
          done: true,
        },
        {
          id: 'clue_gear',
          en: 'Retrieved a 12-tooth Brass Escapement Gear from the walnut mantel clock.',
          zh: '从胡桃木座钟后盖中取出了一枚十二齿黄铜齿轮。',
          done: false,
        },
      );
      state.toast = {
        en: 'Selected: Escapement Gear — Insert it into the Ornate Music Box spindle.',
        zh: '已选中：黄铜齿轮 — 试试装进雕花八音盒的空传动轴。',
        kind: 'info',
        timer: 10,
      };
      return true;
    }

    if (shotName === 'keypad') {
      state.screen = 'play';
      state.room = 'study';
      state.elapsedSec = 918; // 15:18 elapsed -> 44:42 remaining
      state.flags.drawerOpened = true;
      state.flags.screwdriverTaken = true;
      state.flags.clockBackOpened = true;
      state.flags.gearTaken = true;
      state.flags.musicBoxGearInserted = true;
      state.flags.musicBoxPlayed = true;
      state.flags.musicBoxTrayOpen = true;
      state.flags.tinyKeyTaken = true;
      state.flags.deskUnlocked = true;
      state.flags.uvTorchTaken = true;
      state.flags.photoTaken = true;
      state.flags.photoInspected = true;
      state.flags.paintingUvLit = true;
      state.inventory = ['screwdriver', 'brass_gear', 'tiny_key', 'uv_torch', 'old_photo'];
      state.selectedItem = 'uv_torch';
      state.modal = 'keypad';
      state.keypadInput = '472';
      state.keypadStatus = 'idle';
      state.journalUnread = 1;
      state.toast = {
        en: 'Enter the 4-digit star cipher from the UV-lit Celestial Painting.',
        zh: '请输入紫外光下《午夜星象图》显影的四位星数密码。',
        kind: 'info',
        timer: 10,
      };
      return true;
    }

    if (shotName === 'escape') {
      state.screen = 'escape';
      state.room = 'foyer';
      state.elapsedSec = 402; // 06:42 -> S rank!
      state.hintsUsed = 0;
      for (const k of Object.keys(state.flags)) {
        state.flags[k] = true;
      }
      state.inventory = [
        'screwdriver',
        'brass_gear',
        'tiny_key',
        'uv_torch',
        'old_photo',
        'door_key',
        'dial_slip',
      ];
      state.dialPosition = 6;
      state.dialAngle = Math.PI;
      state.dialProgress = [3, 9, 6];
      state.dialStatus = 'unlocked';
      state.doorOpenAnim = 1;
      state.modal = null;
      return true;
    }

    return false;
  }

  // --- Full Automated Walkthrough & Assertion Suite ---

  function runAutotest() {
    const steps = [];
    const assertStep = (name, cond, detail = '') => {
      const ok = Boolean(cond);
      steps.push({ name, ok, detail });
      console.log(`[AUTOTEST] ${ok ? 'PASS' : 'FAIL'} - ${name}${detail ? ` (${detail})` : ''}`);
      return ok;
    };

    // Start from clean initial state
    state = createInitialState();
    state.muted = true; // silence audio during headless test
    startGame();
    assertStep('0. Start game transitions title -> play', state.screen === 'play' && state.room === 'workshop');

    // Step 1: Workbench drawer -> Screwdriver
    interactHotspot('ws_drawer');
    assertStep(
      '1. Workbench drawer yields Brass Screwdriver',
      state.flags.screwdriverTaken && hasItem('screwdriver'),
    );

    // Step 2: Mantel Clock -> Unscrew -> Take Brass Gear
    interactHotspot('ws_clock');
    assertStep('2a. Open Mantel Clock examine modal', state.modal === 'clock');
    clockUnscrew('left');
    clockUnscrew('right');
    clockTakeGear();
    assertStep(
      '2b. Unscrew Mantel Clock backplate and collect Escapement Gear',
      state.flags.clockBackOpened && state.flags.gearTaken && hasItem('brass_gear'),
    );
    closeModal();

    // Step 3: Ornate Music Box -> Insert Gear -> Play -> Take Tiny Key
    selectItem('brass_gear', true);
    interactHotspot('ws_musicbox');
    assertStep('3a. Insert Escapement Gear into Music Box', state.flags.musicBoxGearInserted);
    musicBoxPlay();
    assertStep('3b. Play Music Box opens secret tray', state.flags.musicBoxTrayOpen);
    musicBoxTakeKey();
    assertStep(
      '3c. Collect Tiny Silver Key from Music Box',
      state.flags.tinyKeyTaken && hasItem('tiny_key'),
    );
    closeModal();

    // Step 4: Move to Study -> Unlock Desk Drawer -> UV Torch + Old Photo
    goToRoom('study');
    assertStep('4a. Navigate to Study Alcove', state.room === 'study');
    selectItem('tiny_key', true);
    interactHotspot('st_desk_drawer');
    assertStep(
      '4b. Tiny Silver Key unlocks Study Desk Drawer for UV Torch & Old Photo',
      state.flags.deskUnlocked && hasItem('uv_torch') && hasItem('old_photo'),
    );

    // Step 5: Inspect Old Photo & Shine UV Torch on Celestial Painting
    inspectItem('old_photo');
    assertStep('5a. Inspect Old Photograph reveals clue in Journal', state.flags.photoInspected && state.modal === 'photo');
    closeModal();
    selectItem('uv_torch', true);
    interactHotspot('st_painting');
    assertStep(
      '5b. Shine UV Torch on Celestial Painting reveals 4729 star cipher',
      state.flags.paintingUvLit && state.journal.some((j) => j.id === 'clue_star_code'),
    );
    closeModal();

    // Step 6: Wall Safe Keypad (negative test wrong code, then 4729)
    interactHotspot('st_safe');
    assertStep('6a. Open Wall Safe Keypad modal', state.modal === 'keypad');
    keypadPress('1');
    keypadPress('2');
    keypadPress('3');
    keypadPress('4');
    const wrongSafe = keypadSubmit();
    assertStep('6b. Wrong keypad code 1234 rejected', wrongSafe === false && !state.flags.safeUnlocked);
    for (const ch of SAFE_CODE) keypadPress(ch);
    const rightSafe = keypadSubmit();
    assertStep('6c. Correct keypad code 4729 unlocks safe', rightSafe === true && state.flags.safeUnlocked);
    safeTakeItem('door_key');
    safeTakeItem('dial_slip');
    assertStep(
      '6d. Collect Master Brass Key & Dial Calibration Slip from safe',
      hasItem('door_key') && hasItem('dial_slip'),
    );
    closeModal();

    // Step 7: Vault Foyer -> Test Door Key blocked before Dial -> Solve Dial (3 -> 9 -> 6)
    goToRoom('foyer');
    assertStep('7a. Navigate to Vault Foyer', state.room === 'foyer');
    selectItem('door_key', true);
    const earlyDoor = interactHotspot('fy_door');
    assertStep('7b. Door key blocked while dial crossbar still locked', earlyDoor === false && !state.flags.doorOpened);
    interactHotspot('fy_dial');
    assertStep('7c. Open Brass Combination Dial modal', state.modal === 'dial');
    const wrongDial = dialSetAndEngage(5);
    assertStep('7d. Wrong dial mark (5) rejected and resets tumblers', wrongDial === false && state.dialProgress.length === 0);
    dialSetAndEngage(3);
    dialSetAndEngage(9);
    dialSetAndEngage(6);
    assertStep(
      '7e. Dial sequence 3 -> 9 -> 6 disengages crossbar lock',
      state.flags.dialUnlocked && state.dialProgress.join('-') === '3-9-6',
    );
    closeModal();

    // Step 8: Master Brass Key unlocks Oak Exit Door -> Escape!
    state.elapsedSec = 245; // 4:05 elapsed
    selectItem('door_key', true);
    interactHotspot('fy_door');
    const rating = computeRating(state);
    assertStep(
      '8. Master Brass Key opens Oak Exit Door and triggers Escape Victory (Rank S)',
      state.flags.doorOpened && state.screen === 'escape' && rating === 'S',
      `rating=${rating}`,
    );

    const passed = steps.filter((s) => s.ok).length;
    const failed = steps.length - passed;
    const summary = {
      pass: failed === 0,
      passed,
      failed,
      total: steps.length,
      rating,
      safeCode: SAFE_CODE,
      dialSequence: [...DIAL_SEQUENCE],
      steps,
    };
    console.log(`[AUTOTEST] SUMMARY: ${summary.pass ? 'PASS' : 'FAIL'} (${passed}/${steps.length})`);
    return summary;
  }

  return {
    getState: () => state,
    setToast,
    startGame,
    resetGame,
    goToRoom,
    stepRoom,
    selectItem,
    selectInventorySlot,
    inspectItem,
    openModal,
    closeModal,
    toggleJournal,
    requestHint,
    interactHotspot,
    clockUnscrew,
    clockTakeGear,
    musicBoxInsertGear,
    musicBoxPlay,
    musicBoxTakeKey,
    paintingToggleUV,
    keypadPress,
    keypadSubmit,
    safeTakeItem,
    dialRotateTo,
    dialStep,
    dialReset,
    dialEngage,
    dialSetAndEngage,
    useDoorKey,
    update,
    applyShotPreset,
    runAutotest,
    toggleMute() {
      state.muted = !state.muted;
      audio?.setMuted(state.muted);
      return state.muted;
    },
  };
}
