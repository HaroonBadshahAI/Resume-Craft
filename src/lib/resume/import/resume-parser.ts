import {
  ResumeData,
  PersonalInfo,
  ExperienceItem,
  EducationItem,
  LanguageItem,
  LanguageProficiency,
  ProjectItem,
  CertificationItem,
} from '../types';
import { SAMPLE_RESUME_DATA } from '../sample-data';
import {
  extractInlineDateOrUnparseable,
  extractInlineDateRange,
  InlineDateExtractionResult,
  normalizeSingleDate,
} from './date-normalizer';
import {
  ContentSectionKey,
  DateProvenanceInfo,
  DetectedSectionBoundary,
  DocumentColumnSegment,
  ExtractedDocumentResult,
  ExtractionArtifacts,
  FieldProvenance,
  GeometricLine,
  ImportFailureCode,
  SectionKey,
  SectionStatusReport,
  SupportedImportFileType,
} from './import-types';
import {
  ENTITY_HEURISTICS,
  EXTRACTION_LIMITS,
  NON_RESUME_RULES,
  SECTION_HEADING_RULES,
} from './import-rules';
import {
  detectSocialPlatform,
  getSocialPlatformMeta,
} from '../social-links';

export interface DateIssueEntry {
  section: 'experience' | 'education' | 'certifications';
  itemIndex: number;
  itemId: string;
  status: 'DATE_UNPARSEABLE' | 'AMBIGUOUS' | 'MISSING';
  errorCode?: 'DATE_UNPARSEABLE';
  rawDateText?: string;
  message: string;
  provenance?: FieldProvenance;
}

export interface ImportDiagnostics {
  missingFields: string[];
  uncertainFields: string[];
  dateWarnings: string[];
  layoutWarnings: string[];
  photoNotice: string;
  unmappedLines: string[];
  hasRecognizableSections: boolean;
  recognizedSections: string[];
  failureCode?: ImportFailureCode;
  rejectionReason?: string;
  sectionStatuses: Record<ContentSectionKey, SectionStatusReport>;
  dateIssues: DateIssueEntry[];
  personalProvenance?: FieldProvenance;
  summaryProvenance?: FieldProvenance;
  experienceProvenance: Record<
    string,
    { provenance: FieldProvenance; dateInfo: DateProvenanceInfo }
  >;
  educationProvenance: Record<
    string,
    { provenance: FieldProvenance; dateInfo: DateProvenanceInfo }
  >;
}

export interface ParsedResumeImport {
  isResume: boolean;
  failureCode?: ImportFailureCode;
  rejectionReason?: string;
  data: ResumeData;
  diagnostics: ImportDiagnostics;
  artifacts: ExtractionArtifacts;
  rawText: string;
  fileName: string;
  fileType: SupportedImportFileType;
  usedOcr?: boolean;
}

