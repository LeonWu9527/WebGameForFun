import type { GameState } from '../types/game';

export interface ContractDef {
  id: string;
  title: string;
  description: string;
  rewardCredits: number;
  check: (state: GameState) => boolean;
}

/**
 * 企業里程碑合約 — 給大老闆明確的短中長期目標與獎金回饋！
 */
export const CONTRACTS: ContractDef[] = [
  {
    id: 'first_mission',
    title: '開張大吉：完成首次探險',
    description: '成功派遣並結算你的第一趟宇宙探險任務。',
    rewardCredits: 200,
    check: (s) => s.totalMissions >= 1,
  },
  {
    id: 'flawless_run',
    title: '零工傷模範企業',
    description: '以零陣亡／零失蹤完成一趟探險任務。',
    rewardCredits: 250,
    check: (s) =>
      s.history.some((h) => h.missionSuccess && h.casualties.length === 0),
  },
  {
    id: 'hire_gold',
    title: '星際獵頭王：擁有黃金卡菁英',
    description: '公司現役名單中至少擁有 1 位「黃金卡 (3+1)」王牌隊員。',
    rewardCredits: 350,
    check: (s) => s.roster.some((c) => c.rarity === 'gold'),
  },
  {
    id: 'synergy_run',
    title: '團隊化學反應',
    description: '湊出至少 1 項「小隊羈絆」並完成一趟任務。',
    rewardCredits: 280,
    check: (s) => s.history.some((h) => h.activeSynergies.length > 0),
  },
  {
    id: 'unlock_planet_2',
    title: '星際版圖擴張',
    description: '解鎖至少 2 顆不同星球的開發航權。',
    rewardCredits: 400,
    check: (s) => s.unlockedPlanetIds.length >= 2,
  },
  {
    id: 'codex_6',
    title: '宇宙標本收藏家',
    description: '稀有寶物圖鑑累積收錄達 6 種以上。',
    rewardCredits: 500,
    check: (s) => Object.keys(s.codex).length >= 6,
  },
  {
    id: 'long_expedition',
    title: '深空長征考驗',
    description: '完成一趟 30 分鐘（含）以上的深度長征任務。',
    rewardCredits: 600,
    check: (s) => s.history.some((h) => h.durationMinutes >= 30 && h.missionSuccess),
  },
];
