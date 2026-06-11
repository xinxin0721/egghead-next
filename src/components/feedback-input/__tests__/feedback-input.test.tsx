/**
 * @jest-environment ../../../jest/jsdom-environment
 */
import * as React from 'react'
import {render, screen, fireEvent, waitFor} from '@testing-library/react'
import Feedback from '../index'

// Mock motion/react to avoid animation issues in test
jest.mock('motion/react', () => {
  const mockFilterProps = (props: Record<string, any>) => {
    const {
      animate, initial, exit, transition, whileHover, whileTap, whileFocus,
      variants, ...rest
    } = props
    return rest
  }
  return {
    motion: {
      div: ({children, ...props}: any) => <div {...mockFilterProps(props)}>{children}</div>,
      g: ({children, ...props}: any) => <g {...mockFilterProps(props)}>{children}</g>,
      path: (props: any) => <path {...mockFilterProps(props)} />,
    },
    AnimatePresence: ({children}: any) => <>{children}</>,
  }
})

// Mock @reach/dialog
jest.mock('@reach/dialog', () => ({
  DialogOverlay: ({children, isOpen, ...props}: any) =>
    isOpen ? <div data-testid="dialog-overlay" {...props}>{children}</div> : null,
  DialogContent: ({children, ...props}: any) => <div {...props}>{children}</div>,
}))

// Mock headlessui
jest.mock('@headlessui/react', () => ({
  Listbox: Object.assign(
    ({children, value, onChange}: any) => children({open: false}),
    {
      Button: ({children, ...props}: any) => <button {...props}>{children}</button>,
      Options: ({children}: any) => <ul>{children}</ul>,
      Option: ({children, value}: any) => <li>{children({active: false, selected: false})}</li>,
      Label: ({children, ...props}: any) => <label {...props}>{children}</label>,
    }
  ),
  Transition: ({children}: any) => <>{children}</>,
}))

// Mock heroicons
jest.mock('@heroicons/react/solid', () => ({
  CheckIcon: () => <svg data-testid="check-icon" />,
  SelectorIcon: () => <svg data-testid="selector-icon" />,
}))

// Mock analytics
const mockEngagementSentFeedback = jest.fn()
jest.mock('@/utils/analytics', () => ({
  __esModule: true,
  default: {
    track: jest.fn(),
    identify: jest.fn(),
    events: {
      engagementSentFeedback: (...args: any[]) =>
        mockEngagementSentFeedback(...args),
    },
  },
  track: jest.fn(),
}))

// Mock useCio
jest.mock('@/hooks/use-cio', () => ({
  __esModule: true,
  default: () => ({subscriber: null, cioIdentify: jest.fn()}),
}))

// Mock getAuthorizationHeader
jest.mock('@/utils/auth', () => ({
  getAuthorizationHeader: () => ({}),
}))

// Mock emoji images
jest.mock('../images/Sob', () => () => <span data-testid="sob-emoji" />)
jest.mock('../images/Hearteyes', () => () => <span data-testid="hearteyes-emoji" />)
jest.mock('../images/NeutralFace', () => () => <span data-testid="neutral-emoji" />)

const mockUser = {email: 'test@example.com', name: 'Test User'}

beforeEach(() => {
  jest.clearAllMocks()
})

function openFeedbackDialog() {
  render(
    <Feedback user={mockUser}>
      <span>Give Feedback</span>
    </Feedback>,
  )
  fireEvent.click(screen.getByText('Give Feedback'))
}

describe('Feedback component - error handling', () => {
  test('shows error and preserves form state when API returns 500', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
    })
    global.fetch = fetchMock

    openFeedbackDialog()

    // Type feedback text
    const textarea = await screen.findByLabelText('Enter your feedback')
    fireEvent.change(textarea, {target: {value: 'This is my feedback about the platform'}})

    // Submit the form
    const submitButton = screen.getByRole('button', {name: /send feedback/i})
    fireEvent.click(submitButton)

    // Wait for error to appear
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })

    // Should NOT show "Thank you!"
    expect(screen.queryByText('Thank you!')).not.toBeInTheDocument()

    // Should NOT have called analytics
    expect(mockEngagementSentFeedback).not.toHaveBeenCalled()

    // Dialog should still be open
    expect(screen.getByTestId('dialog-overlay')).toBeInTheDocument()

    // Feedback text should be preserved
    expect(textarea).toHaveValue('This is my feedback about the platform')

    // Fetch should have been called
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  test('shows error when fetch rejects (network error)', async () => {
    const fetchMock = jest.fn().mockRejectedValue(new Error('Network error'))
    global.fetch = fetchMock

    openFeedbackDialog()

    const textarea = await screen.findByLabelText('Enter your feedback')
    fireEvent.change(textarea, {target: {value: 'Some feedback text'}})

    const submitButton = screen.getByRole('button', {name: /send feedback/i})
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })

    expect(screen.queryByText('Thank you!')).not.toBeInTheDocument()
    expect(mockEngagementSentFeedback).not.toHaveBeenCalled()
    expect(screen.getByTestId('dialog-overlay')).toBeInTheDocument()
    expect(textarea).toHaveValue('Some feedback text')
  })

  test('shows success and calls analytics when API returns 200', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
    })
    global.fetch = fetchMock

    openFeedbackDialog()

    const textarea = await screen.findByLabelText('Enter your feedback')
    fireEvent.change(textarea, {target: {value: 'Great platform!'}})

    const submitButton = screen.getByRole('button', {name: /send feedback/i})
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Thank you!')).toBeInTheDocument()
    })

    expect(mockEngagementSentFeedback).toHaveBeenCalledTimes(1)
  })
})
