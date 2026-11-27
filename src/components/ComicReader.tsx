import React, { useEffect, useState } from 'react';
import { CREW_CLASSES } from '../data/classes';
import { sfx } from '../engine/sound';
import type { ExpeditionReport, Rarity } from '../types/game';
import { ComicStage } from './ComicStage';
import { PixelItemIcon, PixelPortrait } from './PixelArt';

const RARITY_LABELS: Record<Rarity, { text: string; color: string }> = {
  common: { text: '普通', color: '#a69eb3' },
  rare: { text: '稀有', color: '#58a6ff' },
  epic: { text: '史詩', color: '#d99b52' },
  legendary: { text: '傳說', color: '#f2c14e' },
};

/**
 * v0.3 分層式動態漫畫全畫面閱讀器：
 * - 100% 統一角色與星球地貌（真實 5 人小隊站在專屬星球背景上演出！）
 * - 支援單頁點擊／空白鍵／方向鍵翻頁 + 自動播放大片模式
 */
export const ComicReader: React.FC<{
  report: ExpeditionReport;
  onClose: () => void;
}> = ({ report, onClose }) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const totalPages = report.panels.length + 1;
  const isSummaryPage = pageIdx >= report.panels.length;
  const currentPanel = isSummaryPage ? null : report.panels[pageIdx];

  const goNext = () => {
    if (pageIdx < totalPages - 1) {
      const next = pageIdx + 1;
      const nextPanel = report.panels[next];
      if (!nextPanel) sfx.loot();
      else if (nextPanel.sceneKind === 'casualty') sfx.danger();
      else if (nextPanel.sceneKind === 'treasure' || nextPanel.goldCutIn) sfx.loot();
      else sfx.panelFlip();
      setPageIdx(next);
    } else {
      setAutoPlay(false);
    }
  };

  const goPrev = () => {
    if (pageIdx > 0) {
      sfx.click();
      setPageIdx(pageIdx - 1);
    }
  };

  useEffect(() => {
    if (!autoPlay || isSummaryPage) return;
    const t = setTimeout(goNext, 3200);
    return () => clearTimeout(t);
  }, [autoPlay, pageIdx, isSummaryPage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoPlay(false);
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoPlay(false);
        goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="comic-fullscreen">
      <div className="comic-stage-shell">
        <div className="comic-topbar">
          <div>
            <span className="pixel-font" style={{ color: 'var(--gold)', fontSize: 12 }}>
              {report.planetName}・{report.locationName} ({report.durationMinutes}m)
            </span>
            <span className="muted" style={{ marginLeft: 10 }}>
              👑 領隊：{report.leaderName}
              {report.activeSynergies.length > 0
                ? ` ｜ 🔥 羈絆：${report.activeSynergies.join('、')}`
                : ''}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!isSummaryPage && (
              <>
                <button
                  className={`px-btn px-btn-sm ${autoPlay ? 'px-btn-green' : ''}`}
                  onClick={() => setAutoPlay((a) => !a)}
                >
                  {autoPlay ? '⏸ 暫停播放' : '▶ 自動播放'}
                </button>
                <button
                  className="px-btn px-btn-sm"
                  onClick={() => {
                    setAutoPlay(false);
                    sfx.loot();
                    setPageIdx(report.panels.length);
                  }}
                >
                  直跳結算 ⏭
                </button>
              </>
            )}
            <button className="px-btn px-btn-sm px-btn-gold" onClick={onClose}>
              {isSummaryPage ? '收下戰果並關閉' : '關閉'}
            </button>
          </div>
        </div>

        {/* 膠卷頁碼指示器 */}
        <div className="filmstrip-bar">
          {report.panels.map((p, i) => (
            <button
              key={p.id}
              className={`filmstrip-dot ${i === pageIdx ? 'active' : i < pageIdx ? 'seen' : ''} ${p.goldCutIn ? 'gold' : ''} ${p.sceneKind === 'casualty' ? 'deadly' : ''}`}
              onClick={() => {
                setAutoPlay(false);
                sfx.click();
                setPageIdx(i);
              }}
              title={`第 ${i + 1} 幕：${p.chapterTitle}`}
            >
              {String(i + 1).padStart(2, '0')}
            </button>
          ))}
          <button
            className={`filmstrip-dot ${isSummaryPage ? 'active' : ''}`}
            onClick={() => {
              setAutoPlay(false);
              sfx.loot();
              setPageIdx(report.panels.length);
            }}
            title="戰果結算"
          >
            📦
          </button>
        </div>

        {!isSummaryPage && currentPanel ? (
          <div
            key={currentPanel.id}
            className={`comic-frame-card ${currentPanel.shake ? 'comic-shake' : ''} ${currentPanel.goldCutIn ? 'comic-gold-border' : ''}`}
            onClick={() => {
              setAutoPlay(false);
              goNext();
            }}
            role="button"
            tabIndex={0}
          >
            {currentPanel.goldCutIn && (
              <div className="gold-cutin-banner">★ {currentPanel.goldCutIn} ★</div>
            )}

            <div className="comic-panel-top">
              <span>
                <span className="pixel-font" style={{ color: 'var(--gold)', marginRight: 8 }}>
                  PAGE {String(pageIdx + 1).padStart(2, '0')}/{String(report.panels.length).padStart(2, '0')}
                </span>
                {currentPanel.chapterTitle}
              </span>
              <span className="muted" style={{ fontSize: 11 }}>
                點擊舞台或按空白鍵翻頁 ▶
              </span>
            </div>

            {/* 分層式動態漫畫舞台：真實 5 人小隊 × 專屬星球背景 × 動態遭遇目標！ */}
            <ComicStage
              panel={currentPanel}
              squad={report.squadSnapshot}
              leaderId={report.leaderId}
            />

            <div className="comic-caption-overlay">{currentPanel.narration}</div>

            <div className="comic-body">
              {currentPanel.dialogues.map((d, idx) => (
                <div key={idx} className="dialogue-row">
                  {d.speakerClassId && d.speakerPortrait && (
                    <PixelPortrait
                      classId={d.speakerClassId}
                      seed={d.speakerPortrait}
                      size={48}
                    />
                  )}
                  <div className={`speech-bubble mood-${d.mood}`}>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: 6,
                        marginBottom: 4,
                      }}
                    >
                      <strong style={{ fontSize: 14 }}>{d.speakerName}</strong>
                      {d.speakerClassId && (
                        <span className="muted">
                          ({CREW_CLASSES[d.speakerClassId].name})
                        </span>
                      )}
                      {d.triggeredTag && (
                        <span className="tag-chip tag-quirky">⚡ {d.triggeredTag}</span>
                      )}
                    </div>
                    <div style={{ fontSize: 14 }}>「{d.text}」</div>
                  </div>
                </div>
              ))}

              {currentPanel.checkBadge && (
                <div>
                  <span className={`check-stamp check-${currentPanel.checkBadge.result}`}>
                    <span className="pixel-font">[{currentPanel.checkBadge.label}]</span>
                    <span>{currentPanel.checkBadge.detail}</span>
                  </span>
                </div>
              )}
            </div>

            <div className={`comic-outcome tone-${currentPanel.outcomeTone}`}>
              ▸ {currentPanel.outcomeLine}
            </div>
          </div>
        ) : (
          <section className="px-panel" style={{ borderColor: 'var(--gold)' }}>
            <h3 className="section-title">📦 本趟探險戰果結算</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 14, alignItems: 'center' }}>
              <div className="credit-pill">+ ${report.creditsEarned.toLocaleString()}</div>
              <div className="muted">
                生還者經驗值：+{report.xpPerSurvivor} XP ｜ 狀態：
                <strong style={{ color: report.missionSuccess ? 'var(--green)' : 'var(--amber)' }}>
                  {report.casualties.length === report.squadSnapshot.length
                    ? '全軍覆沒'
                    : report.retreatedEarly
                      ? '提前撤退'
                      : '圓滿達成'}
                </strong>
              </div>
            </div>

            {report.casualties.length > 0 && (
              <div className="px-card" style={{ borderColor: 'var(--red)', background: '#2b1518', marginBottom: 14 }}>
                <div style={{ fontWeight: 900, color: '#ff7b72', marginBottom: 6 }}>
                  🕯️ 陣亡／失蹤通報（已銘刻至公司英靈紀念牆）
                </div>
                {report.casualties.map((c) => (
                  <div key={c.crewId} style={{ fontSize: 13, marginBottom: 4 }}>
                    • <strong>{c.name}</strong>（{c.status === 'kia' ? '英勇陣亡' : '深空失蹤'}）— {c.epitaph}
                  </div>
                ))}
              </div>
            )}

            <div style={{ fontWeight: 700, marginBottom: 8 }}>
              帶回戰利品（{report.lootFound.length} 件）：
            </div>
            <div className="grid-3">
              {report.lootFound.map((item, idx) => {
                const rar = RARITY_LABELS[item.rarity];
                const isNew = report.newCodexIds.includes(item.id);
                return (
                  <div
                    key={`${item.id}_${idx}`}
                    className="px-card"
                    style={{
                      display: 'flex',
                      gap: 10,
                      alignItems: 'flex-start',
                      borderColor: item.rarity === 'legendary' ? 'var(--gold)' : undefined,
                    }}
                  >
                    <PixelItemIcon iconType={item.iconType} color={item.iconColor} size={36} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 13, color: rar.color }}>{item.name}</strong>
                        {isNew && <span className="tag-chip tag-quirky">NEW 圖鑑!</span>}
                      </div>
                      <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>
                        [{rar.text}] 估值 ${item.value}
                      </div>
                      <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>{item.lore}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18 }}>
              <button className="px-btn" onClick={goPrev}>◀ 回看最後一幕</button>
              <button className="px-btn px-btn-green" onClick={onClose}>確認入庫並返回總部</button>
            </div>
          </section>
        )}

        {!isSummaryPage && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <button className="px-btn" disabled={pageIdx === 0} onClick={() => { setAutoPlay(false); goPrev(); }}>
              ◀ 上一幕
            </button>
            <span className="muted">支援 ← / → / 空白鍵 翻頁</span>
            <button className="px-btn px-btn-gold" onClick={() => { setAutoPlay(false); goNext(); }}>
              {pageIdx === report.panels.length - 1 ? '查看戰果結算 📦 ▶' : '下一幕 ▶'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
