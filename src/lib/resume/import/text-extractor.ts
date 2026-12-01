import {
  ExtractedDocumentResult,
  ExtractionArtifacts,
  GeometricLine,
  GeometricTextRun,
  MAX_IMPORT_FILE_SIZE_BYTES,
  normalizeExtractedLine,
} from './pdf-extractor';

const SECTION_HEADING_LIKE_NUMBERED_REGEX =
  /^\d+[.)]\s*(?:summary|professional\s+summary|profile|about|objective|experience|work\s+experience|professional\s+experience|work\s+history|employment|education|academic\s+background|skills|technical\s+skills|core\s+skills|core\s+competencies|languages|projects|key\s+projects|certifications|contact|personal\s+info(?:rmation)?)\s*:?\s*$/i;

function looksBinaryContent(text: string): boolean {
  if (!text) return false;
  const sample = text.slice(0, 2000);
  let controlCount = 0;
  for (let i = 0; i < sample.length; i++) {
    const code = sample.charCodeAt(i);
    if (
      (code >= 0 && code <= 8) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      code === 65533
    ) {
      controlCount++;
    }
  }
  return controlCount > Math.max(4, sample.length * 0.03);
}

function stripInlineMarkdown(line: string, extractedLinks: Set<string>): string {
  let out = line;

  out = out.replace(/!\[[^\]]*\]\([^)]+\)/g, '');

  out = out.replace(
    /\[([^\]]+)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g,
    (_, rawLabel: string, rawTarget: string) => {
      const label = rawLabel.trim();
      const target = rawTarget.trim();

      if (/^mailto:/i.test(target)) {
        const email = target.replace(/^mailto:/i, '').trim();
        if (email && !label.toLowerCase().includes(email.toLowerCase())) {
          return `${label} (${email})`;
        }
        return email || label;
      }

      if (/^tel:/i.test(target)) {
        const phone = target.replace(/^tel:/i, '').trim();
        return phone || label;
      }

      if (/^https?:\/\//i.test(target) || /\.[a-z]{2,}/i.test(target)) {
        extractedLinks.add(target);
        const normLabel = label.toLowerCase().replace(/^https?:\/\/(www\.)?/i, '');
        const normTarget = target.toLowerCase().replace(/^https?:\/\/(www\.)?/i, '');
        if (normLabel === normTarget || normTarget.includes(normLabel)) {
          return target;
        }
        if (
          /^(github|gitlab|linkedin|portfolio|website|behance|dribbble|medium|twitter|x|youtube|kaggle|stackoverflow|live|demo|url|link)$/i.test(
            label
          )
        ) {
          return `${label}: ${target}`;
        }
        return `${label} | ${target}`;
      }

      return label;
    }
  );

  out = out.replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/gi, (_, url: string) => {
    const clean = url.replace(/^mailto:/i, '').trim();
    if (/^https?:\/\//i.test(clean)) {
      extractedLinks.add(clean);
    }
    return clean;
  });

  out = out.replace(/`([^`\n]+)`/g, '$1');

  out = out
    .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
    .replace(/__([^_\n]+?)__/g, '$1')
    .replace(/(^|[\s(])\*([^*\n]+?)\*(?=[\s).,;:!?]|$)/g, '$1$2')
    .replace(/(^|[\s(])_([^_\n]+?)_(?=[\s).,;:!?]|$)/g, '$1$2');

  return out;
}

function buildTextArtifacts(
  rawText: string,
  geometricLines: GeometricLine[],
  source: 'md' | 'txt'
): ExtractionArtifacts {
  const blocks: GeometricTextRun[] = geometricLines.map((gl) => ({
    id: `${source}-r-${gl.lineIndex}`,
    str: gl.text,
    x: gl.x,
    y: gl.y,
    width: gl.width,
    height: gl.height,
    fontName: gl.fontName,
    isBold: gl.isBold,
    pageNumber: 1,
  }));
  const heights = geometricLines.map((g) => g.height).sort((a, b) => a - b);
  return {
    rawText,
    blocks,
    geometricLines,
    detectedSections: [],
    pageDimensions: [{ pageNumber: 1, width: 612, height: 792 }],
    layoutAnomalies: [],
    hasTextLayer: true,
    maxFontHeight: heights[heights.length - 1] || 10.5,
    medianFontHeight: heights[Math.floor(heights.length / 2)] || 10.5,
  };
}

/**
 * Extracts structured lines, typography geometry hints, and links from Markdown (.md / .markdown) content.
 */
export function extractTextFromMarkdownContent(
  rawContent: string,
  fileName = 'resume.md'
): ExtractedDocumentResult {
  const cleanedRaw = (rawContent || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n');

  if (!cleanedRaw.trim()) {
    return {
      success: false,
      fileType: 'md',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 1,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'EMPTY_FILE',
      errorMessage: 'The uploaded Markdown file is empty.',
    };
  }

  if (looksBinaryContent(cleanedRaw)) {
    return {
      success: false,
      fileType: 'md',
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
        'This file appears to contain binary data rather than UTF-8 Markdown text.',
    };
  }

  let body = cleanedRaw;
  const frontmatterLines: string[] = [];

  const fmMatch = /^---\n([\s\S]*?)\n---\n?/.exec(body);
  if (fmMatch) {
    const fmContent = fmMatch[1];
    body = body.slice(fmMatch[0].length);
    for (const fmLine of fmContent.split('\n')) {
      const kv = /^([a-zA-Z_-]+)\s*:\s*(.+)$/.exec(fmLine.trim());
      if (!kv) continue;
      const key = kv[1].toLowerCase();
      const val = kv[2].replace(/^["']|["']$/g, '').trim();
      if (!val) continue;
      if (
        [
          'name',
          'fullname',
          'full_name',
          'title',
          'role',
          'jobtitle',
          'email',
          'phone',
          'location',
          'linkedin',
          'website',
          'github',
          'portfolio',
        ].includes(key)
      ) {
        frontmatterLines.push(`${key}: ${val}`);
      }
    }
  }

  body = body.replace(/^```[^\n]*$/gm, '');

  const rawLines = [...frontmatterLines, ...body.split('\n')];
  const extractedLinks = new Set<string>();
  const lines: string[] = [];
  const geometricLines: GeometricLine[] = [];
  let hasTables = false;
  let blankLinesAbove = 0;

  for (let i = 0; i < rawLines.length; i++) {
    let line = rawLines[i].trim();
    if (!line) {
      blankLinesAbove += 1;
      continue;
    }

    if (/^[=-]{3,}$/.test(line)) {
      continue;
    }

    if (/^(?:[-*_]\s*){3,}$/.test(line)) {
      blankLinesAbove += 1;
      continue;
    }

    if (/^\|?[\s:-]+(?:\|[\s:-]+)+\|?$/.test(line)) {
      hasTables = true;
      continue;
    }

    if (line.includes('|') && (line.startsWith('|') || line.endsWith('|'))) {
      hasTables = true;
      const cells = line
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => stripInlineMarkdown(c.trim(), extractedLinks).trim())
        .filter(Boolean);

      const nextLine = (rawLines[i + 1] || '').trim();
      const nextIsSeparator = /^\|?[\s:-]+(?:\|[\s:-]+)+\|?$/.test(nextLine);
      const isGenericTableHeader =
        nextIsSeparator &&
        cells.length > 0 &&
        cells.every((c) =>
          /^(?:skill|skills|core|tools?|tech|technologies|category|level|proficiency|language|languages|area|domain|expertise|years?|experience|name|item|description|details|issuer|date|title|company|role)$/i.test(
            c
          )
        );
      if (isGenericTableHeader) {
        continue;
      }

      const joined = normalizeExtractedLine(cells.join(' | '));
      if (joined) {
        const idx = lines.length;
        lines.push(joined);
        geometricLines.push({
          lineIndex: idx,
          text: joined,
          pageNumber: 1,
          x: 36,
          y: Math.max(40, 760 - idx * 16),
          width: Math.min(520, joined.length * 6),
          height: 10.5,
          fontName: 'md-table',
          isBold: false,
          column: 'single',
          yGapAbove: idx === 0 ? 0 : blankLinesAbove > 0 ? 24 : 14,
          runIds: [`md-r-${idx}`],
        });
        blankLinesAbove = 0;
      }
      continue;
    }

    line = line.replace(/^(?:>\s*)+/, '').trim();

    let headingLevel: number | undefined;
    let isBold = false;
    let height = 10.5;

    const atxMatch = /^(#{1,6})\s+/.exec(line);
    if (atxMatch) {
      headingLevel = atxMatch[1].length;
      isBold = true;
      height = headingLevel === 1 ? 20 : headingLevel === 2 ? 15 : 13;
      line = line.replace(/^#{1,6}\s+/, '').replace(/\s+#+\s*$/, '').trim();
    } else if (/^\*\*[^*\n]+\*\*$/.test(line) || /^__[^_\n]+__$/.test(line)) {
      isBold = true;
      height = 11.5;
    }

    line = stripInlineMarkdown(line, extractedLinks).trim();
    if (!line) continue;

    if (/^(?:[-*+]\s+\[[ xX]\]\s+|[-*+]\s+)/.test(line)) {
      line = `• ${line.replace(/^(?:[-*+]\s+\[[ xX]\]\s+|[-*+]\s+)/, '').trim()}`;
    } else if (
      /^\d+[.)]\s+/.test(line) &&
      !SECTION_HEADING_LIKE_NUMBERED_REGEX.test(line)
    ) {
      line = `• ${line.replace(/^\d+[.)]\s+/, '').trim()}`;
    }

    const normalized = normalizeExtractedLine(line);
    if (normalized) {
      const idx = lines.length;
      lines.push(normalized);
      geometricLines.push({
        lineIndex: idx,
        text: normalized,
        pageNumber: 1,
        x: 36,
        y: Math.max(40, 760 - idx * 16),
        width: Math.min(520, normalized.length * 6),
        height,
        fontName: isBold ? 'md-bold' : 'md-regular',
        isBold,
        column: 'single',
        yGapAbove: idx === 0 ? 0 : blankLinesAbove > 0 ? 24 : 14,
        runIds: [`md-r-${idx}`],
        headingLevel,
      });
      blankLinesAbove = 0;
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
      fileType: 'md',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 1,
      hasComplexLayout: false,
      hasTables,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'EMPTY_FILE',
      errorMessage:
        'No readable resume text was found in this Markdown file. Please check the file contents and try again.',
    };
  }

  return {
    success: true,
    fileType: 'md',
    fileName,
    lines,
    rawText,
    pageCount: 1,
    hasComplexLayout: false,
    hasTables,
    extractedLinks: Array.from(extractedLinks),
    photoNotice: 'Profile photo not imported. You can upload one manually.',
    artifacts: buildTextArtifacts(rawText, geometricLines, 'md'),
  };
}

