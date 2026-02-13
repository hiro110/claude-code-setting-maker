import { parseFrontmatter } from '@/lib/frontmatter'
import { agentMarkdownSchema } from '@/schemas/agent.schema'
import { validateWithSchema } from '@/lib/validation-utils'

/**
 * Agent Markdownをパース・バリデーションする
 *
 * @param content - Agent Markdown内容
 * @returns パース・バリデーション結果
 */
export function parseAgent(content: string): {
  success: boolean
  data?: {
    frontmatter: Record<string, unknown>
    content: string
  }
  error?: string
} {
  try {
    // 1. Frontmatterをパース
    const { frontmatter, content: body } = parseFrontmatter(content)

    // 2. Zodスキーマでバリデーション
    const validation = validateWithSchema(
      { frontmatter, content: body },
      agentMarkdownSchema
    )

    if (!validation.success) {
      return {
        success: false,
        error: `Agent validation failed: ${validation.error}`,
      }
    }

    return {
      success: true,
      data: {
        frontmatter: validation.data.frontmatter,
        content: validation.data.content,
      },
    }
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? `Failed to parse Agent: ${error.message}`
          : 'Failed to parse Agent: Unknown error',
    }
  }
}
