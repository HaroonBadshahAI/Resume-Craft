import { LanguageProficiency } from '../types';
import { SectionKey } from './import-types';

/**
 * Centralized, reviewable non-AI rules dictionary for resume import parsing,
 * section boundary detection, date normalization, entity classification,
 * non-resume document rejection, and layout safety thresholds.
 *
 * All pattern rules and heuristics live in this module so there are no scattered
 * per-layout regexes across the codebase.
 */

export interface SectionHeadingRule {
  key: SectionKey;
  regex: RegExp;
}

export const SECTION_HEADING_RULES: SectionHeadingRule[] = [
  {
    key: 'header',
    regex:
      /^(?:contact|contact\s+(?:info|information|details)|personal\s+(?:info|information|details)|get\s+in\s+touch|links\s*(?:&|and)?\s*socials?|socials?|channels)$/i,
  },
  {
    key: 'combined_meta',
    regex:
      /^(?:skills\s*,?\s*languages\s*(?:&|and)\s*certifications?|skills\s*,?\s*credentials\s*(?:&|and)\s*languages|certs?\s*(?:&|and)\s*languages|capabilities\s*(?:&|and)\s*credentials|certs?\s*(?:&|and)\s*awards|skills\s*(?:&|and)\s*certifications?|certifications?\s*(?:&|and)\s*languages)$/i,
  },
  {
    key: 'summary',
    regex:
      /^(?:professional\s+summary|executive\s+summary|executive\s+profile|summary\s+of\s+qualifications|summary\s*(?:\/|&|and)\s*objective|profile\s*(?:\/|&|and)\s*summary|architecture\s*(?:&|and)\s*profile|summary|professional\s+profile|personal\s+profile|career\s+profile|career\s+highlights|profile|about\s+me|about|who\s+i\s+am|bio|biography|career\s+objective|objective|personal\s+statement|overview|career\s+summary|introduction)$/i,
  },
  {
    key: 'experience',
    regex:
      /^(?:professional\s+experience|work\s+experience|work\s+history|employment\s+history|employment|career\s+experience|career\s+history|career\s+timeline|relevant\s+experience|internships?\s*(?:&|and)\s*experience|engineering\s*(?:&|and)\s*work\s+experience|experience\s+history|experience|positions\s+held|job\s+history)$/i,
  },
  {
    key: 'education',
    regex:
      /^(?:education|academic\s+background|academic\s+qualifications|education\s*(?:&|and)\s*training|academic\s+history|educational\s+background|qualifications|academic|education\s*(?:&|and)\s*credentials|studies)$/i,
  },
  {
    key: 'skills',
    regex:
      /^(?:skills|technical\s+skills|core\s+competencies|key\s+skills|skills\s*(?:&|and)\s*competencies|skills\s*(?:&|and)\s*expertise|skills\s*(?:&|and)\s*technologies|technologies\s*(?:&|and)\s*skills|skills\s*(?:&|and)\s*tools|toolkit\s*(?:&|and)\s*skills|expertise\s*(?:&|and)\s*skills|areas\s+of\s+expertise|competencies|tools\s*(?:&|and)\s*technologies|professional\s+skills|core\s+skills|technical\s+proficiencies|tech\s+stack|technical\s+stack\s*(?:&|and)\s*core\s+competencies|core\s+disciplines|capabilities|expertise)$/i,
  },
  {
    key: 'languages',
    regex:
      /^(?:languages|language\s+proficiency|spoken\s+languages|languages\s+known|language\s+skills)$/i,
  },
  {
    key: 'projects',
    regex:
      /^(?:projects|key\s+projects|selected\s+projects|personal\s+projects|academic\s+projects|notable\s+projects|portfolio\s+projects|featured\s+projects|selected\s+works|key\s+initiatives\s*(?:&|and)\s*projects|selected\s+initiatives\s*(?:&|and)\s*projects|systems\s*(?:&|and)\s*open[- ]source\s+projects|featured\s+projects\s*(?:&|and)\s*case\s+studies|open[- ]source)$/i,
  },
  {
    key: 'certifications',
    regex:
      /^(?:certifications|licenses\s*(?:&|and)\s*certifications|professional\s+certifications|courses?\s*(?:&|and)\s*certifications|certifications?\s*(?:&|and)\s*training|honors\s*(?:&|and)\s*awards|awards\s*(?:&|and)\s*honors|certificates|credentials|certifications\s*(?:&|and)\s*licenses|awards\s*(?:&|and)\s*certifications|licenses)$/i,
  },
];

