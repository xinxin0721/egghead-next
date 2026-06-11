/**
 * Extract the lowercase extension (with dot) from a filename.
 * Returns empty string when the file has no extension.
 */
export function extractExtension(filename: string): string {
  const dotIndex = filename.lastIndexOf('.')
  if (dotIndex <= 0) return ''
  return filename.slice(dotIndex).toLowerCase()
}

/**
 * Strip the extension from a filename, returning only the basename.
 */
export function stripExtension(filename: string): string {
  const dotIndex = filename.lastIndexOf('.')
  if (dotIndex <= 0) return filename
  return filename.slice(0, dotIndex)
}

/**
 * Build an S3-safe filename:
 *  - strips the original extension
 *  - appends a unique id
 *  - removes spaces, slashes, newlines, and other S3-unfriendly chars
 *  - lowercases the basename
 *  - re-appends the extension in lowercase (only if one existed)
 */
export function scrubFilename(
  fullFilename: string,
  uniqueId: string,
): string {
  const ext = extractExtension(fullFilename)
  const basename = stripExtension(fullFilename)

  const scrubbed = `${basename}-${uniqueId}`
    .replace(/[^\w\d_\-.]+/gi, '')
    .toLowerCase()

  return `${scrubbed}${ext}`
}
