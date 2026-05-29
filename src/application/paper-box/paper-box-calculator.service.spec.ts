import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { PaperBoxCalculatorService } from './paper-box-calculator.service';
import { PaperBoxCalculationInput } from '../../domain/paper-box/paper-box.types';

describe('PaperBoxCalculatorService', () => {
  let service: PaperBoxCalculatorService;

  const validInput: PaperBoxCalculationInput = {
    lengthInches: 20,
    breadthInches: 12,
    heightInches: 10,
    ply: '3',
    gsm: '100',
    quantity: 500,
    manufacturingCost: 54,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PaperBoxCalculatorService);
  });

  it('test_calculate_success_returns_result_for_valid_input', () => {
    const response = service.calculate(validInput);

    expect(response.success).toBe(true);
    if (response.success) {
      expect(response.result.weightSingleBoxKg).toBe('0.185');
    }
  });

  it('test_calculate_failure_when_quantity_missing', () => {
    const response = service.calculate({ ...validInput, quantity: 0 });

    expect(response.success).toBe(false);
    if (!response.success) {
      expect(response.errors.some((error) => error.field === 'quantity')).toBe(true);
    }
  });

  it('test_calculate_failure_when_dimension_out_of_range', () => {
    const response = service.calculate({ ...validInput, lengthInches: 0 });

    expect(response.success).toBe(false);
    if (!response.success) {
      expect(response.errors.some((error) => error.field === 'lengthInches')).toBe(true);
    }
  });
});
