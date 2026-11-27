import { CREW_CLASSES, CREW_CLASS_LIST } from '../data/classes';
import { GEAR_ITEMS } from '../data/gear';
import { EXPEDITION_GOALS } from '../data/orders';
import { PLANETS } from '../data/planets';
import { getActiveSynergies } from '../data/synergies';
import { TRAITS, TRAIT_LIST } from '../data/traits';
import { TREASURES } from '../data/treasures';
import type {
  ActiveExpedition,
  ComicDialogue,
  ComicPanel,
  CrewClassId,
  CrewMember,
  CrewRarity,
  CrewStats,
  ExpeditionReport,
  GameState,
  PlanetDef,
  PlanetLocation,
  PortraitSeed,
  StatKey,
  TreasureItem,
} from '../types/game';

export const SAVE_KEY = 'starventure_corp_save_v2';

export const CREW_RARITY_META: Record<
  CrewRarity,
  { label: string; color: string; costMult: number; statBonus: number }
> = {
  white: { label: '白卡', color: '#c9c2d4', costMult: 1.0, statBonus: 0 },
  blue: { label: '藍卡', color: '#58a6ff', costMult: 1.45, statBonus: 1 },
  purple: { label: '紫卡', color: '#c084fc', costMult: 2.1, statBonus: 2 },
  gold: { label: '黃金卡', color: '#f2c14e', costMult: 3.2, statBonus: 3 },
};

export function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

const FIRST_NAMES = [
  '阿豪', '老王', '凱莉', '小美', '傑克', '阿明', '艾娃', '雷歐',
  '大衛', '米婭', '阿強', '露娜', '志明', '春嬌', '馬克', '索菲亞',
  '克勞德', '小魚', '阿Ben', '諾亞',
];
const ALIEN_NAMES = [
  '格魯克·林', '澤拉·陳', '觸手老張', '咕嚕·吳', '莫格·王', '星塵小周',
];
const BOT_NAMES = ['GPT-9527', '阿法狗-09', '鐵皮小陳', '量子阿寶', 'MK-IV 滷蛋'];
const NICKNAMES = [
  '無情加班王', '地牢倖存者', '二手飛船商', '太空泡麵控', '星際歐皇',
  '前電商倉管', '爆破愛好者', '銀河老司機', '硬漢一枚', '外星房貸族',
  '免運獵人', '黑洞打卡王', '冷面笑匠', '百米飛人',
];

const HUMAN_SKINS = ['#f2c9a0', '#e5b38a', '#c98c63', '#8d5b3e', '#fae1c8'];
const ALIEN_SKINS = ['#56d364', '#48b89f', '#66c2ff', '#a3d95b'];
const SUIT_COLORS = ['#475569', '#5c4b51', '#3b5978', '#556b4d', '#734b3c', '#4b4459'];
const VISOR_COLORS = ['#58a6ff', '#f2c14e', '#56d364', '#ff7b72', '#a5d6ff'];

/**
 * 嚴格依照稀有度規則生成隊員：
 * - 白卡：0~1 通用特性
 * - 藍卡：2 通用特性
 * - 紫卡：3 通用特性
 * - 黃金卡：3 通用特性 + 1 職業最頂專屬黃金特性 (goldTraitUnlocked = true)
 */
export function generateCrewMember(
  rng: () => number = Math.random,
  forcedClass?: CrewClassId,
  forcedRarity?: CrewRarity
): CrewMember {
  const cls = forcedClass ? CREW_CLASSES[forcedClass] : pick(CREW_CLASS_LIST, rng);
  const id = `crew_${Math.floor(rng() * 1e9).toString(36)}_${Date.now().toString(36)}`;

  let rarity: CrewRarity = forcedRarity ?? 'white';
  if (!forcedRarity) {
    const roll = rng();
    if (roll < 0.08) rarity = 'gold';
    else if (roll < 0.26) rarity = 'purple';
    else if (roll < 0.62) rarity = 'blue';
    else rarity = 'white';
  }

  const traitCount =
    rarity === 'white'
      ? rng() < 0.55
        ? 1
        : 0
      : rarity === 'blue'
        ? 2
        : 3;

  const shuffled = [...TRAIT_LIST].sort(() => rng() - 0.5);
  const chosenTraits = shuffled.slice(0, traitCount).map((t) => t.id);

  const meta = CREW_RARITY_META[rarity];
  const jitter = () => Math.floor(rng() * 3) - 1;
  const stats: CrewStats = {
    combat: Math.max(1, cls.baseStats.combat + meta.statBonus + jitter()),
    intellect: Math.max(1, cls.baseStats.intellect + meta.statBonus + jitter()),
    agility: Math.max(1, cls.baseStats.agility + meta.statBonus + jitter()),
    survival: Math.max(1, cls.baseStats.survival + meta.statBonus + jitter()),
    leadership: Math.max(1, cls.baseStats.leadership + meta.statBonus + jitter()),
    luck: Math.max(1, cls.baseStats.luck + meta.statBonus + jitter()),
  };

  const hireCost = Math.round(cls.hireCostBase * meta.costMult + rng() * 35);

  const portrait: PortraitSeed = {
    skinColor:
      cls.id === 'alien' ? pick(ALIEN_SKINS, rng) : pick(HUMAN_SKINS, rng),
    suitColor: pick(SUIT_COLORS, rng),
    visorColor: pick(VISOR_COLORS, rng),
    accentColor: cls.accentColor,
    hairStyle: Math.floor(rng() * 5),
    accessory: Math.floor(rng() * 5),
  };

  const name =
    cls.id === 'alien'
      ? pick(ALIEN_NAMES, rng)
      : cls.id === 'ai_bot'
        ? pick(BOT_NAMES, rng)
        : pick(FIRST_NAMES, rng);

  return {
    id,
    name,
    nickname: pick(NICKNAMES, rng),
    classId: cls.id,
    rarity,
    goldTraitUnlocked: rarity === 'gold',
    level: 1,
    xp: 0,
    hp: 100,
    maxHp: 100,
    stats,
    traits: chosenTraits,
    gearId: null,
    hireCost,
    missionsCompleted: 0,
    portrait,
    status: 'ready',
  };
}

