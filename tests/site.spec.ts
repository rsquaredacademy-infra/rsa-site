import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const PAGES = [
  '/',
  '/courses/',
  '/courses/intro-sql/',
  '/courses/intro-python/',
  '/courses/intro-r/',
  '/courses/dplyr/',
  '/courses/ggplot2/',
  '/pricing/',
  '/how-we-teach/',
  '/roadmap/',
  '/resources/',
  '/open-source/',
  '/educators/',
  '/about/',
  '/contact/',
  '/support/',
  '/help/',
  '/refund/',
  '/delivery/',
  '/privacy/',
  '/terms/',
  '/thanks/',
  '/learn/',
  ...readdirSync(join('src', 'content', 'learn'))
    .filter((name) => name.endsWith('.md'))
    .map((name) => `/learn/${name.slice(0, -3)}/`),
];

for (const path of PAGES) {
  test(`page quality checks for ${path}`, async ({ page }, testInfo) => {
    try {
      // 1. Response status 200; exactly one h1
      const response = await page.goto(path);
      expect(response?.status(), `Expected status 200 for ${path}`).toBe(200);

      const h1Count = await page.locator('h1').count();
      expect(h1Count, `Expected exactly one h1 on ${path}, found ${h1Count}`).toBe(1);

      // 2. No horizontal overflow: document.documentElement.scrollWidth <= window.innerWidth
      const overflowInfo = await page.evaluate(() => {
        const scrollWidth = document.documentElement.scrollWidth;
        const innerWidth = window.innerWidth;
        const isOverflowing = scrollWidth > innerWidth;
        if (!isOverflowing) {
          return { isOverflowing: false, scrollWidth, innerWidth, offenders: [] };
        }

        const allElements = Array.from(document.querySelectorAll('*'));
        const offenders: { selector: string; right: number; width: number; text: string }[] = [];
        for (const el of allElements) {
          const rect = el.getBoundingClientRect();
          if (rect.right > innerWidth) {
            let sel = el.tagName.toLowerCase();
            if (el.id) {
              sel += `#${el.id}`;
            } else if (el.className && typeof el.className === 'string') {
              sel += `.${el.className.trim().split(/\s+/).filter(Boolean).join('.')}`;
            }
            offenders.push({
              selector: sel,
              right: Math.round(rect.right),
              width: Math.round(rect.width),
              text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50),
            });
          }
        }
        return { isOverflowing: true, scrollWidth, innerWidth, offenders };
      });

      if (overflowInfo.isOverflowing) {
        const details = overflowInfo.offenders
          .slice(0, 15)
          .map((o) => `  - <${o.selector}> width=${o.width}px right=${o.right}px text="${o.text}"`)
          .join('\n');
        expect(
          overflowInfo.scrollWidth,
          `Horizontal overflow detected on ${path} (scrollWidth=${overflowInfo.scrollWidth}px > innerWidth=${overflowInfo.innerWidth}px).\nOffending elements:\n${details}`
        ).toBeLessThanOrEqual(overflowInfo.innerWidth);
      } else {
        expect(overflowInfo.scrollWidth).toBeLessThanOrEqual(overflowInfo.innerWidth);
      }

      // 3. No broken images: set every img to loading="eager", scroll to bottom, wait for network idle, assert naturalWidth > 0
      await page.evaluate(() => {
        const images = document.querySelectorAll('img');
        for (const img of images) {
          img.loading = 'eager';
        }
      });

      await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });

      await page.waitForLoadState('networkidle');

      // Wait for all images to complete loading
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(
          imgs.map((img) => {
            if (img.complete) return;
            return new Promise((resolve) => {
              img.addEventListener('load', resolve);
              img.addEventListener('error', resolve);
            });
          })
        );
      });

      const brokenImages = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));
        return images
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => ({
            src: img.currentSrc || img.src,
            alt: img.alt || '',
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
          }));
      });

      expect(
        brokenImages,
        `Broken images found on ${path}:\n${brokenImages.map((b) => `  - src="${b.src}" alt="${b.alt}" naturalWidth=${b.naturalWidth}`).join('\n')}`
      ).toEqual([]);

      // 4. Tap targets (tablet and phone only)
      const projectName = testInfo.project.name;
      if (projectName === 'tablet' || projectName === 'phone') {
        const checkTapTargets = async (stateLabel: string) => {
          const offenders = await page.evaluate(() => {
            const elements = Array.from(
              document.querySelectorAll<HTMLElement>(
                'a, button, summary, input:not([type="hidden"]), select, textarea'
              )
            );
            const issues: { selector: string; text: string; width: number; height: number }[] = [];

            for (const el of elements) {
              // Exclude inline text links (WCAG 2.5.8 inline exception): links inside <p>,
              // or inline links that sit in a sentence with other text around them
              if (el.tagName.toLowerCase() === 'a') {
                if (el.closest('p')) continue;
                const parent = el.parentElement;
                const inSentence =
                  window.getComputedStyle(el).display === 'inline' &&
                  !!parent &&
                  (parent.textContent || '').trim() !== (el.textContent || '').trim();
                if (inSentence) continue;
              }

              // Must be visible and operable by the visitor (not an off-screen
              // honeypot or another tabindex="-1" control).
              if (el.hasAttribute('hidden') || el.closest('[hidden]')) {
                continue;
              }
              if (el.getAttribute('tabindex') === '-1') {
                continue;
              }
              const style = window.getComputedStyle(el);
              if (
                style.display === 'none' ||
                style.visibility === 'hidden' ||
                parseFloat(style.opacity) === 0
              ) {
                continue;
              }

              const rect = el.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) {
                continue;
              }

              if (rect.height < 44) {
                let sel = el.tagName.toLowerCase();
                if (el.id) {
                  sel += `#${el.id}`;
                } else if (el.className && typeof el.className === 'string') {
                  sel += `.${el.className.trim().split(/\s+/).filter(Boolean).join('.')}`;
                }
                const text = (
                  el.textContent ||
                  (el as HTMLInputElement).value ||
                  (el as HTMLInputElement).placeholder ||
                  ''
                )
                  .trim()
                  .replace(/\s+/g, ' ')
                  .slice(0, 50);

                issues.push({
                  selector: sel,
                  text,
                  width: Math.round(rect.width * 100) / 100,
                  height: Math.round(rect.height * 100) / 100,
                });
              }
            }
            return issues;
          });

          if (offenders.length > 0) {
            const list = offenders
              .map((o) => `  - <${o.selector}> text="${o.text}" size=${o.width}x${o.height}px`)
              .join('\n');
            expect(
              offenders,
              `Tap targets smaller than 44px on ${path} (${projectName}, ${stateLabel}):\n${list}`
            ).toEqual([]);
          }
        };

        await checkTapTargets('default');

        if (projectName === 'phone') {
          const toggle = page.locator('.rsa-nav-toggle');
          if (await toggle.isVisible()) {
            await toggle.click();
            await page.waitForTimeout(100);
            await checkTapTargets('nav open');
            // Close nav again
            await toggle.click();
            await page.waitForTimeout(100);
          }
        }
      }

      // 5. Accessibility: @axe-core/playwright with tags wcag2a, wcag2aa, wcag21a, wcag21aa
      const axeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      const seriousOrCritical = axeResults.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical'
      );

      if (seriousOrCritical.length > 0) {
        const summary = seriousOrCritical
          .map((v) => {
            const targets = v.nodes.flatMap((n) => n.target).join(', ');
            return `  - Rule ID: ${v.id} | Impact: ${v.impact} | Help: ${v.help}\n    Target selectors: ${targets}`;
          })
          .join('\n');
        expect(
          seriousOrCritical,
          `Accessibility violations with serious or critical impact on ${path} (${projectName}):\n${summary}`
        ).toEqual([]);
      }
    } finally {
      // 6. Full-page screenshot attached to the test (testInfo.attach), not a snapshot comparison
      try {
        const screenshot = await page.screenshot({ fullPage: true });
        await testInfo.attach('full-page-screenshot', {
          body: screenshot,
          contentType: 'image/png',
        });
      } catch {
        // Continue even if screenshot could not be captured
      }
    }
  });
}