/**
 * Extracts structured lines, vertical gap cues, and links from Plain Text (.txt) content.
 */
export function extractTextFromPlainTextContent(
  rawContent: string,
  fileName = 'resume.txt'
): ExtractedDocumentResult {
  const cleanedRaw = (rawContent || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n');

  if (!cleanedRaw.trim()) {
    return {
      success: false,
      fileType: 'txt',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 1,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'EMPTY_FILE',
      errorMessage: 'The uploaded text file is empty.',
    };
  }

  if (looksBinaryContent(cleanedRaw)) {
    return {
      success: false,
      fileType: 'txt',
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
        'This file appears to contain binary data rather than readable plain text.',
    };
  }

  const extractedLinks = new Set<string>();
  const lines: string[] = [];
  const geometricLines: GeometricLine[] = [];
  let hasTables = false;
  let blankLinesAbove = 0;

  for (const rawLine of cleanedRaw.split('\n')) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      blankLinesAbove += 1;
      continue;
    }

    if (/^[=\-*_~]{4,}$/.test(trimmed)) {
      blankLinesAbove += 1;
      continue;
    }

    let line = trimmed;

    const urlMatches = line.match(/https?:\/\/[^\s)>\]"']+/gi);
    if (urlMatches) {
      for (const u of urlMatches) {
        extractedLinks.add(u.replace(/[.,;]+$/, ''));
      }
    }

    if (line.includes('\t')) {
      hasTables = true;
      line = line
        .split(/\t+/)
        .map((seg) => seg.trim())
        .filter(Boolean)
        .join(' | ');
    }

    if (/^(?:[-*+]\s+)/.test(line)) {
      line = `• ${line.replace(/^(?:[-*+]\s+)/, '').trim()}`;
    }

    const normalized = normalizeExtractedLine(line);
    if (normalized) {
      const idx = lines.length;
      const isAllCapsHeading =
        normalized.length <= 45 &&
        normalized === normalized.toUpperCase() &&
        /[A-Z]{3,}/.test(normalized);
      lines.push(normalized);
      geometricLines.push({
        lineIndex: idx,
        text: normalized,
        pageNumber: 1,
        x: 36,
        y: Math.max(40, 760 - idx * 16),
        width: Math.min(520, normalized.length * 6),
        height: idx === 0 ? 18 : isAllCapsHeading ? 13 : 10.5,
        fontName: idx === 0 || isAllCapsHeading ? 'txt-heading' : 'txt-regular',
        isBold: idx === 0 || isAllCapsHeading,
        column: 'single',
        yGapAbove: idx === 0 ? 0 : blankLinesAbove > 0 ? 24 : 14,
        runIds: [`txt-r-${idx}`],
      });
      blankLinesAbove = 0;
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
      fileType: 'txt',
      fileName,
      lines: [],
      rawText: '',
      pageCount: 1,
      hasComplexLayout: false,
      hasTables,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'EMPTY_FILE',
      errorMessage:
        'No readable resume text was found in this text file. Please check the file contents and try again.',
    };
  }

  return {
    success: true,
    fileType: 'txt',
    fileName,
    lines,
    rawText,
    pageCount: 1,
    hasComplexLayout: false,
    hasTables,
    extractedLinks: Array.from(extractedLinks),
    photoNotice: 'Profile photo not imported. You can upload one manually.',
    artifacts: buildTextArtifacts(rawText, geometricLines, 'txt'),
  };
}

