import { describe, expect, it } from 'vitest';

import {
  buildLivePreview,
  calculatePaperBoxByMode,
  calculatePaperBox,
  calculateTopBottomPaperBox,
  computeCuttingSizeInches,
  computeReelSizeInches,
  computeTopBottomCuttingSizeInches,
  computeTopBottomReelSizeInches,
  isDoubleJoint,
  resolveTotalGsm,
} from './paper-box-calculator';
import { PaperBoxCalculationInput } from './paper-box.types';

describe('paper-box-calculator domain', () => {
  const validInput: PaperBoxCalculationInput = {
    mode: 'master',
    lengthInches: 20,
    breadthInches: 12,
    heightInches: 10,
    ply: '3',
    gsm: '100',
    quantity: 500,
    manufacturingCost: 54,
  };

  it('test_computeReelSizeInches_adds_breadth_height_and_offset', () => {
    expect(computeReelSizeInches(20, 10)).toBe(31);
  });

  it('test_computeCuttingSizeInches_adds_length_breadth_and_offset', () => {
    expect(computeCuttingSizeInches(30, 20)).toBe(52.5);
  });

  it('test_computeTopBottom_sizes_use_height_twice', () => {
    expect(computeTopBottomReelSizeInches(20, 10)).toBe(41);
    expect(computeTopBottomCuttingSizeInches(30, 10)).toBe(51);
  });

  it('test_isDoubleJoint_true_when_length_plus_breadth_at_threshold', () => {
    expect(isDoubleJoint(20, 13)).toBe(true);
  });

  it('test_isDoubleJoint_false_when_below_threshold', () => {
    expect(isDoubleJoint(20, 12)).toBe(false);
  });

  it('test_resolveTotalGsm_returns_lookup_value', () => {
    expect(resolveTotalGsm('5', '150')).toBe(900);
  });

  it('test_calculatePaperBox_single_joint_matches_reference_formula', () => {
    const result = calculatePaperBox(validInput);

    expect(result.reelSizeInches).toBe(23);
    expect(result.cuttingSizeInches).toBe(34.5);
    expect(result.totalGsm).toBe(350);
    expect(result.totalLiners).toBe(500);
    expect(result.totalSheets).toBe(500);
    expect(result.isDoubleJoint).toBe(false);
    expect(result.weightSingleBoxKg).toBe('0.185');
    expect(result.weightReelKg).toBe('92.575');
    expect(result.formulaResult).toBe('9.6756');
  });

  it('test_calculatePaperBox_double_joint_doubles_weight', () => {
    const result = calculatePaperBox({
      ...validInput,
      lengthInches: 40,
      breadthInches: 25,
    });

    expect(result.isDoubleJoint).toBe(true);
    expect(result.boxTypeLabel).toBe('Double Joint');
    expect(parseFloat(result.weightSingleBoxKg)).toBeGreaterThan(0);
    expect(parseFloat(result.weightReelKg)).toBe(parseFloat(result.weightSingleBoxKg) * 500);
  });

  it('test_buildLivePreview_null_when_dimensions_invalid', () => {
    expect(
      buildLivePreview(
        { lengthInches: 0, breadthInches: 20, heightInches: 10 },
        '3',
        '100',
        10,
      ),
    ).toBeNull();
  });

  it('test_buildLivePreview_returns_preview_when_valid', () => {
    const preview = buildLivePreview(
      { lengthInches: 30, breadthInches: 20, heightInches: 10 },
      '5',
      '120',
      100,
    );

    expect(preview).not.toBeNull();
    expect(preview?.totalGsm).toBe(720);
    expect(preview?.totalLiners).toBe(200);
    expect(preview?.jointMultiplier).toBe(2);
  });

  it('test_calculateTopBottomPaperBox_printed_returns_expected_values', () => {
    const result = calculateTopBottomPaperBox({
      mode: 'topBottom',
      lengthInches: 20,
      breadthInches: 12,
      heightInches: 10,
      style: 'printed',
      topPly: '3',
      bottomPly: '3',
      gsm: '100',
      quantity: 500,
      manufacturingCost: 54,
    });
    expect(result.mode).toBe('topBottom');
    expect(result.topGsm).toBe(250);
    expect(result.bottomGsm).toBe(350);
    expect(result.totalSheets).toBe(500);
  });

  it('test_calculatePaperBoxByMode_dispatches_topbottom', () => {
    const result = calculatePaperBoxByMode({
      mode: 'topBottom',
      lengthInches: 20,
      breadthInches: 12,
      heightInches: 10,
      style: 'plain',
      topPly: '3',
      bottomPly: '5',
      gsm: '120',
      quantity: 10,
      manufacturingCost: 54,
    });
    expect(result.mode).toBe('topBottom');
  });
});
