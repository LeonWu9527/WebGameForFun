import type { CrewClassDef, CrewClassId } from '../types/game';

/**
 * 10 大職業設定檔（6 大屬性：武力/智謀/體能/生存/領導/運氣）
 * 每個職業都有：
 * 1. signatureSkill：所有稀有度都具備的「基礎職業特徵能力」
 * 2. goldExclusiveTrait：只有「黃金卡 (3+1)」才能擁有的「該職業最頂專屬特性」！
 */
export const CREW_CLASSES: Record<CrewClassId, CrewClassDef> = {
  brawler: {
    id: 'brawler',
    name: '星際打手',
    enName: 'BRAWLER',
    tagline: '管他是觸手怪還是失控機甲，一發霰彈解決不了就兩發。',
    signatureSkill: {
      name: '重火力壓制',
      description: '怪物伏擊戰勝率大幅提升，並能掩護隊友分擔火力。',
    },
    goldExclusiveTrait: {
      id: 'gold_brawler',
      name: '人形自走彈藥庫',
      description: '遭遇任何怪物伏擊直接無傷火力輾壓，還會額外爆出高價戰利品！',
    },
    baseStats: { combat: 10, intellect: 3, agility: 5, survival: 6, leadership: 5, luck: 4 },
    hireCostBase: 140,
    accentColor: '#e5534b',
  },
  hunter: {
    id: 'hunter',
    name: '深空尋寶者',
    enName: 'HUNTER',
    tagline: '聞得到十公里外的稀有金屬味，順手拆炸彈像剝橘子。',
    signatureSkill: {
      name: '黃金直覺',
      description: '大幅提升稀有寶藏發現率，擅長識破寶箱陷阱。',
    },
    goldExclusiveTrait: {
      id: 'gold_hunter',
      name: '黃金右手・絕對出金',
      description: '發掘寶藏保底「稀有」以上，傳說級寶物掉落率翻倍！',
    },
    baseStats: { combat: 5, intellect: 5, agility: 7, survival: 5, leadership: 4, luck: 10 },
    hireCostBase: 150,
    accentColor: '#f2c14e',
  },
  handyman: {
    id: 'handyman',
    name: '萬能工具人',
    enName: 'HANDYMAN',
    tagline: '修引擎、換燈泡、寫簡報、擋子彈，哪裡有洞補哪裡。',
    signatureSkill: {
      name: '萬能補位王',
      description: '所有屬性檢定皆能提供小隊保底加成，極大降低翻車機率。',
    },
    goldExclusiveTrait: {
      id: 'gold_handyman',
      name: '萬能膠帶修宇宙',
      description: '整趟任務免費幫全隊抵擋一次致命災害並全體修補護甲回血！',
    },
    baseStats: { combat: 6, intellect: 6, agility: 6, survival: 6, leadership: 6, luck: 6 },
    hireCostBase: 135,
    accentColor: '#58a6ff',
  },
  sage: {
    id: 'sage',
    name: '戰術智者',
    enName: 'TACTICIAN',
    tagline: '還沒降落就已經算好七條逃生路線，最完美的隊長人選。',
    signatureSkill: {
      name: '冷靜統籌',
      description: '擔任隊長並啟用「隊長現場判斷」時，關鍵抉擇成功率大增。',
    },
    goldExclusiveTrait: {
      id: 'gold_sage',
      name: '全知劇本家',
      description: '擔任隊長時「隊長現場判斷」絕不誤判，直接觸發雙倍神級開箱！',
    },
    baseStats: { combat: 3, intellect: 9, agility: 4, survival: 5, leadership: 10, luck: 5 },
    hireCostBase: 170,
    accentColor: '#79c0ff',
  },
  survivalist: {
    id: 'survivalist',
    name: '宇宙生存王',
    enName: 'SURVIVALIST',
    tagline: '氧氣瓶破了？沒事，我用太空膠帶跟外星苔蘚湊合一下。',
    signatureSkill: {
      name: '絕境求生',
      description: '面臨毒氣、極寒、失重與缺氧時能硬把全隊從鬼門關拉回來。',
    },
    goldExclusiveTrait: {
      id: 'gold_survivalist',
      name: '貝爾級不死身',
      description: '完全免疫環境災害傷害，瀕死瞬間必觸發絕境反殺不死！',
    },
    baseStats: { combat: 6, intellect: 5, agility: 6, survival: 10, leadership: 6, luck: 4 },
    hireCostBase: 155,
    accentColor: '#56d364',
  },
  alien: {
    id: 'alien',
    name: '歸化外星人',
    enName: 'CITIZEN-X',
    tagline: '剛拿到地球永久居留證，為了還房貸來跑外勤，精通八種外星髒話。',
    signatureSkill: {
      name: '星際熟門熟路',
      description: '遇到外星原住民或黑市可觸發和平交涉劇情，無傷拿大獎。',
    },
    goldExclusiveTrait: {
      id: 'gold_alien',
      name: '銀河黑市 VIP 黑卡',
      description: '遇到外星勢力直接零元購＋對方倒貼稀有珍品與高額現金！',
    },
    baseStats: { combat: 5, intellect: 7, agility: 5, survival: 7, leadership: 8, luck: 6 },
    hireCostBase: 180,
    accentColor: '#3fb950',
  },
  scientist: {
    id: 'scientist',
    name: '瘋狂科學家',
    enName: 'SCIENTIST',
    tagline: '「這個未知能源核心會爆炸嗎？按按看就知道了！」',
    signatureSkill: {
      name: '逆向解析',
      description: '大幅提升能源與科技遺跡破解率，並增加額外現金收益。',
    },
    goldExclusiveTrait: {
      id: 'gold_scientist',
      name: '禁忌超頻實驗',
      description: '強行超頻古代遺跡能源爐，本趟現金與能源結算暴衝 +50%！',
    },
    baseStats: { combat: 2, intellect: 10, agility: 3, survival: 4, leadership: 4, luck: 7 },
    hireCostBase: 165,
    accentColor: '#d29922',
  },
  ai_bot: {
    id: 'ai_bot',
    name: 'AI 機器人',
    enName: 'AI-BOT',
    tagline: '「偵測到人類隊友智商不足，建議改由本機接管系統。」',
    signatureSkill: {
      name: '無痛金屬身軀',
      description: '免疫毒氣與缺氧環境，且擁有頂尖算力可高速駭入古代機關。',
    },
    goldExclusiveTrait: {
      id: 'gold_ai_bot',
      name: '雲端意識備份',
      description: '算穿所有致命彈道；就算機體不幸全毀也能在英靈牆「免費雲端重鑄」復活！',
    },
    baseStats: { combat: 5, intellect: 10, agility: 5, survival: 9, leadership: 4, luck: 4 },
    hireCostBase: 175,
    accentColor: '#39c5cf',
  },
  cyborg: {
    id: 'cyborg',
    name: '賽博人',
    enName: 'CYBORG',
    tagline: '全身 85% 都是黑市軍規義體，剩下 15% 是冰美式咖啡。',
    signatureSkill: {
      name: '義體強化',
      description: '武力與體能雙棲爆發，能硬扛怪物伏擊並迅速突圍。',
    },
    goldExclusiveTrait: {
      id: 'gold_cyborg',
      name: '斯安威斯坦・時間過載',
      description: '危急戰鬥發動義體超頻慢動作，瞬間單殺巨獸並把重傷隊友扛回飛船！',
    },
    baseStats: { combat: 9, intellect: 5, agility: 9, survival: 6, leadership: 4, luck: 4 },
    hireCostBase: 185,
    accentColor: '#ff7b72',
  },
  athlete: {
    id: 'athlete',
    name: '運動健將',
    enName: 'ATHLETE',
    tagline: '雷射陣？當障礙賽跑跳過去就好，順便打破這顆星球的百米紀錄。',
    signatureSkill: {
      name: '極限跑酷',
      description: '陷阱與雷射走廊迴避率極高，並大幅提升小隊緊急撤離成功率。',
    },
    goldExclusiveTrait: {
      id: 'gold_athlete',
      name: '銀河奧運極限跑酷',
      description: '所有陷阱 100% 無傷閃避，撤離絕不掉隊，還能多扛 1 件額外寶藏！',
    },
    baseStats: { combat: 6, intellect: 4, agility: 10, survival: 8, leadership: 6, luck: 5 },
    hireCostBase: 150,
    accentColor: '#f78166',
  },
};

export const CREW_CLASS_LIST: CrewClassDef[] = Object.values(CREW_CLASSES);
