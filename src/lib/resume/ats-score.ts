import { ResumeData, TEMPLATE_DEFINITIONS } from './types';
import { STRONG_ACTION_VERBS } from './writing-assistant';

export type ATSCategory =
  | 'identity'
  | 'experience'
  | 'qualifications'
  | 'credentials';

export type ATSImpactLevel = 'critical' | 'suggestion';

export type ATSAutoFixKind =
  | 'write-summary'
  | 'suggest-skills'
  | 'improve-verbs'
  | 'switch-single-column';

export interface ATSCriterionResult {
  id: string;
  category: ATSCategory;
  impact: ATSImpactLevel;
  shortName: string;
  label: string;
  maxPoints: number;
  earnedPoints: number;
  passed: boolean;
  status: 'passed' | 'partial' | 'missing';
  targetSectionId: string;
  suggestion: string;
  whyItMatters: string;
  currentValue: string;
  targetValue: string;
  howToFix: string;
  fixLabel: string;
  autoFixKind?: ATSAutoFixKind;
  autoFixLabel?: string;
}

export interface ATSIssue {
  id: string;
  title: string;
  impact: ATSImpactLevel;
  category: ATSCategory | 'formatting';
  pointsAvailable: number;
  maxPoints: number;
  earnedPoints: number;
  status: 'passed' | 'partial' | 'missing';
  summary: string;
  whyItMatters: string;
  currentValue: string;
  targetValue: string;
  howToFix: string;
  targetSectionId: string;
  fixLabel: string;
  autoFixKind?: ATSAutoFixKind;
  autoFixLabel?: string;
}

export interface ATSPillarScore {
  category: ATSCategory;
  label: string;
  earned: number;
  max: number;
  percentage: number;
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
  criticalIssues: ATSIssue[];
  suggestionIssues: ATSIssue[];
  passedChecks: ATSIssue[];
  pillarScores: ATSPillarScore[];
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
  'monarch',
  'berlin',
  'meridian',
  'engage',
  'nova',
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
 * Calculates the ATS Readiness score out of 100 and produces progressive-disclosure
 * diagnostics categorized by impact (Critical vs. Suggestion) with direct Fix metadata.
 *
 * Core 100-point rubric:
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
  const hasRoleOrHistory =
    Boolean(resume.personal.jobTitle.trim()) ||
    resume.experience.some((e) => e.jobTitle.trim() || e.company.trim()) ||
    resume.skills.length > 0;

  // 1. Valid email and phone (15 pts)
  const hasValidEmail = EMAIL_REGEX.test((resume.personal.email || '').trim());
  const hasValidPhone = PHONE_REGEX.test((resume.personal.phone || '').trim());
  const contactPassed = hasValidEmail && hasValidPhone;
  const contactPoints = contactPassed ? 15 : hasValidEmail || hasValidPhone ? 8 : 0;

  criteria.push({
    id: 'contact',
    category: 'identity',
    impact: 'critical',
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
    whyItMatters:
      'Applicant tracking systems use email and phone numbers to deduplicate candidate profiles and enable recruiter outreach.',
    currentValue:
      hasValidEmail && hasValidPhone
        ? 'Valid email & phone'
        : hasValidEmail
          ? 'Email only (missing phone)'
          : hasValidPhone
            ? 'Phone only (missing email)'
            : 'Missing email & phone',
    targetValue: 'Both valid email & phone',
    howToFix:
      'Open Personal Information and enter a standard email address and international or local phone number.',
    fixLabel: 'Fix Contact',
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
    impact: summaryWordCount === 0 ? 'critical' : 'suggestion',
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
    whyItMatters:
      'A concise 40–80 word summary anchors keyword indexing at the top of your resume and gives recruiters immediate role context.',
    currentValue: `${summaryWordCount} words`,
    targetValue: '40+ words',
    howToFix:
      'Summarize your core title, years of scope, top specializations, and measurable outcomes in 2–4 crisp sentences.',
    fixLabel: 'Fix Summary',
    autoFixKind: !summaryPassed && hasRoleOrHistory ? 'write-summary' : undefined,
    autoFixLabel:
      !summaryPassed && hasRoleOrHistory ? 'Auto-Draft Summary' : undefined,
  });

