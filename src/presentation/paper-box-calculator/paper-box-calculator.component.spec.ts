import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { PaperBoxCalculatorComponent } from './paper-box-calculator.component';

describe('PaperBoxCalculatorComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaperBoxCalculatorComponent],
    }).compileComponents();
  });

  it('test_component_renders_title', async () => {
    const fixture = TestBed.createComponent(PaperBoxCalculatorComponent);
    await fixture.whenStable();

    const title = fixture.nativeElement.querySelector('h1');
    expect(title?.textContent).toContain('Corrugated Box Rate Calculator');
  });

  it('test_calculate_shows_results_for_valid_form', async () => {
    const fixture = TestBed.createComponent(PaperBoxCalculatorComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component['form'].setValue({
      lengthInches: '20',
      breadthInches: '12',
      heightInches: '10',
      ply: '3',
      gsm: '100',
      quantity: '500',
      manufacturingCost: '54',
    });

    component['onCalculate']();
    fixture.detectChanges();

    const results = fixture.nativeElement.querySelector('.results');
    expect(results).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('0.185');
    expect(fixture.nativeElement.textContent).toContain('Single Joint');
  });

  it('test_calculate_shows_validation_errors_for_empty_form', async () => {
    const fixture = TestBed.createComponent(PaperBoxCalculatorComponent);
    fixture.detectChanges();

    fixture.componentInstance['onCalculate']();
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert).toBeTruthy();
    expect(fixture.componentInstance['calculationResult']()).toBeNull();
  });
});
