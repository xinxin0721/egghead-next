import type {CourseLessonShell} from '@/types'

/**
 * Returns the first lesson that is:
 *  - not already completed
 *  - published (published_at is present)
 *  - has a valid path
 *
 * When `playlistLessons` is non-empty it is used as the source
 * (nested playlists inside a course); otherwise `lessons` is used.
 */
export function getNextLesson(
  lessons: CourseLessonShell[],
  playlistLessons: CourseLessonShell[],
  completedLessonSlugs: string[],
): CourseLessonShell | undefined {
  const source = playlistLessons.length > 0 ? playlistLessons : lessons

  return source.find(
    (lesson) =>
      !completedLessonSlugs.includes(lesson.slug) &&
      lesson.published_at != null &&
      !!lesson.path,
  )
}
