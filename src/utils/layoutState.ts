import type { CheckError, Placement } from '../checker.ts';
import { ROTATION_CONFIG, SHEET_CONFIG } from '../config/constants.ts';
import { I18N, type Locale } from '../config/i18n.ts';
import type { GarmentPreset } from '../data/presets.ts';
import {
  boundingBox,
  rotate,
  transform,
  type Rotation,
} from '../geometry.ts';

export interface PlacedItem extends Placement {
  uid: string;
}

/** Snap a coordinate to the nearest grid step (or round to integer mm when snap is off). */
export function snapValue(value: number, snapMm: number | null): number {
  const step = snapMm && snapMm > 0 ? snapMm : 1;
  return Math.round(value / step) * step;
}

/** Cycle rotation counter-clockwise by 90 degrees (0 -> 90 -> 180 -> 270 -> 0). */
export function nextRotation(current: Rotation): Rotation {
  const next = (current + ROTATION_CONFIG.STEP_DEG) % ROTATION_CONFIG.FULL_CIRCLE_DEG;
  return next as Rotation;
}

/**
 * Compute the next kit index for a piece id so that incomplete kits fill in order.
 */
export function nextKitIndex(
  items: readonly PlacedItem[],
  pieceId: string,
  requiredCount: number,
): number {
  const counts = new Map<number, number>();
  for (const item of items) {
    if (item.piece === pieceId) {
      counts.set(item.kit, (counts.get(item.kit) ?? 0) + 1);
    }
  }
  let kit = 1;
  while ((counts.get(kit) ?? 0) >= requiredCount) {
    kit++;
  }
  return kit;
}

/**
 * Create a new PlacedItem positioned inside the sheet bounds, staggered by item count.
 */
export function createPlacedItem(
  preset: GarmentPreset,
  pieceId: string,
  existing: readonly PlacedItem[],
  uid: string,
  dropPoint?: { x: number; y: number },
  snapMm: number | null = SHEET_CONFIG.DEFAULT_SNAP_MM,
): PlacedItem | null {
  const def = preset.pieces.find((p) => p.id === pieceId);
  if (!def) return null;

  const rot: Rotation = 0;
  const bbox = boundingBox(rotate(def.polygon, rot));
  const width = bbox.maxX - bbox.minX;
  const height = bbox.maxY - bbox.minY;

  const rawX = dropPoint
    ? dropPoint.x - width / 2 - bbox.minX
    : SHEET_CONFIG.INITIAL_SPAWN_OFFSET_MM +
      ((existing.length * SHEET_CONFIG.SPAWN_STEP_MM) % Math.max(1, preset.sheetL - width - SHEET_CONFIG.INITIAL_SPAWN_OFFSET_MM));

  const rawY = dropPoint
    ? dropPoint.y - height / 2 - bbox.minY
    : SHEET_CONFIG.INITIAL_SPAWN_OFFSET_MM +
      ((existing.length * SHEET_CONFIG.SPAWN_STEP_MM) % Math.max(1, preset.sheetW - height - SHEET_CONFIG.INITIAL_SPAWN_OFFSET_MM));

  const x = snapValue(rawX, snapMm);
  const y = snapValue(rawY, snapMm);
  const kit = nextKitIndex(existing, pieceId, def.count);

  return {
    uid,
    piece: pieceId,
    kit,
    rot,
    x,
    y,
  };
}

