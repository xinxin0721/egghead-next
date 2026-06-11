/**
 * @jest-environment ./jest/jsdom-27.js
 */
import '@testing-library/jest-dom'
import {render, screen} from '@testing-library/react'
import * as React from 'react'
import CollectionLessonsList, {
  hasRenderableSections,
  isRenderableLesson,
  normalizeRenderableLessons,
  normalizeRenderableSections,
} from './collection-lessons-list'

// ── mocks ────────────────────────────────────────────────────────────────────

const mockScrollTo = jest.fn()

jest.mock('react-scroll', () => {
  const R = require('react')
  return {
    Element: ({name}: {name: string}) =>
      R.createElement('div', {'data-testid': `scroll-element-${name}`}),
    scroller: {scrollTo: (...args: any[]) => mockScrollTo(...args)},
  }
})

jest.mock('simplebar-react', () => {
  const R = require('react')
  return function MockSimpleBar({
    children,
    scrollableNodeProps,
  }: {
    children: any
    scrollableNodeProps?: any
  }) {
    return R.createElement('div', scrollableNodeProps, children)
  }
})

jest.mock('next/link', () => {
  const R = require('react')
  return function MockLink({children, href}: {children: any; href: string}) {
    return R.createElement('a', {href}, children)
  }
})

jest.mock('@/utils/analytics', () => ({track: jest.fn()}))

jest.mock('@/utils/time-utils', () => ({
  convertTimeWithTitles: (d: number) => `${d}s`,
}))

jest.mock('@heroicons/react/solid', () => {
  const R = require('react')
  return {
    CheckIcon: () => R.createElement('span', null, 'check'),
    ChevronDownIcon: () => R.createElement('span', null, 'down'),
    ChevronUpIcon: () => R.createElement('span', null, 'up'),
  }
})

jest.mock('react-wrap-balancer', () => {
  const R = require('react')
  return function MockBalancer({children}: {children: any}) {
    return R.createElement(R.Fragment, null, children)
  }
})

jest.mock('@radix-ui/react-accordion', () => {
  const R = require('react')
  const Root = ({children, value}: {children: any; value?: string[]}) =>
    R.createElement('div', {'data-testid': 'accordion-root'}, children)
  const Item = ({children, value}: {children: any; value: string}) =>
    R.createElement(
      'div',
      {'data-testid': `accordion-item-${value}`},
      children,
    )
  const Header = ({children}: {children: any}) =>
    R.createElement('div', {'data-testid': 'accordion-header'}, children)
  const Trigger = ({children}: {children: any}) =>
    R.createElement('div', {'data-testid': 'accordion-trigger'}, children)
  const Content = ({children}: {children: any}) =>
    R.createElement('div', {'data-testid': 'accordion-content'}, children)
  return {Root, Item, Header, Trigger, Content}
})

// ── utility-function tests (unchanged) ───────────────────────────────────────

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

// ── helpers ──────────────────────────────────────────────────────────────────

function flatLessons() {
  return [
    {
      slug: 'lesson-a',
      path: '/lessons/lesson-a',
      title: 'Lesson A',
      duration: 60,
    },
    {
      slug: 'lesson-b',
      path: '/lessons/lesson-b',
      title: 'Lesson B',
      duration: 90,
    },
    {
      slug: 'lesson-c',
      path: '/lessons/lesson-c',
      title: 'Lesson C',
      duration: 120,
    },
  ]
}

function sectionedCourse() {
  return {
    sections: [
      {
        title: 'Section 1',
        lessons: [
          {
            slug: 's1-l1',
            path: '/lessons/s1-l1',
            title: 'S1 L1',
            duration: 60,
          },
          {
            slug: 's1-l2',
            path: '/lessons/s1-l2',
            title: 'S1 L2',
            duration: 90,
          },
        ],
      },
      {
        title: 'Section 2',
        lessons: [
          {
            slug: 's2-l1',
            path: '/lessons/s2-l1',
            title: 'S2 L1',
            duration: 120,
          },
        ],
      },
    ],
  }
}

// ── component tests ──────────────────────────────────────────────────────────

