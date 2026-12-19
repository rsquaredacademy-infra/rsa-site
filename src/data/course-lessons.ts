import data from './course-lessons.json';

export interface CourseLesson {
  slug: string;
  title: string;
}

export interface LessonChapter {
  title: string;
  lessons: CourseLesson[];
}

export interface CourseLessons {
  lessons: number;
  chapters: LessonChapter[];
}

export const courseLessons = data as unknown as Record<string, CourseLessons>;
