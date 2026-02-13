import type { ExtensionType } from '@/types'

/**
 * コードフェンスを除去する
 *
 * @param content - レスポンス内容
 * @returns コードフェンスを除去した内容
 */
export function stripCodeFences(content: string): string {
  // Markdownコードフェンス（```markdown, ```json, ``` など）を除去
  const fencePattern = /^```(?:markdown|json|yaml|md)?\n?([\s\S]*?)\n?```$/m

  const match = content.match(fencePattern)
  if (match) {
    return match[1]?.trim() || content.trim()
  }

  return content.trim()
}

/**
 * ファイル名を推測する
 *
 * @param content - ファイル内容
 * @param type - 拡張機能タイプ
 * @returns 推測されたファイル名
 */
export function inferFilename(
  content: string,
  type: ExtensionType
): string {
  // Skill/Agentの場合、frontmatterからname取得を試みる
  if (type === 'skill' || type === 'agent') {
    const nameMatch = content.match(/^name:\s*(.+)$/m)
    if (nameMatch) {
      const name = nameMatch[1]?.trim()
      if (name) {
        return `${name}.md`
      }
    }
  }

  // Hook/Settingsの場合は固定ファイル名
  if (type === 'hook') {
    return 'hooks.json'
  }

  if (type === 'settings') {
    return 'settings.json'
  }

  // デフォルト
  return type === 'skill' || type === 'agent'
    ? `${type}-untitled.md`
    : `${type}.json`
}

/**
 * 言語を判定する
 *
 * @param content - ファイル内容
 * @returns 言語（'json' または 'markdown'）
 */
export function detectLanguage(content: string): 'json' | 'markdown' {
  const trimmed = content.trim()

  // JSONかどうか判定
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      JSON.parse(trimmed)
      return 'json'
    } catch {
      // JSON parseに失敗したらmarkdown
      return 'markdown'
    }
  }

  // YAMLフロントマター（---）があればmarkdown
  if (trimmed.startsWith('---')) {
    return 'markdown'
  }

  // デフォルトはmarkdown
  return 'markdown'
}

/**
 * AIレスポンスをパースする
 *
 * @param rawResponse - AI生成レスポンス
 * @param type - 拡張機能タイプ
 * @returns パース結果
 */
export function parseResponse(
  rawResponse: string,
  type: ExtensionType
): {
  content: string
  filename: string
  language: 'json' | 'markdown'
} {
  // 1. コードフェンス除去
  const content = stripCodeFences(rawResponse)

  // 2. ファイル名推測
  const filename = inferFilename(content, type)

  // 3. 言語判定
  const language = detectLanguage(content)

  return {
    content,
    filename,
    language,
  }
}