describe('CollectionLessonsList', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  // ── scroll behaviour (flat lesson list) ──────────────────────────────

  describe('scroll behaviour on lesson change', () => {
    test('scrolls to currentLessonSlug when onActiveTab is true', () => {
      render(
        <CollectionLessonsList
          currentLessonSlug="lesson-a"
          course={{lessons: flatLessons()}}
          progress={{}}
          onActiveTab={true}
        />,
      )

      expect(mockScrollTo).toHaveBeenCalledWith('lesson-a', {
        duration: 0,
        delay: 0,
        containerId: 'scrollable-container',
      })
    })

    test('does NOT scroll when onActiveTab is false', () => {
      render(
        <CollectionLessonsList
          currentLessonSlug="lesson-a"
          course={{lessons: flatLessons()}}
          progress={{}}
          onActiveTab={false}
        />,
      )

      expect(mockScrollTo).not.toHaveBeenCalled()
    })

    test('scrolls to the NEW lesson when currentLessonSlug changes while on active tab', () => {
      const {rerender} = render(
        <CollectionLessonsList
          currentLessonSlug="lesson-a"
          course={{lessons: flatLessons()}}
          progress={{}}
          onActiveTab={true}
        />,
      )

      jest.clearAllMocks()

      rerender(
        <CollectionLessonsList
          currentLessonSlug="lesson-b"
          course={{lessons: flatLessons()}}
          progress={{}}
          onActiveTab={true}
        />,
      )

      expect(mockScrollTo).toHaveBeenCalledWith('lesson-b', {
        duration: 0,
        delay: 0,
        containerId: 'scrollable-container',
      })
    })

    test('scrolls to current lesson when onActiveTab switches from false to true', () => {
      const {rerender} = render(
        <CollectionLessonsList
          currentLessonSlug="lesson-b"
          course={{lessons: flatLessons()}}
          progress={{}}
          onActiveTab={false}
        />,
      )

      expect(mockScrollTo).not.toHaveBeenCalled()

      rerender(
        <CollectionLessonsList
          currentLessonSlug="lesson-b"
          course={{lessons: flatLessons()}}
          progress={{}}
          onActiveTab={true}
        />,
      )

      expect(mockScrollTo).toHaveBeenCalledWith('lesson-b', {
        duration: 0,
        delay: 0,
        containerId: 'scrollable-container',
      })
    })
  })

  // ── active highlight ─────────────────────────────────────────────────

  describe('active lesson highlight', () => {
    test('highlights the current lesson title', () => {
      render(
        <CollectionLessonsList
          currentLessonSlug="lesson-b"
          course={{lessons: flatLessons()}}
          progress={{}}
          onActiveTab={true}
        />,
      )

      expect(screen.getByText('Lesson B')).toBeInTheDocument()
    })
  })

  // ── accordion (section-based courses) ────────────────────────────────

  describe('accordion section auto-expand', () => {
    test('auto-expands the section containing the current lesson', () => {
      render(
        <CollectionLessonsList
          currentLessonSlug="s1-l2"
          course={sectionedCourse()}
          progress={{}}
          onActiveTab={true}
        />,
      )

      expect(
        screen.getByTestId('accordion-item-resource_0'),
      ).toBeInTheDocument()
    })

    test('expands the correct section when navigating to a different section', () => {
      const {rerender} = render(
        <CollectionLessonsList
          currentLessonSlug="s1-l1"
          course={sectionedCourse()}
          progress={{}}
          onActiveTab={true}
        />,
      )

      expect(
        screen.getByTestId('accordion-item-resource_0'),
      ).toBeInTheDocument()

      rerender(
        <CollectionLessonsList
          currentLessonSlug="s2-l1"
          course={sectionedCourse()}
          progress={{}}
          onActiveTab={true}
        />,
      )

      expect(
        screen.getByTestId('accordion-item-resource_1'),
      ).toBeInTheDocument()
    })

    test('uses a delay when scrolling inside a section-based course', () => {
      render(
        <CollectionLessonsList
          currentLessonSlug="s1-l1"
          course={sectionedCourse()}
          progress={{}}
          onActiveTab={true}
        />,
      )

      expect(mockScrollTo).toHaveBeenCalledWith('s1-l1', {
        duration: 0,
        delay: 150,
        containerId: 'scrollable-container',
      })
    })
  })
})
