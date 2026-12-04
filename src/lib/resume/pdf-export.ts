/**
 * Dedicated reusable PDF export engine using html2canvas-pro and jsPDF.
 * Captures the actual rendered unscaled A4 ResumeDocument element
 * with deterministic A4 page break handling so blocks are not sliced mid-line,
 * and embeds an invisible selectable text layer + hyperlinks for ATS & re-import support.
 */

export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;
export const A4_WIDTH_PX = 794; // 210mm at 96 DPI
export const A4_HEIGHT_PX = 1123; // 297mm at 96 DPI

interface VisualTextRun {
  text: string;
  leftPx: number;
  topPx: number;
  heightPx: number;
  fontSizePx: number;
}

interface VisualLinkBox {
  url: string;
  leftPx: number;
  topPx: number;
  widthPx: number;
  heightPx: number;
}

const LATIN_EXTENDED_MAP: Record<string, string> = {
  Ł: 'L',
  ł: 'l',
  Đ: 'D',
  đ: 'd',
  Ø: 'O',
  ø: 'o',
  Œ: 'OE',
  œ: 'oe',
  ẞ: 'SS',
  ı: 'i',
  İ: 'I',
  '€': 'EUR ',
  '₹': 'INR ',
  '₽': 'RUB ',
  '₩': 'KRW ',
  '₺': 'TRY ',
  '₦': 'NGN ',
  '₫': 'VND ',
};

export function normalizePdfTextEncoding(input: string): string {
  const mapped = input
    .replace(/\u00A0/g, ' ')
    .replace(/[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25AB\u25CF\u25CB▪▫●◦‣⁃]/g, '-')
    .replace(/[—–]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x00-\xFF]/g, (ch) => {
      if (LATIN_EXTENDED_MAP[ch]) return LATIN_EXTENDED_MAP[ch];
      const folded = ch.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
      return /[\x20-\xFF]/.test(folded) ? folded : ' ';
    });

  return mapped
    .replace(/[^\x20-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface PdfBlockBound {
  top: number;
  bottom: number;
  height: number;
}

export interface PdfPageSlice {
  topPx: number;
  heightPx: number;
  destOffsetYPx: number;
}

function collectVisualTextRunsAndLinks(container: HTMLElement): {
  textRuns: VisualTextRun[];
  linkBoxes: VisualLinkBox[];
} {
  const textRuns: VisualTextRun[] = [];
  const linkBoxes: VisualLinkBox[] = [];

  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { textRuns, linkBoxes };
  }

  const containerRect = container.getBoundingClientRect();
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const range = document.createRange();

  let currentNode = walker.nextNode();
  while (currentNode) {
    const textNode = currentNode as Text;
    currentNode = walker.nextNode();

    const rawValue = textNode.nodeValue || '';
    if (!rawValue.trim()) continue;

    const parentEl = textNode.parentElement;
    if (!parentEl) continue;
    if (parentEl.closest('svg, style, script, noscript')) continue;

    const computed = window.getComputedStyle(parentEl);
    if (
      computed.display === 'none' ||
      computed.visibility === 'hidden' ||
      computed.opacity === '0'
    ) {
      continue;
    }

    const fontSizePx = parseFloat(computed.fontSize) || 11;
    const isUppercase = computed.textTransform === 'uppercase';
    const formatChunk = (chunk: string) =>
      normalizePdfTextEncoding(isUppercase ? chunk.toUpperCase() : chunk);

    try {
      range.selectNodeContents(textNode);
      const clientRects = Array.from(range.getClientRects()).filter(
        (r) => r.width > 0.5 && r.height > 0.5
      );
      if (clientRects.length === 0) continue;

      if (clientRects.length === 1) {
        const cleaned = formatChunk(rawValue);
        if (cleaned) {
          const rect = clientRects[0];
          textRuns.push({
            text: cleaned,
            leftPx: rect.left - containerRect.left,
            topPx: rect.top - containerRect.top,
            heightPx: rect.height || fontSizePx * 1.2,
            fontSizePx,
          });
        }
        continue;
      }

      // Wrapped text node: group word bounding boxes by visual line
      const wordRegex = /\S+/g;
      let match: RegExpExecArray | null;
      let lineWords: string[] = [];
      let lineLeft = 0;
      let lineTop = 0;
      let lineHeight = fontSizePx * 1.2;

      const flushLine = () => {
        if (lineWords.length === 0) return;
        const joined = formatChunk(lineWords.join(' '));
        if (joined) {
          textRuns.push({
            text: joined,
            leftPx: lineLeft,
            topPx: lineTop,
            heightPx: lineHeight,
            fontSizePx,
          });
        }
        lineWords = [];
      };

      while ((match = wordRegex.exec(rawValue)) !== null) {
        range.setStart(textNode, match.index);
        range.setEnd(textNode, match.index + match[0].length);
        const wordRect = range.getBoundingClientRect();
        if (wordRect.width <= 0 || wordRect.height <= 0) continue;

        const wLeft = wordRect.left - containerRect.left;
        const wTop = wordRect.top - containerRect.top;
        const wHeight = wordRect.height || fontSizePx * 1.2;

        if (
          lineWords.length === 0 ||
          Math.abs(wTop - lineTop) <= Math.max(4, wHeight * 0.45)
        ) {
          if (lineWords.length === 0) {
            lineLeft = wLeft;
            lineTop = wTop;
            lineHeight = wHeight;
          }
          lineWords.push(match[0]);
        } else {
          flushLine();
          lineLeft = wLeft;
          lineTop = wTop;
          lineHeight = wHeight;
          lineWords = [match[0]];
        }
      }
      flushLine();
    } catch {
      // Ignore DOM range edge errors on transient nodes
    }
  }

  const anchors = Array.from(container.querySelectorAll<HTMLAnchorElement>('a[href]'));
  for (const anchor of anchors) {
    const href = anchor.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) continue;
    const rect = anchor.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) continue;
    linkBoxes.push({
      url: anchor.href || href,
      leftPx: rect.left - containerRect.left,
      topPx: rect.top - containerRect.top,
      widthPx: rect.width,
      heightPx: rect.height,
    });
  }

  return { textRuns, linkBoxes };
}