/**
 * Auto-detects whether pasted content uses Markdown syntax or Plain Text and extracts cleanly.
 */
export function extractFromPastedText(
  rawContent: string
): ExtractedDocumentResult {
  const trimmed = (rawContent || '').trim();
  const looksLikeMarkdown =
    /(?:^|\n)#{1,6}\s+\S/.test(trimmed) ||
    /\[[^\]]+\]\([^)]+\)/.test(trimmed) ||
    /(?:^|\n)\*\*[^*\n]+\*\*/.test(trimmed) ||
    /(?:^|\n)\|[^|\n]+\|[^|\n]+\|/.test(trimmed);

  if (looksLikeMarkdown) {
    return extractTextFromMarkdownContent(trimmed, 'Pasted_Resume.md');
  }
  return extractTextFromPlainTextContent(trimmed, 'Pasted_Resume.txt');
}

/**
 * Decodes an uploaded .md or .txt ArrayBuffer and runs extraction.
 */
export function extractTextFromTextOrMarkdownBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  kind: 'md' | 'txt'
): ExtractedDocumentResult {
  if (!buffer || buffer.byteLength === 0) {
    return {
      success: false,
      fileType: kind,
      fileName,
      lines: [],
      rawText: '',
      pageCount: 1,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'EMPTY_FILE',
      errorMessage: `The uploaded ${kind === 'md' ? 'Markdown' : 'text'} file is empty (0 bytes).`,
    };
  }

  if (buffer.byteLength > MAX_IMPORT_FILE_SIZE_BYTES) {
    return {
      success: false,
      fileType: kind,
      fileName,
      lines: [],
      rawText: '',
      pageCount: 0,
      hasComplexLayout: false,
      hasTables: false,
      extractedLinks: [],
      photoNotice: 'Profile photo not imported. You can upload one manually.',
      errorCode: 'FILE_TOO_LARGE',
      errorMessage: 'File size exceeds the 10 MB limit.',
    };
  }

  const uint8 = new Uint8Array(buffer.slice(0, 8));
  const asciiHeader = String.fromCharCode(...uint8.slice(0, 5));
  if (asciiHeader.startsWith('%PDF')) {
    return {
      success: false,
      fileType: kind,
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
        'This file has a PDF signature even though its extension is text/Markdown. Please rename it to .pdf and re-upload.',
    };
  }

  const decoder = new TextDecoder('utf-8', { fatal: false });
  const text = decoder.decode(buffer);

  return kind === 'md'
    ? extractTextFromMarkdownContent(text, fileName)
    : extractTextFromPlainTextContent(text, fileName);
}
