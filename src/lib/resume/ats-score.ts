import { ResumeData } from './types';
import { STRONG_ACTION_VERBS } from './writing-assistant';

export type ATSCategory =
  | 'identity'
  | 'experience'
  | 'qualifications'
  | 'credentials';

export interface ATSCriterionResult {
  id: string;
  category: ATSCategory;
  shortName: string;
  label: string;
  maxPoints: number;
  earnedPoints: number;
  passed: boolean;
  status: 'passed' | 'partial' | 'missing';
  targetSectionId: string;
  suggestion: string;
}

export interface ATSMetrics {
  totalWords: number;
  summaryWords: number;
  experienceCount: number;
  bulletCount: number;
  strongVerbBulletCount: number;
  quantifiedBulletCount: number;
  skillsCount: number;
  socialLinksCount: number;
  isSingleColumnTemplate: boolean;
  templateCompatibilityLabel: string;
}

export interface ATSScoreReport {
  totalScore: number; // 0 to 100
  passedCount: number;
  totalCount: number;
  ratingLabel: 'Needs Work' | 'Good Progress' | 'Strong' | 'ATS Ready';
  criteria: ATSCriterionResult[];
  missingCriticalFields: ATSCriterionResult[];
  metrics: ATSMetrics;
}

export interface JobKeywordMatchResult {
  hasInput: boolean;
  matchPercentage: number;
  totalKeywords: number;
  matchedKeywords: string[];
  missingKeywords: string[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;
const QUANTIFIED_METRIC_REGEX =
  /(?:\b\d+(?:[.,]\d+)?\s*(?:%|x|k|m|b|\+|hrs?|hours?|days?|weeks?|months?|years?|users?|clients?|leads?|deals?|projects?|engineers?|team)\b|[$€£¥]\s*\d+|\b\d{2,}\b)/i;

const SINGLE_COLUMN_ATS_TEMPLATES = new Set([
  'classic',
  'harvard',
  'minimal',
  'executive',
  'tech',
  'swiss',
]);

const JD_STOPWORDS = new Set([
  'a', 'about', 'above', 'across', 'after', 'all', 'also', 'an', 'and', 'any',
  'are', 'as', 'at', 'be', 'because', 'been', 'being', 'between', 'both',
  'build', 'building', 'but', 'by', 'can', 'candidate', 'company', 'core',
  'create', 'creating', 'day', 'deliver', 'delivering', 'demonstrated',
  'description', 'develop', 'developing', 'driven', 'during', 'each', 'end',
  'ensure', 'environment', 'equal', 'etc', 'excellent', 'experience',
  'experienced', 'familiarity', 'fast', 'field', 'following', 'for', 'from',
  'full', 'good', 'great', 'grow', 'growth', 'have', 'having', 'help', 'high',
  'highly', 'ideal', 'including', 'industry', 'into', 'join', 'job', 'key',
  'knowledge', 'lead', 'leading', 'level', 'like', 'looking', 'make', 'manage',
  'management', 'may', 'minimum', 'more', 'most', 'must', 'need', 'new', 'not',
  'now', 'of', 'on', 'one', 'only', 'opportunity', 'or', 'other', 'our', 'out',
  'over', 'own', 'part', 'passion', 'people', 'per', 'plus', 'position',
  'preferred', 'problem', 'process', 'processes', 'qualifications', 'quality',
  'related', 'relevant', 'required', 'requirements', 'responsibilities',
  'responsibility', 'results', 'role', 'roles', 'seeking', 'self', 'senior',
  'several', 'should', 'similar', 'skills', 'solutions', 'some', 'someone',
  'strong', 'such', 'support', 'supporting', 'team', 'teams', 'technical',
  'technologies', 'technology', 'than', 'that', 'the', 'their', 'them', 'then',
  'there', 'these', 'they', 'this', 'those', 'through', 'time', 'to', 'tools',
  'top', 'toward', 'towards', 'track', 'understanding', 'up', 'use', 'using',
  'various', 'very', 'want', 'we', 'well', 'what', 'when', 'where', 'which',
  'while', 'who', 'will', 'with', 'within', 'without', 'work', 'working',
  'world', 'would', 'year', 'years', 'you', 'your',
]);

function countWords(text: string): number {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function startsWithStrongVerb(bullet: string): boolean {
  const cleaned = (bullet || '').trim().replace(/^[-•*]\s*/, '');
  if (!cleaned) return false;
  const firstWord = cleaned
    .split(/\s+/)[0]
    .replace(/[^a-zA-Z]/g, '')
    .toLowerCase();
  return STRONG_ACTION_VERBS.has(firstWord);
}

/**
 * Calculates the ATS Readiness score out of 100 and identifies any missing or
 * incomplete critical fields across:
 * 1. Contact details (email & phone): 15 pts
 * 2. Professional summary (40+ words): 15 pts
 * 3. Core skills (5+ skills): 15 pts
 * 4. Work experience depth (3+ bullets per role): 20 pts
 * 5. Action-oriented achievement verbs: 15 pts
 * 6. Complete education information: 10 pts
 * 7. Professional certifications: 10 pts
 */
export function calculateATSScore(resume: ResumeData): ATSScoreReport {
  const criteria: ATSCriterionResult[] = [];

  // 1. Valid email and phone (15 pts)
  const hasValidEmail = EMAIL_REGEX.test((resume.personal.email || '').trim());
  const hasValidPhone = PHONE_REGEX.test((resume.personal.phone || '').trim());
  const contactPassed = hasValidEmail && hasValidPhone;
  const contactPoints = contactPassed ? 15 : hasValidEmail || hasValidPhone ? 8 : 0;

  criteria.push({
    id: 'contact',
    category: 'identity',
    shortName: 'Contact Details',
    label: 'Valid email & phone number',
    maxPoints: 15,
    earnedPoints: contactPoints,
    passed: contactPassed,
    status: contactPassed
      ? 'passed'
      : contactPoints > 0
        ? 'partial'
        : 'missing',
    targetSectionId: 'editor-personal',
    suggestion: contactPassed
      ? 'Contact information is complete and properly formatted.'
      : !hasValidEmail && !hasValidPhone
        ? 'Missing email address and phone number in Personal Information.'
        : !hasValidEmail
          ? 'Missing a valid email address (e.g. name@example.com).'
          : 'Missing a valid phone number with country or area code.',
  });

  // 2. Professional summary over 40 words (15 pts)
  const summaryWordCount = countWords(resume.summary);
  const summaryPassed = summaryWordCount >= 40;
  const summaryPoints = summaryPassed
    ? 15
    : summaryWordCount >= 20
      ? 8
      : summaryWordCount > 0
        ? 4
        : 0;

  criteria.push({
    id: 'summary',
    category: 'identity',
    shortName: 'Professional Summary',
    label: 'Professional summary over 40 words',
    maxPoints: 15,
    earnedPoints: summaryPoints,
    passed: summaryPassed,
    status: summaryPassed
      ? 'passed'
      : summaryPoints > 0
        ? 'partial'
        : 'missing',
    targetSectionId: 'editor-summary',
    suggestion: summaryPassed
      ? `Summary length is strong (${summaryWordCount} words).`
      : summaryWordCount === 0
        ? 'Missing professional summary. Add 40+ words or click "Write it for me".'
        : `Expand your summary to at least 40 words (currently ${summaryWordCount} ${summaryWordCount === 1 ? 'word' : 'words'}) or click "Write it for me".`,
  });

  // 3. Five or more skills (15 pts)
  const validSkills = resume.skills.map((s) => s.trim()).filter(Boolean);
  const skillsCount = validSkills.length;
  const skillsPassed = skillsCount >= 5;
  const skillsPoints = skillsPassed ? 15 : Math.min(12, skillsCount * 3);

  criteria.push({
    id: 'skills',
    category: 'qualifications',
    shortName: 'Skills',
    label: 'Five or more relevant skills',
    maxPoints: 15,
    earnedPoints: skillsPoints,
    passed: skillsPassed,
    status: skillsPassed ? 'passed' : skillsPoints > 0 ? 'partial' : 'missing',
    targetSectionId: 'editor-skills',
    suggestion: skillsPassed
      ? `${skillsCount} core skills listed.`
      : skillsCount === 0
        ? 'Missing skills section. Add at least 5 core skills or click "Suggest Skills".'
        : `Add ${5 - skillsCount} more ${5 - skillsCount === 1 ? 'skill' : 'skills'} (currently ${skillsCount}/5).`,
  });

  // 4. Experience entries contain at least three bullets each (20 pts)
  const meaningfulExperiences = resume.experience.filter(
    (exp) =>
      exp.jobTitle.trim() ||
      exp.company.trim() ||
      exp.achievements.some((a) => a.trim())
  );
  const allExpHave3Bullets =
    meaningfulExperiences.length > 0 &&
    meaningfulExperiences.every(
      (exp) => exp.achievements.filter((a) => a.trim().length > 0).length >= 3
    );

  let expBulletsPoints = 0;
  if (allExpHave3Bullets) {
    expBulletsPoints = 20;
  } else if (meaningfulExperiences.length > 0) {
    const qualifyingCount = meaningfulExperiences.filter(
      (exp) => exp.achievements.filter((a) => a.trim().length > 0).length >= 3
    ).length;
    expBulletsPoints = Math.round(
      (qualifyingCount / meaningfulExperiences.length) * 15
    );
  }

  criteria.push({
    id: 'experience-bullets',
    category: 'experience',
    shortName: 'Experience Bullets',
    label: '3+ achievement bullets per role',
    maxPoints: 20,
    earnedPoints: expBulletsPoints,
    passed: allExpHave3Bullets,
    status: allExpHave3Bullets
      ? 'passed'
      : meaningfulExperiences.length > 0
        ? 'partial'
        : 'missing',
    targetSectionId: 'editor-experience',
    suggestion: allExpHave3Bullets
      ? 'All work experience entries include 3 or more achievement bullets.'
      : meaningfulExperiences.length === 0
        ? 'Missing work experience. Add at least one role with 3+ achievement bullets.'
        : 'Include at least 3 achievement bullet points for each work experience role.',
  });

  // 5. Achievement bullets begin with strong action verbs (15 pts)
  const allNonEmptyBullets = meaningfulExperiences.flatMap((exp) =>
    exp.achievements.map((a) => a.trim()).filter(Boolean)
  );
  const strongBulletCount =
    allNonEmptyBullets.filter(startsWithStrongVerb).length;
  const quantifiedBulletCount = allNonEmptyBullets.filter((b) =>
    QUANTIFIED_METRIC_REGEX.test(b)
  ).length;
  const actionVerbRatio =
    allNonEmptyBullets.length > 0
      ? strongBulletCount / allNonEmptyBullets.length
      : 0;
  const verbsPassed = allNonEmptyBullets.length >= 3 && actionVerbRatio >= 0.8;
  const verbsPoints = verbsPassed
    ? 15
    : allNonEmptyBullets.length > 0
      ? Math.round(actionVerbRatio * 13)
      : 0;

  criteria.push({
    id: 'action-verbs',
    category: 'experience',
    shortName: 'Action Verbs',
    label: 'Bullets start with strong action verbs',
    maxPoints: 15,
    earnedPoints: verbsPoints,
    passed: verbsPassed,
    status: verbsPassed
      ? 'passed'
      : allNonEmptyBullets.length > 0
        ? 'partial'
        : 'missing',
    targetSectionId: 'editor-experience',
    suggestion: verbsPassed
      ? `${strongBulletCount} of ${allNonEmptyBullets.length} bullets start with strong action verbs.`
      : allNonEmptyBullets.length === 0
        ? 'Add achievement bullets beginning with action verbs (e.g., Led, Engineered, Improved).'
        : 'Click "Improve Bullets" in Work Experience to strengthen weak opening verbs.',
  });

  // 6. Complete education information (10 pts)
  const meaningfulEducation = resume.education.filter(
    (edu) => edu.degree.trim() || edu.institution.trim()
  );
  const eduPassed =
    meaningfulEducation.length > 0 &&
    meaningfulEducation.every(
      (edu) =>
        edu.degree.trim().length > 0 &&
        edu.institution.trim().length > 0 &&
        (edu.startDate.trim().length > 0 || edu.endDate.trim().length > 0)
    );
  const eduPoints = eduPassed
    ? 10
    : meaningfulEducation.some(
          (edu) => edu.degree.trim() && edu.institution.trim()
        )
      ? 7
      : meaningfulEducation.length > 0
        ? 4
        : 0;

  criteria.push({
    id: 'education',
    category: 'credentials',
    shortName: 'Education',
    label: 'Complete education information',
    maxPoints: 10,
    earnedPoints: eduPoints,
    passed: eduPassed,
    status: eduPassed ? 'passed' : eduPoints > 0 ? 'partial' : 'missing',
    targetSectionId: 'editor-education',
    suggestion: eduPassed
      ? 'Education degree, institution, and dates are complete.'
      : 'Fill in degree, institution name, and graduation date in the Education section.',
  });

  // 7. Professional certifications (10 pts)
  const validCertifications = (resume.certifications || []).filter(
    (c) => c.name.trim().length > 0
  );
  const certsComplete =
    validCertifications.length > 0 &&
    validCertifications.every((c) => c.name.trim() && c.issuer.trim());
  const certsPoints = certsComplete
    ? 10
    : validCertifications.length > 0
      ? 7
      : 0;

  criteria.push({
    id: 'certifications',
    category: 'credentials',
    shortName: 'Certifications',
    label: 'Professional certifications & credentials',
    maxPoints: 10,
    earnedPoints: certsPoints,
    passed: certsComplete,
    status: certsComplete ? 'passed' : certsPoints > 0 ? 'partial' : 'missing',
    targetSectionId: 'editor-certifications',
    suggestion: certsComplete
      ? `${validCertifications.length} professional ${validCertifications.length === 1 ? 'certification' : 'certifications'} listed with issuer.`
      : validCertifications.length > 0
        ? 'Add the issuing organization for your listed certification(s).'
        : 'Missing certifications. Add at least 1 relevant certification or license to boost ATS credibility.',
  });

  const totalScore = Math.min(
    100,
    criteria.reduce((sum, item) => sum + item.earnedPoints, 0)
  );
  const passedCount = criteria.filter((c) => c.passed).length;
  const missingCriticalFields = criteria.filter((c) => !c.passed);

  let ratingLabel: ATSScoreReport['ratingLabel'] = 'Needs Work';
  if (totalScore >= 90) {
    ratingLabel = 'ATS Ready';
  } else if (totalScore >= 75) {
    ratingLabel = 'Strong';
  } else if (totalScore >= 50) {
    ratingLabel = 'Good Progress';
  }

  const totalWords =
    summaryWordCount +
    countWords(resume.personal.jobTitle) +
    allNonEmptyBullets.reduce((acc, b) => acc + countWords(b), 0) +
    meaningfulEducation.reduce(
      (acc, e) => acc + countWords(`${e.degree} ${e.institution} ${e.description}`),
      0
    ) +
    (resume.projects || []).reduce(
      (acc, p) => acc + countWords(`${p.title} ${p.description} ${p.technologies}`),
      0
    ) +
    validSkills.reduce((acc, s) => acc + countWords(s), 0);

  const socialLinksCount =
    (resume.personal.linkedin?.trim() ? 1 : 0) +
    (resume.personal.website?.trim() ? 1 : 0) +
    (resume.personal.customLinks || []).filter((l) => l.url.trim()).length;

  const isSingleColumnTemplate = SINGLE_COLUMN_ATS_TEMPLATES.has(
    resume.selectedTemplate
  );
  const templateCompatibilityLabel = isSingleColumnTemplate
    ? 'Single-column linear reading order (optimal for legacy ATS parsers)'
    : 'Two-column layout (great for human review & modern PDF parsers)';

  return {
    totalScore,
    passedCount,
    totalCount: criteria.length,
    ratingLabel,
    criteria,
    missingCriticalFields,
    metrics: {
      totalWords,
      summaryWords: summaryWordCount,
      experienceCount: meaningfulExperiences.length,
      bulletCount: allNonEmptyBullets.length,
      strongVerbBulletCount: strongBulletCount,
      quantifiedBulletCount,
      skillsCount,
      socialLinksCount,
      isSingleColumnTemplate,
      templateCompatibilityLabel,
    },
  };
}

/**
 * Deterministic client-side keyword extractor & matcher for comparing a resume
 * against a pasted job description (no AI/LLM inference).
 */
export function analyzeJobDescriptionMatch(
  resume: ResumeData,
  jobDescription: string
): JobKeywordMatchResult {
  const trimmedJd = (jobDescription || '').trim();
  if (!trimmedJd) {
    return {
      hasInput: false,
      matchPercentage: 0,
      totalKeywords: 0,
      matchedKeywords: [],
      missingKeywords: [],
    };
  }

  // Build searchable resume text corpus
  const resumeCorpus = [
    resume.personal.jobTitle,
    resume.summary,
    ...resume.skills,
    ...resume.experience.flatMap((e) => [
      e.jobTitle,
      e.company,
      ...e.achievements,
    ]),
    ...resume.education.flatMap((e) => [e.degree, e.institution, e.description]),
    ...(resume.projects || []).flatMap((p) => [
      p.title,
      p.technologies,
      p.description,
    ]),
    ...(resume.certifications || []).map((c) => `${c.name} ${c.issuer}`),
  ]
    .join(' ')
    .toLowerCase();

  // Extract candidate keywords:
  // 1. Capitalized / acronym / slash / plus-sharp tokens & technical phrases
  const keywordCounts = new Map<string, { display: string; weight: number }>();

  const addCandidate = (rawToken: string, boost = 1) => {
    const cleaned = rawToken
      .replace(/^[,.;:()[\]'"/]+|[,.;:()[\]'"/]+$/g, '')
      .trim();
    if (cleaned.length < 2 || cleaned.length > 32) return;
    if (/^\d+$/.test(cleaned)) return;
    const lower = cleaned.toLowerCase();
    if (JD_STOPWORDS.has(lower)) return;
    // Skip plain single-word adjectives/adverbs ending in -ly
    if (!cleaned.includes(' ') && lower.endsWith('ly') && lower.length > 4) return;

    const existing = keywordCounts.get(lower);
    if (existing) {
      existing.weight += boost;
      // Prefer title/uppercase display casing if encountered
      if (/[A-Z]/.test(cleaned) && !/[A-Z]/.test(existing.display)) {
        existing.display = cleaned;
      }
    } else {
      keywordCounts.set(lower, { display: cleaned, weight: boost });
    }
  };

  // Detect capitalized multi-word technical / domain phrases (e.g. "Google Analytics", "React Native", "Power BI")
  const phraseMatches =
    trimmedJd.match(/\b[A-Z][A-Za-z0-9.+#/-]*(?:\s+[A-Z][A-Za-z0-9.+#/-]*){1,2}\b/g) ||
    [];
  for (const phrase of phraseMatches) {
    const parts = phrase.split(/\s+/);
    if (parts.every((p) => !JD_STOPWORDS.has(p.toLowerCase()))) {
      addCandidate(phrase, 3);
    }
  }

  // Detect single tokens (prioritizing acronyms, mixed-case tools, slash terms like CI/CD, and repeated nouns)
  const tokens = trimmedJd.split(/[\s,;()•|]+/);
  for (const token of tokens) {
    const cleaned = token.replace(/^[.:'"[\]]+|[.:'"[\]]+$/g, '');
    if (!cleaned) continue;
    const isSpecialTech =
      /^[A-Z0-9]{2,8}$/.test(cleaned) ||
      /[+#./]/.test(cleaned) ||
      /^[a-z]+[A-Z]/.test(cleaned);
    addCandidate(cleaned, isSpecialTech ? 3 : 1);
  }

  // Keep the most relevant unique keywords (up to 24), deduplicating substrings if phrase exists
  const ranked = Array.from(keywordCounts.entries())
    .filter(([, meta]) => meta.weight >= 2 || /^[A-Z]/.test(meta.display))
    .sort((a, b) => b[1].weight - a[1].weight)
    .slice(0, 24);

  // Fallback if JD was all lowercase simple text
  const finalEntries =
    ranked.length >= 4
      ? ranked
      : Array.from(keywordCounts.entries())
          .sort((a, b) => b[1].weight - a[1].weight)
          .slice(0, 18);

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const [lower, meta] of finalEntries) {
    const escaped = lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
    if (regex.test(resumeCorpus)) {
      matchedKeywords.push(meta.display);
    } else {
      missingKeywords.push(meta.display);
    }
  }

  const totalKeywords = matchedKeywords.length + missingKeywords.length;
  const matchPercentage =
    totalKeywords > 0
      ? Math.round((matchedKeywords.length / totalKeywords) * 100)
      : 0;

  return {
    hasInput: true,
    matchPercentage,
    totalKeywords,
    matchedKeywords,
    missingKeywords,
  };
}

