import React from 'react';
import { CREW_CLASSES } from '../data/classes';
import { GEAR_ITEMS } from '../data/gear';
import { TRAITS } from '../data/traits';
import { CREW_RARITY_META, getEffectiveStats } from '../engine/gameLogic';
import { sfx } from '../engine/sound';
import type { GameState } from '../types/game';
import { PixelPortrait } from './PixelArt';

export const RecruitView: React.FC<{
  state: GameState;
  onHire: (crewId: string) => void;
  onRefreshPool: (elite: boolean) => void;
  onHealCrew: (crewId: string) => void;
  onEquipGear: (crewId: string, gearId: string | null) => void;
  onDismiss: (crewId: string) => void;
  onCloudRevive: (crewId: string) => void;
}> = ({
  state,
  onHire,
  onRefreshPool,
  onHealCrew,
  onEquipGear,
  onDismiss,
  onCloudRevive,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 公司現役隊員 */}
      <section className="px-panel">
        <h2 className="section-title">
          🏢 公司現役隊員（{state.roster.length} 人）
        </h2>
        <div className="grid-crew">
          {state.roster.map((m) => {
            const cls = CREW_CLASSES[m.classId];
            const rarMeta = CREW_RARITY_META[m.rarity];
            const eff = getEffectiveStats(m);
            const healCost = Math.max(0, Math.round((m.maxHp - m.hp) * 0.8));
            const isBusy = m.status === 'on_mission';
            return (
              <div key={m.id} className={`px-card rarity-${m.rarity}`}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <PixelPortrait classId={m.classId} seed={m.portrait} size={48} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{m.name}</strong>
                      <span
                        className="tag-chip"
                        style={{ color: rarMeta.color, borderColor: rarMeta.color }}
                      >
                        {rarMeta.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: cls.accentColor, fontWeight: 700 }}>
                      {cls.name} · LV.{m.level}
                    </div>
                    <div className="muted" style={{ fontSize: 11 }}>
                      HP {m.hp}/{m.maxHp} ｜ 職業特徵：{cls.signatureSkill.name}
                    </div>
                    <div className="hp-bar">
                      <div
                        className={`hp-bar-fill ${m.hp < 40 ? 'low' : ''}`}
                        style={{ width: `${Math.round((m.hp / m.maxHp) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="stat-row">
                  <span className="stat-mini">武{eff.combat}</span>
                  <span className="stat-mini">智{eff.intellect}</span>
                  <span className="stat-mini">體{eff.agility}</span>
                  <span className="stat-mini">生{eff.survival}</span>
                  <span className="stat-mini">領{eff.leadership}</span>
                  <span className="stat-mini">運{eff.luck}</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                  {m.goldTraitUnlocked && (
                    <span
                      className="tag-chip tag-gold-exclusive"
                      title={cls.goldExclusiveTrait.description}
                    >
                      ★ {cls.goldExclusiveTrait.name}
                    </span>
                  )}
                  {m.traits.map((tid) => {
                    const t = TRAITS[tid];
                    if (!t) return null;
                    return (
                      <span key={tid} className={`tag-chip tag-${t.kind}`} title={t.description}>
                        {t.name}
                      </span>
                    );
                  })}
                </div>

                <div style={{ marginTop: 8 }}>
                  <select
                    disabled={isBusy}
                    value={m.gearId || ''}
                    onChange={(e) => {
                      sfx.click();
                      onEquipGear(m.id, e.target.value || null);
                    }}
                    style={{
                      width: '100%',
                      padding: '4px 6px',
                      background: '#17141d',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-stone)',
                      fontSize: 12,
                    }}
                  >
                    <option value="">（無永久裝備）</option>
                    {m.gearId && GEAR_ITEMS[m.gearId] && (
                      <option value={m.gearId}>
                        [已裝備] {GEAR_ITEMS[m.gearId].name}
                      </option>
                    )}
                    {state.ownedGearIds.map((gid, idx) => (
                      <option key={`${gid}_${idx}`} value={gid}>
                        倉庫：{GEAR_ITEMS[gid]?.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginTop: 8 }}>
                  {healCost > 0 ? (
                    <button
                      className="px-btn px-btn-sm px-btn-green"
                      disabled={isBusy || state.credits < healCost}
                      onClick={() => {
                        sfx.click();
                        onHealCrew(m.id);
                      }}
                    >
                      治療 (${healCost})
                    </button>
                  ) : (
                    <span className="muted" style={{ fontSize: 11, alignSelf: 'center' }}>
                      {isBusy ? '🚀 出勤中' : '✓ 滿血待命'}
                    </span>
                  )}
                  <button
                    className="px-btn px-btn-sm"
                    disabled={isBusy || state.roster.length <= 1}
                    onClick={() => {
                      sfx.click();
                      onDismiss(m.id);
                    }}
                  >
                    資遣
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 星際人才招募市場（白/藍/紫/黃金卡） */}
      <section className="px-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <div>
            <h2 className="section-title" style={{ margin: 0 }}>
              🛸 星際獵人頭市場（10 大職業・四階稀有度）
            </h2>
            <div className="muted">
              白卡(0~1特) ／ 藍卡(2特) ／ 紫卡(3特) ／ 🟨 黃金卡(3特 + 該職業最頂專屬黃金特性！)
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="px-btn px-btn-sm"
              disabled={state.credits < 40}
              onClick={() => {
                sfx.click();
                onRefreshPool(false);
              }}
            >
              🔄 一般刷新 ($40)
            </button>
            <button
              className="px-btn px-btn-sm px-btn-gold"
              disabled={state.credits < 180}
              onClick={() => {
                sfx.loot();
                onRefreshPool(true);
              }}
              title="保證至少出現 1 位紫卡或黃金卡菁英！"
            >
              ✨ 菁英獵頭保底紫/金 ($180)
            </button>
          </div>
        </div>

        <div className="grid-crew">
          {state.recruitPool.map((c) => {
            const cls = CREW_CLASSES[c.classId];
            const rarMeta = CREW_RARITY_META[c.rarity];
            const eff = getEffectiveStats(c);
            return (
              <div key={c.id} className={`px-card rarity-${c.rarity}`}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <PixelPortrait classId={c.classId} seed={c.portrait} size={46} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{c.name}</strong>
                      <span
                        className="tag-chip"
                        style={{ color: rarMeta.color, borderColor: rarMeta.color }}
                      >
                        {rarMeta.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: cls.accentColor, fontWeight: 700 }}>
                      {cls.name}
                    </div>
                    <div className="muted" style={{ fontSize: 11 }}>{c.nickname}</div>
                  </div>
                </div>
                <div className="muted" style={{ fontSize: 11, marginTop: 6 }}>
                  基礎特徵【{cls.signatureSkill.name}】：{cls.signatureSkill.description}
                </div>
                {c.goldTraitUnlocked && (
                  <div
                    style={{
                      marginTop: 6,
                      padding: '5px 7px',
                      background: '#33260f',
                      border: '1px solid var(--gold)',
                      fontSize: 11,
                      color: 'var(--gold)',
                    }}
                  >
                    <strong>★ 黃金最頂特性【{cls.goldExclusiveTrait.name}】</strong>
                    <div style={{ color: '#efe9dc', marginTop: 2 }}>
                      {cls.goldExclusiveTrait.description}
                    </div>
                  </div>
                )}
                <div className="stat-row">
                  <span className="stat-mini">武{eff.combat}</span>
                  <span className="stat-mini">智{eff.intellect}</span>
                  <span className="stat-mini">體{eff.agility}</span>
                  <span className="stat-mini">生{eff.survival}</span>
                  <span className="stat-mini">領{eff.leadership}</span>
                  <span className="stat-mini">運{eff.luck}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                  {c.traits.length === 0 && <span className="muted">（無通用特性）</span>}
                  {c.traits.map((tid) => {
                    const t = TRAITS[tid];
                    if (!t) return null;
                    return (
                      <span key={tid} className={`tag-chip tag-${t.kind}`} title={t.description}>
                        {t.name}
                      </span>
                    );
                  })}
                </div>
                <div style={{ marginTop: 10 }}>
                  <button
                    className={`px-btn ${c.rarity === 'gold' ? 'px-btn-gold' : ''}`}
                    style={{ width: '100%' }}
                    disabled={state.credits < c.hireCost}
                    onClick={() => {
                      sfx.loot();
                      onHire(c.id);
                    }}
                  >
                    簽約錄用 (${c.hireCost})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 英靈紀念牆（含黃金 AI 機器人雲端復活！） */}
      <section className="px-panel">
        <h2 className="section-title">
          🕯️ 公司英靈紀念牆（陣亡／深空失蹤：{state.memorial.length} 人）
        </h2>
        {state.memorial.length === 0 ? (
          <div className="muted">
            目前零工傷死亡紀錄！希望老闆繼續保持（或幫大家多買幾個緊急彈射艙）。
          </div>
        ) : (
          <div className="grid-crew">
            {state.memorial.map((m) => {
              const canRevive = m.classId === 'ai_bot' && m.goldTraitUnlocked;
              return (
                <div
                  key={m.id}
                  className="px-card"
                  style={{ borderColor: '#5c282c', background: '#21161a' }}
                >
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div style={{ filter: 'grayscale(85%)' }}>
                      <PixelPortrait classId={m.classId} seed={m.portrait} size={42} />
                    </div>
                    <div>
                      <strong>{m.name}</strong>{' '}
                      <span className="tag-chip tag-risk">
                        {m.status === 'kia' ? '英勇陣亡' : '深空失蹤'}
                      </span>
                      <div className="muted" style={{ fontSize: 11 }}>
                        {CREW_CLASSES[m.classId].name} · LV.{m.level} · {m.fallenPlanet}
                      </div>
                    </div>
                  </div>
                  <div className="muted" style={{ fontSize: 11, marginTop: 6, fontStyle: 'italic' }}>
                    {m.epitaph}
                  </div>
                  {canRevive && (
                    <button
                      className="px-btn px-btn-sm px-btn-gold"
                      style={{ marginTop: 8, width: '100%' }}
                      onClick={() => {
                        sfx.loot();
                        onCloudRevive(m.id);
                      }}
                    >
                      ☁️ 黃金特性：免費雲端重鑄復活！
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
