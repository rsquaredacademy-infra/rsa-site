import { test, expect } from '@playwright/test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const articles = [
  { slug: 'sql-order-by-sorts-numbers-as-text', title: 'Why does ORDER BY sort numbers as 1, 10, 2 in SQL?' },
  { slug: 'sql-round-drops-trailing-zeros', title: 'Why does ROUND(x, 2) drop the trailing zeros in SQL?' },
  { slug: 'sql-misuse-of-aggregate-in-where', title: 'Why does SQL say "misuse of aggregate" when I use SUM in WHERE?' },
  { slug: 'sql-between-misses-last-day', title: 'Why does BETWEEN miss the last day in SQL?' },
  { slug: 'sqlite-no-datediff-days-between-dates', title: 'How do I get the days between two dates in SQLite? (There\'s no DATEDIFF)' },
  { slug: 'python-if-x-equals-a-or-b-always-true', title: 'Why is if x == "a" or "b" always true in Python?' },
  { slug: 'pandas-groupby-drops-missing-keys', title: 'Why does pandas groupby leave out rows with a missing key?' },
  { slug: 'pandas-merge-more-rows', title: 'Why does pandas merge give me more rows than I started with?' },
  { slug: 'pandas-nan-turns-integers-into-floats', title: 'Why does one missing value turn my pandas integers into floats?' },
  { slug: 'sqlite-order-by-nulls-last', title: 'How do I put NULL values last in SQLite ORDER BY?' },
  { slug: 'sqlite-like-case-insensitive', title: 'Does LIKE ignore upper and lower case in SQLite?' },
  { slug: 'sql-sum-returns-null-not-zero', title: 'Why does SUM return NULL instead of 0 in SQL?' },
  { slug: 'sqlite-column-not-in-group-by', title: 'Why does SQLite allow a column that isn\'t in GROUP BY?' },
  { slug: 'pandas-equals-nan-empty-isna', title: 'Why does == np.nan find no rows in pandas?' },
  { slug: 'sql-equals-null-returns-no-rows', title: 'Why does = NULL return no rows in SQL?' },
];

test('learn source has fifteen articles, none a draft, each with its cover', async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
  const contentDir = join('src', 'content', 'learn');
  const files = readdirSync(contentDir).filter((name) => name.endsWith('.md')).sort();
  expect(files).toHaveLength(15);
  for (const { slug } of articles) {
    const text = readFileSync(join(contentDir, `${slug}.md`), 'utf8');
    expect(text, slug).toMatch(/^---\r?\n/);
    expect(text, slug).toContain('draft: false');
    expect(text, slug).not.toContain('draft: true');
    expect(text, slug).toContain(`cover: /learn/${slug}/cover.png`);
    const cover = join('src', 'assets', 'learn', slug, 'cover.png');
    expect(existsSync(cover), `${slug} cover`).toBe(true);
    expect(readFileSync(cover).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  }
});

test('learn list shows all fifteen articles, each linking to its page and cover', async ({ page }) => {
  const response = await page.goto('/learn/');
  expect(response?.status()).toBe(200);
  // One article stands at the top with its example, the other fourteen in five groups.
  const featured = page.locator('.ll-hero .ll-read');
  await expect(featured).toHaveAttribute('href', '/learn/sql-equals-null-returns-no-rows/');
  await expect(page.locator('.ll-question')).toHaveText('Why does = NULL return no rows in SQL?');
  const rows = page.locator('.learn-row');
  await expect(rows).toHaveCount(14);
  const seen = new Set<string>(['sql-equals-null-returns-no-rows']);
  for (const row of await rows.all()) {
    const href = await row.getAttribute('href');
    const slug = href!.replace(/^\/learn\//, '').replace(/\/$/, '');
    seen.add(slug);
    const article = articles.find((a) => a.slug === slug);
    expect(article, `unexpected slug ${slug}`).toBeTruthy();
    await expect(row.locator('h3')).toHaveText(article!.title);
  }
  expect(seen.size).toBe(15);
  for (const { slug, title } of articles) {
    const pageResponse = await page.goto(`/learn/${slug}/`);
    expect(pageResponse?.status(), slug).toBe(200);
    await expect(page.locator('h1')).toHaveText(title);
    const cover = page.locator('img.learn-cover');
    await expect(cover).toHaveAttribute('src', `/learn/${slug}/cover.png`);
    await expect.poll(async () => cover.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(1200);
  }
});

test('learn list: problem tiles, breadcrumb targets and course buttons work', async ({ page }) => {
  await page.goto('/learn/');
  const tiles = page.getByRole('navigation', { name: 'Problems' }).getByRole('link');
  await expect(tiles).toHaveText(['Rows are missing', 'Totals look wrong', 'Sorting and dates', 'Numbers and text', 'A condition fails']);
  for (const tile of await tiles.all()) {
    const id = (await tile.getAttribute('href'))!.slice(1);
    await expect(page.locator(`[id="${id}"] > h2`)).toHaveText((await tile.textContent())!);
  }
  // The article breadcrumbs link here.
  await expect(page.locator('#sql h2')).toHaveText('Intro to SQL');
  await expect(page.locator('#python h2')).toHaveText('Introduction to Python');
  for (const [id, path] of [['sql', 'intro-sql/why-sql'], ['python', 'intro-python/why-python']]) {
    await expect(page.locator(`#${id} a`)).toHaveAttribute('href', `https://app.rsquaredacademy.com/${path}?utm_source=www&utm_medium=learn&utm_campaign=learn-index`);
  }
  await tiles.nth(4).click();
  await expect(page.locator('#conditions')).toBeInViewport();
});

test('learn list: the example at the top is the one from its article', async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
  const text = readFileSync(join('src', 'content', 'learn', 'sql-equals-null-returns-no-rows.md'), 'utf8');
  const noDate = [...text.slice(text.indexOf('INSERT INTO parcels'), text.indexOf(';', text.indexOf('INSERT INTO parcels')))
    .matchAll(/\('(P-\d+)', +(?:'\w+'|NULL), +NULL\)/g)].map((m) => m[1]);
  expect(noDate).toEqual(['P-102', 'P-103', 'P-106']);
  expect(readFileSync(join('src', 'pages', 'learn', '[...index].astro'), 'utf8')).toContain(`['${noDate.join("', '")}']`);
});
