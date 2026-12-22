import type { Course } from './course.ts'
import { fahrregeln } from './fahrregeln.ts'
import { placeholderChapters } from './placeholderCourse.ts'

/** The course the app shows: the Fahrregeln pilot, then placeholder Kapitel until their content exists. */
export const course: Course = { chapters: [fahrregeln, ...placeholderChapters(2)] }
