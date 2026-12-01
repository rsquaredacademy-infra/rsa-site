// Shared site data. Edit here, not in pages.

export const nav = [
  { label: 'Courses', href: '/courses/' },
  { label: 'Free resources', href: '/resources/' },
  { label: 'Open source', href: '/open-source/' },
  { label: 'For educators', href: '/educators/' },
  { label: 'About', href: '/about/' },
];

// Main call to action.
export const cta = { label: 'Get updates', href: '/#signup' };

export const contactEmail = 'support@rsquaredacademy.com';
/** WhatsApp/phone contact (Aravind 2026-11-21; shown once the number is activated). */
export const contactPhone = { display: '+91 63617 50386', tel: '+916361750386', wa: '916361750386' };

/** The one WhatsApp URL (pre-filled message). Every wa.me link on the site uses it. */
export const contactWhatsAppUrl = `https://wa.me/${contactPhone.wa}?text=${encodeURIComponent('Hi, I have a question about Rsquared Academy courses')}`;

export const links = {
  status: 'https://status.rsquaredacademy.com', // branded redirect to the UptimeRobot page
  github: 'https://github.com/rsquaredacademy',
  youtube: 'https://www.youtube.com/user/rsquaredin',
  linkedin: 'https://in.linkedin.com/company/rsquared-academy',
  x: 'https://x.com/rsquaredacademy',
  whatsappChannel: 'https://whatsapp.com/channel/0029Vb9cKd7ISTkRY5ThKX0u',
  ebooks: 'https://ebooks.rsquaredacademy.com',
  openCourses: 'https://courses.rsquaredacademy.com/',
  openCoursesRepo: 'https://github.com/rsquaredacademy-infra/open-courses',
  blog: 'https://blog.rsquaredacademy.com',
  feedback: 'https://app.rsquaredacademy.com/intro-r#feedback-title',
};

export const footerColumns = [
  { title: 'Learn', links: [
    { label: 'Courses', href: '/courses/' },
    { label: 'How we teach', href: '/how-we-teach/' },
    { label: 'Free resources', href: '/resources/' },
    { label: 'For educators', href: '/educators/' },
  ] },
  { title: 'Academy', links: [
    { label: 'About', href: '/about/' },
    { label: 'Roadmap', href: '/roadmap/' },
    { label: 'Open source', href: '/open-source/' },
    { label: 'GitHub', href: links.github },
  ] },
  { title: 'Help', links: [
    { label: 'Help centre', href: '/help/' },
    { label: 'Support', href: '/support/' },
    { label: 'Contact', href: '/contact/' },
    { label: 'Service status', href: links.status },
  ] },
  { title: 'Follow', links: [
    { label: 'YouTube', href: links.youtube },
    { label: 'LinkedIn', href: links.linkedin },
    { label: 'X @rsquaredacademy', href: links.x },
    { label: 'WhatsApp channel', href: links.whatsappChannel },
  ] },
];

export const footerLegalLinks = [
  { label: 'Refund', href: '/refund/' },
  { label: 'Delivery', href: '/delivery/' },
  { label: 'Privacy', href: '/privacy/' },
  { label: 'Terms', href: '/terms/' },
];

export type BadgeTone = 'free' | 'soon' | 'neutral';

export const foundationsBadges: { text: string; tone: BadgeTone }[] = [
  { text: 'Free', tone: 'free' },
];

// `short` is used on Home and For educators; `long` on Courses.
// `visual` is the course picture from the app home (Courses page cards).
export const courses = [
  { id: 'intro', eyebrow: 'Course 1', title: 'Introduction to R', visual: 1,
    href: 'https://app.rsquaredacademy.com/intro-r',
    firstLessonSlug: 'why-r',
    short: 'Write your first R code: values, vectors, data frames and functions.',
    long: 'Write your first R code: values, vectors, data frames and functions. No experience needed.' },
  { id: 'dplyr', eyebrow: 'Course 2', title: 'Data Wrangling with dplyr', visual: 2,
    href: 'https://app.rsquaredacademy.com/dplyr',
    firstLessonSlug: 'why-wrangle',
    short: 'Filter, sort, summarise and join data with the dplyr verbs and the pipe.',
    long: 'Filter, sort, summarise and join data with the dplyr verbs and the pipe.' },
  { id: 'ggplot2', eyebrow: 'Course 3', title: 'Data Viz with ggplot2', visual: 3,
    href: 'https://app.rsquaredacademy.com/ggplot2',
    firstLessonSlug: 'why-visualise',
    short: 'Build clear charts layer by layer with ggplot2.',
    long: 'Build clear charts layer by layer with ggplot2, from a first scatter plot to a finished figure.' },
];

