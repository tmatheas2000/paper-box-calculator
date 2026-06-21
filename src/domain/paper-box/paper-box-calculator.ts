import {
  CALCULATOR_MODES,
  CUTTING_SIZE_OFFSET_INCHES,
  DOUBLE_JOINT_THRESHOLD_INCHES,
  FORMULA_DIVISOR,
  GSM_TABLE,
  PRINTED_TOP_GSM_TABLE,
  PLY_INFO,
  REEL_SIZE_OFFSET_INCHES,
  TOP_BOTTOM_STYLES,
  WEIGHT_DIVISOR_PRIMARY,
  WEIGHT_DIVISOR_SECONDARY,
} from './paper-box.constants';
import {
  BoxTypeLabel,
  CalculatorMode,
  GsmValue,
  PaperBoxCalculationInput,
  PaperBoxCalculationRequest,
  PaperBoxCalculationResult,
  PaperBoxDimensions,
  PaperBoxLivePreview,
  PlyComposition,
  PlyValue,
  TopBottomPaperBoxCalculationInput,
  TopBottomStyle,
} from './paper-box.types';

export function isPlyValue(value: string): value is PlyValue {
  return value === '3' || value === '5' || value === '7';
}

export function isGsmValue(value: string): value is GsmValue {
  return value === '100' || value === '120' || value === '150' || value === '180';
}

export function isCalculatorMode(value: string): value is CalculatorMode {
  return CALCULATOR_MODES.includes(value as CalculatorMode);
}

export function isTopBottomStyle(value: string): value is TopBottomStyle {
  return TOP_BOTTOM_STYLES.includes(value as TopBottomStyle);
}

export function resolveTotalGsm(ply: PlyValue, gsm: GsmValue): number {
  return GSM_TABLE[ply][gsm];
}

export function resolveTopBottomTopGsm(style: TopBottomStyle, topPly: PlyValue, gsm: GsmValue): number {
  if (style === 'printed') {
    return PRINTED_TOP_GSM_TABLE[topPly][gsm];
  }

  return GSM_TABLE[topPly][gsm];
}

export function resolveTopBottomBottomGsm(bottomPly: PlyValue, gsm: GsmValue): number {
  return GSM_TABLE[bottomPly][gsm];
}

export function resolvePlyComposition(ply: PlyValue): PlyComposition {
  return PLY_INFO[ply];
}

export function isDoubleJoint(lengthInches: number, breadthInches: number): boolean {
  return lengthInches + breadthInches >= DOUBLE_JOINT_THRESHOLD_INCHES;
}

export function resolveBoxTypeLabel(lengthInches: number, breadthInches: number): BoxTypeLabel | null {
  if (lengthInches <= 0 || breadthInches <= 0) {
    return null;
  }

  return isDoubleJoint(lengthInches, breadthInches) ? 'Double Joint' : 'Single Joint';
}

export function resolveJointMultiplier(lengthInches: number, breadthInches: number): 1 | 2 {
  return isDoubleJoint(lengthInches, breadthInches) ? 2 : 1;
}

export function computeReelSizeInches(breadthInches: number, heightInches: number): number {
  return breadthInches + heightInches + REEL_SIZE_OFFSET_INCHES;
}

export function computeCuttingSizeInches(lengthInches: number, breadthInches: number): number {
  return lengthInches + breadthInches + CUTTING_SIZE_OFFSET_INCHES;
}

export function computeTopBottomReelSizeInches(breadthInches: number, heightInches: number): number {
  return breadthInches + 2 * heightInches + REEL_SIZE_OFFSET_INCHES;
}

export function computeTopBottomCuttingSizeInches(lengthInches: number, heightInches: number): number {
  return lengthInches + 2 * heightInches + REEL_SIZE_OFFSET_INCHES;
}

export function buildLivePreview(
  dimensions: PaperBoxDimensions,
  ply: PlyValue,
  gsm: GsmValue,
  quantity: number,
): PaperBoxLivePreview | null {
  const { lengthInches, breadthInches, heightInches } = dimensions;

  if (lengthInches <= 0 || breadthInches <= 0 || heightInches <= 0 || quantity <= 0) {
    return null;
  }

  const plyComposition = resolvePlyComposition(ply);
  const jointMultiplier = resolveJointMultiplier(lengthInches, breadthInches);
  const doubleJoint = jointMultiplier === 2;

  return {
    reelSizeInches: computeReelSizeInches(breadthInches, heightInches),
    cuttingSizeInches: computeCuttingSizeInches(lengthInches, breadthInches),
    isDoubleJoint: doubleJoint,
    boxTypeLabel: doubleJoint ? 'Double Joint' : 'Single Joint',
    jointMultiplier,
    totalGsm: resolveTotalGsm(ply, gsm),
    plyComposition,
    totalLiners: plyComposition.liners * quantity,
    totalSheets: plyComposition.sheets * quantity,
  };
}

function formatWeight(value: number): string {
  return value.toFixed(3);
}

function formatFormulaResult(value: number): string {
  return value.toFixed(4);
}

