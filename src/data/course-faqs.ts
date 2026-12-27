import { courses } from './site';

export interface CourseFaq {
  question: string;
  answer: string;
}

// The app's course times (lessons · chapters · hours on its course cards).
const courseHours = { intro: 'about 2 hours', dplyr: 'about 3 hours', ggplot2: 'about 4 hours' };

const nextCourses = {
  intro: 'Continue with Data Wrangling with dplyr, then Data Viz with ggplot2.',
  dplyr: 'Continue with Data Viz with ggplot2 to turn your data into charts.',
  ggplot2: 'Practice with your own data, or read our free eBooks to explore more R topics.',
};

// Keep the visible answers and FAQPage JSON-LD on the same source of truth.
export const freeCoursePages = courses.map((course) => {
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
  return { ...course, slug, detailsHref: `/courses/${slug}/`, faqs };
});
