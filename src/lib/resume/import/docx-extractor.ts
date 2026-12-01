import {
  DocumentColumnSegment,
  ExtractedDocumentResult,
  ExtractionArtifacts,
  GeometricLine,
  GeometricTextRun,
  ImportExtractionProgress,
  LayoutAnomaly,
  MAX_IMPORT_FILE_SIZE_BYTES,
  normalizeExtractedLine,
  extractTextFromPdfBuffer,
} from './pdf-extractor';
import { extractTextFromTextOrMarkdownBuffer } from './text-extractor';

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&bull;/gi, '•')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

interface HtmlLineWithStyle {
  text: string;
  height: number;
  isBold: boolean;
  headingLevel?: number;
}

function convertHtmlFragmentToStyledLines(fragment: string): HtmlLineWithStyle[] {
  const cleaned = fragment
    .replace(/<img\b[^>]*>/gi, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');

  // Tokenize block-level boundaries with typography cues before stripping inner tags
  const marked = cleaned
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, '\n[[H1]]$1[[/H]]\n')
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, '\n[[H2]]$1[[/H]]\n')
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, '\n[[H3]]$1[[/H]]\n')
    .replace(/<h[4-6]\b[^>]*>([\s\S]*?)<\/h[4-6]>/gi, '\n[[H4]]$1[[/H]]\n')
    .replace(/<li\b[^>]*>/gi, '\n• ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<\/t[dh]>\s*<t[dh]\b[^>]*>/gi, ' | ')
    .replace(/<\/tr>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|ul|ol|table|blockquote|section)>/gi, '\n')
    .replace(/<(p|div|tr)\b[^>]*>/gi, '\n');

  const result: HtmlLineWithStyle[] = [];

  for (const rawLine of marked.split(/\r?\n/)) {
    let working = rawLine;
    let height = 10.5;
    let isBold = false;
    let headingLevel: number | undefined;

    const hMatch = /^\s*\[\[H([1-4])\]\]([\s\S]*?)\[\[\/H\]\]\s*$/i.exec(
      working
    );
    if (hMatch) {
      headingLevel = parseInt(hMatch[1], 10);
      working = hMatch[2];
      isBold = true;
      height = headingLevel === 1 ? 20 : headingLevel === 2 ? 15 : 13;
    } else if (/^\s*<(strong|b)\b[^>]*>[\s\S]*<\/\1>\s*$/i.test(working.trim())) {
      isBold = true;
      height = 11.5;
    }

    const stripped = decodeHtmlEntities(
      working
        .replace(/\[\[\/?H[1-4]?\]\]/gi, '')
        .replace(/<[^>]+>/g, '')
    );

    const cleanedPipes = stripped
      .split('|')
      .map((part) => part.trim())
      .filter(Boolean)
      .join(' | ');
    const normalized = normalizeExtractedLine(cleanedPipes);
    if (normalized) {
      result.push({ text: normalized, height, isBold, headingLevel });
    }
  }

  return result;
}

function convertHtmlFragmentToLines(fragment: string): string[] {
  return convertHtmlFragmentToStyledLines(fragment).map((s) => s.text);
}

function buildSyntheticGeomLines(
  styled: HtmlLineWithStyle[],
  column: GeometricLine['column'],
  startIndex = 0,
  startY = 760
): GeometricLine[] {
  const x = column === 'right' ? 220 : 36;
  return styled.map((item, idx) => ({
    lineIndex: startIndex + idx,
    text: item.text,
    pageNumber: 1,
    x,
    y: Math.max(40, startY - idx * 16),
    width: Math.min(column === 'left' ? 170 : 520, item.text.length * 6),
    height: item.height,
    fontName: item.isBold ? 'docx-bold' : 'docx-regular',
    isBold: item.isBold,
    column,
    yGapAbove: idx === 0 ? 0 : 16,
    runIds: [`docx-l${startIndex + idx}`],
    headingLevel: item.headingLevel,
  }));
}

/**
 * Parses a Word XML fragment (`word/document.xml`, `<w:txbxContent>`, `word/header*.xml`)
 * into clean lines, preserving bullet markers (`<w:numPr>`) and paragraph boundaries (`<w:p>`).
 */
