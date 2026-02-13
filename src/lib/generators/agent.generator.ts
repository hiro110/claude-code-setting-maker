import { stringifyFrontmatter } from '@/lib/frontmatter'
import type { AgentFormData } from '@/types/form-data.types'

/**
 * AgentフォームデータからMarkdownを生成する
 *
 * @param formData - Agentフォームデータ
 * @returns Agent Markdown文字列
 */
export function generateAgentMarkdown(formData: AgentFormData): string {
  const frontmatter: Record<string, unknown> = {
    name: formData.name,
    description: formData.description,
    tools: formData.tools,
  }

  // オプションフィールドを追加
  if (formData.defaultPermissionMode) {
    frontmatter.defaultPermissionMode = formData.defaultPermissionMode
  }

  if (formData.examples && formData.examples.length > 0) {
    frontmatter.examples = formData.examples
  }

  if (formData.tags && formData.tags.length > 0) {
    frontmatter.tags = formData.tags
  }

  return stringifyFrontmatter(frontmatter, formData.content)
}
