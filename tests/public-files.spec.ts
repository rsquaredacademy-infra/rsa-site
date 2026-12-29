import { readdirSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

/** Everything in public/ is copied into the site and can be opened by anyone. */
test('public/ holds no notes, scripts, recordings or drafts of ours', () => {
  const files = readdirSync(fileURLToPath(new URL('../public', import.meta.url)), { recursive: true }).map(String);
  expect(files.length).toBeGreaterThan(50);
  expect(files.filter((f) => /\.(md|mdx|json|ya?ml|csv|log|bak|psd|ts|py|mjs|cjs|sh|ps1|map)$|^(notes?|todo|prompts?)\b/i.test(basename(f)))).toEqual([]);
});