export function generateRecruitPool(
  elite = false,
  rng: () => number = Math.random
): CrewMember[] {
  if (elite) {
    // 高階獵頭刷新：保底至少 1 張紫卡或黃金卡！
    const guaranteed: CrewRarity = rng() < 0.4 ? 'gold' : 'purple';
    return [
      generateCrewMember(rng, undefined, guaranteed),
      generateCrewMember(rng, undefined, rng() < 0.5 ? 'purple' : 'blue'),
      generateCrewMember(rng),
      generateCrewMember(rng),
      generateCrewMember(rng),
    ];
  }
  return Array.from({ length: 5 }, () => generateCrewMember(rng));
}

export function getEffectiveStats(member: CrewMember): CrewStats {
  const lvlBonus = member.level - 1;
  const res: CrewStats = {
    combat: member.stats.combat + lvlBonus,
    intellect: member.stats.intellect + lvlBonus,
    agility: member.stats.agility + lvlBonus,
    survival: member.stats.survival + lvlBonus,
    leadership: member.stats.leadership + lvlBonus,
    luck: member.stats.luck + lvlBonus,
  };

  for (const tid of member.traits) {
    const t = TRAITS[tid];
    if (t?.statMods) {
      for (const k of Object.keys(t.statMods) as StatKey[]) {
        res[k] = Math.max(1, res[k] + (t.statMods[k] || 0));
      }
    }
  }

  if (member.gearId && GEAR_ITEMS[member.gearId]?.statMods) {
    const mods = GEAR_ITEMS[member.gearId].statMods!;
    for (const k of Object.keys(mods) as StatKey[]) {
      res[k] = Math.max(1, res[k] + (mods[k] || 0));
    }
  }

  return res;
}

export function createInitialGameState(): GameState {
  const rng = createRng(Date.now());
  const roster: CrewMember[] = [
    generateCrewMember(rng, 'brawler', 'blue'),
    generateCrewMember(rng, 'hunter', 'white'),
    generateCrewMember(rng, 'sage', 'purple'),
    generateCrewMember(rng, 'athlete', 'blue'),
    generateCrewMember(rng, 'alien', 'white'),
  ];
  // 招募池一開始就放 1 位黃金卡讓老闆一進來就看到超猛的黃金專屬特性！
  const recruitPool: CrewMember[] = [
    generateCrewMember(rng, 'cyborg', 'gold'),
    generateCrewMember(rng, 'ai_bot', 'purple'),
    generateCrewMember(rng, 'handyman', 'blue'),
    generateCrewMember(rng, 'scientist', 'blue'),
    generateCrewMember(rng, 'survivalist', 'white'),
  ];

  return {
    companyName: '星海開發局 STARVENTURE',
    credits: 600,
    unlockedPlanetIds: ['scrap_k9'],
    roster,
    memorial: [],
    recruitPool,
    ownedGearIds: ['pulse_shotgun'],
    consumables: { nano_medkit: 1 },
    codex: {},
    activeExpedition: null,
    history: [],
    totalMissions: 0,
    claimedContractIds: [],
    soundEnabled: false,
  };
}

export const PLANET_BOSSES: Record<PlanetLocation['sceneTheme'], string> = {
  scrap: '休眠泰坦原型機',
  fungus: '螢光孢子暴君',
  crystal: '零下結晶冰龍',
  oblivion: '古神反應爐異形',
  void: '虛空吞噬巨獸',
};

/** 戰前情報威脅評估：計算小隊在怪物、環境、機關三大維度對該地點的壓制力 */
export function evaluateSquadVsLocation(
  squad: CrewMember[],
  location: PlanetLocation
): {
  combatGrade: '壓制' | '均勢' | '高危';
  envGrade: '壓制' | '均勢' | '高危';
  techGrade: '壓制' | '均勢' | '高危';
  bossName: string;
} {
  if (squad.length === 0) {
    return {
      combatGrade: '高危',
      envGrade: '高危',
      techGrade: '高危',
      bossName: PLANET_BOSSES[location.sceneTheme],
    };
  }
  const effs = squad.map(getEffectiveStats);
  const maxCombat = Math.max(...effs.map((e) => e.combat)) + squad.length * 0.6;
  const maxEnv = Math.max(...effs.map((e) => e.survival)) + squad.length * 0.6;
  const maxTech =
    Math.max(...effs.map((e) => Math.max(e.intellect, e.agility))) +
    squad.length * 0.6;

  const grade = (power: number, hazard: number): '壓制' | '均勢' | '高危' => {
    const target = hazard * 1.45 + 3.5;
    if (power >= target + 2.2) return '壓制';
    if (power >= target - 1.2) return '均勢';
    return '高危';
  };

  return {
    combatGrade: grade(maxCombat, location.hazards.monster),
    envGrade: grade(maxEnv, location.hazards.environment),
    techGrade: grade(maxTech, location.hazards.mystery),
    bossName: PLANET_BOSSES[location.sceneTheme],
  };
}

function makeLine(
  member: CrewMember,
  text: string,
  mood: ComicDialogue['mood'] = 'normal',
  triggeredTag?: string
): ComicDialogue {
  return {
    speakerName: member.name,
    speakerClassId: member.classId,
    speakerPortrait: member.portrait,
    speakerRarity: member.rarity,
    text,
    mood,
    triggeredTag,
  };
}

function findCrewWithTrait(squad: CrewMember[], traitId: string) {
  return squad.find((m) => m.traits.includes(traitId));
}

function findCrewWithClass(squad: CrewMember[], classId: CrewClassId) {
  return squad.find((m) => m.classId === classId);
}

function findGoldClass(squad: CrewMember[], classId: CrewClassId) {
  return squad.find((m) => m.classId === classId && m.goldTraitUnlocked);
}

function pickBestForStat(squad: CrewMember[], stat: StatKey): CrewMember {
  return [...squad].sort(
    (a, b) => getEffectiveStats(b)[stat] - getEffectiveStats(a)[stat]
  )[0];
}

