// Ensure Promise.try (ES2025 used internally by pdfjs-dist v6) is available in all JS/Node runtimes
if (typeof (Promise as unknown as { try?: unknown }).try !== 'function') {
  (
    Promise as unknown as {
      try: <T>(
        fn: (...args: unknown[]) => T | PromiseLike<T>,
        ...args: unknown[]
      ) => Promise<T>;
    }
  ).try = function <T>(
    fn: (...args: unknown[]) => T | PromiseLike<T>,
    ...args: unknown[]
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      try {
        resolve(fn(...args));
      } catch (err) {
        reject(err);
      }
    });
  };
}

export type SupportedImportFileType = 'pdf' | 'docx' | 'md' | 'txt';

export interface ImportExtractionProgress {
  stage: 'reading' | 'ocr' | 'parsing';
  message: string;
  page?: number;
  totalPages?: number;
}

export interface ExtractedDocumentResult {
  success: boolean;
  fileType: SupportedImportFileType;
  fileName: string;
  lines: string[];
  rawText: string;
  pageCount: number;
  hasComplexLayout: boolean;
  hasTables: boolean;
  usedOcr?: boolean;
  extractedLinks: string[];
  extractedPhotoDataUrl?: string;
  photoNotice: string;
  errorCode?:
    | 'UNSUPPORTED_FORMAT'
    | 'FILE_TOO_LARGE'
    | 'EMPTY_FILE'
    | 'PASSWORD_PROTECTED'
    | 'CORRUPTED_FILE'
    | 'SCANNED_IMAGE_ONLY'
    | 'EXTRACTION_FAILED';
  errorMessage?: string;
}

export const MAX_IMPORT_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface PositionedTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface OcrWordBox {
  text: string;
  bbox: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  };
  confidence?: number;
}

const BULLET_CHAR_REGEX =
  /^[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25AB\u25CF\u25CB\uF0B7\uF0A7\u25A0*▪▫●◦‣⁃]\s*/;

/**
 * Normalizes whitespace and standardizes common PDF/Word/Markdown/OCR bullet characters.
 */
export function normalizeExtractedLine(rawLine: string): string {
  const cleaned = rawLine
    .replace(/\u00A0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\t+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!cleaned) return '';

  if (BULLET_CHAR_REGEX.test(cleaned)) {
    return `• ${cleaned.replace(BULLET_CHAR_REGEX, '').trim()}`;
  }
  return cleaned;
}

/**
 * Groups positioned text items into horizontal lines sorted top-to-bottom, left-to-right.
 */
function reconstructLinesFromItems(items: PositionedTextItem[]): string[] {
  if (items.length === 0) return [];

  // Sort primarily by descending Y (top to bottom in PDF coordinate space), then ascending X
  const sorted = [...items].sort((a, b) => {
    const yDiff = b.y - a.y;
    if (Math.abs(yDiff) > 3.5) return yDiff;
    return a.x - b.x;
  });

  const lineGroups: PositionedTextItem[][] = [];
  for (const item of sorted) {
    const lastGroup = lineGroups[lineGroups.length - 1];
    if (!lastGroup) {
      lineGroups.push([item]);
      continue;
    }
    const avgY =
      lastGroup.reduce((sum, entry) => sum + entry.y, 0) / lastGroup.length;
    const tolerance = Math.max(4, (item.height || 10) * 0.45);
    if (Math.abs(item.y - avgY) <= tolerance) {
      lastGroup.push(item);
    } else {
      lineGroups.push([item]);
    }
  }

  const lines: string[] = [];
  for (const group of lineGroups) {
    group.sort((a, b) => a.x - b.x);
    let lineText = '';
    let prevEnd = -Infinity;

    for (const part of group) {
      const text = part.str;
      if (!text) continue;

      if (prevEnd !== -Infinity) {
        const gap = part.x - prevEnd;
        if (gap > 25) {
          // Large horizontal tab gap within a single column (e.g. Job Title ...... Jan 2022 - Present)
          lineText += '   ';
        } else if (gap > 2 && !lineText.endsWith(' ') && !text.startsWith(' ')) {
          lineText += ' ';
        }
      }
      lineText += text;
      prevEnd = part.x + Math.max(part.width, text.length * 4);
    }

    const normalized = normalizeExtractedLine(lineText);
    if (normalized) {
      lines.push(normalized);
    }
  }

  return lines;
}

