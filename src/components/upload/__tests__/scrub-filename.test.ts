import {scrubFilename, getExtension, scrubFilenameBase} from '../scrub-filename'

describe('getExtension', () => {
  it('returns lowercase extension', () => {
    expect(getExtension('Course Intro.MP4')).toBe('mp4')
  })

  it('returns empty string when no extension', () => {
    expect(getExtension('Demo Video')).toBe('')
  })

  it('handles dotfiles with no real extension after last dot', () => {
    expect(getExtension('file.')).toBe('')
  })

  it('handles multiple dots', () => {
    expect(getExtension('my.video.file.MOV')).toBe('mov')
  })
})

describe('scrubFilenameBase', () => {
  it('removes spaces and lowercases', () => {
    expect(scrubFilenameBase('Demo Video', 'abc1234')).toBe(
      'demovideo-abc1234',
    )
  })

  it('removes slashes', () => {
    expect(scrubFilenameBase('path/to/file', 'abc1234')).toBe(
      'pathtofile-abc1234',
    )
  })

  it('removes newlines', () => {
    expect(scrubFilenameBase('file\nname', 'abc1234')).toBe(
      'filename-abc1234',
    )
  })
})

describe('scrubFilename', () => {
  const uid = 'abc1234'

  it('produces no trailing dot when file has no extension', () => {
    const result = scrubFilename('Demo Video', uid)
    expect(result).toBe('demovideo-abc1234')
    expect(result.endsWith('.')).toBe(false)
  })

  it('lowercases the extension', () => {
    expect(scrubFilename('Course Intro.MP4', uid)).toBe(
      'courseintro-abc1234.mp4',
    )
  })

  it('handles normal lowercase extension', () => {
    expect(scrubFilename('my-video.mp4', uid)).toBe('my-video-abc1234.mp4')
  })

  it('handles spaces in filename with extension', () => {
    expect(scrubFilename('My Great Video.mov', uid)).toBe(
      'mygreatvideo-abc1234.mov',
    )
  })

  it('handles filename with multiple dots', () => {
    expect(scrubFilename('draft.v2.final.MOV', uid)).toBe(
      'draft.v2.final-abc1234.mov',
    )
  })

  it('handles filename ending with dot (no real extension)', () => {
    const result = scrubFilename('weird.', uid)
    // "weird." 末尾的点不是有效扩展名，不追加点号
    expect(result).toBe('weird.-abc1234')
  })
})
