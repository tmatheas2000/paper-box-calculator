import { GSM_VALUES, PLY_VALUES } from './paper-box.constants';

export type PlyValue = (typeof PLY_VALUES)[number];
export type GsmValue = (typeof GSM_VALUES)[number];

export type BoxTypeLabel = 'Double Joint' | 'Single Joint';

export interface PlyComposition {
  liners: number;
  sheets: number;
}

export interface PaperBoxDimensions {
  lengthInches: number;
  breadthInches: number;
  heightInches: number;
}

export interface PaperBoxCalculationInput extends PaperBoxDimensions {
  ply: PlyValue;
  gsm: GsmValue;
  quantity: number;
  manufacturingCost: number;
}

export interface PaperBoxLivePreview {
  reelSizeInches: number;
  cuttingSizeInches: number;
  isDoubleJoint: boolean;
  boxTypeLabel: BoxTypeLabel;
  jointMultiplier: 1 | 2;
  totalGsm: number;
  plyComposition: PlyComposition;
  totalLiners: number;
  totalSheets: number;
}

export interface PaperBoxCalculationResult {
  reelSizeInches: number;
  cuttingSizeInches: number;
  totalGsm: number;
  totalLiners: number;
  totalSheets: number;
  weightSingleBoxKg: string;
  weightReelKg: string;
  formulaResult: string;
  isDoubleJoint: boolean;
  quantity: number;
  boxTypeLabel: BoxTypeLabel;
  weightSingleBoxFormula: string;
  weightReelFormula: string;
}