/**
 * Detects whether a page's positioned text items represent a two-column resume layout,
 * and if so, separates full-width top header items from left-column and right-column items
 * so columns are never interleaved horizontally.
 */
export function extractPageLinesAvoidingColumnMix(
  items: PositionedTextItem[],
  pageWidth: number
): { lines: string[]; isMultiColumn: boolean } {
  const nonEmpty = items.filter((item) => item.str.trim().length > 0);
  if (nonEmpty.length === 0) {
    return { lines: [], isMultiColumn: false };
  }

  // Test candidate vertical gutter positions between 28% and 68% of page width
  const minGutterX = pageWidth * 0.28;
  const maxGutterX = pageWidth * 0.68;
  const step = Math.max(8, pageWidth * 0.02);

  let bestGutterX: number | null = null;
  let bestScore = 0;

  for (let gx = minGutterX; gx <= maxGutterX; gx += step) {
    let leftCount = 0;
    let rightCount = 0;
    let crossingCount = 0;

    for (const item of nonEmpty) {
      const itemStart = item.x;
      const itemEnd = item.x + Math.max(item.width, item.str.length * 4.2);

      if (itemStart < gx - 8 && itemEnd > gx + 12) {
        crossingCount++;
      } else if (itemEnd <= gx + 12) {
        leftCount++;
      } else if (itemStart >= gx - 8) {
        rightCount++;
      }
    }

    // A genuine two-column page has substantial items on both sides and very few crossing items
    if (
      leftCount >= 8 &&
      rightCount >= 8 &&
      crossingCount <= Math.max(4, nonEmpty.length * 0.08)
    ) {
      const balanceScore = Math.min(leftCount, rightCount) - crossingCount * 3;
      if (balanceScore > bestScore) {
        bestScore = balanceScore;
        bestGutterX = gx;
      }
    }
  }

  if (bestGutterX === null) {
    return {
      lines: reconstructLinesFromItems(nonEmpty),
      isMultiColumn: false,
    };
  }

  const gutterX = bestGutterX;
  const headerItems: PositionedTextItem[] = [];
  const leftItems: PositionedTextItem[] = [];
  const rightItems: PositionedTextItem[] = [];

  for (const item of nonEmpty) {
    const itemStart = item.x;
    const itemEnd = item.x + Math.max(item.width, item.str.length * 4.2);

    if (itemStart < gutterX - 8 && itemEnd > gutterX + 12) {
      headerItems.push(item);
    } else if (itemEnd <= gutterX + 12) {
      leftItems.push(item);
    } else {
      rightItems.push(item);
    }
  }

  const headerLines = reconstructLinesFromItems(headerItems);
  const leftLines = reconstructLinesFromItems(leftItems);
  const rightLines = reconstructLinesFromItems(rightItems);

  return {
    lines: [...headerLines, ...leftLines, ...rightLines],
    isMultiColumn: true,
  };
}

/**
 * Converts OCR word bounding boxes (top-down canvas coordinates) into PDF-like
 * bottom-up PositionedTextItems and reconstructs column-safe reading order.
 */
export function reconstructOcrPageLines(
  words: OcrWordBox[],
  canvasWidth: number,
  canvasHeight: number,
  scale = 1
): { lines: string[]; isMultiColumn: boolean } {
  const safeScale = scale > 0 ? scale : 1;
  const pageWidth = canvasWidth / safeScale;

  const positionedItems: PositionedTextItem[] = [];
  for (const w of words) {
    const text = (w.text || '').trim();
    if (!text) continue;
    // Skip very low-confidence tiny noise symbols (e.g. stray border specks)
    if (
      typeof w.confidence === 'number' &&
      w.confidence < 25 &&
      text.length <= 2 &&
      !/[a-zA-Z0-9]/.test(text)
    ) {
      continue;
    }

    const x = w.bbox.x0 / safeScale;
    const y = (canvasHeight - w.bbox.y1) / safeScale;
    const width = Math.max(1, (w.bbox.x1 - w.bbox.x0) / safeScale);
    const height = Math.max(6, (w.bbox.y1 - w.bbox.y0) / safeScale);

    positionedItems.push({
      str: text,
      x,
      y,
      width,
      height,
    });
  }

  const reconstructed = extractPageLinesAvoidingColumnMix(
    positionedItems,
    pageWidth || 612
  );
  return {
    lines: reconstructed.lines.filter(
      (line) => !/^[\s\-–—_.|•·,;:~=+*]+$/.test(line)
    ),
    isMultiColumn: reconstructed.isMultiColumn,
  };
}

