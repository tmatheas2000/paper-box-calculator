import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';

import {
  buildCsvContent,
  buildFormulaRows,
  buildInputRows,
  buildReportFilename,
  buildResultRows,
} from './paper-box-report.builder';
import { PaperBoxReportSnapshot } from './paper-box-report.types';

const PDF_MARGIN_X = 14;
const PDF_LINE_HEIGHT = 6;
const PDF_PAGE_WIDTH = 210;
const PDF_CONTENT_WIDTH = PDF_PAGE_WIDTH - PDF_MARGIN_X * 2;

@Injectable({ providedIn: 'root' })
export class PaperBoxReportExportService {
  downloadPdf(snapshot: PaperBoxReportSnapshot): void {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    let cursorY = 18;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('Corrugated Box Rate Calculator', PDF_MARGIN_X, cursorY);
    cursorY += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Generated: ${formatDisplayDate(snapshot.generatedAtIso)}`, PDF_MARGIN_X, cursorY);
    cursorY += 10;

    cursorY = this.writeSection(doc, 'Inputs', buildInputRows(snapshot), cursorY);
    cursorY = this.writeSection(doc, 'Results', buildResultRows(snapshot), cursorY);
    cursorY = this.writeSection(doc, 'Formulas', buildFormulaRows(snapshot), cursorY);

    doc.save(buildReportFilename('pdf'));
  }

  downloadCsv(snapshot: PaperBoxReportSnapshot): void {
    const csv = buildCsvContent(snapshot);
    this.triggerBrowserDownload(csv, buildReportFilename('csv'), 'text/csv;charset=utf-8');
  }

  private writeSection(
    doc: jsPDF,
    title: string,
    rows: { label: string; value: string }[],
    startY: number,
  ): number {
    let cursorY = startY;

    if (cursorY > 260) {
      doc.addPage();
      cursorY = 18;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(title, PDF_MARGIN_X, cursorY);
    cursorY += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    for (const row of rows) {
      const lines = doc.splitTextToSize(`${row.label}: ${row.value}`, PDF_CONTENT_WIDTH);

      if (cursorY + lines.length * PDF_LINE_HEIGHT > 285) {
        doc.addPage();
        cursorY = 18;
      }

      doc.text(lines, PDF_MARGIN_X, cursorY);
      cursorY += lines.length * PDF_LINE_HEIGHT + 1;
    }

    return cursorY + 4;
  }

  private triggerBrowserDownload(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.rel = 'noopener';
    anchor.click();
    URL.revokeObjectURL(objectUrl);
  }
}

function formatDisplayDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return date.toLocaleString();
}
