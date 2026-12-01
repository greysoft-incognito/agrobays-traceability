/** Builds a minimal single-page PDF (ASCII only) with one line of text. */
export class MockPdf {
  constructor(private readonly text: string) {}

  render(): string {
    const content = `BT /F1 18 Tf 72 720 Td (${this.escape(this.text)}) Tj ET`;
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    ];

    let body = '%PDF-1.4\n';
    const offsets: number[] = [];

    objects.forEach((object, index) => {
      offsets.push(body.length);
      body += `${index + 1} 0 obj\n${object}\nendobj\n`;
    });

    const xref = body.length;
    const rows = offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');

    body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${rows}`;
    body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

    return body;
  }

  /** Keeps the text ASCII and escapes PDF string delimiters. */
  private escape(text: string): string {
    return text.replace(/[^\x20-\x7e]/g, '-').replace(/([()\\])/g, '\\$1');
  }
}