  // 3. Five or more skills (15 pts)
  const validSkills = resume.skills.map((s) => s.trim()).filter(Boolean);
  const skillsCount = validSkills.length;
  const skillsPassed = skillsCount >= 5;
  const skillsPoints = skillsPassed ? 15 : Math.min(12, skillsCount * 3);

  criteria.push({
    id: 'skills',
    category: 'qualifications',
    impact: skillsCount < 3 ? 'critical' : 'suggestion',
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
    whyItMatters:
      'ATS rankers score hard-skill token overlap directly against job requisitions. Fewer than 5 skills severely limits match rate.',
    currentValue: `${skillsCount} skills listed`,
    targetValue: '5+ core skills',
    howToFix:
      'Add role-specific tools, methodologies, and technical competencies that match your target job postings.',
    fixLabel: 'Fix Skills',
    autoFixKind:
      !skillsPassed && resume.personal.jobTitle.trim().length > 0
        ? 'suggest-skills'
        : undefined,
    autoFixLabel:
      !skillsPassed && resume.personal.jobTitle.trim().length > 0
        ? 'Add Role Skills'
        : undefined,
  });

  // 4. Experience entries contain at least three bullets each (20 pts)
  const meaningfulExperiences = resume.experience.filter(
    (exp) =>
      exp.jobTitle.trim() ||
      exp.company.trim() ||
      exp.achievements.some((a) => a.trim())
  );
  const rolesMissingDepth = meaningfulExperiences.filter(
    (exp) => exp.achievements.filter((a) => a.trim().length > 0).length < 3
  );
  const allExpHave3Bullets =
    meaningfulExperiences.length > 0 && rolesMissingDepth.length === 0;

  let expBulletsPoints = 0;
  if (allExpHave3Bullets) {
    expBulletsPoints = 20;
  } else if (meaningfulExperiences.length > 0) {
    const qualifyingCount =
      meaningfulExperiences.length - rolesMissingDepth.length;
    expBulletsPoints = Math.round(
      (qualifyingCount / meaningfulExperiences.length) * 15
    );
  }

