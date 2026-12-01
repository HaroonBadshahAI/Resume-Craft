import test from 'node:test';
import assert from 'node:assert/strict';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import {
  extractInlineDateOrUnparseable,
  normalizeDateRange,
} from './date-normalizer';
import {
  extractPageLinesAvoidingColumnMix,
  extractTextFromPdfBuffer,
  PositionedTextItem,
  reconstructOcrPageLines,
} from './pdf-extractor';
import {
  extractTextFromDocxBuffer,
  parseMammothHtmlToLines,
} from './docx-extractor';
import { extractTextFromPlainTextContent } from './text-extractor';
import { parseExtractedResume } from './resume-parser';

/**
 * Annotated Failure & Regression Corpus (22 scenarios covering Phase 0–4 acceptance criteria)
 */

test('Date rules normalize "since January 2023", "Sept 2019", "09/2016 - 05/2020", "2014 – 2018", and "March 2022 to Present"', () => {
  const sinceJan = normalizeDateRange('since January 2023');
  assert.equal(sinceJan.startDate, '2023-01');
  assert.equal(sinceJan.endDate, '');
  assert.equal(sinceJan.isCurrent, true);
  assert.equal(sinceJan.isInvalidRange, false);

  const slashRange = normalizeDateRange('09/2016 - Sept 2019');
  assert.equal(slashRange.startDate, '2016-09');
  assert.equal(slashRange.endDate, '2019-09');
  assert.equal(slashRange.isCurrent, false);

  const yearDash = normalizeDateRange('2014 – 2018');
  assert.equal(yearDash.startDate, '2014');
  assert.equal(yearDash.endDate, '2018');

  const monzoRange = normalizeDateRange('March 2022 to Present');
  assert.equal(monzoRange.startDate, '2022-03');
  assert.equal(monzoRange.endDate, '');
  assert.equal(monzoRange.isCurrent, true);
});

test('Date rules mark unparseable date strings as DATE_UNPARSEABLE and preserve raw text instead of silent blanking', () => {
  const unparseableCases = [
    'Monzo | Staff Engineer | Early 2020 - Present',
    'Acme Corp | Senior Engineer | Q3 2021 – Q4 2023',
    'Beta Labs | Engineer | J@n 2022 - Pr3sent',
    'Gamma Tech | Analyst | Februray 2021 - 2023',
    'Delta Co | Lead | 14/2020 - 05/2022',
  ];

  for (const line of unparseableCases) {
    const res = extractInlineDateOrUnparseable(line);
    assert.ok(res, `Expected date extraction match on: ${line}`);
    assert.equal(
      res.status,
      'DATE_UNPARSEABLE',
      `Expected DATE_UNPARSEABLE on: ${line}`
    );
    assert.equal(res.errorCode, 'DATE_UNPARSEABLE');
    assert.ok(res.matchedText.length > 0);
    assert.ok(res.dateInfo.rawDateText);
  }
});

test('Experience parser splits "Monzo, Staff Engineer, March 2022 to Present" and "Monzo, Staff Engineer, since January 2023" cleanly', () => {
  const lines = [
    'Amira Patel',
    'Staff Platform Engineer',
    'amira.patel@monzo-eng.io | London, UK',
    'About',
    'Backend & reliability engineer focused on resilient payment ledgers.',
    'Work Experience',
    'Monzo, Staff Engineer, March 2022 to Present',
    '• Led core banking settlement migration across multi-region clusters.',
    'Stripe, Senior Engineer, 09/2016 - Sept 2019',
    '• Built idempotent payout retry pipelines.',
    'Acme Fintech, Software Engineer, since January 2023',
    '• Designed telemetry metrics layer.',
  ];

  const parsed = parseExtractedResume({
    lines,
    rawText: lines.join('\n'),
    fileName: 'Amira_Patel.txt',
    fileType: 'txt',
    hasComplexLayout: false,
    hasTables: false,
    extractedLinks: [],
    photoNotice: 'Profile photo not imported.',
  });

  assert.equal(parsed.isResume, true);
  assert.ok(parsed.data.summary.includes('resilient payment ledgers'));
  assert.equal(parsed.data.experience.length, 3);

  assert.equal(parsed.data.experience[0].company, 'Monzo');
  assert.equal(parsed.data.experience[0].jobTitle, 'Staff Engineer');
  assert.equal(parsed.data.experience[0].startDate, '2022-03');
  assert.equal(parsed.data.experience[0].isCurrent, true);

  assert.equal(parsed.data.experience[1].company, 'Stripe');
  assert.equal(parsed.data.experience[1].jobTitle, 'Senior Engineer');
  assert.equal(parsed.data.experience[1].startDate, '2016-09');
  assert.equal(parsed.data.experience[1].endDate, '2019-09');

  assert.equal(parsed.data.experience[2].company, 'Acme Fintech');
  assert.equal(parsed.data.experience[2].jobTitle, 'Software Engineer');
  assert.equal(parsed.data.experience[2].startDate, '2023-01');
  assert.equal(parsed.data.experience[2].isCurrent, true);

  // Verify provenance attached per experience
  const exp0Prov = parsed.diagnostics.experienceProvenance[parsed.data.experience[0].id];
  assert.ok(exp0Prov);
  assert.equal(exp0Prov.provenance.pageNumber, 1);
  assert.ok(exp0Prov.provenance.lineIndices.length >= 2);
});

