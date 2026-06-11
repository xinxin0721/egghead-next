/**
 * 从文件名中提取扩展名（小写），没有扩展名则返回空字符串。
 */
export function getExtension(filename: string): string {
  const match = filename.match(/\.([^./\\]+)$/)
  return match ? match[1]!.toLowerCase() : ''
}

/**
 * 去掉扩展名后，移除 S3 不友好的字符（空格、斜杠、换行等），
 * 拼接唯一 ID，全部小写。
 */
export function scrubFilenameBase(filename: string, uniqueId: string): string {
  // 去掉扩展名
  const withoutExt = filename.replace(/\.[^./\\]+$/, '')
  // 拼接唯一 ID 后清理非法字符
  return `${withoutExt}-${uniqueId}`.replace(/[^\w\d_\-.]+/gi, '').toLowerCase()
}

/**
 * 生成 S3 友好的文件名。
 * - 没有扩展名时不追加点号
 * - 有扩展名时保留一个小写扩展名
 * - 文件名主体去掉空格、斜杠、换行
 */
export function scrubFilename(fullFilename: string, uniqueId: string): string {
  const ext = getExtension(fullFilename)
  const base = scrubFilenameBase(fullFilename, uniqueId)
  return ext ? `${base}.${ext}` : base
}