export function buildCandidateFilename(fullName: string): string {
  const cleaned = (fullName || 'Candidate')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_');
  return `${cleaned || 'Candidate'}_Resume.pdf`;
}

async function waitForImagesAndFonts(container: HTMLElement): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors
    }
  }

  const images = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const onFinish = () => {
            img.removeEventListener('load', onFinish);
            img.removeEventListener('error', onFinish);
            resolve();
          };
          img.addEventListener('load', onFinish);
          img.addEventListener('error', onFinish);
        })
    )
  );

  // Allow two animation frames for layout and font paint stabilization
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );
}

/**
 * Pure, unit-testable page-slicing planner that avoids cutting inside atomic blocks
 * and reserves clean top/bottom breathing padding on continuation pages (page 2+).
 */
export function computePageSlicesFromBounds(
  blockBounds: PdfBlockBound[],
  totalHeightPx: number,
  pageHeight: number = A4_HEIGHT_PX
): PdfPageSlice[] {
  if (totalHeightPx <= pageHeight + 8) {
    return [{ topPx: 0, heightPx: Math.max(totalHeightPx, pageHeight), destOffsetYPx: 0 }];
  }

  const sortedBlocks = blockBounds
    .filter((b) => b.height > 8 && b.height < pageHeight * 0.92)
    .sort((a, b) => a.top - b.top);

  const slices: PdfPageSlice[] = [];
  let currentTop = 0;

  while (currentTop < totalHeightPx - 12) {
    const isContinuationPage = slices.length > 0;
    const destOffsetYPx = isContinuationPage ? 24 : 0;
    const bottomBufferPx = 20;
    const usableCapacity = isContinuationPage
      ? pageHeight - destOffsetYPx - bottomBufferPx
      : pageHeight - bottomBufferPx;

    const remaining = totalHeightPx - currentTop;
    if (remaining <= pageHeight - destOffsetYPx + 8) {
      slices.push({
        topPx: currentTop,
        heightPx: remaining,
        destOffsetYPx,
      });
      break;
    }

    const idealCut = currentTop + usableCapacity;
    let safeCut = idealCut;

    // Pick the earliest block straddling idealCut so content stays intact above the page break
    const straddlingBlock = sortedBlocks.find(
      (b) => b.top < idealCut - 4 && b.bottom > idealCut + 4 && b.top > currentTop + 96
    );

    if (straddlingBlock) {
      safeCut = Math.max(currentTop + 120, straddlingBlock.top - 6);
    }

    const sliceHeight = safeCut - currentTop;
    slices.push({
      topPx: currentTop,
      heightPx: sliceHeight,
      destOffsetYPx,
    });
    currentTop = safeCut;
  }

  return slices;
}

