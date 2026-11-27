import { PdfPage, renderPdf, textWidth, wrapText, type RGB } from "@/lib/pdf/writer";

const PIANO: RGB = [21, 21, 21];
const MUTED: RGB = [74, 67, 54];
const TURQUESA: RGB = [0, 194, 181];
const LINE: RGB = [216, 201, 170];

export type QuotePdfData = {
  title: string;
  date: string;
  intro: string;
  columns: { service: string; amount: string };
  rows: Array<{ label: string; detail: string; amount: string }>;
  totals: Array<{ label: string; value: string }>;
  notes: string[];
  contact: string;
};

/** A one-page preliminary quote (A4), built in the browser with the shared PDF writer. */
export function buildQuotePdf(d: QuotePdfData): string {
  const page = new PdfPage();
  const W = page.width;
  const M = 48;
  let y = 56;

  // A turquoise band across the top edge (coordinates run top-down).
  page.rect(0, 0, W, 6, { fill: TURQUESA });
  page.text("IA-ZR", M, y, { size: 18, font: "bold", color: PIANO });
  page.text(d.date, W - M - textWidth(d.date, 10), y, { size: 10, color: MUTED });
  y += 34;
  page.text(d.title, M, y, { size: 20, font: "bold" });
  y += 22;
  for (const l of wrapText(d.intro, 10, W - 2 * M)) {
    page.text(l, M, y, { size: 10, color: MUTED });
    y += 14;
  }
  y += 10;

  page.text(d.columns.service, M, y, { size: 9, font: "bold", color: MUTED });
  page.text(d.columns.amount, W - M - textWidth(d.columns.amount, 9, "bold"), y, { size: 9, font: "bold", color: MUTED });
  y += 8;
  page.line(M, y, W - M, y, { color: LINE });
  y += 16;
  for (const r of d.rows.slice(0, 24)) {
    const lines = wrapText(r.label, 10.5, W - 2 * M - 150, "bold");
    lines.forEach((l, i) => page.text(l, M, y + i * 13, { size: 10.5, font: "bold" }));
    page.text(r.amount, W - M - textWidth(r.amount, 10.5), y, { size: 10.5 });
    y += lines.length * 13;
    page.text(r.detail, M, y, { size: 9, color: MUTED });
    y += 10;
    page.line(M, y, W - M, y, { color: LINE, width: 0.5 });
    y += 14;
  }

  y += 6;
  for (const t of d.totals) {
    page.text(t.label, M, y, { size: 11, font: "bold" });
    page.text(t.value, W - M - textWidth(t.value, 12, "bold"), y, { size: 12, font: "bold" });
    y += 18;
  }

  y += 10;
  for (const n of d.notes) {
    for (const l of wrapText(n, 8.5, W - 2 * M)) {
      if (y > page.height - 70) break;
      page.text(l, M, y, { size: 8.5, color: MUTED });
      y += 11;
    }
    y += 4;
  }
  page.text(d.contact, M, page.height - 40, { size: 9, color: PIANO });
  return renderPdf(page, { title: `IA-ZR · ${d.title}`, author: "IA-ZR" });
}

/** Turns the writer's binary string into a download. */
export function downloadPdf(pdf: string, fileName: string): void {
  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i += 1) bytes[i] = pdf.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
