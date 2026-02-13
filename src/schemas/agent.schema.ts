import { z } from 'zod'

/**
 * 利用可能なツールのスキーマ
 */
export const agentToolSchema = z.enum([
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
 * Permission Modeのスキーマ
 */
export const agentPermissionModeSchema = z.enum([
  'acceptEdits',
  'bypassPermissions',
  'default',
  'delegate',
  'dontAsk',
  'plan',
])

/**
 * Agent設定のスキーマ
 */
export const agentConfigSchema = z.object({
  name: z
    .string()
    .min(1, 'Agent名は必須です')
    .max(50, 'Agent名は50文字以内で入力してください')
    .regex(/^[a-z0-9-]+$/, 'Agent名は小文字英数字とハイフンのみ使用可能です'),
  description: z
    .string()
    .min(10, '説明は10文字以上入力してください')
    .max(500, '説明は500文字以内で入力してください'),
  tools: z
    .array(agentToolSchema)
    .min(1, '最低1つのツールを指定してください')
    .max(10, 'ツールは最大10個まで指定可能です'),
  defaultPermissionMode: agentPermissionModeSchema.optional(),
  examples: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
})

/**
 * Agent Markdownのスキーマ
 */
export const agentMarkdownSchema = z.object({
  frontmatter: agentConfigSchema,
  content: z
    .string()
    .min(10, 'システムプロンプトは10文字以上入力してください')
    .max(5000, 'システムプロンプトは5000文字以内で入力してください'),
})

/**
 * 型推論ヘルパー
 */
export type AgentToolInput = z.infer<typeof agentToolSchema>
export type AgentPermissionModeInput = z.infer<typeof agentPermissionModeSchema>
export type AgentConfigInput = z.infer<typeof agentConfigSchema>
export type AgentMarkdownInput = z.infer<typeof agentMarkdownSchema>
