import type {CourseLessonShell} from '@/types'

/**
 * Select the next lesson to watch from a course.
 *
 * Priority: playlist lessons (nested) first, then flat lessons.
 * Skips:
 *   - completed lessons (via completedLessonSlugs)
 *   - draft lessons (published_at === null)
 *   - lessons without a path
 */
export function getNextLesson(
  lessons: CourseLessonShell[],
  playlistLessons: CourseLessonShell[],
  completedLessonSlugs: string[],
): CourseLessonShell | undefined {
  const isAvailable = (lesson: CourseLessonShell): boolean => {
    // Skip completed lessons
    if (completedLessonSlugs.includes(lesson.slug)) return false
    // Skip draft / unpublished lessons
    if (lesson.published_at === null || lesson.published_at === undefined)
      return false
    // Skip lessons without a navigable path
    if (!lesson.path) return false
    return true
  }

  const source = playlistLessons.length > 0 ? playlistLessons : lessons
  return source.find(isAvailable)
}
