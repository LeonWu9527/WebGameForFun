import type {
  ExpeditionGoalDef,
  RetreatRuleDef,
  TacticalStanceDef,
} from '../types/game';

export const EXPEDITION_GOALS: ExpeditionGoalDef[] = [
  {
    id: 'treasure',
    name: '搜刮傳說寶藏',
    description: '專找值錢的古董與稀有珍品，現金與稀有度加成高。',
    favoredStat: 'luck',
    creditMult: 1.25,
    rareBonus: 0.14,
  },
  {
    id: 'resource',
    name: '開採稀有資源',
    description: '穩健採集高價礦物與零件，收益穩定、風險較可控。',
    favoredStat: 'survival',
    creditMult: 1.05,
    rareBonus: 0.05,
  },
  {
    id: 'energy',
    name: '擷取未知能源',
    description: '深入反應爐與晶洞抽取高能核心，需要高智力與生存力。',
    favoredStat: 'intellect',
    creditMult: 1.2,
    rareBonus: 0.1,
  },
  {
    id: 'artifact',
    name: '回收特殊物質',
    description: '尋找奇異外星遺物與暗物質，高風險但最容易開出圖鑑傳說！',
    favoredStat: 'combat',
    creditMult: 1.35,
    rareBonus: 0.2,
  },
];

export const TACTICAL_STANCES: TacticalStanceDef[] = [
  {
    id: 'leader_call',
    name: '交由隊長現場判斷',
    badge: '👑 隊長裁決',
    description:
      '關鍵節點全權交給隊長依「智力＋領導力」現場拍板！聰明隊長能絕地翻盤賺大錢，笨蛋隊長可能會把全隊帶進坑裡。',
  },
  {
    id: 'cautious',
    name: '穩健保命推進',
    badge: '🛡 安全第一',
    description: '遇到危險優先繞道，大幅降低傷亡機率，但戰利品數量略少。',
  },
  {
    id: 'balanced',
    name: '標準公司章程',
    badge: '⚖ 平衡探索',
    description: '按標準流程推進，風險與收穫均衡。',
  },
  {
    id: 'greedy',
    name: '貪婪搜刮死磕',
    badge: '💰 富貴險中求',
    description: '什麼門都要撬、什麼箱都要開！戰利品大幅增加，但陣亡風險飆升。',
  },
];

export const RETREAT_RULES: RetreatRuleDef[] = [
  {
    id: 'on_critical',
    name: '有人重傷就立刻撤退',
    description: '只要有隊員血量跌破 30%，小隊立即發射信號彈返航保命。',
  },
  {
    id: 'on_casualty',
    name: '出現減員才撤退',
    description: '撐到有人陣亡或失蹤才忍痛撤離，盡量多帶戰利品回來。',
  },
  {
    id: 'never',
    name: '絕不撤退，完成 KPI！',
    description: '哪怕只剩最後一個人爬都要把貨拖回飛船！',
  },
];
