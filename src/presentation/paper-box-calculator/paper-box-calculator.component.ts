import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';

import { PaperBoxCalculatorService } from '../../application/paper-box/paper-box-calculator.service';
import {
  CALCULATOR_MODES,
  DEFAULT_MANUFACTURING_COST,
  GSM_VALUES,
  MAX_DIMENSION_INCHES,
  MAX_MANUFACTURING_COST,
  MAX_QUANTITY,
  MIN_DIMENSION_INCHES,
  MIN_MANUFACTURING_COST,
  MIN_QUANTITY,
  PLY_VALUES,
  TOP_BOTTOM_STYLES,
} from '../../domain/paper-box/paper-box.constants';
import {
  buildLivePreview,
  resolveBoxTypeLabel,
  resolveTopBottomBottomGsm,
  resolveTopBottomTopGsm,
  resolveJointMultiplier,
  resolvePlyComposition,
  resolveTotalGsm,
} from '../../domain/paper-box/paper-box-calculator';
import {
  CalculatorMode,
  GsmValue,
  PaperBoxCalculationResult,
  PlyValue,
  TopBottomStyle,
} from '../../domain/paper-box/paper-box.types';
import { PaperBoxFieldName } from '../../application/paper-box/paper-box-calculator.service';
import { buildReportSnapshot } from '../../application/paper-box/paper-box-report.builder';
import { PaperBoxReportExportService } from '../../application/paper-box/paper-box-report-export.service';
import { PaperBoxReportSnapshot } from '../../application/paper-box/paper-box-report.types';
import { ThemeService } from '../../application/theme/theme.service';
import { PaperBoxCalculationRequest } from '../../domain/paper-box/paper-box.types';

interface SelectOption<T extends string> {
  value: T;
  label: string;
}

