import {
  PaperBoxCalculationRequest,
  PaperBoxCalculationResult,
} from '../../domain/paper-box/paper-box.types';

export interface PaperBoxReportSnapshot {
  generatedAtIso: string;
  input: PaperBoxCalculationRequest;
  result: PaperBoxCalculationResult;
}

export interface PaperBoxReportRow {
  label: string;
  value: string;
}