function buildWeightFormula(
  reelSize: number,
  cuttingSize: number,
  totalGsm: number,
  jointMultiplier: number,
  quantity?: number,
): string {
  const base = `(${reelSize} × ${cuttingSize} × ${totalGsm} / ${WEIGHT_DIVISOR_PRIMARY} / ${WEIGHT_DIVISOR_SECONDARY})`;
  const withJoint = jointMultiplier === 2 ? `${base} × 2` : base;

  if (quantity === undefined) {
    return withJoint;
  }

  return jointMultiplier === 2 ? `${withJoint} × ${quantity}` : `${base} × ${quantity}`;
}

export function calculatePaperBox(input: PaperBoxCalculationInput): PaperBoxCalculationResult {
  const { lengthInches, breadthInches, heightInches, ply, gsm, quantity, manufacturingCost } =
    input;

  const reelSizeInches = computeReelSizeInches(breadthInches, heightInches);
  const cuttingSizeInches = computeCuttingSizeInches(lengthInches, breadthInches);
  const totalGsm = resolveTotalGsm(ply, gsm);
  const jointMultiplier = resolveJointMultiplier(lengthInches, breadthInches);
  const doubleJoint = jointMultiplier === 2;
  const plyComposition = resolvePlyComposition(ply);

  const baseWeight =
    (reelSizeInches * cuttingSizeInches * totalGsm) /
    WEIGHT_DIVISOR_PRIMARY /
    WEIGHT_DIVISOR_SECONDARY;
  const weightSingleBox = doubleJoint ? baseWeight * 2 : baseWeight;
  const weightReel = doubleJoint ? baseWeight * 2 * quantity : baseWeight * quantity;
  const formulaResult =
    ((reelSizeInches * cuttingSizeInches * totalGsm) / FORMULA_DIVISOR / WEIGHT_DIVISOR_SECONDARY) *
    jointMultiplier *
    manufacturingCost;

  return {
    mode: 'master',
    reelSizeInches,
    cuttingSizeInches,
    totalGsm,
    totalLiners: plyComposition.liners * quantity,
    totalSheets: plyComposition.sheets * quantity,
    weightSingleBoxKg: formatWeight(weightSingleBox),
    weightReelKg: formatWeight(weightReel),
    formulaResult: formatFormulaResult(formulaResult),
    isDoubleJoint: doubleJoint,
    quantity,
    boxTypeLabel: doubleJoint ? 'Double Joint' : 'Single Joint',
    weightSingleBoxFormula: buildWeightFormula(
      reelSizeInches,
      cuttingSizeInches,
      totalGsm,
      jointMultiplier,
    ),
    weightReelFormula: buildWeightFormula(
      reelSizeInches,
      cuttingSizeInches,
      totalGsm,
      jointMultiplier,
      quantity,
    ),
  };
}

export function calculateTopBottomPaperBox(
  input: TopBottomPaperBoxCalculationInput,
): PaperBoxCalculationResult {
  const { lengthInches, breadthInches, heightInches, style, topPly, bottomPly, gsm, quantity, manufacturingCost } =
    input;
  const reelSizeInches = computeTopBottomReelSizeInches(breadthInches, heightInches);
  const cuttingSizeInches = computeTopBottomCuttingSizeInches(lengthInches, heightInches);
  const topGsm = resolveTopBottomTopGsm(style, topPly, gsm);
  const bottomGsm = resolveTopBottomBottomGsm(bottomPly, gsm);

  const topWeight = (reelSizeInches * cuttingSizeInches * topGsm) / FORMULA_DIVISOR / WEIGHT_DIVISOR_SECONDARY;
  const bottomWeight = (reelSizeInches * cuttingSizeInches * bottomGsm) / FORMULA_DIVISOR / WEIGHT_DIVISOR_SECONDARY;
  const weightSingleBox = topWeight + bottomWeight;
  const weightReel = weightSingleBox * quantity;
  const formulaResult = weightSingleBox * manufacturingCost;

  const topComposition = resolvePlyComposition(topPly);
  const bottomComposition = resolvePlyComposition(bottomPly);
  const topSheetsPerBox = style === 'printed' ? 0 : 1;
  const bottomSheetsPerBox = 1;
  const totalLiners = (topComposition.liners + bottomComposition.liners) * quantity;
  const totalSheets = (topSheetsPerBox + bottomSheetsPerBox) * quantity;

  return {
    mode: 'topBottom',
    reelSizeInches,
    cuttingSizeInches,
    totalGsm: `${topGsm} + ${bottomGsm}`,
    topGsm,
    bottomGsm,
    totalLiners,
    totalSheets,
    weightSingleBoxKg: formatWeight(weightSingleBox),
    weightReelKg: formatWeight(weightReel),
    formulaResult: formatFormulaResult(formulaResult),
    isDoubleJoint: false,
    quantity,
    boxTypeLabel: 'Single Joint',
    style,
    weightSingleBoxFormula: `(${reelSizeInches} × ${cuttingSizeInches} × ${topGsm} / ${FORMULA_DIVISOR} / ${WEIGHT_DIVISOR_SECONDARY}) + (${reelSizeInches} × ${cuttingSizeInches} × ${bottomGsm} / ${FORMULA_DIVISOR} / ${WEIGHT_DIVISOR_SECONDARY})`,
    weightReelFormula: `${formatWeight(weightSingleBox)} × ${quantity}`,
  };
}

export function calculatePaperBoxByMode(input: PaperBoxCalculationRequest): PaperBoxCalculationResult {
  if (input.mode === 'topBottom') {
    return calculateTopBottomPaperBox(input);
  }

  return calculatePaperBox(input);
}
