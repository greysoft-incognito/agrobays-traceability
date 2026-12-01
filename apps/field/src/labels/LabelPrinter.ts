import * as Print from 'expo-print';
import QRCode from 'qrcode';

import { config } from '@/lib/config';

export type CrateLabel = { code: string; title: string; detail: string };

/** Builds a printable sheet of crate labels (QR + human-readable code) and hands it to the system print dialog. */
export class LabelPrinter {
  static payload(code: string): string {
    return config.traceUrl ? `${config.traceUrl}/${code}` : code;
  }

  static qrSvg(text: string, size = 120): string {
    const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const cell = size / (count + 8);
    let rects = '';

    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        if (qr.modules.get(x, y)) {
          rects += `<rect x="${((x + 4) * cell).toFixed(2)}" y="${((y + 4) * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}"/>`;
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="100%" height="100%" fill="#fff"/><g fill="#0F2A1F">${rects}</g></svg>`;
  }

  static html(labels: CrateLabel[]): string {
    const cells = labels
      .map(
        (label) => `
        <div class="label">
          ${LabelPrinter.qrSvg(LabelPrinter.payload(label.code), 110)}
          <div class="text">
            <div class="code">${label.code}</div>
            <div class="title">${label.title}</div>
            <div class="detail">${label.detail}</div>
          </div>
        </div>`,
      )
      .join('');

    return `<!doctype html><html><head><meta charset="utf-8"><style>
      @page { margin: 8mm; }
      body { font-family: -apple-system, Roboto, sans-serif; margin: 0; color: #0F2A1F; }
      .sheet { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
      .label { display: flex; gap: 3mm; align-items: center; padding: 3mm; border-radius: 3mm; background: #F3F5F1; break-inside: avoid; }
      .code { font-family: 'JetBrains Mono', monospace; font-size: 18pt; font-weight: 700; }
      .title { font-size: 10pt; font-weight: 700; }
      .detail { font-size: 8pt; color: #3D4A42; }
    </style></head><body><div class="sheet">${cells}</div></body></html>`;
  }

  static async print(labels: CrateLabel[]): Promise<void> {
    await Print.printAsync({ html: LabelPrinter.html(labels) });
  }
}
