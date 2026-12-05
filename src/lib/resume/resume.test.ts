import test from 'node:test';
import assert from 'node:assert/strict';
import { jsPDF } from 'jspdf';
import {
  formatMonthYear,
  formatDateRange,
  SAMPLE_RESUME_DATA,
  READY_TO_USE_STARTER_RESUMES,
} from './sample-data';
import { TEMPLATE_DEFINITIONS, ACCENT_COLORS } from './types';
import {
  deriveAccentPalette,
  ensureReadableOnWhite,
  getContrastRatio,
  getContrastTextColor,
  normalizeHexColor,
} from './color-utils';
import { useResumeStore } from './store';
import { createAutosaveController } from './autosave';
import {
  improveAchievementBullet,
  generateProfessionalSummary,
  getSuggestedSkills,
} from './writing-assistant';
import {
  calculateATSScore,
  analyzeJobDescriptionMatch,
} from './ats-score';
import {
  detectSocialPlatform,
  getSocialPlatformMeta,
} from './social-links';
import { normalizeResumeData } from './storage';
import {
  buildCandidateFilename,
  computePageSlicesFromBounds,
  normalizePdfTextEncoding,
} from './pdf-export';
import { normalizeContactHref } from '../../components/resume/templates/shared/TemplatePrimitives';
import {
  normalizeSingleDate,
  normalizeDateRange,
} from './import/date-normalizer';
import JSZip from 'jszip';
import {
  extractPageLinesAvoidingColumnMix,
  extractTextFromPdfBuffer,
  reconstructOcrPageLines,
} from './import/pdf-extractor';
import {
  extractTextFromMarkdownContent,
  extractTextFromPlainTextContent,
  extractTextFromTextOrMarkdownBuffer,
} from './import/text-extractor';
import {
  parseMammothHtmlToLines,
  extractTextFromDocxBuffer,
} from './import/docx-extractor';
import {
  detectSectionHeading,
  parseExtractedResume,
} from './import/resume-parser';
import { getNormalizedSectionOrder } from '../../components/resume/templates/shared/template-helpers';
import {
  applyReplaceResume,
  applyMergeResume,
} from './import/resume-merger';

test('formatMonthYear and formatDateRange format YYYY-MM and year-only YYYY dates accurately', () => {
  assert.equal(formatMonthYear('2022-01'), 'Jan 2022');
  assert.equal(formatMonthYear('2025-03'), 'Mar 2025');
  assert.equal(formatMonthYear('2022'), '2022');
  assert.equal(formatMonthYear(''), '');
  assert.equal(
    formatDateRange('2022-01', '2025-03', false),
    'Jan 2022 – Mar 2025'
  );
  assert.equal(formatDateRange('2022-01', '', true), 'Jan 2022 – Present');
  assert.equal(formatDateRange('2022', '', true), '2022 – Present');
});

test('improveAchievementBullet transforms weak retail wording to professional action bullet', () => {
  const input = 'worked in a shop and helped customers';
  const output = improveAchievementBullet(input);
  assert.equal(
    output,
    'Assisted retail customers with product selection, inquiries, and purchasing decisions.'
  );
});

test('improveAchievementBullet preserves numerical metrics without inventing numbers', () => {
  const input = 'managed a team of 8 engineers and increased velocity by 25%';
  const output = improveAchievementBullet(input);
  assert.ok(output.includes('8 engineers'));
  assert.ok(output.includes('25%'));
  assert.ok(output.startsWith('Directed'));
});

test('getSuggestedSkills returns non-duplicate skills for supported job categories', () => {
  const { category, suggestions } = getSuggestedSkills(
    'Senior Digital Marketing Manager',
    ['SEO & SEM', 'Google Ads']
  );
  assert.equal(category, 'Digital Marketer');
  assert.ok(suggestions.length > 0);
  assert.ok(!suggestions.includes('SEO & SEM'));
  assert.ok(!suggestions.includes('Google Ads'));
});

test('generateProfessionalSummary uses candidate job title and skills', () => {
  const summary = generateProfessionalSummary(SAMPLE_RESUME_DATA);
  assert.ok(summary.includes('Senior Digital Marketing Manager'));
  assert.ok(summary.split(/\s+/).length >= 40);
});

test('calculateATSScore evaluates Ayesha Khan sample resume at 100/100 and detects missing critical fields (summary, skills, certifications)', () => {
  const report = calculateATSScore(SAMPLE_RESUME_DATA);
  assert.equal(report.totalScore, 100);
  assert.equal(report.passedCount, 7);
  assert.equal(report.totalCount, 7);
  assert.equal(report.ratingLabel, 'ATS Ready');
  assert.equal(report.missingCriticalFields.length, 0);

  // When summary, skills, and certifications are removed, ATS Readiness flags them as missing
  const incompleteResume = structuredClone(SAMPLE_RESUME_DATA);
  incompleteResume.summary = '';
  incompleteResume.skills = [];
  incompleteResume.certifications = [];

  const incompleteReport = calculateATSScore(incompleteResume);
  assert.equal(incompleteReport.totalScore, 60); // 100 - 15 (summary) - 15 (skills) - 10 (certifications)
  const missingIds = incompleteReport.missingCriticalFields.map((c) => c.id);
  assert.deepEqual(missingIds, ['summary', 'skills', 'certifications']);
  assert.equal(
    incompleteReport.criteria.find((c) => c.id === 'summary')?.status,
    'missing'
  );
  assert.equal(
    incompleteReport.criteria.find((c) => c.id === 'skills')?.status,
    'missing'
  );
  assert.equal(
    incompleteReport.criteria.find((c) => c.id === 'certifications')?.status,
    'missing'
  );
  assert.ok(report.metrics.totalWords > 100);
  assert.ok(report.metrics.quantifiedBulletCount >= 1);
  assert.equal(report.metrics.isSingleColumnTemplate, false);
});

test('analyzeJobDescriptionMatch matches and detects missing keywords deterministically', () => {
  const emptyResult = analyzeJobDescriptionMatch(SAMPLE_RESUME_DATA, '   ');
  assert.equal(emptyResult.hasInput, false);
  assert.equal(emptyResult.totalKeywords, 0);

  const jd =
    'Seeking a Senior Digital Marketing Manager with expertise in Google Analytics, SEO, HubSpot, Looker Studio, and Marketo.';
  const result = analyzeJobDescriptionMatch(SAMPLE_RESUME_DATA, jd);
  assert.equal(result.hasInput, true);
  assert.ok(result.totalKeywords >= 3);
  assert.ok(result.matchedKeywords.some((k) => /SEO/i.test(k)));
  assert.ok(result.missingKeywords.some((k) => /Marketo/i.test(k)));
  assert.ok(result.matchPercentage > 0 && result.matchPercentage < 100);
});

