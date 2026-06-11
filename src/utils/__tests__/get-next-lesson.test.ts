import {getNextLesson} from '../get-next-lesson'
import type {CourseLessonShell} from '@/types'

function makeLesson(
  overrides: Partial<CourseLessonShell> & {slug: string},
): CourseLessonShell {
  return {
    id: overrides.slug,
    title: overrides.slug,
    description: '',
    path: `/lessons/${overrides.slug}`,
    slug: overrides.slug,
    duration: 120,
    completed: false,
    published_at: '2024-01-01',
    ...overrides,
  }
}

describe('getNextLesson', () => {
  const published1 = makeLesson({slug: 'lesson-1'})
  const published2 = makeLesson({slug: 'lesson-2'})
  const published3 = makeLesson({slug: 'lesson-3'})

  test('returns first published lesson when nothing is completed', () => {
    const result = getNextLesson([published1, published2], [], [])
    expect(result).toBe(published1)
  })

  test('skips lessons with published_at === null', () => {
    const draft = makeLesson({slug: 'draft', published_at: null as any})
    const result = getNextLesson([draft, published1], [], [])
    expect(result).toBe(published1)
  })

  test('skips lessons with published_at === undefined', () => {
    const draft = makeLesson({slug: 'draft', published_at: undefined})
    const result = getNextLesson([draft, published1], [], [])
    expect(result).toBe(published1)
  })

  test('skips lessons with empty path', () => {
    const noPath = makeLesson({slug: 'no-path', path: ''})
    const result = getNextLesson([noPath, published1], [], [])
    expect(result).toBe(published1)
  })

  test('skips completed lessons', () => {
    const result = getNextLesson(
      [published1, published2, published3],
      [],
      ['lesson-1'],
    )
    expect(result).toBe(published2)
  })

  test('uses playlistLessons when non-empty', () => {
    const plLesson = makeLesson({slug: 'pl-1'})
    const result = getNextLesson([published1], [plLesson], [])
    expect(result).toBe(plLesson)
  })

  test('falls back to lessons when playlistLessons is empty', () => {
    const result = getNextLesson([published1], [], [])
    expect(result).toBe(published1)
  })

  test('returns undefined when all lessons are filtered out', () => {
    const draft = makeLesson({slug: 'draft', published_at: null as any})
    const completed = makeLesson({slug: 'done'})
    const result = getNextLesson([draft, completed], [], ['done'])
    expect(result).toBeUndefined()
  })

  test('combined: skips completed + draft, returns next valid lesson', () => {
    const draft = makeLesson({slug: 'draft', published_at: null as any})
    const noPath = makeLesson({slug: 'no-path', path: ''})
    const result = getNextLesson(
      [published1, draft, noPath, published2, published3],
      [],
      ['lesson-1'],
    )
    expect(result).toBe(published2)
  })

  test('combined: playlist with mixed draft and completed lessons', () => {
    const plDraft = makeLesson({slug: 'pl-draft', published_at: undefined})
    const plDone = makeLesson({slug: 'pl-done'})
    const plNext = makeLesson({slug: 'pl-next'})
    const result = getNextLesson(
      [published1],
      [plDraft, plDone, plNext],
      ['pl-done'],
    )
    expect(result).toBe(plNext)
  })
})
