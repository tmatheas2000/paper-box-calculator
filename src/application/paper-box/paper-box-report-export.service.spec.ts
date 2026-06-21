import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import { buildReportSnapshot } from './paper-box-report.builder';
import { PaperBoxReportExportService } from './paper-box-report-export.service';
import {
  PaperBoxCalculationInput,
  PaperBoxCalculationResult,
} from '../../domain/paper-box/paper-box.types';

describe('PaperBoxReportExportService', () => {
  let service: PaperBoxReportExportService;
  let anchorClick: ReturnType<typeof vi.fn>;

  const input: PaperBoxCalculationInput = {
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

  beforeEach(() => {
    anchorClick = vi.fn();
    vi.spyOn(document, 'createElement').mockReturnValue({
      click: anchorClick,
      rel: '',
      download: '',
      href: '',
    } as unknown as HTMLAnchorElement);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);

    TestBed.configureTestingModule({});
    service = TestBed.inject(PaperBoxReportExportService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('test_downloadCsv_triggers_browser_download', () => {
    const snapshot = buildReportSnapshot(input, result);

    service.downloadCsv(snapshot);

    expect(anchorClick).toHaveBeenCalled();
  });
});