test('calculateATSScore categorizes Critical vs Suggestion issues with Fix targets and pillar scores', () => {
  // 1. Sample resume (two-column modern template): 0 critical issues, 1 layout suggestion
  const sampleReport = calculateATSScore(SAMPLE_RESUME_DATA);
  assert.equal(sampleReport.criticalIssues.length, 0);
  assert.equal(sampleReport.pillarScores.length, 4);
  assert.equal(
    sampleReport.pillarScores.reduce((s, p) => s + p.earned, 0),
    100
  );
  assert.ok(
    sampleReport.suggestionIssues.some((i) => i.id === 'template-layout')
  );

  // Switching to single-column template resolves the layout suggestion
  const classicResume = { ...SAMPLE_RESUME_DATA, selectedTemplate: 'classic' as const };
  const classicReport = calculateATSScore(classicResume);
  assert.equal(classicReport.suggestionIssues.length, 0);

  // 2. Weak resume with missing contact & summary (Critical) + weak verbs & missing certs (Suggestions)
  const weakResume = structuredClone(SAMPLE_RESUME_DATA);
  weakResume.personal.email = '';
  weakResume.summary = '';
  weakResume.certifications = [];
  weakResume.experience[0].achievements = [
    'helped customers with ads',
    'responsible for reports',
    'worked on social media',
  ];
  weakResume.experience[1].achievements = [
    'worked on seo campaigns',
    'helped team with reports',
    'made content better',
  ];

  const weakReport = calculateATSScore(weakResume);
  const criticalIds = weakReport.criticalIssues.map((i) => i.id);
  const suggestionIds = weakReport.suggestionIssues.map((i) => i.id);

  assert.ok(criticalIds.includes('contact'));
  assert.ok(criticalIds.includes('summary'));
  assert.ok(suggestionIds.includes('action-verbs'));
  assert.ok(suggestionIds.includes('certifications'));

  // Every identified issue must expose Fix target & progressive disclosure guidance
  for (const issue of [...weakReport.criticalIssues, ...weakReport.suggestionIssues]) {
    assert.ok(issue.targetSectionId.length > 0);
    assert.ok(issue.fixLabel.length > 0);
    assert.ok(issue.whyItMatters.length > 0);
    assert.ok(issue.howToFix.length > 0);
  }

  // Test store improveAllExperienceBullets one-click quick fix
  const store = useResumeStore.getState();
  store.importResumeData(weakResume, 'replace');
  store.improveAllExperienceBullets();
  const afterFixReport = calculateATSScore(useResumeStore.getState().resume);
  assert.ok(
    !afterFixReport.suggestionIssues.some((i) => i.id === 'action-verbs'),
    'action-verbs suggestion should resolve after improveAllExperienceBullets'
  );
  store.loadSampleResume();
});

test('detectSocialPlatform identifies LinkedIn, GitHub, Portfolio, Behance, Medium, X/Twitter, YouTube, and custom links', () => {
  assert.equal(detectSocialPlatform('LinkedIn', 'linkedin.com/in/ayesha'), 'linkedin');
  assert.equal(detectSocialPlatform('Profile', 'https://github.com/omar-alfarsi'), 'github');
  assert.equal(detectSocialPlatform('GitHub', ''), 'github');
  assert.equal(detectSocialPlatform('Portfolio', 'vancedesign.studio'), 'portfolio');
  assert.equal(detectSocialPlatform('Behance', 'behance.net/marcus'), 'behance');
  assert.equal(detectSocialPlatform('Medium', 'medium.com/@ayesha'), 'medium');
  assert.equal(detectSocialPlatform('X / Twitter', 'x.com/omar'), 'twitter');
  assert.equal(detectSocialPlatform('YouTube', 'youtube.com/@channel'), 'youtube');
  assert.equal(detectSocialPlatform('Stack Overflow', 'stackoverflow.com/users/1'), 'stackoverflow');
  assert.equal(detectSocialPlatform('Custom Link', 'example.org/me'), 'other');
  assert.equal(getSocialPlatformMeta('github').displayName, 'GitHub');
});

test('normalizeResumeData safely handles invalid input while preserving custom hex accent colors', () => {
  const normalizedInvalid = normalizeResumeData({
    personal: { fullName: 'Test User' },
    selectedTemplate: 'invalid_template',
    accentColor: 'not-a-color',
  });
  assert.equal(normalizedInvalid.personal.fullName, 'Test User');
  assert.equal(normalizedInvalid.selectedTemplate, 'modern');
  assert.equal(normalizedInvalid.accentColor, '#4F46E5');

  const normalizedCustom = normalizeResumeData({
    personal: { fullName: 'Custom Color User' },
    accentColor: '#f60',
  });
  assert.equal(normalizedCustom.accentColor, '#FF6600');

  const normalizedDark = normalizeResumeData({
    accentColor: '#000000',
  });
  assert.equal(normalizedDark.accentColor, '#000000');
});

test('buildCandidateFilename formats candidate name cleanly', () => {
  assert.equal(buildCandidateFilename('Ayesha Khan'), 'Ayesha_Khan_Resume.pdf');
  assert.equal(buildCandidateFilename(''), 'Candidate_Resume.pdf');
});

test('Date Normalizer converts month names, slashes, year-only, and Present ranges without inventing months or swapping dates', () => {
  assert.equal(normalizeSingleDate('Jan 2022').value, '2022-01');
  assert.equal(normalizeSingleDate('January 2022').value, '2022-01');
  assert.equal(normalizeSingleDate('06/2018').value, '2018-06');

  const yearOnly = normalizeSingleDate('2022');
  assert.equal(yearOnly.value, '2022');
  assert.equal(yearOnly.isYearOnly, true);

  const rangePresent = normalizeDateRange('2022 - Present');
  assert.equal(rangePresent.startDate, '2022');
  assert.equal(rangePresent.endDate, '');
  assert.equal(rangePresent.isCurrent, true);

  const ambiguous = normalizeSingleDate('03/04/2020');
  assert.equal(ambiguous.isAmbiguous, true);
  assert.ok(ambiguous.warning);

  // Never swaps start and end dates
  const reversed = normalizeDateRange('2023-05 - 2021-01');
  assert.equal(reversed.startDate, '2023-05');
  assert.equal(reversed.endDate, '2021-01');
  assert.equal(reversed.isInvalidRange, true);
});

