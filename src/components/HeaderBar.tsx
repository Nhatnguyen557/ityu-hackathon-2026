import { GARMENT_SIZE_CONFIG, type GarmentSizeId } from '../config/constants.ts';
import { I18N, type Locale } from '../config/i18n.ts';
import { PRESET_LIST, type GarmentPreset, type PresetId } from '../data/presets.ts';

interface HeaderBarProps {
  preset: GarmentPreset;
  completedPresets: ReadonlySet<PresetId>;
  onSelectPreset: (id: PresetId) => void;
  sizeId: GarmentSizeId;
  onSelectSize: (size: GarmentSizeId) => void;
  locale: Locale;
  onSelectLocale: (locale: Locale) => void;
  canCutAndAssemble: boolean;
  isAnimating: boolean;
  hasPlacements: boolean;
  onCutAndAssemble: () => void;
  onReset: () => void;
}

const SIZE_KEYS = Object.keys(GARMENT_SIZE_CONFIG) as GarmentSizeId[];

export function HeaderBar({
  preset,
  completedPresets,
  onSelectPreset,
  sizeId,
  onSelectSize,
  locale,
  onSelectLocale,
  canCutAndAssemble,
  isAnimating,
  hasPlacements,
  onCutAndAssemble,
  onReset,
}: HeaderBarProps) {
  const copy = I18N[locale];

  return (
    <header className="header-bar">
      <div className="header-brand">
        <div className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <rect
              x="2"
              y="2"
              width="20"
              height="20"
              rx="3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <polygon points="5,5 14,5 14,10 10,10 10,18 5,18" fill="currentColor" />
            <rect x="14" y="13" width="5" height="6" rx="1" fill="var(--accent-highlight)" />
          </svg>
        </div>
        <div>
          <h1 className="brand-title">{copy.brandTitle}</h1>
          <p className="brand-subtitle">{copy.brandSubtitle}</p>
        </div>
      </div>

      <div className="header-controls">
        <div className="segmented-control" role="group" aria-label="Preset">
          {PRESET_LIST.map((item) => {
            const active = item.id === preset.id;
            const done = completedPresets.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`segmented-btn ${active ? 'is-active' : ''}`}
                onClick={() => onSelectPreset(item.id)}
              >
                {copy.presets[item.id].name}
                {done ? ' ✓' : ''}
              </button>
            );
          })}
        </div>

        <div className="size-control" role="group" aria-label={copy.sizeLabel}>
          <span className="size-label">{copy.sizeLabel}</span>
          <div className="segmented-control">
            {SIZE_KEYS.map((key) => {
              const active = key === sizeId;
              return (
                <button
                  key={key}
                  type="button"
                  className={`segmented-btn size-btn ${active ? 'is-active' : ''}`}
                  title={GARMENT_SIZE_CONFIG[key].label}
                  onClick={() => onSelectSize(key)}
                >
                  {key}
                </button>
              );
            })}
          </div>
        </div>

        <div className="spec-chip">
          <span>
            {copy.sheetLabel} <strong>{preset.sheetL} × {preset.sheetW} mm</strong>
          </span>
          <span className="spec-divider">|</span>
          <span>
            {copy.gapLabel} <strong>g = {preset.gapMm} mm</strong>
          </span>
        </div>

        <div className="segmented-control" role="group" aria-label="Language">
          {(['vi', 'en'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              className={`segmented-btn size-btn ${locale === lang ? 'is-active' : ''}`}
              onClick={() => onSelectLocale(lang)}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className={`btn btn-primary ${isAnimating ? 'is-pulsing' : ''}`}
          disabled={!canCutAndAssemble || isAnimating}
          onClick={onCutAndAssemble}
        >
          {isAnimating ? copy.cuttingAndAssembling : copy.cutAndAssemble}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={!hasPlacements}
          onClick={onReset}
        >
          {copy.resetAll}
        </button>
      </div>
    </header>
  );
}
