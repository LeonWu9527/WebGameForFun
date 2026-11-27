import React, { useState } from 'react';
import { GEAR_LIST } from '../data/gear';
import { PLANETS } from '../data/planets';
import { TREASURE_LIST } from '../data/treasures';
import { exportSaveCode, importSaveCode } from '../engine/gameLogic';
import { sfx } from '../engine/sound';
import type { ExpeditionReport, GameState, Rarity } from '../types/game';
import { PixelItemIcon } from './PixelArt';

const RARITY_COLOR: Record<Rarity, string> = {
  common: '#a69eb3',
  rare: '#58a6ff',
  epic: '#d99b52',
  legendary: '#f2c14e',
};

export const ShopView: React.FC<{
  state: GameState;
  onBuyGear: (gearId: string) => void;
  onUnlockPlanet: (planetId: string) => void;
}> = ({ state, onBuyGear, onUnlockPlanet }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 解鎖新星球航線 */}
      <section className="px-panel">
        <h2 className="section-title">🪐 星圖航權解鎖</h2>
        <div className="grid-3">
          {PLANETS.map((p) => {
            const unlocked = state.unlockedPlanetIds.includes(p.id);
            return (
              <div key={p.id} className="px-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{p.name}</strong>
                  <span className="pixel-font muted" style={{ fontSize: 11 }}>{p.code}</span>
                </div>
                <div className="muted" style={{ fontSize: 12, margin: '6px 0 10px' }}>
                  {p.subtitle}
                </div>
                {unlocked ? (
                  <span className="tag-chip tag-good">✓ 已取得開發執照</span>
                ) : (
                  <button
                    className="px-btn px-btn-gold"
                    style={{ width: '100%' }}
                    disabled={state.credits < p.unlockCost}
                    onClick={() => {
                      sfx.loot();
                      onUnlockPlanet(p.id);
                    }}
                  >
                    購買航權 (${p.unlockCost.toLocaleString()})
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 裝備與補給軍火庫 */}
      <section className="px-panel">
        <h2 className="section-title">🧰 軍火與探險補給商店</h2>
        <div className="grid-3">
          {GEAR_LIST.map((g) => {
            const qty =
              g.kind === 'consumable'
                ? state.consumables[g.id] || 0
                : state.ownedGearIds.filter((id) => id === g.id).length;
            return (
              <div key={g.id} className="px-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong style={{ color: g.iconColor }}>{g.name}</strong>
                    <span className="tag-chip">
                      {g.kind === 'consumable' ? `庫存 ${qty}` : `倉儲 ${qty}`}
                    </span>
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                    {g.description}
                  </div>
                </div>
                <button
                  className="px-btn px-btn-gold"
                  disabled={state.credits < g.cost}
                  onClick={() => {
                    sfx.click();
                    onBuyGear(g.id);
                  }}
                >
                  購買 (${g.cost})
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const CodexView: React.FC<{
  state: GameState;
  onOpenReport: (report: ExpeditionReport) => void;
  onImportState: (next: GameState) => void;
  onResetGame: () => void;
}> = ({ state, onOpenReport, onImportState, onResetGame }) => {
  const [saveText, setSaveText] = useState('');
  const [saveMsg, setSaveMsg] = useState('');

  const discoveredCount = TREASURE_LIST.filter((t) => (state.codex[t.id] || 0) > 0).length;

  const handleExport = () => {
    const code = exportSaveCode(state);
    setSaveText(code);
    navigator.clipboard?.writeText(code).catch(() => {});
    setSaveMsg('已產生並複製存檔碼！帶回家貼上就能無縫續玩。');
  };

  const handleImport = () => {
    const parsed = importSaveCode(saveText);
    if (!parsed) {
      setSaveMsg('存檔碼格式不正確，請確認有完整複製喔！');
      return;
    }
    onImportState(parsed);
    setSaveMsg('存檔匯入成功！');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 稀有寶物圖鑑 */}
      <section className="px-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            🏆 稀有寶物標本館（已收集 {discoveredCount} / {TREASURE_LIST.length}）
          </h2>
          <span className="pixel-font" style={{ color: 'var(--gold)', fontSize: 12 }}>
            {Math.round((discoveredCount / TREASURE_LIST.length) * 100)}% COMPLETE
          </span>
        </div>
        <div className="grid-3">
          {TREASURE_LIST.map((item) => {
            const count = state.codex[item.id] || 0;
            const found = count > 0;
            return (
              <div
                key={item.id}
                className="px-card"
                style={{
                  opacity: found ? 1 : 0.45,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                }}
              >
                <div style={{ filter: found ? 'none' : 'brightness(0)' }}>
                  <PixelItemIcon
                    iconType={item.iconType}
                    color={item.iconColor}
                    size={34}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
                    <strong style={{ fontSize: 13, color: found ? RARITY_COLOR[item.rarity] : 'var(--text-muted)' }}>
                      {found ? item.name : '？？？未知珍品'}
                    </strong>
                    {found && <span className="pixel-font muted" style={{ fontSize: 11 }}>x{count}</span>}
                  </div>
                  <div className="muted" style={{ fontSize: 11, marginTop: 3 }}>
                    {found ? item.lore : '派遣小隊深入宇宙各地即可發掘。'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 歷史條漫檔案庫 */}
      <section className="px-panel">
        <h2 className="section-title">📚 過往探險條漫檔案（最近 {state.history.length} 趟）</h2>
        {state.history.length === 0 ? (
          <div className="muted">尚無已完成的探險紀錄，快派第一支五人小隊出發吧！</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {state.history.map((rep) => (
              <div
                key={rep.id}
                className="px-card"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}
              >
                <div>
                  <strong>
                    {rep.planetName}・{rep.locationName}（{rep.durationMinutes}m）
                  </strong>
                  <div className="muted">
                    隊長：{rep.leaderName} ｜ 入帳 ${rep.creditsEarned.toLocaleString()} ｜ 戰利品 {rep.lootFound.length} 件
                    {rep.casualties.length > 0 ? ` ｜ 🕯️ 減員 ${rep.casualties.length} 人` : ''}
                  </div>
                </div>
                <button
                  className="px-btn px-btn-sm px-btn-gold"
                  onClick={() => {
                    sfx.panelFlip();
                    onOpenReport(rep);
                  }}
                >
                  📖 重看條漫
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 存檔碼匯出／匯入（公司與家裡無縫接軌） */}
      <section className="px-panel">
        <h2 className="section-title">💾 存檔碼同步（公司 ⇄ 家裡無縫接軌）</h2>
        <div className="muted" style={{ marginBottom: 8 }}>
          遊戲自動存於瀏覽器 LocalStorage。按「匯出存檔碼」可複製字串貼到別台電腦還原進度。
        </div>
        <textarea
          rows={3}
          value={saveText}
          onChange={(e) => setSaveText(e.target.value)}
          placeholder="在此貼上存檔碼，或點擊下方按鈕匯出..."
          style={{
            width: '100%',
            background: '#141219',
            color: 'var(--text-main)',
            border: '2px solid var(--border-ink)',
            padding: 8,
            fontFamily: 'monospace',
            fontSize: 12,
          }}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8, alignItems: 'center' }}>
          <button className="px-btn px-btn-sm px-btn-gold" onClick={handleExport}>
            匯出並複製存檔碼
          </button>
          <button className="px-btn px-btn-sm px-btn-green" onClick={handleImport}>
            匯入存檔碼
          </button>
          <button
            className="px-btn px-btn-sm px-btn-red"
            onClick={() => {
              if (window.confirm('確定要重置公司進度重頭開始嗎？')) onResetGame();
            }}
          >
            重置存檔
          </button>
          {saveMsg && <span style={{ fontSize: 12, color: 'var(--gold)' }}>{saveMsg}</span>}
        </div>
      </section>
    </div>
  );
};
