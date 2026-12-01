import {
  allIntegers,
  area,
  boundingBox,
  isSimple,
  minDistSqAtLeast,
  transform,
  type BBox,
  type Polygon,
  type Rotation,
} from './geometry.ts';

export interface PieceDef {
  id: string;
  count: number;
  polygon: Polygon;
}

export interface Problem {
  L: number;
  W: number;
  g?: number;
  pieces: PieceDef[];
}

export interface Placement {
  piece: string;
  kit: number;
  rot: number;
  x: number;
  y: number;
}

export interface Solution {
  placements: Placement[];
}

export type ErrorCode =
  | 'UNKNOWN_PIECE'
  | 'BAD_ROTATION'
  | 'NON_INTEGER'
  | 'OUT_OF_SHEET'
  | 'GAP_VIOLATION'
  | 'INCOMPLETE_KIT'
  | 'INSUFFICIENT_FABRIC'
  | 'NOT_SIMPLE';

export interface CheckError {
  code: ErrorCode;
  message: string;
  placements: number[];
}

export interface CheckResult {
  valid: boolean;
  n: number;
  A: number;
  WA: number;
  util: number;
  errors: CheckError[];
}

function isValidRotation(rot: number): rot is Rotation {
  return rot === 0 || rot === 90 || rot === 180 || rot === 270;
}

interface PlacedGeometry {
  idx: number;
  poly: Polygon;
  bbox: BBox;
}

/**
 * Pure checker verifying all garment cutting layout constraints:
 * 1. Sheet dimensions L, W, and gap g are valid integers.
 * 2. Piece definitions have integer coordinates, positive integer counts, and simple polygons.
 * 3. Each placement references a known piece, valid rotation (0/90/180/270), integer (x, y, kit),
 *    and stays inside [0, L] x [0, W].
 * 4. Every pair of placements has exact Euclidean distance >= g.
 * 5. Every kit present has the exact required count of every piece type.
 */