test('Smart Resume Parser extracts 2 jobs, 2022 - Present current role, English & Arabic languages, education, and skills', () => {
  const sampleLines = [
    'Omar Al-Farsi',
    'Senior Full Stack Software Engineer',
    'omar.alfarsi@techmail.io | +971 52 987 6543 | Dubai, UAE',
    'linkedin.com/in/omar-alfarsi | omaralfarsi.dev',
    'Professional Summary',
    'Results-driven Senior Full Stack Software Engineer with 8 years of experience architecting scalable cloud applications, distributed microservices, and high-performance user interfaces.',
    'Work Experience',
    'Lead Software Engineer | CloudScale Technologies | Dubai, UAE | 2022 – Present',
    '• Architected multi-tenant Kubernetes microservices handling 12M daily requests.',
    '• Reduced API p95 latency by 38% through Redis caching and query optimization.',
    'Software Engineer | Horizon Digital Labs | Abu Dhabi, UAE | 06/2018 – 12/2021',
    '• Developed customer-facing React and TypeScript dashboards for 45 enterprise clients.',
    '• Automated CI/CD deployment pipelines using GitHub Actions and Docker.',
    'Education',
    'Bachelor of Science in Computer Science | American University of Sharjah | 2014-09 – 2018-05',
    'Graduated Magna Cum Laude.',
    'Technical Skills',
    'TypeScript, React, Node.js, PostgreSQL, Docker, Kubernetes, AWS, GraphQL',
    'Languages',
    'English (Fluent), Arabic (Native)',
    'Projects',
    'OpenTrace Telemetry SDK | TypeScript, OpenTelemetry',
    'Built a lightweight distributed tracing library for Node.js serverless workloads.',
    'Certifications',
    'AWS Certified Solutions Architect | Amazon Web Services | 2023-08',
  ];

  const parsed = parseExtractedResume({
    lines: sampleLines,
    rawText: sampleLines.join('\n'),
    fileName: 'Omar_AlFarsi_Resume.pdf',
    fileType: 'pdf',
    hasComplexLayout: false,
    hasTables: false,
    extractedLinks: [],
    photoNotice: 'Profile photo not imported. You can upload one manually.',
  });

  assert.equal(parsed.data.personal.fullName, 'Omar Al-Farsi');
  assert.equal(
    parsed.data.personal.jobTitle,
    'Senior Full Stack Software Engineer'
  );
  assert.equal(parsed.data.personal.email, 'omar.alfarsi@techmail.io');
  assert.equal(parsed.data.personal.phone, '+971 52 987 6543');
  assert.equal(parsed.data.personal.location, 'Dubai, UAE');
  assert.equal(parsed.data.personal.linkedin, 'linkedin.com/in/omar-alfarsi');
  assert.equal(parsed.data.personal.website, 'omaralfarsi.dev');

  // Two experience entries
  assert.equal(parsed.data.experience.length, 2);
  assert.equal(parsed.data.experience[0].jobTitle, 'Lead Software Engineer');
  assert.equal(parsed.data.experience[0].company, 'CloudScale Technologies');
  assert.equal(parsed.data.experience[0].startDate, '2022');
  assert.equal(parsed.data.experience[0].isCurrent, true);
  assert.equal(parsed.data.experience[0].achievements.length, 2);

  assert.equal(parsed.data.experience[1].jobTitle, 'Software Engineer');
  assert.equal(parsed.data.experience[1].company, 'Horizon Digital Labs');
  assert.equal(parsed.data.experience[1].startDate, '2018-06');
  assert.equal(parsed.data.experience[1].endDate, '2021-12');
  assert.equal(parsed.data.experience[1].isCurrent, false);

  // Education
  assert.equal(parsed.data.education.length, 1);
  assert.ok(parsed.data.education[0].degree.includes('Bachelor of Science'));
  assert.equal(
    parsed.data.education[0].institution,
    'American University of Sharjah'
  );

  // Skills
  assert.ok(parsed.data.skills.includes('TypeScript'));
  assert.ok(parsed.data.skills.includes('Kubernetes'));
  assert.equal(parsed.data.skills.length, 8);

  // Languages: English and Arabic
  assert.equal(parsed.data.languages.length, 2);
  assert.equal(parsed.data.languages[0].name, 'English');
  assert.equal(parsed.data.languages[0].proficiency, 'Fluent');
  assert.equal(parsed.data.languages[1].name, 'Arabic');
  assert.equal(parsed.data.languages[1].proficiency, 'Native');

  // Projects & Certifications
  assert.equal(parsed.data.projects.length, 1);
  assert.equal(parsed.data.certifications.length, 1);
  assert.equal(
    parsed.diagnostics.photoNotice,
    'Profile photo not imported. You can upload one manually.'
  );
});

test('PDF Extractor reads text-based PDF and rejects scanned/image-only PDF without fabricating data', async () => {
  // 1. Text-based PDF generated via jsPDF
  const textPdf = new jsPDF();
  textPdf.setFontSize(16);
  textPdf.text('Sara Al-Mansoor', 20, 20);
  textPdf.setFontSize(12);
  textPdf.text('Product Designer | sara@designstudio.ae | +971 55 111 2233', 20, 30);
  textPdf.text('Experience', 20, 45);
  textPdf.text('Senior Product Designer | Studio X | 2022 - Present', 20, 55);
  textPdf.text('- Designed design system components across web and mobile.', 20, 65);
  const textBuffer = textPdf.output('arraybuffer');

  const extractedTextPdf = await extractTextFromPdfBuffer(
    textBuffer,
    'Sara_Resume.pdf'
  );
  assert.equal(extractedTextPdf.success, true);
  assert.ok(extractedTextPdf.rawText.includes('Sara Al-Mansoor'));
  assert.ok(extractedTextPdf.rawText.includes('Senior Product Designer'));

  // 2. Image-only / Scanned PDF (contains a 1x1 PNG image and zero text)
  const scannedPdf = new jsPDF();
  const onePixelPng =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  scannedPdf.addImage(onePixelPng, 'PNG', 10, 10, 50, 50);
  const scannedBuffer = scannedPdf.output('arraybuffer');

  const extractedScanned = await extractTextFromPdfBuffer(
    scannedBuffer,
    'Scanned_Resume.pdf'
  );
  assert.equal(extractedScanned.success, false);
  assert.equal(extractedScanned.errorCode, 'NO_TEXT_LAYER');
  assert.ok(
    extractedScanned.errorMessage?.includes('NO_TEXT_LAYER') &&
      extractedScanned.errorMessage?.includes('scanned or image-only document')
  );
});