let idCounter = 1;
function createImportId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-imp-${Date.now()}-${idCounter}`;
}

function makeProvenance(lines: GeometricLine[]): FieldProvenance {
  const nonEmpty = lines.filter((l) => l.text.trim().length > 0);
  const first = nonEmpty[0];
  const runIds: string[] = [];
  for (const l of nonEmpty) {
    for (const rid of l.runIds) runIds.push(rid);
  }
  return {
    pageNumber: first ? first.pageNumber : 1,
    lineIndices: nonEmpty.map((l) => l.lineIndex),
    rawText: nonEmpty.map((l) => l.text).join('\n'),
    runIds,
    column: first?.column,
  };
}

function synthesizeGeometricLines(
  rawLines: string[],
  startIndex = 0,
  column: GeometricLine['column'] = 'single'
): GeometricLine[] {
  return rawLines.map((txt, idx) => ({
    lineIndex: startIndex + idx,
    text: txt,
    pageNumber: 1,
    x: column === 'right' ? 220 : 36,
    y: Math.max(40, 760 - idx * 16),
    width: Math.min(520, txt.length * 6),
    height: startIndex === 0 && idx === 0 ? 18 : 10.5,
    fontName: startIndex === 0 && idx === 0 ? 'synth-title' : 'synth-body',
    isBold: startIndex === 0 && idx === 0,
    column,
    yGapAbove: idx === 0 ? 0 : 16,
    runIds: [`synth-r-${startIndex + idx}`],
  }));
}

function normalizeSpacedHeading(rawText: string): string {
  const tokens = rawText.trim().split(/\s+/);
  const singleCharCount = tokens.filter((t) => /^[A-Za-z]$/.test(t)).length;
  if (tokens.length >= 4 && singleCharCount / tokens.length >= 0.78) {
    if (/\s{2,}/.test(rawText)) {
      return rawText
        .trim()
        .split(/\s{2,}/)
        .map((grp) => grp.replace(/\s+/g, ''))
        .join(' ');
    }
    return tokens.join('');
  }
  return rawText;
}

function cleanHeadingCandidate(rawText: string): string {
  const unspaced = normalizeSpacedHeading(rawText);
  return unspaced
    .replace(/^[\d]+\s*(?:[.)|-]|\/\/?)\s*/, '')
    .replace(/^\d{1,2}\s+(?=[A-Za-z]{3,})/, '')
    .replace(/^[—–\-=_*#|•·\s]+|[—–\-=_*#|:•·\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks if a line (optionally with typography height/bold cues) is a resume section heading
 * or an inline "Heading: remainder" line using centralized SECTION_HEADING_RULES.
 */
function detectSectionHeadingWithRemainder(
  rawLine: string,
  geom?: Pick<GeometricLine, 'isBold' | 'height' | 'headingLevel'>,
  medianFontHeight = 10.5
): {
  key: SectionKey;
  remainder?: string;
  detectionSource: DetectedSectionBoundary['detectionSource'];
} | null {
  const trimmed = rawLine.trim();
  if (!trimmed || trimmed.startsWith('•')) return null;

  const isTypoPromoted =
    Boolean(geom?.isBold) ||
    Boolean(geom?.headingLevel && geom.headingLevel <= 3) ||
    Boolean(
      geom &&
        medianFontHeight > 0 &&
        geom.height >= medianFontHeight * EXTRACTION_LIMITS.headingFontSizeRatio
    );

  const cleaned = cleanHeadingCandidate(trimmed);
  if (cleaned && cleaned.length <= 64 && cleaned.split(/\s+/).length <= 7) {
    for (const { key, regex } of SECTION_HEADING_RULES) {
      if (regex.test(cleaned)) {
        return {
          key,
          detectionSource: isTypoPromoted ? 'typography_heading' : 'heading_dict',
        };
      }
    }
  }

  // Inline "Heading: remainder" pattern (e.g. "Skills: React, Node", "About: ...", "Summary: ...")
  const inlineMatch = /^([^:]{3,48}):\s*(.+)$/.exec(trimmed);
  if (inlineMatch) {
    const prefixClean = cleanHeadingCandidate(inlineMatch[1]);
    const remainder = inlineMatch[2].trim();
    if (
      prefixClean &&
      remainder &&
      prefixClean.split(/\s+/).length <= 5
    ) {
      for (const { key, regex } of SECTION_HEADING_RULES) {
        if (key !== 'header' && regex.test(prefixClean)) {
          return {
            key,
            remainder,
            detectionSource: 'inline_heading',
          };
        }
      }
    }
  }

  return null;
}

/**
 * Public helper for checking whether a text line represents a section heading.
 */
export function detectSectionHeading(rawLine: string): SectionKey | null {
  const result = detectSectionHeadingWithRemainder(rawLine);
  return result && !result.remainder ? result.key : null;
}

/**
 * Maps raw proficiency text to ResumeCraft's standard LanguageProficiency enum.
 */
export function normalizeLanguageProficiency(rawProf?: string): LanguageProficiency {
  if (!rawProf) return 'Fluent';
  const lower = rawProf.toLowerCase().trim();
  for (const rule of ENTITY_HEURISTICS.proficiencyRules) {
    if (rule.regex.test(lower)) {
      return rule.level;
    }
  }
  return 'Fluent';
}

function looksLikeLocation(text: string): boolean {
  const cleaned = text.trim();
  if (!cleaned || cleaned.length > 45 || cleaned.length < 3) return false;
  if (/\d{3,}/.test(cleaned) || /@/.test(cleaned)) return false;
  if (
    ENTITY_HEURISTICS.roleKeywordsRegex.test(cleaned) ||
    ENTITY_HEURISTICS.degreeKeywordsRegex.test(cleaned) ||
    ENTITY_HEURISTICS.institutionKeywordsRegex.test(cleaned) ||
    ENTITY_HEURISTICS.companyIndicatorRegex.test(cleaned)
  ) {
    return false;
  }

  if (
    /^[A-Z][A-Za-z\s.-]+,\s*(?:[A-Z]{2,3}|[A-Z][A-Za-z\s.-]+)$/.test(cleaned)
  ) {
    return true;
  }

  if (
    ENTITY_HEURISTICS.locationCitiesAndCountriesRegex.test(cleaned) &&
    cleaned.split(/\s+/).length <= 5
  ) {
    return true;
  }

  return false;
}

/**
 * Classifies whether the extracted document is actually a resume or a non-resume document
 * (e.g. invoice, receipt, bank statement, legal contract, or unrelated essay) -> NOT_A_RESUME.
 */
export function classifyIsResumeDocument(
  allLines: string[],
  rawText: string,
  recognizedSections: string[]
): { isResume: boolean; reason?: string } {
  const text = rawText || allLines.join('\n');

  let invoiceHits = 0;
  for (const re of NON_RESUME_RULES.invoiceIndicators) {
    if (re.test(text)) invoiceHits += 1;
  }

  let otherNegativeHits = 0;
  for (const re of NON_RESUME_RULES.otherNonResumeIndicators) {
    if (re.test(text)) otherNegativeHits += 1;
  }

  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
  const hasPhone = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]?\d{3,4}/.test(
    text
  );
  const hasLinkedIn = /linkedin\.com\/in\//i.test(text);
  const contactSignals = (hasEmail ? 1 : 0) + (hasPhone ? 1 : 0) + (hasLinkedIn ? 1 : 0);

  const coreResumeSections = recognizedSections.filter((s) =>
    ['experience', 'education', 'skills', 'summary'].includes(s)
  ).length;

  // Reject invoices / receipts / POs / financial statements / legal agreements explicitly
  if (
    invoiceHits >= NON_RESUME_RULES.minNegativeIndicatorsForInvoiceRejection &&
    coreResumeSections < 2
  ) {
    return {
      isResume: false,
      reason: `Document appears to be an invoice, receipt, or billing statement (NOT_A_RESUME: matched ${invoiceHits} financial/billing indicators and ${coreResumeSections} resume sections).`,
    };
  }

  if (
    otherNegativeHits >= NON_RESUME_RULES.minNegativeIndicatorsForInvoiceRejection &&
    coreResumeSections < 2
  ) {
    return {
      isResume: false,
      reason: `Document appears to be a financial statement or legal contract rather than a resume (NOT_A_RESUME).`,
    };
  }

  // Reject prose essays / random articles that lack resume sections AND contact info AND career vocabulary
  let careerDomainHits = 0;
  for (const line of allLines) {
    if (
      ENTITY_HEURISTICS.roleKeywordsRegex.test(line) ||
      ENTITY_HEURISTICS.degreeKeywordsRegex.test(line) ||
      ENTITY_HEURISTICS.actionVerbStartRegex.test(line) ||
      Boolean(extractInlineDateRange(line))
    ) {
      careerDomainHits += 1;
    }
  }

  if (
    recognizedSections.length === 0 &&
    contactSignals === 0 &&
    careerDomainHits === 0 &&
    text.length >= NON_RESUME_RULES.minCharsForUnstructuredRejection
  ) {
    return {
      isResume: false,
      reason:
        'Document does not contain recognizable resume sections, contact details, work history, or academic credentials (NOT_A_RESUME).',
    };
  }

  return { isResume: true };
}

/**
 * Layer 1: Extract structured Personal Information using spatial font-size cues
 * (largest-font text on page 1 as Name candidate) and contact/social extraction.
 */
function parsePersonalAndHeader(
  headerLines: GeometricLine[],
  allGeomLines: GeometricLine[],
  extractedLinks: string[],
  medianFontHeight: number
): {
  personal: PersonalInfo;
  extraSummaryLines: GeometricLine[];
  provenance: FieldProvenance;
} {
  const personal: PersonalInfo = {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    website: '',
    photo: '',
    customLinks: [],
  };

  const headerTexts = headerLines.map((l) => l.text);
  const allTexts = allGeomLines.map((l) => l.text);
  const combinedHeader = headerTexts.join('\n');
  const fullText = allTexts.join('\n');

  // 1. Email
  const emailRegex = /\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/;
  const normalizeEmailSpaces = (txt: string) =>
    txt
      .replace(
        /([a-zA-Z0-9_%+-])\s*\.\s*([a-zA-Z0-9._%+-]*\s*@\s*[a-zA-Z0-9.-]+\.[a-z]{2,})/g,
        '$1.$2'
      )
      .replace(
        /([a-zA-Z0-9._%+-]+)\s*@\s*([a-zA-Z0-9.-]+)\s*\.\s*([a-z]{2,})/g,
        '$1@$2.$3'
      );
  const emailMatch =
    emailRegex.exec(normalizeEmailSpaces(combinedHeader)) ||
    emailRegex.exec(normalizeEmailSpaces(fullText));
  if (emailMatch) {
    personal.email = emailMatch[1].trim();
  }

  // 2. LinkedIn URL
  const linkedinRegex =
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_.-]+\/?/i;
  const linkedinFromText =
    linkedinRegex.exec(combinedHeader) || linkedinRegex.exec(fullText);
  if (linkedinFromText) {
    personal.linkedin = linkedinFromText[0]
      .replace(/^https?:\/\/(www\.)?/i, '')
      .replace(/\/$/, '');
  } else {
    const linkMatch = extractedLinks.find((l) => /linkedin\.com\/in\//i.test(l));
    if (linkMatch) {
      personal.linkedin = linkMatch
        .replace(/^https?:\/\/(www\.)?/i, '')
        .replace(/\/$/, '');
    }
  }

  // 3. Phone Number
  const phoneCandidateRegex =
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]?\d{3,4}\b/g;
  const searchPool = [...headerTexts, ...allTexts];
  for (const line of searchPool) {
    const matches = line.match(phoneCandidateRegex);
    if (!matches) continue;
    for (const candidate of matches) {
      const trimmed = candidate.trim();
      if (/^(?:19|20)\d{2}\s*[-–—.]\s*(?:19|20)\d{2}$/.test(trimmed)) continue;
      const digitsOnly = trimmed.replace(/\D/g, '');
      if (digitsOnly.length >= 8 && digitsOnly.length <= 15) {
        personal.phone = trimmed;
        break;
      }
    }
    if (personal.phone) break;
  }

  // 4. Website / Portfolio URL & Custom Social Links
  const urlRegex =
    /\b(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s|,;)>\]"']*)?)\b/gi;
  const discoveredUrls: Array<{ url: string; labelHint: string }> = [];
  const seenUrlKeys = new Set<string>();
  const urlSegments: string[] = [];
  const socialFallbackLines = allTexts.filter((l) =>
    /(?:github\.com|gitlab\.com|linkedin\.com\/in\/|behance\.net|dribbble\.com|medium\.com|stackoverflow\.com|kaggle\.com|portfolio|website)\b/i.test(
      l
    )
  );
  for (const rawLine of [
    ...headerTexts,
    ...extractedLinks,
    ...socialFallbackLines,
  ]) {
    const parts = rawLine.split(/\s*(?:\||•|·)\s*/);
    for (const part of parts) {
      if (part.trim()) urlSegments.push(part.trim());
    }
  }

  for (const line of urlSegments) {
    const labelHintMatch = /^([A-Za-z0-9\s/&+-]{2,24})\s*:\s*/.exec(line);
    const rawHint = labelHintMatch ? labelHintMatch[1].trim() : '';
    const lineLabelHint = /^https?$/i.test(rawHint) ? '' : rawHint;

    let match: RegExpExecArray | null;
    urlRegex.lastIndex = 0;
    while ((match = urlRegex.exec(line)) !== null) {
      const fullMatch = match[0];
      const domainPart = match[1].toLowerCase();
      const charBefore = match.index > 0 ? line[match.index - 1] : '';
      const charAfter = line[match.index + fullMatch.length] || '';
      if (charBefore === '@' || charAfter === '@') continue;
      if (
        domainPart.includes('linkedin.com') ||
        domainPart.includes('gmail.com') ||
        domainPart.includes('yahoo.com') ||
        domainPart.includes('outlook.com') ||
        domainPart.includes('hotmail.com') ||
        domainPart.includes('example.com') ||
        /\.(pdf|docx|doc|png|jpg|jpeg|webp|md|txt)$/i.test(domainPart)
      ) {
        continue;
      }
      const tldMatch = /\.([a-zA-Z]{2,12})(?:\/|$)/.exec(domainPart);
      if (!tldMatch) continue;
      const tld = tldMatch[1].toLowerCase();
      if (
        ['sc', 'ba', 'bs', 'ms', 'ma', 'ph', 'dr', 'mr', 'st'].includes(tld) &&
        domainPart.length < 8
      ) {
        continue;
      }

      const normalizedUrl = fullMatch
        .replace(/^https?:\/\/(www\.)?/i, '')
        .replace(/[.,;]+$/, '')
        .replace(/\/$/, '');
      const key = normalizedUrl.toLowerCase();
      if (!seenUrlKeys.has(key)) {
        seenUrlKeys.add(key);
        discoveredUrls.push({ url: normalizedUrl, labelHint: lineLabelHint });
      }
    }
  }

  for (const item of discoveredUrls) {
    const platform = detectSocialPlatform(item.labelHint, item.url);
    if (platform === 'linkedin') {
      if (!personal.linkedin) personal.linkedin = item.url;
      continue;
    }

    if (ENTITY_HEURISTICS.socialLinkPlatforms.has(platform)) {
      const meta = getSocialPlatformMeta(platform);
      personal.customLinks = personal.customLinks || [];
      personal.customLinks.push({
        id: createImportId('link'),
        label: item.labelHint || meta.displayName,
        url: item.url,
      });
      continue;
    }

    if (!personal.website) {
      personal.website = item.url;
    } else {
      const meta = getSocialPlatformMeta(platform);
      personal.customLinks = personal.customLinks || [];
      personal.customLinks.push({
        id: createImportId('link'),
        label:
          item.labelHint ||
          (platform === 'portfolio' ? 'Portfolio' : meta.displayName),
        url: item.url,
      });
    }
  }

  // 5A. Spatial Largest-Font Candidate for Name on Page 1
  const page1HeaderLines = headerLines.filter((l) => l.pageNumber === 1);
  const maxHeaderFont = page1HeaderLines.reduce(
    (max, l) => Math.max(max, l.height),
    0
  );
  if (
    maxHeaderFont > medianFontHeight * EXTRACTION_LIMITS.headingFontSizeRatio
  ) {
    const largestCandidates = page1HeaderLines.filter(
      (l) => l.height >= maxHeaderFont * EXTRACTION_LIMITS.largestFontNameRatio
    );
    for (const cand of largestCandidates) {
      const text = cand.text
        .replace(/^•\s*/, '')
        .replace(/\b(?:curriculum\s+vitae|resume|cv)\b/gi, '')
        .trim();
      if (
        text &&
        !text.includes('@') &&
        !/\d/.test(text) &&
        !looksLikeLocation(text) &&
        !detectSectionHeading(text) &&
        !ENTITY_HEURISTICS.roleKeywordsRegex.test(text) &&
        text.split(/\s+/).length >= 1 &&
        text.split(/\s+/).length <= 5 &&
        text.length <= 45
      ) {
        personal.fullName = text;
        break;
      }
    }
  }

  // 5B. Analyze header lines for explicit labels, Job Title, Location, and untitled summary lines
  const extraSummaryLines: GeometricLine[] = [];
  const candidateHeaderTokens: string[] = [];

  for (const gLine of headerLines) {
    const cleanedLine = gLine.text.replace(/^•\s*/, '').trim();
    if (!cleanedLine) continue;

    if (
      /^(?:contact|contact\s+(?:info|information|details)|personal\s+(?:info|information|details)|links|socials?)$/i.test(
        cleanedLine
      )
    ) {
      continue;
    }

    const explicitLabel =
      /^(full\s*name|name|job\s*title|title|role|position|city|location|address)\s*:\s*(.+)$/i.exec(
        cleanedLine
      );
    if (explicitLabel) {
      const labelKey = explicitLabel[1].toLowerCase();
      const labelVal = explicitLabel[2].trim();
      if (/name/.test(labelKey)) {
        personal.fullName = labelVal;
        continue;
      }
      if (/(title|role|position)/.test(labelKey) && !personal.jobTitle) {
        personal.jobTitle = labelVal;
        continue;
      }
      if (/(city|location|address)/.test(labelKey) && !personal.location) {
        personal.location = labelVal;
        continue;
      }
    }

    if (
      cleanedLine.length > 90 &&
      !cleanedLine.includes('@') &&
      !cleanedLine.includes('|') &&
      !cleanedLine.includes('•')
    ) {
      extraSummaryLines.push(gLine);
      continue;
    }

    const segments = cleanedLine
      .split(/\s*(?:\||•|·)\s*/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const seg of segments) {
      if (personal.email && seg.includes(personal.email)) continue;
      if (personal.phone && seg.includes(personal.phone)) continue;
      if (/linkedin\.com/i.test(seg)) continue;
      if (
        personal.website &&
        seg.toLowerCase().includes(personal.website.toLowerCase())
      ) {
        continue;
      }
      if (
        (personal.customLinks || []).some((cl) =>
          seg.toLowerCase().includes(cl.url.toLowerCase())
        )
      ) {
        continue;
      }
      if (
        /^(?:email|e-mail|phone|tel|mobile|linkedin|website|portfolio|github|gitlab|behance|dribbble|twitter|x|youtube|medium|kaggle|stackoverflow|location|address)\s*:/i.test(
          seg
        )
      ) {
        const val = seg.replace(/^[a-zA-Z\s/-]+:\s*/i, '').trim();
        if (!personal.location && looksLikeLocation(val)) {
          personal.location = val;
        }
        continue;
      }

      if (!personal.location && looksLikeLocation(seg)) {
        personal.location = seg;
        continue;
      }

      candidateHeaderTokens.push(seg);
    }
  }

  for (const token of candidateHeaderTokens) {
    const cleanToken = token
      .replace(/\b(?:curriculum\s+vitae|resume|cv)\b/gi, '')
      .trim();
    if (!cleanToken) continue;
    if (/^(?:contact|profile|about|links|socials?)$/i.test(cleanToken)) {
      continue;
    }

    if (!personal.fullName) {
      const wordCount = cleanToken.split(/\s+/).length;
      if (
        wordCount >= 1 &&
        wordCount <= 5 &&
        cleanToken.length <= 45 &&
        !/\d/.test(cleanToken)
      ) {
        personal.fullName = cleanToken;
        continue;
      }
    }

    if (
      cleanToken.toLowerCase() === personal.fullName.toLowerCase()
    ) {
      continue;
    }

    if (!personal.jobTitle) {
      if (
        ENTITY_HEURISTICS.roleKeywordsRegex.test(cleanToken) ||
        cleanToken.length <= 65
      ) {
        personal.jobTitle = cleanToken;
      }
    }
  }

  return {
    personal,
    extraSummaryLines,
    provenance: makeProvenance(headerLines),
  };
}

function isAchievementLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (/^(?:•|-|\*|\u2022|\d+\.)\s+/.test(trimmed)) return true;
  if (extractInlineDateOrUnparseable(trimmed)) return false;
  if (
    ENTITY_HEURISTICS.actionVerbStartRegex.test(trimmed) &&
    trimmed.split(/\s+/).length >= 5
  ) {
    return true;
  }
  if (trimmed.length > 68 && /[.!]$/.test(trimmed)) {
    return true;
  }
  return false;
}

/**
 * Expands comma-separated experience header tuples cleanly:
 * - "Job Title, Company"
 * - "Company, Job Title" (e.g. "Monzo, Staff Engineer")
 * - "Company, Job Title, City, Country"
 */
function expandExperienceHeaderSegments(segments: string[]): string[] {
  const expanded: string[] = [];

  for (const seg of segments) {
    const atSymbolMatch = /^(.+?)\s+@\s+(.+)$/.exec(seg);
    if (atSymbolMatch && !/^\S+@\S+\.\S+$/.test(seg)) {
      expanded.push(atSymbolMatch[1].trim(), atSymbolMatch[2].trim());
      continue;
    }

    const atMatch = /^(.+?)\s+at\s+(.+)$/i.exec(seg);
    if (atMatch && ENTITY_HEURISTICS.roleKeywordsRegex.test(atMatch[1])) {
      expanded.push(atMatch[1].trim(), atMatch[2].trim());
      continue;
    }

    const commaParts = seg
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);

    if (commaParts.length >= 2 && commaParts.length <= 4) {
      // Avoid splitting a bare City, State/Country or "Acme Labs, Inc."
      const lastIsCorporateSuffix = /^(?:inc\.?|llc|ltd\.?|corp\.?|plc|gmbh|co\.?)$/i.test(
        commaParts[commaParts.length - 1]
      );
      if (lastIsCorporateSuffix && commaParts.length === 2) {
        expanded.push(seg);
        continue;
      }

      if (looksLikeLocation(seg)) {
        expanded.push(seg);
        continue;
      }

      // Check trailing "City, ST/Country" inside 3- or 4-part tuple: "Monzo, Staff Engineer, London, UK"
      if (commaParts.length >= 3) {
        const tailTwo = commaParts.slice(-2).join(', ');
        if (looksLikeLocation(tailTwo)) {
          const headParts = commaParts.slice(0, -2);
          if (
            headParts.length === 2 &&
            (ENTITY_HEURISTICS.roleKeywordsRegex.test(headParts[0]) ||
              ENTITY_HEURISTICS.roleKeywordsRegex.test(headParts[1]))
          ) {
            expanded.push(headParts[0], headParts[1], tailTwo);
            continue;
          }
          if (headParts.length === 1) {
            expanded.push(headParts[0], tailTwo);
            continue;
          }
        }
      }

      if (commaParts.length === 3) {
        const lastOneIsLoc = looksLikeLocation(commaParts[2]);
        const hasRoleInFirstTwo =
          ENTITY_HEURISTICS.roleKeywordsRegex.test(commaParts[0]) ||
          ENTITY_HEURISTICS.roleKeywordsRegex.test(commaParts[1]);
        if (lastOneIsLoc && hasRoleInFirstTwo) {
          expanded.push(commaParts[0], commaParts[1], commaParts[2]);
          continue;
        }
      }

      if (commaParts.length === 2) {
        const p0IsRole = ENTITY_HEURISTICS.roleKeywordsRegex.test(commaParts[0]);
        const p1IsRole = ENTITY_HEURISTICS.roleKeywordsRegex.test(commaParts[1]);
        const p0IsCompany = ENTITY_HEURISTICS.companyIndicatorRegex.test(
          commaParts[0]
        );
        const p1IsLoc = looksLikeLocation(commaParts[1]);

        if ((p0IsRole && !p0IsCompany && !p1IsLoc) || (p1IsRole && !p0IsRole)) {
          expanded.push(commaParts[0], commaParts[1]);
          continue;
        }
      }
    }

    expanded.push(seg);
  }

  return expanded;
}

/**
 * Layer 3: Geometry-aware Line-Group Work Experience Parser with provenance & DATE_UNPARSEABLE tracking.
 */
function parseExperienceSection(
  lines: GeometricLine[],
  medianFontHeight: number
): {
  items: ExperienceItem[];
  dateWarnings: string[];
  uncertainFields: string[];
  unmappedLines: string[];
  dateIssues: DateIssueEntry[];
  provenanceMap: Record<
    string,
    { provenance: FieldProvenance; dateInfo: DateProvenanceInfo }
  >;
} {
  const items: ExperienceItem[] = [];
  const dateWarnings: string[] = [];
  const uncertainFields: string[] = [];
  const unmappedLines: string[] = [];
  const dateIssues: DateIssueEntry[] = [];
  const provenanceMap: Record<
    string,
    { provenance: FieldProvenance; dateInfo: DateProvenanceInfo }
  > = {};

  if (lines.length === 0) {
    return {
      items,
      dateWarnings,
      uncertainFields,
      unmappedLines,
      dateIssues,
      provenanceMap,
    };
  }

  // Median vertical line spacing inside experience to detect visual block breaks
  const gaps = lines
    .map((l) => l.yGapAbove)
    .filter((g) => g > 0 && g < 60)
    .sort((a, b) => a - b);
  const medianLineGap = gaps[Math.floor(gaps.length / 2)] || 16;

  interface RawExpGroup {
    headerLines: GeometricLine[];
    bullets: string[];
    bulletLines: GeometricLine[];
    hasDateSignal: boolean;
  }

  const groups: RawExpGroup[] = [];
  let pendingHeaders: GeometricLine[] = [];
  let currentGroup: RawExpGroup | null = null;

  for (const gLine of lines) {
    const line = gLine.text.trim();
    if (!line) continue;

    const bulletMatch = isAchievementLine(line);
    const dateMatch = !bulletMatch
      ? extractInlineDateOrUnparseable(line)
      : null;

    if (bulletMatch) {
      const cleanBullet = line
        .replace(/^(?:•|-|\*|\u2022|\d+\.)\s*/, '')
        .trim();
      if (!cleanBullet) continue;

      if (!currentGroup) {
        currentGroup = {
          headerLines: [...pendingHeaders],
          bullets: [cleanBullet],
          bulletLines: [gLine],
          hasDateSignal: false,
        };
        pendingHeaders = [];
        groups.push(currentGroup);
      } else if (pendingHeaders.length > 0 && currentGroup.bullets.length > 0) {
        currentGroup = {
          headerLines: [...pendingHeaders],
          bullets: [cleanBullet],
          bulletLines: [gLine],
          hasDateSignal: false,
        };
        pendingHeaders = [];
        groups.push(currentGroup);
      } else {
        currentGroup.bullets.push(cleanBullet);
        currentGroup.bulletLines.push(gLine);
      }
      continue;
    }

    if (dateMatch) {
      if (
        !currentGroup ||
        currentGroup.hasDateSignal ||
        currentGroup.bullets.length > 0
      ) {
        currentGroup = {
          headerLines: [...pendingHeaders, gLine],
          bullets: [],
          bulletLines: [],
          hasDateSignal: true,
        };
        pendingHeaders = [];
        groups.push(currentGroup);
      } else {
        currentGroup.headerLines.push(gLine);
        currentGroup.hasDateSignal = true;
      }
      continue;
    }

    // Check wrapped multi-line continuation of previous achievement bullet
    const prevBullet =
      currentGroup &&
      currentGroup.bullets.length > 0 &&
      pendingHeaders.length === 0
        ? currentGroup.bullets[currentGroup.bullets.length - 1]
        : '';

    const looksLikeWrappedBullet =
      Boolean(prevBullet) &&
      !gLine.isBold &&
      gLine.height <= medianFontHeight * 1.08 &&
      (/^[a-z%(+,/&]/.test(line) ||
        (!/[.!?]$/.test(prevBullet) &&
          !/[|•—–@]/.test(line) &&
          !/\bat\b/i.test(line) &&
          !looksLikeLocation(line) &&
          !ENTITY_HEURISTICS.roleKeywordsRegex.test(line) &&
          !ENTITY_HEURISTICS.companyIndicatorRegex.test(line) &&
          (/\b(?:for|with|and|or|of|to|in|on|by|via|through|across|the|a|an|that|which|from|into|using)$/i.test(
            prevBullet
          ) ||
            (line.split(/\s+/).length >= 3 && /[.!]$/.test(line)))));

    if (looksLikeWrappedBullet && currentGroup) {
      currentGroup.bullets[currentGroup.bullets.length - 1] =
        `${prevBullet} ${line}`.replace(/\s{2,}/g, ' ').trim();
      currentGroup.bulletLines.push(gLine);
    } else if (!currentGroup) {
      pendingHeaders.push(gLine);
    } else if (currentGroup.bullets.length > 0) {
      pendingHeaders.push(gLine);
    } else if (
      currentGroup.hasDateSignal &&
      gLine.yGapAbove > Math.max(20, medianLineGap * 1.45) &&
      currentGroup.headerLines.length >= 2
    ) {
      pendingHeaders.push(gLine);
    } else if (currentGroup.headerLines.length < 4) {
      currentGroup.headerLines.push(gLine);
    } else {
      pendingHeaders.push(gLine);
    }
  }

  if (pendingHeaders.length > 0) {
    if (groups.length === 0) {
      groups.push({
        headerLines: pendingHeaders,
        bullets: [],
        bulletLines: [],
        hasDateSignal: false,
      });
    } else if (
      pendingHeaders.some(
        (h) =>
          ENTITY_HEURISTICS.roleKeywordsRegex.test(h.text) ||
          ENTITY_HEURISTICS.companyIndicatorRegex.test(h.text)
      )
    ) {
      groups.push({
        headerLines: pendingHeaders,
        bullets: [],
        bulletLines: [],
        hasDateSignal: false,
      });
    } else {
      unmappedLines.push(...pendingHeaders.map((p) => p.text));
    }
  }

  for (let idx = 0; idx < groups.length; idx++) {
    const group = groups[idx];
    let jobTitle = '';
    let company = '';
    let location = '';
    let startDate = '';
    let endDate = '';
    let isCurrent = false;
    let dateInfo: DateProvenanceInfo = { status: 'MISSING' };

    const headerSegments: string[] = [];

    for (const hLine of group.headerLines) {
      const dateExtract: InlineDateExtractionResult | null =
        extractInlineDateOrUnparseable(hLine.text);

      if (dateExtract && dateInfo.status === 'MISSING') {
        dateInfo = dateExtract.dateInfo;
        startDate = dateExtract.range.startDate;
        endDate = dateExtract.range.endDate;
        isCurrent = dateExtract.range.isCurrent;

        for (const w of dateExtract.range.warnings) {
          dateWarnings.push(`Experience #${idx + 1}: ${w}`);
        }

        if (dateExtract.remainingText) {
          const parts = dateExtract.remainingText
            .split(/\s*(?:\||·|•|—|–|\s-\s)\s*/)
            .map((s) => s.trim())
            .filter(Boolean);
          headerSegments.push(...parts);
        }
      } else {
        const parts = hLine.text
          .split(/\s*(?:\||·|•|—|–|\s-\s)\s*/)
          .map((s) => s.trim())
          .filter(Boolean);
        headerSegments.push(...parts);
      }
    }

    const expandedSegments = expandExperienceHeaderSegments(headerSegments);
    const usedSegmentIndices = new Set<number>();

    // Pass 1: Explicit domain classification
    for (let sIdx = 0; sIdx < expandedSegments.length; sIdx++) {
      const seg = expandedSegments[sIdx];
      if (!seg) continue;

      if (!location && looksLikeLocation(seg)) {
        location = seg;
        usedSegmentIndices.add(sIdx);
        continue;
      }
      if (
        !jobTitle &&
        ENTITY_HEURISTICS.roleKeywordsRegex.test(seg) &&
        !ENTITY_HEURISTICS.companyIndicatorRegex.test(seg)
      ) {
        jobTitle = seg;
        usedSegmentIndices.add(sIdx);
        continue;
      }
      if (
        !company &&
        ENTITY_HEURISTICS.companyIndicatorRegex.test(seg) &&
        !ENTITY_HEURISTICS.roleKeywordsRegex.test(seg)
      ) {
        company = seg;
        usedSegmentIndices.add(sIdx);
      }
    }

    // Pass 2: Positional fallback (handles e.g. "Monzo" paired with already-classified "Staff Engineer")
    for (let sIdx = 0; sIdx < expandedSegments.length; sIdx++) {
      if (usedSegmentIndices.has(sIdx)) continue;
      const seg = expandedSegments[sIdx];
      if (!seg) continue;

      if (!jobTitle) {
        jobTitle = seg;
      } else if (!company) {
        const commaParts = seg.split(',').map((p) => p.trim());
        if (
          !location &&
          commaParts.length >= 2 &&
          looksLikeLocation(commaParts.slice(-2).join(', '))
        ) {
          company = commaParts.slice(0, -2).join(', ') || commaParts[0];
          location = commaParts.slice(-2).join(', ');
        } else {
          company = seg;
        }
      } else if (!location) {
        location = seg;
      }
    }

    if (!jobTitle && !company && group.bullets.length === 0) {
      continue;
    }

    const expId = createImportId('exp');
    const provenance = makeProvenance([
      ...group.headerLines,
      ...group.bulletLines,
    ]);
    provenanceMap[expId] = { provenance, dateInfo };

    if (!jobTitle) {
      uncertainFields.push(
        `Work Experience #${idx + 1} (${company || 'Unnamed role'}): Job title could not be confidently identified.`
      );
    }
    if (!company) {
      uncertainFields.push(
        `Work Experience #${idx + 1} (${jobTitle || 'Unnamed role'}): Company name could not be confidently identified.`
      );
    }

    if (dateInfo.status === 'DATE_UNPARSEABLE') {
      const msg = `Work Experience #${idx + 1} (${jobTitle || company || 'Role'}): DATE_UNPARSEABLE ("${dateInfo.rawDateText}").`;
      uncertainFields.push(msg);
      dateIssues.push({
        section: 'experience',
        itemIndex: idx,
        itemId: expId,
        status: 'DATE_UNPARSEABLE',
        errorCode: 'DATE_UNPARSEABLE',
        rawDateText: dateInfo.rawDateText,
        message: msg,
        provenance,
      });
    } else if (dateInfo.status === 'AMBIGUOUS') {
      dateIssues.push({
        section: 'experience',
        itemIndex: idx,
        itemId: expId,
        status: 'AMBIGUOUS',
        rawDateText: dateInfo.rawDateText,
        message:
          dateInfo.warning ||
          `Work Experience #${idx + 1}: Ambiguous date "${dateInfo.rawDateText}".`,
        provenance,
      });
    } else if (!startDate) {
      const msg = `Work Experience #${idx + 1} (${jobTitle || company || 'Role'}): Start date is missing.`;
      uncertainFields.push(msg);
      dateIssues.push({
        section: 'experience',
        itemIndex: idx,
        itemId: expId,
        status: 'MISSING',
        message: msg,
        provenance,
      });
    }

    items.push({
      id: expId,
      jobTitle,
      company,
      location,
      startDate,
      endDate: isCurrent ? '' : endDate,
      isCurrent,
      achievements: group.bullets.length > 0 ? group.bullets : [''],
    });
  }

  return {
    items,
    dateWarnings,
    uncertainFields,
    unmappedLines,
    dateIssues,
    provenanceMap,
  };
}

