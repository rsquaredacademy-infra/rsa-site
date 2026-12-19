// The words on the course card previews: the same questions and captions as
// the app home's cards. Numbers come from course-previews.json (generated from
// the app's course files; see its _source field).
import data from './course-previews.json';
import type { AppCourse } from './site';

export const previewCopy: Record<AppCourse['id'], { headline: string; caption: string }> = {
  'intro-r': {
    headline: 'How busy is a Vancouver day?',
    caption: `Example output · customers per day, 1–${data['intro-r'].days} March`,
  },
  dplyr: {
    headline: 'Which country sold the most?',
    caption: `Example output · ${data.dplyr.raw.count} raw sales, 1–3 March → one row per country`,
  },
  ggplot2: {
    headline: 'Which country earns the most per day?',
    caption: 'Example output · average daily revenue per store',
  },
  'intro-sql': {
    headline: 'Which city brings in the most revenue?',
    caption: 'Example output · completed orders, 2025',
  },
  'intro-python': {
    headline: 'How do ShopVibe customers pay?',
    caption: `Example output · ${data['intro-python'].orders.toLocaleString('en-US')} completed orders, ${data['intro-python'].year}`,
  },
  rfm: {
    headline: 'How many customers in each segment?',
    caption: 'Example output · customers scored on 2025-11-01',
  },
};

// The Python page's report result: the same picture the Python course card
// moves to (2025 category revenue, top 4 of 6), drawn from categories.
export const pythonCategoryCopy = {
  headline: 'Which category earns the most?',
  caption: `Example output · top 4 of ${data['intro-python'].totalCategories} categories, ${data['intro-python'].year}`,
};