test('Parser distinguishes SECTION_NOT_FOUND vs UNPARSEABLE vs PARSED and preserves DATE_UNPARSEABLE roles', () => {
  // 1. Missing Education & Summary -> SECTION_NOT_FOUND; role with unparseable date preserved with DATE_UNPARSEABLE
  const missingEduText = `Kieran Brooks
kieran@ops.dev | +1 415 555 0102
Experience
Cloud Lead | Nimbus Corp | Early 2020 - Present
• Migrated 50 services to Kubernetes.
Skills
Go, Kubernetes, Terraform`;

  const extracted = extractTextFromPlainTextContent(missingEduText, 'Kieran.txt');
  const parsed = parseExtractedResume(extracted);

  assert.equal(parsed.isResume, true);
  assert.equal(parsed.diagnostics.sectionStatuses.education.status, 'SECTION_NOT_FOUND');
  assert.equal(parsed.diagnostics.sectionStatuses.education.code, 'SECTION_NOT_FOUND');
  assert.equal(parsed.diagnostics.sectionStatuses.summary.status, 'SECTION_NOT_FOUND');
  assert.equal(parsed.data.experience.length, 1);
  assert.equal(parsed.data.experience[0].company, 'Nimbus Corp');
  assert.equal(parsed.data.experience[0].jobTitle, 'Cloud Lead');

  const expMeta = parsed.diagnostics.experienceProvenance[parsed.data.experience[0].id];
  assert.equal(expMeta.dateInfo.status, 'DATE_UNPARSEABLE');
  assert.equal(expMeta.dateInfo.errorCode, 'DATE_UNPARSEABLE');
  assert.equal(expMeta.dateInfo.rawDateText, 'Early 2020 - Present');
  assert.ok(parsed.diagnostics.dateIssues.some((d) => d.errorCode === 'DATE_UNPARSEABLE'));

  // 2. Present Education heading with only a divider (no content) -> SECTION_NOT_FOUND; unreadable content -> UNPARSEABLE
  const emptyEduWithDividerText = `Kieran Brooks
kieran@ops.dev
Experience
Cloud Lead | Nimbus Corp | 2021 - Present
• Scaled cluster uptime.
Education
----
Skills
Go, Linux`;
  const parsedEmptyEduDivider = parseExtractedResume(
    extractTextFromPlainTextContent(emptyEduWithDividerText, 'EmptyEduDivider.txt')
  );
  assert.equal(
    parsedEmptyEduDivider.diagnostics.sectionStatuses.education.status,
    'SECTION_NOT_FOUND' // pure "----" divider stripped by text extractor
  );

  const garbledEduLines = [
    'Kieran Brooks',
    'kieran@ops.dev',
    'Experience',
    'Cloud Lead | Nimbus Corp | 2021 - Present',
    'Education',
    '   ',
    '•',
  ];
  const parsedGarbled = parseExtractedResume({
    lines: garbledEduLines,
    rawText: garbledEduLines.join('\n'),
    fileName: 'GarbledEdu.txt',
    fileType: 'txt',
    hasComplexLayout: false,
    hasTables: false,
    extractedLinks: [],
    photoNotice: 'None',
  });
  assert.equal(
    parsedGarbled.diagnostics.sectionStatuses.education.status,
    'UNPARSEABLE'
  );
  assert.equal(
    parsedGarbled.diagnostics.sectionStatuses.education.code,
    'UNPARSEABLE'
  );
});