export function extractParagraphsFromWordXml(xmlContent: string): string[] {
  if (!xmlContent) return [];

  const cleanedXml = xmlContent.replace(
    /<mc:Fallback\b[^>]*>[\s\S]*?<\/mc:Fallback>/gi,
    ''
  );

  const lines: string[] = [];
  const paragraphRegex = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/gi;
  let pMatch: RegExpExecArray | null;

  while ((pMatch = paragraphRegex.exec(cleanedXml)) !== null) {
    const pBody = pMatch[1];
    const hasBullet = /<w:numPr\b/i.test(pBody);

    const normalizedRuns = pBody
      .replace(/<w:tab\b[^>]*\/?>/gi, '<w:t> | </w:t>')
      .replace(/<w:br\b[^>]*\/?>/gi, '\n');

    const textParts: string[] = [];
    const textRegex = /(?:<w:t\b[^>]*>([\s\S]*?)<\/w:t>|(\n))/gi;
    let tMatch: RegExpExecArray | null;
    while ((tMatch = textRegex.exec(normalizedRuns)) !== null) {
      if (tMatch[2]) {
        textParts.push('\n');
      } else if (tMatch[1] !== undefined) {
        textParts.push(decodeHtmlEntities(tMatch[1]));
      }
    }

    const joinedParagraph = textParts.join('');
    for (const subLine of joinedParagraph.split(/\r?\n/)) {
      const cleanedPipes = subLine
        .split('|')
        .map((part) => part.trim())
        .filter(Boolean)
        .join(' | ');
      let normalized = normalizeExtractedLine(cleanedPipes);
      if (!normalized) continue;
      if (hasBullet && !normalized.startsWith('•')) {
        normalized = `• ${normalized}`;
      }
      lines.push(normalized);
    }
  }

  return lines;
}

/**
 * Inspects Mammoth HTML output and splits multi-block 2-column layout tables cleanly,
 * while flagging complex 3+ column data/grid tables as UNSUPPORTED_LAYOUT when dense.
 */
