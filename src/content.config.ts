import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const learn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/learn' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    language: z.enum(['sql', 'python']),
    kicker: z.string(),
    datePublished: z.coerce.date(),
    dateModified: z.coerce.date(),
    cover: z.string().regex(/^\/learn\/[a-z0-9-]+\/cover\.png$/),
    faq: z.object({ question: z.string(), answer: z.string() }).optional(),
    course: z.object({ name: z.string(), url: z.url() }),
    draft: z.boolean(),
  }),
});

export const collections = { learn };