test('DOCX HTML parser and legacy .doc detector work accurately', async () => {
  const sampleHtml = `
    <h1>Nadia Hassan</h1>
    <p>Data Analyst | nadia.hassan@analytics.org | +44 7700 900123 | London, UK</p>
    <h2>Work Experience</h2>
    <p>Senior Data Analyst | FinMetrics Ltd | Jan 2022 - Present</p>
    <ul>
      <li>Built executive KPI dashboards in SQL and Looker.</li>
      <li>Automated weekly cohort retention pipelines.</li>
    </ul>
    <h2>Languages</h2>
    <p>English (Fluent), Arabic (Intermediate)</p>
  `;
  const htmlParsed = parseMammothHtmlToLines(sampleHtml);
  const resumeParsed = parseExtractedResume({
    lines: htmlParsed.lines,
    rawText: htmlParsed.lines.join('\n'),
    fileName: 'Nadia_Resume.docx',
    fileType: 'docx',
    hasComplexLayout: false,
    hasTables: htmlParsed.hasTables,
    extractedLinks: htmlParsed.extractedLinks,
    photoNotice: 'Profile photo not imported. You can upload one manually.',
  });

  assert.equal(resumeParsed.data.personal.fullName, 'Nadia Hassan');
  assert.equal(resumeParsed.data.experience.length, 1);
  assert.equal(resumeParsed.data.experience[0].isCurrent, true);
  assert.equal(resumeParsed.data.languages.length, 2);

  // Legacy OLE2 .doc binary header rejection
  const legacyDocBytes = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  const docRes = await extractTextFromDocxBuffer(
    legacyDocBytes.buffer,
    'legacy.doc'
  );
  assert.equal(docRes.success, false);
  assert.equal(docRes.errorCode, 'UNSUPPORTED_FORMAT');
});

test('Resume Merger preserves existing non-empty fields on merge and avoids duplicates', () => {
  const imported = structuredClone(SAMPLE_RESUME_DATA);
  imported.personal.fullName = 'Imported Candidate Name';
  imported.personal.website = 'new-imported-portfolio.io';
  imported.skills = ['Digital Marketing', 'SEO', 'Python', 'SQL'];
  imported.languages = [
    { id: 'l1', name: 'English', proficiency: 'Fluent' },
    { id: 'l2', name: 'French', proficiency: 'Intermediate' },
  ];

  const current = structuredClone(SAMPLE_RESUME_DATA);
  current.personal.website = ''; // empty in current -> should be filled from imported
  current.selectedTemplate = 'executive';
  current.accentColor = '#059669';

  const merged = applyMergeResume(current, imported, {
    overwritePersonal: false,
  });

  // Non-empty fullName in current ("Ayesha Khan") is preserved
  assert.equal(merged.personal.fullName, 'Ayesha Khan');
  // Empty website in current is populated from imported
  assert.equal(merged.personal.website, 'new-imported-portfolio.io');
  // Template & accent preserved
  assert.equal(merged.selectedTemplate, 'executive');
  assert.equal(merged.accentColor, '#059669');
  // Duplicate skills avoided, new skills added
  assert.ok(merged.skills.includes('Python'));
  assert.ok(merged.skills.includes('SQL'));
  assert.equal(
    merged.skills.filter((s) => s.toLowerCase() === 'seo').length,
    1
  );
  // Duplicate experience avoided
  assert.equal(merged.experience.length, 2);
  // French language added, English not duplicated
  assert.equal(merged.languages.length, 4);

  // Replace mode replaces fullName while keeping selectedTemplate
  const replaced = applyReplaceResume(current, imported);
  assert.equal(replaced.personal.fullName, 'Imported Candidate Name');
  assert.equal(replaced.selectedTemplate, 'executive');
});

test('All 24 professional, modern, and creative templates and 5 ready-to-use starters normalize and score 100% ATS readiness', () => {
  assert.equal(TEMPLATE_DEFINITIONS.length, 24);
  const categories = new Set(TEMPLATE_DEFINITIONS.map((t) => t.category));
  assert.deepEqual(
    Array.from(categories).sort(),
    ['creative', 'modern', 'professional']
  );
  for (const cat of ['professional', 'modern', 'creative'] as const) {
    assert.equal(
      TEMPLATE_DEFINITIONS.filter((t) => t.category === cat).length,
      8
    );
  }

  for (const tpl of TEMPLATE_DEFINITIONS) {
    const normalized = normalizeResumeData({
      ...SAMPLE_RESUME_DATA,
      selectedTemplate: tpl.id,
    });
    assert.equal(normalized.selectedTemplate, tpl.id);
    const ats = calculateATSScore(normalized);
    assert.equal(ats.totalScore, 100);
  }

  assert.equal(READY_TO_USE_STARTER_RESUMES.length, 5);
  for (const preset of READY_TO_USE_STARTER_RESUMES) {
    const normalized = normalizeResumeData(preset.data);
    assert.equal(normalized.selectedTemplate, preset.data.selectedTemplate);
    const ats = calculateATSScore(normalized);
    assert.equal(ats.totalScore, 100);
  }
});

test('ResumeStore supports custom links and reordering of experience, education, projects, and sections', () => {
  const store = useResumeStore.getState();
  store.loadStarterPreset('starter-finance-consultant'); // has 2 experiences, 2 educations

  // 1. Custom links
  store.addCustomLink('GitHub', 'github.com/elena-quant');
  store.addCustomLink('Portfolio', 'elenarostova.com/deals');
  let links = useResumeStore.getState().resume.personal.customLinks || [];
  assert.equal(links.length, 2);
  assert.equal(links[0].label, 'GitHub');
  assert.equal(links[0].url, 'github.com/elena-quant');

  store.updateCustomLink(links[0].id, { label: 'GitLab', url: 'gitlab.com/elena' });
  links = useResumeStore.getState().resume.personal.customLinks || [];
  assert.equal(links[0].label, 'GitLab');
  assert.equal(links[0].url, 'gitlab.com/elena');

  store.removeCustomLink(links[0].id);
  links = useResumeStore.getState().resume.personal.customLinks || [];
  assert.equal(links.length, 1);
  assert.equal(links[0].label, 'Portfolio');

  // 2. Reorder experience
  const expBefore = useResumeStore.getState().resume.experience.map((e) => e.id);
  assert.equal(expBefore.length, 2);
  store.reorderExperience(0, 1);
  const expAfter = useResumeStore.getState().resume.experience.map((e) => e.id);
  assert.deepEqual(expAfter, [expBefore[1], expBefore[0]]);

  // 3. Reorder education
  const eduBefore = useResumeStore.getState().resume.education.map((e) => e.id);
  assert.equal(eduBefore.length, 2);
  store.reorderEducation(0, 1);
  const eduAfter = useResumeStore.getState().resume.education.map((e) => e.id);
  assert.deepEqual(eduAfter, [eduBefore[1], eduBefore[0]]);

  // 4. Reorder projects
  store.loadStarterPreset('starter-software-engineer'); // has 2 projects
  const projBefore = useResumeStore.getState().resume.projects.map((p) => p.id);
  assert.equal(projBefore.length, 2);
  store.reorderProjects(0, 1);
  const projAfter = useResumeStore.getState().resume.projects.map((p) => p.id);
  assert.deepEqual(projAfter, [projBefore[1], projBefore[0]]);

  // 5. Reorder sections
  store.reorderSections(0, 2); // ['experience', 'education', 'projects'] -> ['education', 'projects', 'experience']
  assert.deepEqual(useResumeStore.getState().resume.sectionOrder, [
    'education',
    'projects',
    'experience',
  ]);
});