test('Non-resume documents (Invoice, Bank Statement, Prose Article) return explicit NOT_A_RESUME error instead of empty resume', () => {
  const invoiceText = `INVOICE #INV-2025-8841
Invoice Date: 2025-02-01
Due Date: 2025-03-01
Bill To: Acme Global Ltd
Billing Email: billing@acmeglobal.com
Qty | Description | Unit Price
10 | Cloud Hosting Tier | $250.00
Subtotal: $2,500.00
Tax ID: US-994122
Amount Due: $2,750.00`;

  const parsedInvoice = parseExtractedResume(
    extractTextFromPlainTextContent(invoiceText, 'Invoice_8841.txt')
  );
  assert.equal(parsedInvoice.isResume, false);
  assert.equal(parsedInvoice.failureCode, 'NOT_A_RESUME');
  assert.equal(parsedInvoice.diagnostics.failureCode, 'NOT_A_RESUME');

  const bankStatementText = `Account Statement
Statement Period: Jan 1, 2025 - Jan 31, 2025
Opening Balance: $12,450.00
Closing Balance: $15,210.00
Routing Number: 021000021`;

  const parsedStatement = parseExtractedResume(
    extractTextFromPlainTextContent(bankStatementText, 'Statement.txt')
  );
  assert.equal(parsedStatement.isResume, false);
  assert.equal(parsedStatement.failureCode, 'NOT_A_RESUME');

  const articleText = `The Migration Patterns of Arctic Terns
Every autumn these small seabirds embark on an extraordinary flight spanning hemispheres.
Researchers track their oceanic routes across changing wind currents and seasonal daylight cycles.`;
  const parsedArticle = parseExtractedResume(
    extractTextFromPlainTextContent(articleText, 'Article.txt')
  );
  assert.equal(parsedArticle.isResume, false);
  assert.equal(parsedArticle.failureCode, 'NOT_A_RESUME');
});

test('Largest-font geometry heuristic selects candidate Name even when tagline precedes it in header', () => {
  const geomItems: PositionedTextItem[] = [
    { str: 'CURRICULUM VITAE', x: 36, y: 775, width: 100, height: 9, fontName: 'Helvetica' },
    { str: 'CONFIDENTIAL PROFILE', x: 36, y: 760, width: 110, height: 9, fontName: 'Helvetica' },
    { str: 'Dr. Zainab Al-Hashimi', x: 36, y: 730, width: 220, height: 22, fontName: 'Helvetica-Bold', isBold: true },
    { str: 'Lead Data Scientist | zainab@ml-labs.io', x: 36, y: 708, width: 250, height: 10, fontName: 'Helvetica' },
    { str: 'EXPERIENCE', x: 36, y: 675, width: 90, height: 12, fontName: 'Helvetica-Bold', isBold: true },
    { str: 'DeepScale AI, Lead Data Scientist, 2021 - Present', x: 36, y: 655, width: 280, height: 10, fontName: 'Helvetica' },
  ];

  const colExtract = extractPageLinesAvoidingColumnMix(geomItems, 612, 1);
  const parsed = parseExtractedResume({
    lines: colExtract.lines,
    rawText: colExtract.lines.join('\n'),
    fileName: 'Zainab.pdf',
    fileType: 'pdf',
    hasComplexLayout: false,
    hasTables: false,
    extractedLinks: [],
    photoNotice: 'None',
    artifacts: {
      rawText: colExtract.lines.join('\n'),
      blocks: [],
      geometricLines: colExtract.geometricLines,
      detectedSections: [],
      pageDimensions: [{ pageNumber: 1, width: 612, height: 792 }],
      layoutAnomalies: [],
      hasTextLayer: true,
      maxFontHeight: 22,
      medianFontHeight: 10,
    },
  });

  assert.equal(parsed.data.personal.fullName, 'Dr. Zainab Al-Hashimi');
  assert.equal(parsed.data.experience[0].company, 'DeepScale AI');
  assert.equal(parsed.data.experience[0].jobTitle, 'Lead Data Scientist');
  assert.ok(parsed.artifacts.detectedSections.length >= 1);
});

