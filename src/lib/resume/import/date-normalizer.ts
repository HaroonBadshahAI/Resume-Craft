import { DATE_RULES } from './import-rules';
import { DateProvenanceInfo } from './import-types';

export interface NormalizedDateResult {
  /** Normalized value in YYYY-MM, YYYY (for year-only), or empty string */
  value: string;
  /** True when the source date only specified a 4-digit year (e.g. "2022") */
  isYearOnly: boolean;
  /** True when a numeric date like "03/04/2022" could be MM/DD or DD/MM */
  isAmbiguous: boolean;
  /** True when the input could not be recognized as a valid date */
  isInvalid: boolean;
  /** Original raw text */
  raw: string;
  /** Optional warning message for the review screen */
  warning?: string;
}

export interface NormalizedDateRangeResult {
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  isStartYearOnly: boolean;
  isEndYearOnly: boolean;
  isAmbiguous: boolean;
  isInvalidRange: boolean;
  rawDateText?: string;
  warnings: string[];
}

export interface InlineDateExtractionResult {
  status: 'PARSED' | 'AMBIGUOUS' | 'DATE_UNPARSEABLE';
  errorCode?: 'DATE_UNPARSEABLE';
  matchedText: string;
  range: NormalizedDateRangeResult;
  remainingText: string;
  dateInfo: DateProvenanceInfo;
}

/**
 * Checks whether a token represents an ongoing/current employment indicator.
 */
export function isCurrentDateToken(raw: string): boolean {
  const cleaned = raw.trim().replace(/[.,()[\]]/g, '');
  return DATE_RULES.currentKeywordsRegex.test(cleaned);
}

/**
 * Normalizes a single date token into ResumeCraft's date format:
 * - "Jan 2022" -> "2022-01"
 * - "January 2022" -> "2022-01"
 * - "Sept 2019" -> "2019-09"
 * - "09/2016" -> "2016-09"
 * - "2022" -> "2022" (preserves year-only without inventing January or December)
 */
