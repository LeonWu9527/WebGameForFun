import type { CrewClassId, SquadSynergyDef } from '../types/game';

/**
 * 小隊羈絆化學反應（編組 5 人小隊湊出特定職業組合時自動啟動！）
 */
export const SQUAD_SYNERGIES: SquadSynergyDef[] = [
  {
    id: 'silicon_rush',
    name: '矽基狂潮',
    description: '瘋狂科學家＋AI 機器人聯手，把古代遺跡拆到只剩地基。',
    requiredClasses: ['scientist', 'ai_bot'],
    bonusText: '科技與能源收益 +20%',
  },
  {
    id: 'iron_tide',
    name: '鋼鐵洪流',
    description: '星際打手＋賽博人正面碾壓，外星怪物看到直接掉頭跑。',
    requiredClasses: ['brawler', 'cyborg'],
    bonusText: '戰鬥檢定 +2.5',
  },
  {
    id: 'speed_heist',
    name: '極速神偷',
    description: '運動健將＋深空尋寶者，踩著雷射線順手搬空整座金庫。',
    requiredClasses: ['athlete', 'hunter'],
    bonusText: '陷阱迴避大增＋稀有掉落 +10%',
  },
  {
    id: 'galactic_sales',
    name: '跨星系帶貨團',
    description: '歸化外星人＋戰術智者聯手嘴砲，把外星黑市講到倒貼錢。',
    requiredClasses: ['alien', 'sage'],
    bonusText: '交涉與隊長裁決 +2',
  },
  {
    id: 'unbreakable',
    name: '打不死的外包隊',
    description: '宇宙生存王＋萬能工具人，就算飛船解體都能用膠帶黏回來。',
    requiredClasses: ['survivalist', 'handyman'],
    bonusText: '全員承受傷害 -15%',
  },
];

export function getActiveSynergies(classIds: CrewClassId[]): SquadSynergyDef[] {
  const set = new Set(classIds);
  return SQUAD_SYNERGIES.filter((syn) =>
    syn.requiredClasses.every((req) => set.has(req))
  );
}
