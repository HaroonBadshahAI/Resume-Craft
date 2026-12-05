import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cn } from '../../lib/utils';
import {
  badgeVariants,
  buttonVariants,
  cardVariants,
  FIELD_BASE_CLASS,
} from './variants';

test('cn merges Tailwind utility conflicts cleanly', () => {
  assert.equal(cn('px-4 py-2', 'px-6'), 'py-2 px-6');
  assert.equal(cn('text-sm', false && 'hidden', 'font-bold'), 'text-sm font-bold');
});

test('buttonVariants resolves all variants and sizes with single-line guards', () => {
  const primary = buttonVariants({ variant: 'primary', size: 'lg' });
  assert.ok(primary.includes('bg-[#3B5BDB]'));
  assert.ok(primary.includes('h-12'));
  assert.ok(primary.includes('whitespace-nowrap'));

  const outline = buttonVariants({ variant: 'outline', size: 'sm', className: 'w-full' });
  assert.ok(outline.includes('border'));
  assert.ok(outline.includes('h-9'));
  assert.ok(outline.includes('w-full'));

  const danger = buttonVariants({ variant: 'danger', size: 'icon' });
  assert.ok(danger.includes('bg-[#E03131]'));
  assert.ok(danger.includes('w-10'));
});

test('badgeVariants uses rectangular rounded-md framing rather than full pills', () => {
  const success = badgeVariants({ variant: 'success' });
  assert.ok(success.includes('rounded-md'));
  assert.ok(!success.includes('rounded-full'));
  assert.ok(success.includes('text-[#099268]'));

  const danger = badgeVariants({ variant: 'danger' });
  assert.ok(danger.includes('text-[#C92A2A]'));
});

test('cardVariants and FIELD_BASE_CLASS support light and dark Ink & Indigo tokens', () => {
  const card = cardVariants({ variant: 'interactive', padding: 'lg' });
  assert.ok(card.includes('dark:bg-[#121A2E]'));
  assert.ok(card.includes('hover:border-[#3B5BDB]'));
  assert.ok(card.includes('p-6'));

  assert.ok(FIELD_BASE_CLASS.includes('dark:bg-[#0B1020]'));
  assert.ok(FIELD_BASE_CLASS.includes('focus:ring-2'));
});

test('THIRD_PARTY_LICENSES.md documents every dependency in package.json with a permissive license', () => {
  const rootDir = path.resolve(import.meta.dirname, '..', '..', '..');
  const pkgJson = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8')
  ) as {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };
  const licensesDoc = fs.readFileSync(
    path.join(rootDir, 'THIRD_PARTY_LICENSES.md'),
    'utf8'
  );

  const allDeps = [
    ...Object.keys(pkgJson.dependencies),
    ...Object.keys(pkgJson.devDependencies),
  ];

  for (const dep of allDeps) {
    assert.ok(
      licensesDoc.includes(`\`${dep}\``),
      `Expected THIRD_PARTY_LICENSES.md to document ${dep}`
    );

    const depPkg = JSON.parse(
      fs.readFileSync(path.join(rootDir, 'node_modules', dep, 'package.json'), 'utf8')
    ) as { license: string };

    const allowed = [
      'MIT',
      'Apache-2.0',
      'ISC',
      'BSD-2-Clause',
      'BSD-3-Clause',
      '(MIT OR GPL-3.0-or-later)',
    ];
    assert.ok(
      allowed.includes(depPkg.license),
      `Unexpected non-free or unapproved license for ${dep}: ${depPkg.license}`
    );
  }
});