export function parseMammothHtmlToLines(html: string): {
  lines: string[];
  geometricLines: GeometricLine[];
  extractedLinks: string[];
  hasTables: boolean;
  isMultiColumnLayout: boolean;
  isUnsupportedLayout?: boolean;
  layoutAnomaly?: LayoutAnomaly;
  columnSegments?: DocumentColumnSegment[];
  candidatePhotoDataUrl?: string;
} {
  const extractedLinks = new Set<string>();
  const hasTables = /<table[\s>]/i.test(html);

  const hrefRegex = /<a\b[^>]*?\bhref=["']([^"']+)["'][^>]*>/gi;
  let hrefMatch: RegExpExecArray | null;
  while ((hrefMatch = hrefRegex.exec(html)) !== null) {
    const href = decodeHtmlEntities(hrefMatch[1].trim());
    if (href && !href.startsWith('#')) {
      extractedLinks.add(href);
    }
  }

  const imgRegex =
    /<img\b[^>]*?\bsrc=["'](data:image\/(?:jpeg|jpg|png|webp);base64,[^"']+)["'][^>]*>/gi;
  const images: string[] = [];
  let imgMatch: RegExpExecArray | null;
  while ((imgMatch = imgRegex.exec(html)) !== null) {
    images.push(imgMatch[1]);
  }

  let candidatePhotoDataUrl: string | undefined;
  if (images.length === 1) {
    const dataUrl = images[0];
    const base64Part = dataUrl.split(',')[1] || '';
    const approxBytes = Math.floor((base64Part.length * 3) / 4);
    if (approxBytes >= 1500 && approxBytes <= 500 * 1024) {
      candidatePhotoDataUrl = dataUrl;
    }
  }

  if (!hasTables) {
    const styled = convertHtmlFragmentToStyledLines(html);
    const geom = buildSyntheticGeomLines(styled, 'single');
    return {
      lines: styled.map((s) => s.text),
      geometricLines: geom,
      extractedLinks: Array.from(extractedLinks),
      hasTables: false,
      isMultiColumnLayout: false,
      candidatePhotoDataUrl,
    };
  }

  const lines: string[] = [];
  const geometricLines: GeometricLine[] = [];
  const columnSegments: DocumentColumnSegment[] = [];
  let isMultiColumnLayout = false;

  const tableRegex = /<table\b[^>]*>([\s\S]*?)<\/table>/gi;
  let lastIndex = 0;
  let tMatch: RegExpExecArray | null;

  while ((tMatch = tableRegex.exec(html)) !== null) {
    const beforeHtml = html.slice(lastIndex, tMatch.index);
    const beforeStyled = convertHtmlFragmentToStyledLines(beforeHtml);
    const beforeGeom = buildSyntheticGeomLines(
      beforeStyled,
      'full',
      geometricLines.length
    );
    geometricLines.push(...beforeGeom);
    const beforeLines = beforeStyled.map((s) => s.text);
    lines.push(...beforeLines);

    const tableInner = tMatch[1];
    const rows: string[][] = [];
    const rowRegex = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
    let rMatch: RegExpExecArray | null;
    while ((rMatch = rowRegex.exec(tableInner)) !== null) {
      const cells: string[] = [];
      const cellRegex = /<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi;
      let cMatch: RegExpExecArray | null;
      while ((cMatch = cellRegex.exec(rMatch[1])) !== null) {
        cells.push(cMatch[1]);
      }
      if (cells.length > 0) rows.push(cells);
    }

    const maxCols = rows.reduce((max, r) => Math.max(max, r.length), 0);
    const multiBlockRowCount = rows.filter((r) =>
      r.some((cell) => {
        const cellLines = convertHtmlFragmentToLines(cell);
        return cellLines.length >= 2 || /<h[1-6]\b|<ul\b|<ol\b/i.test(cell);
      })
    ).length;

    // Dense 3+ column multi-block Word tables are outside safe reading-order guarantees
    if (maxCols >= 3 && multiBlockRowCount >= 3) {
      return {
        lines: [],
        geometricLines: [],
        extractedLinks: Array.from(extractedLinks),
        hasTables: true,
        isMultiColumnLayout: true,
        isUnsupportedLayout: true,
        layoutAnomaly: {
          code: 'UNSUPPORTED_LAYOUT',
          pageNumber: 1,
          region: { x: 36, y: 100, width: 540, height: 600 },
          reason: `Detected a ${maxCols}-column, ${rows.length}-row complex Word table with multi-line cells.`,
          columnCount: maxCols,
        },
        candidatePhotoDataUrl,
      };
    }

    const hasMultiBlockCells = maxCols >= 2 && multiBlockRowCount >= 1;

    if (hasMultiBlockCells && maxCols >= 2) {
      isMultiColumnLayout = true;
      const colStyledList: HtmlLineWithStyle[][] = Array.from(
        { length: maxCols },
        () => []
      );
      for (const r of rows) {
        for (let colIdx = 0; colIdx < r.length; colIdx++) {
          const cellStyled = convertHtmlFragmentToStyledLines(r[colIdx]);
          colStyledList[colIdx].push(...cellStyled);
        }
      }

      const nonEmptyCols = colStyledList.filter((col) => col.length > 0);
      const leftStyled = nonEmptyCols[0] || [];
      const rightStyled = nonEmptyCols.slice(1).flat();

      const leftGeom = buildSyntheticGeomLines(
        leftStyled,
        'left',
        geometricLines.length,
        700
      );
      geometricLines.push(...leftGeom);
      const rightGeom = buildSyntheticGeomLines(
        rightStyled,
        'right',
        geometricLines.length,
        700
      );
      geometricLines.push(...rightGeom);

      const leftLines = leftStyled.map((s) => s.text);
      const rightLines = rightStyled.map((s) => s.text);
      lines.push(...leftLines, ...rightLines);

      if (nonEmptyCols.length >= 2) {
        columnSegments.push({
          header: beforeLines,
          left: leftLines,
          right: rightLines,
          headerLines: beforeGeom,
          leftLines: leftGeom,
          rightLines: rightGeom,
        });
      } else if (beforeLines.length > 0 || nonEmptyCols.length === 1) {
        columnSegments.push({
          header: beforeLines,
          left: leftLines,
          right: [],
          headerLines: beforeGeom,
          leftLines: leftGeom,
          rightLines: [],
        });
      }
    } else {
      const inlineStyled = convertHtmlFragmentToStyledLines(tMatch[0]);
      const inlineGeom = buildSyntheticGeomLines(
        inlineStyled,
        'single',
        geometricLines.length
      );
      geometricLines.push(...inlineGeom);
      const inlineTableLines = inlineStyled.map((s) => s.text);
      lines.push(...inlineTableLines);
      if (beforeLines.length > 0 || inlineTableLines.length > 0) {
        columnSegments.push({
          header: beforeLines,
          left: inlineTableLines,
          right: [],
          headerLines: beforeGeom,
          leftLines: inlineGeom,
          rightLines: [],
        });
      }
    }

    lastIndex = tMatch.index + tMatch[0].length;
  }

  const tailHtml = html.slice(lastIndex);
  if (tailHtml) {
    const tailStyled = convertHtmlFragmentToStyledLines(tailHtml);
    const tailGeom = buildSyntheticGeomLines(
      tailStyled,
      'single',
      geometricLines.length
    );
    geometricLines.push(...tailGeom);
    const tailLines = tailStyled.map((s) => s.text);
    lines.push(...tailLines);
    if (tailLines.length > 0) {
      columnSegments.push({
        header: [],
        left: tailLines,
        right: [],
        leftLines: tailGeom,
      });
    }
  }

  return {
    lines,
    geometricLines,
    extractedLinks: Array.from(extractedLinks),
    hasTables,
    isMultiColumnLayout,
    columnSegments: isMultiColumnLayout ? columnSegments : undefined,
    candidatePhotoDataUrl,
  };
}

