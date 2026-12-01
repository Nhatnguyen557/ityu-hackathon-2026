import { describe, expect, it } from 'vitest';
import { check } from '../src/checker.ts';
import {
  GARMENT_PRESETS,
  getScaledPreset,
  presetToProblem,
} from '../src/data/presets.ts';
import { allIntegers, area, isSimple, rotate, type Rotation } from '../src/geometry.ts';

function normalizePolyKey(poly: [number, number][]): string {
  const minX = Math.min(...poly.map(([x]) => x));
  const minY = Math.min(...poly.map(([, y]) => y));
  return poly
    .map(([x, y]) => `${x - minX},${y - minY}`)
    .sort()
    .join(';');
}

describe('garment presets', () => {
  it('defines valid simple integer polygons for both shirt and pants presets', () => {
    for (const preset of Object.values(GARMENT_PRESETS)) {
      expect(preset.pieces.length).toBeGreaterThanOrEqual(5);
      for (const piece of preset.pieces) {
        expect(allIntegers(piece.polygon)).toBe(true);
        expect(isSimple(piece.polygon)).toBe(true);
        expect(area(piece.polygon)).toBeGreaterThan(0);
        expect(piece.assemblySlot.points.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('proves left/right asymmetric pieces never match under 0/90/180/270 rotations', () => {
    const shirt = GARMENT_PRESETS.shirt;
    const left = shirt.pieces.find((p) => p.id === 'front_left')!;
    const right = shirt.pieces.find((p) => p.id === 'front_right')!;
    const rightKey = normalizePolyKey(right.polygon);

    for (const rot of [0, 90, 180, 270] as Rotation[]) {
      const rotatedLeft = rotate(left.polygon, rot);
      expect(normalizePolyKey(rotatedLeft)).not.toBe(rightKey);
    }
  });

  it('packs 1 complete valid shirt kit on the configured 1200x800 sheet', () => {
    const preset = GARMENT_PRESETS.shirt;
    const problem = presetToProblem(preset);
    const result = check(problem, {
      placements: [
        { piece: 'front_left', kit: 1, rot: 0, x: 0, y: 0 },
        { piece: 'front_right', kit: 1, rot: 0, x: 220, y: 0 },
        { piece: 'back_body', kit: 1, rot: 0, x: 440, y: 0 },
        { piece: 'sleeve_left', kit: 1, rot: 0, x: 800, y: 0 },
        { piece: 'sleeve_right', kit: 1, rot: 0, x: 1000, y: 0 },
        { piece: 'collar', kit: 1, rot: 0, x: 0, y: 300 },
      ],
    });

    expect(result.valid).toBe(true);
    expect(result.n).toBe(1);
    expect(result.errors).toEqual([]);
    expect(result.util).toBeGreaterThan(0);
  });

  it('packs 1 complete valid pants kit on the configured 1200x800 sheet', () => {
    const preset = GARMENT_PRESETS.pants;
    const problem = presetToProblem(preset);
    const result = check(problem, {
      placements: [
        { piece: 'leg_front_left', kit: 1, rot: 0, x: 0, y: 0 },
        { piece: 'leg_front_right', kit: 1, rot: 0, x: 200, y: 0 },
        { piece: 'leg_back_left', kit: 1, rot: 0, x: 400, y: 0 },
        { piece: 'leg_back_right', kit: 1, rot: 0, x: 620, y: 0 },
        { piece: 'waistband', kit: 1, rot: 0, x: 0, y: 410 },
      ],
    });

    expect(result.valid).toBe(true);
    expect(result.n).toBe(1);
    expect(result.errors).toEqual([]);
    expect(result.util).toBeGreaterThan(0);
  });

  it('scales garment presets cleanly to integer simple polygons for S, M, L, XL', () => {
    for (const sizeId of ['S', 'M', 'L', 'XL'] as const) {
      const scaled = getScaledPreset('shirt', sizeId);
      for (const piece of scaled.pieces) {
        expect(allIntegers(piece.polygon)).toBe(true);
        expect(isSimple(piece.polygon)).toBe(true);
      }
    }
  });
});
