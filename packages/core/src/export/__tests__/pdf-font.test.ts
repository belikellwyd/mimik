import { jsPDF } from 'jspdf';
import { describe, expect, it } from 'vitest';
import { installPdfFont } from '@/core/export/pdf-font';

const LATVIAN = 'ĀČĒĢĪĶĻŅŠŪŽ āčēģīķļņšūž';

describe('installPdfFont', () => {
  it('supports Latvian and the other Latin-script export languages', async () => {
    const doc = new jsPDF();
    const font = await installPdfFont(doc);

    for (const text of [
      LATVIAN,
      'English',
      'Deutsch: Größe',
      'Français : créé',
      'Español: acción',
      'Português: instruções',
    ]) {
      expect(font.supports(text)).toBe(true);
    }
  });

  it('keeps unsupported scripts on the raster fallback', async () => {
    const doc = new jsPDF();
    const font = await installPdfFont(doc);

    for (const text of ['Русский', '中文', '日本語', '한국어']) expect(font.supports(text)).toBe(false);
  });

  it('embeds regular and bold Unicode fonts with searchable character maps', async () => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const font = await installPdfFont(doc);
    const text = `Soļi no 1 līdz 2 (kopā 4) ${LATVIAN}`;

    font.use(doc, false);
    doc.setFontSize(11);
    doc.text(text, 20, 20);
    font.use(doc, true);
    doc.text(text, 20, 30);

    expect(doc.getTextWidth(text)).toBeLessThan(170);
    const pdf = Buffer.from(doc.output('arraybuffer')).toString('latin1');
    expect(pdf).toContain('/ToUnicode');
    expect(pdf).toContain('/FontName /Poppins');
    for (const char of LATVIAN.replaceAll(' ', '')) {
      expect(pdf).toMatch(new RegExp(`<[0-9a-f]{4}><${char.codePointAt(0)!.toString(16).padStart(4, '0')}>`, 'i'));
    }
  });
});
