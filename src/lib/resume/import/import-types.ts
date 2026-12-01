export type SupportedImportFileType = 'pdf' | 'docx' | 'md' | 'txt';

export type ImportFailureCode =
  | 'NO_TEXT_LAYER'
  | 'UNSUPPORTED_LAYOUT'
  | 'SECTION_NOT_FOUND'
  | 'DATE_UNPARSEABLE'
  | 'NOT_A_RESUME'
  | 'UNSUPPORTED_FORMAT'
  | 'FILE_TOO_LARGE'
  | 'EMPTY_FILE'
  | 'PASSWORD_PROTECTED'
  | 'CORRUPTED_FILE'
  | 'EXTRACTION_FAILED';

export type SectionKey =
  | 'header'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'languages'
  | 'projects'
  | 'certifications'
  | 'combined_meta';

export type ContentSectionKey = Exclude<SectionKey, 'header' | 'combined_meta'>;

export interface ImportExtractionProgress {
  stage: 'reading' | 'ocr' | 'parsing';
  message: string;
  page?: number;
  totalPages?: number;
}

export interface DocumentColumnSegment {
  header: string[];
  left: string[];
  right: string[];
  headerLines?: GeometricLine[];
  leftLines?: GeometricLine[];
  rightLines?: GeometricLine[];
}

export interface GeometricTextRun {
  id: string;
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontName: string;
  isBold: boolean;
  pageNumber: number;
}

export interface GeometricLine {
  lineIndex: number;
  text: string;
  pageNumber: number;
  x: number;
  y: number;
  width: number;
  height: number;
  fontName: string;
  isBold: boolean;
  column: 'full' | 'left' | 'right' | 'single';
  yGapAbove: number;
  runIds: string[];
  /** Optional formatting hints propagated from DOCX/Markdown headings */
  headingLevel?: number;
}

export interface PageDimension {
  pageNumber: number;
  width: number;
  height: number;
}

export interface LayoutAnomaly {
  code: 'UNSUPPORTED_LAYOUT';
  pageNumber: number;
  region: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  reason: string;
  columnCount?: number;
  crossingRatio?: number;
}

export interface DetectedSectionBoundary {
  section: Exclude<SectionKey, 'combined_meta'>;
  rawHeadingText: string;
  headingLineIndex: number;
  startLineIndex: number;
  endLineIndex: number;
  pageNumber: number;
  column: GeometricLine['column'];
  detectionSource:
    | 'heading_dict'
    | 'typography_heading'
    | 'inline_heading'
    | 'fallback';
}

export interface ExtractionArtifacts {
  rawText: string;
  blocks: GeometricTextRun[];
  geometricLines: GeometricLine[];
  detectedSections: DetectedSectionBoundary[];
  pageDimensions: PageDimension[];
  layoutAnomalies: LayoutAnomaly[];
  hasTextLayer: boolean;
  maxFontHeight: number;
  medianFontHeight: number;
}

export interface FieldProvenance {
  pageNumber: number;
  lineIndices: number[];
  rawText: string;
  runIds: string[];
  column?: GeometricLine['column'];
}

export type SectionStatusCode = 'PARSED' | 'SECTION_NOT_FOUND' | 'UNPARSEABLE';

export interface SectionStatusReport {
  section: ContentSectionKey;
  status: SectionStatusCode;
  code?: 'SECTION_NOT_FOUND' | 'UNPARSEABLE';
  boundaryFound: boolean;
  itemCount: number;
  rawText?: string;
  provenance?: FieldProvenance;
  note?: string;
}

export type DateStatusCode =
  | 'PARSED'
  | 'AMBIGUOUS'
  | 'DATE_UNPARSEABLE'
  | 'MISSING';

export interface DateProvenanceInfo {
  status: DateStatusCode;
  errorCode?: 'DATE_UNPARSEABLE';
  rawDateText?: string;
  normalizedStart?: string;
  normalizedEnd?: string;
  isCurrent?: boolean;
  warning?: string;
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
  columnSegments?: DocumentColumnSegment[];
  artifacts?: ExtractionArtifacts;
  errorCode?: ImportFailureCode;
  errorMessage?: string;
}
