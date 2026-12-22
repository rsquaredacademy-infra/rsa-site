// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { pricingPublished } from './src/data/payment.ts';
import learnMarkdown from './src/lib/learn-markdown.mjs';
import { satteri } from '@astrojs/markdown-satteri';

// The public pricing page source lives in src/routes/pricing.astro.
/** @type {import('astro').AstroIntegration} */
const pricingRoute = {
  name: 'pricing-route',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      if (pricingPublished) {
        injectRoute({ pattern: '/pricing', entrypoint: './src/routes/pricing.astro' });
      }
    },
  },
};

export default defineConfig({
  site: 'https://www.rsquaredacademy.com',
  trailingSlash: 'always',
  markdown: {
    processor: satteri({
      features: { smartPunctuation: false },
      hastPlugins: [learnMarkdown],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    pricingRoute,
    sitemap({
      filter: (page) =>
        !page.includes('/stay-subscribed/') &&
        !page.includes('/s/ig/') &&
        (pricingPublished || !page.includes('/pricing/')),
    }),
  ],
});
