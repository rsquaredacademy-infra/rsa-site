import { test, expect } from '@playwright/test';

test('hero shows the SQL sample from lesson 2 and loads no hero video', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => { if (/\/media\/hero\/.*\.(mp4|webm)$/.test(request.url())) requests.push(request.url()); });
  await page.goto('/');
  await expect(page.locator('[data-hero-loop]')).toHaveCount(0);
  const sample = page.locator('figure.sql-sample');
  await expect(sample).toBeVisible();
  await expect(sample.locator('.question')).toHaveText('Which three products cost the most?');
  await expect(sample.locator('code')).toContainText('ORDER BY unit_price DESC');
  await expect(sample.locator('tbody tr')).toHaveCount(3);
  await expect(sample.locator('tbody tr').first()).toContainText('3999');
  await expect(sample.getByRole('link', { name: 'See the whole course' })).toHaveAttribute('href', /^https:\/\/app\.rsquaredacademy\.com\/intro-sql\?utm_source=www&utm_medium=courses&utm_campaign=sql-open&utm_content=home-sample$/);
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual([]);
});

test('course cards come right after the hero, before What\'s inside', async ({ page }) => {
  await page.goto('/');
  const order = await page.evaluate(() => {
    const hero = document.querySelector('figure.sql-sample')!;
    const cards = document.querySelector('#courses, .courses-section, [aria-labelledby="courses-h"]');
    const inside = document.querySelector('#inside, .inside-section, [aria-labelledby="inside-h"]');
    const pos = (a: Element | null, b: Element | null) => !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    return { heroBeforeCards: pos(hero, cards), cardsBeforeInside: pos(cards, inside), found: !!cards && !!inside };
  });
  expect(order).toEqual({ heroBeforeCards: true, cardsBeforeInside: true, found: true });
});

test('home keeps the calm section rhythm and illustrations fill their cards', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    document.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; });
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
  });
  const gaps = await page.locator('.home > section > .wrap').evaluateAll((wraps) => wraps.slice(1).map((wrap, i) => wrap.getBoundingClientRect().top - wraps[i].getBoundingClientRect().bottom));
  for (const gap of gaps) expect(gap).toBeCloseTo(page.viewportSize()!.width <= 600 ? 44 : 72, 0);
  for (const card of await page.locator('.inside-card').all()) {
    const box = await card.boundingBox();
    const image = await card.locator('picture').boundingBox();
    expect(image!.width).toBeCloseTo(box!.width - 2, 0);
    expect(image!.height).toBeCloseTo(image!.width, 0);
  }
});
