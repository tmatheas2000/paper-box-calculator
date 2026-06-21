import { Injectable } from '@angular/core';

import {
  DEFAULT_MANUFACTURING_COST,
  GSM_VALUES,
  MAX_DIMENSION_INCHES,
  MAX_MANUFACTURING_COST,
  MAX_QUANTITY,
  MIN_DIMENSION_INCHES,
  MIN_MANUFACTURING_COST,
  MIN_QUANTITY,
  PLY_VALUES,
} from '../../domain/paper-box/paper-box.constants';
import {
  calculatePaperBoxByMode,
  isCalculatorMode,
  isGsmValue,
  isPlyValue,
  isTopBottomStyle,
} from '../../domain/paper-box/paper-box-calculator';
import {
  CalculatorMode,
  GsmValue,
  PaperBoxCalculationRequest,
  PaperBoxCalculationResult,
  PlyValue,
} from '../../domain/paper-box/paper-box.types';

export type PaperBoxFieldName =
  | 'lengthInches'
  | 'breadthInches'
  | 'heightInches'
  | 'mode'
  | 'style'
  | 'ply'
  | 'topPly'
  | 'bottomPly'
  | 'gsm'
  | 'quantity'
  | 'manufacturingCost';

export interface PaperBoxValidationError {
  field: PaperBoxFieldName;
  message: string;
}

export interface PaperBoxCalculationOutcome {
  success: true;
  result: PaperBoxCalculationResult;
}

export interface PaperBoxCalculationFailure {
  success: false;
  errors: PaperBoxValidationError[];
}

export type PaperBoxCalculationResponse = PaperBoxCalculationOutcome | PaperBoxCalculationFailure;

@Injectable({ providedIn: 'root' })
export class PaperBoxCalculatorService {
  calculate(input: PaperBoxCalculationRequest): PaperBoxCalculationResponse {
    const errors = this.validate(input);

    if (errors.length > 0) {
      return { success: false, errors };
    }

    return {
      success: true,
      result: calculatePaperBoxByMode(input),
    };
  }

  createDefaultManufacturingCost(): number {
    return DEFAULT_MANUFACTURING_COST;
  }

  private validate(input: PaperBoxCalculationRequest): PaperBoxValidationError[] {
    const errors: PaperBoxValidationError[] = [];
    this.validateMode(input.mode, errors);

    this.validateDimension(input.lengthInches, 'lengthInches', 'Length', errors);
    this.validateDimension(input.breadthInches, 'breadthInches', 'Breadth', errors);
    this.validateDimension(input.heightInches, 'heightInches', 'Height', errors);

    if (input.mode === 'master') {
      this.validatePly(input.ply, 'ply', 'Ply', errors);
    }

    if (input.mode === 'topBottom') {
      this.validateStyle(input.style, errors);
      this.validatePly(input.topPly, 'topPly', 'Top ply', errors);
      this.validatePly(input.bottomPly, 'bottomPly', 'Bottom ply', errors);
    }

    this.validateGsm(input.gsm, errors);
    this.validateQuantity(input.quantity, errors);
    this.validateManufacturingCost(input.manufacturingCost, errors);

    return errors;
  }

  private validateDimension(
    value: number,
    field: 'lengthInches' | 'breadthInches' | 'heightInches',
    label: string,
    errors: PaperBoxValidationError[],
  ): void {
    if (!Number.isFinite(value)) {
      errors.push({ field, message: `${label} must be a valid number.` });
      return;
    }

    if (value < MIN_DIMENSION_INCHES || value > MAX_DIMENSION_INCHES) {
      errors.push({
        field,
        message: `${label} must be between ${MIN_DIMENSION_INCHES} and ${MAX_DIMENSION_INCHES} inches.`,
      });
    }
  }

  private validateMode(mode: CalculatorMode, errors: PaperBoxValidationError[]): void {
    if (!isCalculatorMode(mode)) {
      errors.push({ field: 'mode', message: 'Select a valid calculator mode.' });
    }
  }

  private validateStyle(style: string, errors: PaperBoxValidationError[]): void {
    if (!isTopBottomStyle(style)) {
      errors.push({ field: 'style', message: 'Select a valid box style (printed or plain).' });
    }
  }

  private validatePly(
    ply: PlyValue,
    field: 'ply' | 'topPly' | 'bottomPly',
    label: string,
    errors: PaperBoxValidationError[],
  ): void {
    if (!isPlyValue(ply) || !PLY_VALUES.includes(ply)) {
      errors.push({ field, message: `${label} must be a valid value (3, 5, or 7).` });
    }
  }

  private validateGsm(gsm: GsmValue, errors: PaperBoxValidationError[]): void {
    if (!isGsmValue(gsm) || !GSM_VALUES.includes(gsm)) {
      errors.push({ field: 'gsm', message: 'Select a valid GSM (100, 120, 150, or 180).' });
    }
  }

  private validateQuantity(quantity: number, errors: PaperBoxValidationError[]): void {
    if (!Number.isFinite(quantity) || !Number.isInteger(quantity)) {
      errors.push({ field: 'quantity', message: 'Quantity must be a whole number.' });
      return;
    }

    if (quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
      errors.push({
        field: 'quantity',
        message: `Quantity must be between ${MIN_QUANTITY} and ${MAX_QUANTITY}.`,
      });
    }
  }

  private validateManufacturingCost(
    manufacturingCost: number,
    errors: PaperBoxValidationError[],
  ): void {
    if (!Number.isFinite(manufacturingCost)) {
      errors.push({
        field: 'manufacturingCost',
        message: 'Manufacturing cost must be a valid number.',
      });
      return;
    }

    if (
      manufacturingCost < MIN_MANUFACTURING_COST ||
      manufacturingCost > MAX_MANUFACTURING_COST
    ) {
      errors.push({
        field: 'manufacturingCost',
        message: `Manufacturing cost must be between ${MIN_MANUFACTURING_COST} and ${MAX_MANUFACTURING_COST}.`,
      });
    }
  }
}
