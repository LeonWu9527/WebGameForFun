import type {
  CrewClassId,
  PortraitSeed,
  TreasureItem,
} from '../types/game';

export interface PixelRect {
  x: number;
  y: number;
  w?: number;
  h?: number;
  fill: string;
}

const OUTLINE = '#0d0b12';

/**
 * 10 大職業 Enter the Gungeon 風格 16x16 像素角色頭像
 */
export function buildPortraitPixels(
  classId: CrewClassId,
  seed: PortraitSeed
): PixelRect[] {
  const px: PixelRect[] = [];
  const p = (x: number, y: number, fill: string, w = 1, h = 1) => {
    px.push({ x, y, w, h, fill });
  };

  p(0, 0, '#1e1926', 16, 16);
  p(1, 1, '#272130', 14, 14);

  // 身體與肩膀
  p(3, 11, OUTLINE, 10, 5);
  p(4, 12, seed.suitColor, 8, 4);
  p(6, 12, seed.accentColor, 4, 2);
  p(7, 13, '#f7f3e3', 2, 1);

  if (classId === 'ai_bot') {
    // AI 機器人：方形復古螢幕頭＋發光像素表情眼＋天線
    p(7, 1, OUTLINE, 2, 2);
    p(7, 1, '#39c5cf', 2, 1);
    p(3, 3, OUTLINE, 10, 8);
    p(4, 4, '#8b949e', 8, 6);
    p(5, 5, '#0d1b24', 6, 4);
    p(6, 6, '#39c5cf', 1, 2);
    p(9, 6, '#39c5cf', 1, 2);
    p(7, 8, '#39c5cf', 2, 1);
    return px;
  }

  // 頭部外框
  p(4, 3, OUTLINE, 8, 1);
  p(3, 4, OUTLINE, 10, 7);
  p(4, 11, OUTLINE, 8, 1);
  p(4, 4, seed.skinColor, 8, 7);
  p(4, 9, 'rgba(0,0,0,0.16)', 8, 2);

  if (classId === 'alien') {
    p(5, 1, OUTLINE, 2, 2);
    p(9, 1, OUTLINE, 2, 2);
    p(5, 1, seed.accentColor, 1, 1);
    p(10, 1, seed.accentColor, 1, 1);
    p(5, 7, OUTLINE, 2, 2);
    p(9, 7, OUTLINE, 2, 2);
    p(7, 5, OUTLINE, 2, 1);
    p(7, 5, seed.visorColor, 1, 1);
    p(5, 7, '#ffffff', 1, 1);
    p(9, 7, '#ffffff', 1, 1);
    p(9, 13, '#58a6ff', 2, 2);
    return px;
  }

  // 標準 Gungeon 豆豆眼
  p(5, 7, OUTLINE, 2, 2);
  p(9, 7, OUTLINE, 2, 2);
  p(5, 7, '#ffffff', 1, 1);
  p(9, 7, '#ffffff', 1, 1);

  switch (classId) {
    case 'brawler':
      p(3, 4, OUTLINE, 10, 2);
      p(4, 4, seed.accentColor, 8, 2);
      p(12, 5, seed.accentColor, 2, 2);
      p(6, 9, OUTLINE, 4, 1);
      break;
    case 'hunter':
      p(1, 3, OUTLINE, 14, 2);
      p(3, 1, OUTLINE, 10, 2);
      p(4, 2, seed.suitColor, 8, 1);
      p(2, 4, seed.suitColor, 12, 1);
      p(4, 3, '#f2c14e', 8, 1);
      break;
    case 'handyman':
      p(3, 3, OUTLINE, 10, 2);
      p(4, 3, '#f2c14e', 8, 2); // 黃色工程安全帽
      p(2, 6, OUTLINE, 2, 3);
      p(2, 7, '#58a6ff', 1, 2);
      break;
    case 'sage':
      p(3, 2, OUTLINE, 10, 3);
      p(4, 3, seed.suitColor, 8, 2);
      p(8, 6, OUTLINE, 4, 3);
      p(9, 7, '#79c0ff', 2, 1);
      break;
    case 'survivalist':
      p(4, 5, OUTLINE, 8, 3);
      p(5, 6, '#56d364', 2, 1);
      p(9, 6, '#56d364', 2, 1);
      p(5, 9, OUTLINE, 6, 3);
      p(6, 10, '#7d8590', 4, 1);
      break;
    case 'scientist':
      p(2, 1, OUTLINE, 12, 3);
      p(3, 2, '#f0f6fc', 2, 2);
      p(6, 1, '#f0f6fc', 4, 2);
      p(11, 2, '#f0f6fc', 2, 2);
      p(4, 6, OUTLINE, 8, 3);
      p(5, 7, '#f2c14e', 2, 1);
      p(9, 7, '#f2c14e', 2, 1);
      break;
    case 'cyborg':
      // 半張臉金屬義體＋發光紅眼！
      p(8, 4, '#8b949e', 4, 7);
      p(9, 5, '#586069', 3, 2);
      p(9, 7, '#ff3b30', 2, 2); // 紅光掃描眼
      p(9, 7, '#ff9f99', 1, 1);
      break;
    case 'athlete':
      // 帥氣運動髮帶＋酷炫防風護目鏡
      p(3, 4, OUTLINE, 10, 2);
      p(4, 4, '#f78166', 8, 1);
      p(4, 5, '#ffffff', 8, 1);
      p(4, 6, OUTLINE, 8, 2);
      p(5, 6, '#58a6ff', 6, 1);
      break;
  }

  return px;
}