/**
 * Layer 4A: Geometry & rule-bounded Education parser with provenance & DATE_UNPARSEABLE tracking.
 */
function parseEducationSection(lines: GeometricLine[]): {
  items: EducationItem[];
  dateWarnings: string[];
  uncertainFields: string[];
  dateIssues: DateIssueEntry[];
  provenanceMap: Record<
    string,
    { provenance: FieldProvenance; dateInfo: DateProvenanceInfo }
  >;
} {
  const items: EducationItem[] = [];
  const dateWarnings: string[] = [];
  const uncertainFields: string[] = [];
  const dateIssues: DateIssueEntry[] = [];
  const provenanceMap: Record<
    string,
    { provenance: FieldProvenance; dateInfo: DateProvenanceInfo }
  > = {};

  if (lines.length === 0) {
    return { items, dateWarnings, uncertainFields, dateIssues, provenanceMap };
  }

  interface EduGroup {
    lines: GeometricLine[];
  }

  const groups: EduGroup[] = [];
  let current: EduGroup | null = null;

  for (const gLine of lines) {
    const line = gLine.text.replace(/^•\s*/, '').trim();
    if (!line) continue;

    const hasDegree = ENTITY_HEURISTICS.degreeKeywordsRegex.test(line);
    const hasInstitution = ENTITY_HEURISTICS.institutionKeywordsRegex.test(line);
    const hasDate = Boolean(extractInlineDateOrUnparseable(line));

    if (!current) {
      current = { lines: [gLine] };
      groups.push(current);
    } else if (
      hasDegree &&
      current.lines.some((l) =>
        ENTITY_HEURISTICS.degreeKeywordsRegex.test(l.text)
      )
    ) {
      current = { lines: [gLine] };
      groups.push(current);
    } else if (
      hasInstitution &&
      !hasDegree &&
      current.lines.some((l) =>
        ENTITY_HEURISTICS.institutionKeywordsRegex.test(l.text)
      ) &&
      current.lines.some((l) =>
        ENTITY_HEURISTICS.degreeKeywordsRegex.test(l.text)
      )
    ) {
      current = { lines: [gLine] };
      groups.push(current);
    } else if (
      hasDate &&
      current.lines.some((l) =>
        Boolean(extractInlineDateOrUnparseable(l.text))
      ) &&
      current.lines.length >= 2
    ) {
      current = { lines: [gLine] };
      groups.push(current);
    } else {
      current.lines.push(gLine);
    }
  }

  for (let idx = 0; idx < groups.length; idx++) {
    const group = groups[idx];
    let degree = '';
    let institution = '';
    let location = '';
    let startDate = '';
    let endDate = '';
    let dateInfo: DateProvenanceInfo = { status: 'MISSING' };
    const descLines: string[] = [];
    const candidateSegments: string[] = [];

    for (const gLine of group.lines) {
      const line = gLine.text.replace(/^•\s*/, '').trim();
      const dateExtract = extractInlineDateOrUnparseable(line);
      let textToInspect = line;

      if (dateExtract && dateInfo.status === 'MISSING') {
        dateInfo = dateExtract.dateInfo;
        startDate = dateExtract.range.startDate;
        endDate = dateExtract.range.isCurrent ? '' : dateExtract.range.endDate;
        for (const w of dateExtract.range.warnings) {
          dateWarnings.push(`Education #${idx + 1}: ${w}`);
        }
        textToInspect = dateExtract.remainingText;
      } else {
        const singleYearMatch = /\b((?:19|20)\d{2})\b/.exec(line);
        if (
          singleYearMatch &&
          !startDate &&
          !endDate &&
          line.replace(singleYearMatch[0], '').trim().length < 22
        ) {
          const norm = normalizeSingleDate(singleYearMatch[1]);
          endDate = norm.value;
          dateInfo = {
            status: 'PARSED',
            rawDateText: singleYearMatch[0],
            normalizedEnd: norm.value,
          };
          if (norm.warning) {
            dateWarnings.push(`Education #${idx + 1}: ${norm.warning}`);
          }
          textToInspect = line
            .replace(/\b(?:graduated|class\s+of)?\s*(?:19|20)\d{2}\b/i, '')
            .trim();
        }
      }

      if (!textToInspect) continue;

      const rawSegments = textToInspect
        .split(/\s*(?:\||·|•|—|–|\s-\s)\s*/)
        .map((s) => s.trim())
        .filter(Boolean);

      for (const seg of rawSegments) {
        const commaParts = seg
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);
        if (
          commaParts.length >= 2 &&
          ((ENTITY_HEURISTICS.degreeKeywordsRegex.test(commaParts[0]) &&
            (ENTITY_HEURISTICS.institutionKeywordsRegex.test(commaParts[1]) ||
              (!looksLikeLocation(commaParts[1]) &&
                commaParts[1].split(/\s+/).length >= 1))) ||
            (ENTITY_HEURISTICS.institutionKeywordsRegex.test(commaParts[0]) &&
              ENTITY_HEURISTICS.degreeKeywordsRegex.test(commaParts[1])))
        ) {
          candidateSegments.push(...commaParts);
        } else {
          candidateSegments.push(seg);
        }
      }
    }

    const filteredSegments: string[] = [];
    for (const seg of candidateSegments) {
      if (
        (ENTITY_HEURISTICS.eduHonorsOrNotesRegex.test(seg) &&
          !ENTITY_HEURISTICS.degreeKeywordsRegex.test(seg) &&
          !ENTITY_HEURISTICS.institutionKeywordsRegex.test(seg)) ||
        seg.length > 78 ||
        (/[.!]$/.test(seg) &&
          !/\b(?:b\.?s|m\.?s|b\.?a|m\.?a|ph\.?d|inc|ltd)\.?$/i.test(seg))
      ) {
        descLines.push(seg);
      } else {
        filteredSegments.push(seg);
      }
    }

    const usedEduIndices = new Set<number>();

    for (let sIdx = 0; sIdx < filteredSegments.length; sIdx++) {
      const seg = filteredSegments[sIdx];
      if (!location && looksLikeLocation(seg)) {
        location = seg;
        usedEduIndices.add(sIdx);
        continue;
      }
      if (!degree && ENTITY_HEURISTICS.degreeKeywordsRegex.test(seg)) {
        degree = seg;
        usedEduIndices.add(sIdx);
        continue;
      }
      if (
        !institution &&
        ENTITY_HEURISTICS.institutionKeywordsRegex.test(seg)
      ) {
        institution = seg;
        usedEduIndices.add(sIdx);
      }
    }

    for (let sIdx = 0; sIdx < filteredSegments.length; sIdx++) {
      if (usedEduIndices.has(sIdx)) continue;
      const seg = filteredSegments[sIdx];
      if (!degree) {
        degree = seg;
      } else if (!institution && seg.length < 65) {
        institution = seg;
      } else {
        descLines.push(seg);
      }
    }

    if (!degree && !institution) continue;

    const eduId = createImportId('edu');
    const provenance = makeProvenance(group.lines);
    provenanceMap[eduId] = { provenance, dateInfo };

    if (!degree || !institution) {
      uncertainFields.push(
        `Education #${idx + 1}: Please verify degree and institution name.`
      );
    }

    if (dateInfo.status === 'DATE_UNPARSEABLE') {
      const msg = `Education #${idx + 1} (${degree || institution}): DATE_UNPARSEABLE ("${dateInfo.rawDateText}").`;
      uncertainFields.push(msg);
      dateIssues.push({
        section: 'education',
        itemIndex: idx,
        itemId: eduId,
        status: 'DATE_UNPARSEABLE',
        errorCode: 'DATE_UNPARSEABLE',
        rawDateText: dateInfo.rawDateText,
        message: msg,
        provenance,
      });
    }

    items.push({
      id: eduId,
      degree,
      institution,
      location,
      startDate,
      endDate,
      description: descLines.join('. ').replace(/\.\./g, '.').trim(),
    });
  }

  return {
    items,
    dateWarnings,
    uncertainFields,
    dateIssues,
    provenanceMap,
  };
}

