import { parseFrontmatter } from '@/lib/frontmatter'
import { skillMarkdownSchema } from '@/schemas/skill.schema'
import { validateWithSchema } from '@/lib/validation-utils'

/**
 * Skill Markdownをパース・バリデーションする
 *
 * @param content - Skill Markdown内容
 * @returns パース・バリデーション結果
 */
export function parseSkill(content: string): {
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
      skillMarkdownSchema
    )

    if (!validation.success) {
      return {
        success: false,
        error: `Skill validation failed: ${validation.error}`,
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
          ? `Failed to parse Skill: ${error.message}`
          : 'Failed to parse Skill: Unknown error',
    }
  }
}
