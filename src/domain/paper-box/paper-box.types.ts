import { GSM_VALUES, PLY_VALUES } from './paper-box.constants';

export type PlyValue = (typeof PLY_VALUES)[number];
export type GsmValue = (typeof GSM_VALUES)[number];
export type CalculatorMode = 'master' | 'topBottom';
export type TopBottomStyle = 'printed' | 'plain';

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
  mode: 'master';
  ply: PlyValue;
  gsm: GsmValue;
  quantity: number;
  manufacturingCost: number;
}

export interface TopBottomPaperBoxCalculationInput extends PaperBoxDimensions {
  mode: 'topBottom';
  style: TopBottomStyle;
  topPly: PlyValue;
  bottomPly: PlyValue;
  gsm: GsmValue;
  quantity: number;
  manufacturingCost: number;
}

export type PaperBoxCalculationRequest = PaperBoxCalculationInput | TopBottomPaperBoxCalculationInput;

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
  mode: CalculatorMode;
  reelSizeInches: number;
  cuttingSizeInches: number;
  totalGsm: number | string;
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
  topGsm?: number;
  bottomGsm?: number;
  style?: TopBottomStyle;
}
