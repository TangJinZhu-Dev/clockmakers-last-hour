// Static game definitions, puzzle constants, item metadata, hotspot geometry,
// celestial star chart data, and 3-tier progressive hints for
// The Clockmaker's Last Hour (钟表匠的最后一小时).

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

export const HUD_TOP_H = 56;
export const INV_TOP_Y = 608;
export const INV_H = LOGICAL_HEIGHT - INV_TOP_Y; // 112
export const VIEW_H = INV_TOP_Y - HUD_TOP_H; // 552

export const SAFE_CODE = '4729';
export const DIAL_SEQUENCE = [3, 9, 6];
export const MIDNIGHT_LIMIT_SEC = 3600; // 60 minutes (11:00 PM -> 12:00 AM)

export const ROOM_ORDER = ['workshop', 'study', 'foyer'];

export const ROOMS = {
  workshop: {
    id: 'workshop',
    nameEn: 'Workshop Main Hall',
    nameZh: '工坊主间',
    subtitleEn: 'Warm brass lamps, ticking cases, and rain against tall leaded glass.',
    subtitleZh: '暖色台灯、滴答作响的钟壳，以及敲打高窗的午夜细雨。',
  },
  study: {
    id: 'study',
    nameEn: 'Study Alcove',
    nameZh: '书房角落',
    subtitleEn: 'Mahogany shelves, an heirloom star chart, and a recessed wall safe.',
    subtitleZh: '红木书架、古旧星象挂画，以及嵌在壁龛里的黄铜保险箱。',
  },
  foyer: {
    id: 'foyer',
    nameEn: 'Vault Foyer',
    nameZh: '保险门厅',
    subtitleEn: 'The heavy oak exit door sealed by an astral dial and master deadbolt.',
    subtitleZh: '厚重的橡木大门被星象刻度转盘与黄铜主锁双重封死。',
  },
};

export const ITEMS = {
  screwdriver: {
    id: 'screwdriver',
    nameEn: 'Brass Screwdriver',
    nameZh: '黄铜螺丝刀',
    shortEn: 'Screwdriver',
    shortZh: '螺丝刀',
    inspectable: false,
    descEn: 'A precision flat-head watchmaker screwdriver with a turned walnut handle.',
    descZh: '一把胡桃木柄的精密平口修表螺丝刀，适合拆卸黄铜钟壳螺丝。',
  },
  brass_gear: {
    id: 'brass_gear',
    nameEn: 'Escapement Gear',
    nameZh: '黄铜齿轮',
    shortEn: 'Brass Gear',
    shortZh: '黄铜齿轮',
    inspectable: false,
    descEn: 'A finely milled 12-tooth brass drive gear stamped "A.P. No. 12".',
    descZh: '一枚精雕细琢的十二齿黄铜传动齿轮，侧面刻有“A.P. No. 12”。',
  },
  tiny_key: {
    id: 'tiny_key',
    nameEn: 'Tiny Silver Key',
    nameZh: '银质小钥匙',
    shortEn: 'Silver Key',
    shortZh: '小钥匙',
    inspectable: false,
    descEn: 'A delicate filigree silver key retrieved from the music box secret tray.',
    descZh: '从八音盒暗格中弹出的精致银质小钥匙，齿纹小巧，像是抽屉钥匙。',
  },
  uv_torch: {
    id: 'uv_torch',
    nameEn: 'UV Brass Torch',
    nameZh: '紫外黄铜手电',
    shortEn: 'UV Torch',
    shortZh: '紫外手电',
    inspectable: false,
    descEn: 'A cylindrical brass inspection lamp fitted with a deep violet filter lens.',
    descZh: '一支装有深紫色滤镜的黄铜检视手电，可显影隐形荧光墨水。',
  },
  old_photo: {
    id: 'old_photo',
    nameEn: 'Old Photograph',
    nameZh: '泛黄旧照片',
    shortEn: 'Old Photo',
    shortZh: '旧照片',
    inspectable: true,
    modalId: 'photo',
    descEn: 'A sepia portrait of Arthur beside his celestial painting, with handwritten cipher notes.',
    descZh: '钟表匠亚瑟站在星象图前的泛黄照片，底部写着关于密码顺序的字迹。',
  },
  door_key: {
    id: 'door_key',
    nameEn: 'Master Brass Key',
    nameZh: '大门黄铜钥匙',
    shortEn: 'Door Key',
    shortZh: '大门钥匙',
    inspectable: false,
    descEn: 'A weighty, bow-ornamented brass master key taken from the study safe.',
    descZh: '从保险箱中取出的沉重黄铜主钥匙，雕有表盘指针纹饰。',
  },
  dial_slip: {
    id: 'dial_slip',
    nameEn: 'Dial Calibration Slip',
    nameZh: '转盘刻度纸条',
    shortEn: 'Dial Slip',
    shortZh: '刻度纸条',
    inspectable: true,
    modalId: 'slip',
    descEn: 'A cream parchment slip charting the three hours that release the foyer dial.',
    descZh: '一张米黄色羊皮纸条，记录着解除大门转盘锁的三组时刻刻度。',
  },
};

