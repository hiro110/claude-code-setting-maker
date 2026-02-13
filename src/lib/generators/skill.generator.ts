import { stringifyFrontmatter } from '@/lib/frontmatter'
import type { SkillFormData } from '@/types/form-data.types'

/**
 * SkillフォームデータからMarkdownを生成する
 *
 * @param formData - Skillフォームデータ
 * @returns Skill Markdown文字列
 */
export function generateSkillMarkdown(formData: SkillFormData): string {
  const frontmatter: Record<string, unknown> = {
    name: formData.name,
    description: formData.description,
  }

  // オプションフィールドを追加
  if (formData.parameters && formData.parameters.length > 0) {
    frontmatter.parameters = formData.parameters
  }

  if (formData.examples && formData.examples.length > 0) {
    frontmatter.examples = formData.examples
  }

  if (formData.tags && formData.tags.length > 0) {
    frontmatter.tags = formData.tags
  }

  return stringifyFrontmatter(frontmatter, formData.content)
}