let workerInitialized = false;

async function loadPdfJs() {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  if (typeof window !== 'undefined' && !workerInitialized) {
    try {
      const workerUrl = new URL(
        'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString();
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      workerInitialized = true;
    } catch {
      // Fallback if URL construction fails in non-standard environment
    }
  }
  return pdfjs;
}

/**
 * Runs client-side browser OCR on PDF pages when no selectable text layer exists
 * (e.g., rasterized/image PDFs exported from html2canvas, Canva, Figma, or scanners).
 */
async function runBrowserOcrOnPdfPages(
  pdfDoc: {
    numPages: number;
    getPage: (pageNumber: number) => Promise<{
      getViewport: (params: { scale: number }) => {
        width: number;
        height: number;
      };
      render: (params: {
        canvasContext: CanvasRenderingContext2D;
        viewport: { width: number; height: number };
        canvas: HTMLCanvasElement;
      }) => { promise: Promise<void> };
      cleanup: () => void;
    }>;
  },
  onProgress?: (progress: ImportExtractionProgress) => void
): Promise<{ lines: string[]; hasComplexLayout: boolean }> {
  const maxOcrPages = Math.min(pdfDoc.numPages, 6);
  const ocrScale = 2.0;
  const allOcrLines: string[] = [];
  let detectedMultiColumn = false;

  onProgress?.({
    stage: 'ocr',
    message:
      'Image-based PDF detected. Initializing local browser OCR engine...',
    page: 1,
    totalPages: maxOcrPages,
  });

  const tesseract = await import('tesseract.js');
  const createWorkerFn =
    tesseract.createWorker ||
    (tesseract as unknown as { default?: typeof tesseract }).default
      ?.createWorker;
  if (!createWorkerFn) {
    throw new Error('Local OCR worker failed to initialize.');
  }
  const worker = await createWorkerFn('eng');

  try {
    for (let pageNum = 1; pageNum <= maxOcrPages; pageNum++) {
      onProgress?.({
        stage: 'ocr',
        message: `Running local OCR on page ${pageNum} of ${maxOcrPages}...`,
        page: pageNum,
        totalPages: maxOcrPages,
      });

      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: ocrScale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.ceil(viewport.width));
      canvas.height = Math.max(1, Math.ceil(viewport.height));

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        page.cleanup();
        continue;
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: ctx,
        viewport,
        canvas,
      }).promise;

      // Fast JPEG serialization avoids Chromium's slow lossless PNG canvas.toBlob() readback
      const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const base64Part = jpegDataUrl.split(',')[1] || '';
      const rawBinary = atob(base64Part);
      const imageBytes = new Uint8Array(rawBinary.length);
      for (let i = 0; i < rawBinary.length; i++) {
        imageBytes[i] = rawBinary.charCodeAt(i);
      }

      const imageBlob = new Blob([imageBytes], { type: 'image/jpeg' });
      const ocrResult = await worker.recognize(imageBlob, undefined, {
        text: true,
        blocks: true,
      });

      const words: OcrWordBox[] = [];
      const blocks = ocrResult.data.blocks || [];
      for (const block of blocks) {
        for (const para of block.paragraphs || []) {
          for (const line of para.lines || []) {
            for (const word of line.words || []) {
              if (word.text && word.bbox) {
                words.push({
                  text: word.text,
                  bbox: word.bbox,
                  confidence: word.confidence,
                });
              }
            }
          }
        }
      }

      if (words.length > 0) {
        const reconstructed = reconstructOcrPageLines(
          words,
          canvas.width,
          canvas.height,
          ocrScale
        );
        if (reconstructed.isMultiColumn) {
          detectedMultiColumn = true;
        }
        allOcrLines.push(...reconstructed.lines);
      } else if (ocrResult.data.text) {
        const fallbackLines = ocrResult.data.text
          .split(/\r?\n/)
          .map((l) => normalizeExtractedLine(l))
          .filter(Boolean);
        allOcrLines.push(...fallbackLines);
      }

      page.cleanup();
      canvas.width = 0;
      canvas.height = 0;
    }
  } finally {
    await worker.terminate().catch(() => {});
  }

  return {
    lines: allOcrLines,
    hasComplexLayout: detectedMultiColumn,
  };
}