/**
 * Uses JSZip to directly inspect OpenXML parts inside `.docx` that Mammoth skips:
 * - Document headers (`word/header*.xml`) & footers (`word/footer*.xml`)
 * - Floating Word text boxes (`<w:txbxContent>`)
 * - Hyperlink relationship targets (`word/_rels/*.rels`)
 */
async function extractSupplementFromDocxZip(buffer: ArrayBuffer): Promise<{
  headerLines: string[];
  footerLines: string[];
  textboxLines: string[];
  bodyXmlLines: string[];
  relLinks: string[];
}> {
  const headerLines: string[] = [];
  const footerLines: string[] = [];
  const textboxLines: string[] = [];
  const bodyXmlLines: string[] = [];
  const relLinks = new Set<string>();

  try {
    const JSZipMod = await import('jszip');
    const JSZip = JSZipMod.default || JSZipMod;
    const zip = await JSZip.loadAsync(buffer);

    const fileNames = Object.keys(zip.files).sort();

    for (const name of fileNames) {
      if (/^word\/_rels\/.+\.rels$/i.test(name)) {
        const relXml = await zip.files[name].async('string');
        const targetRegex =
          /TargetMode=["']External["'][^>]*Target=["']([^"']+)["']|Target=["']([^"']+)["'][^>]*TargetMode=["']External["']/gi;
        let m: RegExpExecArray | null;
        while ((m = targetRegex.exec(relXml)) !== null) {
          const url = decodeHtmlEntities((m[1] || m[2] || '').trim());
          if (url && /^(https?:\/\/|mailto:)/i.test(url)) {
            relLinks.add(url.replace(/^mailto:/i, ''));
          }
        }
      }
    }

    for (const name of fileNames) {
      if (/^word\/header\d*\.xml$/i.test(name)) {
        const xml = await zip.files[name].async('string');
        headerLines.push(...extractParagraphsFromWordXml(xml));
      }
    }

    for (const name of fileNames) {
      if (/^word\/footer\d*\.xml$/i.test(name)) {
        const xml = await zip.files[name].async('string');
        footerLines.push(...extractParagraphsFromWordXml(xml));
      }
    }

    const docEntry = zip.files['word/document.xml'];
    if (docEntry) {
      const docXml = await docEntry.async('string');
      const cleanedDocXml = docXml.replace(
        /<mc:Fallback\b[^>]*>[\s\S]*?<\/mc:Fallback>/gi,
        ''
      );
      const txbxRegex = /<w:txbxContent\b[^>]*>([\s\S]*?)<\/w:txbxContent>/gi;
      let txbxMatch: RegExpExecArray | null;
      while ((txbxMatch = txbxRegex.exec(cleanedDocXml)) !== null) {
        textboxLines.push(...extractParagraphsFromWordXml(txbxMatch[1]));
      }
      bodyXmlLines.push(...extractParagraphsFromWordXml(cleanedDocXml));
    }
  } catch {
    // Non-fatal
  }

  return {
    headerLines,
    footerLines,
    textboxLines,
    bodyXmlLines,
    relLinks: Array.from(relLinks),
  };
}

function buildDocxArtifacts(
  rawText: string,
  geometricLines: GeometricLine[],
  layoutAnomalies: LayoutAnomaly[] = []
): ExtractionArtifacts {
  const blocks: GeometricTextRun[] = geometricLines.map((gl) => ({
    id: gl.runIds[0] || `docx-r-${gl.lineIndex}`,
    str: gl.text,
    x: gl.x,
    y: gl.y,
    width: gl.width,
    height: gl.height,
    fontName: gl.fontName,
    isBold: gl.isBold,
    pageNumber: gl.pageNumber,
  }));
  const heights = geometricLines.map((g) => g.height).sort((a, b) => a - b);
  return {
    rawText,
    blocks,
    geometricLines,
    detectedSections: [],
    pageDimensions: [{ pageNumber: 1, width: 612, height: 792 }],
    layoutAnomalies,
    hasTextLayer: rawText.length > 0,
    maxFontHeight: heights[heights.length - 1] || 10.5,
    medianFontHeight: heights[Math.floor(heights.length / 2)] || 10.5,
  };
}

/**
 * Extracts structured text lines, synthetic typography geometry, links, and metadata from a DOCX ArrayBuffer.
 */
export async function extractTextFromDocxBuffer(
  buffer: ArrayBuffer,
  fileName = 'resume.docx'
): Promise<ExtractedDocumentResult> {
  if (!buffer || buffer.byteLength === 0) {
    return {
      success: false,
      fileType: 'docx',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 1,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'EMPTY_FILE',
      errorMessage: 'The uploaded Word document is empty (0 bytes).',
    };
  }

  if (buffer.byteLength > MAX_IMPORT_FILE_SIZE_BYTES) {
    return {
      success: false,
      fileType: 'docx',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 1,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'FILE_TOO_LARGE',
      errorMessage:
        'File size exceeds the 10 MB limit. Please upload a DOCX file smaller than 10 MB.',
    };
  }

  const uint8 = new Uint8Array(buffer.slice(0, 8));
  const isZipHeader =
    uint8.length >= 4 &&
    uint8[0] === 0x50 &&
    uint8[1] === 0x4b &&
    uint8[2] === 0x03 &&
    uint8[3] === 0x04;

  const isLegacyDocHeader =
    uint8.length >= 4 &&
    uint8[0] === 0xd0 &&
    uint8[1] === 0xcf &&
    uint8[2] === 0x11 &&
    uint8[3] === 0xe0;

  if (isLegacyDocHeader) {
    return {
      success: false,
      fileType: 'docx',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 0,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'UNSUPPORTED_FORMAT',
      errorMessage:
        'Legacy Microsoft Word (.doc) binary files are not supported. Please save your resume as a modern Word (.docx) or PDF (.pdf) file.',
    };
  }

  if (!isZipHeader) {
    return {
      success: false,
      fileType: 'docx',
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
        'This file is not a valid Word (.docx) document. Please upload an uncorrupted .docx or .pdf file.',
    };
  }

  try {
    let htmlValue = '';
    let rawValue = '';

    if (typeof window !== 'undefined') {
      const mammothBrowserMod = await import('mammoth/mammoth.browser');
      const mammothBrowser = mammothBrowserMod.default || mammothBrowserMod;
      const htmlRes = await mammothBrowser.convertToHtml({
        arrayBuffer: buffer,
      });
      htmlValue = htmlRes.value || '';
      const initialParsed = parseMammothHtmlToLines(htmlValue);
      const initialAlpha = initialParsed.lines
        .join('\n')
        .replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '').length;
      if (initialParsed.lines.length === 0 || initialAlpha < 15) {
        const rawRes = await mammothBrowser.extractRawText({
          arrayBuffer: buffer,
        });
        rawValue = rawRes.value || '';
      }
    } else {
      const mammothMod = await import('mammoth');
      const mammoth = mammothMod.default || mammothMod;
      const nodeBuffer = Buffer.from(buffer);
      const htmlRes = await mammoth.convertToHtml({ buffer: nodeBuffer });
      htmlValue = htmlRes.value || '';
      const initialParsed = parseMammothHtmlToLines(htmlValue);
      const initialAlpha = initialParsed.lines
        .join('\n')
        .replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '').length;
      if (initialParsed.lines.length === 0 || initialAlpha < 15) {
        const rawRes = await mammoth.extractRawText({ buffer: nodeBuffer });
        rawValue = rawRes.value || '';
      }
    }

    const parsed = parseMammothHtmlToLines(htmlValue);
    if (parsed.isUnsupportedLayout && parsed.layoutAnomaly) {
      return {
        success: false,
        fileType: 'docx',
        fileName,
        lines: [],
        rawText: '',
        pageCount: 1,
        hasComplexLayout: true,
        hasTables: true,
        extractedLinks: parsed.extractedLinks,
        photoNotice: 'Profile photo not imported. You can upload one manually.',
        artifacts: buildDocxArtifacts('', [], [parsed.layoutAnomaly]),
        errorCode: 'UNSUPPORTED_LAYOUT',
        errorMessage: `Unsupported multi-column table layout detected (UNSUPPORTED_LAYOUT) in "${fileName}": ${parsed.layoutAnomaly.reason} Please simplify to a 1-column or 2-column layout.`,
      };
    }

    const zipSupplement = await extractSupplementFromDocxZip(buffer);

    let bodyLines = parsed.lines;
    let bodyGeomLines = parsed.geometricLines;
    const htmlAlphaCount = bodyLines
      .join('\n')
      .replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '').length;

    if ((bodyLines.length === 0 || htmlAlphaCount < 15) && rawValue) {
      const rawLines = rawValue
        .split(/\r?\n/)
        .map((l) => normalizeExtractedLine(l))
        .filter(Boolean);
      const rawAlphaCount = rawLines
        .join('\n')
        .replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '').length;
      if (rawAlphaCount > htmlAlphaCount) {
        bodyLines = rawLines;
        bodyGeomLines = buildSyntheticGeomLines(
          rawLines.map((t) => ({ text: t, height: 10.5, isBold: false })),
          'single'
        );
      }
    }

    if (bodyLines.length === 0 && zipSupplement.bodyXmlLines.length > 0) {
      bodyLines = zipSupplement.bodyXmlLines;
      bodyGeomLines = buildSyntheticGeomLines(
        bodyLines.map((t) => ({ text: t, height: 10.5, isBold: false })),
        'single'
      );
    }

    const seenNormalized = new Set<string>(
      bodyLines.map((l) => l.replace(/^•\s*/, '').toLowerCase())
    );
    const dedupeExtra = (candidates: string[]): string[] => {
      const unique: string[] = [];
      for (const line of candidates) {
        const key = line.replace(/^•\s*/, '').toLowerCase();
        if (!key || seenNormalized.has(key)) continue;
        seenNormalized.add(key);
        unique.push(line);
      }
      return unique;
    };

    const uniqueHeaderLines = dedupeExtra(zipSupplement.headerLines);
    const uniqueTextboxLines = dedupeExtra(zipSupplement.textboxLines);
    const uniqueFooterLines = dedupeExtra(zipSupplement.footerLines);

    const headerGeom = buildSyntheticGeomLines(
      uniqueHeaderLines.map((t, idx) => ({
        text: t,
        height: idx === 0 ? 18 : 11,
        isBold: idx === 0,
      })),
      'full',
      0,
      780
    );
    const textboxGeom = buildSyntheticGeomLines(
      uniqueTextboxLines.map((t) => ({ text: t, height: 10.5, isBold: false })),
      'left',
      0,
      300
    );
    const footerGeom = buildSyntheticGeomLines(
      uniqueFooterLines.map((t) => ({ text: t, height: 10, isBold: false })),
      'single',
      0,
      100
    );

    const combinedGeom = [
      ...headerGeom,
      ...bodyGeomLines,
      ...textboxGeom,
      ...footerGeom,
    ].map((g, idx) => ({ ...g, lineIndex: idx }));

    const lines = [
      ...uniqueHeaderLines,
      ...bodyLines,
      ...uniqueTextboxLines,
      ...uniqueFooterLines,
    ];

    const mergedLinks = Array.from(
      new Set([...parsed.extractedLinks, ...zipSupplement.relLinks])
    );

    let columnSegments = parsed.columnSegments;
    if (columnSegments && columnSegments.length > 0) {
      if (uniqueHeaderLines.length > 0) {
        columnSegments = columnSegments.map((seg, idx) =>
          idx === 0
            ? {
                ...seg,
                header: [...uniqueHeaderLines, ...seg.header],
                headerLines: [...headerGeom, ...(seg.headerLines || [])],
              }
            : seg
        );
      }
      if (uniqueTextboxLines.length > 0 || uniqueFooterLines.length > 0) {
        columnSegments = [
          ...columnSegments,
          {
            header: [],
            left: uniqueTextboxLines,
            right: uniqueFooterLines,
            leftLines: textboxGeom,
            rightLines: footerGeom,
          },
        ];
      }
    }

    const rawText = lines.join('\n').trim();
    const alphaNumericCount = rawText.replace(
      /[^a-zA-Z0-9\u0600-\u06FF]/g,
      ''
    ).length;

    if (alphaNumericCount < 15) {
      return {
        success: false,
        fileType: 'docx',
        fileName,
        lines: [],
        rawText: '',
        pageCount: 1,
        hasComplexLayout: parsed.isMultiColumnLayout || parsed.hasTables,
        hasTables: parsed.hasTables,
        extractedLinks: [],
        photoNotice: 'Profile photo not imported. You can upload one manually.',
        artifacts: buildDocxArtifacts('', [], []),
        errorCode: 'NO_TEXT_LAYER',
        errorMessage:
          'No readable text layer (NO_TEXT_LAYER) could be extracted from this Word document. Please ensure your resume contains selectable text rather than only scanned images.',
      };
    }

    return {
      success: true,
      fileType: 'docx',
      fileName,
      lines,
      rawText,
      pageCount: 1,
      hasComplexLayout: parsed.isMultiColumnLayout || parsed.hasTables,
      hasTables: parsed.hasTables,
      extractedLinks: mergedLinks,
      extractedPhotoDataUrl: parsed.candidatePhotoDataUrl,
      photoNotice: parsed.candidatePhotoDataUrl
        ? 'Embedded portrait photo detected and imported.'
        : 'Profile photo not imported. You can upload one manually.',
      columnSegments,
      artifacts: buildDocxArtifacts(rawText, combinedGeom),
    };
  } catch {
    return {
      success: false,
      fileType: 'docx',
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
        'Could not read this Word (.docx) document. The file may be corrupted or encrypted.',
    };
  }
}

