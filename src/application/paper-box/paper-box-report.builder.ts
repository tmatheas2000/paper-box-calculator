import { PaperBoxReportRow, PaperBoxReportSnapshot } from './paper-box-report.types';

const INCH_SYMBOL = '"';

export function buildReportSnapshot(
  input: PaperBoxReportSnapshot['input'],
  result: PaperBoxReportSnapshot['result'],
  generatedAt: Date = new Date(),
): PaperBoxReportSnapshot {
  return {
    generatedAtIso: generatedAt.toISOString(),
    input,
    result,
  };
}

export function buildInputRows(snapshot: PaperBoxReportSnapshot): PaperBoxReportRow[] {
  const { input } = snapshot;
  const rows: PaperBoxReportRow[] = [
    { label: 'Mode', value: input.mode === 'master' ? 'Master Carton' : 'Top & Bottom' },
    { label: 'Length', value: `${input.lengthInches}${INCH_SYMBOL}` },
    { label: 'Breadth', value: `${input.breadthInches}${INCH_SYMBOL}` },
    { label: 'Height', value: `${input.heightInches}${INCH_SYMBOL}` },
    { label: 'GSM', value: String(input.gsm) },
    { label: 'Quantity', value: String(input.quantity) },
    { label: 'Manufacturing cost', value: String(input.manufacturingCost) },
  ];

  if (input.mode === 'master') {
    rows.splice(4, 0, { label: 'Ply', value: `${input.ply} ply` });
  } else {
    rows.splice(
      4,
      0,
      { label: 'Style', value: input.style },
      { label: 'Top ply', value: `${input.topPly} ply` },
      { label: 'Bottom ply', value: `${input.bottomPly} ply` },
    );
  }

  return rows;
}

export function buildResultRows(snapshot: PaperBoxReportSnapshot): PaperBoxReportRow[] {
  const { result } = snapshot;

  return [
    { label: 'Reel size', value: `${result.reelSizeInches}${INCH_SYMBOL}` },
    { label: 'Cutting size', value: `${result.cuttingSizeInches}${INCH_SYMBOL}` },
    { label: 'Total GSM', value: String(result.totalGsm) },
    { label: 'Total liners', value: String(result.totalLiners) },
    { label: 'Total sheets', value: String(result.totalSheets) },
    { label: 'Box type', value: result.boxTypeLabel },
    { label: 'Weight (single box)', value: `${result.weightSingleBoxKg} kg` },
    { label: 'Weight (reel required)', value: `${result.weightReelKg} kg` },
    { label: 'Formula result', value: result.formulaResult },
  ];
}

export function buildFormulaRows(snapshot: PaperBoxReportSnapshot): PaperBoxReportRow[] {
  const { result } = snapshot;

  return [
    { label: 'Single box formula', value: result.weightSingleBoxFormula },
    { label: 'Reel formula', value: result.weightReelFormula },
  ];
}

export function buildCsvContent(snapshot: PaperBoxReportSnapshot): string {
  const sections = [
    { title: 'Inputs', rows: buildInputRows(snapshot) },
    { title: 'Results', rows: buildResultRows(snapshot) },
    { title: 'Formulas', rows: buildFormulaRows(snapshot) },
  ];

  const lines = [`Generated at,${escapeCsvValue(snapshot.generatedAtIso)}`];

  for (const section of sections) {
    lines.push('');
    lines.push(`${escapeCsvValue(section.title)},`);
    lines.push('Metric,Value');
    for (const row of section.rows) {
      lines.push(`${escapeCsvValue(row.label)},${escapeCsvValue(row.value)}`);
    }
  }

  return `${lines.join('\n')}\n`;
}

export function buildReportFilename(extension: 'pdf' | 'csv'): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

  return `paper-box-calculation-${timestamp}.${extension}`;
}

function escapeCsvValue(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}