export function check(problem: Problem, solution: Solution): CheckResult {
  const errors: CheckError[] = [];
  const g = problem.g ?? 1;
  const L = problem.L;
  const W = problem.W;

  const validSheet =
    Number.isInteger(L) &&
    L > 0 &&
    Number.isInteger(W) &&
    W > 0 &&
    Number.isInteger(g) &&
    g >= 0;

  if (!validSheet) {
    errors.push({
      code: 'NON_INTEGER',
      message: `Kích thước tấm vải hoặc khe dao không hợp lệ (L=${L}, W=${W}, g=${g}).`,
      placements: [],
    });
  }

  // Group placement indices by piece id so piece-definition errors can highlight affected placements
  const placementsByPiece = new Map<string, number[]>();
  for (let i = 0; i < solution.placements.length; i++) {
    const id = solution.placements[i].piece;
    let list = placementsByPiece.get(id);
    if (!list) {
      list = [];
      placementsByPiece.set(id, list);
    }
    list.push(i);
  }

  // Validate piece definitions and compute kit area A
  const pieceMap = new Map<string, PieceDef>();
  const validSimplePiece = new Set<string>();
  let A = 0;

  for (const def of problem.pieces) {
    if (!pieceMap.has(def.id)) {
      pieceMap.set(def.id, def);
    }

    const pieceArea = area(def.polygon);
    if (Number.isInteger(def.count) && def.count > 0) {
      A += def.count * pieceArea;
    }

    const affected = placementsByPiece.get(def.id) ?? [];
    const hasIntVerts = allIntegers(def.polygon);
    const hasValidCount = Number.isInteger(def.count) && def.count > 0;

    if (!hasIntVerts || !hasValidCount) {
      errors.push({
        code: 'NON_INTEGER',
        message: `Định nghĩa mảnh "${def.id}" có toạ độ hoặc số lượng không phải số nguyên hợp lệ.`,
        placements: affected,
      });
      continue;
    }

    if (!isSimple(def.polygon)) {
      errors.push({
        code: 'NOT_SIMPLE',
        message: `Đa giác của mảnh "${def.id}" không phải đa giác đơn (tự cắt hoặc suy biến).`,
        placements: affected,
      });
      continue;
    }

    validSimplePiece.add(def.id);
  }

  // Per-placement checks: piece ref, rotation, integer coords, sheet containment
  const transformed: PlacedGeometry[] = [];

  for (let i = 0; i < solution.placements.length; i++) {
    const pl = solution.placements[i];
    const def = pieceMap.get(pl.piece);

    if (!def) {
      errors.push({
        code: 'UNKNOWN_PIECE',
        message: `Placement #${i} tham chiếu loại mảnh không tồn tại: "${pl.piece}".`,
        placements: [i],
      });
      continue;
    }

    const rotValid = isValidRotation(pl.rot);
    if (!rotValid) {
      errors.push({
        code: 'BAD_ROTATION',
        message: `Placement #${i} (${pl.piece}, bộ ${pl.kit}) có góc xoay không hợp lệ: ${pl.rot}° (chỉ nhận 0/90/180/270).`,
        placements: [i],
      });
    }

    const intsValid =
      Number.isInteger(pl.x) &&
      Number.isInteger(pl.y) &&
      Number.isInteger(pl.kit);
    if (!intsValid) {
      errors.push({
        code: 'NON_INTEGER',
        message: `Placement #${i} (${pl.piece}) có toạ độ hoặc chỉ số bộ không phải số nguyên (x=${pl.x}, y=${pl.y}, kit=${pl.kit}).`,
        placements: [i],
      });
    }

    if (!isValidRotation(pl.rot) || !intsValid || !validSimplePiece.has(pl.piece)) {
      continue;
    }

    const poly = transform(def.polygon, pl.rot, pl.x, pl.y);
    const bbox = boundingBox(poly);

    if (
      validSheet &&
      (bbox.minX < 0 || bbox.minY < 0 || bbox.maxX > L || bbox.maxY > W)
    ) {
      errors.push({
        code: 'OUT_OF_SHEET',
        message: `Placement #${i} (${pl.piece}, bộ ${pl.kit}) vượt ra ngoài tấm vải [0, ${L}] × [0, ${W}] (bbox [${bbox.minX}, ${bbox.maxX}] × [${bbox.minY}, ${bbox.maxY}]).`,
        placements: [i],
      });
    }

    transformed.push({ idx: i, poly, bbox });
  }

  // Pairwise gap check (AABB pre-filter expanded by g, then exact BigInt rational check)
  if (Number.isInteger(g) && g >= 0) {
    for (let i = 0; i < transformed.length; i++) {
      const a = transformed[i];
      for (let j = i + 1; j < transformed.length; j++) {
        const b = transformed[j];
        const separated =
          g > 0
            ? a.bbox.maxX + g <= b.bbox.minX ||
              b.bbox.maxX + g <= a.bbox.minX ||
              a.bbox.maxY + g <= b.bbox.minY ||
              b.bbox.maxY + g <= a.bbox.minY
            : a.bbox.maxX < b.bbox.minX ||
              b.bbox.maxX < a.bbox.minX ||
              a.bbox.maxY < b.bbox.minY ||
              b.bbox.maxY < a.bbox.minY;

        if (separated) continue;

        if (!minDistSqAtLeast(a.poly, b.poly, g)) {
          const pa = solution.placements[a.idx];
          const pb = solution.placements[b.idx];
          errors.push({
            code: 'GAP_VIOLATION',
            message: `Placement #${a.idx} (${pa.piece}, bộ ${pa.kit}) và #${b.idx} (${pb.piece}, bộ ${pb.kit}) vi phạm khe cách tối thiểu g=${g} mm.`,
            placements: [a.idx, b.idx],
          });
        }
      }
    }
  }

  // Kit completeness check
  const kits = new Map<
    number,
    { indices: number[]; counts: Map<string, number> }
  >();

  for (let i = 0; i < solution.placements.length; i++) {
    const pl = solution.placements[i];
    if (!Number.isInteger(pl.kit)) continue;
    let entry = kits.get(pl.kit);
    if (!entry) {
      entry = { indices: [], counts: new Map() };
      kits.set(pl.kit, entry);
    }
    entry.indices.push(i);
    entry.counts.set(pl.piece, (entry.counts.get(pl.piece) ?? 0) + 1);
  }

  const sortedKitIds = [...kits.keys()].sort((x, y) => x - y);
  for (const kitId of sortedKitIds) {
    const entry = kits.get(kitId)!;
    if (kitId < 0) {
      errors.push({
        code: 'INCOMPLETE_KIT',
        message: `Bộ ${kitId} có chỉ số bộ âm không hợp lệ.`,
        placements: entry.indices,
      });
      continue;
    }

    const diffs: string[] = [];
    for (const def of problem.pieces) {
      const actual = entry.counts.get(def.id) ?? 0;
      if (actual !== def.count) {
        diffs.push(`${def.id}: ${actual}/${def.count}`);
      }
    }
    for (const [pieceId, actual] of entry.counts) {
      if (!pieceMap.has(pieceId)) {
        diffs.push(`${pieceId}: ${actual}/0`);
      }
    }

    if (diffs.length > 0) {
      errors.push({
        code: 'INCOMPLETE_KIT',
        message: `Bộ ${kitId} không đủ/sai số lượng mảnh (${diffs.join(', ')}).`,
        placements: entry.indices,
      });
    }
  }

  const sheetArea = L * W;
  const valid = errors.length === 0;
  if (!valid) {
    return {
      valid: false,
      n: 0,
      A,
      WA: sheetArea,
      util: 0,
      errors,
    };
  }

  const n = kits.size;
  const usedArea = n * A;
  const WA = sheetArea - usedArea;
  const util = sheetArea > 0 ? usedArea / sheetArea : 0;

  return {
    valid: true,
    n,
    A,
    WA,
    util,
    errors,
  };
}