function rollTreasure(
  location: PlanetLocation,
  rareBonus: number,
  rng: () => number,
  minRarity?: 'rare'
): TreasureItem {
  let pool = location.lootPool.map((id) => TREASURES[id]).filter(Boolean);
  if (minRarity === 'rare') {
    const filtered = pool.filter((i) => i.rarity !== 'common');
    if (filtered.length > 0) pool = filtered;
  }
  const weights = pool.map((item) => {
    const base =
      item.rarity === 'common'
        ? 55
        : item.rarity === 'rare'
          ? 28 + rareBonus * 60
          : item.rarity === 'epic'
            ? 12 + rareBonus * 45
            : 4 + rareBonus * 35;
    return Math.max(1, base);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[0];
}

/**
 * v0.2 全畫面高魄力漫畫分鏡探險模擬器！
 * 支援 10 職業、6 屬性、白藍紫金稀有度、10 種黃金卡最頂職業專屬特性演出、以及小隊羈絆！
 */
export function simulateExpedition(
  exp: ActiveExpedition,
  state: GameState
): ExpeditionReport {
  const rng = createRng(exp.seed);
  const planet: PlanetDef =
    PLANETS.find((p) => p.id === exp.planetId) || PLANETS[0];
  const location: PlanetLocation =
    planet.locations.find((l) => l.id === exp.locationId) || planet.locations[0];
  const goal =
    EXPEDITION_GOALS.find((g) => g.id === exp.goalId) || EXPEDITION_GOALS[0];

  const squadSnapshot: CrewMember[] = exp.squadIds
    .map((id) => state.roster.find((m) => m.id === id))
    .filter((m): m is CrewMember => Boolean(m))
    .map((m) => ({ ...m }));

  let alive = squadSnapshot.map((m) => ({ ...m }));
  const hpMap: Record<string, number> = {};
  for (const m of alive) hpMap[m.id] = m.hp;

  const leader = alive.find((m) => m.id === exp.leaderId) || alive[0];
  const synergies = getActiveSynergies(alive.map((m) => m.classId));
  const synIds = new Set(synergies.map((s) => s.id));

  let hasMedkit = exp.consumableIds.includes('nano_medkit');
  let hasEscapePod = exp.consumableIds.includes('escape_pod');
  const hasScanner = exp.consumableIds.includes('loot_scanner');
  let goldHandymanShield = Boolean(findGoldClass(alive, 'handyman'));

  const encounterCount =
    exp.durationMinutes <= 5
      ? 3
      : exp.durationMinutes <= 15
        ? 5
        : exp.durationMinutes <= 30
          ? 7
          : exp.durationMinutes <= 45
            ? 9
            : 11;

  const stanceRiskMod =
    exp.stanceId === 'cautious'
      ? -1.8
      : exp.stanceId === 'greedy'
        ? 2.2
        : 0;

  const goldHunter = findGoldClass(alive, 'hunter');
  const rareBonus =
    goal.rareBonus +
    (exp.stanceId === 'greedy' ? 0.16 : 0.04) +
    (hasScanner ? 0.18 : 0) +
    (synIds.has('speed_heist') ? 0.1 : 0) +
    (goldHunter ? 0.25 : 0) +
    (exp.durationMinutes / 60) * 0.15;

  const panels: ComicPanel[] = [];
  const lootFound: TreasureItem[] = [];
  const casualties: ExpeditionReport['casualties'] = [];
  let bonusCredits = 0;
  let retreatedEarly = false;
  let chapter = 1;

  // ===== 第 1 幕：降落開場 =====
  const opener = alive[alive.length - 1] || leader;
  panels.push({
    id: `p_${chapter}`,
    chapterNum: chapter++,
    chapterTitle: `降落：${location.name}`,
    sceneTheme: location.sceneTheme,
    sceneKind: 'landing',
    artKey: 'landing',
    sfxText: '轟隆隆!!',
    narration: `探險艇引擎全開，硬派切入【${planet.name}・${location.name}】！本次任務：${goal.name}（作業 ${exp.durationMinutes} 分鐘）${synergies.length > 0 ? `。小隊羈絆發動：【${synergies.map((s) => s.name).join('、')}】！` : '。'}`,
    dialogues: [
      makeLine(
        leader,
        exp.stanceId === 'leader_call'
          ? '老闆把現場決策權全交給我了，全員跟緊我的手勢！'
          : '照老闆出發前下的指令行動，這票幹完回公司喝香檳！',
        'leader'
      ),
      makeLine(
        opener,
        opener.classId === 'ai_bot'
          ? '掃描完畢：本區生還機率 63.4%，建議人類隊友先寫好遺書。'
          : opener.classId === 'cyborg'
            ? '義體預熱完成，來點刺激的吧！'
            : '儀表板紅燈全亮了耶…老闆真的有幫我們保團險嗎？',
        'normal'
      ),
    ],
    outcomeLine: `五人小隊踏出艙門，由隊長【${leader.name}】率隊深入禁區！`,
    outcomeTone: 'neutral',
    featuredCrewIds: [leader.id, opener.id],
  });

  // 輔助：扣血與硬核陣亡/失蹤檢定
  const applyDamage = (
    target: CrewMember,
    rawDmg: number,
    causeText: string,
    epitaph: string
  ) => {
    // 黃金萬能工具人【萬能膠帶修宇宙】免費幫全隊擋掉一次重擊！
    if (goldHandymanShield && rawDmg >= 20) {
      goldHandymanShield = false;
      for (const m of alive) hpMap[m.id] = Math.min(100, hpMap[m.id] + 20);
      return {
        died: false,
        savedByPod: false,
        savedByGold: '萬能膠帶修宇宙',
        healed: true,
        actualDmg: 0,
      };
    }

    let dmg = rawDmg;
    if (target.traits.includes('work_injury_pro')) dmg = Math.round(dmg * 0.65);
    if (synIds.has('unbreakable')) dmg = Math.round(dmg * 0.85);

    hpMap[target.id] = Math.max(0, hpMap[target.id] - dmg);

    let healed = false;
    if (hpMap[target.id] > 0 && hpMap[target.id] <= 35 && hasMedkit) {
      hasMedkit = false;
      hpMap[target.id] = Math.min(100, hpMap[target.id] + 45);
      healed = true;
    }

    if (hpMap[target.id] <= 0) {
      // 黃金宇宙生存王【貝爾級不死身】絕境不死！
      if (target.classId === 'survivalist' && target.goldTraitUnlocked) {
        hpMap[target.id] = 25;
        return {
          died: false,
          savedByPod: false,
          savedByGold: '貝爾級不死身',
          healed: false,
          actualDmg: dmg,
        };
      }
      if (hasEscapePod) {
        hasEscapePod = false;
        hpMap[target.id] = 20;
        return { died: false, savedByPod: true, savedByGold: '', healed, actualDmg: dmg };
      }
      if (
        (target.traits.includes('escape_artist') && rng() < 0.4) ||
        (target.traits.includes('lucky_dog') && rng() < 0.25)
      ) {
        hpMap[target.id] = 10;
        return { died: false, savedByPod: false, savedByGold: '', healed, actualDmg: dmg };
      }

      const status: 'kia' | 'mia' = rng() < 0.6 ? 'kia' : 'mia';
      casualties.push({
        crewId: target.id,
        name: target.name,
        status,
        epitaph: `${causeText} — ${epitaph}`,
      });
      alive = alive.filter((m) => m.id !== target.id);
      return { died: true, savedByPod: false, savedByGold: '', healed, actualDmg: dmg };
    }
    return { died: false, savedByPod: false, savedByGold: '', healed, actualDmg: dmg };
  };

  const eventTypes = ['monster', 'trap', 'treasure', 'alien_talk', 'leader_call'] as const;

  for (let i = 0; i < encounterCount; i++) {
    if (alive.length === 0) break;

    const minHp = Math.min(...alive.map((m) => hpMap[m.id]));
    if (
      (exp.retreatRuleId === 'on_critical' && minHp < 30) ||
      (exp.retreatRuleId === 'on_casualty' && casualties.length > 0)
    ) {
      retreatedEarly = true;
      const curL = alive.find((m) => m.id === leader.id) || alive[0];
      panels.push({
        id: `p_${chapter}`,
        chapterNum: chapter++,
        chapterTitle: '緊急撤退信號發射！',
        sceneTheme: location.sceneTheme,
        sceneKind: 'extraction',
        artKey: 'extraction',
        sfxText: '咻——砰!!',
        narration: '小隊狀況觸發老闆預先設定的撤退底線，全員立刻往登陸艇狂奔！',
        dialogues: [
          makeLine(curL, '別戀戰！命比 KPI 重要，帶著現有戰利品全速撤離！', 'panic'),
        ],
        outcomeLine: '小隊提早中止深入，安全帶回已入手的戰果。',
        outcomeTone: 'warn',
        featuredCrewIds: [curL.id],
      });
      break;
    }

    let evType: (typeof eventTypes)[number];
    if (
      exp.stanceId === 'leader_call' &&
      (i === Math.floor(encounterCount / 2) ||
        (encounterCount >= 7 && i === encounterCount - 2))
    ) {
      evType = 'leader_call';
    } else {
      evType = pick([...eventTypes], rng);
    }

    const handymanBoost = findCrewWithClass(alive, 'handyman') ? 1.5 : 0;
    const difficulty =
      location.dangerLevel * 3.1 + stanceRiskMod + (i / encounterCount) * 2.1 - handymanBoost;

    // ---------------------------------------------------------
    // 1. 👑 隊長現場裁決
    // ---------------------------------------------------------
    if (evType === 'leader_call') {
      const curLeader = alive.find((m) => m.id === leader.id) || alive[0];
      const lStats = getEffectiveStats(curLeader);
      const isGoldSage = curLeader.classId === 'sage' && curLeader.goldTraitUnlocked;
      const score =
        (lStats.intellect + lStats.leadership) * 0.72 +
        (synIds.has('galactic_sales') ? 2 : 0) +
        (curLeader.traits.includes('cold_commander') ? 3 : 0) +
        rng() * 7;
      const sidekick = alive.find((m) => m.id !== curLeader.id) || curLeader;

      if (isGoldSage || score >= difficulty + 3.5) {
        const loot1 = rollTreasure(location, rareBonus + 0.15, rng, goldHunter ? 'rare' : undefined);
        lootFound.push(loot1);
        if (isGoldSage) {
          lootFound.push(rollTreasure(location, rareBonus + 0.2, rng, 'rare'));
        }
        bonusCredits += isGoldSage ? 180 : 95;
        panels.push({
          id: `p_${chapter}`,
          chapterNum: chapter++,
          chapterTitle: isGoldSage ? '👑 黃金智者・全知劇本家發動！' : '👑 隊長神級臨場裁決！',
          sceneTheme: location.sceneTheme,
          sceneKind: 'leader_call',
          artKey: 'leader_call',
          sfxText: '神裁決!!',
          goldCutIn: isGoldSage ? `黃金專屬特性發動：【全知劇本家】` : undefined,
          narration: `致命岔路與異星巡邏隊夾擊！全隊屏息看著隊長【${curLeader.name}】指尖劃過全息星圖。`,
          dialogues: [
            makeLine(sidekick, '隊長！前後都被包夾了，我們要完蛋了嗎？！', 'panic'),
            makeLine(
              curLeader,
              isGoldSage
                ? '一切都在劇本裡。三秒後左牆會塌出密道，直接進去把雙倍金庫搬空！'
                : '關掉頭燈往通風管鑽，那條盲區直通主金庫！',
              'leader',
              isGoldSage ? '全知劇本家' : `智謀+領導 ${lStats.intellect + lStats.leadership}`
            ),
          ],
          checkBadge: {
            label: '隊長現場判斷',
            result: 'critical',
            detail: isGoldSage ? '黃金智者絕對神算，雙倍開箱！' : '完美逆轉絕境！',
          },
          outcomeLine: `神級調度！無傷繞過死劫，入手【${loot1.name}】${isGoldSage ? '外加雙倍大獎' : ''}並賺進 +$${isGoldSage ? 180 : 95}！`,
          outcomeTone: 'legendary',
          featuredCrewIds: [curLeader.id, sidekick.id],
        });
      } else {
        const victim = pick(alive, rng);
        const dmgRes = applyDamage(
          victim,
          Math.round(28 + location.dangerLevel * 12),
          `在 ${location.name} 因隊長誤判陷入包圍`,
          '「下次…別讓智商低的當隊長…」'
        );
        panels.push({
          id: `p_${chapter}`,
          chapterNum: chapter++,
          chapterTitle: dmgRes.died ? '👑 災難性誤判！減員警報！' : '👑 隊長把全隊帶進坑裡了！',
          sceneTheme: location.sceneTheme,
          sceneKind: dmgRes.died ? 'casualty' : 'crisis',
          artKey: dmgRes.died ? 'casualty' : 'leader_call',
          sfxText: dmgRes.died ? '警報!!' : '完蛋!!',
          shake: true,
          narration: `隊長【${curLeader.name}】自信滿滿指了最亮的通道——結果那是外星巨獸的嘴！`,
          dialogues: [
            makeLine(curLeader, '相信我！越危險的地方越安全，給我衝！', 'smug', '隊長誤判'),
            makeLine(
              victim,
              dmgRes.died
                ? '隊長我被拖進去了！！別管我，把貨帶回去給老闆——！'
                : '哪裡安全啊！！我屁股著火了！！',
              'panic'
            ),
          ],
          checkBadge: {
            label: '隊長現場判斷',
            result: dmgRes.died ? 'catastrophe' : 'fail',
            detail: `智謀+領導不足，慘遭埋伏！`,
          },
          outcomeLine: dmgRes.died
            ? `【悲報】${victim.name} 永久陣亡／失蹤…`
            : dmgRes.savedByGold
              ? `【黃金特性：${dmgRes.savedByGold}】奇蹟救場！全員零傷亡！`
              : dmgRes.savedByPod
                ? `【緊急彈射艙】發動，救回 ${victim.name} 一命！`
                : `${victim.name} 受到 ${dmgRes.actualDmg} 點重創，全隊狼狽逃竄。`,
          outcomeTone: dmgRes.died ? 'deadly' : 'warn',
          featuredCrewIds: [curLeader.id, victim.id],
        });
      }
      continue;
    }

    // ---------------------------------------------------------
    // 2. 怪物伏擊（打手 / 賽博人 主場）
    // ---------------------------------------------------------
    if (evType === 'monster') {
      const goldBrawler = findGoldClass(alive, 'brawler');
      const goldCyborg = findGoldClass(alive, 'cyborg');
      const fighter =
        goldBrawler ||
        goldCyborg ||
        findCrewWithClass(alive, 'brawler') ||
        findCrewWithClass(alive, 'cyborg') ||
        pickBestForStat(alive, 'combat');

      const fStats = getEffectiveStats(fighter);
      const roll =
        fStats.combat * 0.9 +
        (synIds.has('iron_tide') ? 2.5 : 0) +
        rng() * 6.5;

      if (goldBrawler || goldCyborg || roll >= difficulty) {
        const loot =
          goldBrawler || rng() < 0.6
            ? rollTreasure(location, rareBonus, rng, goldHunter ? 'rare' : undefined)
            : null;
        if (loot) lootFound.push(loot);
        bonusCredits += goldBrawler || goldCyborg ? 120 : 50;
        const goldName = goldBrawler
          ? '人形自走彈藥庫'
          : goldCyborg
            ? '斯安威斯坦・時間過載'
            : undefined;
        panels.push({
          id: `p_${chapter}`,
          chapterNum: chapter++,
          chapterTitle: goldName ? `⚡ 黃金爆發！${goldName}` : '槍林彈雨！異星伏擊戰',
          sceneTheme: location.sceneTheme,
          sceneKind: 'monster',
          artKey: 'monster',
          sfxText: '轟轟轟!!',
          goldCutIn: goldName ? `黃金專屬特性發動：【${goldName}】` : undefined,
          shake: true,
          narration: `漆黑岩壁猛然炸裂，一頭張牙舞爪的【${planet.name} 掠食巨獸】狂嘯撲來！`,
          dialogues: [
            makeLine(
              fighter,
              goldCyborg
                ? '義體超頻啟動——在我的慢動作世界裡，你們全都是靜止的靶子！'
                : goldBrawler
                  ? '全彈發射！！今天讓這顆星球見識什麼叫火力覆蓋！'
                  : '躲在我後面！一發霰彈解決不了就兩發！',
              'excited',
              goldName || CREW_CLASSES[fighter.classId].signatureSkill.name
            ),
          ],
          checkBadge: {
            label: '武力迎擊',
            result: goldName ? 'critical' : 'success',
            detail: `${fighter.name} 火力全開，徹底轟爆異星巨獸！`,
          },
          outcomeLine: loot
            ? `完美清場！從巨獸巢穴爆出【${loot.name}】！`
            : `乾淨俐落殲滅敵群，回收懸賞 +$${goldName ? 120 : 50}。`,
          outcomeTone: goldName ? 'legendary' : 'good',
          featuredCrewIds: [fighter.id],
        });
      } else {
        const victim = pick(alive, rng);
        const dmgRes = applyDamage(
          victim,
          Math.round(26 + location.dangerLevel * 12),
          `在 ${location.name} 遭異星巨獸猛襲`,
          '「告訴老闆…全勤獎金記得匯給我媽…」'
        );
        panels.push({
          id: `p_${chapter}`,
          chapterNum: chapter++,
          chapterTitle: dmgRes.died ? '血戰失利！隊員墜落！' : '苦戰！異星獸群反撲',
          sceneTheme: location.sceneTheme,
          sceneKind: dmgRes.died ? 'casualty' : 'monster',
          artKey: dmgRes.died ? 'casualty' : 'monster',
          sfxText: dmgRes.died ? '喀嚓…' : '轟隆!!',
          shake: true,
          narration: `變異巨獸硬吃兩發雷射毫髮無傷，巨爪直接撕裂防線！`,
          dialogues: [
            makeLine(fighter, '糟了，這隻皮太厚！快掩護撤退！', 'panic'),
            makeLine(
              victim,
              dmgRes.died ? '我幫大家斷後！！快跑——！' : '護甲裂開了，快拉我一把！',
              'grim'
            ),
          ],
          checkBadge: {
            label: '武力迎擊',
            result: dmgRes.died ? 'catastrophe' : 'fail',
            detail: '火力不足，防線被擊穿！',
          },
          outcomeLine: dmgRes.died
            ? `【英勇犧牲】${victim.name} 永久${casualties[casualties.length - 1]?.status === 'kia' ? '陣亡' : '失蹤'}…`
            : dmgRes.savedByGold
              ? `【黃金特性：${dmgRes.savedByGold}】奇蹟救場！`
              : dmgRes.savedByPod
                ? `【緊急彈射艙】啟動！${victim.name} 化作流星逃過死劫！`
                : `${victim.name} 承受 ${dmgRes.actualDmg} 點重擊，勉強擊退怪物。`,
          outcomeTone: dmgRes.died ? 'deadly' : 'warn',
          featuredCrewIds: [fighter.id, victim.id],
        });
      }
      continue;
    }

    // ---------------------------------------------------------
    // 3. 致命陷阱與雷射走廊（運動健將 / AI 機器人 / 瘋狂科學家 主場）
    // ---------------------------------------------------------
    if (evType === 'trap') {
      const goldAthlete = findGoldClass(alive, 'athlete');
      const goldBot = findGoldClass(alive, 'ai_bot');
      const goldSci = findGoldClass(alive, 'scientist');
      const runner =
        goldAthlete ||
        goldBot ||
        goldSci ||
        findCrewWithClass(alive, 'athlete') ||
        findCrewWithClass(alive, 'ai_bot') ||
        findCrewWithClass(alive, 'scientist') ||
        pickBestForStat(alive, 'agility');

      const rStats = getEffectiveStats(runner);
      const bestStat = Math.max(rStats.agility, rStats.intellect);
      const roll =
        bestStat * 0.9 +
        (synIds.has('speed_heist') ? 2.5 : 0) +
        (runner.traits.includes('parkour_freak') ? 2.5 : 0) +
        rng() * 6;

      if (goldAthlete || goldBot || goldSci || roll >= difficulty - 0.5) {
        const loot =
          goldAthlete || rng() < 0.55
            ? rollTreasure(location, rareBonus, rng, goldHunter ? 'rare' : undefined)
            : null;
        if (loot) lootFound.push(loot);
        const goldName = goldAthlete
          ? '銀河奧運極限跑酷'
          : goldBot
            ? '雲端意識備份'
            : goldSci
              ? '禁忌超頻實驗'
              : undefined;
        bonusCredits += goldSci ? 150 : 60;
        panels.push({
          id: `p_${chapter}`,
          chapterNum: chapter++,
          chapterTitle: goldName ? `⚡ 黃金神技！${goldName}` : '極限跑酷！雷射死廊突破',
          sceneTheme: location.sceneTheme,
          sceneKind: 'trap',
          artKey: 'trap',
          sfxText: '咻咻咻!!',
          goldCutIn: goldName ? `黃金專屬特性發動：【${goldName}】` : undefined,
          narration: `古代走廊瞬間封鎖，數十道致命紅外線雷射交錯掃射、地板節節崩塌！`,
          dialogues: [
            makeLine(
              runner,
              runner.classId === 'athlete'
                ? '哈哈！這點紅外線當障礙賽跑跳過去就好，順便幫你們把對面寶箱抱回來！'
                : runner.classId === 'ai_bot'
                  ? '彈道計算完成 0.002 秒，已入侵主控台關閉雷射並清空系統金庫。'
                  : '別怕！我順手把遺跡反應爐超頻了一下，等等收益直接翻倍！',
              'excited',
              goldName || CREW_CLASSES[runner.classId].signatureSkill.name
            ),
          ],
          checkBadge: {
            label: '體能 / 科技突破',
            result: goldName ? 'critical' : 'success',
            detail: `${runner.name} 華麗閃過死劫！`,
          },
          outcomeLine: loot
            ? `零傷亡突破雷射死廊，還順手摸走【${loot.name}】！`
            : `全員平安通過，回收機關能源 +$${goldSci ? 150 : 60}！`,
          outcomeTone: goldName ? 'legendary' : 'good',
          featuredCrewIds: [runner.id],
        });
      } else {
        const victim = pick(alive, rng);
        const dmgRes = applyDamage(
          victim,
          Math.round(22 + location.dangerLevel * 10),
          `在 ${location.name} 誤觸古代雷射機關`,
          '「我的鞋帶怎麼在這時候鬆了…」'
        );
        panels.push({
          id: `p_${chapter}`,
          chapterNum: chapter++,
          chapterTitle: dmgRes.died ? '機關吞噬！緊急搜救失敗' : '驚險擦傷！雷射網過載',
          sceneTheme: location.sceneTheme,
          sceneKind: dmgRes.died ? 'casualty' : 'trap',
          artKey: dmgRes.died ? 'casualty' : 'trap',
          sfxText: '滋滋滋!!',
          shake: true,
          narration: `雷射網突然加速掃射，地板瞬間塌陷出無底深坑！`,
          dialogues: [
            makeLine(
              victim,
              dmgRes.died ? '抓不住了…各位保重…' : '燙燙燙！我的太空衣被削掉一角了！',
              'panic'
            ),
          ],
          checkBadge: {
            label: '陷阱迴避失敗',
            result: dmgRes.died ? 'catastrophe' : 'fail',
            detail: '體能與科技解鎖不足！',
          },
          outcomeLine: dmgRes.died
            ? `【永久失聯】${victim.name} 墜入遺跡深淵…`
            : dmgRes.savedByGold
              ? `【黃金特性：${dmgRes.savedByGold}】瞬間救場！`
              : dmgRes.savedByPod
                ? `【緊急彈射艙】自動彈射保住 ${victim.name}！`
                : `${victim.name} 負傷 -${dmgRes.actualDmg} HP，咬牙繼續前進。`,
          outcomeTone: dmgRes.died ? 'deadly' : 'warn',
          featuredCrewIds: [victim.id],
        });
      }
      continue;
    }

    // ---------------------------------------------------------
    // 4. 外星黑市交涉（歸化外星人 / 前電商客服 主場）
    // ---------------------------------------------------------
    if (evType === 'alien_talk') {
      const goldAlien = findGoldClass(alive, 'alien');
      const alienCrew =
        goldAlien ||
        findCrewWithClass(alive, 'alien') ||
        findCrewWithTrait(alive, 'alien_slang') ||
        findCrewWithTrait(alive, 'ex_ecommerce');

      if (alienCrew) {
        const loot = rollTreasure(location, rareBonus + 0.14, rng, goldAlien ? 'rare' : undefined);
        lootFound.push(loot);
        if (goldAlien) bonusCredits += 140;
        const tag = goldAlien
          ? '銀河黑市 VIP 黑卡'
          : alienCrew.traits.includes('ex_ecommerce')
            ? '前電商客服'
            : '星際熟門熟路';
        panels.push({
          id: `p_${chapter}`,
          chapterNum: chapter++,
          chapterTitle: goldAlien ? '⚡ 黃金交涉！銀河黑市零元購' : '星際神交涉！奇葩黑市奇遇',
          sceneTheme: location.sceneTheme,
          sceneKind: 'alien_talk',
          artKey: 'alien_talk',
          sfxText: '成交!!',
          goldCutIn: goldAlien ? `黃金專屬特性發動：【銀河黑市 VIP 黑卡】` : undefined,
          narration: `轉角撞見全副武裝的外星走私黑市，氣氛劍拔弩張——【${alienCrew.name}】一臉微笑走上前！`,
          dialogues: [
            makeLine(
              alienCrew,
              goldAlien
                ? '亮出我的銀河黑市 VIP 黑卡！這箱極品我直接帶走，順便把上次的回扣結一下！'
                : tag === '前電商客服'
                  ? '親～現在關注我們星海開發局送五星好評免運券喔，這箱寶物算我們友情價啦！'
                  : '老鄉！以前隔壁星系混的，改天請你喝液態甲烷！',
              'smug',
              tag
            ),
          ],
          checkBadge: {
            label: '跨星系交涉',
            result: 'critical',
            detail: `【${tag}】完美發動！零傷亡帶走大獎！`,
          },
          outcomeLine: `走私客笑得合不攏嘴，直接奉上【${loot.name}】${goldAlien ? '並倒貼 $140 保護費' : ''}！`,
          outcomeTone: 'legendary',
          featuredCrewIds: [alienCrew.id],
        });
      } else {
        bonusCredits += 65;
        panels.push({
          id: `p_${chapter}`,
          chapterNum: chapter++,
          chapterTitle: '泡麵外交和平換貨',
          sceneTheme: location.sceneTheme,
          sceneKind: 'alien_talk',
          artKey: 'alien_talk',
          sfxText: '乾杯!',
          narration: `語言不通沒關係，【${alive[0].name}】掏出兩碗地球紅燒牛肉泡麵瞬間融化外星拾荒客的心。`,
          dialogues: [
            makeLine(alive[0], '這叫滿漢大餐，跟你們換這袋稀有礦石，血賺！', 'excited'),
          ],
          outcomeLine: '和平交換成功，淨賺 +$65！',
          outcomeTone: 'good',
          featuredCrewIds: [alive[0].id],
        });
      }
      continue;
    }

    // ---------------------------------------------------------
    // 5. 隱藏秘寶庫開箱（深空尋寶者 主場）
    // ---------------------------------------------------------
    const hunter =
      goldHunter ||
      findCrewWithClass(alive, 'hunter') ||
      findCrewWithTrait(alive, 'button_masher') ||
      pickBestForStat(alive, 'luck');
    const loot1 = rollTreasure(
      location,
      rareBonus + 0.12,
      rng,
      goldHunter ? 'rare' : undefined
    );
    lootFound.push(loot1);
    bonusCredits += goldHunter ? 100 : 40;
    panels.push({
      id: `p_${chapter}`,
      chapterNum: chapter++,
      chapterTitle: goldHunter ? '⚡ 黃金右手！傳說秘寶庫大爆發！' : '叮咚！隱藏秘寶庫開箱！',
      sceneTheme: location.sceneTheme,
      sceneKind: 'treasure',
      artKey: 'treasure',
      sfxText: '出金!!',
      goldCutIn: goldHunter ? `黃金專屬特性發動：【黃金右手・絕對出金】` : undefined,
      narration: `【${hunter.name}】推開暗門，萬丈金光從古老寶箱中傾瀉而出！`,
      dialogues: [
        makeLine(
          hunter,
          goldHunter
            ? '看這道純金聖光！本尋寶王出手，絕不落空！'
            : '各位快看！這波回去老闆不加薪說不過去了！',
          'excited',
          goldHunter ? '黃金右手・絕對出金' : CREW_CLASSES[hunter.classId].signatureSkill.name
        ),
      ],
      checkBadge: {
        label: '尋寶開箱',
        result: loot1.rarity === 'legendary' || loot1.rarity === 'epic' ? 'critical' : 'success',
        detail: `發掘【${loot1.name}】（估值 $${loot1.value}）！`,
      },
      outcomeLine: `成功收進【${loot1.name}】！`,
      outcomeTone: loot1.rarity === 'legendary' || goldHunter ? 'legendary' : 'good',
      featuredCrewIds: [hunter.id],
    });
  }

  // ===== 終章：滿載凱旋或悲壯返航 =====
  const missionSuccess = alive.length > 0 && !retreatedEarly;
  if (missionSuccess && lootFound.length === 0) {
    lootFound.push(rollTreasure(location, rareBonus, rng));
  }
  if (missionSuccess && exp.durationMinutes >= 30) {
    lootFound.push(rollTreasure(location, rareBonus + 0.2, rng, 'rare'));
  }

  const ocdCrew = findCrewWithTrait(alive, 'ocd_packer');
  if (ocdCrew) bonusCredits += 85;

  const goldSci = findGoldClass(alive, 'scientist');
  const lootValue = lootFound.reduce((s, item) => s + item.value, 0);
  const durationMult = 0.8 + (exp.durationMinutes / 30) * 0.5;
  const sciMult = goldSci ? 1.5 : synIds.has('silicon_rush') ? 1.2 : 1.0;
  const creditsEarned =
    alive.length === 0
      ? 0
      : Math.round((lootValue + bonusCredits) * goal.creditMult * durationMult * sciMult);

  const newCodexIds = Array.from(
    new Set(lootFound.map((l) => l.id).filter((id) => !state.codex[id]))
  );

  if (alive.length > 0) {
    panels.push({
      id: `p_${chapter}`,
      chapterNum: chapter++,
      chapterTitle: retreatedEarly ? '驚險撤離：活著就是贏家' : '任務大成功！滿載凱旋！',
      sceneTheme: location.sceneTheme,
      sceneKind: 'extraction',
      artKey: 'extraction',
      sfxText: '凱旋!!',
      narration:
        casualties.length > 0
          ? `探險艇在身後的火光中轟鳴升空，生還者默默向未能歸隊的夥伴敬禮。`
          : `身後遺跡轟然炸裂，小隊抱著滿坑滿谷的發光寶箱帥氣躍上飛船！`,
      dialogues: [
        makeLine(
          alive[0],
          casualties.length > 0
            ? `我們回來了，老闆…雖然折損了 ${casualties.length} 位兄弟，但戰利品全帶回來了。`
            : `報告老闆！全員平安歸來，這趟總共撈了 ${lootFound.length} 件好貨，入帳 $${creditsEarned.toLocaleString()}！`,
          casualties.length > 0 ? 'grim' : 'excited',
          ocdCrew ? '強迫症整理狂 +$85' : undefined
        ),
      ],
      outcomeLine: `最終結算：入帳 $${creditsEarned.toLocaleString()} ｜ 戰利品 ${lootFound.length} 件${newCodexIds.length > 0 ? `（含 ${newCodexIds.length} 件全新圖鑑！）` : ''}`,
      outcomeTone: casualties.length > 0 ? 'warn' : 'legendary',
      featuredCrewIds: alive.slice(0, 2).map((m) => m.id),
    });
  } else {
    panels.push({
      id: `p_${chapter}`,
      chapterNum: chapter++,
      chapterTitle: '全軍覆沒：靜默的自動返航艇',
      sceneTheme: location.sceneTheme,
      sceneKind: 'casualty',
      artKey: 'casualty',
      sfxText: '訊號中斷…',
      narration: `空無一人的自動返航艇獨自飛回總部，只帶回一段充滿雜訊的黑盒子漫畫紀錄…`,
      dialogues: [],
      outcomeLine: `【全滅悲劇】本次出征的 ${squadSnapshot.length} 名隊員全數陣亡／失蹤，記入公司英靈紀念牆。`,
      outcomeTone: 'deadly',
      featuredCrewIds: [],
    });
  }

  const survivorDamage: Record<string, number> = {};
  for (const m of alive) {
    survivorDamage[m.id] = Math.max(0, m.hp - hpMap[m.id]);
  }

  // 讓每一幕自動補齊分層動態舞台資訊（當下存活隊員、血量、主秀角色、星球專屬怪物名與動畫特效）
  const bossName = PLANET_BOSSES[location.sceneTheme];
  const enrichedPanels: ComicPanel[] = panels.map((p, idx) => {
    const isFinal = idx === panels.length - 1;
    const spotlight = p.featuredCrewIds[0] || leader.id;
    const actorLabel =
      p.sceneKind === 'monster' || p.sceneKind === 'crisis'
        ? bossName
        : p.sceneKind === 'treasure'
          ? `${planet.name} 秘寶庫`
          : p.sceneKind === 'alien_talk'
            ? `${planet.name} 黑市走私客`
            : p.sceneKind === 'trap'
              ? '高壓雷射死廊'
              : p.sceneKind === 'leader_call'
                ? '戰術全息星圖'
                : p.sceneKind === 'casualty'
                  ? '緊急危機警報'
                  : '星海探險登陸艇';

    const stageFx: ComicPanel['stageFx'] =
      p.sceneKind === 'monster'
        ? 'laser_fire'
        : p.sceneKind === 'treasure' || Boolean(p.goldCutIn)
          ? 'gold_burst'
          : p.sceneKind === 'casualty' || p.sceneKind === 'crisis'
            ? 'danger_alarm'
            : p.sceneKind === 'leader_call'
              ? 'warp_speed'
              : 'none';

    return {
      ...p,
      actorLabel,
      spotlightCrewId: spotlight,
      stageFx,
      aliveCrewIds: isFinal
        ? alive.map((m) => m.id)
        : squadSnapshot
            .filter(
              (m) =>
                !casualties.some(
                  (c) =>
                    c.crewId === m.id &&
                    panels.findIndex((x) => x.sceneKind === 'casualty' && x.featuredCrewIds.includes(c.crewId)) <= idx &&
                    panels.findIndex((x) => x.sceneKind === 'casualty' && x.featuredCrewIds.includes(c.crewId)) !== -1
                )
            )
            .map((m) => m.id),
      hpSnapshot: { ...hpMap },
    };
  });

  return {
    id: exp.id,
    planetId: planet.id,
    planetName: planet.name,
    locationId: location.id,
    locationName: location.name,
    goalId: exp.goalId,
    stanceId: exp.stanceId,
    retreatRuleId: exp.retreatRuleId,
    durationMinutes: exp.durationMinutes,
    leaderId: leader.id,
    leaderName: leader.name,
    activeSynergies: synergies.map((s) => s.name),
    squadSnapshot,
    panels: enrichedPanels,
    lootFound,
    newCodexIds,
    creditsEarned,
    missionSuccess,
    retreatedEarly,
    casualties,
    survivorDamage,
    xpPerSurvivor: Math.round(25 + exp.durationMinutes * 1.5 + location.dangerLevel * 15),
    completedAt: Date.now(),
  };
}

export function loadGameState(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !Array.isArray(parsed.roster)) return createInitialGameState();
    return parsed;
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function exportSaveCode(state: GameState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

export function importSaveCode(code: string): GameState | null {
  try {
    const bin = atob(code.trim());
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as GameState;
    if (!parsed || !Array.isArray(parsed.roster) || typeof parsed.credits !== 'number') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