/**
 * Layer 4B: Parse Skills list without inventing any skills not in the text.
 */
function parseSkillsSection(lines: string[]): {
  skills: string[];
  embeddedLanguages: LanguageItem[];
} {
  const skills: string[] = [];
  const seen = new Set<string>();
  const embeddedLanguages: LanguageItem[] = [];

  for (const rawLine of lines) {
    const cleaned = rawLine.replace(/^•\s*/, '').trim();
    if (!cleaned) continue;

    if (/^languages?\s*:/i.test(cleaned)) {
      const langContent = cleaned.replace(/^languages?\s*:\s*/i, '');
      const parsedLangs = parseLanguagesSection([langContent]);
      embeddedLanguages.push(...parsedLangs);
      continue;
    }

    const withoutCategory = cleaned.replace(
      /^[A-Za-z0-9\s/&+()-]{2,36}:\s*/,
      ''
    );

    const tokens = withoutCategory
      .split(/\s*(?:,|•|\||;|·)\s*/)
      .map((t) => t.replace(/^[•\-*]\s*/, '').trim())
      .filter(Boolean);

    for (const token of tokens) {
      if (token.length < 2 || token.length > 42) continue;
      if (ENTITY_HEURISTICS.proficiencyKeywordsSet.has(token.toLowerCase())) {
        continue;
      }

      const key = token.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        skills.push(token);
      }
    }
  }

  return { skills, embeddedLanguages };
}

