import { ResumeData } from './types';
import { STRONG_ACTION_VERBS } from './writing-assistant';

export interface ATSCriterionResult {
  id: string;
  shortName: string;
  label: string;
  maxPoints: number;
  earnedPoints: number;
  passed: boolean;
  status: 'passed' | 'partial' | 'missing';
  targetSectionId: string;
  suggestion: string;
}

export interface ATSScoreReport {
  totalScore: number; // 0 to 100
  passedCount: number;
  totalCount: number;
  ratingLabel: 'Needs Work' | 'Good Progress' | 'Strong' | 'ATS Ready';
  criteria: ATSCriterionResult[];
  missingCriticalFields: ATSCriterionResult[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;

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

  return {
    totalScore,
    passedCount,
    totalCount: criteria.length,
    ratingLabel,
    criteria,
    missingCriticalFields,
  };
}
