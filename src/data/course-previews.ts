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
    headline: 'Which category earns the most?',
    caption: `Example output · top ${data['intro-python'].bars.length} of ${data['intro-python'].totalCategories} categories, ${data['intro-python'].year}`,
  },
  rfm: {
    headline: 'How many customers in each segment?',
    caption: 'Example output · customers scored on 2025-11-01',
  },
};
