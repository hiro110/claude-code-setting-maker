import { z } from 'zod'

/**
 * Hookタイプのスキーマ
 */
export const hookTypeSchema = z.enum(['preToolUse', 'postToolUse', 'stop'])

/**
 * ツール名のスキーマ
 */
export const toolNameSchema = z.enum([
  'Read',
  'Write',
  'Edit',
  'Bash',
  'Grep',
  'Glob',
  'WebFetch',
  'WebSearch',
  'Task',
  'AskUserQuestion',
])

/**
 * Hook設定のスキーマ
 */
export const hookConfigSchema = z.object({
  name: z
    .string()
    .min(1, 'Hook名は必須です')
    .max(50, 'Hook名は50文字以内で入力してください'),
  type: hookTypeSchema,
  command: z
    .string()
    .min(1, 'コマンドは必須です')
    .max(500, 'コマンドは500文字以内で入力してください'),
  tool: toolNameSchema.optional(),
  condition: z.string().max(200, '条件は200文字以内で入力してください').optional(),
  description: z.string().max(500, '説明は500文字以内で入力してください').optional(),
  enabled: z.boolean().optional().default(true),
})

/**
 * Hooks設定全体のスキーマ
 */
export const hooksSettingsSchema = z.object({
  preToolUse: z.array(hookConfigSchema).optional(),
  postToolUse: z.array(hookConfigSchema).optional(),
  stop: z.array(hookConfigSchema).optional(),
})

/**
 * 型推論ヘルパー
 */
export type HookTypeInput = z.infer<typeof hookTypeSchema>
export type ToolNameInput = z.infer<typeof toolNameSchema>
export type HookConfigInput = z.infer<typeof hookConfigSchema>
export type HooksSettingsInput = z.infer<typeof hooksSettingsSchema>