test('Geometry layout guard explicitly rejects 3-column grid PDF & dense 3-column DOCX table with UNSUPPORTED_LAYOUT + region', async () => {
  // 1. 3-column PDF grid items across 5 horizontal bands
  const threeColItems: PositionedTextItem[] = [];
  for (let row = 0; row < 5; row++) {
    const y = 700 - row * 24;
    threeColItems.push(
      { str: `ColA Item ${row}`, x: 30, y, width: 85, height: 10 },
      { str: `ColB Item ${row}`, x: 230, y, width: 85, height: 10 },
      { str: `ColC Item ${row}`, x: 430, y, width: 85, height: 10 }
    );
  }

  const colCheck = extractPageLinesAvoidingColumnMix(threeColItems, 612, 1);
  assert.equal(colCheck.isUnsupportedLayout, true);
  assert.equal(colCheck.layoutAnomaly?.code, 'UNSUPPORTED_LAYOUT');
  assert.equal(colCheck.layoutAnomaly?.pageNumber, 1);
  assert.ok(colCheck.layoutAnomaly?.region.width > 100);

  // 2. OCR bounding boxes with 3-column grid also trigger UNSUPPORTED_LAYOUT vs NO_TEXT_LAYER
  const ocrWords = threeColItems.map((it) => ({
    text: it.str,
    bbox: {
      x0: it.x,
      y0: 792 - it.y - it.height,
      x1: it.x + it.width,
      y1: 792 - it.y,
    },
    confidence: 95,
  }));
  const ocrCheck = reconstructOcrPageLines(ocrWords, 612, 792, 1, 1);
  assert.equal(ocrCheck.isUnsupportedLayout, true);
  assert.equal(ocrCheck.layoutAnomaly?.code, 'UNSUPPORTED_LAYOUT');

  // 3. Dense 3-column Word HTML table triggers UNSUPPORTED_LAYOUT
  const dense3ColHtml = `<table>
    <tr><td><p>A1</p><p>A2</p></td><td><p>B1</p><p>B2</p></td><td><p>C1</p><p>C2</p></td></tr>
    <tr><td><p>A3</p><p>A4</p></td><td><p>B3</p><p>B4</p></td><td><p>C3</p><p>C4</p></td></tr>
    <tr><td><p>A5</p><p>A6</p></td><td><p>B5</p><p>B6</p></td><td><p>C5</p><p>C6</p></td></tr>
  </table>`;
  const docxHtmlCheck = parseMammothHtmlToLines(dense3ColHtml);
  assert.equal(docxHtmlCheck.isUnsupportedLayout, true);
  assert.equal(docxHtmlCheck.layoutAnomaly?.code, 'UNSUPPORTED_LAYOUT');
});

