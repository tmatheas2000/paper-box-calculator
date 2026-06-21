import { describe, expect, it } from 'vitest';

import {
  buildCsvContent,
  buildInputRows,
  buildReportSnapshot,
} from './paper-box-report.builder';
import { PaperBoxCalculationRequest, PaperBoxCalculationResult } from '../../domain/paper-box/paper-box.types';

describe('paper-box-report.builder', () => {
  const input: PaperBoxCalculationRequest = {
    mode: 'master',
    lengthInches: 30,
    breadthInches: 20,
    heightInches: 10,
    ply: '3',
    gsm: '100',
    quantity: 500,
    manufacturingCost: 54,
  };

  const result: PaperBoxCalculationResult = {
    mode: 'master',
    reelSizeInches: 31,
    cuttingSizeInches: 52.5,
    totalGsm: 350,
    totalLiners: 500,
    totalSheets: 500,
    weightSingleBoxKg: '0.380',
    weightReelKg: '189.875',
    formulaResult: '19.8450',
    isDoubleJoint: false,
    quantity: 500,
    boxTypeLabel: 'Single Joint',
    weightSingleBoxFormula: '(31 × 52.5 × 350 / 1500 / 1000)',
    weightReelFormula: '(31 × 52.5 × 350 / 1500 / 1000) × 500',
  };

  it('test_buildInputRows_formats_dimensions', () => {
    const snapshot = buildReportSnapshot(input, result);
    const rows = buildInputRows(snapshot);

    expect(rows.find((row) => row.label === 'Length')?.value).toBe('30"');
    expect(rows.find((row) => row.label === 'Ply')?.value).toBe('3 ply');
  });

  it('test_buildCsvContent_includes_sections', () => {
    const snapshot = buildReportSnapshot(input, result);
    const csv = buildCsvContent(snapshot);

    expect(csv).toContain('Inputs');
    expect(csv).toContain('Results');
    expect(csv).toContain('Weight (single box),0.380 kg');
  });
});
