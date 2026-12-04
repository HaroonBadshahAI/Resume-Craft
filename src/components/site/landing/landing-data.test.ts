import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_PREVIEW_PRESETS,
  TRUST_PROOF_STATS,
  HOW_IT_WORKS_STEPS,
  LANDING_FAQ_ITEMS,
  buildHeroPreviewResume,
  buildAtsSpotlightSamples,
} from './landing-data';
import { matchRoute } from '../../../lib/routes';
import { TEMPLATE_DEFINITIONS } from '../../../lib/resume/types';

test('HERO_PREVIEW_PRESETS map cleanly to valid templates and starter resumes', () => {
  assert.ok(HERO_PREVIEW_PRESETS.length >= 4);
  const validTemplateIds = new Set(TEMPLATE_DEFINITIONS.map((t) => t.id));

  for (const preset of HERO_PREVIEW_PRESETS) {
    assert.ok(validTemplateIds.has(preset.defaultTemplate));
    const built = buildHeroPreviewResume(preset.id);
    assert.equal(built.resume.selectedTemplate, preset.defaultTemplate);
    assert.equal(built.resume.accentColor, preset.defaultAccent);
    assert.ok(built.resume.personal.fullName.length > 0);
    assert.ok(built.resume.experience.length > 0);
  }
});

test('buildHeroPreviewResume applies template and accent overrides cleanly', () => {
  const overridden = buildHeroPreviewResume('marketing', 'harvard', '#0F766E');
  assert.equal(overridden.resume.selectedTemplate, 'harvard');
  assert.equal(overridden.resume.accentColor, '#0F766E');

  const fallback = buildHeroPreviewResume('non-existent-id');
  assert.equal(fallback.preset.id, HERO_PREVIEW_PRESETS[0].id);
});

test('buildAtsSpotlightSamples produces contrasting deterministic ATS scores', () => {
  const samples = buildAtsSpotlightSamples();
  assert.equal(samples.length, 2);

  const polished = samples.find((s) => s.id === 'polished')!;
  const draft = samples.find((s) => s.id === 'draft')!;

  assert.ok(polished.report.totalScore >= 90, 'Starter preset should score ATS Ready');
  assert.equal(polished.report.criticalIssues.length, 0);

  assert.ok(draft.report.totalScore < polished.report.totalScore);
  assert.ok(draft.report.criticalIssues.length >= 2, 'Draft should surface critical ATS deficits');
  assert.ok(draft.report.suggestionIssues.length >= 1, 'Draft should surface suggestion optimizations');
});

test('LANDING_FAQ_ITEMS and workflow data are complete with valid internal routes', () => {
  assert.equal(TRUST_PROOF_STATS.length, 4);
  assert.equal(HOW_IT_WORKS_STEPS.length, 3);
  assert.ok(LANDING_FAQ_ITEMS.length >= 5);

  for (const faq of LANDING_FAQ_ITEMS) {
    assert.ok(faq.question.trim().length > 10);
    assert.ok(faq.answer.trim().length > 20);
    if (faq.linkTo) {
      const matched = matchRoute(faq.linkTo);
      assert.notEqual(matched.id, 'not-found', `FAQ link ${faq.linkTo} must match a valid route`);
    }
  }
});