function computePageSlices(
  container: HTMLElement,
  totalHeightPx: number
): PdfPageSlice[] {
  const containerRect = container.getBoundingClientRect();
  const blocks = Array.from(container.querySelectorAll<HTMLElement>('[data-pdf-block]'));
  const blockBounds: PdfBlockBound[] = blocks.map((el) => {
    const rect = el.getBoundingClientRect();
    return {
      top: Math.round(rect.top - containerRect.top),
      bottom: Math.round(rect.bottom - containerRect.top),
      height: Math.round(rect.height),
    };
  });
  return computePageSlicesFromBounds(blockBounds, totalHeightPx, A4_HEIGHT_PX);
}

interface SidebarFillRegion {
  leftPx: number;
  widthPx: number;
  backgroundColor: string;
}

function detectSidebarRegion(container: HTMLElement): SidebarFillRegion | null {
  if (typeof window === 'undefined') return null;
  const sidebarEl = container.querySelector<HTMLElement>('[data-pdf-sidebar="true"]');
  if (!sidebarEl) return null;

  const computedBg = window.getComputedStyle(sidebarEl).backgroundColor;
  if (
    !computedBg ||
    computedBg === 'transparent' ||
    computedBg === 'rgba(0, 0, 0, 0)' ||
    computedBg === 'rgb(255, 255, 255)'
  ) {
    return null;
  }

  const containerRect = container.getBoundingClientRect();
  const sidebarRect = sidebarEl.getBoundingClientRect();
  if (sidebarRect.width <= 1) return null;

  return {
    leftPx: Math.max(0, Math.round(sidebarRect.left - containerRect.left)),
    widthPx: Math.round(sidebarRect.width),
    backgroundColor: computedBg,
  };
}