export const DATE_RULES = {
  monthMap: {
    jan: '01',
    january: '01',
    feb: '02',
    february: '02',
    mar: '03',
    march: '03',
    apr: '04',
    april: '04',
    may: '05',
    jun: '06',
    june: '06',
    jul: '07',
    july: '07',
    aug: '08',
    august: '08',
    sep: '09',
    sept: '09',
    september: '09',
    oct: '10',
    october: '10',
    nov: '11',
    november: '11',
    dec: '12',
    december: '12',
  } as Record<string, string>,

  currentKeywordsRegex:
    /^(present|current|currently|now|ongoing|to\s+date|till\s+date|today|active)$/i,

  sincePrefixRegex: /^(?:since|from|starting|started(?:\s+in)?|as\s+of)\s+(.+)$/i,

  inlineSincePattern:
    /\b((?:since|from|starting|started(?:\s+in)?)\s+(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s*,?\s*(?:19|20)\d{2}|\d{1,2}[/.-](?:19|20)\d{2}|(?:19|20)\d{2}-(?:0[1-9]|1[0-2])|(?:19|20)\d{2}))\b/i,

  monthTokenPattern:
    '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)',

  singleDateTokenPattern:
    '(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?\\s*,?\\s*(?:(?:19|20)\\d{2}|\'\\d{2})|(?:19|20)\\d{2}-(?:0[1-9]|1[0-2])|\\d{1,2}[/.-](?:19|20)\\d{2}|\\d{1,2}[/.-]\\d{1,2}[/.-](?:19|20)\\d{2}|(?:19|20)\\d{2})',

  endTokenPattern:
    '(?:Present|Current|Currently|Now|Ongoing|To\\s+Date|Till\\s+Date|Today|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?\\s*,?\\s*(?:(?:19|20)\\d{2}|\'\\d{2})|(?:19|20)\\d{2}-(?:0[1-9]|1[0-2])|\\d{1,2}[/.-](?:19|20)\\d{2}|\\d{1,2}[/.-]\\d{1,2}[/.-](?:19|20)\\d{2}|(?:19|20)\\d{2})',

  /**
   * Matches date-like strings that failed strict normalization so callers mark DATE_UNPARSEABLE
   * and preserve the raw substring instead of silently blanking the field.
   */
  suspectDateLikePatterns: [
    // Quarters, seasons, or vague eras: "Q3 2021 – Q4 2023", "Early 2020 - Present", "Spring 2020"
    /\b(?:(?:Q[1-4]|Spring|Summer|Fall|Autumn|Winter|Early|Mid|Late)\s+(?:19|20)\d{2}(?:\s*(?:[—–\-]|to|through|until)\s*(?:(?:Q[1-4]|Spring|Summer|Fall|Autumn|Winter|Early|Mid|Late)\s+)?(?:(?:19|20)\d{2}|Present|Current|Now))?)\b/i,
    // Out-of-range numeric months: "14/2020 - 05/2022", "99/2018", "00/2020"
    /(?<![\d/.-])(?:(?:1[3-9]|[2-9]\d|00)[/.-](?:19|20)\d{2}(?:\s*(?:[—–\-]|to|through|until)\s*(?:\d{1,2}[/.-](?:19|20)\d{2}|(?:19|20)\d{2}|Present|Current|Now))?)\b/i,
    // Misspelled months or OCR-corrupted month tokens with @/digits: "J@n 2022 - Pr3sent", "Februray 2021 - 2023"
    /\b(?:(?:Februray|Febuary|Januray|Janury|Septmber|Sepember|Octobr|Novembr|Decembr|Augst|[A-Za-z]*[@][A-Za-z]*)\s+(?:19|20)[0-9Xx]{2}(?:\s*(?:[—–\-]|to|through|until)\s*(?:[A-Za-z@0-9]{3,12}(?:\s+(?:19|20)[0-9Xx]{2})?|(?:19|20)[0-9Xx]{2}|Pr[e3]s[e3]nt|Curr[e3]nt))?)\b/i,
    // Since / from vague or misspelled date expressions
    /\b(?:(?:since|from)\s+(?:(?:Q[1-4]|early|mid|late|spring|summer|fall|winter|Februray|Januray|Septmber|[A-Za-z]*[@][A-Za-z]*)\s+)?(?:19|20)[Xx]{2}|\b(?:since|from)\s+(?:Q[1-4]|early|mid|late|spring|summer|fall|winter|Februray|Januray|Septmber|[A-Za-z]*[@][A-Za-z]*)\s+(?:19|20)\d{2})\b/i,
    // Masked years or approximate dates: "20XX - Present", "approx. 2020"
    /\b(?:(?:19|20)[Xx]{2}(?:\s*(?:[—–\-]|to|through|until)\s*(?:(?:19|20)[0-9Xx]{2}|Present|Current|Now))?|approx\.?\s+(?:19|20)\d{2})\b/i,
  ] as RegExp[],
};

