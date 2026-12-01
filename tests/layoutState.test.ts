import { describe, expect, it } from 'vitest';
import { GARMENT_PRESETS } from '../src/data/presets.ts';
import {
  countPlacedByPiece,
  createPlacedItem,
  formatFriendlyError,
  getAssemblyPieceStates,
  nextKitIndex,
  nextRotation,
  snapValue,
} from '../src/utils/layoutState.ts';

describe('layoutState helpers', () => {
  it('snaps coordinates to configured step or 1mm when snap is off', () => {
    expect(snapValue(13, 5)).toBe(15);
    expect(snapValue(12, 5)).toBe(10);
    expect(snapValue(12.6, null)).toBe(13);
  });

  it('cycles rotations counter-clockwise by 90 degrees', () => {
    expect(nextRotation(0)).toBe(90);
    expect(nextRotation(90)).toBe(180);
    expect(nextRotation(180)).toBe(270);
    expect(nextRotation(270)).toBe(0);
  });

  it('assigns incremental kit indices and counts placed pieces', () => {
    const preset = GARMENT_PRESETS.shirt;
    const item1 = createPlacedItem(preset, 'collar', [], 'u1', { x: 150, y: 80 }, 5)!;
    expect(item1.kit).toBe(1);

    const item2 = createPlacedItem(preset, 'collar', [item1], 'u2', undefined, 5)!;
    expect(item2.kit).toBe(2);
    expect(nextKitIndex([item1, item2], 'collar', 1)).toBe(3);

    const counts = countPlacedByPiece([item1, item2]);
    expect(counts.get('collar')).toBe(2);

    const states = getAssemblyPieceStates(preset, [item1], new Set([0]));
    const collarState = states.find((s) => s.id === 'collar')!;
    expect(collarState.isPresent).toBe(true);
    expect(collarState.hasError).toBe(true);
  });

  it('formats checker errors into clear Vietnamese without raw piece IDs', () => {
    const preset = GARMENT_PRESETS.shirt;
    const item1 = createPlacedItem(preset, 'collar', [], 'u1', { x: 150, y: 80 }, 5)!;
    const friendly = formatFriendlyError(
      {
        code: 'INCOMPLETE_KIT',
        message: 'Bộ #1 chưa hoàn chỉnh (front_left: 0/1)',
        placements: [0],
      },
      preset,
      [item1],
    );
    expect(friendly.title).toBe('Bộ chưa đủ mảnh');
    expect(friendly.detail).toContain('Thân trước trái');
    expect(friendly.detail).not.toContain('front_left');

    const friendlyEn = formatFriendlyError(
      {
        code: 'INCOMPLETE_KIT',
        message: 'Bộ #1 chưa hoàn chỉnh (front_left: 0/1)',
        placements: [0],
      },
      preset,
      [item1],
      'en',
    );
    expect(friendlyEn.title).toBe('Incomplete Set');
    expect(friendlyEn.detail).toContain('Front Left');
  });
});