export async function exportResumeToPdf(
  exportElement: HTMLElement,
  candidateName: string
): Promise<{ filename: string; pageCount: number }> {
  if (!exportElement) {
    throw new Error('Export container element is not mounted.');
  }

  await waitForImagesAndFonts(exportElement);

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas-pro'),
    import('jspdf'),
  ]);

  const naturalWidth = A4_WIDTH_PX;
  const liveExportRoot = exportElement.closest<HTMLElement>('[data-pdf-export-root="true"]');
  if (liveExportRoot) {
    liveExportRoot.style.height = 'auto';
    liveExportRoot.style.overflow = 'visible';
  }

  let measuredHeight = A4_HEIGHT_PX;
  let slices: PdfPageSlice[] = [];
  let sidebarRegion: SidebarFillRegion | null = null;
  let visualTextLayer: { textRuns: VisualTextRun[]; linkBoxes: VisualLinkBox[] } = {
    textRuns: [],
    linkBoxes: [],
  };
  let fullCanvas: HTMLCanvasElement;

  try {
    measuredHeight = Math.max(
      exportElement.scrollHeight,
      exportElement.offsetHeight,
      A4_HEIGHT_PX
    );
    const scale = 2; // Crisp 2x retina capture

    slices = computePageSlices(exportElement, measuredHeight);
    sidebarRegion = detectSidebarRegion(exportElement);
    visualTextLayer = collectVisualTextRunsAndLinks(exportElement);

    fullCanvas = await html2canvas(exportElement, {
      scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#FFFFFF',
      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
      width: naturalWidth,
      height: measuredHeight,
      windowWidth: naturalWidth,
      windowHeight: measuredHeight,
      logging: false,
      onclone: (clonedDoc, clonedEl) => {
        clonedDoc.documentElement.style.overflow = 'visible';
        clonedDoc.documentElement.style.height = 'auto';
        clonedDoc.body.style.overflow = 'visible';
        clonedDoc.body.style.height = 'auto';
        clonedDoc.body.style.margin = '0';
        clonedDoc.body.style.padding = '0';

        const exportRoot = clonedDoc.querySelector<HTMLElement>(
          '[data-pdf-export-root="true"]'
        );
        if (exportRoot) {
          exportRoot.style.position = 'absolute';
          exportRoot.style.top = '0px';
          exportRoot.style.left = '0px';
          exportRoot.style.width = `${naturalWidth}px`;
          exportRoot.style.height = 'auto';
          exportRoot.style.zIndex = '2147483647';
          exportRoot.style.opacity = '1';
          exportRoot.style.visibility = 'visible';
          exportRoot.style.pointerEvents = 'auto';
          exportRoot.style.overflow = 'visible';
        }

        clonedEl.style.opacity = '1';
        clonedEl.style.visibility = 'visible';
        clonedEl.style.transform = 'none';
        clonedEl.style.overflow = 'visible';
      },
    });
  } finally {
    if (liveExportRoot) {
      liveExportRoot.style.height = '0px';
      liveExportRoot.style.overflow = 'hidden';
    }
  }

  const scale = 2;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pxToMmX = A4_WIDTH_MM / A4_WIDTH_PX;
  const pxToMmY = A4_HEIGHT_MM / A4_HEIGHT_PX;

  for (let i = 0; i < slices.length; i++) {
    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }

    const slice = slices[i];
    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = naturalWidth * scale;
    pageCanvas.height = A4_HEIGHT_PX * scale;

    const pageCtx = pageCanvas.getContext('2d');
    if (!pageCtx) {
      throw new Error('Could not initialize 2D canvas context for PDF page generation.');
    }

    // Fill page background white
    pageCtx.fillStyle = '#FFFFFF';
    pageCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

    // Extend left or right sidebar background cleanly to the full page height
    if (sidebarRegion) {
      pageCtx.fillStyle = sidebarRegion.backgroundColor;
      pageCtx.fillRect(
        sidebarRegion.leftPx * scale,
        0,
        sidebarRegion.widthPx * scale,
        pageCanvas.height
      );
    }

    const sourceY = Math.round(slice.topPx * scale);
    const destY = Math.round(slice.destOffsetYPx * scale);
    const maxDestH = pageCanvas.height - destY;
    const sourceH = Math.min(
      Math.round(slice.heightPx * scale),
      fullCanvas.height - sourceY,
      maxDestH
    );

    if (sourceH > 0) {
      pageCtx.drawImage(
        fullCanvas,
        0,
        sourceY,
        fullCanvas.width,
        sourceH,
        0,
        destY,
        pageCanvas.width,
        sourceH
      );
    }

    const pageDataUrl = pageCanvas.toDataURL('image/jpeg', 0.95);
    pdf.addImage(pageDataUrl, 'JPEG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, 'FAST');

    // Overlay an invisible selectable text layer + clickable hyperlinks using vertical midpoint ownership
    pdf.setFont('helvetica', 'normal');
    const sliceStart = slice.topPx;
    const sliceEnd = slice.topPx + slice.heightPx;
    const isLastSlice = i === slices.length - 1;

    for (const run of visualTextLayer.textRuns) {
      const midY = run.topPx + run.heightPx * 0.5;
      if (midY < sliceStart || (!isLastSlice && midY >= sliceEnd)) {
        continue;
      }
      const xMm = Math.max(0, run.leftPx * pxToMmX);
      const yMm = Math.max(
        2,
        (run.topPx - sliceStart + slice.destOffsetYPx + run.heightPx * 0.78) * pxToMmY
      );
      const fontSizePt = Math.max(6, Math.min(28, run.fontSizePx * 0.75));
      pdf.setFontSize(fontSizePt);
      pdf.text(run.text, xMm, yMm, { renderingMode: 'invisible' });
    }

    for (const link of visualTextLayer.linkBoxes) {
      const midY = link.topPx + link.heightPx * 0.5;
      if (midY < sliceStart || (!isLastSlice && midY >= sliceEnd)) {
        continue;
      }
      const xMm = Math.max(0, link.leftPx * pxToMmX);
      const yMm = Math.max(0, (link.topPx - sliceStart + slice.destOffsetYPx) * pxToMmY);
      const wMm = Math.max(2, link.widthPx * pxToMmX);
      const hMm = Math.max(2, link.heightPx * pxToMmY);
      pdf.link(xMm, yMm, wMm, hMm, { url: link.url });
    }
  }

  const filename = buildCandidateFilename(candidateName);
  pdf.save(filename);

  return {
    filename,
    pageCount: slices.length,
  };
}
