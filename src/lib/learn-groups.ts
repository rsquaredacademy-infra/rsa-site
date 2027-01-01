/**
 * The Learn list page sorts its articles by the reader's problem.
 * A published article that is missing here, or listed twice, stops the build.
 */
export interface LearnItem {
  slug: string;
  /** Sentences of the description shown in the list (default 1). */
  sentences?: number;
}
export interface LearnGroup { id: string; title: string; items: LearnItem[] }

/** Shown with its example at the top of the page. */
export const featuredSlug = 'sql-equals-null-returns-no-rows';

export const learnGroups: LearnGroup[] = [
  { id: 'missing', title: 'Rows are missing', items: [
    { slug: 'sql-between-misses-last-day' },
    { slug: 'pandas-equals-nan-empty-isna' },
    { slug: 'pandas-groupby-drops-missing-keys' },
  ] },
  { id: 'totals', title: 'Totals look wrong', items: [
    { slug: 'sql-sum-returns-null-not-zero' },
    { slug: 'pandas-merge-more-rows' },
    { slug: 'sqlite-column-not-in-group-by' },
  ] },
  { id: 'sorting', title: 'Sorting and dates', items: [
    { slug: 'sql-order-by-sorts-numbers-as-text' },
    { slug: 'sqlite-order-by-nulls-last' },
    { slug: 'sqlite-no-datediff-days-between-dates', sentences: 2 },
  ] },
  { id: 'values', title: 'Numbers and text', items: [
    { slug: 'sql-round-drops-trailing-zeros' },
    { slug: 'sqlite-like-case-insensitive' },
    { slug: 'pandas-nan-turns-integers-into-floats' },
  ] },
  { id: 'conditions', title: 'A condition fails', items: [
    { slug: 'sql-misuse-of-aggregate-in-where' },
    { slug: 'python-if-x-equals-a-or-b-always-true' },
  ] },
];

export function checkLearnGroups(published: string[]) {
  const listed = [featuredSlug, ...learnGroups.flatMap(({ items }) => items.map(({ slug }) => slug))];
  const problems = [
    ...published.filter((slug) => !listed.includes(slug)).map((slug) => `${slug}: not in a group`),
    ...listed.filter((slug) => !published.includes(slug)).map((slug) => `${slug}: no such article`),
    ...listed.filter((slug, i) => listed.indexOf(slug) !== i).map((slug) => `${slug}: listed twice`),
  ];
  if (problems.length) throw new Error(`src/lib/learn-groups.ts\n${problems.join('\n')}`);
}
