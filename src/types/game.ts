export type CrewClassId =
  | 'brawler'
  | 'hunter'
  | 'handyman'
  | 'sage'
  | 'survivalist'
  | 'alien'
  | 'scientist'
  | 'ai_bot'
  | 'cyborg'
  | 'athlete';

export type StatKey =
  | 'combat'     // 武力 ATK
  | 'intellect'  // 智謀 INT
  | 'agility'    // 體能 AGI
  | 'survival'   // 生存 SUR
  | 'leadership' // 領導 LDR
  | 'luck';      // 運氣 LUK

export type CrewRarity = 'white' | 'blue' | 'purple' | 'gold';

export interface CrewStats {
  combat: number;
  intellect: number;
  agility: number;
  survival: number;
  leadership: number;
  luck: number;
}

export interface CrewClassDef {
  id: CrewClassId;
  name: string;
  enName: string;
  tagline: string;
  /** 所有稀有度都擁有的基礎職業特徵能力 */
  signatureSkill: {
    name: string;
    description: string;
  };
  /** 只有「黃金卡 (3+1)」才能解鎖的該職業最頂專屬特性！ */
  goldExclusiveTrait: {
    id: string;
    name: string;
    description: string;
  };
  baseStats: CrewStats;
  hireCostBase: number;
  accentColor: string;
}

export interface TraitDef {
  id: string;
  name: string;
  kind: 'good' | 'quirky' | 'risk';
  description: string;
  statMods?: Partial<CrewStats>;
  eventHint: string;
}

export interface PortraitSeed {
  skinColor: string;
  suitColor: string;
  visorColor: string;
  accentColor: string;
  hairStyle: number;
  accessory: number;
}

export interface CrewMember {
  id: string;
  name: string;
  nickname: string;
  classId: CrewClassId;
  rarity: CrewRarity;
  /** 黃金卡為 true：代表持有該職業最頂專屬特性 */
  goldTraitUnlocked: boolean;
  level: number;
  xp: number;
  hp: number;
  maxHp: number;
  stats: CrewStats;
  traits: string[]; // 通用特性 ids（白0~1 / 藍2 / 紫3 / 金3+職業頂特）
  gearId: string | null;
  hireCost: number;
  missionsCompleted: number;
  portrait: PortraitSeed;
  status: 'ready' | 'on_mission' | 'kia' | 'mia';
  epitaph?: string;
  fallenPlanet?: string;
}

export interface SquadSynergyDef {
  id: string;
  name: string;
  description: string;
  requiredClasses: CrewClassId[];
  bonusText: string;
}

export type ExpeditionGoalId = 'treasure' | 'resource' | 'energy' | 'artifact';

export interface ExpeditionGoalDef {
  id: ExpeditionGoalId;
  name: string;
  description: string;
  favoredStat: StatKey;
  creditMult: number;
  rareBonus: number;
}

export type TacticalStanceId =
  | 'cautious'
  | 'balanced'
  | 'greedy'
  | 'leader_call';

export interface TacticalStanceDef {
  id: TacticalStanceId;
  name: string;
  badge: string;
  description: string;
}

export type RetreatRuleId = 'never' | 'on_critical' | 'on_casualty';

export interface RetreatRuleDef {
  id: RetreatRuleId;
  name: string;
  description: string;
}

export interface PlanetLocation {
  id: string;
  name: string;
  description: string;
  dangerLevel: 1 | 2 | 3 | 4 | 5;
  recommendedMinutes: number;
  sceneTheme: 'scrap' | 'fungus' | 'crystal' | 'oblivion' | 'void';
  hazards: {
    monster: number;
    environment: number;
    mystery: number;
  };
  lootPool: string[];
}

export interface PlanetDef {
  id: string;
  name: string;
  code: string;
  subtitle: string;
  unlockCost: number;
  palette: {
    skyTop: string;
    skyBottom: string;
    ground: string;
    accent: string;
    prop: string;
  };
  locations: PlanetLocation[];
}

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface TreasureItem {
  id: string;
  name: string;
  rarity: Rarity;
  category: 'treasure' | 'resource' | 'energy' | 'artifact';
  value: number;
  lore: string;
  iconType:
    | 'gem'
    | 'core'
    | 'skull'
    | 'relic'
    | 'canister'
    | 'chip'
    | 'crown'
    | 'orb'
    | 'mushroom'
    | 'box';
  iconColor: string;
}

