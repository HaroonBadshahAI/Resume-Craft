import { ENTITY_HEURISTICS, EXTRACTION_LIMITS } from './import-rules';
import {
  DocumentColumnSegment,
  ExtractedDocumentResult,
  ExtractionArtifacts,
  GeometricLine,
  GeometricTextRun,
  ImportExtractionProgress,
  LayoutAnomaly,
  PageDimension,
  SupportedImportFileType,
} from './import-types';

export type {
  DocumentColumnSegment,
  ExtractedDocumentResult,
  ExtractionArtifacts,
  GeometricLine,
  GeometricTextRun,
  ImportExtractionProgress,
  LayoutAnomaly,
  PageDimension,
  SupportedImportFileType,
};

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

export const MAX_IMPORT_FILE_SIZE_BYTES = EXTRACTION_LIMITS.maxFileSizeBytes;

export interface PositionedTextItem {
  id?: string;
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontName?: string;
  isBold?: boolean;
  pageNumber?: number;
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

function estimateItemWidth(item: PositionedTextItem): number {
  return Math.max(
    item.width || 0,
    item.str.length * Math.max(3.6, (item.height || 10) * 0.42)
  );
}

/**
 * Groups positioned text items into horizontal GeometricLines sorted top-to-bottom, left-to-right,
 * preserving x, y, width, height, fontName, boldness, Y-gaps, and source run IDs.
 */
export function reconstructGeometricLinesFromItems(
  items: PositionedTextItem[],
  pageNumber = 1,
  column: GeometricLine['column'] = 'single'
): GeometricLine[] {
  if (items.length === 0) return [];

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

  const lines: GeometricLine[] = [];
  let prevY: number | null = null;

  for (const group of lineGroups) {
    group.sort((a, b) => a.x - b.x);
    let lineText = '';
    let prevEnd = -Infinity;
    let maxHeight = 0;
    let boldChars = 0;
    let totalChars = 0;
    let dominantFont = '';
    const runIds: string[] = [];

    const firstX = group[0].x;
    const avgLineY =
      group.reduce((sum, entry) => sum + entry.y, 0) / group.length;
    let maxEnd = firstX;

    for (const part of group) {
      const text = part.str;
      if (!text) continue;

      if (prevEnd !== -Infinity) {
        const gap = part.x - prevEnd;
        if (gap > 25) {
          lineText += '   ';
        } else if (gap > 2 && !lineText.endsWith(' ') && !text.startsWith(' ')) {
          lineText += ' ';
        }
      }
      lineText += text;

      const partWidth = estimateItemWidth(part);
      prevEnd = part.x + partWidth;
      if (prevEnd > maxEnd) maxEnd = prevEnd;

      const h = part.height || 10;
      if (h > maxHeight) {
        maxHeight = h;
        dominantFont = part.fontName || dominantFont;
      }
      const trimmedLen = text.trim().length;
      totalChars += trimmedLen;
      if (part.isBold) {
        boldChars += trimmedLen;
      }
      if (part.id) {
        runIds.push(part.id);
      }
    }

    const normalized = normalizeExtractedLine(lineText);
    if (!normalized) continue;

    const yGapAbove =
      prevY !== null ? Math.max(0, Number((prevY - avgLineY).toFixed(2))) : 0;
    prevY = avgLineY;

    lines.push({
      lineIndex: lines.length,
      text: normalized,
      pageNumber,
      x: Number(firstX.toFixed(2)),
      y: Number(avgLineY.toFixed(2)),
      width: Number(Math.max(1, maxEnd - firstX).toFixed(2)),
      height: Number((maxHeight || 10).toFixed(2)),
      fontName: dominantFont || 'default',
      isBold: totalChars > 0 && boldChars / totalChars >= 0.55,
      column,
      yGapAbove,
      runIds,
    });
  }

  return lines;
}

/**
 * Checks whether items on a page exhibit an unsupported layout outside clean 1-column
 * or clean 2-column resume boundaries (e.g., 3+ parallel columns or complex multi-column
 * tables/grids that cross candidate gutters and cannot be safely ordered).
 */
export function detectUnsupportedLayoutOnPage(
  items: PositionedTextItem[],
  pageWidth: number,
  pageNumber = 1
): LayoutAnomaly | null {
  const nonEmpty = items.filter((item) => item.str.trim().length > 0);
  if (nonEmpty.length < 12) return null;

  // 1. Check horizontal bands for 3+ horizontally separated narrow clusters (grid / 3+ columns)
  const sortedByY = [...nonEmpty].sort((a, b) => b.y - a.y);
  const bands: PositionedTextItem[][] = [];
  for (const item of sortedByY) {
    const last = bands[bands.length - 1];
    if (!last || Math.abs(item.y - last[0].y) > Math.max(5, (item.height || 10) * 0.5)) {
      bands.push([item]);
    } else {
      last.push(item);
    }
  }

  const minBandGap = Math.max(22, pageWidth * 0.045);
  let threePlusColBands = 0;
  let anomalyMinX = pageWidth;
  let anomalyMaxX = 0;
  let anomalyMinY = Infinity;
  let anomalyMaxY = -Infinity;

  for (const band of bands) {
    if (band.length < 3) continue;
    const sortedX = [...band].sort((a, b) => a.x - b.x);
    let clusterCount = 1;
    let clusterEnd = sortedX[0].x + estimateItemWidth(sortedX[0]);

    for (let i = 1; i < sortedX.length; i++) {
      const it = sortedX[i];
      if (it.x - clusterEnd > minBandGap) {
        clusterCount++;
      }
      const end = it.x + estimateItemWidth(it);
      if (end > clusterEnd) clusterEnd = end;
    }

    if (clusterCount >= 3) {
      // Ensure it isn't just a top contact/metadata row (e.g. email | phone | city)
      const bandText = sortedX.map((i) => i.str).join(' ');
      const looksLikeContactStrip =
        /@/.test(bandText) || /\+\d|\(\d{3}\)/.test(bandText);
      const isDateTriple = /\b(?:19|20)\d{2}\b/.test(bandText) && band.length === 3;
      if (!looksLikeContactStrip && !isDateTriple) {
        threePlusColBands++;
        anomalyMinX = Math.min(anomalyMinX, sortedX[0].x);
        anomalyMaxX = Math.max(anomalyMaxX, clusterEnd);
        anomalyMinY = Math.min(anomalyMinY, ...band.map((b) => b.y));
        anomalyMaxY = Math.max(
          anomalyMaxY,
          ...band.map((b) => b.y + (b.height || 10))
        );
      }
    }
  }

  if (
    threePlusColBands >= EXTRACTION_LIMITS.minBandsForThreeColGridRejection &&
    threePlusColBands / Math.max(1, bands.length) >= 0.3
  ) {
    return {
      code: 'UNSUPPORTED_LAYOUT',
      pageNumber,
      region: {
        x: Math.max(0, Math.round(anomalyMinX)),
        y: Math.max(0, Math.round(anomalyMinY === Infinity ? 0 : anomalyMinY)),
        width: Math.max(1, Math.round(anomalyMaxX - anomalyMinX)),
        height: Math.max(
          1,
          Math.round(anomalyMaxY > anomalyMinY ? anomalyMaxY - anomalyMinY : 100)
        ),
      },
      reason: `Detected ${threePlusColBands} horizontal bands arranged into 3 or more columns/table cells on page ${pageNumber}.`,
      columnCount: 3,
    };
  }

  return null;
}

/**
 * Detects whether a page's positioned text items represent a two-column resume layout,
 * and separates full-width top header items from left-column and right-column items
 * so columns are never interleaved horizontally. Flags UNSUPPORTED_LAYOUT when geometry
 * reveals unseparable 3+ column grids or dense overlapping cross-gutter content.
 */
export function extractPageLinesAvoidingColumnMix(
  items: PositionedTextItem[],
  pageWidth: number,
  pageNumber = 1
): {
  lines: string[];
  geometricLines: GeometricLine[];
  isMultiColumn: boolean;
  isUnsupportedLayout?: boolean;
  layoutAnomaly?: LayoutAnomaly;
  segment?: DocumentColumnSegment;
} {
  const nonEmpty = items.filter((item) => item.str.trim().length > 0);
  if (nonEmpty.length === 0) {
    return { lines: [], geometricLines: [], isMultiColumn: false };
  }

  // First check for explicit 3+ column / complex grid anomaly
  const gridAnomaly = detectUnsupportedLayoutOnPage(
    nonEmpty,
    pageWidth,
    pageNumber
  );
  if (gridAnomaly) {
    return {
      lines: [],
      geometricLines: [],
      isMultiColumn: true,
      isUnsupportedLayout: true,
      layoutAnomaly: gridAnomaly,
    };
  }

  const minGutterX = pageWidth * 0.22;
  const maxGutterX = pageWidth * 0.72;
  const step = Math.max(6, pageWidth * 0.015);

  let bestGutterX: number | null = null;
  let bestScore = -Infinity;
  let bestCrossingCount = Infinity;
  let bestLeftCount = 0;
  let bestRightCount = 0;

  // Track whether there appear to be distinct narrow left + narrow right columns
  // even if crossing content ruins every candidate gutter.
  const narrowLeftCount = nonEmpty.filter(
    (it) => it.x + estimateItemWidth(it) <= pageWidth * 0.45
  ).length;
  const narrowRightCount = nonEmpty.filter(
    (it) => it.x >= pageWidth * 0.52
  ).length;

  for (let gx = minGutterX; gx <= maxGutterX; gx += step) {
    let leftCount = 0;
    let rightCount = 0;
    let crossingCount = 0;

    for (const item of nonEmpty) {
      const itemStart = item.x;
      const itemEnd = item.x + estimateItemWidth(item);

      if (itemStart < gx - 8 && itemEnd > gx + 12) {
        crossingCount++;
      } else if (itemEnd <= gx + 12) {
        leftCount++;
      } else if (itemStart >= gx - 8) {
        rightCount++;
      }
    }

    if (
      leftCount >= EXTRACTION_LIMITS.minItemsPerSideForTwoCol &&
      rightCount >= EXTRACTION_LIMITS.minItemsPerSideForTwoCol
    ) {
      const crossingRatio = crossingCount / nonEmpty.length;
      if (crossingCount < bestCrossingCount) {
        bestCrossingCount = crossingCount;
        bestLeftCount = leftCount;
        bestRightCount = rightCount;
      }
      if (
        crossingCount <= Math.max(4, nonEmpty.length * 0.15) &&
        crossingRatio <= EXTRACTION_LIMITS.maxAllowedTwoColCrossingRatio
      ) {
        const balanceScore = Math.min(leftCount, rightCount) - crossingCount;
        if (balanceScore > bestScore) {
          bestScore = balanceScore;
          bestGutterX = gx;
        }
      }
    }
  }

  // If strong narrow-left and narrow-right column clusters exist simultaneously,
  // yet NO clean vertical gutter exists without heavy mid-body crossings, flag UNSUPPORTED_LAYOUT
  if (
    bestGutterX === null &&
    narrowLeftCount >= 6 &&
    narrowRightCount >= 6 &&
    bestCrossingCount > Math.max(5, nonEmpty.length * 0.24) &&
    bestLeftCount >= 5 &&
    bestRightCount >= 5
  ) {
    return {
      lines: [],
      geometricLines: [],
      isMultiColumn: true,
      isUnsupportedLayout: true,
      layoutAnomaly: {
        code: 'UNSUPPORTED_LAYOUT',
        pageNumber,
        region: {
          x: 0,
          y: 0,
          width: Math.round(pageWidth),
          height: 792,
        },
        reason: `Overlapping multi-column / sidebar boxes on page ${pageNumber} prevented clean reading-order separation (${bestCrossingCount} cross-gutter elements).`,
        columnCount: 2,
        crossingRatio: Number((bestCrossingCount / nonEmpty.length).toFixed(2)),
      },
    };
  }

  if (bestGutterX === null) {
    const geometricLines = reconstructGeometricLinesFromItems(
      nonEmpty,
      pageNumber,
      'single'
    );
    return {
      lines: geometricLines.map((l) => l.text),
      geometricLines,
      isMultiColumn: false,
    };
  }

  const gutterX = bestGutterX;
  const headerItems: PositionedTextItem[] = [];
  const leftItems: PositionedTextItem[] = [];
  const rightItems: PositionedTextItem[] = [];

  for (const item of nonEmpty) {
    const itemStart = item.x;
    const itemEnd = item.x + estimateItemWidth(item);

    if (itemStart < gutterX - 8 && itemEnd > gutterX + 12) {
      headerItems.push(item);
    } else if (itemEnd <= gutterX + 12) {
      leftItems.push(item);
    } else {
      rightItems.push(item);
    }
  }

  const headerGeom = reconstructGeometricLinesFromItems(
    headerItems,
    pageNumber,
    'full'
  );
  const leftGeom = reconstructGeometricLinesFromItems(
    leftItems,
    pageNumber,
    'left'
  );
  const rightGeom = reconstructGeometricLinesFromItems(
    rightItems,
    pageNumber,
    'right'
  );

  const combinedGeom = [...headerGeom, ...leftGeom, ...rightGeom];
  const headerLines = headerGeom.map((l) => l.text);
  const leftLines = leftGeom.map((l) => l.text);
  const rightLines = rightGeom.map((l) => l.text);

  return {
    lines: [...headerLines, ...leftLines, ...rightLines],
    geometricLines: combinedGeom,
    isMultiColumn: true,
    segment: {
      header: headerLines,
      left: leftLines,
      right: rightLines,
      headerLines: headerGeom,
      leftLines: leftGeom,
      rightLines: rightGeom,
    },
  };
}

/**
 * Converts OCR word bounding boxes (top-down canvas coordinates) into PDF-like
 * bottom-up GeometricTextRuns and reconstructs column-safe reading order.
 */
export function reconstructOcrPageLines(
  words: OcrWordBox[],
  canvasWidth: number,
  canvasHeight: number,
  scale = 1,
  pageNumber = 1
): {
  lines: string[];
  geometricLines: GeometricLine[];
  runs: GeometricTextRun[];
  isMultiColumn: boolean;
  isUnsupportedLayout?: boolean;
  layoutAnomaly?: LayoutAnomaly;
  segment?: DocumentColumnSegment;
} {
  const safeScale = scale > 0 ? scale : 1;
  const pageWidth = canvasWidth / safeScale;

  const runs: GeometricTextRun[] = [];
  let idx = 0;

  for (const w of words) {
    const text = (w.text || '').trim();
    if (!text) continue;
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

    runs.push({
      id: `ocr-p${pageNumber}-r${++idx}`,
      str: text,
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      width: Number(width.toFixed(2)),
      height: Number(height.toFixed(2)),
      fontName: 'ocr-lstm',
      isBold: height >= 13.5,
      pageNumber,
    });
  }

  const isNoiseOnly = (text: string) =>
    /^[\s\-–—_.|•·,;:~=+*]+$/.test(text);

  const reconstructed = extractPageLinesAvoidingColumnMix(
    runs,
    pageWidth || 612,
    pageNumber
  );

  if (reconstructed.isUnsupportedLayout) {
    return {
      lines: [],
      geometricLines: [],
      runs,
      isMultiColumn: true,
      isUnsupportedLayout: true,
      layoutAnomaly: reconstructed.layoutAnomaly,
    };
  }

  const filteredGeom = reconstructed.geometricLines.filter(
    (g) => !isNoiseOnly(g.text)
  );
  const filterNoise = (list: string[]) =>
    list.filter((line) => !isNoiseOnly(line));

  return {
    lines: filteredGeom.map((g) => g.text),
    geometricLines: filteredGeom,
    runs,
    isMultiColumn: reconstructed.isMultiColumn,
    segment: reconstructed.segment
      ? {
          header: filterNoise(reconstructed.segment.header),
          left: filterNoise(reconstructed.segment.left),
          right: filterNoise(reconstructed.segment.right),
          headerLines: (reconstructed.segment.headerLines || []).filter(
            (g) => !isNoiseOnly(g.text)
          ),
          leftLines: (reconstructed.segment.leftLines || []).filter(
            (g) => !isNoiseOnly(g.text)
          ),
          rightLines: (reconstructed.segment.rightLines || []).filter(
            (g) => !isNoiseOnly(g.text)
          ),
        }
      : undefined,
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

function computeMedianFontHeight(lines: GeometricLine[]): number {
  if (lines.length === 0) return 10;
  const sorted = [...lines].map((l) => l.height).sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] || 10;
}

/**
 * Runs local browser OCR on image-based / rasterized PDF pages at ~300 DPI equivalent
 * using Tesseract LSTM engine mode 1 (OEM 1) and automatic page segmentation mode 3 (PSM 3).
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
): Promise<{
  lines: string[];
  geometricLines: GeometricLine[];
  runs: GeometricTextRun[];
  pageDimensions: PageDimension[];
  layoutAnomalies: LayoutAnomaly[];
  hasComplexLayout: boolean;
  columnSegments: DocumentColumnSegment[];
}> {
  const maxOcrPages = Math.min(pdfDoc.numPages, EXTRACTION_LIMITS.maxOcrPages);
  const allOcrLines: string[] = [];
  const allOcrGeometricLines: GeometricLine[] = [];
  const allOcrRuns: GeometricTextRun[] = [];
  const pageDimensions: PageDimension[] = [];
  const layoutAnomalies: LayoutAnomaly[] = [];
  const columnSegments: DocumentColumnSegment[] = [];
  let detectedMultiColumn = false;

  onProgress?.({
    stage: 'ocr',
    message:
      'No text layer detected (NO_TEXT_LAYER). Initializing Tesseract LSTM (PSM 3) OCR at ~300 DPI...',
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

  // OEM = 1 (LSTM_ONLY) per production architecture requirement
  const worker = await createWorkerFn('eng', EXTRACTION_LIMITS.ocrLstmOem);
  try {
    // PSM = 3 (Fully automatic page segmentation without OSD)
    if (typeof worker.setParameters === 'function') {
      await worker.setParameters({
        tessedit_pageseg_mode: EXTRACTION_LIMITS.ocrPsmAuto as never,
      });
    }

    for (let pageNum = 1; pageNum <= maxOcrPages; pageNum++) {
      onProgress?.({
        stage: 'ocr',
        message: `Running ~300 DPI LSTM OCR on page ${pageNum} of ${maxOcrPages}...`,
        page: pageNum,
        totalPages: maxOcrPages,
      });

      const page = await pdfDoc.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1.0 });
      pageDimensions.push({
        pageNumber: pageNum,
        width: baseViewport.width || 612,
        height: baseViewport.height || 792,
      });

      const maxBaseDim = Math.max(
        baseViewport.width || 612,
        baseViewport.height || 792
      );
      const safeCapScale = EXTRACTION_LIMITS.ocrMaxDimensionPx / maxBaseDim;
      const ocrScale = Math.max(
        2.0,
        Math.min(
          EXTRACTION_LIMITS.ocrMaxScale,
          Math.max(EXTRACTION_LIMITS.ocrTargetScale, Math.min(4.0, safeCapScale))
        )
      );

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

      const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.94);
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
          ocrScale,
          pageNum
        );
        allOcrRuns.push(...reconstructed.runs);

        if (reconstructed.isUnsupportedLayout && reconstructed.layoutAnomaly) {
          layoutAnomalies.push(reconstructed.layoutAnomaly);
        } else {
          if (reconstructed.isMultiColumn) {
            detectedMultiColumn = true;
            if (reconstructed.segment) {
              columnSegments.push(reconstructed.segment);
            }
          } else {
            columnSegments.push({
              header: [],
              left: reconstructed.lines,
              right: [],
              leftLines: reconstructed.geometricLines,
            });
          }
          for (const gLine of reconstructed.geometricLines) {
            gLine.lineIndex = allOcrGeometricLines.length;
            allOcrGeometricLines.push(gLine);
            allOcrLines.push(gLine.text);
          }
        }
      } else if (ocrResult.data.text) {
        const fallbackLines = ocrResult.data.text
          .split(/\r?\n/)
          .map((l) => normalizeExtractedLine(l))
          .filter(Boolean);
        const pageGeom: GeometricLine[] = fallbackLines.map((txt, idx) => ({
          lineIndex: allOcrGeometricLines.length + idx,
          text: txt,
          pageNumber: pageNum,
          x: 36,
          y: 750 - idx * 16,
          width: Math.min(520, txt.length * 6),
          height: 10.5,
          fontName: 'ocr-lstm',
          isBold: false,
          column: 'single',
          yGapAbove: idx === 0 ? 0 : 16,
          runIds: [],
        }));
        allOcrGeometricLines.push(...pageGeom);
        allOcrLines.push(...fallbackLines);
        columnSegments.push({
          header: [],
          left: fallbackLines,
          right: [],
          leftLines: pageGeom,
        });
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
    geometricLines: allOcrGeometricLines,
    runs: allOcrRuns,
    pageDimensions,
    layoutAnomalies,
    hasComplexLayout: detectedMultiColumn,
    columnSegments: detectedMultiColumn ? columnSegments : [],
  };
}

/**
 * Extracts structured text lines with spatial geometry (x, y, width, height, fontName, isBold),
 * links, and layout anomalies from a PDF buffer.
 * Automatically triggers local ~300 DPI LSTM OCR if the PDF has NO_TEXT_LAYER.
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
    let allGeometricLines: GeometricLine[] = [];
    let allRuns: GeometricTextRun[] = [];
    let pageDimensions: PageDimension[] = [];
    let layoutAnomalies: LayoutAnomaly[] = [];
    let columnSegments: DocumentColumnSegment[] = [];
    const extractedLinks = new Set<string>();
    let hasComplexLayout = false;
    let usedOcr = false;
    let hasTextLayer = true;

    try {
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        options?.onProgress?.({
          stage: 'reading',
          message: `Extracting text & spatial geometry from PDF page ${pageNum} of ${numPages}...`,
          page: pageNum,
          totalPages: numPages,
        });

        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.0 });
        pageDimensions.push({
          pageNumber: pageNum,
          width: viewport.width || 612,
          height: viewport.height || 792,
        });

        const textContent = await page.getTextContent();
        const styles =
          (textContent.styles as Record<string, { fontFamily?: string }>) || {};

        const pageRuns: GeometricTextRun[] = [];
        let runCounter = 0;

        for (const rawItem of textContent.items) {
          if ('str' in rawItem && typeof rawItem.str === 'string') {
            const transform = rawItem.transform || [1, 0, 0, 1, 0, 0];
            const rawFontKey =
              'fontName' in rawItem && typeof rawItem.fontName === 'string'
                ? rawItem.fontName
                : '';
            const fontFamily = styles[rawFontKey]?.fontFamily || '';
            const resolvedFontName = fontFamily || rawFontKey || 'default';
            const isBold = ENTITY_HEURISTICS.boldFontPattern.test(
              `${rawFontKey} ${fontFamily}`
            );

            pageRuns.push({
              id: `pdf-p${pageNum}-r${++runCounter}`,
              str: rawItem.str,
              x: Number((Number(transform[4]) || 0).toFixed(2)),
              y: Number((Number(transform[5]) || 0).toFixed(2)),
              width: Number((Number(rawItem.width) || 0).toFixed(2)),
              height: Number(
                (
                  Number(rawItem.height) ||
                  Math.abs(Number(transform[3])) ||
                  10
                ).toFixed(2)
              ),
              fontName: resolvedFontName,
              isBold,
              pageNumber: pageNum,
            });
          }
        }

        allRuns.push(...pageRuns);

        const colResult = extractPageLinesAvoidingColumnMix(
          pageRuns,
          viewport.width || 612,
          pageNum
        );

        if (colResult.isUnsupportedLayout && colResult.layoutAnomaly) {
          layoutAnomalies.push(colResult.layoutAnomaly);
        } else {
          if (colResult.isMultiColumn && colResult.segment) {
            hasComplexLayout = true;
            columnSegments.push(colResult.segment);
          } else {
            columnSegments.push({
              header: [],
              left: colResult.lines,
              right: [],
              leftLines: colResult.geometricLines,
            });
          }

          for (const gLine of colResult.geometricLines) {
            gLine.lineIndex = allGeometricLines.length;
            allGeometricLines.push(gLine);
            allLines.push(gLine.text);
          }
        }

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

      if (layoutAnomalies.length > 0 && allLines.length === 0) {
        const first = layoutAnomalies[0];
        return {
          success: false,
          fileType: 'pdf',
          fileName,
          lines: [],
          rawText: '',
          pageCount: numPages,
          hasComplexLayout: true,
          hasTables: true,
          extractedLinks: Array.from(extractedLinks),
          photoNotice: 'Profile photo not imported. You can upload one manually.',
          artifacts: {
            rawText: '',
            blocks: allRuns,
            geometricLines: [],
            detectedSections: [],
            pageDimensions,
            layoutAnomalies,
            hasTextLayer: allRuns.length > 0,
            maxFontHeight: 0,
            medianFontHeight: 10,
          },
          errorCode: 'UNSUPPORTED_LAYOUT',
          errorMessage: `Unsupported multi-column or dense table layout detected (UNSUPPORTED_LAYOUT) on page ${first.pageNumber} at region (${first.region.x}, ${first.region.y}, ${first.region.width}x${first.region.height}). ${first.reason} Please upload a 1-column or clean 2-column resume.`,
        };
      }

      const initialRawText = allLines.join('\n').trim();
      const initialAlphaCount = initialRawText.replace(
        /[^a-zA-Z0-9\u0600-\u06FF]/g,
        ''
      ).length;

      let ocrFailureReason = '';

      if (initialAlphaCount < EXTRACTION_LIMITS.minTextLayerAlphaChars) {
        hasTextLayer = false;

        if (typeof window !== 'undefined' && typeof document !== 'undefined') {
          try {
            const ocrOutput = await runBrowserOcrOnPdfPages(
              pdfDoc as unknown as Parameters<typeof runBrowserOcrOnPdfPages>[0],
              options?.onProgress
            );

            if (ocrOutput.layoutAnomalies.length > 0) {
              const first = ocrOutput.layoutAnomalies[0];
              return {
                success: false,
                fileType: 'pdf',
                fileName,
                lines: [],
                rawText: '',
                pageCount: numPages,
                hasComplexLayout: true,
                hasTables: true,
                usedOcr: true,
                extractedLinks: Array.from(extractedLinks),
                photoNotice:
                  'Profile photo not imported. You can upload one manually.',
                artifacts: {
                  rawText: '',
                  blocks: ocrOutput.runs,
                  geometricLines: [],
                  detectedSections: [],
                  pageDimensions: ocrOutput.pageDimensions,
                  layoutAnomalies: ocrOutput.layoutAnomalies,
                  hasTextLayer: false,
                  maxFontHeight: 0,
                  medianFontHeight: 10,
                },
                errorCode: 'UNSUPPORTED_LAYOUT',
                errorMessage: `Scanned PDF contains an unsupported multi-column/table layout (UNSUPPORTED_LAYOUT) on page ${first.pageNumber} at region (${first.region.x}, ${first.region.y}, ${first.region.width}x${first.region.height}). ${first.reason}`,
              };
            }

            if (ocrOutput.lines.length > 0) {
              allLines = ocrOutput.lines;
              allGeometricLines = ocrOutput.geometricLines;
              allRuns = ocrOutput.runs;
              pageDimensions = ocrOutput.pageDimensions;
              usedOcr = true;
              if (ocrOutput.hasComplexLayout) {
                hasComplexLayout = true;
                columnSegments = ocrOutput.columnSegments;
              } else {
                columnSegments = [];
              }
            }
          } catch (ocrErr) {
            ocrFailureReason =
              ocrErr instanceof Error ? ocrErr.message : String(ocrErr);
          }
        }
      }

      const finalRawText = allLines.join('\n').trim();
      const finalAlphaCount = finalRawText.replace(
        /[^a-zA-Z0-9\u0600-\u06FF]/g,
        ''
      ).length;

      if (finalAlphaCount < EXTRACTION_LIMITS.minTextLayerAlphaChars) {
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
          artifacts: {
            rawText: finalRawText,
            blocks: allRuns,
            geometricLines: allGeometricLines,
            detectedSections: [],
            pageDimensions,
            layoutAnomalies,
            hasTextLayer: false,
            maxFontHeight: 0,
            medianFontHeight: 10,
          },
          errorCode: 'NO_TEXT_LAYER',
          errorMessage: ocrFailureReason
            ? `No selectable text layer detected (NO_TEXT_LAYER) and local OCR could not read this scanned/image-only document (${ocrFailureReason}). Please upload a clearer scan, a text-based PDF, Word (.docx), Markdown (.md), or Text (.txt) resume.`
            : 'No selectable text layer detected (NO_TEXT_LAYER): this PDF appears to be a scanned or image-only document without readable text. Please upload a text-based PDF, Word (.docx), Markdown (.md), or Text (.txt) resume.',
        };
      }
    } finally {
      await loadingTask.destroy().catch(() => {});
    }

    const rawText = allLines.join('\n').trim();
    const maxFontHeight = allGeometricLines.reduce(
      (max, l) => Math.max(max, l.height),
      0
    );
    const medianFontHeight = computeMedianFontHeight(allGeometricLines);

    return {
      success: true,
      fileType: 'pdf',
      fileName,
      lines: allLines,
      rawText,
      pageCount: numPages,
      hasComplexLayout,
      hasTables: layoutAnomalies.length > 0,
      usedOcr,
      extractedLinks: Array.from(extractedLinks),
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      columnSegments: hasComplexLayout ? columnSegments : undefined,
      artifacts: {
        rawText,
        blocks: allRuns,
        geometricLines: allGeometricLines,
        detectedSections: [],
        pageDimensions,
        layoutAnomalies,
        hasTextLayer,
        maxFontHeight,
        medianFontHeight,
      },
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
