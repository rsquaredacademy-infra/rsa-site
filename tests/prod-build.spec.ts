import { test, expect } from '@playwright/test';
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

// A second build with the e2e switch off, to check what production ships.
const OUT_DIR = 'dist-prod';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test.describe('production build', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(300_000);

  test.beforeAll(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
    rmSync(OUT_DIR, { recursive: true, force: true });
    execSync(`npx astro build --outDir ${OUT_DIR}`, {
      stdio: 'pipe',
      env: { ...process.env, PUBLIC_TURNSTILE_TEST: '' },
    });
  });
  test.afterAll(() => rmSync(OUT_DIR, { recursive: true, force: true }));

  test('W17-11: no Turnstile test keys or test-mode branch in any shipped file', async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
    const text = files(OUT_DIR)
      .filter((file) => /\.(html|js|mjs|css|json|xml|txt)$/.test(file))
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');
    expect(text).not.toContain('1x00000000000000000000AA');
    expect(text).not.toContain('2x00000000000000000000AB');
    expect(text).not.toContain('turnstile-test-mode');
    expect(text).not.toContain('testMode:"pass"');
    // The real public site key is what ships.
    expect(text).toContain('0x4AAAAAAF8S08JtgwM8pxF9');
  });

  test('public pricing is emitted, indexed and contains launch prices', async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
    expect(existsSync(join(OUT_DIR, 'pricing', 'index.html'))).toBe(true);
    const pricing = readFileSync(join(OUT_DIR, 'pricing', 'index.html'), 'utf8');
    for (const price of ['₹299', '₹629', '₹1,299', '$12', '$29', '$79']) {
      expect(pricing).toContain(price);
    }
    expect(pricing).not.toContain('noindex');
    for (const file of files(OUT_DIR).filter((f) => f.endsWith('.html'))) {
      expect(readFileSync(file, 'utf8'), file).not.toContain('[TBD]');
    }
    expect(readFileSync(join(OUT_DIR, 'sitemap-0.xml'), 'utf8')).toContain('/pricing/');
  });

  test('W17-02: no page calls the synthetic course data real', async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
    const html = files(OUT_DIR)
      .filter((file) => file.endsWith('.html'))
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');
    expect(html).not.toMatch(/real (dataset|online shop|data\b)/i);
    expect(html).not.toMatch(/small, real\b/i);
  });

  test('refreshed home is indexed and retired mock routes are absent', async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
    const sitemap = files(OUT_DIR).filter((file) => /sitemap.*\.xml$/.test(file))
      .map((file) => readFileSync(file, 'utf8')).join('\n');
    const home = readFileSync(join(OUT_DIR, 'index.html'), 'utf8');
    expect(home).not.toContain('noindex');
    expect(home).toContain('<title>Rsquared Academy</title>');
    expect(home).toContain('https://www.rsquaredacademy.com/');
    expect(home).toContain('Free interactive courses in R, SQL and Python for data analysis, with instant feedback. Nothing to install, no sign-up.');
    expect(sitemap).toContain('<loc>https://www.rsquaredacademy.com/</loc>');
    for (const direction of ['a', 'b']) {
      expect(existsSync(join(OUT_DIR, `mock-${direction}`, 'index.html'))).toBe(false);
      expect(sitemap).not.toContain(`/mock-${direction}/`);
    }
  });

  test('course cards: the six previews are drawn with their question headlines', async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Desktop project only');
    for (const page of ['index.html', join('courses', 'index.html')]) {
      const html = readFileSync(join(OUT_DIR, page), 'utf8');
      for (const id of ['intro-r', 'dplyr', 'ggplot2', 'intro-sql', 'intro-python', 'rfm']) {
        const svg = html.match(new RegExp(String.raw`<svg[^>]*data-preview="${id}"[^>]*>[\s\S]*?</svg>`));
        expect(svg, `${id} preview on ${page}`).not.toBeNull();
        expect(svg![0]).toMatch(/aria-label="[^"]+\?[^"]+"/);
        // Colours sit in style attributes: SVG fill attributes can't read var().
        expect(svg![0]).not.toMatch(/ fill="/);
      }
    }
  });
});
