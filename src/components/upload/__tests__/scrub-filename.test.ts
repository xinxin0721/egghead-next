import {scrubFilename, extractExtension, stripExtension} from '../scrub-filename'

describe('extractExtension', () => {
  it('returns lowercase extension with dot', () => {
    expect(extractExtension('video.MP4')).toBe('.mp4')
  })

  it('returns empty string when no extension', () => {
    expect(extractExtension('Demo Video')).toBe('')
  })

  it('handles dotfiles as no-extension', () => {
    expect(extractExtension('.gitignore')).toBe('')
  })

  it('takes the last extension only', () => {
    expect(extractExtension('archive.tar.gz')).toBe('.gz')
  })
})

describe('stripExtension', () => {
  it('removes the extension', () => {
    expect(stripExtension('Course Intro.MP4')).toBe('Course Intro')
  })

  it('returns the full name when no extension', () => {
    expect(stripExtension('Demo Video')).toBe('Demo Video')
  })
})

describe('scrubFilename', () => {
  const uid = 'abc1234'

  it('does not append a dot when file has no extension', () => {
    const result = scrubFilename('Demo Video', uid)
    expect(result).toBe('demovideo-abc1234')
    expect(result.endsWith('.')).toBe(false)
  })

  it('lowercases an uppercase extension', () => {
    const result = scrubFilename('Course Intro.MP4', uid)
    expect(result).toBe('courseintro-abc1234.mp4')
  })

  it('keeps a lowercase extension as-is', () => {
    const result = scrubFilename('my_video.mov', uid)
    expect(result).toBe('my_video-abc1234.mov')
  })

  it('removes spaces, slashes, and newlines from the basename', () => {
    const result = scrubFilename('bad / file\nname.mp4', uid)
    expect(result).toBe('badfilename-abc1234.mp4')
  })

  it('preserves hyphens and underscores', () => {
    const result = scrubFilename('my-cool_video.webm', uid)
    expect(result).toBe('my-cool_video-abc1234.webm')
  })
})
