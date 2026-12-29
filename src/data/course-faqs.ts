import { appCourses, courses } from './site';
import type { AppCourse } from './site';

export interface CourseFaq {
  question: string;
  answer: string;
}

export interface ReportPreview {
  heading: string;
  sentence: string;
  label: string;
}

export interface FreeCoursePage {
  id: string;
  slug: string;
  title: string;
  lead: string;
  language: string;
  hours: string;
  lessons: number;
  href: string;
  firstLessonSlug: string;
  detailsHref: string;
  faqs: CourseFaq[];
  report?: ReportPreview;
  metaTitle?: string;
  metaDescription?: string;
}

// The app's course times (lessons · chapters · hours on its course cards).
const courseHours = { intro: 'about 2 hours', dplyr: 'about 3 hours', ggplot2: 'about 4 hours' };

const nextCourses = {
  intro: 'Continue with Data Wrangling with dplyr, then Data Viz with ggplot2.',
  dplyr: 'Continue with Data Viz with ggplot2 to turn your data into charts.',
  ggplot2: 'Practice with your own data, or read our free eBooks to explore more R topics.',
};

const sqlCourse = appCourses.find((course) => course.id === 'intro-sql') as AppCourse;
const pythonCourse = appCourses.find((course) => course.id === 'intro-python') as AppCourse;

const openIntros = `Intro to SQL (all ${sqlCourse.lessons} lessons) and Introduction to Python (all ${pythonCourse.lessons} lessons) are open now.`;

const freeIntros = {
  'intro-sql': {
    name: 'Intro to SQL',
    install: 'SQL',
    firstStep: 'starts with a look at the shop\'s data, and you write your first query in lesson 1',
    after: `Continue with Introduction to Python or Introduction to R. Our introductions to SQL, Python and R are free forever. ${openIntros} Get course news by email. We'll also tell you when paid courses open.`,
    noInstall: 'You do not need to install SQL, a database server or any software to take this course.',
    metaTitle: 'Intro to SQL: free course for beginners',
    metaDescription: 'Intro to SQL is a free course that teaches you to pull the numbers a business needs straight from its database with SQL, in your browser.',
    report: {
      heading: "Build the shop owner's report",
      sentence: "This is one of its four sections, shown with 2025 example data. You'll write the query for your own with 2026 orders.",
      label: 'ShopVibe is a made-up shop.',
    },
  },
  'intro-python': {
    name: 'Introduction to Python',
    install: 'Python',
    firstStep: 'starts with why analysts use Python, and you write your first line of code in lesson 1',
    after: `If you have not taken Intro to SQL yet, take it next. Our introductions to SQL, Python and R are free forever. ${openIntros} Get course news by email. We'll also tell you when paid courses open.`,
    noInstall: 'You do not need to install Python, pandas or any packages to take this course.',
    metaTitle: 'Introduction to Python: free course',
    metaDescription: 'Introduction to Python is a free course that teaches you to automate everyday business calculations with reusable Python code you can trust.',
    report: {
      heading: "Build the shop owner's report",
      sentence: "This comes from its last section, shown with 2025 example data. You'll draw your own chart from the October 2026 sales file.",
      label: 'ShopVibe is a made-up shop.',
    },
  },
} as const;

const reportPages: FreeCoursePage[] = [sqlCourse, pythonCourse].map((course) => {
  const copy = freeIntros[course.id as keyof typeof freeIntros];
  const faqs: CourseFaq[] = [
    {
      question: `Is the ${copy.name} course free?`,
      answer: `Yes. ${course.title} is free forever. You can start without signing up.`,
    },
    {
      question: `Do I need to install ${copy.install}?`,
      answer: `No. You write and run ${copy.install} in your browser, with instant feedback. ${copy.noInstall}`,
    },
    {
      question: 'How long does it take?',
      answer: `The course takes ${course.hours}, at your own pace, across ${course.lessons} lessons. Work through the lessons and exercises, and take breaks between lessons as you need.`,
    },
    {
      question: 'Do I get a certificate?',
      answer: 'This free course does not include a certificate.',
    },
    {
      question: 'Is it for complete beginners?',
      answer: `Yes. Beginners are welcome. ${copy.name} ${copy.firstStep}. You do not need any programming experience.`,
    },
    {
      question: 'What comes after this course?',
      answer: copy.after,
    },
    {
      question: 'Can I use it on my phone?',
      answer: 'Yes. The lessons work in any modern browser, including on a phone. They work best on a tablet, laptop or desktop, where there is room to read and edit code.',
    },
    {
      question: 'Do I need to sign up to start?',
      answer: 'No. Use the start button to open the first lesson and begin without an account.',
    },
  ];
  return {
    id: course.id,
    slug: course.id,
    title: course.title,
    lead: course.promise,
    language: course.language,
    hours: course.hours,
    lessons: course.lessons,
    href: course.href,
    firstLessonSlug: course.firstLessonSlug ?? '',
    detailsHref: course.detailsHref ?? `/courses/${course.id}/`,
    faqs,
    report: { ...copy.report },
    metaTitle: copy.metaTitle,
    metaDescription: copy.metaDescription,
  };
});

// Keep the visible answers and FAQPage JSON-LD on the same source of truth.
const rCoursePages: FreeCoursePage[] = courses.map((course) => {
  const slug = course.id === 'intro' ? 'intro-r' : course.id;
  const name = course.id === 'intro' ? 'Intro to R' : course.id;
  const faqs: CourseFaq[] = [
    {
      question: `Is the ${name} course free?`,
      answer: `Yes. ${course.title} is free forever. You can start without signing up.`,
    },
    {
      question: 'Do I need to install R?',
      answer: 'No. You write and run R in your browser, with instant feedback. You do not need to install R, RStudio or any packages to take this course.',
    },
    {
      question: 'How long does it take?',
      answer: `The course takes ${courseHours[course.id as keyof typeof courseHours]}, at your own pace. Work through the lessons and exercises, and take breaks between lessons as you need.`,
    },
    {
      question: 'Do I get a certificate?',
      answer: 'This free course does not include a certificate.',
    },
    {
      question: 'Is it for complete beginners?',
      answer: course.id === 'intro'
        ? 'Yes. Introduction to R starts with your first line of code. You do not need any programming experience.'
        : `You do not need experience with ${course.id}, but you should know basic R: values, vectors and data frames. If you are new to programming, take our free Introduction to R course first.`,
    },
    {
      question: 'What comes after this course?',
      answer: `${nextCourses[course.id as keyof typeof nextCourses]} Our introductions to SQL, Python and R are free forever. Intro to SQL (all 13 lessons) and Introduction to Python (all 11 lessons) are open now. Get course news by email. We'll also tell you when paid courses open.`,
    },
    {
      question: 'Can I use it on my phone?',
      answer: 'Yes. The lessons work in any modern browser, including on a phone. They work best on a tablet, laptop or desktop, where there is room to read and edit code.',
    },
    {
      question: 'Do I need to sign up to start?',
      answer: 'No. Use the start button to open the first lesson and begin without an account.',
    },
  ];
  const app = appCourses.find((item) => item.id === course.id);
  return {
    id: course.id,
    slug,
    title: course.title,
    lead: course.long,
    language: 'R',
    hours: courseHours[course.id as keyof typeof courseHours],
    lessons: app?.lessons ?? 12,
    href: course.href,
    firstLessonSlug: course.firstLessonSlug,
    detailsHref: `/courses/${slug}/`,
    faqs,
  };
});

export const freeCoursePages: FreeCoursePage[] = [...reportPages, ...rCoursePages];
