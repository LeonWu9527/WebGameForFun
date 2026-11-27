import type { TraitDef } from '../types/game';

/**
 * 通用特性庫（白/藍/紫/金卡皆可隨機抽到）
 * 白卡 0~1 個 / 藍卡 2 個 / 紫卡 3 個 / 黃金卡 3 個 + 職業專屬最頂黃金特性！
 */
export const TRAITS: Record<string, TraitDef> = {
  ex_ecommerce: {
    id: 'ex_ecommerce',
    name: '前電商客服',
    kind: 'quirky',
    description: '面對再兇殘的外星奧客都能微笑安撫並順便推銷加購品。',
    statMods: { leadership: 2, survival: 1 },
    eventHint: '交涉事件中可觸發神級話術',
  },
  lucky_dog: {
    id: 'lucky_dog',
    name: '天選歐皇',
    kind: 'good',
    description: '隨便踢一腳石頭都能踢出稀有能源核心。',
    statMods: { luck: 3 },
    eventHint: '大幅提高稀有寶物與躲避致命傷機率',
  },
  alien_slang: {
    id: 'alien_slang',
    name: '外星方言通',
    kind: 'good',
    description: '聽得懂觸手怪的咆哮其實是在問「要不要拼單免運」。',
    statMods: { intellect: 2, leadership: 1 },
    eventHint: '外星遭遇事件可和平化解並撈油水',
  },
  button_masher: {
    id: 'button_masher',
    name: '手賤按鈕控',
    kind: 'risk',
    description: '看到寫著「切勿觸碰」的紅色按鈕就忍不住按下去。',
    statMods: { luck: 2, survival: -2 },
    eventHint: '可能意外開啟隱藏金庫，也可能喚醒整層怪物',
  },
  iron_stomach: {
    id: 'iron_stomach',
    name: '宇宙鐵胃',
    kind: 'good',
    description: '發光毒蘑菇配液態甲烷？吃起來像珍珠奶茶。',
    statMods: { survival: 3 },
    eventHint: '大幅抵抗環境毒素與補給危機',
  },
  greedy_goblin: {
    id: 'greedy_goblin',
    name: '貪財如命',
    kind: 'quirky',
    description: '就算飛船要炸了，也要順手把牆上的金螺絲拆下來。',
    statMods: { luck: 2, leadership: -1 },
    eventHint: '額外多撈戰利品現金',
  },
  cold_commander: {
    id: 'cold_commander',
    name: '冷血指揮官',
    kind: 'good',
    description: '關鍵時刻絕不手軟，該棄車保帥就立刻按彈射鈕。',
    statMods: { leadership: 3, intellect: 1 },
    eventHint: '擔任隊長時能顯著降低全滅風險',
  },
  escape_artist: {
    id: 'escape_artist',
    name: '逃跑大師',
    kind: 'good',
    description: '別人還在看說明書，他已經把撤離艇發動好了。',
    statMods: { agility: 3, combat: -1 },
    eventHint: '致命危機時極高機率安全脫身',
  },
  mech_whisperer: {
    id: 'mech_whisperer',
    name: '機械耳語者',
    kind: 'good',
    description: '拍兩下報廢機甲就能讓它乖乖交出能源核心。',
    statMods: { intellect: 2, luck: 1 },
    eventHint: '廢鐵與科技遺跡檢定大幅加分',
  },
  ocd_packer: {
    id: 'ocd_packer',
    name: '強迫症整理狂',
    kind: 'quirky',
    description: '背包空間利用率 200%，還能把戰利品按色系上架排好。',
    statMods: { survival: 1, luck: 1 },
    eventHint: '任務結束時額外整理紅利 +$85',
  },
  trigger_happy: {
    id: 'trigger_happy',
    name: '先開槍再問',
    kind: 'risk',
    description: '「剛剛那隻外星人是不是眨眼了？打他！」',
    statMods: { combat: 3, intellect: -2 },
    eventHint: '戰鬥力爆表，但容易把和平交涉打成槍戰',
  },
  work_injury_pro: {
    id: 'work_injury_pro',
    name: '老鳥工傷險',
    kind: 'good',
    description: '跑了十年外勤，最懂怎麼在爆炸瞬間縮成一顆球保命。',
    statMods: { survival: 2, combat: 1 },
    eventHint: '受到重傷時減少 35% 血量損失',
  },
  parkour_freak: {
    id: 'parkour_freak',
    name: '飛簷走壁',
    kind: 'good',
    description: '踩著外星怪物的頭頂就能跳過十公尺深的熔岩溝。',
    statMods: { agility: 3 },
    eventHint: '雷射與機關陷阱檢定大幅加分',
  },
  gambler: {
    id: 'gambler',
    name: '梭哈賭徒',
    kind: 'quirky',
    description: '不是爆富就是上新聞頭條，從不走安全路線。',
    statMods: { luck: 3, leadership: -1 },
    eventHint: '高報酬事件更容易觸發大暴擊或大翻車',
  },
};

export const TRAIT_LIST: TraitDef[] = Object.values(TRAITS);