interface FreeRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function intersects(a: FreeRect, b: FreeRect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function subtractRectangles(freeRects: FreeRect[], obstacle: FreeRect): FreeRect[] {
  const split: FreeRect[] = [];
  for (const free of freeRects) {
    if (!intersects(free, obstacle)) {
      split.push(free);
      continue;
    }
    const right = free.x + free.w;
    const bottom = free.y + free.h;
    const obstacleRight = obstacle.x + obstacle.w;
    const obstacleBottom = obstacle.y + obstacle.h;
    if (obstacle.x > free.x) split.push({ x: free.x, y: free.y, w: obstacle.x - free.x, h: free.h });
    if (obstacleRight < right) split.push({ x: obstacleRight, y: free.y, w: right - obstacleRight, h: free.h });
    if (obstacle.y > free.y) split.push({ x: free.x, y: free.y, w: free.w, h: obstacle.y - free.y });
    if (obstacleBottom < bottom) split.push({ x: free.x, y: obstacleBottom, w: free.w, h: bottom - obstacleBottom });
  }

  const unique = split.filter((rect, i) =>
    split.findIndex((other) => other.x === rect.x && other.y === rect.y && other.w === rect.w && other.h === rect.h) === i,
  );
  return unique.filter((rect, i) => !unique.some((other, j) =>
    i !== j && rect.x >= other.x && rect.y >= other.y &&
    rect.x + rect.w <= other.x + other.w && rect.y + rect.h <= other.y + other.h,
  ));
}

/** Place with MaxRects free-space rectangles and a best-short-side-fit score. */
export function findAvailablePlacement(
  preset: GarmentPreset,
  pieceId: string,
  occupied: readonly PlacedItem[],
  uid: string,
): PlacedItem | null {
  const def = preset.pieces.find((piece) => piece.id === pieceId);
  if (!def) return null;

  const kit = nextKitIndex(occupied, pieceId, def.count);
  const obstacleBounds = occupied.flatMap((item) => {
    const obstacleDef = preset.pieces.find((piece) => piece.id === item.piece);
    if (!obstacleDef) return [];
    const polygon = transform(obstacleDef.polygon, item.rot as Rotation, item.x, item.y);
    return [boundingBox(polygon)];
  });
  let freeRects: FreeRect[] = [{ x: 0, y: 0, w: preset.sheetL, h: preset.sheetW }];
  for (const bounds of obstacleBounds) {
    const x = Math.max(0, bounds.minX - preset.gapMm);
    const y = Math.max(0, bounds.minY - preset.gapMm);
    const right = Math.min(preset.sheetL, bounds.maxX + preset.gapMm);
    const bottom = Math.min(preset.sheetW, bounds.maxY + preset.gapMm);
    if (right > x && bottom > y) {
      freeRects = subtractRectangles(freeRects, { x, y, w: right - x, h: bottom - y });
    }
  }

  for (const rot of [0, 90, 180, 270] as const) {
    const rotated = rotate(def.polygon, rot);
    const bounds = boundingBox(rotated);
    const width = bounds.maxX - bounds.minX;
    const height = bounds.maxY - bounds.minY;
    const fits = freeRects
      .filter((rect) => width <= rect.w && height <= rect.h)
      .sort((a, b) =>
        Math.min(a.w - width, a.h - height) - Math.min(b.w - width, b.h - height),
      );

    for (const rect of fits) {
      const x = rect.x - bounds.minX;
      const y = rect.y - bounds.minY;
      return { uid, piece: pieceId, kit, rot, x, y };
    }
  }
  return null;
}

/** Count how many instances of each piece id are currently placed. */
export function countPlacedByPiece(items: readonly PlacedItem[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const item of items) {
    map.set(item.piece, (map.get(item.piece) ?? 0) + 1);
  }
  return map;
}

/**
 * Compute per-piece completion ratio [0..1] for the active kit preview in GarmentAssembly.
 */
export function getAssemblyPieceStates(
  preset: GarmentPreset,
  items: readonly PlacedItem[],
  errorPlacementIndices: ReadonlySet<number>,
): Array<{
  id: string;
  label: string;
  color: string;
  placedCount: number;
  requiredCount: number;
  isPresent: boolean;
  hasError: boolean;
}> {
  const counts = countPlacedByPiece(items);
  const errorPieces = new Set<string>();
  errorPlacementIndices.forEach((idx) => {
    const item = items[idx];
    if (item) errorPieces.add(item.piece);
  });

  return preset.pieces.map((def) => {
    const placedCount = counts.get(def.id) ?? 0;
    return {
      id: def.id,
      label: def.label,
      color: def.color,
      placedCount,
      requiredCount: def.count,
      isPresent: placedCount >= def.count,
      hasError: errorPieces.has(def.id),
    };
  });
}

/** Convert polygon vertices to an SVG `points` attribute string. */
export function polygonToSvgPoints(poly: readonly [number, number][]): string {
  return poly.map(([x, y]) => `${x},${y}`).join(' ');
}

/**
 * Compute the Shoelace centroid of a simple polygon so labels sit centered inside its body.
 */
export function polygonCentroid(poly: readonly [number, number][]): [number, number] {
  const n = poly.length;
  if (n === 0) return [0, 0];
  let area2 = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % n];
    const crossVal = x1 * y2 - x2 * y1;
    area2 += crossVal;
    cx += (x1 + x2) * crossVal;
    cy += (y1 + y2) * crossVal;
  }
  if (Math.abs(area2) < 1e-6) {
    const sumX = poly.reduce((s, p) => s + p[0], 0);
    const sumY = poly.reduce((s, p) => s + p[1], 0);
    return [sumX / n, sumY / n];
  }
  return [cx / (3 * area2), cy / (3 * area2)];
}