// Intro to SQL and Intro to Python on the Courses page (same card as the R
// Foundations). `visual` 4 and 5 are drawn in CourseVisual.astro from each
// course's own data; `lessons` is the course.yml lesson count.
export const languageCourses = [
  { id: 'sql', eyebrow: 'SQL', title: 'Intro to SQL', visual: 4, lessons: 13,
    href: 'https://app.rsquaredacademy.com/intro-sql',
    firstLessonSlug: 'why-sql',
    long: 'Ask a database questions in SQL: select, sort, filter, summarise and join the tables of an online shop.' },
  { id: 'python', eyebrow: 'Python', title: 'Intro to Python', visual: 5, lessons: 11,
    href: 'https://app.rsquaredacademy.com/intro-python',
    firstLessonSlug: 'why-python',
    long: 'Write your first Python: calculations, strings, lists, dictionaries, decisions, loops and functions, then a first pandas chart. No experience needed.' },
];

// "Which course next?" poll. `slug` is the value sent to GA4, never the label.
export const coursePollOptions = [
  { slug: 'excel', label: 'Excel' },
  { slug: 'ai-for-data-analysts', label: 'AI for Data Analysts' },
  { slug: 'statistics', label: 'Statistics' },
  { slug: 'data-science-ml', label: 'Data Science & ML' },
  { slug: 'power-bi', label: 'Power BI' },
  { slug: 'tableau', label: 'Tableau' },
  { slug: 'data-engineering', label: 'Data Engineering' },
  { slug: 'other', label: 'Other' },
] as const;

export const startLessonLabel = 'Start lesson 1 now — no sign-up';

export function startLessonHref(
  course: { href: string; firstLessonSlug: string },
  placement: 'hero' | `course-${string}`,
): string {
  const url = new URL(`${course.href}/${course.firstLessonSlug}`);
  url.search = new URLSearchParams({
    utm_source: 'www',
    utm_medium: 'cta',
    utm_campaign: 'start-lesson-1',
    utm_content: placement,
  }).toString();
  return url.href;
}

// "See how a lesson works": real screenshots of the live lesson player.
// `image` is the file stem under public/images/lessons/ (WebP + PNG fallback).
export const lessonTiles = [
  {
    image: 'lesson-run',
    title: 'Run code in place',
    line: 'Type into the editor and press Run. Your code runs in the page, with nothing to install.',
    alt: "Illustration: three lines of R code, a Run button and a bar chart appearing below",
  },
  {
    image: 'lesson-practice',
    title: 'Fill the gaps',
    line: 'Every lesson moves from a worked example to code you complete yourself.',
    alt: 'Illustration: a line of ggplot2 code with a highlighted blank and geom_col() filling it, above a bar chart',
  },
  {
    image: 'lesson-feedback',
    title: 'Instant feedback',
    line: 'A correct answer turns green and explains the result in plain words.',
    alt: 'Illustration: R code that computes an average, with a green Correct banner explaining the result',
  },
  {
    image: 'lesson-hints',
    title: 'Hints when stuck',
    line: 'A wrong answer says what to check, and a hint is one click away.',
    alt: 'Illustration: a filter() call with a mistake, a Not yet message and a hint saying to use == to compare',
  },
  {
    image: 'lesson-diagram',
    title: 'Step-through diagrams',
    line: 'Watch each step change the table, one row group at a time.',
    alt: 'Illustration: a small table grouped by store with group_by(), then summarised into one row per store',
  },
  {
    image: 'lesson-datasets',
    title: 'Datasets beside code',
    line: 'Open both course datasets, with their columns and first rows, beside your code.',
    alt: 'Illustration: a Datasets panel listing four columns and their types, beside a code card',
  },
];

// Paid tracks. One business dataset (ShopVibe) runs through every course.
// `curriculum` is one course per bullet on the pricing and courses cards.
export const paidTracks = [
  {
    id: 'data-analyst-with-r',
    title: 'Data Analyst with R',
    summary: 'Start with R, then work through analyst tasks on a realistic online shop dataset.',
    curriculum: [
      'RFM and customer segmentation',
      'SQL in R',
      'Market basket analysis',
      'A/B testing',
      'Capstone',
    ],
    note: 'Builds on the free Introduction to R, dplyr and ggplot2 courses.',
  },
  {
    id: 'data-analyst-with-python',
    title: 'Data Analyst with Python',
    summary: 'Work through analyst tasks in Python, on the same realistic online shop dataset.',
    curriculum: [
      'RFM and customer segmentation',
      'SQL in Python',
      'Market basket analysis',
      'A/B testing',
      'Capstone',
    ],
    note: 'The same modules as the R track, written in Python.',
  },
  {
    id: 'sql-for-data-analysts',
    title: 'SQL for Data Analysts',
    summary: 'Query the ShopVibe database and build the customer analysis analysts use.',
    curriculum: [
      'Querying, joins and aggregation',
      'Text, dates and CASE',
      'Window functions and CTEs',
      'RFM, cohorts and retention',
      'Capstone',
    ],
    note: 'Uses the ShopVibe dataset from the other tracks.',
  },
];