test('Markdown and Plain Text extractors parse headings, links, custom social links, tables, and bullets accurately', () => {
  const mdContent = `# Maya Lin
**Staff Frontend Architect**
maya.lin@cloudmail.dev | +1 415 555 0199 | San Francisco, CA
[LinkedIn](https://linkedin.com/in/mayalin) | [GitHub](https://github.com/mayalin) | [Portfolio](https://mayalin.design)

## Summary
Frontend architect with **9+ years** of experience leading design systems and React performance initiatives.

## Work Experience
### Principal UI Engineer | Vercel Labs | 2022 - Present
- Built zero-runtime design token compiler used across 40+ apps.
- Reduced client hydration bundle by 34%.

## Education
- Master of Science in Human-Computer Interaction | Stanford University | 2014 - 2016

## Skills
| Core | Tools |
| --- | --- |
| TypeScript | React |
| GraphQL | Figma |

## Languages
- English (Native)
- Mandarin (Fluent)
`;

  const mdExtracted = extractTextFromMarkdownContent(mdContent, 'Maya_Lin.md');
  assert.equal(mdExtracted.success, true);
  assert.equal(mdExtracted.fileType, 'md');
  assert.equal(mdExtracted.hasTables, true);

  const mdParsed = parseExtractedResume(mdExtracted);
  assert.equal(mdParsed.data.personal.fullName, 'Maya Lin');
  assert.equal(mdParsed.data.personal.jobTitle, 'Staff Frontend Architect');
  assert.equal(mdParsed.data.personal.email, 'maya.lin@cloudmail.dev');
  assert.equal(mdParsed.data.personal.linkedin, 'linkedin.com/in/mayalin');
  assert.equal(mdParsed.data.personal.website, 'mayalin.design');
  assert.ok(
    (mdParsed.data.personal.customLinks || []).some(
      (l) => l.label === 'GitHub' && l.url === 'github.com/mayalin'
    )
  );
  assert.equal(mdParsed.data.experience.length, 1);
  assert.equal(mdParsed.data.experience[0].isCurrent, true);
  assert.equal(mdParsed.data.skills.length, 4);
  assert.equal(mdParsed.data.languages.length, 2);

  // Plain Text resume with a CONTACT block after Experience
  const txtContent = `Daniel Brooks
DevOps Lead

PROFESSIONAL SUMMARY
Cloud reliability engineer automating multi-region AWS and Kubernetes clusters.

EXPERIENCE
Senior SRE | Orbit Systems | 2021 - Present
* Cut incident recovery MTTR by 42% via automated runbooks.

CONTACT
Email: daniel.brooks@srehub.io
Phone: +44 7700 900888
City: London, UK
GitHub: https://github.com/dbrooks
`;
  const txtExtracted = extractTextFromPlainTextContent(txtContent, 'Daniel.txt');
  assert.equal(txtExtracted.success, true);
  assert.equal(txtExtracted.fileType, 'txt');

  const txtParsed = parseExtractedResume(txtExtracted);
  assert.equal(txtParsed.data.personal.fullName, 'Daniel Brooks');
  assert.equal(txtParsed.data.personal.email, 'daniel.brooks@srehub.io');
  assert.equal(txtParsed.data.personal.location, 'London, UK');
  assert.ok(
    (txtParsed.data.personal.customLinks || []).some((l) =>
      l.url.includes('github.com/dbrooks')
    )
  );

  // Reject binary PDF signature masquerading as .txt
  const fakeTxtBytes = new TextEncoder().encode('%PDF-1.7\n...');
  const fakeRes = extractTextFromTextOrMarkdownBuffer(
    fakeTxtBytes.buffer,
    'renamed.txt',
    'txt'
  );
  assert.equal(fakeRes.success, false);
  assert.equal(fakeRes.errorCode, 'CORRUPTED_FILE');
});

test('reconstructOcrPageLines separates two-column OCR bounding boxes without mixing columns', () => {
  // Simulate 2x scale A4 canvas (1588 x 2246): left sidebar x=40..420, right main x=540..1450
  const words = [
    // Left column top
    { text: 'Ayesha', bbox: { x0: 50, y0: 100, x1: 160, y1: 130 }, confidence: 96 },
    { text: 'Khan', bbox: { x0: 170, y0: 100, x1: 250, y1: 130 }, confidence: 96 },
    { text: 'CONTACT', bbox: { x0: 50, y0: 190, x1: 160, y1: 212 }, confidence: 94 },
    { text: 'Dubai,', bbox: { x0: 50, y0: 230, x1: 120, y1: 250 }, confidence: 95 },
    { text: 'UAE', bbox: { x0: 128, y0: 230, x1: 180, y1: 250 }, confidence: 95 },
    { text: 'CORE', bbox: { x0: 50, y0: 300, x1: 115, y1: 322 }, confidence: 95 },
    { text: 'SKILLS', bbox: { x0: 125, y0: 300, x1: 210, y1: 322 }, confidence: 95 },
    { text: 'SEO', bbox: { x0: 50, y0: 340, x1: 100, y1: 360 }, confidence: 95 },
    { text: 'Google', bbox: { x0: 50, y0: 375, x1: 130, y1: 395 }, confidence: 95 },
    { text: 'Ads', bbox: { x0: 138, y0: 375, x1: 185, y1: 395 }, confidence: 95 },
    // Right column at overlapping Y coordinates!
    { text: 'PROFESSIONAL', bbox: { x0: 560, y0: 100, x1: 760, y1: 125 }, confidence: 95 },
    { text: 'SUMMARY', bbox: { x0: 770, y0: 100, x1: 900, y1: 125 }, confidence: 95 },
    { text: 'Digital', bbox: { x0: 560, y0: 145, x1: 640, y1: 168 }, confidence: 95 },
    { text: 'marketing', bbox: { x0: 650, y0: 145, x1: 770, y1: 168 }, confidence: 95 },
    { text: 'leader.', bbox: { x0: 780, y0: 145, x1: 860, y1: 168 }, confidence: 95 },
    { text: 'WORK', bbox: { x0: 560, y0: 230, x1: 640, y1: 252 }, confidence: 95 },
    { text: 'EXPERIENCE', bbox: { x0: 650, y0: 230, x1: 810, y1: 252 }, confidence: 95 },
    { text: 'Marketing', bbox: { x0: 560, y0: 270, x1: 690, y1: 292 }, confidence: 95 },
    { text: 'Manager', bbox: { x0: 700, y0: 270, x1: 810, y1: 292 }, confidence: 95 },
    { text: 'Acme', bbox: { x0: 560, y0: 310, x1: 630, y1: 330 }, confidence: 95 },
    { text: '2022', bbox: { x0: 650, y0: 310, x1: 710, y1: 330 }, confidence: 95 },
    { text: '-', bbox: { x0: 715, y0: 310, x1: 725, y1: 330 }, confidence: 95 },
    { text: 'Present', bbox: { x0: 730, y0: 310, x1: 820, y1: 330 }, confidence: 95 },
  ];

  const { lines, isMultiColumn } = reconstructOcrPageLines(words, 1588, 2246, 2);
  assert.equal(isMultiColumn, true);
  // Left column line must NOT have PROFESSIONAL SUMMARY concatenated onto Ayesha Khan
  assert.equal(lines[0], 'Ayesha Khan');
  assert.ok(lines.includes('PROFESSIONAL SUMMARY'));
  assert.ok(lines.includes('WORK EXPERIENCE'));
});