/**
 * High-level dispatcher that validates file metadata and routes to PDF, DOCX, Markdown, or Text extraction.
 */
export async function extractResumeFile(
  file: File,
  options?: {
    onProgress?: (progress: ImportExtractionProgress) => void;
  }
): Promise<ExtractedDocumentResult> {
  const fileName = file.name || 'resume';
  const lowerName = fileName.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  if (lowerName.endsWith('.doc') || mime === 'application/msword') {
    return {
      success: false,
      fileType: 'docx',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 0,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'UNSUPPORTED_FORMAT',
      errorMessage:
        'Legacy .doc files are not supported. Please save your document as a .docx, .pdf, .md, or .txt file and try again.',
    };
  }

  const isPdf = lowerName.endsWith('.pdf') || mime === 'application/pdf';
  const isDocx =
    lowerName.endsWith('.docx') ||
    mime ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isMarkdown =
    lowerName.endsWith('.md') ||
    lowerName.endsWith('.markdown') ||
    mime === 'text/markdown' ||
    mime === 'text/x-markdown';
  const isPlainText =
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.text') ||
    mime === 'text/plain';

  if (!isPdf && !isDocx && !isMarkdown && !isPlainText) {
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
      errorCode: 'UNSUPPORTED_FORMAT',
      errorMessage:
        'Unsupported file format. Please upload a PDF (.pdf), Microsoft Word (.docx), Markdown (.md), or Text (.txt) resume.',
    };
  }

  const detectedType: ExtractedDocumentResult['fileType'] = isPdf
    ? 'pdf'
    : isDocx
      ? 'docx'
      : isMarkdown
        ? 'md'
        : 'txt';

  if (file.size === 0) {
    return {
      success: false,
      fileType: detectedType,
      fileName,
      lines: [],
      rawText: '',
      pageCount: 0,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'EMPTY_FILE',
      errorMessage: 'The selected file is empty (0 bytes).',
    };
  }

  if (file.size > MAX_IMPORT_FILE_SIZE_BYTES) {
    return {
      success: false,
      fileType: detectedType,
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
        'File exceeds the 10 MB maximum size limit. Please choose a file under 10 MB.',
    };
  }

  const buffer = await file.arrayBuffer();
  if (isPdf) {
    return extractTextFromPdfBuffer(buffer, fileName, options);
  }
  if (isDocx) {
    return extractTextFromDocxBuffer(buffer, fileName);
  }
  return extractTextFromTextOrMarkdownBuffer(
    buffer,
    fileName,
    isMarkdown ? 'md' : 'txt'
  );
}
