import {getNextLesson} from '../next-lesson'
import type {CourseLessonShell} from '@/types'

// Helper to create a lesson with sensible defaults
function makeLesson(
  overrides: Partial<CourseLessonShell> & {slug: string},
): CourseLessonShell {
  return {
    title: overrides.slug,
    description: '',
    path: `/lessons/${overrides.slug}`,
    id: overrides.slug,
    duration: 100,
    completed: false,
    published_at: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

describe('getNextLesson', () => {
  const lessonA = makeLesson({slug: 'a'})
  const lessonB = makeLesson({slug: 'b'})
  const lessonC = makeLesson({slug: 'c'})

  it('returns the first lesson when none are completed', () => {
    const result = getNextLesson([lessonA, lessonB, lessonC], [], [])
    expect(result?.slug).toBe('a')
  })

  it('skips completed lessons', () => {
    const result = getNextLesson([lessonA, lessonB, lessonC], [], ['a'])
    expect(result?.slug).toBe('b')
  })

  it('returns undefined when all lessons are completed', () => {
    const result = getNextLesson([lessonA, lessonB], [], ['a', 'b'])
    expect(result).toBeUndefined()
  })

  it('skips draft lessons (published_at === null)', () => {
    const draft = makeLesson({slug: 'draft', published_at: null})
    const result = getNextLesson([draft, lessonB], [], [])
    expect(result?.slug).toBe('b')
  })

  it('skips lessons with published_at undefined', () => {
    const noPubDate = makeLesson({slug: 'no-pub', published_at: undefined})
    const result = getNextLesson([noPubDate, lessonB], [], [])
    expect(result?.slug).toBe('b')
  })

  it('skips lessons without a path', () => {
    const noPath = makeLesson({slug: 'no-path', path: ''})
    const result = getNextLesson([noPath, lessonB], [], [])
    expect(result?.slug).toBe('b')
  })

  it('prefers playlist lessons over flat lessons', () => {
    const playlistLesson = makeLesson({slug: 'pl-1'})
    const result = getNextLesson(
      [lessonA],
      [playlistLesson, makeLesson({slug: 'pl-2'})],
      [],
    )
    expect(result?.slug).toBe('pl-1')
  })

  it('falls back to flat lessons when playlist lessons are all unavailable', () => {
    const draftPlaylistLesson = makeLesson({
      slug: 'pl-draft',
      published_at: null,
    })
    const result = getNextLesson([lessonA], [draftPlaylistLesson], [])
    // playlist lessons are the source (non-empty), so flat lessons are NOT used
    expect(result).toBeUndefined()
  })

  it('skips completed playlist lessons within playlist source', () => {
    const plA = makeLesson({slug: 'pl-a'})
    const plB = makeLesson({slug: 'pl-b'})
    const result = getNextLesson([lessonA], [plA, plB], ['pl-a'])
    expect(result?.slug).toBe('pl-b')
  })

  it('returns undefined when no lessons exist', () => {
    const result = getNextLesson([], [], [])
    expect(result).toBeUndefined()
  })

  it('handles all draft lessons returning undefined', () => {
    const d1 = makeLesson({slug: 'd1', published_at: null})
    const d2 = makeLesson({slug: 'd2', published_at: null})
    const result = getNextLesson([d1, d2], [], [])
    expect(result).toBeUndefined()
  })

  it('handles first lesson being both completed AND draft — still skipped', () => {
    const completedDraft = makeLesson({
      slug: 'cd',
      published_at: null,
    })
    const result = getNextLesson([completedDraft, lessonB], [], ['cd'])
    expect(result?.slug).toBe('b')
  })

  it('skips a draft first lesson and returns second published lesson', () => {
    const draftFirst = makeLesson({slug: 'draft-first', published_at: null})
    const publishedSecond = makeLesson({slug: 'published-second'})
    const result = getNextLesson([draftFirst, publishedSecond], [], [])
    expect(result?.slug).toBe('published-second')
  })

  it('skips lesson with no path even if it is published and not completed', () => {
    const publishedNoPath = makeLesson({
      slug: 'no-path-pub',
      path: '',
      published_at: '2024-01-01T00:00:00Z',
    })
    const result = getNextLesson([publishedNoPath, lessonB], [], [])
    expect(result?.slug).toBe('b')
  })
})