test('Color palette utility exposes 12 presets, custom hex normalization, and accessible contrast', () => {
  assert.equal(ACCENT_COLORS.length, 12);
  assert.equal(normalizeHexColor('f60'), '#FF6600');
  assert.equal(normalizeHexColor('invalid', '#4F46E5'), '#4F46E5');

  // Bright yellow background gets dark slate foreground text and readable white-paper textHex
  const yellowPalette = deriveAccentPalette('#FACC15', ACCENT_COLORS);
  assert.equal(yellowPalette.onAccentText, '#0F172A');
  assert.equal(getContrastTextColor('#FACC15'), '#0F172A');
  assert.ok(getContrastRatio(yellowPalette.textHex, '#FFFFFF') >= 4.2);
  assert.ok(getContrastRatio(ensureReadableOnWhite('#22D3EE'), '#FFFFFF') >= 4.2);

  // Store accepts and normalizes custom hex colors
  const store = useResumeStore.getState();
  store.setAccentColor('#f60');
  assert.equal(useResumeStore.getState().resume.accentColor, '#FF6600');
});

test('Parser maps comma-separated roles/degrees, compound headings, spaced emails, and populates ResumeStore', () => {
  const mdInput = `# Priya Nair
Principal Product Designer
priya . nair @ studio.io | +1 650 555 0144 | San Francisco, CA

## Summary / Objective
Design systems leader with 8 years of SaaS UX and product architecture experience.

## Experience
Senior Product Designer, Linearity Labs | 2022 - Present
- Scaled core Figma component library to 140+ reusable tokens.

## Education
Master of Science in Design, Stanford University | 2016 - 2018

## Skills & Competencies
Languages & Frameworks (Web): Figma, TypeScript, React, Design Systems
`;
  const extracted = extractTextFromMarkdownContent(mdInput, 'Priya_Nair.md');
  assert.equal(extracted.success, true);

  const parsed = parseExtractedResume(extracted);
  assert.equal(parsed.data.personal.email, 'priya.nair@studio.io');
  assert.equal(parsed.data.experience.length, 1);
  assert.equal(parsed.data.experience[0].jobTitle, 'Senior Product Designer');
  assert.equal(parsed.data.experience[0].company, 'Linearity Labs');
  assert.equal(parsed.data.experience[0].isCurrent, true);
  assert.equal(parsed.data.education.length, 1);
  assert.equal(parsed.data.education[0].degree, 'Master of Science in Design');
  assert.equal(parsed.data.education[0].institution, 'Stanford University');
  assert.ok(parsed.data.skills.includes('Figma'));
  assert.ok(parsed.data.skills.includes('Design Systems'));

  // Apply to store via importResumeData and verify store fields populate
  useResumeStore.getState().importResumeData(parsed.data, 'replace');
  const current = useResumeStore.getState().resume;
  assert.equal(current.personal.fullName, 'Priya Nair');
  assert.equal(current.personal.email, 'priya.nair@studio.io');
  assert.equal(current.experience[0].company, 'Linearity Labs');
  assert.equal(current.education[0].institution, 'Stanford University');
});

test('getNormalizedSectionOrder normalizes partial or reordered sections and Executive palette honors custom colors', () => {
  assert.deepEqual(getNormalizedSectionOrder(['projects', 'experience']), [
    'projects',
    'experience',
    'education',
  ]);
  assert.deepEqual(getNormalizedSectionOrder(undefined), [
    'experience',
    'education',
    'projects',
  ]);

  const palette = deriveAccentPalette('#FF4F17', ACCENT_COLORS);
  assert.equal(palette.hex, '#FF4F17');
  assert.ok(palette.sidebarBg.startsWith('#'));
  assert.ok(palette.borderHex.startsWith('#'));
  assert.ok(getContrastRatio(palette.textHex, '#FFFFFF') >= 4.2);
});

test('2-column PDF columnSegments prevent left sidebar Certifications from bleeding into right column Summary and Experience', () => {
  // Simulate 612pt wide PDF where Left sidebar (x=30..170) ends with Certifications
  // and Right main column (x=220..560) contains Summary + Experience
  const pdfItems = [
    // Full-width top header
    { str: 'Zara Siddiqui', x: 30, y: 760, width: 320, height: 18 },
    { str: 'Principal Cloud Architect', x: 30, y: 740, width: 340, height: 12 },
    // Left sidebar
    { str: 'CONTACT', x: 30, y: 700, width: 80, height: 10 },
    { str: 'zara@cloudarch.dev', x: 30, y: 685, width: 110, height: 9 },
    { str: '+1 206 555 0182', x: 30, y: 670, width: 95, height: 9 },
    { str: 'SKILLS', x: 30, y: 640, width: 60, height: 10 },
    { str: 'Kubernetes, Terraform, AWS', x: 30, y: 625, width: 130, height: 9 },
    { str: 'CERTIFICATIONS', x: 30, y: 595, width: 95, height: 10 },
    { str: 'AWS Solutions Architect Pro', x: 30, y: 580, width: 135, height: 9 },
    // Right column starting with Executive Profile + Work Experience
    { str: 'EXECUTIVE PROFILE', x: 220, y: 700, width: 130, height: 11 },
    {
      str: 'Enterprise infrastructure architect delivering resilient multi-region systems.',
      x: 220,
      y: 682,
      width: 320,
      height: 10,
    },
    { str: 'EXPERIENCE', x: 220, y: 645, width: 90, height: 11 },
    { str: 'Principal Architect | Nimbus Cloud Inc.', x: 220, y: 625, width: 240, height: 10 },
    { str: '2021 - Present', x: 480, y: 625, width: 80, height: 10 },
    { str: '• Designed active-active failover across 5 AWS regions.', x: 220, y: 608, width: 290, height: 10 },
  ];

  const colExtract = extractPageLinesAvoidingColumnMix(pdfItems, 612);
  assert.equal(colExtract.isMultiColumn, true);
  assert.ok(colExtract.segment);

  const parsed = parseExtractedResume({
    lines: colExtract.lines,
    rawText: colExtract.lines.join('\n'),
    fileName: 'Zara_TwoCol.pdf',
    fileType: 'pdf',
    hasComplexLayout: true,
    hasTables: false,
    extractedLinks: [],
    photoNotice: 'Profile photo not imported. You can upload one manually.',
    columnSegments: [colExtract.segment!],
  });

  assert.equal(parsed.data.personal.fullName, 'Zara Siddiqui');
  assert.equal(parsed.data.personal.email, 'zara@cloudarch.dev');
  assert.equal(parsed.data.certifications.length, 1);
  assert.ok(parsed.data.summary.includes('Enterprise infrastructure architect'));
  assert.equal(parsed.data.experience.length, 1);
  assert.equal(parsed.data.experience[0].company, 'Nimbus Cloud Inc.');
});

