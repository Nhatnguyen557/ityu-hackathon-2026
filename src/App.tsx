import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { check } from './checker.ts';
import { FabricCanvas } from './components/FabricCanvas.tsx';
import { type AnimationPhase } from './components/GarmentAssembly.tsx';
import { HeaderBar } from './components/HeaderBar.tsx';
import { PatternPalette } from './components/PatternPalette.tsx';
import { RightTabsPanel } from './components/RightTabsPanel.tsx';
import {
  ANIMATION_CONFIG,
  DEFAULT_GARMENT_SIZE,
  KEYBOARD_SHORTCUTS,
  type GarmentSizeId,
} from './config/constants.ts';
import { I18N, type Locale } from './config/i18n.ts';
import {
  getScaledPreset,
  presetToProblem,
  type PresetId,
} from './data/presets.ts';
import { area, minDistSqAtLeast, transform, type Rotation } from './geometry.ts';
import {
  countPlacedByPiece,
  createPlacedItem,
  findAvailablePlacement,
  nextRotation,
  type PlacedItem,
} from './utils/layoutState.ts';

export function App() {
  const [presetId, setPresetId] = useState<PresetId>('shirt');
  const [sizeId, setSizeId] = useState<GarmentSizeId>(DEFAULT_GARMENT_SIZE);
  const [locale, setLocale] = useState<Locale>('vi');
  const [items, setItems] = useState<PlacedItem[]>([]);
  const [cutItems, setCutItems] = useState<PlacedItem[]>([]);
  const [cutSetCount, setCutSetCount] = useState(0);
  const [spaceMessage, setSpaceMessage] = useState<string | null>(null);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [animationPhase, setAnimationPhase] = useState<AnimationPhase>('idle');
  const [animationRunId, setAnimationRunId] = useState(0);
  const [completedPresets, setCompletedPresets] = useState<Set<PresetId>>(
    () => new Set(),
  );

  const uidCounterRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const preset = useMemo(
    () => getScaledPreset(presetId, sizeId),
    [presetId, sizeId],
  );
  const problem = useMemo(() => presetToProblem(preset), [preset]);
  const layoutCheckResult = useMemo(
    () => check(problem, { placements: items }),
    [problem, items],
  );

  const fabricOverlapIndices = useMemo(() => {
    const indices = new Set<number>();
    items.forEach((item, index) => {
      const piece = preset.pieces.find((candidate) => candidate.id === item.piece);
      if (!piece) return;
      const polygon = transform(piece.polygon, item.rot as Rotation, item.x, item.y);
      if (cutItems.some((cutItem) => {
        const cutPiece = preset.pieces.find((candidate) => candidate.id === cutItem.piece);
        return cutPiece && !minDistSqAtLeast(
          polygon,
          transform(cutPiece.polygon, cutItem.rot as Rotation, cutItem.x, cutItem.y),
          preset.gapMm,
        );
      })) indices.add(index);
    });
    return indices;
  }, [cutItems, items, preset]);

  const checkResult = useMemo(() => {
    const errors = layoutCheckResult.errors.filter((error) => error.code !== 'INCOMPLETE_KIT');
    if (fabricOverlapIndices.size > 0) {
      errors.push({
        code: 'INSUFFICIENT_FABRIC',
        message: I18N[locale].errInsufficientFabricDetail,
        placements: [...fabricOverlapIndices],
      });
    }
    const counts = countPlacedByPiece(items);
    const completeSets = Math.min(...preset.pieces.map((piece) =>
      Math.floor((counts.get(piece.id) ?? 0) / piece.count),
    ));
    const sheetArea = preset.sheetL * preset.sheetW;
    const invalidIndices = new Set(errors.flatMap((error) => error.placements));
    const cutArea = cutItems.reduce((sum, item) => {
      const piece = preset.pieces.find((candidate) => candidate.id === item.piece);
      return sum + (piece ? area(piece.polygon) : 0);
    }, 0);
    const currentArea = items.reduce((sum, item, index) => {
      if (invalidIndices.has(index)) return sum;
      const piece = preset.pieces.find((candidate) => candidate.id === item.piece);
      return sum + (piece ? area(piece.polygon) : 0);
    }, 0);
    const usedArea = cutArea + currentArea;
    return {
      ...layoutCheckResult,
      valid: errors.length === 0,
      n: completeSets,
      WA: Math.max(0, sheetArea - usedArea),
      util: sheetArea > 0 ? Math.min(1, usedArea / sheetArea) : 0,
      errors,
    };
  }, [cutItems, fabricOverlapIndices, items, layoutCheckResult, locale, preset]);
  const hasBlockingLayoutError = checkResult.errors.some(
    (error) => error.code !== 'INSUFFICIENT_FABRIC',
  );

  const errorIndices = useMemo(() => {
    const set = new Set<number>();
    for (const err of checkResult.errors) {
      for (const idx of err.placements) {
        set.add(idx);
      }
    }
    return set;
  }, [checkResult]);

  const countsByPiece = useMemo(
    () => countPlacedByPiece([...cutItems, ...items]),
    [cutItems, items],
  );

  const handleSelectPreset = useCallback(
    (id: PresetId) => {
      clearTimers();
      setPresetId(id);
      setItems([]);
      setCutItems([]);
      setCutSetCount(0);
      setSpaceMessage(null);
      setSelectedUid(null);
      setAnimationPhase('idle');
    },
    [clearTimers],
  );

  const handleSelectSize = useCallback((size: GarmentSizeId) => {
    setSizeId(size);
    setCutItems([]);
    setCutSetCount(0);
    setSpaceMessage(null);
    setAnimationPhase('idle');
  }, []);

  const handleAddPiece = useCallback(
    (pieceId: string, dropPoint?: { x: number; y: number }) => {
      const uid = `piece-${uidCounterRef.current++}`;
      const occupied = [...cutItems, ...items];
      const autoPlacement = dropPoint
        ? null
        : findAvailablePlacement(preset, pieceId, occupied, uid);
      const created = dropPoint
        ? createPlacedItem(preset, pieceId, occupied, uid, dropPoint, 1)
        : autoPlacement ?? createPlacedItem(preset, pieceId, occupied, uid);
      if (!created) return;
      setItems((prev) => [...prev, created]);
      setSpaceMessage(null);
      setSelectedUid(uid);
      setAnimationPhase('idle');
    },
    [cutItems, items, preset],
  );

  const handleMove = useCallback((uid: string, x: number, y: number) => {
    setSpaceMessage(null);
    setItems((prev) => prev.map((item) => (item.uid === uid ? { ...item, x, y } : item)));
  }, []);

  const handleRotate = useCallback((uid: string) => {
    setSpaceMessage(null);
    setItems((prev) => prev.map((item) =>
      item.uid === uid ? { ...item, rot: nextRotation(item.rot as Rotation) } : item,
    ));
  }, []);

  const handleDelete = useCallback((uid: string) => {
    setItems((prev) => prev.filter((item) => item.uid !== uid));
    setSelectedUid((prev) => (prev === uid ? null : prev));
    setAnimationPhase('idle');
  }, []);

  const handleReset = useCallback(() => {
    clearTimers();
    setItems([]);
    setSpaceMessage(null);
    setSelectedUid(null);
    setAnimationPhase('idle');
  }, [clearTimers]);

  const handleCutAndAssemble = useCallback(() => {
    if (hasBlockingLayoutError || checkResult.n < 1) return;
    if (fabricOverlapIndices.size > 0) {
      setSpaceMessage(I18N[locale].errInsufficientFabricDetail);
      return;
    }
    clearTimers();
    setAnimationRunId((n) => n + 1);
    setAnimationPhase('cutting');

    const toAssemble = window.setTimeout(() => {
      setAnimationPhase('assembling');
    }, ANIMATION_CONFIG.CUT_DURATION_MS);

    const totalAssembleMs =
      ANIMATION_CONFIG.CUT_DURATION_MS +
      ANIMATION_CONFIG.ASSEMBLE_DURATION_MS +
      preset.pieces.length * ANIMATION_CONFIG.ASSEMBLE_STAGGER_MS;

    const toDone = window.setTimeout(() => {
      // Keep the cut outlines on this fabric while clearing the assembly preview.
      setCompletedPresets((prev) => {
        const next = new Set(prev);
        next.add(presetId);
        return next;
      });
      setCutItems((prev) => [...prev, ...items]);
      setCutSetCount((count) => count + checkResult.n);
      setItems([]);
      setSelectedUid(null);
      setAnimationPhase('idle');
    }, totalAssembleMs);

    timersRef.current.push(toAssemble, toDone);
  }, [checkResult.n, clearTimers, fabricOverlapIndices, hasBlockingLayoutError, items, locale, preset.pieces.length, presetId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedUid) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) {
        return;
      }

      if (e.key.toLowerCase() === KEYBOARD_SHORTCUTS.ROTATE) {
        e.preventDefault();
        handleRotate(selectedUid);
      } else if (
        e.key === KEYBOARD_SHORTCUTS.DELETE ||
        e.key === KEYBOARD_SHORTCUTS.BACKSPACE
      ) {
        e.preventDefault();
        handleDelete(selectedUid);
      } else if (e.key === KEYBOARD_SHORTCUTS.ESCAPE) {
        setSelectedUid(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedUid, handleRotate, handleDelete]);

  const isAnimating = animationPhase === 'cutting' || animationPhase === 'assembling';

  return (
    <div className="app-shell">
      <HeaderBar
        preset={preset}
        completedPresets={completedPresets}
        onSelectPreset={handleSelectPreset}
        sizeId={sizeId}
        onSelectSize={handleSelectSize}
        locale={locale}
        onSelectLocale={setLocale}
        canCutAndAssemble={items.length > 0 && !hasBlockingLayoutError && checkResult.n > 0}
        isAnimating={isAnimating}
        hasPlacements={items.length > 0}
        onCutAndAssemble={handleCutAndAssemble}
        onReset={handleReset}
      />

      <main className="workspace-grid">
        <PatternPalette
          preset={preset}
          locale={locale}
          countsByPiece={countsByPiece}
          onAddPiece={(pieceId) => handleAddPiece(pieceId)}
        />

        <FabricCanvas
          preset={preset}
          locale={locale}
          items={items}
          cutItems={cutItems}
          spaceMessage={spaceMessage}
          selectedUid={selectedUid}
          errorIndices={errorIndices}
          isCutting={animationPhase === 'cutting'}
          onSelect={setSelectedUid}
          onMove={handleMove}
          onRotate={handleRotate}
          onDelete={handleDelete}
          onDropNewPiece={(pieceId, pt) => handleAddPiece(pieceId, pt)}
        />

        <RightTabsPanel
          preset={preset}
          locale={locale}
          items={items}
          result={checkResult}
          cutSetCount={cutSetCount}
          errorIndices={errorIndices}
          animationPhase={animationPhase}
          animationRunId={animationRunId}
        />
      </main>
    </div>
  );
}