export const NON_RESUME_RULES = {
  /** Phrases strongly characteristic of invoices, receipts, purchase orders, or bills */
  invoiceIndicators: [
    /\binvoice\s*(?:#|no\.?|number|id|date)\b/i,
    /\bbill\s+to\b/i,
    /\bship\s+to\b/i,
    /\bamount\s+due\b/i,
    /\bbalance\s+due\b/i,
    /\btotal\s+due\b/i,
    /\bsub\s*-?\s*total\b/i,
    /\bpurchase\s+order\b/i,
    /\bunit\s+price\b/i,
    /\bpayment\s+terms\b/i,
    /\bremit\s+(?:payment\s+)?to\b/i,
    /\b(?:tax\s+id|vat\s+number|gst\s+no)\b/i,
    /\bdue\s+date\b/i,
    /\bqty\s*\|\s*description\b/i,
  ],

  /** Phrases characteristic of bank statements or legal contracts */
  otherNonResumeIndicators: [
    /\baccount\s+statement\b/i,
    /\bstatement\s+period\b/i,
    /\bopening\s+balance\b/i,
    /\bclosing\s+balance\b/i,
    /\bnow,?\s+therefore,?\s+in\s+consideration\b/i,
    /\bgoverning\s+law\b/i,
    /\bnon[- ]disclosure\s+agreement\b/i,
    /\bpacking\s+slip\b/i,
    /\btracking\s+number\b/i,
  ],

  /** Thresholds controlling explicit NOT_A_RESUME classification */
  minNegativeIndicatorsForInvoiceRejection: 2,
  minCharsForUnstructuredRejection: 60,
};

export const ENTITY_HEURISTICS = {
  roleKeywordsRegex:
    /\b(manager|engineer|developer|designer|specialist|analyst|director|consultant|architect|coordinator|executive|lead|officer|scientist|administrator|accountant|marketer|associate|intern|strategist|producer|editor|researcher|technician|assistant|representative|advisor|vp|president|founder|co-founder|head\s+of|chief|programmer|recruiter|supervisor|controller|auditor|writer|instructor|teacher|professor|nurse|pharmacist|lawyer|attorney|devops|sre|fellow|partner|principal|staff)\b/i,

  companyIndicatorRegex:
    /\b(inc\.?|llc|ltd\.?|corp\.?|corporation|company|co\.|gmbh|plc|bv|s\.a\.|group|agency|digital|technologies|tech|solutions|systems|studio|labs|partners|consulting|enterprises|holdings|global|international|media|services|network|ventures|bank|hospital|clinic|foundation|association|institute|fintech|cloud|software|robotics|logistics|retail|motors|telecom)\b/i,

  degreeKeywordsRegex:
    /\b(bachelor|master|b\.?s\.?c?|b\.?a\.?|m\.?s\.?c?|m\.?a\.?|m\.?b\.?a\.?|b\.?b\.?a\.?|ph\.?d\.?|doctorate|associate|diploma|certificate|b\.?eng|m\.?eng|b\.?tech|m\.?tech|llb|llm|md|degree|high\s+school|bsc|msc|ba|bs|ms|mba|bba|meng|beng|btech|mtech|jd)\b/i,

  institutionKeywordsRegex:
    /\b(university|college|institute|school|academy|polytechnic|conservatory|faculty|polytechnique|eth\s+zurich|mit|stanford|harvard|oxford|cambridge)\b/i,

  eduHonorsOrNotesRegex:
    /\b(?:gpa|cgpa|grade|honors?|honours?|cum\s+laude|summa\s+cum\s+laude|magna\s+cum\s+laude|dean'?s\s+list|coursework|relevant\s+courses|thesis|dissertation|graduated|scholarship)\b/i,

  actionVerbStartRegex:
    /^(led|managed|developed|executed|improved|increased|designed|built|created|implemented|delivered|coordinated|architected|spearheaded|optimized|reduced|assisted|collaborated|engineered|maintained|analyzed|achieved|launched|streamlined|directed|automated|conducted|established|generated|supported|oversaw|facilitated|drove|trained|resolved|authored|prepared|negotiated|administered|formulated|pioneered|transformed|upgraded|boosted|expanded|mentored|supervised|modernized|refactored|deployed|integrated|migrated|scaled|standardized|monitored|audited|forecasted)\b/i,

  locationCitiesAndCountriesRegex:
    /\b(dubai|abu\s+dhabi|sharjah|uae|united\s+arab\s+emirates|london|uk|united\s+kingdom|new\s+york|san\s+francisco|los\s+angeles|chicago|austin|seattle|boston|toronto|vancouver|canada|sydney|melbourne|australia|singapore|berlin|munich|germany|paris|france|amsterdam|netherlands|riyadh|jeddah|saudi\s+arabia|doha|qatar|kuwait|bahrain|muscat|oman|cairo|egypt|lahore|karachi|islamabad|pakistan|mumbai|bangalore|bengaluru|delhi|hyderabad|india|zurich|switzerland|tokyo|japan|remote|hybrid)\b/i,

  knownLanguages: [
    'English',
    'Arabic',
    'Urdu',
    'French',
    'Spanish',
    'German',
    'Mandarin',
    'Chinese',
    'Hindi',
    'Russian',
    'Portuguese',
    'Japanese',
    'Korean',
    'Italian',
    'Turkish',
    'Dutch',
    'Persian',
    'Farsi',
    'Bengali',
    'Punjabi',
    'Malay',
    'Indonesian',
    'Swahili',
    'Tagalog',
    'Vietnamese',
    'Polish',
    'Swedish',
    'Greek',
    'Hebrew',
    'Thai',
    'Pashto',
    'Tamil',
    'Telugu',
    'Marathi',
    'Gujarati',
    'Ukrainian',
    'Romanian',
    'Czech',
    'Danish',
    'Finnish',
    'Norwegian',
    'Hungarian',
  ],

  proficiencyKeywordsSet: new Set([
    'native',
    'fluent',
    'advanced',
    'intermediate',
    'basic',
    'bilingual',
    'proficient',
  ]),

  proficiencyRules: [
    {
      level: 'Native' as LanguageProficiency,
      regex: /\b(native|mother\s*tongue|bilingual|first\s*language|primary)\b/i,
    },
    {
      level: 'Fluent' as LanguageProficiency,
      regex:
        /\b(fluent|full\s*professional|proficient|c2|c1|near\s*native|mastery)\b/i,
    },
    {
      level: 'Advanced' as LanguageProficiency,
      regex:
        /\b(advanced|professional\s*working|upper\s*intermediate|b2|very\s*good)\b/i,
    },
    {
      level: 'Intermediate' as LanguageProficiency,
      regex:
        /\b(intermediate|conversational|working\s*knowledge|limited\s*working|b1|moderate)\b/i,
    },
    {
      level: 'Basic' as LanguageProficiency,
      regex: /\b(basic|elementary|beginner|novice|a1|a2|fundamental)\b/i,
    },
  ],

  socialLinkPlatforms: new Set([
    'github',
    'gitlab',
    'twitter',
    'youtube',
    'dribbble',
    'behance',
    'medium',
    'instagram',
    'facebook',
    'stackoverflow',
    'kaggle',
  ]),

  boldFontPattern: /bold|black|heavy|semibold|demi|extra|ultra|medi/i,
};

export const EXTRACTION_LIMITS = {
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB
  minTextLayerAlphaChars: 20,
  maxOcrPages: 6,
  /** Target ~300 DPI equivalent (capped so canvas doesn't exceed browser GPU/RAM bounds) */
  ocrTargetScale: 3.0,
  ocrMaxScale: 4.16,
  ocrMaxDimensionPx: 3200,
  ocrLstmOem: 1,
  ocrPsmAuto: '3',
  /** Two-column / unsupported layout geometry thresholds */
  minItemsPerSideForTwoCol: 4,
  maxAllowedTwoColCrossingRatio: 0.18,
  /** 3+ columns or multi-row dense grids outside supported 1-col / 2-col bounds */
  minBandsForThreeColGridRejection: 3,
  /** Typography heading & name candidate ratios */
  largestFontNameRatio: 0.85,
  headingFontSizeRatio: 1.12,
};
