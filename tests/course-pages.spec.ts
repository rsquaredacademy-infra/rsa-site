import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const courses = [
  {
    id: 'intro-sql',
    name: 'Intro to SQL',
    lead: 'Pull the numbers a business needs straight from its database with SQL.',
    small: 'Run SQL in your browser with instant feedback. Nothing to install, no sign-up to start.',
    reportHeading: "Build the shop owner's report",
    reportSentence: "This is one of its four sections, shown with 2025 example data. You'll write the query for your own with 2026 orders.",
    headline: 'Which city brings in the most revenue?',
    caption: 'Example output · completed orders, 2025',
    metaTitle: 'Intro to SQL: free course for beginners | Rsquared Academy',
    metaDescription: 'Intro to SQL is a free course that teaches you to pull the numbers a business needs straight from its database with SQL, in your browser.',
    metaWords: ['Intro to SQL', 'free', 'SQL'],
    chapters: [
      { title: 'Ask the shop a question', lessons: [
        ['why-sql', 'Why SQL'],
        ['your-first-query', 'Your first query'],
        ['sort-the-rows', 'Sort the rows'],
        ['keep-the-rows-you-need', 'Keep the rows you need'],
        ['combine-conditions', 'Combine conditions'],
      ] },
      { title: 'Shape and summarize', lessons: [
        ['calculate-new-columns', 'Calculate new columns'],
        ['summarize-a-table', 'Summarize a table'],
        ['summarise-by-group', 'Summarize by group'],
      ] },
      { title: 'Missing values and two tables', lessons: [
        ['where-values-are-missing', 'Where values are missing'],
        ['look-up-a-value-in-another-table', 'Put the product name on each line'],
        ['keep-rows-with-no-match', 'Visits by city, guests included'],
        ['report-2026-orders', "The shop owner's 2026 report"],
        ['whats-next', "What's next"],
      ] },
    ],
    lessonCount: 13,
  },
  {
    id: 'intro-python',
    name: 'Introduction to Python',
    lead: 'Automate everyday business calculations with reusable Python code you can trust.',
    small: 'Run Python in your browser with instant feedback. Nothing to install, no sign-up to start.',
    reportHeading: "Build the shop owner's report",
    reportSentence: "This comes from its last section, shown with 2025 example data. You'll draw your own chart from the October 2026 sales file.",
    headline: 'Which category earns the most?',
    caption: 'Example output · top 4 of 6 categories, 2025',
    metaTitle: 'Introduction to Python: free course | Rsquared Academy',
    metaDescription: 'Introduction to Python is a free course that teaches you to automate everyday business calculations with reusable Python code you can trust.',
    metaWords: ['Introduction to Python', 'free', 'Python'],
    chapters: [
      { title: 'Python basics', lessons: [
        ['why-python', 'Why Python'],
        ['python-as-a-calculator', 'Python as a calculator'],
        ['variables', 'Variables'],
        ['strings-fstrings', 'Strings and f-strings'],
      ] },
      { title: 'Collections and decisions', lessons: [
        ['lists-indexing', 'Lists and 0-based indexing'],
        ['dictionaries', 'Dictionaries: look up by key'],
        ['conditions', 'Conditions: if, elif, else'],
      ] },
      { title: 'Repeat, reuse, analyze', lessons: [
        ['loops', 'Repeat work with a for loop'],
        ['functions', 'Write your own function'],
        ['checkpoint-checkout-receipt', 'Checkpoint: the checkout receipt'],
        ['a-taste-of-pandas', 'A taste of pandas'],
      ] },
    ],
    lessonCount: 11,
  },
];

