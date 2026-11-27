import React, { useEffect, useState } from 'react';
import { BossKeyOverlay } from './components/BossKeyOverlay';
import { ComicReader } from './components/ComicReader';
import { DispatchView, type DispatchPayload } from './components/DispatchView';
import { RecruitView } from './components/RecruitView';
import { CodexView, ShopView } from './components/ShopAndCodexView';
import { CONTRACTS } from './data/contracts';
import { GEAR_ITEMS } from './data/gear';
import { PLANETS } from './data/planets';
import {
  createInitialGameState,
  generateCrewMember,
  generateRecruitPool,
  loadGameState,
  saveGameState,
  simulateExpedition,
} from './engine/gameLogic';
import { sfx } from './engine/sound';
import type { ActiveExpedition, ExpeditionReport, GameState } from './types/game';

type TabId = 'dispatch' | 'crew' | 'shop' | 'codex';

function formatRemaining(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function App() {
  const [state, setState] = useState<GameState>(() => {
    const loaded = loadGameState();
    sfx.enabled = loaded.soundEnabled;
    return loaded;
  });
  const [tab, setTab] = useState<TabId>('dispatch');
  const [bossMode, setBossMode] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [openReport, setOpenReport] = useState<ExpeditionReport | null>(null);

  // 自動寫入 LocalStorage
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  // 每秒更新倒數計時器
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Esc 一鍵切換「老闆模式（電商 SKU 後台偽裝）」
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBossMode((b) => !b);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const active = state.activeExpedition;
  const remainingMs = active ? Math.max(0, active.endsAt - now) : 0;
  const isMissionReady = Boolean(active && remainingMs === 0);
  const progressPct = active
    ? Math.min(
        100,
        Math.max(
          0,
          ((now - active.startedAt) / Math.max(1, active.endsAt - active.startedAt)) *
            100
        )
      )
    : 0;

  const handleDispatch = (payload: DispatchPayload) => {
    const startedAt = Date.now();
    const endsAt = startedAt + payload.durationMinutes * 60 * 1000;
    const exp: ActiveExpedition = {
      id: `exp_${Date.now().toString(36)}`,
      ...payload,
      startedAt,
      endsAt,
      seed: Math.floor(Math.random() * 1e9),
    };

    setState((prev) => {
      const nextConsumables = { ...prev.consumables };
      for (const cid of payload.consumableIds) {
        if ((nextConsumables[cid] || 0) > 0) {
          nextConsumables[cid] -= 1;
        }
      }
      return {
        ...prev,
        consumables: nextConsumables,
        roster: prev.roster.map((m) =>
          payload.squadIds.includes(m.id) ? { ...m, status: 'on_mission' } : m
        ),
        activeExpedition: exp,
      };
    });
  };

  // 即刻完成（方便上班偷閒急著測試或連刷！）
  const handleFastForward = () => {
    if (!state.activeExpedition) return;
    sfx.loot();
    setState((prev) =>
      prev.activeExpedition
        ? {
            ...prev,
            activeExpedition: {
              ...prev.activeExpedition,
              endsAt: Date.now(),
            },
          }
        : prev
    );
    setNow(Date.now());
  };

  // 結算並開啟條漫閱讀器
  const handleClaimExpedition = () => {
    if (!state.activeExpedition) return;
    const report = simulateExpedition(state.activeExpedition, state);
    sfx.panelFlip();

    setState((prev) => {
      const casualtyIds = new Set(report.casualties.map((c) => c.crewId));
      const newMemorial = [...prev.memorial];
      const nextRoster = prev.roster
        .map((m) => {
          if (!report.squadSnapshot.some((s) => s.id === m.id)) return m;
          if (casualtyIds.has(m.id)) {
            const info = report.casualties.find((c) => c.crewId === m.id)!;
            newMemorial.unshift({
              ...m,
              hp: 0,
              status: info.status,
              epitaph: info.epitaph,
              fallenPlanet: `${report.planetName}・${report.locationName}`,
            });
            return null;
          }
          const dmg = report.survivorDamage[m.id] || 0;
          const nextHp = Math.max(5, m.hp - dmg);
          const nextXp = m.xp + report.xpPerSurvivor;
          const levelUps = Math.floor(nextXp / 100);
          return {
            ...m,
            hp: nextHp,
            level: m.level + levelUps,
            xp: nextXp % 100,
            missionsCompleted: m.missionsCompleted + 1,
            status: 'ready' as const,
          };
        })
        .filter((m): m is NonNullable<typeof m> => m !== null);

      const nextCodex = { ...prev.codex };
      for (const item of report.lootFound) {
        nextCodex[item.id] = (nextCodex[item.id] || 0) + 1;
      }

      return {
        ...prev,
        credits: prev.credits + report.creditsEarned,
        roster: nextRoster,
        memorial: newMemorial,
        codex: nextCodex,
        activeExpedition: null,
        history: [report, ...prev.history].slice(0, 20),
        totalMissions: prev.totalMissions + 1,
      };
    });

    setOpenReport(report);
  };

  const handleHire = (crewId: string) => {
    setState((prev) => {
      const target = prev.recruitPool.find((c) => c.id === crewId);
      if (!target || prev.credits < target.hireCost) return prev;
      return {
        ...prev,
        credits: prev.credits - target.hireCost,
        roster: [...prev.roster, target],
        recruitPool: [
          ...prev.recruitPool.filter((c) => c.id !== crewId),
          generateCrewMember(),
        ],
      };
    });
  };

  const handleRefreshPool = (elite: boolean) => {
    const cost = elite ? 180 : 40;
    setState((prev) => {
      if (prev.credits < cost) return prev;
      return {
        ...prev,
        credits: prev.credits - cost,
        recruitPool: generateRecruitPool(elite),
      };
    });
  };

  const handleCloudRevive = (crewId: string) => {
    setState((prev) => {
      const target = prev.memorial.find((m) => m.id === crewId);
      if (!target) return prev;
      return {
        ...prev,
        memorial: prev.memorial.filter((m) => m.id !== crewId),
        roster: [
          ...prev.roster,
          { ...target, hp: target.maxHp, status: 'ready', epitaph: undefined },
        ],
      };
    });
  };

  const handleHealCrew = (crewId: string) => {
    setState((prev) => {
      const m = prev.roster.find((c) => c.id === crewId);
      if (!m) return prev;
      const cost = Math.max(0, Math.round((m.maxHp - m.hp) * 0.8));
      if (prev.credits < cost) return prev;
      return {
        ...prev,
        credits: prev.credits - cost,
        roster: prev.roster.map((c) => (c.id === crewId ? { ...c, hp: c.maxHp } : c)),
      };
    });
  };

  const handleEquipGear = (crewId: string, newGearId: string | null) => {
    setState((prev) => {
      const m = prev.roster.find((c) => c.id === crewId);
      if (!m) return prev;
      const warehouse = [...prev.ownedGearIds];
      if (m.gearId) warehouse.push(m.gearId);
      if (newGearId) {
        const idx = warehouse.indexOf(newGearId);
        if (idx === -1) return prev;
        warehouse.splice(idx, 1);
      }
      return {
        ...prev,
        ownedGearIds: warehouse,
        roster: prev.roster.map((c) =>
          c.id === crewId ? { ...c, gearId: newGearId } : c
        ),
      };
    });
  };

  const handleDismiss = (crewId: string) => {
    setState((prev) => {
      const m = prev.roster.find((c) => c.id === crewId);
      if (!m || prev.roster.length <= 1) return prev;
      const warehouse = m.gearId ? [...prev.ownedGearIds, m.gearId] : prev.ownedGearIds;
      return {
        ...prev,
        ownedGearIds: warehouse,
        roster: prev.roster.filter((c) => c.id !== crewId),
      };
    });
  };

  const handleBuyGear = (gearId: string) => {
    const item = GEAR_ITEMS[gearId];
    if (!item) return;
    setState((prev) => {
      if (prev.credits < item.cost) return prev;
      if (item.kind === 'consumable') {
        return {
          ...prev,
          credits: prev.credits - item.cost,
          consumables: {
            ...prev.consumables,
            [gearId]: (prev.consumables[gearId] || 0) + 1,
          },
        };
      }
      return {
        ...prev,
        credits: prev.credits - item.cost,
        ownedGearIds: [...prev.ownedGearIds, gearId],
      };
    });
  };

  const handleUnlockPlanet = (planetId: string) => {
    const p = PLANETS.find((x) => x.id === planetId);
    if (!p) return;
    setState((prev) => {
      if (prev.credits < p.unlockCost || prev.unlockedPlanetIds.includes(planetId)) {
        return prev;
      }
      return {
        ...prev,
        credits: prev.credits - p.unlockCost,
        unlockedPlanetIds: [...prev.unlockedPlanetIds, planetId],
      };
    });
  };

  const toggleSound = () => {
    const next = !state.soundEnabled;
    sfx.enabled = next;
    if (next) sfx.click();
    setState((prev) => ({ ...prev, soundEnabled: next }));
  };

  const handleClaimContract = (contractId: string, reward: number) => {
    sfx.loot();
    setState((prev) => {
      const claimed = prev.claimedContractIds || [];
      if (claimed.includes(contractId)) return prev;
      return {
        ...prev,
        credits: prev.credits + reward,
        claimedContractIds: [...claimed, contractId],
      };
    });
  };

  if (bossMode) {
    return <BossKeyOverlay onClose={() => setBossMode(false)} />;
  }

  const claimableContracts = CONTRACTS.filter(
    (c) => !(state.claimedContractIds || []).includes(c.id) && c.check(state)
  );

  const activePlanet = active
    ? PLANETS.find((p) => p.id === active.planetId)
    : null;
  const activeLoc = activePlanet?.locations.find(
    (l) => l.id === active?.locationId
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <div className="brand-logo">SV</div>
          <div>
            <h1 className="brand-title">星海開發局 STARVENTURE CORP.</h1>
            <div className="brand-sub">
              宇宙探險外包總部 ｜ 現役 {state.roster.length} 人 ｜ 已完成 {state.totalMissions} 趟任務
            </div>
          </div>
        </div>

        <div className="topbar-right">
          <div className="credit-pill">$ {state.credits.toLocaleString()}</div>
          <button
            className="px-btn px-btn-sm"
            onClick={toggleSound}
            title="切換 8-bit 復古音效（預設靜音）"
          >
            {state.soundEnabled ? '🔊 音效開' : '🔇 靜音'}
          </button>
          <button
            className="px-btn px-btn-sm"
            onClick={() => setBossMode(true)}
            title="按 Esc 可一鍵偽裝成電商 SKU 上架進度表"
          >
            🕵️ 老闆鍵 (Esc)
          </button>
        </div>
      </header>

      {claimableContracts.length > 0 && (
        <div className="px-panel" style={{ borderColor: 'var(--gold)', background: '#2e2516', marginBottom: 14, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <strong style={{ color: 'var(--gold)' }}>
              📋 企業合約達成！【{claimableContracts[0].title}】
            </strong>
            <div className="muted">{claimableContracts[0].description}</div>
          </div>
          <button
            className="px-btn px-btn-gold"
            onClick={() =>
              handleClaimContract(
                claimableContracts[0].id,
                claimableContracts[0].rewardCredits
              )
            }
          >
            領取合約獎金 +${claimableContracts[0].rewardCredits}
          </button>
        </div>
      )}

      {/* 進行中／可開獎的探險任務橫幅 */}
      {active && activePlanet && activeLoc && (
        <div className={`mission-bar ${isMissionReady ? 'ready' : ''}`}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="pixel-font" style={{ color: isMissionReady ? 'var(--green)' : 'var(--gold)', fontSize: 12 }}>
                {isMissionReady ? '● MISSION COMPLETE!' : '▶ EXPEDITION IN PROGRESS'}
              </span>
              <strong>
                {activePlanet.name}・{activeLoc.name}（{active.durationMinutes}m）
              </strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isMissionReady ? (
              <button
                className="px-btn px-btn-green"
                onClick={handleClaimExpedition}
              >
                📖 開啟探險條漫與戰果！
              </button>
            ) : (
              <>
                <span className="pixel-font" style={{ fontSize: 15, color: 'var(--gold)' }}>
                  {formatRemaining(remainingMs)}
                </span>
                <button
                  className="px-btn px-btn-sm"
                  onClick={handleFastForward}
                  title="測試／摸魚急件：直接完成倒數立刻看條漫"
                >
                  ⚡ 急件加速
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <nav className="nav-tabs" aria-label="主要功能選單">
        <button
          className={`nav-tab ${tab === 'dispatch' ? 'active' : ''}`}
          onClick={() => {
            sfx.click();
            setTab('dispatch');
          }}
        >
          🚀 任務派遣
        </button>
        <button
          className={`nav-tab ${tab === 'crew' ? 'active' : ''}`}
          onClick={() => {
            sfx.click();
            setTab('crew');
          }}
        >
          👥 隊員與招募 ({state.roster.length})
        </button>
        <button
          className={`nav-tab ${tab === 'shop' ? 'active' : ''}`}
          onClick={() => {
            sfx.click();
            setTab('shop');
          }}
        >
          🛒 商店與星圖
        </button>
        <button
          className={`nav-tab ${tab === 'codex' ? 'active' : ''}`}
          onClick={() => {
            sfx.click();
            setTab('codex');
          }}
        >
          🏆 寶物圖鑑與存檔
        </button>
      </nav>

      <main>
        {tab === 'dispatch' && (
          <DispatchView state={state} onDispatch={handleDispatch} />
        )}
        {tab === 'crew' && (
          <RecruitView
            state={state}
            onHire={handleHire}
            onRefreshPool={handleRefreshPool}
            onHealCrew={handleHealCrew}
            onEquipGear={handleEquipGear}
            onDismiss={handleDismiss}
            onCloudRevive={handleCloudRevive}
          />
        )}
        {tab === 'shop' && (
          <ShopView
            state={state}
            onBuyGear={handleBuyGear}
            onUnlockPlanet={handleUnlockPlanet}
          />
        )}
        {tab === 'codex' && (
          <CodexView
            state={state}
            onOpenReport={(rep) => setOpenReport(rep)}
            onImportState={(next) => setState(next)}
            onResetGame={() => setState(createInitialGameState())}
          />
        )}
      </main>

      {openReport && (
        <ComicReader report={openReport} onClose={() => setOpenReport(null)} />
      )}
    </div>
  );
}

export default App;