@Component({
  selector: 'app-paper-box-calculator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './paper-box-calculator.component.html',
  styleUrl: './paper-box-calculator.component.scss',
})
export class PaperBoxCalculatorComponent {
  private readonly calculatorService = inject(PaperBoxCalculatorService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly reportExportService = inject(PaperBoxReportExportService);
  protected readonly themeService = inject(ThemeService);

  protected readonly resultsRegion = viewChild<ElementRef<HTMLElement>>('resultsRegion');

  protected readonly plyOptions: SelectOption<PlyValue>[] = PLY_VALUES.map((ply) => ({
    value: ply,
    label: `${ply} Ply`,
  }));

  protected readonly gsmOptions: SelectOption<GsmValue>[] = GSM_VALUES.map((gsm) => ({
    value: gsm,
    label: `${gsm} GSM`,
  }));
  protected readonly modeOptions: SelectOption<CalculatorMode>[] = CALCULATOR_MODES.map((mode) => ({
    value: mode,
    label: mode === 'master' ? 'Master Carton' : 'Top & Bottom',
  }));
  protected readonly styleOptions: SelectOption<TopBottomStyle>[] = TOP_BOTTOM_STYLES.map((style) => ({
    value: style,
    label: style === 'printed' ? 'Printed' : 'Plain',
  }));

  protected readonly form = new FormGroup({
    mode: new FormControl<CalculatorMode>('master', { nonNullable: true, validators: [Validators.required] }),
    lengthInches: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(MIN_DIMENSION_INCHES),
        Validators.max(MAX_DIMENSION_INCHES),
      ],
    }),
    breadthInches: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(MIN_DIMENSION_INCHES),
        Validators.max(MAX_DIMENSION_INCHES),
      ],
    }),
    heightInches: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(MIN_DIMENSION_INCHES),
        Validators.max(MAX_DIMENSION_INCHES),
      ],
    }),
    style: new FormControl<TopBottomStyle | ''>('', { nonNullable: true }),
    ply: new FormControl<PlyValue | ''>('', { nonNullable: true, validators: [Validators.required] }),
    topPly: new FormControl<PlyValue | ''>('', { nonNullable: true }),
    bottomPly: new FormControl<PlyValue | ''>('', { nonNullable: true }),
    gsm: new FormControl<GsmValue | ''>('', { nonNullable: true, validators: [Validators.required] }),
    quantity: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(MIN_QUANTITY),
        Validators.max(MAX_QUANTITY),
        Validators.pattern(/^\d+$/),
      ],
    }),
    manufacturingCost: new FormControl(String(DEFAULT_MANUFACTURING_COST), {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(MIN_MANUFACTURING_COST),
        Validators.max(MAX_MANUFACTURING_COST),
      ],
    }),
  });

  constructor() {
    this.syncModeValidators(this.form.controls.mode.value);
  }

  private readonly formValues = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  protected readonly fieldErrors = signal<Partial<Record<PaperBoxFieldName, string>>>({});
  protected readonly calculationResult = signal<PaperBoxCalculationResult | null>(null);
  protected readonly reportSnapshot = signal<PaperBoxReportSnapshot | null>(null);
  protected readonly formErrorSummary = signal<string[]>([]);
  protected readonly hasSubmitted = signal(false);

  protected readonly lengthValue = computed(() => this.parsePositiveNumber(this.formValues()?.lengthInches));
  protected readonly breadthValue = computed(() =>
    this.parsePositiveNumber(this.formValues()?.breadthInches),
  );
  protected readonly heightValue = computed(() => this.parsePositiveNumber(this.formValues()?.heightInches));
  protected readonly quantityValue = computed(() => this.parsePositiveInteger(this.formValues()?.quantity));

  protected readonly selectedPly = computed(() => {
    const ply = this.formValues()?.ply;
    return ply === '3' || ply === '5' || ply === '7' ? ply : null;
  });
  protected readonly selectedTopPly = computed(() => {
    const ply = this.formValues()?.topPly;
    return ply === '3' || ply === '5' || ply === '7' ? ply : null;
  });
  protected readonly selectedBottomPly = computed(() => {
    const ply = this.formValues()?.bottomPly;
    return ply === '3' || ply === '5' || ply === '7' ? ply : null;
  });
  protected readonly selectedMode = computed(() => this.formValues()?.mode ?? 'master');
  protected readonly selectedStyle = computed(() => {
    const style = this.formValues()?.style;
    return style === 'printed' || style === 'plain' ? style : null;
  });

  protected readonly selectedGsm = computed(() => {
    const gsm = this.formValues()?.gsm;
    return gsm === '100' || gsm === '120' || gsm === '150' || gsm === '180' ? gsm : null;
  });

  protected readonly boxTypeLabel = computed(() => {
    const length = this.lengthValue();
    const breadth = this.breadthValue();
    if (length === null || breadth === null) {
      return null;
    }
    return resolveBoxTypeLabel(length, breadth);
  });

  protected readonly jointMultiplier = computed(() => {
    const length = this.lengthValue();
    const breadth = this.breadthValue();
    if (length === null || breadth === null) {
      return null;
    }
    return resolveJointMultiplier(length, breadth);
  });

  protected readonly reelSizeLive = computed(() => {
    const breadth = this.breadthValue();
    const height = this.heightValue();
    if (breadth === null || height === null) {
      return null;
    }
    if (this.selectedMode() === 'topBottom') {
      return breadth + 2 * height + 1;
    }
    return breadth + height + 1;
  });

  protected readonly cuttingSizeLive = computed(() => {
    const length = this.lengthValue();
    const breadth = this.breadthValue();
    const height = this.heightValue();
    if (length === null || breadth === null) {
      return null;
    }
    if (this.selectedMode() === 'topBottom') {
      if (height === null) {
        return null;
      }
      return length + 2 * height + 1;
    }
    return length + breadth + 2.5;
  });

  protected readonly totalGsmLive = computed(() => {
    const mode = this.selectedMode();
    const style = this.selectedStyle();
    const ply = this.selectedPly();
    const gsm = this.selectedGsm();
    if (!gsm) {
      return null;
    }
    if (mode === 'master') {
      if (!ply) {
        return null;
      }
      return resolveTotalGsm(ply, gsm);
    }
    const topPly = this.selectedTopPly();
    const bottomPly = this.selectedBottomPly();
    if (!style || !topPly || !bottomPly) {
      return null;
    }
    return `${resolveTopBottomTopGsm(style, topPly, gsm)} + ${resolveTopBottomBottomGsm(bottomPly, gsm)}`;
  });

  protected readonly plyCompositionLive = computed(() => {
    if (this.selectedMode() !== 'master') {
      return null;
    }
    const ply = this.selectedPly();
    return ply ? resolvePlyComposition(ply) : null;
  });

  protected readonly quantityBreakdownLive = computed(() => {
    const mode = this.selectedMode();
    const ply = this.selectedPly();
    const quantity = this.quantityValue();
    if (quantity === null) {
      return null;
    }
    if (mode === 'topBottom') {
      const topPly = this.selectedTopPly();
      const bottomPly = this.selectedBottomPly();
      const style = this.selectedStyle();
      if (!topPly || !bottomPly || !style) {
        return null;
      }
      const topComposition = resolvePlyComposition(topPly);
      const bottomComposition = resolvePlyComposition(bottomPly);
      const topSheets = style === 'printed' ? 0 : 1;
      const totalLiners = (topComposition.liners + bottomComposition.liners) * quantity;
      const totalSheets = (topSheets + 1) * quantity;
      return { totalLiners, totalSheets, linersPerBox: topComposition.liners + bottomComposition.liners, sheetsPerBox: topSheets + 1, quantity };
    }
    if (!ply) {
      return null;
    }
    const composition = resolvePlyComposition(ply);
    return {
      totalLiners: composition.liners * quantity,
      totalSheets: composition.sheets * quantity,
      linersPerBox: composition.liners,
      sheetsPerBox: composition.sheets,
      quantity,
    };
  });

  protected readonly livePreview = computed(() => {
    const length = this.lengthValue();
    const breadth = this.breadthValue();
    const height = this.heightValue();
    const mode = this.selectedMode();
    const ply = this.selectedPly();
    const gsm = this.selectedGsm();
    const quantity = this.quantityValue();

    if (
      length === null ||
      breadth === null ||
      height === null ||
      !gsm ||
      quantity === null
    ) {
      return null;
    }

    if (!ply || mode !== 'master') {
      return null;
    }

    return buildLivePreview(
      { lengthInches: length, breadthInches: breadth, heightInches: height },
      ply,
      gsm,
      quantity,
    );
  });

  protected onCalculate(): void {
    this.hasSubmitted.set(true);
    this.form.markAllAsTouched();
    this.fieldErrors.set({});
    this.formErrorSummary.set([]);

    if (this.form.invalid) {
      this.formErrorSummary.set(['Complete all required fields with valid values before calculating.']);
      this.changeDetector.markForCheck();
      return;
    }

    const response = this.calculatorService.calculate(this.buildCalculationInput());

    if (!response.success) {
      const errorsByField: Partial<Record<PaperBoxFieldName, string>> = {};
      const summary: string[] = [];

      for (const error of response.errors) {
        errorsByField[error.field] = error.message;
        summary.push(error.message);
      }

      this.fieldErrors.set(errorsByField);
      this.formErrorSummary.set(summary);
      this.calculationResult.set(null);
      this.reportSnapshot.set(null);
      this.changeDetector.markForCheck();
      return;
    }

    const input = this.buildCalculationInput();
    this.calculationResult.set(response.result);
    this.reportSnapshot.set(buildReportSnapshot(input, response.result));
    this.changeDetector.markForCheck();
    queueMicrotask(() => this.resultsRegion()?.nativeElement.focus());
  }

  protected onClear(): void {
    this.form.reset({
      mode: this.selectedMode(),
      lengthInches: '',
      breadthInches: '',
      heightInches: '',
      style: '',
      ply: '',
      topPly: '',
      bottomPly: '',
      gsm: '',
      quantity: '',
      manufacturingCost: String(this.calculatorService.createDefaultManufacturingCost()),
    });
    this.fieldErrors.set({});
    this.formErrorSummary.set([]);
    this.calculationResult.set(null);
    this.reportSnapshot.set(null);
    this.hasSubmitted.set(false);
    this.changeDetector.markForCheck();
  }

  protected onModeChange(mode: CalculatorMode): void {
    this.form.controls.mode.setValue(mode);
    this.syncModeValidators(mode);
    this.onFieldInput();
    if (mode === 'master') {
      this.form.patchValue({ style: '', topPly: '', bottomPly: '', gsm: '', quantity: '' });
    } else {
      this.form.patchValue({ ply: '', gsm: '', quantity: '' });
    }
  }

  protected onFieldInput(): void {
    if (this.calculationResult() !== null) {
      this.calculationResult.set(null);
      this.reportSnapshot.set(null);
      this.changeDetector.markForCheck();
    }
  }

  protected onToggleTheme(): void {
    this.themeService.toggle();
    this.changeDetector.markForCheck();
  }

  protected onDownloadPdf(): void {
    const snapshot = this.reportSnapshot();
    if (!snapshot) {
      return;
    }

    this.reportExportService.downloadPdf(snapshot);
  }

  protected onDownloadCsv(): void {
    const snapshot = this.reportSnapshot();
    if (!snapshot) {
      return;
    }

    this.reportExportService.downloadCsv(snapshot);
  }

  protected fieldError(field: PaperBoxFieldName): string | null {
    const serviceError = this.fieldErrors()[field];
    if (serviceError) {
      return serviceError;
    }

    const control = this.form.get(field);
    if (!control || !(control.touched || this.hasSubmitted()) || !control.errors) {
      return null;
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }

    if (control.errors['min'] || control.errors['max']) {
      return 'Value is outside the allowed range.';
    }

    if (control.errors['pattern']) {
      return 'Enter a whole number without decimals.';
    }

    return 'Enter a valid value.';
  }

  protected isFieldInvalid(field: PaperBoxFieldName): boolean {
    return this.fieldError(field) !== null;
  }

  protected controlId(field: PaperBoxFieldName): string {
    return `paper-box-${field}`;
  }

  protected errorId(field: PaperBoxFieldName): string {
    return `${this.controlId(field)}-error`;
  }

  private buildCalculationInput(): PaperBoxCalculationRequest {
    const mode = this.form.controls.mode.value;
    if (mode === 'topBottom') {
      return {
        mode,
        lengthInches: Number(this.form.controls.lengthInches.value),
        breadthInches: Number(this.form.controls.breadthInches.value),
        heightInches: Number(this.form.controls.heightInches.value),
        style: this.form.controls.style.value as TopBottomStyle,
        topPly: this.form.controls.topPly.value as PlyValue,
        bottomPly: this.form.controls.bottomPly.value as PlyValue,
        gsm: this.form.controls.gsm.value as GsmValue,
        quantity: Number(this.form.controls.quantity.value),
        manufacturingCost: Number(this.form.controls.manufacturingCost.value),
      };
    }

    return {
      mode: 'master',
      lengthInches: Number(this.form.controls.lengthInches.value),
      breadthInches: Number(this.form.controls.breadthInches.value),
      heightInches: Number(this.form.controls.heightInches.value),
      ply: this.form.controls.ply.value as PlyValue,
      gsm: this.form.controls.gsm.value as GsmValue,
      quantity: Number(this.form.controls.quantity.value),
      manufacturingCost: Number(this.form.controls.manufacturingCost.value),
    };
  }

  private parsePositiveNumber(raw: string | number | null | undefined): number | null {
    if (raw === null || raw === undefined) {
      return null;
    }

    if (typeof raw === 'string' && raw.trim() === '') {
      return null;
    }

    const value = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(value) || value <= 0) {
      return null;
    }

    return value;
  }

  private parsePositiveInteger(raw: string | number | null | undefined): number | null {
    const value = this.parsePositiveNumber(raw);
    if (value === null || !Number.isInteger(value)) {
      return null;
    }

    return value;
  }

  private syncModeValidators(mode: CalculatorMode): void {
    const styleControl = this.form.controls.style;
    const plyControl = this.form.controls.ply;
    const topPlyControl = this.form.controls.topPly;
    const bottomPlyControl = this.form.controls.bottomPly;

    if (mode === 'master') {
      plyControl.setValidators([Validators.required]);
      styleControl.setValidators([]);
      topPlyControl.setValidators([]);
      bottomPlyControl.setValidators([]);
    } else {
      plyControl.setValidators([]);
      styleControl.setValidators([Validators.required]);
      topPlyControl.setValidators([Validators.required]);
      bottomPlyControl.setValidators([Validators.required]);
    }

    plyControl.updateValueAndValidity({ emitEvent: false });
    styleControl.updateValueAndValidity({ emitEvent: false });
    topPlyControl.updateValueAndValidity({ emitEvent: false });
    bottomPlyControl.updateValueAndValidity({ emitEvent: false });
  }
}
