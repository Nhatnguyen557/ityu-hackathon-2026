import { describe, expect, it } from 'vitest';
import deBaiHtml from '../de-bai.html?raw';
import landingCopyTs from '../src/landingCopy.ts?raw';
import landingTs from '../src/landing.ts?raw';
import landingRulesTs from '../src/landingRules.ts?raw';
import { LANDING_COPY } from '../src/landingCopy.ts';
import {
  SPECIMEN_KIT_AREA,
  SPECIMEN_PIECES,
  evaluateBoundaryDemo,
  evaluateGapDemo,
  evaluateKitDemo,
  evaluateRotationDemo,
} from '../src/landingRules.ts';

describe('landingRules', () => {
  it('proves 0/90/180/270 rotations never match a mirrored garment pattern', () => {
    for (const rot of [0, 90, 180, 270] as const) {
      const demo = evaluateRotationDemo(rot);
      expect(demo.rot).toBe(rot);
      expect(demo.poly.length).toBeGreaterThan(4);
      expect(demo.matchesMirror).toBe(false);
    }
  });

  it('evaluates exact gap g >= 1 via BigInt geometry for touching, slanted <1, and valid gaps', () => {
    expect(evaluateGapDemo('touch').pass).toBe(false);
    expect(evaluateGapDemo('slanted_fail').pass).toBe(false);
    expect(evaluateGapDemo('exact_1').pass).toBe(true);
    expect(evaluateGapDemo('gap_2').pass).toBe(true);
    expect(evaluateGapDemo('gap_5').pass).toBe(true);
  });

  it('validates boundary rule: touching sheet edge is valid, protruding fails OUT_OF_SHEET', () => {
    const touch = evaluateBoundaryDemo('touch');
    expect(touch.result.valid).toBe(true);
    expect(touch.result.errors).toEqual([]);

    const out = evaluateBoundaryDemo('out');
    expect(out.result.valid).toBe(false);
    expect(out.result.errors.some((e) => e.code === 'OUT_OF_SHEET')).toBe(true);
  });

  it('validates kit completeness rule via real checker for 0, 1, 2, 3 sleeves', () => {
    const ok = evaluateKitDemo(2);
    expect(ok.result.valid).toBe(true);
    expect(ok.result.n).toBe(1);

    for (const badCount of [0, 1, 3] as const) {
      const bad = evaluateKitDemo(badCount);
      expect(bad.result.valid).toBe(false);
      expect(bad.result.n).toBe(0);
      expect(bad.result.WA).toBe(bad.sheetL * bad.sheetW);
      expect(bad.result.errors.some((e) => e.code === 'INCOMPLETE_KIT')).toBe(
        true,
      );
    }
  });

  it('provides unpacked specimen pieces and contains zero packed solutions, 3D checker links, or WA calculator', () => {
    expect(SPECIMEN_PIECES.length).toBe(6);
    expect(SPECIMEN_KIT_AREA).toBe(299098);

    const forbiddenPattern =
      /SAMPLE_SOLUTION|placeByShelves|shelfPlacer|sample\.ts|mode=checker|Trình chấm 3D|Mở trình kiểm định 3D|calc-wa/;

    for (const content of [landingRulesTs, landingCopyTs, landingTs, deBaiHtml]) {
      expect(content).not.toMatch(forbiddenPattern);
    }
  });

  it('provides complete VI/EN formal problem copy covering all 6 specimen IDs without em-dashes', () => {
    for (const lang of ['vi', 'en'] as const) {
      const copy = LANDING_COPY[lang];
      expect(copy.sec3.errors.length).toBe(7);
      expect(copy.sec5.faqs.length).toBe(4);
      for (const piece of SPECIMEN_PIECES) {
        expect(copy.sec4.pieces[piece.id]?.label).toBeTruthy();
        expect(copy.sec4.pieces[piece.id]?.note).toBeTruthy();
      }
    }
    expect(landingCopyTs).not.toContain('—');
  });
});
