import test from 'node:test';
import assert from 'node:assert/strict';
import { matchRoute, normalizePathname } from './routes';
import {
  getNextThemePreference,
  parseStoredThemePreference,
  resolveThemeMode,
} from './theme';
import { BRAND, CANONICAL_RESUME_SWATCHES } from '../config/brand';

test('normalizePathname strips queries, hashes, duplicate slashes, and trailing slashes', () => {
  assert.equal(normalizePathname('/'), '/');
  assert.equal(normalizePathname('///'), '/');
  assert.equal(normalizePathname('/templates/'), '/templates');
  assert.equal(normalizePathname('/builder?template=harvard#top'), '/builder');
  assert.equal(normalizePathname('/guides//how-to-pass-ats-screening/'), '/guides/how-to-pass-ats-screening');
});

test('matchRoute resolves all static, dynamic, and unknown routes cleanly', () => {
  assert.equal(matchRoute('/').id, 'home');
  assert.equal(matchRoute('/builder').id, 'builder');
  assert.equal(matchRoute('/builder?example=starter-software-engineer').id, 'builder');
  assert.equal(matchRoute('/templates').id, 'templates');

  const tplMatch = matchRoute('/templates/harvard');
  assert.equal(tplMatch.id, 'template-detail');
  assert.equal(tplMatch.params.slug, 'harvard');

  assert.equal(matchRoute('/examples').id, 'examples');
  const exMatch = matchRoute('/examples/starter-marketing');
  assert.equal(exMatch.id, 'example-detail');
  assert.equal(exMatch.params.slug, 'starter-marketing');

  assert.equal(matchRoute('/guides').id, 'guides');
  const guideMatch = matchRoute('/guides/how-to-pass-ats-screening');
  assert.equal(guideMatch.id, 'guide-detail');
  assert.equal(guideMatch.params.slug, 'how-to-pass-ats-screening');

  assert.equal(matchRoute('/preview').id, 'preview');
  assert.equal(matchRoute('/about').id, 'about');
  assert.equal(matchRoute('/contact').id, 'contact');
  assert.equal(matchRoute('/privacy').id, 'privacy');
  assert.equal(matchRoute('/terms').id, 'terms');

  assert.equal(matchRoute('/does-not-exist').id, 'not-found');
  assert.equal(matchRoute('/templates/a/b').id, 'not-found');
});

test('theme helpers parse preferences, resolve system theme, and cycle reliably', () => {
  assert.equal(parseStoredThemePreference(null), 'system');
  assert.equal(parseStoredThemePreference('invalid'), 'system');
  assert.equal(parseStoredThemePreference('light'), 'light');
  assert.equal(parseStoredThemePreference('dark'), 'dark');
  assert.equal(parseStoredThemePreference('system'), 'system');

  assert.equal(resolveThemeMode('system', false), 'light');
  assert.equal(resolveThemeMode('system', true), 'dark');
  assert.equal(resolveThemeMode('light', true), 'light');
  assert.equal(resolveThemeMode('dark', false), 'dark');

  assert.equal(getNextThemePreference('system'), 'light');
  assert.equal(getNextThemePreference('light'), 'dark');
  assert.equal(getNextThemePreference('dark'), 'system');
});

test('BRAND config maintains centralized product promise and valid route links', () => {
  assert.ok(BRAND.name.length > 0);
  assert.ok(BRAND.shortPromise.includes('100% free'));
  assert.equal(BRAND.navLinks.length, 4);
  for (const navLink of BRAND.navLinks) {
    assert.notEqual(matchRoute(navLink.to).id, 'not-found');
  }
  for (const col of BRAND.footerColumns) {
    for (const link of col.links) {
      assert.notEqual(matchRoute(link.to).id, 'not-found');
    }
  }
  assert.equal(CANONICAL_RESUME_SWATCHES.length, 8);
});
