import type { ExtensionType } from '@/types'

/**
 * 拡張機能タイプに応じたファイル名を取得する
 *
 * @param type - 拡張機能タイプ
 * @param name - ファイル名（スキル/エージェント名）
 * @returns ファイル名
 */
export function getFilenameForType(type: ExtensionType, name: string): string {
  // ファイル名をサニタイズ
  const sanitized = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  const safeName = sanitized || 'untitled'

  switch (type) {
    case 'skill':
    case 'agent':
      return `${safeName}.md`
    case 'hook':
      return 'hooks.json'
    case 'settings':
      return 'settings.json'
    default:
      return `${safeName}.txt`
  }
}

/**
 * ブラウザでファイルをダウンロードする
 *
 * @param content - ファイル内容
 * @param filename - ファイル名
 * @param mimeType - MIMEタイプ（デフォルト: text/plain）
 */
export function downloadFile(
  content: string,
  filename: string,
  mimeType = 'text/plain'
): void {
  // Blobを作成
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)

  // ダウンロードリンクを作成して自動クリック
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'

  document.body.appendChild(a)
  a.click()

  // クリーンアップ
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
