import { getCollection } from 'astro:content';

export async function learnArticles() {
  const includeDrafts = import.meta.env.DEV || import.meta.env.LEARN_DRAFTS === '1';
  return (await getCollection('learn', ({ data }) => includeDrafts || !data.draft))
    .sort((a, b) => b.data.datePublished.getTime() - a.data.datePublished.getTime()
      || a.data.slug.localeCompare(b.data.slug));
}

// Production needs a published article; dev and LEARN_DRAFTS include drafts.
export async function learnEnabled() {
  return (await learnArticles()).length > 0;
}

export const languageName = { sql: 'SQL', python: 'Python' } as const;

export function firstSentence(description: string) {
  return description.match(/^.*?[.!?](?:\s|$)/)?.[0].trim() ?? description;
}