/**
 * Layer 4C: Parse Languages and proficiency levels.
 */
export function parseLanguagesSection(lines: string[]): LanguageItem[] {
  const results: LanguageItem[] = [];
  const seen = new Set<string>();

  const addLang = (name: string, rawProf?: string) => {
    const cleanName = name
      .replace(/^[•\-*·|:\s]+|[•\-*·|:\s]+$/g, '')
      .trim();
    if (!cleanName || cleanName.length < 2 || cleanName.length > 30) return;
    if (ENTITY_HEURISTICS.proficiencyKeywordsSet.has(cleanName.toLowerCase())) {
      return;
    }

    const key = cleanName.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);

    results.push({
      id: createImportId('lang'),
      name: cleanName,
      proficiency: normalizeLanguageProficiency(rawProf),
    });
  };

  const tokens: string[] = [];
  for (const rawLine of lines) {
    const cleaned = rawLine.replace(/^•\s*/, '').trim();
    if (!cleaned) continue;
    const parts = cleaned
      .split(/\s*(?:,|\||;|•|·)\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    tokens.push(...parts);
  }

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    const parenMatch = /^([A-Za-z\s]+?)\s*[([]([^)\]]+)[)\]]$/.exec(token);
    if (parenMatch) {
      addLang(parenMatch[1], parenMatch[2]);
      continue;
    }

    const sepMatch = /^([A-Za-z\s]+?)\s*(?:[-–—:]|\s+is\s+)\s*([A-Za-z0-9\s]+)$/.exec(
      token
    );
    if (sepMatch) {
      addLang(sepMatch[1], sepMatch[2]);
      continue;
    }

    const nextToken = tokens[i + 1];
    if (
      nextToken &&
      /^(?:native|fluent|advanced|intermediate|basic|bilingual|proficient|mother\s+tongue|conversational|elementary|c1|c2|b1|b2|a1|a2)$/i.test(
        nextToken.trim()
      )
    ) {
      addLang(token, nextToken);
      i += 1;
      continue;
    }

    for (const known of ENTITY_HEURISTICS.knownLanguages) {
      const regex = new RegExp(`^(${known})(?:\\s+([A-Za-z0-9\\s]+))?$`, 'i');
      const match = regex.exec(token);
      if (match) {
        addLang(known, match[2]);
        break;
      }
    }
  }

  return results;
}

