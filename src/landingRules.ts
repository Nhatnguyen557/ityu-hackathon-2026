import { check, type CheckResult, type Problem, type Solution } from './checker.ts';
import {
  area,
  boundingBox,
  closestPointsBetweenPolygons,
  minDistSqAtLeast,
  rotate,
  type Point,
  type Polygon,
  type Rotation,
} from './geometry.ts';

export interface SpecimenPiece {
  id: string;
  label: string;
  count: number;
  polygon: Polygon;
  area: number;
  note: string;
}

const frontLeftPoly: Polygon = [
  [0, 0],
  [170, 0],
  [170, 310],
  [150, 316],
  [132, 330],
  [120, 355],
  [115, 390],
  [45, 374],
  [40, 335],
  [28, 298],
  [14, 275],
  [0, 260],
  [5, 130],
];

const frontRightPoly: Polygon = [...frontLeftPoly]
  .reverse()
  .map(([x, y]) => [170 - x, y]);

const backPoly: Polygon = [
  [0, 0],
  [320, 0],
  [315, 130],
  [320, 260],
  [306, 275],
  [292, 298],
  [280, 335],
  [275, 374],
  [205, 390],
  [182, 377],
  [160, 373],
  [138, 377],
  [115, 390],
  [45, 374],
  [40, 335],
  [28, 298],
  [14, 275],
  [0, 260],
  [5, 130],
];

const sleevePoly: Polygon = [
  [32, 0],
  [158, 0],
  [168, 58],
  [190, 112],
  [162, 148],
  [130, 173],
  [95, 180],
  [60, 173],
  [28, 148],
  [0, 112],
  [22, 58],
];

const collarPoly: Polygon = [
  [0, 16],
  [70, 4],
  [140, 0],
  [210, 4],
  [280, 16],
  [264, 60],
  [202, 46],
  [140, 42],
  [78, 46],
  [16, 60],
];

const pocketPoly: Polygon = [
  [45, 0],
  [90, 22],
  [90, 105],
  [0, 105],
  [0, 22],
];

export const SPECIMEN_PIECES: SpecimenPiece[] = [
  {
    id: 'than_truoc_trai',
    label: 'Thân trước trái',
    count: 1,
    polygon: frontLeftPoly,
    area: area(frontLeftPoly),
    note: 'Đa giác lõm (cổ, nách, eo)',
  },
  {
    id: 'than_truoc_phai',
    label: 'Thân trước phải',
    count: 1,
    polygon: frontRightPoly,
    area: area(frontRightPoly),
    note: 'Ảnh gương riêng, không thể lật từ mảnh trái',
  },
  {
    id: 'than_sau',
    label: 'Thân sau',
    count: 1,
    polygon: backPoly,
    area: area(backPoly),
    note: 'Đa giác lõm đối xứng hai nách',
  },
  {
    id: 'tay_ao',
    label: 'Tay áo',
    count: 2,
    polygon: sleevePoly,
    area: area(sleevePoly),
    note: 'Cần đủ 2 mảnh mỗi bộ',
  },
  {
    id: 'co_ao',
    label: 'Cổ áo',
    count: 1,
    polygon: collarPoly,
    area: area(collarPoly),
    note: 'Bản cổ cong lõm',
  },
  {
    id: 'tui_ao',
    label: 'Túi ngực',
    count: 1,
    polygon: pocketPoly,
    area: area(pocketPoly),
    note: 'Ngũ giác đáy nhọn',
  },
];

export const SPECIMEN_KIT_AREA = SPECIMEN_PIECES.reduce(
  (sum, p) => sum + p.count * p.area,
  0,
);

function normalizeToOrigin(poly: Polygon): Polygon {
  const box = boundingBox(poly);
  return poly.map(([x, y]) => [x - box.minX, y - box.minY]);
}

function samePolygonVertices(a: Polygon, b: Polygon): boolean {
  if (a.length !== b.length) return false;
  const n = a.length;
  for (let shift = 0; shift < n; shift++) {
    let fwd = true;
    let rev = true;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = a[i];
      const [bxF, byF] = b[(i + shift) % n];
      const [bxR, byR] = b[(shift - i + n) % n];
      if (ax !== bxF || ay !== byF) fwd = false;
      if (ax !== bxR || ay !== byR) rev = false;
    }
    if (fwd || rev) return true;
  }
  return false;
}

export interface RotationDemoResult {
  rot: Rotation;
  poly: Polygon;
  mirrorPoly: Polygon;
  matchesMirror: boolean;
  caption: string;
}

export function evaluateRotationDemo(rot: Rotation): RotationDemoResult {
  const rotated = normalizeToOrigin(rotate(frontLeftPoly, rot));
  const mirror = normalizeToOrigin(frontRightPoly);
  const matchesMirror = samePolygonVertices(rotated, mirror);

  return {
    rot,
    poly: rotated,
    mirrorPoly: mirror,
    matchesMirror,
    caption: `Xoay ${rot}° giữ nguyên hướng thuận tay của thân trước trái, không thể biến thành mảnh thân trước phải đối xứng gương.`,
  };
}

