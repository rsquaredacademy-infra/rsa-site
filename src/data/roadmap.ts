// The roadmap's course cards come from appCourses in site.ts (CourseTiles).
export const plannedTopics = [
  { title: 'Analysis', items: [
    { title: 'Excel', icon: 'table' },
    { title: 'Statistics for Analysts', icon: 'chart' },
    { title: 'Domain tracks', icon: 'layers' },
  ] },
  { title: 'Machine learning', items: [
    { title: 'AI for Data Analysts', icon: 'spark' },
    { title: 'Data Science & Machine Learning', note: 'Exploring', icon: 'nodes' },
  ] },
  { title: 'Engineering & BI', items: [{ title: 'BI dashboards', icon: 'dashboard' }] },
];
export const roadmapFeatures = [
  { image: 'plan', title: 'Plan it', line: 'Break down the question before you write the SQL.', href: 'intro-sql/first-visits', alt: 'The live Plan it card asks about the result row, columns, tables, included rows and order.' },
  { image: 'recap', title: 'What did I just do?', line: 'After a correct answer, see what each SQL clause did.', href: 'intro-sql/first-visits', alt: 'A correct SQL answer reveals a recap explaining SELECT, FROM and LIMIT.' },
  { image: 'stepthrough', title: 'Step-through examples', line: 'Move one step at a time and watch the table change.', href: 'dplyr/filter-predict', alt: 'The production step-through highlights Large sales as filter() keeps the matching rows.' },
  { image: 'hints', title: 'Hints when you need them', line: 'Get a nudge, try again and check your understanding.', href: 'intro-sql/first-visits', alt: 'Two real exercise hints suggest using Plan it and choosing the requested columns.' },
  { image: 'datasets', title: 'Datasets beside your code', line: 'Inspect the columns and first rows without leaving the lesson.', href: 'dplyr/filter-predict', alt: 'The live Datasets panel shows sales.csv, its row and column counts, and a preview of its first rows.' },
  { image: 'run', title: 'Run it in your browser', line: 'Write code and inspect its output, with nothing to install.', href: 'intro-sql/first-visits', alt: 'Real SQL editor, Run button and result table: SELECT 2 + 3 AS total returns 5.' },
];