export function buildItemIconPixels(
  iconType: TreasureItem['iconType'],
  color: string
): PixelRect[] {
  const px: PixelRect[] = [];
  const p = (x: number, y: number, fill: string, w = 1, h = 1) => {
    px.push({ x, y, w, h, fill });
  };

  switch (iconType) {
    case 'gem':
      p(4, 1, OUTLINE, 4, 10);
      p(2, 3, OUTLINE, 8, 6);
      p(4, 2, color, 4, 8);
      p(3, 4, color, 6, 4);
      p(4, 3, '#ffffff', 2, 2);
      break;
    case 'core':
      p(3, 2, OUTLINE, 6, 8);
      p(2, 3, OUTLINE, 8, 6);
      p(3, 3, color, 6, 6);
      p(5, 5, '#ffffff', 2, 2);
      break;
    case 'crown':
      p(1, 3, OUTLINE, 10, 7);
      p(2, 4, color, 2, 5);
      p(5, 3, color, 2, 6);
      p(8, 4, color, 2, 5);
      p(2, 7, color, 8, 2);
      p(5, 7, '#e5534b', 2, 1);
      break;
    case 'skull':
      p(2, 2, OUTLINE, 8, 7);
      p(3, 8, OUTLINE, 6, 3);
      p(3, 3, color, 6, 5);
      p(4, 8, color, 4, 2);
      p(4, 5, OUTLINE, 1, 2);
      p(7, 5, OUTLINE, 1, 2);
      break;
    case 'canister':
      p(3, 1, OUTLINE, 6, 10);
      p(4, 2, '#8b949e', 4, 2);
      p(4, 4, color, 4, 5);
      p(5, 5, '#ffffff', 1, 3);
      break;
    case 'mushroom':
      p(2, 2, OUTLINE, 8, 5);
      p(4, 7, OUTLINE, 4, 4);
      p(3, 3, color, 6, 3);
      p(5, 7, '#e6dcc8', 2, 3);
      p(4, 4, '#ffffff', 1, 1);
      p(7, 4, '#ffffff', 1, 1);
      break;
    case 'orb':
      p(3, 2, OUTLINE, 6, 8);
      p(2, 3, OUTLINE, 8, 6);
      p(3, 3, color, 6, 6);
      p(4, 4, '#ffffff', 2, 2);
      p(6, 6, OUTLINE, 2, 2);
      break;
    default:
      p(2, 2, OUTLINE, 8, 8);
      p(3, 3, color, 6, 6);
      p(4, 4, '#1b1820', 4, 4);
      p(5, 5, '#ffffff', 2, 2);
      break;
  }
  return px;
}