/**
 * Split a multi-word label into at most 2 balanced lines for clean centering inside polygons.
 */
export function splitLabelLines(label: string): string[] {
  const words = label.trim().split(/\s+/);
  if (words.length <= 2 || label.length <= 10) return [label];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export interface FriendlyError {
  title: string;
  detail: string;
}

/**
 * Translate technical checker errors into concise, human-readable messages in the active locale.
 */
export function formatFriendlyError(
  err: CheckError,
  preset: GarmentPreset,
  items: readonly PlacedItem[],
  locale: Locale = 'vi',
): FriendlyError {
  const copy = I18N[locale];
  const getLabel = (id: string) =>
    copy.pieceLabels[id] ?? preset.pieces.find((p) => p.id === id)?.label ?? id;

  const names = err.placements
    .map((idx) => {
      const item = items[idx];
      return item ? getLabel(item.piece) : null;
    })
    .filter((v): v is string => Boolean(v));
  const uniqueNames = Array.from(new Set(names));

  switch (err.code) {
    case 'OUT_OF_SHEET':
      return {
        title: copy.errOutOfSheetTitle,
        detail:
          uniqueNames.length > 0
            ? copy.errOutOfSheetDetail(uniqueNames.join(', '), preset.sheetL, preset.sheetW)
            : copy.errOutOfSheetFallback,
      };
    case 'GAP_VIOLATION':
      return {
        title: copy.errGapTitle(preset.gapMm),
        detail:
          uniqueNames.length >= 2
            ? copy.errGapDetail(uniqueNames[0], uniqueNames[1], preset.gapMm)
            : copy.errGapFallback(preset.gapMm),
      };
    case 'INCOMPLETE_KIT': {
      const counts = countPlacedByPiece(items);
      const missing = preset.pieces
        .filter((p) => (counts.get(p.id) ?? 0) < p.count)
        .map((p) => getLabel(p.id));
      if (missing.length > 0) {
        return {
          title: copy.errIncompleteTitle,
          detail: copy.errIncompleteMissing(missing.join(', ')),
        };
      }
      return {
        title: copy.errIncompleteTitle,
        detail: copy.errIncompleteMismatch,
      };
    }
    case 'INSUFFICIENT_FABRIC':
      return {
        title: copy.errInsufficientFabricTitle,
        detail: copy.errInsufficientFabricDetail,
      };
    case 'BAD_ROTATION':
      return {
        title: copy.errBadRotTitle,
        detail: copy.errBadRotDetail,
      };
    case 'NON_INTEGER':
      return {
        title: copy.errNonIntTitle,
        detail: copy.errNonIntDetail,
      };
    case 'UNKNOWN_PIECE':
      return {
        title: copy.errUnknownPieceTitle,
        detail: copy.errUnknownPieceDetail,
      };
    case 'NOT_SIMPLE':
      return {
        title: copy.errInvalidPolygonTitle,
        detail: copy.errInvalidPolygonDetail(uniqueNames.join(', ')),
      };
    default:
      return {
        title: copy.errDefaultTitle,
        detail: copy.errDefaultDetail,
      };
  }
}