/**
 * Extracts structured text lines, links, and layout metadata from a PDF file buffer.
 * Automatically falls back to local browser OCR if the PDF is image-only / rasterized.
 */
export async function extractTextFromPdfBuffer(
  buffer: ArrayBuffer,
  fileName = 'resume.pdf',
  options?: {
    onProgress?: (progress: ImportExtractionProgress) => void;
  }
): Promise<ExtractedDocumentResult> {
  if (!buffer || buffer.byteLength === 0) {
    return {
      success: false,
      fileType: 'pdf',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 0,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'EMPTY_FILE',
      errorMessage:
        'The uploaded PDF file is empty (0 bytes). Please choose a valid PDF resume.',
    };
  }

  if (buffer.byteLength > MAX_IMPORT_FILE_SIZE_BYTES) {
    return {
      success: false,
      fileType: 'pdf',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 0,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'FILE_TOO_LARGE',
      errorMessage:
        'File size exceeds the 10 MB limit. Please upload a PDF smaller than 10 MB.',
    };
  }

  try {
    const pdfjs = await loadPdfJs();
    const uint8 = new Uint8Array(buffer.slice(0));

    // Quick header sanity check for %PDF-
    const headerAscii = String.fromCharCode(...uint8.slice(0, 5));
    if (!headerAscii.startsWith('%PDF')) {
      return {
        success: false,
        fileType: 'pdf',
        fileName,
        lines: [],
        rawText: '',
        pageCount: 0,
        hasComplexLayout: false,
        hasTables: false,
        extractedLinks: [],
        photoNotice: 'Profile photo not imported. You can upload one manually.',
        errorCode: 'CORRUPTED_FILE',
        errorMessage:
          'This file does not appear to be a valid PDF document. Please upload a valid .pdf, .docx, .md, or .txt resume.',
      };
    }

    const loadingTask = pdfjs.getDocument({
      data: uint8,
      useSystemFonts: true,
      disableFontFace: true,
    });

    const pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;

    if (numPages === 0) {
      await loadingTask.destroy().catch(() => {});
      return {
        success: false,
        fileType: 'pdf',
        fileName,
        lines: [],
        rawText: '',
        pageCount: 0,
        hasComplexLayout: false,
        hasTables: false,
        extractedLinks: [],
        photoNotice: 'Profile photo not imported. You can upload one manually.',
        errorCode: 'EMPTY_FILE',
        errorMessage: 'The PDF contains no pages.',
      };
    }

    let allLines: string[] = [];
    const extractedLinks = new Set<string>();
    let hasComplexLayout = false;
    let usedOcr = false;

    try {
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        options?.onProgress?.({
          stage: 'reading',
          message: `Reading PDF page ${pageNum} of ${numPages}...`,
          page: pageNum,
          totalPages: numPages,
        });

        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.0 });
        const textContent = await page.getTextContent();

        const positionedItems: PositionedTextItem[] = [];
        for (const rawItem of textContent.items) {
          if ('str' in rawItem && typeof rawItem.str === 'string') {
            const transform = rawItem.transform || [1, 0, 0, 1, 0, 0];
            positionedItems.push({
              str: rawItem.str,
              x: Number(transform[4]) || 0,
              y: Number(transform[5]) || 0,
              width: Number(rawItem.width) || 0,
              height:
                Number(rawItem.height) || Math.abs(Number(transform[3])) || 10,
            });
          }
        }

        const { lines: pageLines, isMultiColumn } =
          extractPageLinesAvoidingColumnMix(
            positionedItems,
            viewport.width || 612
          );
        if (isMultiColumn) {
          hasComplexLayout = true;
        }

        allLines.push(...pageLines);

        // Extract hyperlink annotations from the PDF page if present
        try {
          const annotations = await page.getAnnotations();
          for (const annot of annotations) {
            if (annot && typeof annot.url === 'string' && annot.url.trim()) {
              extractedLinks.add(annot.url.trim());
            }
          }
        } catch {
          // Ignore annotation read issues
        }
        page.cleanup();
      }

      const initialRawText = allLines.join('\n').trim();
      const initialAlphaCount = initialRawText.replace(
        /[^a-zA-Z0-9\u0600-\u06FF]/g,
        ''
      ).length;

      let ocrFailureReason = '';

      // If the PDF has no selectable text layer (e.g. rasterized/image-only PDF), run local browser OCR
      if (
        initialAlphaCount < 20 &&
        typeof window !== 'undefined' &&
        typeof document !== 'undefined'
      ) {
        try {
          const ocrOutput = await runBrowserOcrOnPdfPages(
            pdfDoc as unknown as Parameters<typeof runBrowserOcrOnPdfPages>[0],
            options?.onProgress
          );
          if (ocrOutput.lines.length > 0) {
            allLines = ocrOutput.lines;
            usedOcr = true;
            if (ocrOutput.hasComplexLayout) {
              hasComplexLayout = true;
            }
          }
        } catch (ocrErr) {
          ocrFailureReason =
            ocrErr instanceof Error ? ocrErr.message : String(ocrErr);
        }
      }

      const finalRawText = allLines.join('\n').trim();
      const finalAlphaCount = finalRawText.replace(
        /[^a-zA-Z0-9\u0600-\u06FF]/g,
        ''
      ).length;

      if (finalAlphaCount < 20) {
        return {
          success: false,
          fileType: 'pdf',
          fileName,
          lines: [],
          rawText: '',
          pageCount: numPages,
          hasComplexLayout,
          hasTables: false,
          usedOcr,
          extractedLinks: [],
          photoNotice: 'Profile photo not imported. You can upload one manually.',
          errorCode: 'SCANNED_IMAGE_ONLY',
          errorMessage: ocrFailureReason
            ? `Text extraction could not read this scanned/image-only PDF (${ocrFailureReason}). Please upload a text-based PDF, Word (.docx), Markdown (.md), or Text (.txt) resume.`
            : 'Text extraction is unavailable because this PDF appears to be a scanned or image-only document without selectable text. Please upload a text-based PDF, Word (.docx), Markdown (.md), or Text (.txt) resume.',
        };
      }
    } finally {
      await loadingTask.destroy().catch(() => {});
    }

    const rawText = allLines.join('\n').trim();

    return {
      success: true,
      fileType: 'pdf',
      fileName,
      lines: allLines,
      rawText,
      pageCount: numPages,
      hasComplexLayout,
      hasTables: false,
      usedOcr,
      extractedLinks: Array.from(extractedLinks),
      photoNotice: 'Profile photo not imported. You can upload one manually.',
    };
  } catch (err: unknown) {
    const errName = err instanceof Error ? err.name : '';
    const errMsg = err instanceof Error ? err.message : String(err);

    if (
      errName === 'PasswordException' ||
      /password|encrypted/i.test(errMsg)
    ) {
      return {
        success: false,
        fileType: 'pdf',
        fileName,
        lines: [],
        rawText: '',
        pageCount: 0,
        hasComplexLayout: false,
        hasTables: false,
        extractedLinks: [],
        photoNotice: 'Profile photo not imported. You can upload one manually.',
        errorCode: 'PASSWORD_PROTECTED',
        errorMessage:
          'This PDF is password-protected or encrypted. Please upload an unlocked PDF, DOCX, Markdown, or Text file.',
      };
    }

    if (
      errName === 'InvalidPDFException' ||
      /invalid pdf|corrupted|damaged/i.test(errMsg)
    ) {
      return {
        success: false,
        fileType: 'pdf',
        fileName,
        lines: [],
        rawText: '',
        pageCount: 0,
        hasComplexLayout: false,
        hasTables: false,
        extractedLinks: [],
        photoNotice: 'Profile photo not imported. You can upload one manually.',
        errorCode: 'CORRUPTED_FILE',
        errorMessage:
          'The PDF file appears to be corrupted or unreadable. Please export a fresh copy and try again.',
      };
    }

    return {
      success: false,
      fileType: 'pdf',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 0,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'EXTRACTION_FAILED',
      errorMessage:
        'Could not read text from this PDF file. Please try uploading a PDF, Word (.docx), Markdown (.md), or Text (.txt) document.',
    };
  }
}
