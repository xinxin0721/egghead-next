import {
  findSectionIndexForLesson,
  hasRenderableSections,
  isRenderableLesson,
  normalizeRenderableLessons,
  normalizeRenderableSections,
} from './collection-lessons-list'

describe('isRenderableLesson', () => {
  test('requires both slug and path', () => {
    expect(
      isRenderableLesson({slug: 'intro-hooks', path: '/lessons/intro'}),
    ).toBe(true)
    expect(isRenderableLesson({slug: 'intro-hooks', path: null})).toBe(false)
    expect(isRenderableLesson({slug: null, path: '/lessons/intro'})).toBe(false)
  })
})

describe('normalizeRenderableLessons', () => {
  test('drops invalid lessons and dedupes by slug', () => {
    expect(
      normalizeRenderableLessons([
        {slug: 'intro-hooks', path: '/lessons/intro-hooks'},
        {slug: 'intro-hooks', path: '/lessons/intro-hooks'},
        {slug: 'missing-path', path: null},
      ] as any),
    ).toEqual([{slug: 'intro-hooks', path: '/lessons/intro-hooks'}])
  })
})

describe('normalizeRenderableSections', () => {
  test('drops sections whose lessons are invalid', () => {
    expect(
      normalizeRenderableSections([
        {
          title: 'Bad section',
          lessons: [{slug: null, path: null}],
        },
        {
          title: 'Good section',
          lessons: [{slug: 'intro-hooks', path: '/lessons/intro-hooks'}],
        },
      ] as any),
    ).toEqual([
      {
        title: 'Good section',
        lessons: [{slug: 'intro-hooks', path: '/lessons/intro-hooks'}],
      },
    ])
  })
})

describe('hasRenderableSections', () => {
  test('returns false for missing sections', () => {
    expect(hasRenderableSections(null)).toBe(false)
    expect(hasRenderableSections({})).toBe(false)
  })

  test('returns false for empty sections arrays', () => {
    expect(hasRenderableSections({sections: []})).toBe(false)
  })

  test('returns false when sections only contain invalid lessons', () => {
    expect(
      hasRenderableSections({
        sections: [{title: 'Broken', lessons: [{slug: null, path: null}]}],
      }),
    ).toBe(false)
  })

  test('returns true when the course has section entries', () => {
    expect(
      hasRenderableSections({
        sections: [
          {
            title: 'Module 1',
            lessons: [{slug: 'intro-hooks', path: '/lessons/intro-hooks'}],
          },
        ],
      }),
    ).toBe(true)
  })
})

describe('findSectionIndexForLesson', () => {
  const sections = [
    {
      title: 'Getting Started',
      lessons: [
        {slug: 'intro', path: '/lessons/intro'},
        {slug: 'setup', path: '/lessons/setup'},
      ],
    },
    {
      title: 'Advanced',
      lessons: [
        {slug: 'hooks', path: '/lessons/hooks'},
        {slug: 'context', path: '/lessons/context'},
      ],
    },
  ] as any

  test('returns the index of the section containing the lesson', () => {
    expect(findSectionIndexForLesson(sections, 'intro')).toBe(0)
    expect(findSectionIndexForLesson(sections, 'setup')).toBe(0)
    expect(findSectionIndexForLesson(sections, 'hooks')).toBe(1)
    expect(findSectionIndexForLesson(sections, 'context')).toBe(1)
  })

  test('returns -1 when lesson slug is not in any section', () => {
    expect(findSectionIndexForLesson(sections, 'nonexistent')).toBe(-1)
  })

  test('returns -1 for empty sections', () => {
    expect(findSectionIndexForLesson([], 'intro')).toBe(-1)
  })

  test('switching lessons across sections returns the new section index', () => {
    const firstLesson = 'intro'
    const nextLesson = 'hooks'
    const firstIndex = findSectionIndexForLesson(sections, firstLesson)
    const nextIndex = findSectionIndexForLesson(sections, nextLesson)

    expect(firstIndex).toBe(0)
    expect(nextIndex).toBe(1)
    expect(nextIndex).not.toBe(firstIndex)
  })
})