export type GapPreset =
  | 'touch'
  | 'slanted_fail'
  | 'exact_1'
  | 'gap_2'
  | 'gap_5';

export interface GapDemoResult {
  preset: GapPreset;
  label: string;
  polyA: Polygon;
  polyB: Polygon;
  closestP1: Point;
  closestP2: Point;
  distMm: number;
  pass: boolean;
  message: string;
}

export function evaluateGapDemo(preset: GapPreset): GapDemoResult {
  let polyA: Polygon;
  let polyB: Polygon;
  let label: string;

  if (preset === 'slanted_fail') {
    label = '0,8 mm (cạnh xiên)';
    polyA = [
      [0, 0],
      [30, 40],
      [0, 40],
    ];
    polyB = [
      [16, 20],
      [42, 20],
      [42, 0],
    ];
  } else {
    const gap =
      preset === 'touch'
        ? 0
        : preset === 'exact_1'
          ? 1
          : preset === 'gap_2'
            ? 2
            : 5;
    label = `${gap} mm`;
    polyA = [
      [0, 0],
      [40, 0],
      [40, 40],
      [0, 40],
    ];
    polyB = [
      [40 + gap, 0],
      [80 + gap, 0],
      [80 + gap, 40],
      [40 + gap, 40],
    ];
  }

  const pass = minDistSqAtLeast(polyA, polyB, 1);
  const closest = closestPointsBetweenPolygons(polyA, polyB);

  return {
    preset,
    label,
    polyA,
    polyB,
    closestP1: closest.p1,
    closestP2: closest.p2,
    distMm: closest.dist,
    pass,
    message: pass
      ? `Khoảng cách ${closest.dist.toFixed(2)} mm ≥ g (1 mm): đạt khe dao cắt.`
      : `Khoảng cách ${closest.dist.toFixed(2)} mm < g (1 mm): vi phạm GAP_VIOLATION.`,
  };
}

export interface BoundaryDemoResult {
  mode: 'touch' | 'out';
  sheetL: number;
  sheetW: number;
  poly: Polygon;
  result: CheckResult;
}

export function evaluateBoundaryDemo(
  mode: 'touch' | 'out',
): BoundaryDemoResult {
  const sheetL = 160;
  const sheetW = 100;
  const basePoly: Polygon = [
    [0, 0],
    [60, 0],
    [60, 28],
    [34, 28],
    [34, 52],
    [0, 52],
  ];
  const problem: Problem = {
    L: sheetL,
    W: sheetW,
    g: 1,
    pieces: [{ id: 'manh_mau', count: 1, polygon: basePoly }],
  };
  const x = mode === 'touch' ? 0 : -12;
  const solution: Solution = {
    placements: [{ piece: 'manh_mau', kit: 0, rot: 0, x, y: 0 }],
  };
  const poly = basePoly.map(([px, py]): Point => [px + x, py]);
  return {
    mode,
    sheetL,
    sheetW,
    poly,
    result: check(problem, solution),
  };
}

export interface KitDemoResult {
  sleeveCount: 0 | 1 | 2 | 3;
  sheetL: number;
  sheetW: number;
  placedPolys: { id: string; poly: Polygon; valid: boolean }[];
  result: CheckResult;
}

export function evaluateKitDemo(
  sleeveCount: 0 | 1 | 2 | 3,
): KitDemoResult {
  const sheetL = 220;
  const sheetW = 110;
  const thanPoly: Polygon = [
    [0, 0],
    [70, 0],
    [70, 80],
    [22, 80],
    [22, 48],
    [0, 48],
  ];
  const tayPoly: Polygon = [
    [0, 0],
    [36, 0],
    [36, 36],
    [0, 36],
  ];

  const problem: Problem = {
    L: sheetL,
    W: sheetW,
    g: 1,
    pieces: [
      { id: 'than', count: 1, polygon: thanPoly },
      { id: 'tay', count: 2, polygon: tayPoly },
    ],
  };

  const sleevePositions: Point[] = [
    [82, 12],
    [130, 12],
    [176, 12],
  ];
  const placements: Solution['placements'] = [
    { piece: 'than', kit: 0, rot: 0, x: 8, y: 12 },
  ];
  for (let i = 0; i < sleeveCount; i++) {
    placements.push({
      piece: 'tay',
      kit: 0,
      rot: 0,
      x: sleevePositions[i][0],
      y: sleevePositions[i][1],
    });
  }

  const result = check(problem, { placements });
  const placedPolys = placements.map((pl) => {
    const base = pl.piece === 'than' ? thanPoly : tayPoly;
    return {
      id: pl.piece,
      poly: base.map(([px, py]): Point => [px + pl.x, py + pl.y]),
      valid: result.valid,
    };
  });

  return {
    sleeveCount,
    sheetL,
    sheetW,
    placedPolys,
    result,
  };
}
