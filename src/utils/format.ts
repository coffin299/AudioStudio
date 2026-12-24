/** 秒を mm:ss 形式にする */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00'
  }
  const total = Math.floor(seconds)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/** バイト数を読みやすい単位にする */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/** ファイル名から拡張子を小文字で取る */
export function getExtension(fileName: string): string {
  const index = fileName.lastIndexOf('.')
  if (index < 0) {
    return ''
  }
  return fileName.slice(index).toLowerCase()
}