/**
 * Layer 4D: Parse Projects section.
 */
function parseProjectsSection(lines: string[]): ProjectItem[] {
  const projects: ProjectItem[] = [];
  if (lines.length === 0) return projects;

  interface ProjGroup {
    titleLine: string;
    bodyLines: string[];
  }

  const groups: ProjGroup[] = [];
  let current: ProjGroup | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const isBullet = /^•\s*/.test(line);
    const cleaned = line.replace(/^•\s*/, '').trim();
    const isMetaLine =
      /^(?:technologies|tech\s+stack|built\s+with|tools|stack)\s*:/i.test(
        cleaned
      ) || /^\[[^\]]+\]$/.test(cleaned);

    if (
      !current ||
      (!isBullet &&
        !isMetaLine &&
        !/^[a-z%(+,/&]/.test(cleaned) &&
        cleaned.length <= 65 &&
        !/[.!]$/.test(cleaned) &&
        current.bodyLines.length > 0)
    ) {
      current = { titleLine: cleaned, bodyLines: [] };
      groups.push(current);
    } else {
      current.bodyLines.push(cleaned);
    }
  }

  for (const grp of groups) {
    let title = grp.titleLine;
    let technologies = '';
    let url = '';
    const descParts: string[] = [];

    const pipeParts = title.split(/\s*(?:\||—|–)\s*/);
    if (pipeParts.length >= 2) {
      title = pipeParts[0].trim();
      technologies = pipeParts.slice(1).join(', ').trim();
    } else {
      const bracketTech = /^(.+?)\s*\[([^\]]+)\]$/.exec(title);
      if (bracketTech) {
        title = bracketTech[1].trim();
        technologies = bracketTech[2].trim();
      }
    }

    for (const bLine of grp.bodyLines) {
      if (
        /^(?:technologies|tech\s+stack|built\s+with|tools|stack)\s*:/i.test(
          bLine
        )
      ) {
        technologies = bLine.replace(/^[a-zA-Z\s]+:\s*/i, '').trim();
        continue;
      }
      if (/^\[([^\]]+)\]$/.test(bLine) && !technologies) {
        technologies = bLine.slice(1, -1).trim();
        continue;
      }
      const urlMatch =
        /\b((?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+\/[^\s)]+)/i.exec(
          bLine
        );
      if (urlMatch && !url) {
        url = urlMatch[1].replace(/^https?:\/\/(www\.)?/i, '');
        const rest = bLine
          .replace(urlMatch[0], '')
          .replace(/^[|·•\-:\s]+|[|·•\-:\s]+$/g, '')
          .trim();
        if (rest) descParts.push(rest);
        continue;
      }
      descParts.push(bLine);
    }

    if (title) {
      projects.push({
        id: createImportId('proj'),
        title,
        description: descParts.join(' '),
        technologies,
        url,
      });
    }
  }

  return projects;
}

/**
 * Layer 4E: Parse Certifications section.
 */
