import type { jsPDF } from 'jspdf';

const FONT_NAME = 'Poppins';
const REGULAR_FILE = 'Poppins-Regular.ttf';
const BOLD_FILE = 'Poppins-Bold.ttf';
let fontSources: Promise<readonly [string, string]> | null = null;

class EmbeddedPdfFont {
  readonly #codePoints: ReadonlySet<number>;

  constructor(doc: jsPDF, regularSource: string, boldSource: string) {
    doc.addFileToVFS(REGULAR_FILE, regularSource.slice(regularSource.indexOf(',') + 1));
    doc.addFont(REGULAR_FILE, FONT_NAME, 'normal');
    doc.addFileToVFS(BOLD_FILE, boldSource.slice(boldSource.indexOf(',') + 1));
    doc.addFont(BOLD_FILE, FONT_NAME, 'bold');
    const codeMaps = [false, true].map((bold) => {
      this.use(doc, bold);
      const codeMap = doc.getFont().metadata?.cmap?.unicode?.codeMap as Record<string, number> | undefined;
      return new Set(Object.keys(codeMap ?? {}).map(Number));
    });
    this.#codePoints = new Set([...codeMaps[0]!].filter((codePoint) => codeMaps[1]!.has(codePoint)));
    this.use(doc, false);
  }

  use(doc: jsPDF, bold: boolean): void {
    doc.setFont(FONT_NAME, bold ? 'bold' : 'normal');
  }

  supports(text: string): boolean {
    for (const char of text) {
      const codePoint = char.codePointAt(0);
      if (codePoint !== undefined && !this.#codePoints.has(codePoint) && !/\s/u.test(char)) return false;
    }
    return true;
  }
}

export async function installPdfFont(doc: jsPDF): Promise<EmbeddedPdfFont> {
  fontSources ??= Promise.all([
    import('@/core/export/fonts/Poppins-Regular.ttf?inline').then((module) => module.default),
    import('@/core/export/fonts/Poppins-Bold.ttf?inline').then((module) => module.default),
  ]);
  const [regularSource, boldSource] = await fontSources;
  return new EmbeddedPdfFont(doc, regularSource, boldSource);
}
