import { ANIMATION_CONFIG, UI_CONFIG } from '../config/constants.ts';
import { I18N, type Locale } from '../config/i18n.ts';
import type { GarmentPreset } from '../data/presets.ts';
import { getAssemblyPieceStates, polygonToSvgPoints, type PlacedItem } from '../utils/layoutState.ts';

export type AnimationPhase = 'idle' | 'cutting' | 'assembling' | 'done';

interface GarmentAssemblyProps {
  preset: GarmentPreset;
  locale: Locale;
  items: readonly PlacedItem[];
  errorIndices: ReadonlySet<number>;
  isValidComplete: boolean;
  animationPhase: AnimationPhase;
  animationRunId: number;
}

export function GarmentAssembly({
  preset,
  locale,
  items,
  errorIndices,
  isValidComplete,
  animationPhase,
  animationRunId,
}: GarmentAssemblyProps) {
  const copy = I18N[locale];
  const states = getAssemblyPieceStates(preset, items, errorIndices);
  const completedCount = states.filter((s) => s.isPresent).length;
  const isAssemblingOrDone = animationPhase === 'assembling' || animationPhase === 'done';

  return (
    <section
      className={`panel assembly-panel ${isValidComplete ? 'is-complete' : ''}`}
      aria-label={copy.assemblyTitle}
    >
      <div className="panel-header">
        <h2 className="panel-title">{copy.assemblyTitle}</h2>
        <span className="panel-badge">
          {completedCount}/{preset.pieces.length} {copy.assemblyCountUnit}
        </span>
      </div>

      <div className="assembly-stage">
        <svg
          key={`${preset.id}-${animationRunId}`}
          viewBox={`0 0 ${UI_CONFIG.GARMENT_VIEWBOX_WIDTH} ${UI_CONFIG.GARMENT_VIEWBOX_HEIGHT}`}
          className={`assembly-svg ${isAssemblingOrDone ? 'is-assembled' : ''}`}
        >
          <path d={preset.silhouettePath} className="garment-silhouette" />

          {preset.pieces.map((piece, idx) => {
            const state = states[idx];
            const pts = polygonToSvgPoints(piece.assemblySlot.points);
            const [dx, dy] = piece.assemblySlot.enterOffset;
            const delayMs = idx * ANIMATION_CONFIG.ASSEMBLE_STAGGER_MS;
            const shouldOffset = animationPhase === 'cutting';

            return (
              <g
                key={piece.id}
                className={`assembly-slot ${state.isPresent ? 'is-present' : 'is-missing'} ${
                  state.hasError ? 'is-error' : ''
                }`}
                style={{
                  transform:
                    state.isPresent && shouldOffset
                      ? `translate(${dx}px, ${dy}px)`
                      : 'translate(0px, 0px)',
                  transitionDelay: `${delayMs}ms`,
                }}
              >
                <polygon
                  points={pts}
                  fill={state.isPresent ? piece.color : 'transparent'}
                  className="assembly-piece-poly"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <p className="assembly-caption">
        {animationPhase === 'cutting' && copy.assemblyCutting}
        {animationPhase === 'assembling' && copy.assemblyAssembling}
        {(animationPhase === 'idle' || animationPhase === 'done') &&
          (isValidComplete ? copy.assemblyComplete : copy.assemblyIncomplete)}
      </p>
    </section>
  );
}
