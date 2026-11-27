import React from 'react';
import {
  buildItemIconPixels,
  buildPortraitPixels,
  buildScenePixels,
} from '../engine/pixelArt';
import type {
  ComicPanel,
  CrewClassId,
  PlanetLocation,
  PortraitSeed,
  TreasureItem,
} from '../types/game';

export const PixelPortrait: React.FC<{
  classId: CrewClassId;
  seed: PortraitSeed;
  size?: number;
}> = ({ classId, seed, size = 48 }) => {
  const rects = buildPortraitPixels(classId, seed);
  return (
    <svg
      className="pixel-svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      style={{
        border: '2px solid #0b090f',
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect
          key={i}
          x={r.x}
          y={r.y}
          width={r.w ?? 1}
          height={r.h ?? 1}
          fill={r.fill}
        />
      ))}
    </svg>
  );
};

export const PixelSceneBanner: React.FC<{
  theme: PlanetLocation['sceneTheme'];
  sceneKind: ComicPanel['sceneKind'];
}> = ({ theme, sceneKind }) => {
  const rects = buildScenePixels(theme, sceneKind);
  return (
    <svg
      className="pixel-svg"
      viewBox="0 0 48 20"
      style={{ width: '100%', height: 'auto', maxHeight: 165 }}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect
          key={i}
          x={r.x}
          y={r.y}
          width={r.w ?? 1}
          height={r.h ?? 1}
          fill={r.fill}
        />
      ))}
    </svg>
  );
};

export const PixelItemIcon: React.FC<{
  iconType: TreasureItem['iconType'];
  color: string;
  size?: number;
}> = ({ iconType, color, size = 32 }) => {
  const rects = buildItemIconPixels(iconType, color);
  return (
    <svg
      className="pixel-svg"
      viewBox="0 0 12 12"
      width={size}
      height={size}
      style={{ flexShrink: 0 }}
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect
          key={i}
          x={r.x}
          y={r.y}
          width={r.w ?? 1}
          height={r.h ?? 1}
          fill={r.fill}
        />
      ))}
    </svg>
  );
};
