import * as React from 'react'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Feedback from './index'

jest.mock('@/utils/analytics', () => {
  const engagementSentFeedback = jest.fn()
  return {
    __esModule: true,
    default: {events: {engagementSentFeedback}},
    track: jest.fn(),
  }
})

jest.mock('@/hooks/use-cio', () => ({
  __esModule: true,
  default: () => ({subscriber: null, cioIdentify: jest.fn()}),
}))

jest.mock('@/utils/auth', () => ({
  getAuthorizationHeader: () => ({}),
}))

jest.mock('./images/Sob', () => () => <span>sob</span>)
jest.mock('./images/Hearteyes', () => () => <span>hearteyes</span>)
jest.mock('./images/NeutralFace', () => () => <span>neutral</span>)

const analytics = require('@/utils/analytics').default

function renderFeedback() {
  const user = {email: 'test@example.com'}
  render(
    <Feedback user={user}>
      <span>Feedback</span>
    </Feedback>,
  )
}

async function openAndFill(feedbackText: string) {
  const user = userEvent.setup()
  const trigger = screen.getByRole('button', {name: /feedback/i})
  await user.click(trigger)

  const textarea = screen.getByLabelText(/enter your feedback/i)
  await user.type(textarea, feedbackText)

  return {user, textarea}
}

describe('Feedback submission error handling', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows error and keeps input when API returns 500', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
    })

    renderFeedback()
    const {user, textarea} = await openAndFill('My feedback text')

    const submitButton = screen.getByRole('button', {name: /send feedback/i})
    await user.click(submitButton)

    await waitFor(() => {
      expect(
        screen.getByRole('alert'),
      ).toHaveTextContent(/something went wrong/i)
    })

    // 弹窗仍然可见
    expect(screen.getByLabelText(/write us feedback/i)).toBeInTheDocument()

    // 不显示 Thank you
    expect(screen.queryByText('Thank you!')).not.toBeInTheDocument()

    // 输入内容保留
    expect(textarea).toHaveValue('My feedback text')

    // 不触发成功埋点
    expect(analytics.events.engagementSentFeedback).not.toHaveBeenCalled()
  })

  it('shows error and keeps input on network failure', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error'))

    renderFeedback()
    const {user, textarea} = await openAndFill('Another feedback')

    const submitButton = screen.getByRole('button', {name: /send feedback/i})
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/network error/i)
    })

    expect(screen.getByLabelText(/write us feedback/i)).toBeInTheDocument()
    expect(screen.queryByText('Thank you!')).not.toBeInTheDocument()
    expect(textarea).toHaveValue('Another feedback')
    expect(analytics.events.engagementSentFeedback).not.toHaveBeenCalled()
  })
})
