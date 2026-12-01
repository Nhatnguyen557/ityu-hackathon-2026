import { useState } from 'react';
import type { CheckResult } from '../checker.ts';
import { UI_CONFIG } from '../config/constants.ts';
import { I18N, type Locale } from '../config/i18n.ts';
import type { GarmentPreset } from '../data/presets.ts';
import { countPlacedByPiece, formatFriendlyError, type PlacedItem } from '../utils/layoutState.ts';
import { GarmentAssembly, type AnimationPhase } from './GarmentAssembly.tsx';

export type RightTabId = 'overview' | 'errors' | 'rules' | 'guide';

interface RightTabsPanelProps {
  preset: GarmentPreset;
  locale: Locale;
  items: readonly PlacedItem[];
  result: CheckResult;
  cutSetCount: number;
  errorIndices: ReadonlySet<number>;
  animationPhase: AnimationPhase;
  animationRunId: number;
}

export function RightTabsPanel({
  preset,
  locale,
  items,
  result,
  cutSetCount,
  errorIndices,
  animationPhase,
  animationRunId,
}: RightTabsPanelProps) {
  const [activeTab, setActiveTab] = useState<RightTabId>('overview');
  const copy = I18N[locale];
  const numberLocale = locale === 'vi' ? 'vi-VN' : 'en-US';

  const utilPercent = (result.util * UI_CONFIG.PERCENT_SCALE).toFixed(
    UI_CONFIG.UTIL_DECIMALS,
  );
  const friendlyErrors = result.errors.map((err) =>
    formatFriendlyError(err, preset, items, locale),
  );
  const countsByPiece = countPlacedByPiece(items);
  const missingNextSet = preset.pieces.map((piece) => {
    const placed = countsByPiece.get(piece.id) ?? 0;
    const missing = piece.count - (placed % piece.count);
    const label = copy.pieceLabels[piece.id] ?? piece.label;
    return `${label} ×${missing}`;
  });

  const statusLabel =
    items.length === 0
      ? copy.statusEmpty
      : result.valid
        ? result.n > 0
          ? copy.statusValid
          : copy.statusNeedPieces
        : copy.statusInvalid;
  const statusClass =
    items.length === 0
      ? 'status-neutral'
      : result.valid
        ? result.n > 0
          ? 'status-valid'
          : 'status-neutral'
        : 'status-error';

  const tabs: Array<{ id: RightTabId; label: string; badge?: number }> = [
    { id: 'overview', label: copy.tabs.overview },
    { id: 'errors', label: copy.tabs.errors, badge: friendlyErrors.length },
    { id: 'rules', label: copy.tabs.rules },
    { id: 'guide', label: copy.tabs.guide },
  ];

  return (
    <div className="right-column">
      <div className="panel tabs-panel">
        <div className="tabs-bar" role="tablist">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`tab-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="tab-count">{tab.badge}</span>
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'overview' && (
          <div key="overview" className="tab-body tab-overview">
            <div className="panel-header">
              <h2 className="panel-title">{copy.checkerTitle}</h2>
              <span className={`status-pill ${statusClass}`}>{statusLabel}</span>
            </div>

            <div className="metrics-grid">
              <div className="metric-card">
                <span className="metric-label">{copy.metricKits}</span>
                <strong className="metric-value">{cutSetCount}</strong>
              </div>
              <div className="metric-card">
                <span className="metric-label">{copy.metricUtil}</span>
                <strong className="metric-value">{utilPercent}%</strong>
              </div>
              <div className="metric-card">
                <span className="metric-label">{copy.metricKitArea}</span>
                <strong className="metric-value">
                  {result.A.toLocaleString(numberLocale)} <small>mm²</small>
                </strong>
              </div>
              <div className="metric-card">
                <span className="metric-label">{copy.metricWaste}</span>
                <strong className="metric-value">
                  {result.WA.toLocaleString(numberLocale)} <small>mm²</small>
                </strong>
              </div>
            </div>

            <p className="kit-progress-note">
              {copy.nextSetMissing} {missingNextSet.join(' · ')}
            </p>

            <div className="util-bar-wrap">
              <div
                className={`util-bar-fill ${result.valid ? 'is-valid' : ''}`}
                style={{ width: `${Math.min(UI_CONFIG.PERCENT_SCALE, Number(utilPercent))}%` }}
              />
            </div>

            <GarmentAssembly
              preset={preset}
              locale={locale}
              items={items}
              errorIndices={errorIndices}
              isValidComplete={result.valid && result.n >= 1}
              animationPhase={animationPhase}
              animationRunId={animationRunId}
            />
          </div>
        )}

        {activeTab === 'errors' && (
          <div key="errors" className="tab-body">
            <div className="panel-header">
              <h2 className="panel-title">{copy.errorsTitle}</h2>
              <span className={`status-pill ${statusClass}`}>{statusLabel}</span>
            </div>

            {friendlyErrors.length === 0 ? (
              <div className="empty-state-box">
                <p className="checker-ok-note">
                  {items.length === 0 ? copy.errorsEmptyNone : copy.errorsEmptyValid}
                </p>
              </div>
            ) : (
              <ul className="error-list">
                {friendlyErrors.slice(0, 6).map((err, idx) => (
                  <li key={idx} className="error-item">
                    <span className="error-code">{err.title}</span>
                    <span className="error-msg">{err.detail}</span>
                  </li>
                ))}
                {friendlyErrors.length > 6 && (
                  <li className="error-more">
                    {copy.errorsMore(friendlyErrors.length - 6)}
                  </li>
                )}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'rules' && (
          <div key="rules" className="tab-body">
            <div className="panel-header">
              <h2 className="panel-title">{copy.rulesTitle}</h2>
              <span className="panel-badge">{copy.rulesBadge}</span>
            </div>
            <div className="info-cards">
              {copy.rulesList.map((rule, idx) => (
                <div key={idx} className="info-card">
                  <strong>{rule.title}</strong>
                  <p>{rule.body(preset.sheetL, preset.sheetW, preset.gapMm)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'guide' && (
          <div key="guide" className="tab-body">
            <div className="panel-header">
              <h2 className="panel-title">{copy.guideTitle}</h2>
              <span className="panel-badge">{copy.guideBadge}</span>
            </div>
            <div className="info-cards">
              {copy.guideList.map((item, idx) => (
                <div key={idx} className="info-card">
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
