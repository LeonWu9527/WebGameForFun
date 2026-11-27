import React from 'react';
import { CREW_CLASSES } from '../data/classes';
import { buildPortraitPixels } from '../engine/pixelArt';
import type { ComicPanel, CrewMember, PlanetLocation } from '../types/game';

/**
 * 20x24 全身 Gungeon 像素隊員精靈（含職業專屬武器＋黃金光環＋負傷/陣亡頭盔）
 */
const FullBodyCrewSprite: React.FC<{
  member: CrewMember;
  alive: boolean;
  isLeader: boolean;
  isSpotlight: boolean;
  hp: number;
}> = ({ member, alive, isLeader, isSpotlight, hp }) => {
  if (!alive) {
    // 陣亡／失蹤：地面破碎的太空頭盔
    return (
      <div className="stage-actor-slot fallen" title={`${member.name}（已陣亡／失蹤）`}>
        <svg className="pixel-svg" viewBox="0 0 16 16" width={46} height={46}>
          <rect x="3" y="9" width="10" height="5" fill="#0d0b12" />
          <rect x="4" y="10" width="8" height="3" fill="#7d8590" />
          <rect x="5" y="10" width="5" height="2" fill="#2d3a4a" />
          <rect x="7" y="10" width="1" height="2" fill="#e5534b" />
          <rect x="8" y="11" width="2" height="1" fill="#e5534b" />
        </svg>
        <div className="stage-nameplate fallen-tag">☠ {member.name}</div>
      </div>
    );
  }

  const headRects = buildPortraitPixels(member.classId, member.portrait).filter(
    (r) => r.y >= 1 && r.y <= 14 && !(r.x === 0 && r.y === 0) && !(r.x === 1 && r.y === 1)
  );
  const cls = CREW_CLASSES[member.classId];

  // 依職業繪製手上的招牌武器／道具
  const weaponColor =
    member.classId === 'cyborg'
      ? '#ff3b30'
      : member.classId === 'hunter'
        ? '#f2c14e'
        : member.classId === 'scientist' || member.classId === 'ai_bot'
          ? '#39c5cf'
          : '#c9d1d9';

  return (
    <div
      className={`stage-actor-slot ${isSpotlight ? 'spotlight' : ''} ${member.rarity === 'gold' ? 'gold-aura' : ''}`}
      title={`${member.name} (${cls.name})`}
    >
      {isLeader && <div className="stage-crown">👑</div>}
      <svg className="pixel-svg stage-bob" viewBox="0 0 22 22" width={isSpotlight ? 68 : 56} height={isSpotlight ? 68 : 56}>
        {/* 腳底投影 */}
        <ellipse cx="9" cy="20" rx="6" ry="1.5" fill="rgba(0,0,0,0.55)" />
        {member.rarity === 'gold' && (
          <ellipse cx="9" cy="20" rx="7" ry="2" fill="rgba(242,193,78,0.45)" />
        )}
        {/* 頭部與上半身（復用統一頭像精靈，確保 100% 角色一致性！） */}
        <g transform="translate(1, 0)">
          {headRects.map((r, i) => (
            <rect
              key={i}
              x={r.x}
              y={r.y}
              width={r.w ?? 1}
              height={r.h ?? 1}
              fill={r.fill}
            />
          ))}
        </g>
        {/* 雙腿與靴子 */}
        <rect x="5" y="15" width="3" height="5" fill="#0d0b12" />
        <rect x="10" y="15" width="3" height="5" fill="#0d0b12" />
        <rect x="6" y="15" width="2" height="3" fill={member.portrait.suitColor} />
        <rect x="10" y="15" width="2" height="3" fill={member.portrait.suitColor} />
        <rect x="6" y="18" width="2" height="2" fill="#2d2638" />
        <rect x="10" y="18" width="2" height="2" fill="#2d2638" />
        {/* 手持武器／工具（向右指向敵人／目標） */}
        <rect x="13" y="12" width="7" height="3" fill="#0d0b12" />
        <rect x="14" y="13" width="5" height="1" fill={weaponColor} />
        <rect x="18" y="12" width="2" height="2" fill={cls.accentColor} />
      </svg>
      <div className="stage-nameplate">
        <span style={{ color: member.rarity === 'gold' ? 'var(--gold)' : '#fff' }}>
          {member.name}
        </span>
        <div className="stage-mini-hp">
          <div
            style={{
              width: `${Math.max(5, Math.min(100, hp))}%`,
              background: hp < 35 ? '#e5534b' : '#56d364',
              height: '100%',
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 右側動態遭遇角色／物件精靈（依星球地貌與事件類型變化，絕不千篇一律！）
 */
const EncounterActorSprite: React.FC<{
  theme: PlanetLocation['sceneTheme'];
  kind: ComicPanel['sceneKind'];
  label?: string;
}> = ({ theme, kind, label }) => {
  const monsterColors: Record<PlanetLocation['sceneTheme'], { body: string; eye: string; trim: string }> = {
    scrap: { body: '#8c6239', eye: '#ff3b30', trim: '#c98a5b' },     // 休眠泰坦機甲
    fungus: { body: '#2f8a42', eye: '#f2c14e', trim: '#56d364' },    // 孢子巨獸
    crystal: { body: '#3b6ea5', eye: '#a5d6ff', trim: '#79c0ff' },   // 結晶冰龍
    oblivion: { body: '#5a324d', eye: '#ff3b30', trim: '#e5534b' },  // 古神異形
    void: { body: '#331c2e', eye: '#f2c14e', trim: '#ff7b72' },      // 虛空吞噬者
  };

  if (kind === 'monster' || kind === 'crisis') {
    const pal = monsterColors[theme];
    return (
      <div className="stage-encounter-box">
        <svg className="pixel-svg stage-boss-bob" viewBox="0 0 32 32" width={132} height={132}>
          <ellipse cx="16" cy="30" rx="12" ry="2" fill="rgba(0,0,0,0.6)" />
          {/* 巨型星際怪物／機甲輪廓 */}
          <rect x="6" y="4" width="20" height="22" fill="#0d0b12" />
          <rect x="4" y="9" width="24" height="13" fill="#0d0b12" />
          <rect x="7" y="5" width="18" height="20" fill={pal.body} />
          <rect x="5" y="10" width="22" height="11" fill={pal.body} />
          {/* 肩甲與尖刺 */}
          <rect x="5" y="5" width="4" height="4" fill={pal.trim} />
          <rect x="23" y="5" width="4" height="4" fill={pal.trim} />
          <rect x="11" y="2" width="3" height="3" fill={pal.trim} />
          <rect x="18" y="2" width="3" height="3" fill={pal.trim} />
          {/* 發光惡魔眼 */}
          <rect x="9" y="10" width="5" height="4" fill="#0d0b12" />
          <rect x="18" y="10" width="5" height="4" fill="#0d0b12" />
          <rect x="10" y="11" width="3" height="2" fill={pal.eye} />
          <rect x="19" y="11" width="3" height="2" fill={pal.eye} />
          {/* 利齒大口 */}
          <rect x="9" y="17" width="14" height="5" fill="#0d0b12" />
          <rect x="10" y="17" width="2" height="2" fill="#ffffff" />
          <rect x="14" y="17" width="2" height="3" fill="#ffffff" />
          <rect x="18" y="17" width="2" height="2" fill="#ffffff" />
          <rect x="12" y="20" width="2" height="2" fill="#ffffff" />
          <rect x="16" y="20" width="2" height="2" fill="#ffffff" />
          {/* 雙足 */}
          <rect x="7" y="25" width="6" height="4" fill="#0d0b12" />
          <rect x="19" y="25" width="6" height="4" fill="#0d0b12" />
          <rect x="8" y="25" width="4" height="3" fill={pal.trim} />
          <rect x="20" y="25" width="4" height="3" fill={pal.trim} />
        </svg>
        <div className="stage-enemy-label">☠ {label || '異星巨獸'}</div>
      </div>
    );
  }

  if (kind === 'treasure') {
    return (
      <div className="stage-encounter-box">
        <svg className="pixel-svg stage-bob" viewBox="0 0 32 32" width={120} height={120}>
          {/* 爆發金光 */}
          <polygon points="16,14 2,0 10,0" fill="rgba(242,193,78,0.35)" />
          <polygon points="16,14 22,0 30,0" fill="rgba(242,193,78,0.35)" />
          <polygon points="16,14 13,0 19,0" fill="rgba(255,255,255,0.45)" />
          <ellipse cx="16" cy="29" rx="11" ry="2" fill="rgba(0,0,0,0.55)" />
          {/* 華麗科幻大寶箱 */}
          <rect x="5" y="13" width="22" height="15" fill="#0d0b12" />
          <rect x="6" y="14" width="20" height="13" fill="#8c5319" />
          <rect x="6" y="14" width="20" height="3" fill="#f2c14e" />
          <rect x="6" y="24" width="20" height="3" fill="#f2c14e" />
          <rect x="13" y="18" width="6" height="5" fill="#0d0b12" />
          <rect x="14" y="19" width="4" height="3" fill="#f2c14e" />
          {/* 滿溢寶石 */}
          <rect x="9" y="10" width="4" height="4" fill="#58a6ff" />
          <rect x="14" y="8" width="4" height="6" fill="#f2c14e" />
          <rect x="19" y="10" width="4" height="4" fill="#56d364" />
        </svg>
        <div className="stage-enemy-label" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
          ✨ {label || '古代秘寶庫'}
        </div>
      </div>
    );
  }

  if (kind === 'alien_talk') {
    return (
      <div className="stage-encounter-box">
        <svg className="pixel-svg stage-bob" viewBox="0 0 32 32" width={120} height={120}>
          <ellipse cx="16" cy="29" rx="10" ry="2" fill="rgba(0,0,0,0.55)" />
          {/* 黑市神秘外星商人＋貨箱 */}
          <rect x="10" y="5" width="12" height="15" fill="#0d0b12" />
          <rect x="11" y="6" width="10" height="13" fill="#3a2f47" />
          <rect x="12" y="9" width="8" height="5" fill="#0d0b12" />
          <rect x="13" y="11" width="2" height="2" fill="#56d364" />
          <rect x="17" y="11" width="2" height="2" fill="#56d364" />
          {/* 發光走私貨箱 */}
          <rect x="4" y="19" width="24" height="9" fill="#0d0b12" />
          <rect x="5" y="20" width="22" height="7" fill="#4a3a33" />
          <rect x="7" y="21" width="5" height="3" fill="#58a6ff" />
          <rect x="14" y="21" width="5" height="3" fill="#f2c14e" />
          <rect x="21" y="21" width="4" height="3" fill="#56d364" />
        </svg>
        <div className="stage-enemy-label" style={{ borderColor: 'var(--green)', color: '#7ee787' }}>
          🛸 {label || '外星黑市走私客'}
        </div>
      </div>
    );
  }

  if (kind === 'trap') {
    return (
      <div className="stage-encounter-box">
        <svg className="pixel-svg" viewBox="0 0 32 32" width={124} height={124}>
          {/* 雙側雷射柱＋交錯致命紅線 */}
          <rect x="3" y="4" width="5" height="25" fill="#0d0b12" />
          <rect x="4" y="5" width="3" height="23" fill="#586069" />
          <rect x="24" y="4" width="5" height="25" fill="#0d0b12" />
          <rect x="25" y="5" width="3" height="23" fill="#586069" />
          <line x1="7" y1="8" x2="25" y2="24" stroke="#ff3b30" strokeWidth="2" />
          <line x1="7" y1="16" x2="25" y2="10" stroke="#ff7b72" strokeWidth="1.5" />
          <line x1="7" y1="24" x2="25" y2="14" stroke="#ff3b30" strokeWidth="2" />
          <rect x="14" y="14" width="4" height="4" fill="#f2c14e" />
        </svg>
        <div className="stage-enemy-label">⚡ {label || '高壓雷射死廊'}</div>
      </div>
    );
  }

  if (kind === 'leader_call') {
    return (
      <div className="stage-encounter-box">
        <svg className="pixel-svg stage-bob" viewBox="0 0 32 32" width={120} height={120}>
          {/* 全息戰術沙盤 */}
          <rect x="5" y="21" width="22" height="7" fill="#0d0b12" />
          <rect x="6" y="22" width="20" height="5" fill="#3a4556" />
          <polygon points="8,21 24,21 28,7 4,7" fill="rgba(242,193,78,0.25)" />
          <rect x="9" y="10" width="4" height="4" fill="#58a6ff" />
          <rect x="19" y="12" width="4" height="4" fill="#f2c14e" />
          <line x1="13" y1="12" x2="19" y2="14" stroke="#f2c14e" strokeWidth="1.5" />
          <rect x="14" y="5" width="4" height="4" fill="#e5534b" />
        </svg>
        <div className="stage-enemy-label" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
          👑 {label || '戰術全息星圖'}
        </div>
      </div>
    );
  }

  if (kind === 'casualty') {
    return (
      <div className="stage-encounter-box">
        <svg className="pixel-svg" viewBox="0 0 32 32" width={120} height={120}>
          {/* 緊急逃生艙發射與紅光警報 */}
          <rect x="18" y="3" width="8" height="12" fill="#0d0b12" />
          <rect x="19" y="4" width="6" height="10" fill="#c9d1d9" />
          <rect x="20" y="6" width="4" height="3" fill="#58a6ff" />
          <rect x="20" y="15" width="4" height="6" fill="#f2c14e" />
          <rect x="21" y="19" width="2" height="5" fill="#e5534b" />
          <rect x="6" y="23" width="8" height="5" fill="#0d0b12" />
          <rect x="7" y="24" width="6" height="3" fill="#e5534b" />
        </svg>
        <div className="stage-enemy-label">🚨 {label || '緊急危機警報'}</div>
      </div>
    );
  }

  // landing / extraction: 企業重型探險登陸艇
  return (
    <div className="stage-encounter-box">
      <svg className="pixel-svg stage-bob" viewBox="0 0 36 28" width={144} height={112}>
        <ellipse cx="18" cy="26" rx="14" ry="2" fill="rgba(0,0,0,0.55)" />
        <rect x="5" y="6" width="26" height="15" fill="#0d0b12" />
        <rect x="6" y="7" width="24" height="13" fill="#8b949e" />
        <rect x="6" y="7" width="24" height="3" fill="#c9d1d9" />
        <rect x="10" y="10" width="8" height="5" fill="#58a6ff" />
        <rect x="21" y="11" width="6" height="3" fill="#f2c14e" />
        {/* 引擎噴火 */}
        <rect x="8" y="21" width="5" height="4" fill="#f2c14e" />
        <rect x="23" y="21" width="5" height="4" fill="#f2c14e" />
        <rect x="9" y="23" width="3" height="3" fill="#e5534b" />
        <rect x="24" y="23" width="3" height="3" fill="#e5534b" />
      </svg>
      <div className="stage-enemy-label" style={{ borderColor: 'var(--blue)', color: '#79c0ff' }}>
        🚀 {label || '星海探險登陸艇'}
      </div>
    </div>
  );
};

export const ComicStage: React.FC<{
  panel: ComicPanel;
  squad: CrewMember[];
  leaderId: string;
}> = ({ panel, squad, leaderId }) => {
  const aliveSet = new Set(panel.aliveCrewIds ?? squad.map((m) => m.id));
  const hpSnap = panel.hpSnapshot ?? {};
  const spotlightId = panel.spotlightCrewId ?? panel.featuredCrewIds[0];

  return (
    <div className={`layered-stage fx-${panel.stageFx || 'none'}`}>
      {/* Layer 1: 專屬星球的 16:9 純背景（無路人干擾！） */}
      <img
        src={`./art/bg_${panel.sceneTheme}.jpg`}
        alt={panel.chapterTitle}
        className="stage-backdrop"
      />

      {/* 氛圍濾鏡與速度線 */}
      <div className={`stage-mood-overlay mood-${panel.sceneKind}`} />

      {/* Layer 4: 動態射擊雷射光束 / 金光特效 */}
      {panel.stageFx === 'laser_fire' && (
        <svg className="stage-fx-svg" viewBox="0 0 100 50" preserveAspectRatio="none">
          <line x1="36" y1="30" x2="72" y2="24" stroke="#f2c14e" strokeWidth="1.4" strokeDasharray="6 3" className="laser-bolt" />
          <line x1="32" y1="34" x2="74" y2="28" stroke="#58a6ff" strokeWidth="1.1" strokeDasharray="5 4" className="laser-bolt" />
          <circle cx="73" cy="26" r="4.5" fill="#ff7b72" opacity="0.85" />
          <circle cx="73" cy="26" r="2.2" fill="#fff8e6" />
        </svg>
      )}

      {/* Layer 2 & 3: 前後排 2+3 戰術站位（左） vs 動態遭遇目標（右） */}
      <div className="stage-foreground">
        <div className="stage-squad-formation">
          {squad.length > 2 && (
            <div className="stage-squad-col back">
              {squad.slice(2, 5).map((m) => (
                <FullBodyCrewSprite
                  key={m.id}
                  member={m}
                  alive={aliveSet.has(m.id)}
                  isLeader={m.id === leaderId}
                  isSpotlight={m.id === spotlightId}
                  hp={hpSnap[m.id] ?? m.hp}
                />
              ))}
            </div>
          )}
          <div className="stage-squad-col front">
            {squad.slice(0, 2).map((m) => (
              <FullBodyCrewSprite
                key={m.id}
                member={m}
                alive={aliveSet.has(m.id)}
                isLeader={m.id === leaderId}
                isSpotlight={m.id === spotlightId}
                hp={hpSnap[m.id] ?? m.hp}
              />
            ))}
          </div>
        </div>

        <div className="stage-encounter-side">
          <EncounterActorSprite
            theme={panel.sceneTheme}
            kind={panel.sceneKind}
            label={panel.actorLabel}
          />
        </div>
      </div>

      {panel.sfxText && <div className="comic-sfx-burst">{panel.sfxText}</div>}
    </div>
  );
};
