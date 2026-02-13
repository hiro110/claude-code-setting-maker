import matter from 'gray-matter'

/**
 * Markdownからフロントマターをパースする
 *
 * @param markdown - Markdown文字列（YAMLフロントマター付き）
 * @returns フロントマターとコンテンツ
 */
export function parseFrontmatter(markdown: string): {
  frontmatter: Record<string, unknown>
  content: string
} {
  const { data, content } = matter(markdown)

  return {
    frontmatter: data,
    content: content.trim(),
  }
}

/**
 * フロントマターとコンテンツからMarkdownを生成する
 *
 * @param frontmatter - YAMLフロントマター
 * @param content - Markdownコンテンツ
 * @returns Markdown文字列
 */
export function stringifyFrontmatter(
  frontmatter: Record<string, unknown>,
  content: string
): string {
  // フロントマターが空の場合はコンテンツのみ返す
  if (Object.keys(frontmatter).length === 0) {
    return content
  }

  return matter.stringify(content, frontmatter)
}