export function normalizeSingleDate(rawInput: string): NormalizedDateResult {
  const raw = (rawInput || '').trim();
  if (!raw) {
    return {
      value: '',
      isYearOnly: false,
      isAmbiguous: false,
      isInvalid: false,
      raw,
    };
  }

  // Strip surrounding parentheses or stray punctuation
  const cleaned = raw
    .replace(/^[()[\],\s]+|[()[\],\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || isCurrentDateToken(cleaned)) {
    return {
      value: '',
      isYearOnly: false,
      isAmbiguous: false,
      isInvalid: false,
      raw,
    };
  }

  // 1. Already YYYY-MM
  const isoYearMonth = /^((?:19|20)\d{2})-(0[1-9]|1[0-2])$/.exec(cleaned);
  if (isoYearMonth) {
    return {
      value: `${isoYearMonth[1]}-${isoYearMonth[2]}`,
      isYearOnly: false,
      isAmbiguous: false,
      isInvalid: false,
      raw,
    };
  }

  // 2. Year-only: "2022" -> preserve year without inventing a month
  const yearOnly = /^((?:19|20)\d{2})$/.exec(cleaned);
  if (yearOnly) {
    return {
      value: yearOnly[1],
      isYearOnly: true,
      isAmbiguous: false,
      isInvalid: false,
      raw,
      warning: `Year-only date "${yearOnly[1]}" preserved. Select a month if you want month precision.`,
    };
  }

  // 3. Month Name + Year: "Jan 2022", "January 2022", "Sept. 2019", "Jan, 2022", "Jan '22"
  const monthNameFirst = /^([A-Za-z]+)\.?,?\s+((?:19|20)\d{2}|'\d{2})$/.exec(cleaned);
  if (monthNameFirst) {
    const monthKey = monthNameFirst[1].toLowerCase();
    const monthNum = DATE_RULES.monthMap[monthKey];
    let yearStr = monthNameFirst[2];
    if (yearStr.startsWith("'")) {
      const twoDigit = parseInt(yearStr.slice(1), 10);
      yearStr =
        twoDigit >= 50 ? `19${yearStr.slice(1)}` : `20${yearStr.slice(1)}`;
    }
    if (monthNum) {
      return {
        value: `${yearStr}-${monthNum}`,
        isYearOnly: false,
        isAmbiguous: false,
        isInvalid: false,
        raw,
      };
    }
  }

  // 4. Year + Month Name: "2022 Jan", "2022 January"
  const yearFirstMonthName = /^((?:19|20)\d{2})\s+([A-Za-z]+)\.?$/.exec(cleaned);
  if (yearFirstMonthName) {
    const yearStr = yearFirstMonthName[1];
    const monthKey = yearFirstMonthName[2].toLowerCase();
    const monthNum = DATE_RULES.monthMap[monthKey];
    if (monthNum) {
      return {
        value: `${yearStr}-${monthNum}`,
        isYearOnly: false,
        isAmbiguous: false,
        isInvalid: false,
        raw,
      };
    }
  }

  // 5. Numeric MM/YYYY or M/YYYY or MM.YYYY or MM-YYYY: "09/2016", "6/2018", "06.2018"
  const numericMonthYear = /^(\d{1,2})[/.-]((?:19|20)\d{2})$/.exec(cleaned);
  if (numericMonthYear) {
    const m = parseInt(numericMonthYear[1], 10);
    const yearStr = numericMonthYear[2];
    if (m >= 1 && m <= 12) {
      const monthPadded = String(m).padStart(2, '0');
      return {
        value: `${yearStr}-${monthPadded}`,
        isYearOnly: false,
        isAmbiguous: false,
        isInvalid: false,
        raw,
      };
    }
    return {
      value: yearStr,
      isYearOnly: true,
      isAmbiguous: false,
      isInvalid: true,
      raw,
      warning: `DATE_UNPARSEABLE: Invalid month "${numericMonthYear[1]}" in "${raw}".`,
    };
  }

  // 6. Numeric YYYY/MM or YYYY.MM: "2018/06", "2018.06"
  const numericYearMonth = /^((?:19|20)\d{2})[/.](\d{1,2})$/.exec(cleaned);
  if (numericYearMonth) {
    const yearStr = numericYearMonth[1];
    const m = parseInt(numericYearMonth[2], 10);
    if (m >= 1 && m <= 12) {
      const monthPadded = String(m).padStart(2, '0');
      return {
        value: `${yearStr}-${monthPadded}`,
        isYearOnly: false,
        isAmbiguous: false,
        isInvalid: false,
        raw,
      };
    }
  }

  // 7. Full numeric date with day: "03/04/2020" or "2020-04-15" or "15/06/2021"
  const isoFullDate = /^((?:19|20)\d{2})-(0[1-9]|1[0-2])-(\d{2})$/.exec(cleaned);
  if (isoFullDate) {
    return {
      value: `${isoFullDate[1]}-${isoFullDate[2]}`,
      isYearOnly: false,
      isAmbiguous: false,
      isInvalid: false,
      raw,
    };
  }

  const slashFullDate = /^(\d{1,2})[/.-](\d{1,2})[/.-]((?:19|20)\d{2})$/.exec(
    cleaned
  );
  if (slashFullDate) {
    const first = parseInt(slashFullDate[1], 10);
    const second = parseInt(slashFullDate[2], 10);
    const yearStr = slashFullDate[3];

    if (
      first >= 1 &&
      first <= 12 &&
      second >= 1 &&
      second <= 12 &&
      first !== second
    ) {
      const monthPadded = String(first).padStart(2, '0');
      return {
        value: `${yearStr}-${monthPadded}`,
        isYearOnly: false,
        isAmbiguous: true,
        isInvalid: false,
        raw,
        warning: `Ambiguous numeric date "${raw}" interpreted as ${yearStr}-${monthPadded}. Please verify month.`,
      };
    }
    if (first > 12 && first <= 31 && second >= 1 && second <= 12) {
      const monthPadded = String(second).padStart(2, '0');
      return {
        value: `${yearStr}-${monthPadded}`,
        isYearOnly: false,
        isAmbiguous: false,
        isInvalid: false,
        raw,
      };
    }
    if (first >= 1 && first <= 12 && second <= 31) {
      const monthPadded = String(first).padStart(2, '0');
      return {
        value: `${yearStr}-${monthPadded}`,
        isYearOnly: false,
        isAmbiguous: false,
        isInvalid: false,
        raw,
      };
    }
  }

  // 8. Two-digit slash date like "05/22" (May 2022)
  const shortSlash = /^(\d{1,2})\/(\d{2})$/.exec(cleaned);
  if (shortSlash) {
    const first = parseInt(shortSlash[1], 10);
    const second = parseInt(shortSlash[2], 10);
    if (first >= 1 && first <= 12) {
      const yearStr = second >= 50 ? `19${shortSlash[2]}` : `20${shortSlash[2]}`;
      const monthPadded = String(first).padStart(2, '0');
      return {
        value: `${yearStr}-${monthPadded}`,
        isYearOnly: false,
        isAmbiguous: first <= 12 && second <= 12,
        isInvalid: false,
        raw,
        warning:
          first <= 12 && second <= 12
            ? `Short numeric date "${raw}" interpreted as ${yearStr}-${monthPadded}. Please confirm.`
            : undefined,
      };
    }
  }

  return {
    value: '',
    isYearOnly: false,
    isAmbiguous: false,
    isInvalid: true,
    raw,
    warning: `DATE_UNPARSEABLE: Unrecognized date format "${raw}".`,
  };
}

/**
 * Compares two normalized dates ("YYYY" or "YYYY-MM") chronologically.
 * Returns true if endDate is strictly earlier than startDate.
 */
export function isEndBeforeStart(startDate: string, endDate: string): boolean {
  if (!startDate || !endDate) return false;
  const startYear = parseInt(startDate.slice(0, 4), 10);
  const endYear = parseInt(endDate.slice(0, 4), 10);
  if (Number.isNaN(startYear) || Number.isNaN(endYear)) return false;
  if (endYear < startYear) return true;
  if (endYear > startYear) return false;

  const startMonth =
    startDate.length >= 7 ? parseInt(startDate.slice(5, 7), 10) : null;
  const endMonth =
    endDate.length >= 7 ? parseInt(endDate.slice(5, 7), 10) : null;
  if (startMonth !== null && endMonth !== null) {
    return endMonth < startMonth;
  }
  return false;
}

/**
 * Parses and normalizes a date range string including:
 * - "Jan 2022 – Present"
 * - "March 2022 to Present"
 * - "since January 2023"
 * - "09/2016 - Sept 2019"
 * - "2014 – 2018"
 * Never swaps start and end dates.
 */
export function normalizeDateRange(rawRange: string): NormalizedDateRangeResult {
  const cleaned = (rawRange || '')
    .trim()
    .replace(/[—–−]/g, '-')
    .replace(/\s+to\s+/gi, ' - ')
    .replace(/\s+through\s+/gi, ' - ')
    .replace(/\s+until\s+/gi, ' - ')
    .replace(/\s+till\s+/gi, ' - ');

  const warnings: string[] = [];

  if (!cleaned) {
    return {
      startDate: '',
      endDate: '',
      isCurrent: false,
      isStartYearOnly: false,
      isEndYearOnly: false,
      isAmbiguous: false,
      isInvalidRange: false,
      rawDateText: rawRange,
      warnings,
    };
  }

  // Handle "since January 2023", "from Sept 2019", "started 09/2020" -> ongoing current role
  const sinceMatch = DATE_RULES.sincePrefixRegex.exec(cleaned);
  if (sinceMatch) {
    const startRes = normalizeSingleDate(sinceMatch[1]);
    if (startRes.warning) warnings.push(startRes.warning);
    return {
      startDate: startRes.value,
      endDate: '',
      isCurrent: true,
      isStartYearOnly: startRes.isYearOnly,
      isEndYearOnly: false,
      isAmbiguous: startRes.isAmbiguous,
      isInvalidRange: startRes.isInvalid,
      rawDateText: rawRange,
      warnings,
    };
  }

  // Match pattern: <startPart> - <endPart>
  const rangeSplitRegex =
    /^(.+?)\s*-\s*(present|current|currently|now|ongoing|to\s+date|till\s+date|today|active|(?:[A-Za-z]+\.?,?\s*)?(?:(?:19|20)\d{2}|'\d{2})(?:[/.-]\d{1,2})?|\d{1,2}[/.-](?:\d{1,2}[/.-])?(?:19|20)?\d{2})$/i;

  const match = rangeSplitRegex.exec(cleaned);
  if (match) {
    const rawStart = match[1].trim();
    const rawEnd = match[2].trim();

    const startRes = normalizeSingleDate(rawStart);
    if (startRes.warning) warnings.push(startRes.warning);

    if (isCurrentDateToken(rawEnd)) {
      return {
        startDate: startRes.value,
        endDate: '',
        isCurrent: true,
        isStartYearOnly: startRes.isYearOnly,
        isEndYearOnly: false,
        isAmbiguous: startRes.isAmbiguous,
        isInvalidRange: startRes.isInvalid,
        rawDateText: rawRange,
        warnings,
      };
    }

    const endRes = normalizeSingleDate(rawEnd);
    if (endRes.warning) warnings.push(endRes.warning);

    const invalidOrder = isEndBeforeStart(startRes.value, endRes.value);
    if (invalidOrder) {
      warnings.push(
        `End date (${endRes.value}) is earlier than start date (${startRes.value}). Dates were not swapped; please review.`
      );
    }

    return {
      startDate: startRes.value,
      endDate: endRes.value,
      isCurrent: false,
      isStartYearOnly: startRes.isYearOnly,
      isEndYearOnly: endRes.isYearOnly,
      isAmbiguous: startRes.isAmbiguous || endRes.isAmbiguous,
      isInvalidRange: startRes.isInvalid || endRes.isInvalid || invalidOrder,
      rawDateText: rawRange,
      warnings,
    };
  }

  // Single date fallback
  const single = normalizeSingleDate(cleaned);
  if (single.warning) warnings.push(single.warning);
  return {
    startDate: single.value,
    endDate: '',
    isCurrent: false,
    isStartYearOnly: single.isYearOnly,
    isEndYearOnly: false,
    isAmbiguous: single.isAmbiguous,
    isInvalidRange: single.isInvalid,
    rawDateText: rawRange,
    warnings,
  };
}

const INLINE_DATE_RANGE_REGEX = new RegExp(
  `(${DATE_RULES.singleDateTokenPattern}\\s*(?:[—–\\-]|to|through|until|till)\\s*${DATE_RULES.endTokenPattern})`,
  'i'
);

function stripMatchedSubstringFromLine(
  line: string,
  index: number,
  length: number
): string {
  const before = line.slice(0, index).trim();
  const after = line.slice(index + length).trim();
  return [before, after]
    .filter(Boolean)
    .join(' | ')
    .replace(/^[|·•,\-–—()\s]+|[|·•,\-–—()\s]+$/g, '')
    .trim();
}

export function extractInlineDateRange(line: string): {
  matchedText: string;
  range: NormalizedDateRangeResult;
  remainingText: string;
} | null {
  // 1. Standard date range ("09/2016 - Sept 2019", "March 2022 to Present", "2014 - 2018")
  const match = INLINE_DATE_RANGE_REGEX.exec(line);
  if (match) {
    const matchedText = match[1].trim();
    const range = normalizeDateRange(matchedText);
    if (range.startDate || range.endDate) {
      return {
        matchedText,
        range,
        remainingText: stripMatchedSubstringFromLine(
          line,
          match.index,
          match[0].length
        ),
      };
    }
  }

  // 2. "since January 2023", "from Mar 2020", "started 09/2021"
  const sinceMatch = DATE_RULES.inlineSincePattern.exec(line);
  if (sinceMatch) {
    const matchedText = sinceMatch[1].trim();
    const range = normalizeDateRange(matchedText);
    if (range.startDate && !range.isInvalidRange) {
      return {
        matchedText,
        range,
        remainingText: stripMatchedSubstringFromLine(
          line,
          sinceMatch.index,
          sinceMatch[0].length
        ),
      };
    }
  }

  return null;
}

/**
 * Attempts strict date range extraction first; if no normalizable range is found,
 * checks if the line contains a date-like token that cannot be normalized and returns
 * explicit DATE_UNPARSEABLE provenance + preserved raw string instead of dropping dates silently.
 */
export function extractInlineDateOrUnparseable(
  line: string
): InlineDateExtractionResult | null {
  // 1. Check centralized suspect date-like patterns first so corrupted/vague tokens
  // like "Early 2020 - Present", "14/2020 - 05/2022", or "Februray 2021 - 2023"
  // are never silently misparsed via trailing substring matching.
  for (const suspectRegex of DATE_RULES.suspectDateLikePatterns) {
    const suspectMatch = suspectRegex.exec(line);
    if (suspectMatch) {
      const rawSuspect = suspectMatch[0].trim();
      const remainingText = stripMatchedSubstringFromLine(
        line,
        suspectMatch.index,
        suspectMatch[0].length
      );
      return {
        status: 'DATE_UNPARSEABLE',
        errorCode: 'DATE_UNPARSEABLE',
        matchedText: rawSuspect,
        range: {
          startDate: '',
          endDate: '',
          isCurrent: /\b(?:present|current|now|since)\b/i.test(rawSuspect),
          isStartYearOnly: false,
          isEndYearOnly: false,
          isAmbiguous: false,
          isInvalidRange: true,
          rawDateText: rawSuspect,
          warnings: [
            `DATE_UNPARSEABLE: Saw date-like expression "${rawSuspect}" that could not be normalized to YYYY-MM.`,
          ],
        },
        remainingText,
        dateInfo: {
          status: 'DATE_UNPARSEABLE',
          errorCode: 'DATE_UNPARSEABLE',
          rawDateText: rawSuspect,
          isCurrent: /\b(?:present|current|now|since)\b/i.test(rawSuspect),
          warning: `DATE_UNPARSEABLE: Saw date-like expression "${rawSuspect}" that could not be normalized to YYYY-MM.`,
        },
      };
    }
  }

  // 2. Attempt strict normalized date range / "since <date>" extraction
  const parsed = extractInlineDateRange(line);
  if (parsed) {
    if (parsed.range.isInvalidRange) {
      return {
        status: 'DATE_UNPARSEABLE',
        errorCode: 'DATE_UNPARSEABLE',
        matchedText: parsed.matchedText,
        range: parsed.range,
        remainingText: parsed.remainingText,
        dateInfo: {
          status: 'DATE_UNPARSEABLE',
          errorCode: 'DATE_UNPARSEABLE',
          rawDateText: parsed.matchedText,
          warning:
            parsed.range.warnings[0] ||
            `DATE_UNPARSEABLE: Could not normalize "${parsed.matchedText}". Raw text preserved.`,
        },
      };
    }

    const status = parsed.range.isAmbiguous ? 'AMBIGUOUS' : 'PARSED';
    return {
      status,
      matchedText: parsed.matchedText,
      range: parsed.range,
      remainingText: parsed.remainingText,
      dateInfo: {
        status,
        rawDateText: parsed.matchedText,
        normalizedStart: parsed.range.startDate,
        normalizedEnd: parsed.range.isCurrent ? '' : parsed.range.endDate,
        isCurrent: parsed.range.isCurrent,
        warning: parsed.range.warnings[0],
      },
    };
  }

  return null;
}