// Single source of truth for the Celestial Painting constellations & star counts (4 - 7 - 2 - 9).
// Coordinates are normalized (0..1) inside the painting's canvas frame.
export const CONSTELLATIONS = [
  {
    roman: 'I',
    nameEn: 'Crown',
    nameZh: '星冕座',
    count: 4,
    // Quadrant top-left
    labelPos: { x: 0.25, y: 0.44 },
    stars: [
      { x: 0.14, y: 0.29 },
      { x: 0.21, y: 0.19 },
      { x: 0.29, y: 0.21 },
      { x: 0.36, y: 0.30 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 3],
    ],
  },
  {
    roman: 'II',
    nameEn: 'Hourglass',
    nameZh: '沙漏座',
    count: 7,
    // Quadrant top-right
    labelPos: { x: 0.75, y: 0.44 },
    stars: [
      { x: 0.63, y: 0.16 },
      { x: 0.75, y: 0.15 },
      { x: 0.86, y: 0.16 },
      { x: 0.75, y: 0.27 },
      { x: 0.64, y: 0.37 },
      { x: 0.75, y: 0.38 },
      { x: 0.86, y: 0.37 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [0, 3],
      [2, 3],
      [3, 4],
      [3, 6],
      [4, 5],
      [5, 6],
    ],
  },
  {
    roman: 'III',
    nameEn: 'Crescent',
    nameZh: '双月座',
    count: 2,
    // Quadrant bottom-left
    labelPos: { x: 0.25, y: 0.90 },
    stars: [
      { x: 0.19, y: 0.64 },
      { x: 0.31, y: 0.76 },
    ],
    edges: [[0, 1]],
  },
  {
    roman: 'IV',
    nameEn: 'Pendulum',
    nameZh: '钟摆座',
    count: 9,
    // Quadrant bottom-right
    labelPos: { x: 0.75, y: 0.90 },
    stars: [
      { x: 0.75, y: 0.55 },
      { x: 0.75, y: 0.63 },
      { x: 0.75, y: 0.71 },
      { x: 0.69, y: 0.76 },
      { x: 0.81, y: 0.76 },
      { x: 0.66, y: 0.82 },
      { x: 0.75, y: 0.80 },
      { x: 0.84, y: 0.82 },
      { x: 0.75, y: 0.86 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 5],
      [4, 7],
      [3, 6],
      [4, 6],
      [5, 8],
      [7, 8],
      [6, 8],
    ],
  },
];

// Hotspots per room in logical 1280x720 coordinates (within y: 56..608).
export const ROOM_HOTSPOTS = {
  workshop: [
    {
      id: 'ws_window',
      nameEn: 'Rainy Mullioned Window',
      nameZh: '雨夜高窗',
      x: 78,
      y: 90,
      w: 235,
      h: 280,
      kind: 'flavor',
    },
    {
      id: 'ws_blueprint',
      nameEn: 'Horology Blueprint',
      nameZh: '钟表结构蓝图',
      x: 345,
      y: 122,
      w: 220,
      h: 158,
      kind: 'examine',
    },
    {
      id: 'ws_clock',
      nameEn: 'Walnut Mantel Clock',
      nameZh: '胡桃木座钟',
      x: 615,
      y: 112,
      w: 210,
      h: 245,
      kind: 'puzzle',
    },
    {
      id: 'ws_drawer',
      nameEn: 'Workbench Drawer',
      nameZh: '工作台抽屉',
      x: 332,
      y: 392,
      w: 270,
      h: 98,
      kind: 'puzzle',
    },
    {
      id: 'ws_lamp',
      nameEn: "Banker's Lamp",
      nameZh: '绿罩台灯',
      x: 360,
      y: 285,
      w: 145,
      h: 105,
      kind: 'flavor',
    },
    {
      id: 'ws_musicbox',
      nameEn: 'Ornate Music Box',
      nameZh: '雕花八音盒',
      x: 922,
      y: 300,
      w: 225,
      h: 156,
      kind: 'puzzle',
    },
    {
      id: 'ws_rug',
      nameEn: 'Persian Workshop Rug',
      nameZh: '波斯地毯',
      x: 420,
      y: 525,
      w: 440,
      h: 72,
      kind: 'flavor',
    },
  ],
  study: [
    {
      id: 'st_bookshelf',
      nameEn: "Horologist's Almanac",
      nameZh: '《制表师年鉴》',
      x: 76,
      y: 112,
      w: 224,
      h: 395,
      kind: 'examine',
    },
    {
      id: 'st_painting',
      nameEn: 'Celestial Painting',
      nameZh: '《午夜星象图》挂画',
      x: 378,
      y: 88,
      w: 414,
      h: 242,
      kind: 'puzzle',
    },
    {
      id: 'st_candle',
      nameEn: 'Brass Candlestick',
      nameZh: '黄铜烛台',
      x: 390,
      y: 344,
      w: 98,
      h: 88,
      kind: 'flavor',
    },
    {
      id: 'st_desk_drawer',
      nameEn: 'Locked Desk Drawer',
      nameZh: '上锁的书桌抽屉',
      x: 500,
      y: 424,
      w: 268,
      h: 92,
      kind: 'puzzle',
    },
    {
      id: 'st_safe',
      nameEn: 'Recessed Brass Safe',
      nameZh: '嵌入式黄铜保险箱',
      x: 896,
      y: 162,
      w: 268,
      h: 264,
      kind: 'puzzle',
    },
  ],
  foyer: [
    {
      id: 'fy_transom',
      nameEn: 'Stained-Glass Transom',
      nameZh: '彩绘玻璃气窗',
      x: 446,
      y: 78,
      w: 368,
      h: 112,
      kind: 'flavor',
    },
    {
      id: 'fy_lantern',
      nameEn: 'Brass Gas Lantern',
      nameZh: '黄铜壁灯',
      x: 158,
      y: 168,
      w: 120,
      h: 180,
      kind: 'flavor',
    },
    {
      id: 'fy_door',
      nameEn: 'Oak Exit Door & Keyhole',
      nameZh: '橡木大门与主锁孔',
      x: 454,
      y: 196,
      w: 352,
      h: 366,
      kind: 'puzzle',
    },
    {
      id: 'fy_dial',
      nameEn: 'Brass Combination Dial',
      nameZh: '黄铜刻度转盘锁',
      x: 856,
      y: 238,
      w: 222,
      h: 222,
      kind: 'puzzle',
    },
    {
      id: 'fy_plaque',
      nameEn: 'Clockmaker Plaque',
      nameZh: '工坊黄铜铭牌',
      x: 144,
      y: 382,
      w: 184,
      h: 114,
      kind: 'flavor',
    },
  ],
};

// Progressive 3-tier hints for each sequential puzzle stage.
export const HINT_STAGES = [
  {
    id: 'step_screwdriver',
    titleEn: 'Stage 1: Search the Workshop',
    titleZh: '阶段 1：搜寻工坊工具',
    tiers: [
      {
        en: 'Start in the Workshop Main Hall. Look closely at the furniture beneath the green banker’s lamp.',
        zh: '先留在工坊主间，仔细看看绿罩台灯下方的工作台家具。',
      },
      {
        en: 'Try opening the Workbench Drawer — a watchmaker always keeps hand tools within reach.',
        zh: '试着拉开工作台抽屉，钟表匠总会把顺手的工具放在那里。',
      },
      {
        en: 'Click the Workbench Drawer in the Workshop Main Hall to collect the Brass Screwdriver.',
        zh: '点击工坊主间的「工作台抽屉」，取出里面的「黄铜螺丝刀」。',
      },
    ],
  },
  {
    id: 'step_gear',
    titleEn: 'Stage 2: Inside the Mantel Clock',
    titleZh: '阶段 2：开启座钟后盖',
    tiers: [
      {
        en: 'Something valuable is tucked behind a ticking timepiece in the Workshop Main Hall.',
        zh: '工坊主间那台滴答作响的座钟背面似乎藏着零件。',
      },
      {
        en: 'Inspect the Walnut Mantel Clock and use your Brass Screwdriver to remove the two rear screws.',
        zh: '点击查看「胡桃木座钟」，使用「黄铜螺丝刀」拧开后盖上的两颗黄铜螺丝。',
      },
      {
        en: 'Open the Mantel Clock close-up, select the Brass Screwdriver (or click the Unscrew buttons), remove both screws, and take the Escapement Gear.',
        zh: '打开座钟特写，拧下两颗螺丝掀起后盖，取出里面的「黄铜齿轮」。',
      },
    ],
  },
  {
    id: 'step_musicbox',
    titleEn: 'Stage 3: Repair the Music Box',
    titleZh: '阶段 3：修复八音盒',
    tiers: [
      {
        en: 'A delicate mechanical instrument on the right side of the Workshop is missing a vital part.',
        zh: '工坊主间右侧丝绒小几上的精致机械装置缺了一个传动零件。',
      },
      {
        en: 'Examine the Ornate Music Box, fit the Escapement Gear onto its empty brass spindle, and wind it to play.',
        zh: '查看「雕花八音盒」，把「黄铜齿轮」装进空轴里，然后转动发条播放旋律。',
      },
      {
        en: 'Open the Music Box, install the Escapement Gear, press "Wind & Play", then take the Tiny Silver Key from the secret velvet tray.',
        zh: '在八音盒特写中装入黄铜齿轮并点击播放发条，暗格弹出后取出「银质小钥匙」。',
      },
    ],
  },
  {
    id: 'step_desk',
    titleEn: 'Stage 4: Unlock the Study Desk',
    titleZh: '阶段 4：打开书房抽屉',
    tiers: [
      {
        en: 'That Tiny Silver Key is too small for an exit door. Explore the Study Alcove to the right.',
        zh: '银质小钥匙太细巧了，显然不是开大门的。去右侧的「书房角落」找找带锁的家具。',
      },
      {
        en: 'Select the Tiny Silver Key in your inventory and use it on the Locked Desk Drawer beneath the candlestick.',
        zh: '在底部物品栏选中「银质小钥匙」，点击书房角落的「上锁的书桌抽屉」。',
      },
      {
        en: 'Go to the Study Alcove, select the Tiny Silver Key, and click the Locked Desk Drawer to obtain the UV Brass Torch and Old Photograph.',
        zh: '前往书房角落，用「银质小钥匙」打开书桌抽屉，获得「紫外黄铜手电」和「泛黄旧照片」。',
      },
    ],
  },
  {
    id: 'step_painting',
    titleEn: 'Stage 5: Read the Star Cipher',
    titleZh: '阶段 5：破译星象密码',
    tiers: [
      {
        en: 'Inspect the Old Photograph in your inventory — Arthur left a handwritten clue pointing to the wall above the desk.',
        zh: '查看物品栏里的「泛黄旧照片」，亚瑟留下的字迹指向书桌上方的挂画。',
      },
      {
        en: 'Examine the Celestial Painting in the Study Alcove and shine your UV Brass Torch onto the canvas to reveal the true constellation stars.',
        zh: '打开《午夜星象图》挂画特写，用「紫外黄铜手电」照射画布，显影四组星座的真实星数。',
      },
      {
        en: 'Under UV light, the four constellations in Roman numeral order (I. Crown, II. Hourglass, III. Crescent, IV. Pendulum) link 4, 7, 2, and 9 stars → 4729.',
        zh: '在紫外光下按照片标注顺序 I→II→III→IV（星冕、沙漏、双月、钟摆）数出连线亮星：4、7、2、9，四位密码即 4729。',
      },
    ],
  },
  {
    id: 'step_safe',
    titleEn: 'Stage 6: Open the Recessed Safe',
    titleZh: '阶段 6：解开壁龛保险箱',
    tiers: [
      {
        en: 'Take the 4-digit star cipher to the Recessed Brass Safe on the right wall of the Study Alcove.',
        zh: '带着破译出的四位数字，去书房角落右侧墙上的「嵌入式黄铜保险箱」。',
      },
      {
        en: 'Open the safe keypad, enter the 4 star counts from I to IV (Crown, Hourglass, Crescent, Pendulum), and press ENT.',
        zh: '打开保险箱密码锁特写，按 I 至 IV 的星座星数依次输入四位数字并按 ENT 确认。',
      },
      {
        en: 'Enter 4729 on the Safe Keypad and press ENT, then collect both the Master Brass Key and the Dial Calibration Slip.',
        zh: '在保险箱键盘输入 4729 并按 ENT，门开后取走「大门黄铜钥匙」和「转盘刻度纸条」。',
      },
    ],
  },
  {
    id: 'step_dial',
    titleEn: 'Stage 7: Disengage the Astral Dial',
    titleZh: '阶段 7：解除刻度转盘锁',
    tiers: [
      {
        en: 'Head to the Vault Foyer. Before the brass key can open the door, the heavy dial bar beside it must be released.',
        zh: '前往「保险门厅」。用钥匙开门之前，必须先解除门旁边的黄铜刻度转盘锁。',
      },
      {
        en: 'Inspect the Dial Calibration Slip in your inventory to find the three clock hours, then align and engage each mark on the Brass Combination Dial.',
        zh: '查看物品栏里的「转盘刻度纸条」，记住三组时刻，然后在门旁的「黄铜刻度转盘锁」上依次对准并锁定刻度。',
      },
      {
        en: 'Open the Brass Combination Dial in the Vault Foyer and engage 3, then 9, then 6 (III → IX → VI) using the "Engage Mark" button.',
        zh: '在保险门厅打开转盘锁特写，依次转到 3、9、6 并每次点击「锁定刻度」，即可收回铁栓解除第二道锁。',
      },
    ],
  },
  {
    id: 'step_escape',
    titleEn: 'Stage 8: Unlock the Exit Door',
    titleZh: '阶段 8：开启橡木大门逃脱',
    tiers: [
      {
        en: 'The astral bar is clear! Only the final master deadbolt on the Oak Exit Door stands between you and freedom.',
        zh: '转盘铁栓已经收回！现在只剩下橡木大门上的最后一道主锁孔。',
      },
      {
        en: 'Select the Master Brass Key in your inventory and click the Oak Exit Door in the Vault Foyer.',
        zh: '在物品栏选中「大门黄铜钥匙」，点击保险门厅的「橡木大门与主锁孔」。',
      },
      {
        en: 'Select the Master Brass Key and click the Oak Exit Door to unlock the deadbolt and escape before midnight!',
        zh: '选中「大门黄铜钥匙」点击大门，转动主锁即可推开大门逃出工坊！',
      },
    ],
  },
];