export interface GearItem {
  id: string;
  name: string;
  kind: 'permanent' | 'consumable';
  cost: number;
  description: string;
  statMods?: Partial<CrewStats>;
  specialEffect?: 'prevent_death' | 'boost_loot' | 'heal_squad' | 'reveal_trap';
  iconColor: string;
}

export interface ComicDialogue {
  speakerName: string;
  speakerClassId?: CrewClassId;
  speakerPortrait?: PortraitSeed;
  speakerRarity?: CrewRarity;
  text: string;
  mood: 'normal' | 'excited' | 'panic' | 'smug' | 'grim' | 'leader';
  triggeredTag?: string;
}

export type ComicArtKey =
  | 'landing'
  | 'monster'
  | 'treasure'
  | 'alien_talk'
  | 'leader_call'
  | 'trap'
  | 'casualty'
  | 'extraction';

export interface ComicPanel {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  sceneTheme: PlanetLocation['sceneTheme'];
  sceneKind:
    | 'landing'
    | 'monster'
    | 'trap'
    | 'treasure'
    | 'alien_talk'
    | 'leader_call'
    | 'crisis'
    | 'casualty'
    | 'extraction';
  artKey: ComicArtKey;
  /** 舞台右側遭遇角色/物件名稱（例如：休眠泰坦原型機、孢子暴君） */
  actorLabel?: string;
  /** 本幕演出時仍存活的隊員 ID 與當下血量，用於分層動態舞台精準同步 */
  aliveCrewIds?: string[];
  hpSnapshot?: Record<string, number>;
  /** 本幕站出來主秀的隊員 ID */
  spotlightCrewId?: string;
  /** 是否顯示射擊雷射／開箱金光等動態舞台特效 */
  stageFx?: 'laser_fire' | 'gold_burst' | 'danger_alarm' | 'warp_speed' | 'none';
  sfxText?: string;
  goldCutIn?: string;
  shake?: boolean;
  narration: string;
  dialogues: ComicDialogue[];
  checkBadge?: {
    label: string;
    result: 'critical' | 'success' | 'fail' | 'catastrophe';
    detail: string;
  };
  outcomeLine: string;
  outcomeTone: 'good' | 'neutral' | 'warn' | 'deadly' | 'legendary';
  featuredCrewIds: string[];
}

export interface ExpeditionReport {
  id: string;
  planetId: string;
  planetName: string;
  locationId: string;
  locationName: string;
  goalId: ExpeditionGoalId;
  stanceId: TacticalStanceId;
  retreatRuleId: RetreatRuleId;
  durationMinutes: number;
  leaderId: string;
  leaderName: string;
  activeSynergies: string[];
  squadSnapshot: CrewMember[];
  panels: ComicPanel[];
  lootFound: TreasureItem[];
  newCodexIds: string[];
  creditsEarned: number;
  missionSuccess: boolean;
  retreatedEarly: boolean;
  casualties: {
    crewId: string;
    name: string;
    status: 'kia' | 'mia';
    epitaph: string;
  }[];
  survivorDamage: Record<string, number>;
  xpPerSurvivor: number;
  completedAt: number;
}

export interface ActiveExpedition {
  id: string;
  planetId: string;
  locationId: string;
  goalId: ExpeditionGoalId;
  stanceId: TacticalStanceId;
  retreatRuleId: RetreatRuleId;
  durationMinutes: number;
  squadIds: string[];
  leaderId: string;
  consumableIds: string[];
  startedAt: number;
  endsAt: number;
  seed: number;
  report?: ExpeditionReport;
}

export interface GameState {
  companyName: string;
  credits: number;
  unlockedPlanetIds: string[];
  roster: CrewMember[];
  memorial: CrewMember[];
  recruitPool: CrewMember[];
  ownedGearIds: string[];
  consumables: Record<string, number>;
  codex: Record<string, number>;
  activeExpedition: ActiveExpedition | null;
  history: ExpeditionReport[];
  totalMissions: number;
  claimedContractIds: string[];
  soundEnabled: boolean;
}
