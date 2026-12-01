import type { DragEvent } from 'react';
import { UI_CONFIG } from '../config/constants.ts';
import { I18N, type Locale } from '../config/i18n.ts';
import type { GarmentPreset } from '../data/presets.ts';
import { area, boundingBox } from '../geometry.ts';
import { polygonToSvgPoints } from '../utils/layoutState.ts';

interface PatternPaletteProps {
  preset: GarmentPreset;
  locale: Locale;
  countsByPiece: ReadonlyMap<string, number>;
  onAddPiece: (pieceId: string) => void;
}

export function PatternPalette({
  preset,
  locale,
  countsByPiece,
  onAddPiece,
}: PatternPaletteProps) {
  const copy = I18N[locale];
  const numberLocale = locale === 'vi' ? 'vi-VN' : 'en-US';

  const handleDragStart = (e: DragEvent<HTMLDivElement>, pieceId: string) => {
    e.dataTransfer.setData('application/x-pattern-piece', pieceId);
    e.dataTransfer.setData('text/plain', pieceId);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside
      className="panel palette-panel"
      aria-label={copy.paletteTitle}
    >
      <div className="panel-header">
        <h2 className="panel-title">{copy.paletteTitle}</h2>
        <span className="panel-badge">
          {preset.pieces.length} {copy.paletteTypesUnit}
        </span>
      </div>
      <p className="panel-hint">
        {copy.presets[preset.id].subtitle}. {copy.paletteHint}
      </p>

      <div className="palette-list">
        {preset.pieces.map((piece) => {
          const bbox = boundingBox(piece.polygon);
          const pad = UI_CONFIG.PIECE_PREVIEW_PADDING;
          const vbX = bbox.minX - pad;
          const vbY = bbox.minY - pad;
          const vbW = bbox.maxX - bbox.minX + pad * 2;
          const vbH = bbox.maxY - bbox.minY + pad * 2;
          const placed = countsByPiece.get(piece.id) ?? 0;
          const pieceArea = area(piece.polygon);
          const pieceLabel = copy.pieceLabels[piece.id] ?? piece.label;

          return (
            <div
              key={piece.id}
              className="palette-card"
              draggable
              onDragStart={(e) => handleDragStart(e, piece.id)}
            >
              <div className="palette-preview" aria-hidden="true">
                <svg viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`} className="palette-svg">
                  <polygon
                    points={polygonToSvgPoints(piece.polygon)}
                    fill={piece.color}
                    stroke="var(--border-active)"
                    strokeWidth={Math.max(vbW, vbH) * 0.025}
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className="palette-info">
                <div className="palette-name-row">
                  <span className="palette-name">{pieceLabel}</span>
                  <span className="palette-count">
                    ×{placed}
                  </span>
                </div>
                <span className="palette-meta">
                  {Math.round(bbox.maxX - bbox.minX)}×{Math.round(bbox.maxY - bbox.minY)} mm ·{' '}
                  {pieceArea.toLocaleString(numberLocale)} mm²
                </span>
              </div>

              <button
                type="button"
                className="btn-add"
                onClick={() => onAddPiece(piece.id)}
              >
                {copy.addBtn}
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
