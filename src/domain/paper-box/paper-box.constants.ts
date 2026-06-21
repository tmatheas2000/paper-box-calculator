export const PLY_VALUES = ['3', '5', '7'] as const;
export const GSM_VALUES = ['100', '120', '150', '180'] as const;
export const CALCULATOR_MODES = ['master', 'topBottom'] as const;
export const TOP_BOTTOM_STYLES = ['printed', 'plain'] as const;

export const DOUBLE_JOINT_THRESHOLD_INCHES = 33;
export const REEL_SIZE_OFFSET_INCHES = 1;
export const CUTTING_SIZE_OFFSET_INCHES = 2.5;
export const WEIGHT_DIVISOR_PRIMARY = 1500;
export const WEIGHT_DIVISOR_SECONDARY = 1000;
export const FORMULA_DIVISOR = 1550;
export const DEFAULT_MANUFACTURING_COST = 54;

export const MIN_DIMENSION_INCHES = 0.1;
export const MAX_DIMENSION_INCHES = 500;
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 1_000_000;
export const MIN_MANUFACTURING_COST = 0;
export const MAX_MANUFACTURING_COST = 10_000;

export const GSM_TABLE = {
  '3': { '100': 350, '120': 420, '150': 525, '180': 630 },
  '5': { '100': 600, '120': 720, '150': 900, '180': 1080 },
  '7': { '100': 850, '120': 1020, '150': 1275, '180': 1530 },
} as const;

export const PRINTED_TOP_GSM_TABLE = {
  '3': { '100': 250, '120': 300, '150': 375, '180': 450 },
  '5': { '100': 500, '120': 600, '150': 750, '180': 900 },
  '7': { '100': 750, '120': 900, '150': 1125, '180': 1350 },
} as const;

export const PLY_INFO = {
  '3': { liners: 1, sheets: 1 },
  '5': { liners: 2, sheets: 1 },
  '7': { liners: 3, sheets: 1 },
} as const;