for (const course of courses) {
  test(`${course.id}: title, description, header, report picture and course schema`, async ({ page }) => {
    const path = `/courses/${course.id}/`;
    expect((await page.goto(path))?.status()).toBe(200);

    const title = await page.title();
    expect(title).toBe(course.metaTitle);
    expect(title.length).toBeLessThanOrEqual(60);
    for (const word of course.metaWords) expect(title).toContain(word);

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBe(course.metaDescription);
    expect(description!.length).toBeLessThanOrEqual(155);
    for (const word of course.metaWords) expect(description).toContain(word);
    expect(description).not.toMatch(/[—–]/);
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(`https://www.rsquaredacademy.com${path}`);

    const head = page.locator('section[aria-labelledby="course-h"]');
    await expect(head.locator('h1')).toHaveText(course.name);
    await expect(head.locator('p.t-lead')).toHaveText(course.lead);
    await expect(head.locator('p.t-muted')).toHaveText(course.small);
    await expect(head.getByRole('link', { name: 'All courses' })).toHaveAttribute('href', '/courses/');
    await expect(head.getByRole('link', { name: 'Start the course now — no sign-up', exact: true })).toBeVisible();
    await expect(head.getByRole('link', { name: 'See the lessons', exact: true })).toHaveAttribute('href', '#lessons');
    const end = page.locator('#start a');
    await expect(end).toHaveText('Start the course now — no sign-up');
    expect(new URL((await end.getAttribute('href'))!).searchParams.get('utm_content')).toBe(`course-end-${course.id}`);
    const mainText = await page.locator('main').innerText();
    expect(mainText).not.toMatch(/Run R in your browser|you do not need to install R|RStudio|basic R/i);

    const result = page.locator('#result');
    await expect(result.locator('h2')).toHaveText(course.reportHeading);
    await expect(result.locator('p.t-lead')).toHaveText(course.reportSentence);
    await expect(result.locator('figcaption')).toHaveText('ShopVibe is a made-up shop.');
    const svg = result.locator(`svg.course-preview[data-preview="${course.id}"]`);
    await expect(svg).toHaveCount(1);
    await expect(svg.locator('[data-preview-headline]')).toHaveText(course.headline);
    await expect(svg.locator('text').nth(1)).toHaveText(course.caption);
    expect(await svg.getAttribute('aria-label')).toContain(course.headline);

    if (course.id === 'intro-python') {
      await expect(svg).toContainText('sales.groupby("category")');
      for (const text of ['Mobile Accessories', 'Electronics', 'Home & Kitchen', 'Fitness', '₹19.6L', '₹17.3L', '₹8.6L', '₹8.4L']) {
        expect(await svg.textContent()).toContain(text);
      }
      await expect(svg.locator('rect')).toHaveCount(5);
      expect(mainText).not.toMatch(/UPI|Credit card|Debit card|Cash on delivery|payment method/i);
    }

    const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((elements) =>
      elements.map((element) => JSON.parse(element.textContent ?? '{}')));
    const courseSchema = schemas.find((item) => item['@type'] === 'Course');
    expect(courseSchema.name).toBe(course.name);
    expect(courseSchema.description).toBe(course.lead);
    expect(courseSchema.isAccessibleForFree).toBe(true);
    expect(courseSchema.provider.name).toBe('Rsquared Academy');
    expect(schemas.some((item) => item['@type'] === 'FAQPage')).toBe(true);

    const sitemap = await page.request.get('/sitemap-0.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain(`https://www.rsquaredacademy.com${path}`);
  });

  test(`${course.id}: every lesson in chapter order, one link each`, async ({ page }) => {
    await page.goto(`/courses/${course.id}/`);
    const section = page.locator('#lessons');
    await expect(section.getByRole('heading', { level: 2, name: 'Lessons', exact: true })).toBeVisible();
    await expect(section.locator('.lesson-chapter h3')).toHaveText(course.chapters.map((chapter) => chapter.title));
    const links = section.getByRole('link');
    const expected = course.chapters.flatMap((chapter) => chapter.lessons);
    expect(expected).toHaveLength(course.lessonCount);
    await expect(links).toHaveCount(course.lessonCount);
    await expect(links).toHaveText(expected.map(([, title]) => title));
    for (const [index, [slug, title]] of expected.entries()) {
      const link = links.nth(index);
      await expect(link).toHaveText(title);
      expect(title).not.toMatch(/^\d|lesson\s+\d/i);
      const url = new URL((await link.getAttribute('href'))!);
      expect(url.origin).toBe('https://app.rsquaredacademy.com');
      expect(url.pathname).toBe(`/${course.id}/${slug}`);
      expect(Object.fromEntries(url.searchParams)).toEqual({
        utm_source: 'www',
        utm_medium: 'cta',
        utm_campaign: 'start-lesson-1',
        utm_content: `lessons-${course.id}`,
      });
    }
  });
}

test('new pages: the report picture is full width and readable at 390px', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Explicit phone viewport');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const course of courses) {
    await page.goto(`/courses/${course.id}/`);
    const svg = page.locator('#result svg.course-preview');
    const box = await svg.boundingBox();
    expect(box!.width, `${course.id} preview width at 390px`).toBeGreaterThanOrEqual(340);
    expect(box!.height).toBeGreaterThanOrEqual(145);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

test('SQL and Python addresses are pages, not redirects', async ({ page }) => {
  const redirects = readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8');
  expect(redirects).not.toContain('/courses/intro-sql/');
  expect(redirects).not.toContain('/courses/intro-python/');
  expect(redirects).toContain('/go/announce-li');
  for (const course of courses) {
    const response = await page.request.get(`/courses/${course.id}/`, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain('<title>');
    expect(body).toContain(course.name);
    expect(body).toContain(`/courses/${course.id}/`);
  }
});

test('R course pages keep their copy and Keep learning lists SQL and Python', async ({ page }) => {
  for (const slug of ['intro-r', 'dplyr', 'ggplot2']) {
    await page.goto(`/courses/${slug}/`);
    const keep = page.locator('section[aria-labelledby="next-h"]');
    await expect(keep.getByRole('link', { name: 'Intro to SQL', exact: true })).toHaveAttribute('href', '/courses/intro-sql/');
    await expect(keep.getByRole('link', { name: 'Introduction to Python', exact: true })).toHaveAttribute('href', '/courses/intro-python/');
    await expect(keep.locator('a')).toContainText(['Intro to SQL', 'Introduction to Python']);
  }
  await page.goto('/courses/intro-r/');
  await expect(page.locator('h1')).toHaveText('Introduction to R');
  await expect(page.locator('section[aria-labelledby="course-h"] p.t-lead')).toHaveText('Write your first R code: values, vectors, data frames and functions. No experience needed.');
  await expect(page.locator('section[aria-labelledby="course-h"] p.t-muted')).toHaveText('Run R in your browser with instant feedback. Nothing to install, no sign-up to start.');
  await expect(page).toHaveTitle('Introduction to R: free course and FAQs | Rsquared Academy');
});

test('Python course card shows 2025 category revenue, same picture as the page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Explicit phone viewport');
  await page.setViewportSize({ width: 390, height: 900 });
  for (const path of ['/', '/courses/', '/roadmap/']) {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const tile = page.locator('.course-tile[data-course="intro-python"]').first();
      const svg = tile.locator('svg.course-preview');
      await expect(svg.locator('[data-preview-headline]')).toHaveText('Which category earns the most?');
      await expect(svg.locator('text').nth(1)).toHaveText('Example output · top 4 of 6 categories, 2025');
      const info = await svg.evaluate((element) => {
        const svg = element as SVGSVGElement;
        const texts = Array.from(svg.querySelectorAll('text'));
        const find = (text: string) => texts.find((node) => node.textContent === text)!;
        const labels = ['Mobile Accessories', 'Electronics', 'Home & Kitchen', 'Fitness'];
        const values = ['₹19.6L', '₹17.3L', '₹8.6L', '₹8.4L'];
        const bars = Array.from(svg.querySelectorAll('rect')).slice(1);
        const svgBox = svg.getBoundingClientRect();
        const rows = labels.map((label, index) => {
          const labelNode = find(label);
          const valueNode = find(values[index]);
          const bar = bars[index].getBoundingClientRect();
          const labelBox = labelNode.getBoundingClientRect();
          const valueBox = valueNode.getBoundingClientRect();
          return {
            labelWeight: getComputedStyle(labelNode).fontWeight,
            valueWeight: getComputedStyle(valueNode).fontWeight,
            labelInside: labelBox.left >= svgBox.left && labelBox.right <= svgBox.right,
            labelFits: labelBox.right <= bar.left + 0.5,
            valueAfterBar: valueBox.left >= bar.right - 0.5 && valueBox.right <= svgBox.right,
          };
        });
        return {
          rows,
          chipText: texts.some((node) => node.textContent === 'sales.groupby("category")'),
          barCount: bars.length,
          inner: svg.innerHTML,
        };
      });
      expect(info.chipText).toBe(true);
      expect(info.barCount).toBe(4);
      expect(info.rows[0].labelWeight).toBe('700');
      expect(info.rows[0].valueWeight).toBe('700');
      for (const row of info.rows.slice(1)) {
        expect(row.labelWeight).toBe('400');
        expect(row.valueWeight).toBe('400');
      }
      for (const row of info.rows) {
        expect(row.labelInside).toBe(true);
        expect(row.labelFits).toBe(true);
        expect(row.valueAfterBar).toBe(true);
      }
      expect((info.inner.match(/fill: var\(--steel\)/g) ?? []).length).toBe(1);
      expect((info.inner.match(/color-mix\(in srgb, var\(--steel\) 45%/g) ?? []).length).toBe(3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    }
  }
});

test('course cards link SQL and Python titles to their pages on Home, Courses and Roadmap', async ({ page }) => {
  for (const path of ['/', '/courses/', '/roadmap/']) {
    await page.goto(path);
    for (const [id, title] of [['intro-sql', 'Intro to SQL'], ['intro-python', 'Introduction to Python']]) {
      const card = page.locator(`.course-tile[data-course="${id}"]`).first();
      await expect(card.locator('.tile-title a'), `${id} on ${path}`).toHaveText(title);
      await expect(card.locator('.tile-title a'), `${id} on ${path}`).toHaveAttribute('href', `/courses/${id}/`);
      const start = await card.getByRole('link', { name: /^Start the course/ }).getAttribute('href');
      expect(new URL(start!).pathname).toBe(`/${id}/${id === 'intro-sql' ? 'why-sql' : 'why-python'}`);
    }
  }
});