test('DOCX ZIP extractor captures Word headers, floating text boxes (<w:txbxContent>), 2-col layout tables, and .rels hyperlinks', async () => {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  zip.file(
    'word/_rels/document.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdHeader1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rIdLink1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://linkedin.com/in/hassan-razak" TargetMode="External"/>
  <Relationship Id="rIdLink2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://github.com/hassanrazak" TargetMode="External"/>
</Relationships>`
  );

  // Candidate name & contact inside Word header (Mammoth skips this, JSZip captures it!)
  zip.file(
    'word/header1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p><w:r><w:t>Hassan Razak</w:t></w:r></w:p>
  <w:p><w:r><w:t>Staff Security Engineer | hassan@secmail.io | +1 415 890 4411 | Seattle, WA</w:t></w:r></w:p>
</w:hdr>`
  );

  // Word document with a floating text box inside mc:AlternateContent/mc:Fallback + body experience table
  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">
  <w:body>
    <w:tbl>
      <w:tr>
        <w:tc>
          <w:p><w:r><w:t>SKILLS</w:t></w:r></w:p>
          <w:p><w:r><w:t>Go, Rust, Kubernetes, Threat Modeling</w:t></w:r></w:p>
        </w:tc>
        <w:tc>
          <w:p><w:r><w:t>WORK EXPERIENCE</w:t></w:r></w:p>
          <w:p><w:r><w:t>Lead Security Engineer @ ShieldOps | 2021 - Present</w:t></w:r></w:p>
          <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Hardened Kubernetes ingress across 120 production clusters.</w:t></w:r></w:p>
        </w:tc>
      </w:tr>
    </w:tbl>
    <mc:AlternateContent>
      <mc:Choice>
        <w:txbxContent>
          <w:p><w:r><w:t>CERTIFICATIONS</w:t></w:r></w:p>
          <w:p><w:r><w:t>CISSP | ISC2 | 2022</w:t></w:r></w:p>
        </w:txbxContent>
      </mc:Choice>
      <mc:Fallback>
        <w:txbxContent>
          <w:p><w:r><w:t>CERTIFICATIONS</w:t></w:r></w:p>
          <w:p><w:r><w:t>CISSP | ISC2 | 2022</w:t></w:r></w:p>
        </w:txbxContent>
      </mc:Fallback>
    </mc:AlternateContent>
  </w:body>
</w:document>`
  );

  const docxBuffer = await zip.generateAsync({ type: 'arraybuffer' });
  const extracted = await extractTextFromDocxBuffer(docxBuffer, 'Hassan_Razak.docx');
  assert.equal(extracted.success, true);
  assert.equal(extracted.hasComplexLayout, true);
  assert.ok(extracted.lines.some((l) => l.includes('Hassan Razak')));
  assert.ok(extracted.extractedLinks.includes('https://linkedin.com/in/hassan-razak'));
  assert.ok(extracted.extractedLinks.includes('https://github.com/hassanrazak'));

  const parsed = parseExtractedResume(extracted);
  assert.equal(parsed.data.personal.fullName, 'Hassan Razak');
  assert.equal(parsed.data.personal.email, 'hassan@secmail.io');
  assert.equal(parsed.data.personal.linkedin, 'linkedin.com/in/hassan-razak');
  assert.ok(
    (parsed.data.personal.customLinks || []).some(
      (c) => c.url === 'github.com/hassanrazak'
    )
  );
  assert.equal(parsed.data.experience.length, 1);
  assert.equal(parsed.data.experience[0].jobTitle, 'Lead Security Engineer');
  assert.equal(parsed.data.experience[0].company, 'ShieldOps');
  assert.equal(parsed.data.skills.length, 4);
  assert.equal(parsed.data.certifications.length, 1);
  assert.equal(parsed.data.certifications[0].name, 'CISSP');
});

test('Parser handles spaced/numbered headings, inline headings, wrapped bullets, Company-first & Institution-first layouts, and combined metadata sections', () => {
  assert.equal(detectSectionHeading('W O R K   E X P E R I E N C E'), 'experience');
  assert.equal(detectSectionHeading('01 // EXPERIENCE'), 'experience');

  const lines = [
    'Tariq Al-Sayed',
    'tariq@devworks.io',
    'Summary: Distributed systems engineer with 7 years building low-latency data pipelines.',
    'W O R K   E X P E R I E N C E',
    'Stripe',
    'Senior Backend Engineer | San Francisco, CA | Jan 2022 - Present',
    '• Designed real-time ledger reconciliation jobs handling 40M daily events',
    'across multi-region Kafka clusters with zero data loss.',
    'Stripe Labs — Staff Platform Lead @ Horizon Fintech | 2019 - 2021',
    '• Built automated developer tooling.',
    'Education',
    'ETH Zurich',
    'M.Sc. in Computer Science | 2015 - 2017',
    'GPA: 3.9/4.0, Summa Cum Laude',
    'Skills, Credentials & Languages',
    'Core Competencies: Go, TypeScript, PostgreSQL, Kafka',
    'Languages: English (Fluent), German (Intermediate)',
    'Credentials: AWS Certified DevOps Engineer | AWS | 2023',
    'Projects',
    'StreamPulse [Go, Apache Kafka]',
    'High-throughput telemetry router supporting dynamic backpressure.',
    '+44 7700 900777',
  ];

  const parsed = parseExtractedResume({
    lines,
    rawText: lines.join('\n'),
    fileName: 'Tariq.txt',
    fileType: 'txt',
    hasComplexLayout: false,
    hasTables: false,
    extractedLinks: [],
    photoNotice: 'Profile photo not imported. You can upload one manually.',
  });

  // Phone scanned even at bottom of file
  assert.equal(parsed.data.personal.phone, '+44 7700 900777');
  assert.ok(parsed.data.summary.includes('Distributed systems engineer'));

  // Experience 1: Company-first "Stripe" + Role + wrapped lowercase bullet continuation
  assert.equal(parsed.data.experience.length, 2);
  assert.equal(parsed.data.experience[0].jobTitle, 'Senior Backend Engineer');
  assert.equal(parsed.data.experience[0].company, 'Stripe');
  assert.equal(parsed.data.experience[0].location, 'San Francisco, CA');
  assert.equal(parsed.data.experience[0].achievements.length, 1);
  assert.ok(
    parsed.data.experience[0].achievements[0].includes(
      'across multi-region Kafka clusters with zero data loss.'
    )
  );
  assert.equal(parsed.diagnostics.unmappedLines.length, 0);

  // Education: Institution-first + GPA kept out of institution/degree into description
  assert.equal(parsed.data.education.length, 1);
  assert.equal(parsed.data.education[0].degree, 'M.Sc. in Computer Science');
  assert.equal(parsed.data.education[0].institution, 'ETH Zurich');
  assert.ok(parsed.data.education[0].description.includes('GPA: 3.9/4.0'));

  // Combined metadata routed cleanly
  assert.ok(parsed.data.skills.includes('Kafka'));
  assert.equal(parsed.data.languages.length, 2);
  assert.equal(parsed.data.certifications.length, 1);
  assert.equal(parsed.data.projects[0].title, 'StreamPulse');
  assert.equal(parsed.data.projects[0].technologies, 'Go, Apache Kafka');
});

test('PDF page slicing preserves atomic blocks and adds top breathing padding on continuation pages', () => {
  const singlePage = computePageSlicesFromBounds(
    [{ top: 40, bottom: 300, height: 260 }],
    1100,
    1123
  );
  assert.equal(singlePage.length, 1);
  assert.equal(singlePage[0].topPx, 0);
  assert.equal(singlePage[0].destOffsetYPx, 0);

  const multiPage = computePageSlicesFromBounds(
    [
      { top: 40, bottom: 260, height: 220 },
      { top: 280, bottom: 1020, height: 740 },
      { top: 1040, bottom: 1280, height: 240 },
      { top: 1300, bottom: 1620, height: 320 },
    ],
    1700,
    1123
  );
  assert.equal(multiPage.length, 2);
  assert.equal(multiPage[0].topPx, 0);
  assert.equal(multiPage[0].destOffsetYPx, 0);
  assert.ok(multiPage[1].topPx <= 1040);
  assert.equal(multiPage[1].destOffsetYPx, 24);
});

test('normalizePdfTextEncoding folds Latin-Extended letters and currency symbols safely', () => {
  const normalized = normalizePdfTextEncoding('Łukasz Šimon • €95k / ₹18L — Café');
  assert.ok(normalized.includes('Lukasz Simon'));
  assert.ok(normalized.includes('EUR 95k'));
  assert.ok(normalized.includes('INR 18L'));
  assert.ok(normalized.includes('Café'));
});

test('normalizeContactHref produces safe mailto/tel/https hrefs and blocks unsafe schemes', () => {
  assert.equal(
    normalizeContactHref({ key: 'email', kind: 'email', value: 'ayesha@studio.io' }),
    'mailto:ayesha@studio.io'
  );
  assert.equal(
    normalizeContactHref({ key: 'li', kind: 'linkedin', value: 'linkedin.com/in/ayesha' }),
    'https://linkedin.com/in/ayesha'
  );
  assert.equal(
    normalizeContactHref({ key: 'bad', kind: 'website', value: 'javascript:alert(1)' }),
    null
  );
  assert.equal(
    normalizeContactHref({ key: 'loc', kind: 'location', value: 'Dubai, UAE' }),
    null
  );
});

test('setTemplate preserves photoSettings.visible when cycling through Minimal template', () => {
  const store = useResumeStore.getState();
  store.loadSampleResume();
  store.updatePersonal({ photo: 'data:image/jpeg;base64,fake' });
  store.updatePhotoSettings({ visible: true });

  store.setTemplate('modern');
  assert.equal(useResumeStore.getState().resume.photoSettings.visible, true);

  store.setTemplate('minimal');
  assert.equal(useResumeStore.getState().resume.selectedTemplate, 'minimal');
  assert.equal(useResumeStore.getState().resume.photoSettings.visible, true);

  store.setTemplate('nordic');
  assert.equal(useResumeStore.getState().resume.photoSettings.visible, true);

  store.loadSampleResume();
});

test('updateEducation allows valid YYYY-MM startDate with year-only same-year endDate', () => {
  const store = useResumeStore.getState();
  store.loadSampleResume();
  const eduId = store.resume.education[0].id;

  store.updateEducation(eduId, { startDate: '2022-01', endDate: '2022' });
  assert.equal(useResumeStore.getState().resume.education[0].endDate, '2022');

  store.updateEducation(eduId, { startDate: '2022-06', endDate: '2021-12' });
  assert.equal(useResumeStore.getState().resume.education[0].endDate, '2022-06');

  store.loadSampleResume();
});

test('createAutosaveController debounces rapid edits, flushes on demand, and reports storage errors', async () => {
  let saveCalls = 0;
  let lastStatus = '';
  let shouldFail = false;

  const controller = createAutosaveController({
    debounceMs: 35,
    intervalMs: 5000,
    persist: () => {
      saveCalls += 1;
      if (shouldFail) {
        return { ok: false, error: 'Quota exceeded' };
      }
      return { ok: true };
    },
    onStatusChange: (status) => {
      lastStatus = status;
    },
  });

  controller.schedule(SAMPLE_RESUME_DATA);
  controller.schedule(SAMPLE_RESUME_DATA);
  assert.equal(controller.isDirty(), true);
  assert.equal(lastStatus, 'saving');
  assert.equal(saveCalls, 0);

  await new Promise((r) => setTimeout(r, 60));
  assert.equal(saveCalls, 1);
  assert.equal(controller.isDirty(), false);
  assert.equal(lastStatus, 'saved');

  shouldFail = true;
  controller.schedule(SAMPLE_RESUME_DATA);
  const flushResult = controller.flush();
  assert.equal(flushResult, false);
  assert.equal(lastStatus, 'error');
  assert.equal(controller.isDirty(), true);
  controller.dispose();
});

test('PDF export invisible text overlay + link metadata remain parseable by pdfjs-dist', async () => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('Elena Rostova', 18, 22, { renderingMode: 'invisible' });
  doc.text('Engagement Manager', 18, 30, { renderingMode: 'invisible' });
  doc.text('elena@rostova.io', 18, 38, { renderingMode: 'invisible' });
  doc.link(18, 34, 40, 6, { url: 'mailto:elena@rostova.io' });

  const buffer = doc.output('arraybuffer');
  const extracted = await extractTextFromPdfBuffer(buffer, 'Elena_Rostova_Resume.pdf');

  assert.equal(extracted.success, true);
  assert.ok(extracted.rawText.includes('Elena Rostova'));
  assert.ok(extracted.rawText.includes('Engagement Manager'));
  assert.ok(extracted.extractedLinks.includes('mailto:elena@rostova.io'));
});

