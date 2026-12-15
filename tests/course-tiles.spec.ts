import { test, expect } from '@playwright/test';

// The five course cards (CourseTiles) follow the course-card checklist on every
// page: the app's titles, SQL first, one 130 px preview per card with a question
// headline, equal preview panels, and a row gap equal to the column gap.
const pages = [
  { path: '/', grid: '#courses .course-tiles', count: 5 },
  { path: '/courses/', grid: '#free-courses .course-tiles', count: 5 },
  { path: '/roadmap/', grid: '[data-sheet="3"] .course-tiles', count: 5 },
];
const titles = ['Intro to SQL', 'Introduction to Python', 'Introduction to R', 'Data Wrangling with dplyr', 'Data Viz with ggplot2'];

for (const { path, grid, count } of pages) {
  for (const width of [390, 1366]) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`course cards on ${path} at ${width}px ${colorScheme}`, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'desktop', 'Explicit viewport matrix');
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        const tiles = page.locator(grid).first().locator(':scope > .course-tile');
        await expect(tiles).toHaveCount(count);
        await expect(tiles.locator('.tile-title')).toHaveText(titles.slice(0, count));
        const boxes = await tiles.evaluateAll((elements) => elements.map((tile) => {
          const card = tile.getBoundingClientRect();
          const panel = tile.querySelector('.tile-picture')!.getBoundingClientRect();
          const svg = tile.querySelector('svg.course-preview')!.getBoundingClientRect();
          const headline = tile.querySelector('[data-preview-headline]')!;
          return {
            left: card.left, right: card.right, top: Math.round(card.top), bottom: Math.round(card.bottom),
            panel: Math.round(panel.height), svg: Math.round(svg.height),
            inside: svg.left >= panel.left - 0.5 && svg.right <= panel.right + 0.5,
            headline: headline.textContent ?? '',
            headlineFill: getComputedStyle(headline).fill,
            titleColor: getComputedStyle(tile.querySelector('.tile-title a')!).color,
          };
        }));
        for (const box of boxes) {
          expect(box.svg).toBe(130);
          expect(box.inside).toBe(true);
          expect(box.headline).toMatch(/\?$/);
          expect(box.headlineFill).toBe(box.titleColor);
        }
        expect(new Set(boxes.map((box) => box.panel)).size).toBe(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        if (width === 1366 && count > 3) {
          const columnGap = Math.round(boxes[1].left - boxes[0].right);
          expect(boxes[2].top - boxes[0].bottom).toBe(columnGap);
          // SQL and Python, then the three R courses: both rows fill the full width.
          for (const row of [boxes.slice(0, 2), boxes.slice(2)]) {
            for (const box of row) expect(box.bottom).toBe(row[0].bottom);
            expect(Math.abs(row[0].left - boxes[0].left)).toBeLessThan(1);
            expect(Math.abs(row.at(-1)!.right - boxes[1].right)).toBeLessThan(1);
          }
        }
      });
    }
  }
}

test('no course is shown as coming or opening soon', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
  for (const path of ['/', '/courses/', '/roadmap/']) {
    await page.goto(path);
    await expect(page.locator('.course-tile[data-course="rfm"]')).toHaveCount(0);
    expect(await page.locator('main').innerText(), path).not.toMatch(/RFM customer segmentation|(coming|opening|opens) soon/i);
  }
});