test('End-to-end PDF & DOCX extraction captures About, Education, full Experience dates, and artifacts without data loss', async () => {
  // 1. Real jsPDF document with About, Monzo tuple, Education with 2014 - 2018
  const pdf = new jsPDF();
  pdf.setFontSize(20);
  pdf.text('Daniel Carter', 20, 22);
  pdf.setFontSize(11);
  pdf.text('Staff Software Engineer | daniel@carter.dev | +44 7700 900412 | London, UK', 20, 32);
  pdf.setFontSize(13);
  pdf.text('About Me', 20, 46);
  pdf.setFontSize(10);
  pdf.text('Distributed systems architect with 10 years building resilient fintech APIs.', 20, 54);
  pdf.setFontSize(13);
  pdf.text('Experience', 20, 68);
  pdf.setFontSize(10);
  pdf.text('Monzo, Staff Engineer, March 2022 to Present', 20, 76);
  pdf.text('- Scaled ledger settlement throughput by 4x.', 20, 84);
  pdf.text('Revolut, Senior Backend Engineer, 09/2018 - 02/2022', 20, 94);
  pdf.text('- Designed fraud scoring pipeline in Go.', 20, 102);
  pdf.setFontSize(13);
  pdf.text('Education', 20, 118);
  pdf.setFontSize(10);
  pdf.text('B.Sc. Computer Science, Imperial College London, 2014 - 2018', 20, 126);

  const pdfRes = await extractTextFromPdfBuffer(pdf.output('arraybuffer'), 'Daniel_Carter.pdf');
  assert.equal(pdfRes.success, true);
  assert.ok(pdfRes.artifacts);
  assert.ok(pdfRes.artifacts.blocks.length > 5);
  assert.ok(pdfRes.artifacts.geometricLines.length >= 8);

  const parsedPdf = parseExtractedResume(pdfRes);
  assert.equal(parsedPdf.isResume, true);
  assert.equal(parsedPdf.data.personal.fullName, 'Daniel Carter');
  assert.ok(parsedPdf.data.summary.includes('Distributed systems architect'));
  assert.equal(parsedPdf.data.experience.length, 2);
  assert.equal(parsedPdf.data.experience[0].company, 'Monzo');
  assert.equal(parsedPdf.data.experience[0].jobTitle, 'Staff Engineer');
  assert.equal(parsedPdf.data.experience[0].startDate, '2022-03');
  assert.equal(parsedPdf.data.experience[0].isCurrent, true);
  assert.equal(parsedPdf.data.experience[1].company, 'Revolut');
  assert.equal(parsedPdf.data.experience[1].startDate, '2018-09');
  assert.equal(parsedPdf.data.experience[1].endDate, '2022-02');
  assert.equal(parsedPdf.data.education.length, 1);
  assert.ok(parsedPdf.data.education[0].degree.includes('B.Sc. Computer Science'));
  assert.equal(parsedPdf.data.education[0].institution, 'Imperial College London');
  assert.equal(parsedPdf.data.education[0].startDate, '2014');
  assert.equal(parsedPdf.data.education[0].endDate, '2018');
  assert.equal(parsedPdf.diagnostics.sectionStatuses.education.status, 'PARSED');
  assert.equal(parsedPdf.diagnostics.sectionStatuses.summary.status, 'PARSED');

  // 2. Real DOCX buffer containing About, Experience (since January 2023), and Education
  const zip = new JSZip();
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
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
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>Farah Mansour</w:t></w:r></w:p>
    <w:p><w:r><w:t>Product Engineering Manager | farah@mansour.io | +971 50 123 4567</w:t></w:r></w:p>
    <w:p><w:r><w:t>About</w:t></w:r></w:p>
    <w:p><w:r><w:t>Engineering leader scaling product teams across EMEA.</w:t></w:r></w:p>
    <w:p><w:r><w:t>Work Experience</w:t></w:r></w:p>
    <w:p><w:r><w:t>Careem, Engineering Manager, since January 2023</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Grew mobile checkout engineering org to 18 engineers.</w:t></w:r></w:p>
    <w:p><w:r><w:t>Education</w:t></w:r></w:p>
    <w:p><w:r><w:t>M.Sc. Software Engineering | University of Manchester | Sept 2015 - June 2017</w:t></w:r></w:p>
  </w:body>
</w:document>`
  );
  const docxRes = await extractTextFromDocxBuffer(
    await zip.generateAsync({ type: 'arraybuffer' }),
    'Farah_Mansour.docx'
  );
  assert.equal(docxRes.success, true);
  const parsedDocx = parseExtractedResume(docxRes);
  assert.equal(parsedDocx.data.personal.fullName, 'Farah Mansour');
  assert.ok(parsedDocx.data.summary.includes('Engineering leader scaling product teams'));
  assert.equal(parsedDocx.data.experience[0].company, 'Careem');
  assert.equal(parsedDocx.data.experience[0].jobTitle, 'Engineering Manager');
  assert.equal(parsedDocx.data.experience[0].startDate, '2023-01');
  assert.equal(parsedDocx.data.experience[0].isCurrent, true);
  assert.equal(parsedDocx.data.education[0].institution, 'University of Manchester');
  assert.equal(parsedDocx.data.education[0].startDate, '2015-09');
  assert.equal(parsedDocx.data.education[0].endDate, '2017-06');
});