test.describe('Extra tests', () => {
  test('payment pages and public pricing return 200 with navigation links', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');

    const paymentPages = ['/contact/', '/support/', '/refund/', '/delivery/', '/pricing/'];
    const legalLinks = [
      ['Contact', '/contact/'],
      ['Support', '/support/'],
      ['Refund', '/refund/'],
      ['Delivery', '/delivery/'],
      ['Privacy', '/privacy/'],
      ['Terms', '/terms/'],
      ['Pricing', '/pricing/'],
    ];

    for (const path of paymentPages) {
      const response = await page.goto(path);
      expect(response?.status(), `Expected status 200 for ${path}`).toBe(200);
      for (const [label, href] of legalLinks) {
        const link = page.locator(`footer a[href="${href}"]`);
        await expect(link, `Footer ${label} link missing on ${path}`).toHaveCount(1);
        await expect(link).toHaveText(label);
      }
    }

    // Pricing is linked from the footer only (Aravind 2026-11-23): no header nav link.
    for (const path of [...PAGES, ...paymentPages]) {
      await page.goto(path);
      await expect(page.locator('header a[href="/pricing/"]')).toHaveCount(0);
      await expect(page.locator('footer a[href="/pricing/"]')).toHaveCount(1);
    }

    // Launch pricing is public and indexed: India (INR) and Outside India (USD) prices, labelled; no purchase button yet.
    const pricing = await page.request.get('/pricing/');
    expect(pricing.status()).toBe(200);
    const html = await pricing.text();
    for (const text of ['₹299', '₹629', '₹1,299', '30 days', '90 days', '365 days', 'Get course news by email', 'One Data Analyst track: SQL, with Python or R', 'Everyone learns SQL. Then choose Python, R or both. Start free in SQL, Python or R today. The paid SQL with Python courses open first, and the paid R courses follow.', 'Outside India:', '$12', '$29', '$79', 'less than 20% of the paid lessons', 'Prices go up once: after all 16 SQL with Python courses and their certificate are open, and no sooner than 90 days after paid courses open.']) {
      expect(html).toContain(text);
    }
    expect(html).not.toContain('[TBD]');
    expect(html).not.toContain('noindex');
    expect(html).toContain('One pass for every paid course');
    expect(html, 'no launch date on the pricing page').not.toContain('January 2027');
    const emailLinks = page.getByRole('link', { name: 'Get course news by email', exact: true });
    await expect(emailLinks).toHaveCount(2);
    for (const link of await emailLinks.all()) await expect(link).toHaveAttribute('href', '/#signup');
    await expect(page.locator('#data-analyst .rsa-card-title')).toHaveText(['The SQL core', 'Python route', 'R route']);
    const sitemap = await page.request.get('/sitemap-0.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain('/pricing/');
  });

  test('no page states a date for the paid courses, or more than one track', async ({ request }) => {
    for (const path of ['/', '/pricing/', '/courses/', '/courses/intro-sql/', '/courses/intro-python/', '/courses/intro-r/', '/courses/dplyr/', '/courses/ggplot2/', '/roadmap/', '/terms/', '/help/', '/delivery/', '/support/', '/how-we-teach/', '/llms.txt']) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const body = await response.text();
      expect(body, path).not.toMatch(/January 2027|2027-01|Coming 2027|coming in 2027/);
      expect(body, path).not.toMatch(/(all|both|three|every|the) paid tracks?\b|R track|Python track/i);
      // The box these links lead to is monthly course news, not one launch email (26 December 2026).
      expect(body, path).not.toMatch(/email when paid courses open|launch email|We'll email you when new courses open/i);
    }
    expect(await (await request.get('/help/')).text()).toContain('<a href="/#signup">Get course news by email</a>');
  });

  test('help centre: 200, anchors, inbound links and sitemap', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');

    const response = await page.goto('/help/');
    expect(response?.status(), 'Expected status 200 for /help/').toBe(200);
    await expect(page.locator('h1')).toHaveText('Help center');

    // Every section index link points at an element that exists.
    const indexHrefs = await page
      .locator('.help-index a')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    expect(indexHrefs.length).toBeGreaterThan(0);
    for (const href of indexHrefs) {
      expect(href.startsWith('#'), `Unexpected index link ${href}`).toBe(true);
      const id = href.slice(1);
      await expect(page.locator(`[id="${id}"]`), `Missing target for ${href}`).toHaveCount(1);
    }

    // Every question is an h3 with its own stable anchor; the refund anchor
    // is the one Pricing links to.
    const questionIds = await page
      .locator('.qa-item h3[id]')
      .evaluateAll((headings) => headings.map((heading) => heading.id));
    expect(questionIds.length).toBeGreaterThan(0);
    expect(new Set(questionIds).size, 'Question anchors must be unique').toBe(questionIds.length);
    expect(questionIds).toContain('can-i-get-a-refund-on-a-3-month-pass');

    // Deep links resolve.
    for (const id of ['getting-started', 'refunds']) {
      await page.goto('/');
      const deep = await page.goto(`/help/#${id}`);
      expect(deep?.status(), `Expected status 200 for /help/#${id}`).toBe(200);
      await expect(page.locator(`[id="${id}"]`), `Missing anchor #${id}`).toHaveCount(1);
    }

    // Linked from Support, Contact, the footer (Help column) and Pricing.
    const linkChecks = [
      ['/support/', '.page-head a[href="/help/"]', 'Help center'],
      ['/contact/', '.page-head a[href="/help/"]', 'Help center'],
      ['/', 'footer a[href="/help/"]', 'Help center'],
      ['/pricing/', 'a[href="/help/#refunds"]', 'See the refund questions'],
    ];
    for (const [path, selector, label] of linkChecks) {
      await page.goto(path);
      const link = page.locator(selector);
      await expect(link, `Missing "${label}" link on ${path}`).toHaveCount(1);
      await expect(link).toHaveText(label);
      expect(await link.getAttribute('href'), `Wrong href for "${label}" on ${path}`).toBeTruthy();
    }

    // In the sitemap.
    const sitemap = await page.request.get('/sitemap-0.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain('/help/');
  });

  test('404 page returns 404 and shows "Page not found" h1', async ({ page }) => {
    const response = await page.goto('/does-not-exist/');
    expect(response?.status()).toBe(404);
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText('Page not found');
  });

  test('phone menu toggle', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'phone', 'Phone project only');
    await page.goto('/');

    const toggle = page.locator('.rsa-nav-toggle');
    const navLinks = page.locator('.rsa-nav-links');

    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(navLinks).toBeHidden();

    await toggle.click();

    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveText('Close');
    await expect(navLinks).toBeVisible();
  });

  test('educators form validation and submission', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
    await page.goto('/educators/');

    const form = page.locator('form[name="educators"]');
    const submitBtn = form.locator('button[type="submit"]');
    const nameInput = page.locator('#ed-name');
    const emailInput = page.locator('#ed-email');
    const instInput = page.locator('#ed-inst');
    const alert = page.locator('#form-error-summary');

    // Submitting empty
    await submitBtn.click();

    await expect(alert).toBeVisible();
    await expect(alert).toHaveText('Please fill in the fields marked below.');
    await expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    await expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    await expect(instInput).toHaveAttribute('aria-invalid', 'true');
    await expect(nameInput).toBeFocused();

    // Fill valid values
    await nameInput.fill('Jane Doe');
    await emailInput.fill('jane@university.edu');
    await instInput.fill('State University');

    let requestBody: string | null = null;
    await page.route('**/thanks/', async (route) => {
      const req = route.request();
      requestBody = req.postData();
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!DOCTYPE html><html><body><h1>Thank you</h1></body></html>',
      });
    });

    await submitBtn.click();

    await expect.poll(() => requestBody).not.toBeNull();
    expect(requestBody).toContain('form-name=educators');
  });

  // Cards in the same row must line up section by section (badges, title, description, link)
  const alignmentCases = [
    { path: '/', grid: '.course-tiles', parts: ['.tile-picture', '.tile-head', '.tile-title', '.tile-promise', '.tile-meta', '.tile-foot'] },
    { path: '/', grid: '.inside-grid', parts: ['.illustration-frame', 'h3', '.t-muted'] },
    { path: '/courses/', grid: 'section[aria-labelledby="found-h"] .course-tiles', parts: ['.tile-picture', '.tile-head', '.tile-title', '.tile-promise', '.tile-meta', '.tile-foot'] },
    { path: '/educators/', grid: '.rsa-card-grid', parts: ['.rsa-card-title', '.rsa-card-text'] },
    { path: '/', grid: '.home-resource-grid', parts: ['h3', '.t-muted', '.resource-action'] },
  ];
  for (const { path, grid, parts } of alignmentCases) {
    test(`card sections align across a row: ${grid} on ${path}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === 'phone', 'Cards stack in one column on phones');
      await page.goto(path);
      const misaligned = await page.evaluate(({ grid, parts }) => {
        const cards = Array.from(document.querySelector(grid)!.children) as HTMLElement[];
        // group cards by row (same top edge)
        const rows = new Map<number, HTMLElement[]>();
        for (const c of cards) {
          const top = Math.round(c.getBoundingClientRect().top);
          rows.set(top, [...(rows.get(top) || []), c]);
        }
        const issues: string[] = [];
        for (const row of rows.values()) {
          if (row.length < 2) continue;
          for (const part of parts) {
            const tops = row.map((c) => Math.round(c.querySelector(part)!.getBoundingClientRect().top));
            if (Math.max(...tops) - Math.min(...tops) > 1) issues.push(`${part}: tops ${tops.join(', ')}`);
          }
        }
        return issues;
      }, { grid, parts });
      expect(misaligned, `Misaligned card sections in ${grid} on ${path}`).toEqual([]);
    });
  }

  // The two routes carry equal weight: same width, same number of courses, every pair on one line, phones included.
  for (const path of ['/courses/', '/pricing/']) {
    test(`the Python and R routes line up on ${path}`, async ({ page }) => {
      await page.goto(path);
      const routes = page.locator('#data-analyst .track-route');
      await expect(routes).toHaveCount(2);
      await expect(page.locator('#data-analyst .rsa-badge')).toHaveText(['Opens first', 'Follows']);
      await expect(page.locator('#data-analyst .track-core-list li')).toHaveCount(5);
      const [python, r] = await routes.evaluateAll((items) => items.map((item) => ({
        tops: ['.rsa-badge', '.rsa-card-title', '.rsa-card-text'].map((part) => Math.round(item.querySelector(part)!.getBoundingClientRect().top)),
        courses: Array.from(item.querySelectorAll('li')).map((li) => Math.round(li.getBoundingClientRect().top)),
        width: item.getBoundingClientRect().width,
        over: item.scrollWidth - item.clientWidth,
      })));
      expect(python.courses).toHaveLength(11);
      expect(r.courses).toEqual(python.courses);
      expect(r.tops).toEqual(python.tops);
      expect(Math.abs(r.width - python.width)).toBeLessThanOrEqual(1);
      expect([python.over, r.over]).toEqual([0, 0]);
    });
  }
});