function parseCertificationsSection(lines: string[]): {
  items: CertificationItem[];
  dateWarnings: string[];
} {
  const items: CertificationItem[] = [];
  const dateWarnings: string[] = [];

  for (const rawLine of lines) {
    const cleaned = rawLine.replace(/^•\s*/, '').trim();
    if (!cleaned) continue;

    let issueDate = '';
    let remaining = cleaned;

    const dateTokenRegex =
      /\b((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s*(?:19|20)\d{2}|(?:19|20)\d{2}-(?:0[1-9]|1[0-2])|\d{1,2}\/(?:19|20)\d{2}|(?:19|20)\d{2})\b/i;

    const dateMatch = dateTokenRegex.exec(cleaned);
    if (dateMatch) {
      const norm = normalizeSingleDate(dateMatch[1]);
      issueDate = norm.value;
      if (norm.warning) {
        dateWarnings.push(
          `Certification "${cleaned.slice(0, 35)}": ${norm.warning}`
        );
      }
      remaining = cleaned
        .replace(dateMatch[0], '')
        .replace(/\(\s*\)/g, '')
        .trim();
    }

    const parts = remaining
      .split(/\s*(?:\||—|–|\s-\s|,|\bissued\s+by\b)\s*/i)
      .map((p) => p.replace(/^[()[\]\s]+|[()[\]\s]+$/g, '').trim())
      .filter(Boolean);

    const name = parts[0] || remaining;
    const issuer = parts[1] || '';

    if (name) {
      items.push({
        id: createImportId('cert'),
        name,
        issuer,
        issueDate,
      });
    }
  }

  return { items, dateWarnings };
}

function buildSectionStatus(
  section: ContentSectionKey,
  boundaries: DetectedSectionBoundary[],
  sectionGeomLines: GeometricLine[],
  parsedItemCount: number
): SectionStatusReport {
  const matchingBoundaries = boundaries.filter((b) => b.section === section);
  const boundaryFound = matchingBoundaries.length > 0;
  const provenance =
    sectionGeomLines.length > 0 ? makeProvenance(sectionGeomLines) : undefined;
  const rawSectionText = sectionGeomLines.map((l) => l.text).join('\n').trim();

  if (parsedItemCount > 0) {
    return {
      section,
      status: 'PARSED',
      boundaryFound,
      itemCount: parsedItemCount,
      provenance,
    };
  }

  if (boundaryFound && rawSectionText.length > 0) {
    return {
      section,
      status: 'UNPARSEABLE',
      code: 'UNPARSEABLE',
      boundaryFound: true,
      itemCount: 0,
      rawText: rawSectionText,
      provenance,
      note: `Section heading for "${section}" was found, but structured entries could not be parsed.`,
    };
  }

  return {
    section,
    status: 'SECTION_NOT_FOUND',
    code: 'SECTION_NOT_FOUND',
    boundaryFound: false,
    itemCount: 0,
    note: `Section "${section}" was not found in this document (SECTION_NOT_FOUND).`,
  };
}

/**
 * Master Resume Parser:
 * 1. Preserves & inspects spatial geometry + detected section boundaries
 * 2. Distinguishes NOT_A_RESUME before emitting an empty ResumeData
 * 3. Separates SECTION_NOT_FOUND vs UNPARSEABLE vs PARSED per section
 * 4. Preserves DATE_UNPARSEABLE raw strings and per-field provenance
 */
export function parseExtractedResume(
  doc: Pick<
    ExtractedDocumentResult,
    | 'lines'
    | 'rawText'
    | 'fileName'
    | 'fileType'
    | 'hasComplexLayout'
    | 'hasTables'
    | 'usedOcr'
    | 'extractedLinks'
    | 'extractedPhotoDataUrl'
    | 'photoNotice'
  > & {
    columnSegments?: DocumentColumnSegment[];
    artifacts?: ExtractionArtifacts;
  }
): ParsedResumeImport {
  const sections: Record<Exclude<SectionKey, 'combined_meta'>, GeometricLine[]> =
    {
      header: [],
      summary: [],
      experience: [],
      education: [],
      skills: [],
      languages: [],
      projects: [],
      certifications: [],
    };

  const recognizedSections: string[] = [];
  const detectedBoundaries: DetectedSectionBoundary[] = [];

  const medianFontHeight = doc.artifacts?.medianFontHeight || 10.5;
  const maxFontHeight = doc.artifacts?.maxFontHeight || 10.5;

  const routeCombinedMetaLine = (gLine: GeometricLine) => {
    const cleaned = gLine.text.replace(/^•\s*/, '').trim();
    if (!cleaned) return;

    const labeledSkill =
      /^(?:core\s+competencies|skills|technical\s+skills|expertise|capabilities|tools)\s*:\s*(.+)$/i.exec(
        cleaned
      );
    if (labeledSkill) {
      sections.skills.push({ ...gLine, text: labeledSkill[1] });
      return;
    }

    const labeledLang =
      /^(?:languages|language\s+proficiency|spoken\s+languages)\s*:\s*(.+)$/i.exec(
        cleaned
      );
    if (labeledLang) {
      sections.languages.push({ ...gLine, text: labeledLang[1] });
      return;
    }

    const labeledCert =
      /^(?:certifications?|credentials?|licenses?|awards?)\s*:\s*(.+)$/i.exec(
        cleaned
      );
    if (labeledCert) {
      sections.certifications.push({ ...gLine, text: labeledCert[1] });
      return;
    }

    const matchedLang = ENTITY_HEURISTICS.knownLanguages.some((lang) =>
      new RegExp(`\\b${lang}\\b`, 'i').test(cleaned)
    );
    if (
      matchedLang &&
      /\b(?:native|fluent|advanced|intermediate|basic|bilingual|proficient|c1|c2|b1|b2)\b/i.test(
        cleaned
      )
    ) {
      sections.languages.push(gLine);
      return;
    }

    if (
      /\b(?:certified|certification|certificate|license|aws|pmp|cfa|scrum|google|microsoft|coursera|udemy|hubspot)\b/i.test(
        cleaned
      ) ||
      /(?:19|20)\d{2}/.test(cleaned)
    ) {
      sections.certifications.push(gLine);
      return;
    }

    sections.skills.push(gLine);
  };

  const partitionGeometricLines = (
    geomLinesToPartition: GeometricLine[],
    initialSection: SectionKey
  ): SectionKey => {
    let currentSection: SectionKey = initialSection;
    let activeBoundary: DetectedSectionBoundary | null = null;

    for (const gLine of geomLinesToPartition) {
      const line = gLine.text.trim();
      if (!line) continue;

      const detected = detectSectionHeadingWithRemainder(
        line,
        gLine,
        medianFontHeight
      );

      if (detected) {
        if (activeBoundary) {
          detectedBoundaries.push(activeBoundary);
          activeBoundary = null;
        }

        currentSection = detected.key;
        if (
          detected.key !== 'header' &&
          detected.key !== 'combined_meta' &&
          !recognizedSections.includes(detected.key)
        ) {
          recognizedSections.push(detected.key);
        }

        if (detected.key !== 'combined_meta') {
          activeBoundary = {
            section: detected.key,
            rawHeadingText: line,
            headingLineIndex: gLine.lineIndex,
            startLineIndex: gLine.lineIndex + (detected.remainder ? 0 : 1),
            endLineIndex: gLine.lineIndex,
            pageNumber: gLine.pageNumber,
            column: gLine.column,
            detectionSource: detected.detectionSource,
          };
        }

        if (detected.remainder) {
          const remLine: GeometricLine = {
            ...gLine,
            text: detected.remainder,
          };
          if (detected.key === 'combined_meta') {
            routeCombinedMetaLine(remLine);
          } else {
            sections[detected.key].push(remLine);
            if (activeBoundary) {
              activeBoundary.endLineIndex = gLine.lineIndex;
            }
          }
        }
        continue;
      }

      if (activeBoundary) {
        activeBoundary.endLineIndex = gLine.lineIndex;
      }

      if (currentSection === 'combined_meta') {
        routeCombinedMetaLine(gLine);
      } else {
        sections[currentSection].push(gLine);
      }
    }

    if (activeBoundary) {
      detectedBoundaries.push(activeBoundary);
    }

    return currentSection;
  };

  let allGeomLines: GeometricLine[] = doc.artifacts?.geometricLines || [];

  if (doc.columnSegments && doc.columnSegments.length > 0) {
    let lastLeftSection: SectionKey = 'header';
    let lastRightSection: SectionKey = 'header';
    let runningIndex = 0;

    const nextSynth = (
      strLines: string[],
      geomLines: GeometricLine[] | undefined,
      col: GeometricLine['column']
    ): GeometricLine[] => {
      if (geomLines && geomLines.length > 0) {
        runningIndex += geomLines.length;
        return geomLines;
      }
      const res = synthesizeGeometricLines(strLines, runningIndex, col);
      runningIndex += res.length;
      return res;
    };

    const collectedForFallback: GeometricLine[] = [];

    doc.columnSegments.forEach((seg, segIdx) => {
      if (seg.header.length > 0) {
        const hdr = nextSynth(seg.header, seg.headerLines, 'full');
        collectedForFallback.push(...hdr);
        partitionGeometricLines(hdr, 'header');
      }
      if (seg.left.length > 0) {
        const left = nextSynth(seg.left, seg.leftLines, 'left');
        collectedForFallback.push(...left);
        const firstLeft = left[0]?.text.trim() || '';
        const leftContinues =
          segIdx > 0 &&
          lastLeftSection !== 'header' &&
          !detectSectionHeadingWithRemainder(firstLeft) &&
          (/^•/.test(firstLeft) ||
            Boolean(extractInlineDateOrUnparseable(firstLeft)));
        lastLeftSection = partitionGeometricLines(
          left,
          leftContinues ? lastLeftSection : 'header'
        );
      }
      if (seg.right.length > 0) {
        const right = nextSynth(seg.right, seg.rightLines, 'right');
        collectedForFallback.push(...right);
        const firstRight = right[0]?.text.trim() || '';
        const rightContinues =
          segIdx > 0 &&
          lastRightSection !== 'header' &&
          !detectSectionHeadingWithRemainder(firstRight) &&
          (/^•/.test(firstRight) ||
            Boolean(extractInlineDateOrUnparseable(firstRight)));
        lastRightSection = partitionGeometricLines(
          right,
          rightContinues ? lastRightSection : 'header'
        );
      }
    });

    if (allGeomLines.length === 0) {
      allGeomLines = collectedForFallback;
    }
  } else {
    if (allGeomLines.length === 0) {
      allGeomLines = synthesizeGeometricLines(doc.lines, 0, 'single');
    }
    partitionGeometricLines(allGeomLines, 'header');
  }

  const artifacts: ExtractionArtifacts = {
    rawText: doc.rawText,
    blocks: doc.artifacts?.blocks || [],
    geometricLines: allGeomLines,
    detectedSections: detectedBoundaries,
    pageDimensions: doc.artifacts?.pageDimensions || [
      { pageNumber: 1, width: 612, height: 792 },
    ],
    layoutAnomalies: doc.artifacts?.layoutAnomalies || [],
    hasTextLayer: doc.artifacts?.hasTextLayer ?? doc.rawText.trim().length > 0,
    maxFontHeight,
    medianFontHeight,
  };

  // Non-Resume Classifier (NOT_A_RESUME)
  const resumeClassification = classifyIsResumeDocument(
    doc.lines,
    doc.rawText,
    recognizedSections
  );

  // Layer 1: Personal & Header
  const { personal, extraSummaryLines, provenance: personalProvenance } =
    parsePersonalAndHeader(
      sections.header,
      allGeomLines,
      doc.extractedLinks || [],
      medianFontHeight
    );

  if (doc.extractedPhotoDataUrl) {
    personal.photo = doc.extractedPhotoDataUrl;
  }

  // Summary ("About" / Professional Summary)
  const summaryGeomLines = [...sections.summary, ...extraSummaryLines];
  const summary = summaryGeomLines
    .map((l) => l.text.replace(/^•\s*/, '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const summaryProvenance =
    summaryGeomLines.length > 0 ? makeProvenance(summaryGeomLines) : undefined;

  // Layer 3: Work Experience
  const expResult = parseExperienceSection(
    sections.experience,
    medianFontHeight
  );

  // Layer 4: Education, Skills, Languages, Projects, Certifications
  const eduResult = parseEducationSection(sections.education);
  const skillsResult = parseSkillsSection(
    sections.skills.map((l) => l.text)
  );
  const directLanguages = parseLanguagesSection(
    sections.languages.map((l) => l.text)
  );

  const combinedLanguages: LanguageItem[] = [...directLanguages];
  const seenLangs = new Set(combinedLanguages.map((l) => l.name.toLowerCase()));
  for (const emb of skillsResult.embeddedLanguages) {
    if (!seenLangs.has(emb.name.toLowerCase())) {
      seenLangs.add(emb.name.toLowerCase());
      combinedLanguages.push(emb);
    }
  }

  const projects = parseProjectsSection(sections.projects.map((l) => l.text));
  const certResult = parseCertificationsSection(
    sections.certifications.map((l) => l.text)
  );

  const sectionStatuses: Record<ContentSectionKey, SectionStatusReport> = {
    summary: buildSectionStatus(
      'summary',
      detectedBoundaries,
      summaryGeomLines,
      summary ? 1 : 0
    ),
    experience: buildSectionStatus(
      'experience',
      detectedBoundaries,
      sections.experience,
      expResult.items.length
    ),
    education: buildSectionStatus(
      'education',
      detectedBoundaries,
      sections.education,
      eduResult.items.length
    ),
    skills: buildSectionStatus(
      'skills',
      detectedBoundaries,
      sections.skills,
      skillsResult.skills.length
    ),
    languages: buildSectionStatus(
      'languages',
      detectedBoundaries,
      sections.languages,
      combinedLanguages.length
    ),
    projects: buildSectionStatus(
      'projects',
      detectedBoundaries,
      sections.projects,
      projects.length
    ),
    certifications: buildSectionStatus(
      'certifications',
      detectedBoundaries,
      sections.certifications,
      certResult.items.length
    ),
  };

  // If the document is classified as NOT_A_RESUME AND also failed to extract meaningful resume jobs/education
  const isActuallyNotAResume =
    !resumeClassification.isResume &&
    expResult.items.length === 0 &&
    eduResult.items.length === 0;

  // Layer 5: Validation, Normalization & Diagnostics
  const missingFields: string[] = [];
  if (!personal.fullName) missingFields.push('Full Name');
  if (!personal.jobTitle) missingFields.push('Professional Job Title');
  if (!personal.email) missingFields.push('Email Address');
  if (!personal.phone) missingFields.push('Phone Number');
  if (!summary) missingFields.push('Professional Summary');
  if (expResult.items.length === 0) missingFields.push('Work Experience');
  if (eduResult.items.length === 0) missingFields.push('Education');
  if (skillsResult.skills.length === 0) missingFields.push('Skills');

  const uncertainFields = [
    ...expResult.uncertainFields,
    ...eduResult.uncertainFields,
  ];

  const dateWarnings = [
    ...expResult.dateWarnings,
    ...eduResult.dateWarnings,
    ...certResult.dateWarnings,
  ];

  const dateIssues: DateIssueEntry[] = [
    ...expResult.dateIssues,
    ...eduResult.dateIssues,
  ];

  const layoutWarnings: string[] = [];
  if (doc.usedOcr) {
    layoutWarnings.push(
      'Extracted using ~300 DPI local browser LSTM OCR (PSM 3). Please verify spelling of names, emails, links, and dates.'
    );
  }
  if (doc.hasComplexLayout) {
    layoutWarnings.push(
      'Multi-column layout detected and separated spatially. Please inspect the Spatial Reconstruction tab to verify reading order.'
    );
  }
  if (doc.hasTables) {
    layoutWarnings.push(
      'Table formatting detected in the uploaded document. Please verify that table cells mapped accurately.'
    );
  }
  if (recognizedSections.length === 0 && !isActuallyNotAResume) {
    layoutWarnings.push(
      'No standard resume section headings (such as Experience, Education, or Skills) were detected. Please review and complete any missing sections manually.'
    );
  }

  const parsedData: ResumeData = isActuallyNotAResume
    ? {
        personal: {
          fullName: '',
          jobTitle: '',
          email: '',
          phone: '',
          location: '',
          linkedin: '',
          website: '',
          photo: '',
          customLinks: [],
        },
        summary: '',
        experience: [],
        education: [],
        skills: [],
        languages: [],
        projects: [],
        certifications: [],
        selectedTemplate: SAMPLE_RESUME_DATA.selectedTemplate,
        accentColor: SAMPLE_RESUME_DATA.accentColor,
        photoSettings: {
          visible: SAMPLE_RESUME_DATA.photoSettings.visible,
          zoom: 1,
          offsetX: 0,
          offsetY: 0,
          shape: 'circle',
        },
      }
    : {
        personal,
        summary,
        experience: expResult.items,
        education: eduResult.items,
        skills: skillsResult.skills,
        languages: combinedLanguages,
        projects,
        certifications: certResult.items,
        selectedTemplate: SAMPLE_RESUME_DATA.selectedTemplate,
        accentColor: SAMPLE_RESUME_DATA.accentColor,
        photoSettings: {
          visible:
            Boolean(personal.photo) || SAMPLE_RESUME_DATA.photoSettings.visible,
          zoom: 1,
          offsetX: 0,
          offsetY: 0,
          shape: 'circle',
        },
      };

  return {
    isResume: !isActuallyNotAResume,
    failureCode: isActuallyNotAResume ? 'NOT_A_RESUME' : undefined,
    rejectionReason: isActuallyNotAResume
      ? resumeClassification.reason
      : undefined,
    data: parsedData,
    artifacts,
    diagnostics: {
      missingFields,
      uncertainFields,
      dateWarnings,
      layoutWarnings,
      photoNotice:
        doc.photoNotice ||
        (personal.photo
          ? 'Embedded portrait photo detected and imported.'
          : 'Profile photo not imported. You can upload one manually.'),
      unmappedLines: expResult.unmappedLines,
      hasRecognizableSections:
        !isActuallyNotAResume &&
        (recognizedSections.length > 0 ||
          Boolean(personal.email || personal.phone || personal.fullName)),
      recognizedSections,
      failureCode: isActuallyNotAResume ? 'NOT_A_RESUME' : undefined,
      rejectionReason: isActuallyNotAResume
        ? resumeClassification.reason
        : undefined,
      sectionStatuses,
      dateIssues,
      personalProvenance,
      summaryProvenance,
      experienceProvenance: expResult.provenanceMap,
      educationProvenance: eduResult.provenanceMap,
    },
    rawText: doc.rawText,
    fileName: doc.fileName,
    fileType: doc.fileType,
    usedOcr: doc.usedOcr,
  };
}
