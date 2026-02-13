import { z } from 'zod'

/**
 * Skillパラメータのスキーマ
 */
export const skillParameterSchema = z.object({
  name: z.string().min(1, 'パラメータ名は必須です'),
  description: z.string().min(1, 'パラメータの説明は必須です'),
  required: z.boolean().optional(),
  default: z.string().optional(),
})

/**
 * Skill設定のスキーマ
 */
export const skillConfigSchema = z.object({
  name: z
    .string()
    .min(1, 'Skill名は必須です')
    .max(50, 'Skill名は50文字以内で入力してください')
    .regex(/^[a-z0-9-]+$/, 'Skill名は小文字英数字とハイフンのみ使用可能です'),
  description: z
    .string()
    .min(10, '説明は10文字以上入力してください')
    .max(500, '説明は500文字以内で入力してください'),
  parameters: z.array(skillParameterSchema).optional(),
  examples: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
})

/**
 * Skill Markdownのスキーマ
 */
export const skillMarkdownSchema = z.object({
  frontmatter: skillConfigSchema,
  content: z
    .string()
    .min(10, 'プロンプトテンプレートは10文字以上入力してください')
    .max(5000, 'プロンプトテンプレートは5000文字以内で入力してください'),
})

/**
 * 型推論ヘルパー
 */
export type SkillParameterInput = z.infer<typeof skillParameterSchema>
export type SkillConfigInput = z.infer<typeof skillConfigSchema>
export type SkillMarkdownInput = z.infer<typeof skillMarkdownSchema>
