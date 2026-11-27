import type { GearItem } from '../types/game';

/**
 * 裝備與一次性補給品
 */
export const GEAR_ITEMS: Record<string, GearItem> = {
  // ===== 永久裝備（裝備在隊員身上，若該隊員陣亡也會一起遺失！） =====
  pulse_shotgun: {
    id: 'pulse_shotgun',
    name: '地牢牌脈衝霰彈槍',
    kind: 'permanent',
    cost: 180,
    description: '武力 +3。後座力大到能當推進器用，打怪超爽。',
    statMods: { combat: 3 },
    iconColor: '#e5534b',
  },
  alien_translator: {
    id: 'alien_translator',
    name: '萬國星際翻譯耳機',
    kind: 'permanent',
    cost: 210,
    description: '智力 +2、領導 +2。附帶「自動把髒話翻譯成敬語」功能。',
    statMods: { intellect: 2, leadership: 2 },
    iconColor: '#58a6ff',
  },
  lucky_dice: {
    id: 'lucky_dice',
    name: '灌鉛幸運二十面骰',
    kind: 'permanent',
    cost: 220,
    description: '運氣 +3。不知道為什麼每次擲出來都是大成功。',
    statMods: { luck: 3 },
    iconColor: '#f2c14e',
  },
  exo_rig: {
    id: 'exo_rig',
    name: '萬能太空膠帶外骨骼',
    kind: 'permanent',
    cost: 260,
    description: '生存 +3、武力 +1。破洞、漏氣、骨折一捲搞定。',
    statMods: { survival: 3, combat: 1 },
    iconColor: '#56d364',
  },
  commander_badge: {
    id: 'commander_badge',
    name: '鍍金星艦指揮官徽章',
    kind: 'permanent',
    cost: 300,
    description: '領導 +3、智力 +2。戴上去連隊員都不敢頂嘴，極適合隊長！',
    statMods: { leadership: 3, intellect: 2 },
    iconColor: '#f2c14e',
  },

  // ===== 一次性補給（出征前選配，整隊受惠） =====
  nano_medkit: {
    id: 'nano_medkit',
    name: '奈米急救包（消耗）',
    kind: 'consumable',
    cost: 110,
    description: '出發攜帶：任務途中自動幫重傷隊員回血，大幅降低陣亡率。',
    specialEffect: 'heal_squad',
    iconColor: '#56d364',
  },
  escape_pod: {
    id: 'escape_pod',
    name: '單人緊急彈射艙（消耗）',
    kind: 'consumable',
    cost: 240,
    description: '出發攜帶：若任務中觸發「永久陣亡／失蹤」，自動發動一次保命彈射！',
    specialEffect: 'prevent_death',
    iconColor: '#79c0ff',
  },
  loot_scanner: {
    id: 'loot_scanner',
    name: '高頻尋寶雷達（消耗）',
    kind: 'consumable',
    cost: 150,
    description: '出發攜帶：大幅提升本趟稀有／史詩／傳說寶物的發現機率。',
    specialEffect: 'boost_loot',
    iconColor: '#f2c14e',
  },
};

export const GEAR_LIST: GearItem[] = Object.values(GEAR_ITEMS);
