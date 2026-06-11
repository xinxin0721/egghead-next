/**
 * @jest-environment jsdom
 */
import React from 'react'
import {render, screen, waitFor} from '@testing-library/react'
import Bookmarks from '../index'
import {useViewer} from '@/context/viewer-context'
import axios from '@/utils/configured-axios'

jest.mock('@/context/viewer-context')
jest.mock('@/utils/configured-axios')
jest.mock('next/router', () => ({
  useRouter: () => ({asPath: '/bookmarks'}),
}))
jest.mock('next-seo', () => ({
  NextSeo: () => null,
}))
jest.mock('@/components/login-required', () => ({
  __esModule: true,
  default: ({children}: {children: React.ReactNode}) => <>{children}</>,
}))
jest.mock('@/utils/analytics', () => ({
  track: jest.fn(),
}))

const mockUseViewer = useViewer as jest.MockedFunction<typeof useViewer>
const mockAxios = axios as jest.Mocked<typeof axios>

const viewerBase = {
  loading: false,
  setViewerEmail: jest.fn(),
  handleAccessTokenAuthentication: jest.fn(),
  ability: {},
}

describe('Bookmarks page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows empty state when viewer has no watch_later_bookmarks_url', async () => {
    mockUseViewer.mockReturnValue({
      ...viewerBase,
      viewer: {id: 1},
    })

    render(<Bookmarks loginRequired={false} />)

    await waitFor(() => {
      expect(
        screen.getByText("You haven't bookmarked any courses yet."),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  it('shows error message when bookmark fetch fails', async () => {
    mockUseViewer.mockReturnValue({
      ...viewerBase,
      viewer: {
        id: 1,
        watch_later_bookmarks_url: 'https://api.example.com/bookmarks',
      },
    })
    mockAxios.get.mockRejectedValueOnce(new Error('Network Error'))

    render(<Bookmarks loginRequired={false} />)

    await waitFor(() => {
      expect(
        screen.getByText(
          'Failed to load bookmarks. Please try again later.',
        ),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  it('shows empty state when fetch returns empty items', async () => {
    mockUseViewer.mockReturnValue({
      ...viewerBase,
      viewer: {
        id: 1,
        watch_later_bookmarks_url: 'https://api.example.com/bookmarks',
      },
    })
    mockAxios.get.mockResolvedValueOnce({data: {items: []}})

    render(<Bookmarks loginRequired={false} />)

    await waitFor(() => {
      expect(
        screen.getByText("You haven't bookmarked any courses yet."),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })
})
