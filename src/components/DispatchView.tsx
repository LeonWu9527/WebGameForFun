import React, { useEffect, useState } from 'react';
import { CREW_CLASSES } from '../data/classes';
import { GEAR_ITEMS } from '../data/gear';
import { EXPEDITION_GOALS, RETREAT_RULES, TACTICAL_STANCES } from '../data/orders';
import { PLANETS } from '../data/planets';
import { getActiveSynergies } from '../data/synergies';
import { TRAITS } from '../data/traits';
import { CREW_RARITY_META, evaluateSquadVsLocation, getEffectiveStats } from '../engine/gameLogic';
import { sfx } from '../engine/sound';
import type {
  ExpeditionGoalId,
  GameState,
  RetreatRuleId,
  TacticalStanceId,
} from '../types/game';
import { PixelPortrait } from './PixelArt';

export interface DispatchPayload {
  planetId: string;
  locationId: string;
  goalId: ExpeditionGoalId;
  stanceId: TacticalStanceId;
  retreatRuleId: RetreatRuleId;
  durationMinutes: number;
  squadIds: string[];
  leaderId: string;
  consumableIds: string[];
}

export const DispatchView: React.FC<{
  state: GameState;
  onDispatch: (payload: DispatchPayload) => void;
}> = ({ state, onDispatch }) => {
  const unlockedPlanets = PLANETS.filter((p) =>
    state.unlockedPlanetIds.includes(p.id)
  );
  const [planetId, setPlanetId] = useState(unlockedPlanets[0]?.id || 'scrap_k9');
  const currentPlanet =
    unlockedPlanets.find((p) => p.id === planetId) || unlockedPlanets[0];

  const [locationId, setLocationId] = useState(currentPlanet.locations[0].id);
  const currentLocation =
    currentPlanet.locations.find((l) => l.id === locationId) ||
    currentPlanet.locations[0];

  const [goalId, setGoalId] = useState<ExpeditionGoalId>('treasure');
  const [stanceId, setStanceId] = useState<TacticalStanceId>('leader_call');
  const [retreatRuleId, setRetreatRuleId] =
    useState<RetreatRuleId>('on_critical');
  const [durationMinutes, setDurationMinutes] = useState(
    currentLocation.recommendedMinutes
  );

  const readyCrew = state.roster.filter((c) => c.status === 'ready');
  const [squadIds, setSquadIds] = useState<string[]>(() =>
    readyCrew.slice(0, 5).map((c) => c.id)
  );
  const [leaderId, setLeaderId] = useState<string>(
    () =>
      readyCrew.find((c) => c.classId === 'sage')?.id ||
      readyCrew[0]?.id ||
      ''
  );
  const [consumableIds, setConsumableIds] = useState<string[]>([]);

  useEffect(() => {
    const loc = currentPlanet.locations[0];
    setLocationId(loc.id);
    setDurationMinutes(loc.recommendedMinutes);
  }, [currentPlanet]);

  useEffect(() => {
    const valid = squadIds.filter((id) => readyCrew.some((c) => c.id === id));
    if (valid.length !== squadIds.length) setSquadIds(valid);
    if (!valid.includes(leaderId)) setLeaderId(valid[0] || '');
  }, [state.roster]);

  const toggleCrew = (id: string) => {
    sfx.click();
    if (squadIds.includes(id)) {
      const next = squadIds.filter((x) => x !== id);
      setSquadIds(next);
      if (leaderId === id) setLeaderId(next[0] || '');
    } else if (squadIds.length < 5) {
      const next = [...squadIds, id];
      setSquadIds(next);
      if (!leaderId) setLeaderId(id);
    }
  };

  const toggleConsumable = (id: string) => {
    if ((state.consumables[id] || 0) <= 0) return;
    sfx.click();
    setConsumableIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedCrewObjs = squadIds
    .map((id) => readyCrew.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const activeSynergies = getActiveSynergies(
    selectedCrewObjs.map((c) => c.classId)
  );

  const leaderObj = readyCrew.find((c) => c.id === leaderId);
  const leaderStats = leaderObj ? getEffectiveStats(leaderObj) : null;
  const isBusy = Boolean(state.activeExpedition);

  const handleLaunch = () => {
    if (isBusy || squadIds.length === 0 || !leaderId) return;
    sfx.launch();
    onDispatch({
      planetId: currentPlanet.id,
      locationId: currentLocation.id,
      goalId,
      stanceId,
      retreatRuleId,
      durationMinutes,
      squadIds,
      leaderId,
      consumableIds,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* STEP 1: 星球與地點 */}
      <section className="px-panel">
        <h2 className="section-title">1. 選擇目標星球與降落地點</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {unlockedPlanets.map((p) => (
            <button
              key={p.id}
              className={`px-btn ${p.id === currentPlanet.id ? 'px-btn-gold' : ''}`}
              onClick={() => {
                sfx.click();
                setPlanetId(p.id);
              }}
            >
              <span className="pixel-font">{p.code}</span> {p.name}
            </button>
          ))}
        </div>
        <div className="muted" style={{ marginBottom: 10 }}>
          {currentPlanet.subtitle}
        </div>
        <div className="grid-2">
          {currentPlanet.locations.map((loc) => (
            <div
              key={loc.id}
              className={`px-card px-card-interactive ${
                loc.id === currentLocation.id ? 'px-card-selected' : ''
              }`}
              onClick={() => {
                sfx.click();
                setLocationId(loc.id);
                setDurationMinutes(loc.recommendedMinutes);
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{loc.name}</strong>
                <span className="pixel-font" style={{ color: 'var(--red)', fontSize: 12 }}>
                  {'☠'.repeat(loc.dangerLevel)}
                </span>
              </div>
              <div className="muted" style={{ marginTop: 4 }}>{loc.description}</div>
              <div className="stat-row">
                <span className="stat-mini">推薦 {loc.recommendedMinutes} 分鐘</span>
                <span className="stat-mini">怪物 {loc.hazards.monster}</span>
                <span className="stat-mini">環境 {loc.hazards.environment}</span>
                <span className="stat-mini">神秘 {loc.hazards.mystery}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* STEP 2: 挑選 5 人小隊、隊長與羈絆 */}
      <section className="px-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            2. 編組五人小隊並指定隊長（已選 {squadIds.length} / 5）
          </h2>
          <span className="muted">白(0-1特) / 藍(2特) / 紫(3特) / 黃金(3+職業最頂特性)</span>
        </div>

        {activeSynergies.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {activeSynergies.map((syn) => (
              <span
                key={syn.id}
                className="tag-chip tag-quirky"
                title={syn.description}
                style={{ padding: '4px 10px', fontSize: 12 }}
              >
                🔥 小隊羈絆【{syn.name}】：{syn.bonusText}
              </span>
            ))}
          </div>
        )}

        {readyCrew.length === 0 ? (
          <div className="px-card" style={{ borderColor: 'var(--red)' }}>
            目前沒有可用隊員！請先前往「隊員與招募」補充戰力。
          </div>
        ) : (
          <div className="grid-crew">
            {readyCrew.map((m) => {
              const selected = squadIds.includes(m.id);
              const isLeader = leaderId === m.id;
              const cls = CREW_CLASSES[m.classId];
              const rarMeta = CREW_RARITY_META[m.rarity];
              const eff = getEffectiveStats(m);
              return (
                <div
                  key={m.id}
                  className={`px-card px-card-interactive rarity-${m.rarity} ${selected ? 'px-card-selected' : ''}`}
                  onClick={() => toggleCrew(m.id)}
                >
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <PixelPortrait classId={m.classId} seed={m.portrait} size={46} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        <strong style={{ fontSize: 13 }}>
                          {isLeader ? '👑 ' : ''}{m.name}
                        </strong>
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

                  {selected && (
                    <div style={{ marginTop: 8, textAlign: 'right' }}>
                      <button
                        className={`px-btn px-btn-sm ${isLeader ? 'px-btn-gold' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          sfx.click();
                          setLeaderId(m.id);
                        }}
                      >
                        {isLeader ? '👑 目前隊長' : '設為隊長'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* STEP 3 & 4 */}
      <div className="grid-2">
        <section className="px-panel">
          <h2 className="section-title">3. 任務目標與作業時長</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            {EXPEDITION_GOALS.map((g) => (
              <div
                key={g.id}
                className={`px-card px-card-interactive ${goalId === g.id ? 'px-card-selected' : ''}`}
                onClick={() => {
                  sfx.click();
                  setGoalId(g.id);
                }}
              >
                <strong style={{ fontSize: 13 }}>{g.name}</strong>
                <div className="muted" style={{ fontSize: 11, marginTop: 3 }}>
                  {g.description}
                </div>
              </div>
            ))}
          </div>

          <div className="px-card" style={{ background: '#191622' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>預計作業時間：{durationMinutes} 分鐘</strong>
              <span className="tag-chip tag-quirky">
                系統推薦：{currentLocation.recommendedMinutes} 分鐘
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              style={{ width: '100%', margin: '10px 0', accentColor: 'var(--gold)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }} className="muted">
              <span>5m 短程快刷</span>
              <span>時間越長漫畫幕數越多、掉落越肥</span>
              <span>60m 終極長征</span>
            </div>
          </div>
        </section>

        <section className="px-panel">
          <h2 className="section-title">4. 出發前下達戰術指令與補給</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
            {TACTICAL_STANCES.map((s) => (
              <div
                key={s.id}
                className={`px-card px-card-interactive ${stanceId === s.id ? 'px-card-selected' : ''}`}
                onClick={() => {
                  sfx.click();
                  setStanceId(s.id);
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 13 }}>{s.name}</strong>
                  <span className="tag-chip tag-quirky">{s.badge}</span>
                </div>
                <div className="muted" style={{ fontSize: 11, marginTop: 3 }}>
                  {s.description}
                </div>
                {s.id === 'leader_call' && stanceId === 'leader_call' && leaderObj && leaderStats && (
                  <div style={{ fontSize: 11, color: 'var(--gold)', marginTop: 5 }}>
                    ▶ 目前隊長【{leaderObj.name}】：智謀 {leaderStats.intellect} ＋ 領導 {leaderStats.leadership} ＝ 臨場判斷力 {leaderStats.intellect + leaderStats.leadership}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>撤退底線：</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {RETREAT_RULES.map((r) => (
                <button
                  key={r.id}
                  className={`px-btn px-btn-sm ${retreatRuleId === r.id ? 'px-btn-gold' : ''}`}
                  title={r.description}
                  onClick={() => {
                    sfx.click();
                    setRetreatRuleId(r.id);
                  }}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>隨行一次性補給：</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {['nano_medkit', 'escape_pod', 'loot_scanner'].map((cid) => {
                const item = GEAR_ITEMS[cid];
                const qty = state.consumables[cid] || 0;
                const active = consumableIds.includes(cid);
                return (
                  <button
                    key={cid}
                    className={`px-btn px-btn-sm ${active ? 'px-btn-green' : ''}`}
                    disabled={qty <= 0}
                    title={item.description}
                    onClick={() => toggleConsumable(cid)}
                  >
                    {active ? '✓ ' : ''}{item.name.replace('（消耗）', '')} (庫存 {qty})
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {(() => {
        const intel = evaluateSquadVsLocation(selectedCrewObjs, currentLocation);
        const badgeStyle = (g: '壓制' | '均勢' | '高危') =>
          g === '壓制' ? 'tag-good' : g === '均勢' ? 'tag-quirky' : 'tag-risk';
        return (
          <div className="px-panel" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <strong>
                準備出發：{currentPlanet.name}・{currentLocation.name}（{durationMinutes} 分鐘）
              </strong>
              <div className="muted" style={{ marginTop: 2 }}>
                ☠ 區域頭目威脅：<strong>{intel.bossName}</strong> ｜ 小隊 {squadIds.length} 人 ｜ 領隊：{leaderObj?.name || '未指定'}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                <span className={`tag-chip ${badgeStyle(intel.combatGrade)}`}>
                  怪物對抗：{intel.combatGrade}
                </span>
                <span className={`tag-chip ${badgeStyle(intel.envGrade)}`}>
                  環境生存：{intel.envGrade}
                </span>
                <span className={`tag-chip ${badgeStyle(intel.techGrade)}`}>
                  機關破解：{intel.techGrade}
                </span>
              </div>
            </div>
            <button
              className="px-btn px-btn-gold"
              style={{ padding: '12px 26px', fontSize: 15 }}
              disabled={isBusy || squadIds.length === 0 || !leaderId}
              onClick={handleLaunch}
            >
              {isBusy ? '已有小隊出勤中…' : '🚀 下達指令，發射探險艇！'}
            </button>
          </div>
        );
      })()}
    </div>
  );
};
