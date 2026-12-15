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
    { label: 'Help center', href: '/help/' },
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
export const courses = [
  { id: 'intro', eyebrow: 'Course 1', title: 'Introduction to R',
    href: 'https://app.rsquaredacademy.com/intro-r',
    firstLessonSlug: 'why-r',
    short: 'Write your first R code: values, vectors, data frames and functions.',
    long: 'Write your first R code: values, vectors, data frames and functions. No experience needed.' },
  { id: 'dplyr', eyebrow: 'Course 2', title: 'Data Wrangling with dplyr',
    href: 'https://app.rsquaredacademy.com/dplyr',
    firstLessonSlug: 'why-wrangle',
    short: 'Filter, sort, summarize and join data with the dplyr verbs and the pipe.',
    long: 'Filter, sort, summarize and join data with the dplyr verbs and the pipe.' },
  { id: 'ggplot2', eyebrow: 'Course 3', title: 'Data Viz with ggplot2',
    href: 'https://app.rsquaredacademy.com/ggplot2',
    firstLessonSlug: 'why-visualise',
    short: 'Build clear charts layer by layer with ggplot2.',
    long: 'Build clear charts layer by layer with ggplot2, from a first scatter plot to a finished figure.' },
];

// The six course cards on Home, Courses and Roadmap, SQL first (then Python, R),
// with the app's titles, counts and badges (app.rsquaredacademy.com home).
// `promise` is the app card's outcome line, word for word (approved app copy,
// including its spelling). Counts are the app's lessons · chapters · hours.
// `utmId` keeps the links' existing utm values (course-intro, sql-open, …).
// The previews are drawn by CoursePreview.astro from course-previews.json.
export interface AppCourse {
  id: 'intro-r' | 'dplyr' | 'ggplot2' | 'intro-sql' | 'intro-python' | 'rfm';
  /** Color set (--course-N), the same per course as in the app. */
  accent: number;
  language: 'SQL' | 'Python' | 'R';
  title: string;
  promise: string;
  lessons: number;
  chapters: number;
  hours: string;
  status: 'free' | 'soon';
  /** The app course home. */
  href: string;
  /** Free courses: the first lesson, for the "Start the course" button. */
  firstLessonSlug?: string;
  /** A www page about the course, when there is one (the R courses). */
  detailsHref?: string;
  /** The fine line beside the button, as on the app card. */
  note: string;
  utmId: string;
}

export const appCourses: AppCourse[] = [
  { id: 'intro-sql', accent: 4, language: 'SQL', utmId: 'sql', title: 'Intro to SQL', status: 'free',
    promise: 'Pull the numbers a business needs straight from its database with SQL.',
    lessons: 13, chapters: 3, hours: 'about 2.5 hours',
    href: 'https://app.rsquaredacademy.com/intro-sql', firstLessonSlug: 'why-sql',
    note: 'No experience needed' },
  { id: 'intro-python', accent: 5, language: 'Python', utmId: 'python', title: 'Introduction to Python', status: 'free',
    promise: 'Automate everyday business calculations with reusable Python code you can trust.',
    lessons: 11, chapters: 3, hours: 'about 3.5 hours',
    href: 'https://app.rsquaredacademy.com/intro-python', firstLessonSlug: 'why-python',
    note: 'After Intro to SQL, or jump in' },
  { id: 'intro-r', accent: 1, language: 'R', utmId: 'intro', title: 'Introduction to R', status: 'free',
    promise: 'Use R to answer simple business questions and show the result in a clear chart.',
    lessons: 12, chapters: 3, hours: 'about 2 hours',
    href: 'https://app.rsquaredacademy.com/intro-r', firstLessonSlug: 'why-r', detailsHref: '/courses/intro-r/',
    note: 'No experience needed' },
  { id: 'dplyr', accent: 2, language: 'R', utmId: 'dplyr', title: 'Data Wrangling with dplyr', status: 'free',
    promise: 'Turn messy, scattered tables into the clean summary a manager asks for.',
    lessons: 15, chapters: 3, hours: 'about 3 hours',
    href: 'https://app.rsquaredacademy.com/dplyr', firstLessonSlug: 'why-wrangle', detailsHref: '/courses/dplyr/',
    note: 'After Introduction to R, or jump in' },
  { id: 'ggplot2', accent: 3, language: 'R', utmId: 'ggplot2', title: 'Data Viz with ggplot2', status: 'free',
    promise: 'Pick the right chart for a business question and make it ready to present.',
    lessons: 13, chapters: 3, hours: 'about 4 hours',
    href: 'https://app.rsquaredacademy.com/ggplot2', firstLessonSlug: 'why-visualise', detailsHref: '/courses/ggplot2/',
    note: 'After dplyr, or jump in' },
  { id: 'rfm', accent: 6, language: 'R', utmId: 'rfm', title: 'RFM customer segmentation', status: 'soon',
    promise: "Find your most valuable customers, and the ones you're about to lose.",
    lessons: 10, chapters: 3, hours: 'about 2.5 hours',
    href: 'https://app.rsquaredacademy.com/rfm',
    note: '10 lessons planned' },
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

export const startLessonLabel = 'Start the course now — no sign-up';
/** The main button on Home (and Courses): it names the course it opens. */
export const heroLabel = 'Start Intro to SQL: no sign-up';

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
    title: 'Run R in place',
    line: 'Type into the editor and press Run. R runs in the page, with nothing to install.',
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
    line: 'Watch each dplyr step change the table, one row group at a time.',
    alt: 'Illustration: a small table grouped by store with group_by(), then summarized into one row per store',
  },
  {
    image: 'lesson-datasets',
    title: 'Datasets beside code',
    line: 'Open both course datasets, with their columns and first rows, beside your code.',
    alt: 'Illustration: a Datasets panel listing four columns and their types, beside a code card',
  },
];

// One Data Analyst track (Aravind, 2026-12-15): SQL for everyone, then Python, R or both.
// Courses and their order come from the catalog approved on 2026-12-07; the two routes pair up row by row.
// The paid courses use one business dataset (ShopVibe).
export const dataAnalystTrack = {
  title: 'One Data Analyst track: SQL, with Python or R',
  text: 'Everyone learns SQL. Then choose Python, R or both. SQL with Python opens first. SQL with R follows soon.',
  core: {
    title: 'The SQL core',
    text: 'Everyone starts here: SQL, then spreadsheet formulas.',
    courses: ['Intro to SQL (free)', 'SQL joins and subqueries', 'Window functions and CTEs', 'Text, dates and CASE in SQL', 'Spreadsheet formulas for analysts'],
  },
  routes: [
    {
      id: 'route-python', badge: 'Opens first', title: 'Python route', text: 'The analyst skills, in Python.',
      courses: ['Introduction to Python (free)', 'pandas', 'Data cleaning in Python', 'Charts in Python', 'SQL in Python', 'Statistics for analysts', 'A/B testing in Python', 'Customer analytics', 'Reporting and storytelling', 'AI-assisted analysis', 'Capstone'],
    },
    {
      id: 'route-r', badge: 'Follows soon', title: 'R route', text: 'The same analyst skills, in R.',
      courses: ['Introduction to R (free)', 'Data Wrangling with dplyr (free)', 'Importing and cleaning data in R', 'Data Viz with ggplot2 (free)', 'SQL in R', 'Statistics for analysts', 'A/B testing in R', 'Customer analytics', 'Reporting and storytelling', 'AI-assisted analysis', 'Capstone'],
    },
  ],
  note: "Courses marked free are open now. The paid courses aren't open yet.",
};