  criteria.push({
    id: 'experience-bullets',
    category: 'experience',
    impact: 'critical',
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
        : `${rolesMissingDepth.length} ${rolesMissingDepth.length === 1 ? 'role has' : 'roles have'} fewer than 3 achievement bullets.`,
    whyItMatters:
      'Work history is the highest-weighted ATS section. Thin or empty roles fail automated seniority and domain-depth screening.',
    currentValue:
      meaningfulExperiences.length === 0
        ? '0 experience entries'
        : `${meaningfulExperiences.length - rolesMissingDepth.length}/${meaningfulExperiences.length} roles meet 3+ bullets`,
    targetValue: '3+ bullets per role',
    howToFix:
      'Add at least 3 concrete responsibility or achievement bullets under every work experience entry.',
    fixLabel: 'Fix Experience',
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
    impact: 'suggestion',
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
        : `${allNonEmptyBullets.length - strongBulletCount} ${allNonEmptyBullets.length - strongBulletCount === 1 ? 'bullet starts' : 'bullets start'} with passive or weak wording.`,
    whyItMatters:
      'Opening bullets with strong past-tense or active leadership verbs improves recruiter skim speed and semantic role-level scoring.',
    currentValue:
      allNonEmptyBullets.length === 0
        ? '0 bullets'
        : `${strongBulletCount}/${allNonEmptyBullets.length} strong verbs (${Math.round(actionVerbRatio * 100)}%)`,
    targetValue: '80%+ strong opening verbs',
    howToFix:
      'Start bullets with decisive verbs like Spearheaded, Engineered, Accelerated, Optimized, or Directed instead of "Responsible for" or "Helped".',
    fixLabel: allNonEmptyBullets.length > 0 ? 'Fix Verbs' : 'Add Bullets',
    autoFixKind:
      !verbsPassed && allNonEmptyBullets.length > 0 ? 'improve-verbs' : undefined,
    autoFixLabel:
      !verbsPassed && allNonEmptyBullets.length > 0
        ? 'Upgrade Action Verbs'
        : undefined,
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
    impact: meaningfulEducation.length === 0 ? 'critical' : 'suggestion',
    shortName: 'Education',
    label: 'Complete education information',
    maxPoints: 10,
    earnedPoints: eduPoints,
    passed: eduPassed,
    status: eduPassed ? 'passed' : eduPoints > 0 ? 'partial' : 'missing',
    targetSectionId: 'editor-education',
    suggestion: eduPassed
      ? 'Education degree, institution, and dates are complete.'
      : meaningfulEducation.length === 0
        ? 'Missing education history. Add your degree, school, and graduation dates.'
        : 'Fill in missing degree title, school name, or graduation dates in Education.',
    whyItMatters:
      'Many enterprise ATS filters verify minimum degree level and graduation timeframe before routing applications to hiring managers.',
    currentValue:
      meaningfulEducation.length === 0
        ? '0 education entries'
        : `${meaningfulEducation.length} entry missing dates/fields`,
    targetValue: 'Degree, institution & dates',
    howToFix:
      'Complete Degree / Qualification, School / University, and at least one start or graduation date.',
    fixLabel: 'Fix Education',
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
    impact: 'suggestion',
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
        : 'No certifications listed. Adding 1+ verified credential strengthens ATS ranking.',
    whyItMatters:
      'Recognized credentials and industry licenses act as high-trust ranking signals in specialized technical, marketing, and finance filters.',
    currentValue:
      validCertifications.length === 0
        ? '0 certifications'
        : `${validCertifications.length} missing issuer`,
    targetValue: '1+ credential with issuer',
    howToFix:
      'Add relevant industry certifications, licenses, or completed professional programs along with the issuing organization.',
    fixLabel: 'Fix Certifications',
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
  const activeTemplateName =
    TEMPLATE_DEFINITIONS.find((t) => t.id === resume.selectedTemplate)?.name ||
    resume.selectedTemplate;

  const templateCompatibilityLabel = isSingleColumnTemplate
    ? 'Single-column linear reading order (optimal for legacy ATS parsers)'
    : 'Two-column layout (great for human review & modern PDF parsers)';

  // Pillar breakdown matching exact 100-pt rubric
  const pillarDefs: Array<{ category: ATSCategory; label: string }> = [
    { category: 'identity', label: 'Identity & Summary' },
    { category: 'experience', label: 'Experience Impact' },
    { category: 'qualifications', label: 'Core Skills' },
    { category: 'credentials', label: 'Education & Certs' },
  ];

  const pillarScores: ATSPillarScore[] = pillarDefs.map(({ category, label }) => {
    const items = criteria.filter((c) => c.category === category);
    const earned = items.reduce((s, c) => s + c.earnedPoints, 0);
    const max = items.reduce((s, c) => s + c.maxPoints, 0);
    return {
      category,
      label,
      earned,
      max,
      percentage: max > 0 ? Math.round((earned / max) * 100) : 0,
    };
  });

  // Advisory optimization checks (non-scoring optimizations so starter 100/100 scores remain intact)
  const advisoryChecks: ATSIssue[] = [];

  const quantifiedPassed =
    allNonEmptyBullets.length > 0 && quantifiedBulletCount >= 2;
  if (allNonEmptyBullets.length > 0) {
    advisoryChecks.push({
      id: 'quantified-impact',
      title: 'Quantifiable Metrics in Bullets',
      impact: 'suggestion',
      category: 'experience',
      pointsAvailable: 0,
      maxPoints: 0,
      earnedPoints: 0,
      status: quantifiedPassed ? 'passed' : 'partial',
      summary: quantifiedPassed
        ? `${quantifiedBulletCount} bullets include measurable metrics or KPIs.`
        : `Only ${quantifiedBulletCount} bullet${quantifiedBulletCount === 1 ? '' : 's'} include measurable numbers or percentages.`,
      whyItMatters:
        'Hiring managers and modern ranking models prioritize concrete outcomes (%, $, team scope, volume) over generic task descriptions.',
      currentValue: `${quantifiedBulletCount} quantified bullets`,
      targetValue: '2+ bullets with metrics',
      howToFix:
        'Add specific scale or outcome numbers you achieved (e.g., percentage lift, latency reduction, budget, or team size).',
      targetSectionId: 'editor-experience',
      fixLabel: 'Add Metrics',
    });
  }

  const socialPassed = socialLinksCount >= 1;
  advisoryChecks.push({
    id: 'social-links',
    title: 'LinkedIn or Portfolio Profile URL',
    impact: 'suggestion',
    category: 'identity',
    pointsAvailable: 0,
    maxPoints: 0,
    earnedPoints: 0,
    status: socialPassed ? 'passed' : 'missing',
    summary: socialPassed
      ? `${socialLinksCount} professional profile ${socialLinksCount === 1 ? 'link' : 'links'} attached.`
      : 'No LinkedIn, GitHub, or portfolio link added.',
    whyItMatters:
      'Over 70% of recruiters cross-check a LinkedIn or portfolio URL during screening; missing links leave verification friction.',
    currentValue: `${socialLinksCount} profile links`,
    targetValue: '1+ verified profile link',
    howToFix:
      'Add your LinkedIn URL, GitHub profile, or personal website under Personal Information.',
    targetSectionId: 'editor-personal',
    fixLabel: 'Add Link',
  });

  advisoryChecks.push({
    id: 'template-layout',
    title: 'Single-Column ATS Parsing Layout',
    impact: 'suggestion',
    category: 'formatting',
    pointsAvailable: 0,
    maxPoints: 0,
    earnedPoints: 0,
    status: isSingleColumnTemplate ? 'passed' : 'partial',
    summary: isSingleColumnTemplate
      ? `${activeTemplateName} uses a strict single-column reading order.`
      : `${activeTemplateName} uses a two-column layout; legacy ATS portals prefer single-column.`,
    whyItMatters:
      'Older enterprise portals (Workday, Taleo) serialize multi-column PDFs top-to-bottom per page. Single-column layouts guarantee zero reading-order drift.',
    currentValue: isSingleColumnTemplate
      ? `Single-column (${activeTemplateName})`
      : `Two-column (${activeTemplateName})`,
    targetValue: 'Single-column linear flow',
    howToFix:
      'Use Classic, Harvard, Minimal, or Executive when submitting to strict enterprise ATS portals.',
    targetSectionId: 'design',
    fixLabel: 'Review Layout',
    autoFixKind: !isSingleColumnTemplate ? 'switch-single-column' : undefined,
    autoFixLabel: !isSingleColumnTemplate
      ? 'Switch to Classic ATS'
      : undefined,
  });

  if (totalWords > 0) {
    const lengthOk = totalWords >= 120 && totalWords <= 850;
    advisoryChecks.push({
      id: 'resume-length',
      title: 'Optimal Resume Word Density',
      impact: 'suggestion',
      category: 'formatting',
      pointsAvailable: 0,
      maxPoints: 0,
      earnedPoints: 0,
      status: lengthOk ? 'passed' : 'partial',
      summary: lengthOk
        ? `${totalWords} words falls inside the ideal 120–850 word ATS sweet spot.`
        : totalWords < 120
          ? `Resume is brief (${totalWords} words); consider adding more detail to experience or projects.`
          : `Resume is dense (${totalWords} words); trimming older bullets keeps it crisp at 1–2 pages.`,
      whyItMatters:
        'Resumes under 120 words lack enough semantic signal for search indexing, while 900+ words often overflow onto extra pages.',
      currentValue: `${totalWords} words`,
      targetValue: '120–850 words',
      howToFix:
        totalWords < 120
          ? 'Expand your summary and add 3–4 concrete bullets per work experience entry.'
          : 'Condense older roles into 2–3 high-impact bullets so every line earns its space.',
      targetSectionId: 'editor-experience',
      fixLabel: 'Tune Content',
    });
  }

  // Convert core criteria into unified ATSIssue items
  const coreAsIssues: ATSIssue[] = criteria.map((c) => ({
    id: c.id,
    title: c.label,
    impact: c.impact,
    category: c.category,
    pointsAvailable: Math.max(0, c.maxPoints - c.earnedPoints),
    maxPoints: c.maxPoints,
    earnedPoints: c.earnedPoints,
    status: c.status,
    summary: c.suggestion,
    whyItMatters: c.whyItMatters,
    currentValue: c.currentValue,
    targetValue: c.targetValue,
    howToFix: c.howToFix,
    targetSectionId: c.targetSectionId,
    fixLabel: c.fixLabel,
    autoFixKind: c.autoFixKind,
    autoFixLabel: c.autoFixLabel,
  }));

  const criticalIssues = coreAsIssues
    .filter((i) => i.status !== 'passed' && i.impact === 'critical')
    .sort((a, b) => b.pointsAvailable - a.pointsAvailable);

  const suggestionIssues = [
    ...coreAsIssues.filter(
      (i) => i.status !== 'passed' && i.impact === 'suggestion'
    ),
    ...advisoryChecks.filter((i) => i.status !== 'passed'),
  ].sort((a, b) => b.pointsAvailable - a.pointsAvailable);

  const passedChecks = [
    ...coreAsIssues.filter((i) => i.status === 'passed'),
    ...advisoryChecks.filter((i) => i.status === 'passed'),
  ];

  return {
    totalScore,
    passedCount,
    totalCount: criteria.length,
    ratingLabel,
    criteria,
    missingCriticalFields,
    criticalIssues,
    suggestionIssues,
    passedChecks,
    pillarScores,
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

  const keywordCounts = new Map<string, { display: string; weight: number }>();

  const addCandidate = (rawToken: string, boost = 1) => {
    const cleaned = rawToken
      .replace(/^[,.;:()[\]'"/]+|[,.;:()[\]'"/]+$/g, '')
      .trim();
    if (cleaned.length < 2 || cleaned.length > 32) return;
    if (/^\d+$/.test(cleaned)) return;
    const lower = cleaned.toLowerCase();
    if (JD_STOPWORDS.has(lower)) return;
    if (!cleaned.includes(' ') && lower.endsWith('ly') && lower.length > 4) return;

    const existing = keywordCounts.get(lower);
    if (existing) {
      existing.weight += boost;
      if (/[A-Z]/.test(cleaned) && !/[A-Z]/.test(existing.display)) {
        existing.display = cleaned;
      }
    } else {
      keywordCounts.set(lower, { display: cleaned, weight: boost });
    }
  };

  const phraseMatches =
    trimmedJd.match(/\b[A-Z][A-Za-z0-9.+#/-]*(?:\s+[A-Z][A-Za-z0-9.+#/-]*){1,2}\b/g) ||
    [];
  for (const phrase of phraseMatches) {
    const parts = phrase.split(/\s+/);
    if (parts.every((p) => !JD_STOPWORDS.has(p.toLowerCase()))) {
      addCandidate(phrase, 3);
    }
  }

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

  const ranked = Array.from(keywordCounts.entries())
    .filter(([, meta]) => meta.weight >= 2 || /^[A-Z]/.test(meta.display))
    .sort((a, b) => b[1].weight - a[1].weight)
    .slice(0, 24);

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
