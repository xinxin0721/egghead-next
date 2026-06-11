/**
 * @jest-environment jsdom
 */
import * as React from 'react'
import {render, screen, waitFor} from '@testing-library/react'
import Bookmarks from '../index'

// Mock next/router
jest.mock('next/router', () => ({
  useRouter: () => ({asPath: '/bookmarks'}),
}))

// Mock next-seo
jest.mock('next-seo', () => ({
  NextSeo: () => null,
}))

// Mock next/legacy/image
jest.mock('next/legacy/image', () => {
  return function MockImage(props: any) {
    return <img alt="" {...props} />
  }
})

// Mock LoginRequired to simply render children
jest.mock('@/components/login-required', () => {
  return function MockLoginRequired({children}: {children: React.ReactNode}) {
    return <>{children}</>
  }
})

// Mock viewer context
const mockUseViewer = jest.fn()
jest.mock('@/context/viewer-context', () => ({
  useViewer: () => mockUseViewer(),
}))

// Mock axios
const mockAxiosGet = jest.fn()
jest.mock('@/utils/configured-axios', () => ({
  __esModule: true,
  default: {
    get: (...args: any[]) => mockAxiosGet(...args),
    post: jest.fn(),
  },
}))

// Mock analytics
jest.mock('@/utils/analytics', () => ({
  track: jest.fn(),
}))

describe('Bookmarks page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('shows empty state when watch_later_bookmarks_url is missing', async () => {
    mockUseViewer.mockReturnValue({
      viewer: {watch_later_bookmarks_url: ''},
    })

    render(<Bookmarks />)

    await waitFor(() => {
      expect(
        screen.getByText("You haven't bookmarked any courses yet."),
      ).toBeInTheDocument()
    })

    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    expect(mockAxiosGet).not.toHaveBeenCalled()
  })

  test('shows error message when the API request fails', async () => {
    mockUseViewer.mockReturnValue({
      viewer: {watch_later_bookmarks_url: 'https://api.example.com/bookmarks'},
    })
    mockAxiosGet.mockRejectedValueOnce(new Error('Network Error'))

    render(<Bookmarks />)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Failed to load bookmarks. Please try again later.',
      )
    })

    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  test('shows empty state when the API returns an empty items array', async () => {
    mockUseViewer.mockReturnValue({
      viewer: {watch_later_bookmarks_url: 'https://api.example.com/bookmarks'},
    })
    mockAxiosGet.mockResolvedValueOnce({data: {items: []}})

    render(<Bookmarks />)

    await waitFor(() => {
      expect(
        screen.getByText("You haven't bookmarked any courses yet."),
      ).toBeInTheDocument()
    })

    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })
})
