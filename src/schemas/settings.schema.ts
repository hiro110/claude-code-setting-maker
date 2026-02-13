import { z } from 'zod'
import { hooksSettingsSchema } from './hook.schema'

/**
 * Permission Modeのスキーマ
 */
export const permissionModeSchema = z.enum([
  'ask',
  'acceptEdits',
  'bypassPermissions',
  'delegate',
  'dontAsk',
])

/**
 * 自動承認ツール設定のスキーマ
 */
export const allowedToolSchema = z.object({
  tool: z.string().min(1, 'ツール名は必須です'),
  permission: z.string().optional(),
})

/**
 * UI設定のスキーマ
 */
export const uiSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'auto']).optional(),
  fontSize: z.number().int().min(8).max(32).optional(),
  terminal: z
    .object({
      shell: z.string().optional(),
      fontFamily: z.string().optional(),
    })
    .optional(),
})

/**
 * API設定のスキーマ
 */
export const apiSettingsSchema = z.object({
  apiKey: z.string().optional(),
  baseURL: z.string().url().optional(),
  timeout: z.number().int().min(1000).max(60000).optional(),
})

/**
 * Claude Code全体設定のスキーマ
 */
export const claudeSettingsSchema = z
  .object({
    permissionMode: permissionModeSchema.optional(),
    allowedTools: z.array(allowedToolSchema).optional(),
    hooks: hooksSettingsSchema.optional(),
    ui: uiSettingsSchema.optional(),
    api: apiSettingsSchema.optional(),
  })
  .passthrough() // その他の設定を許可

/**
 * 型推論ヘルパー
 */
export type PermissionModeInput = z.infer<typeof permissionModeSchema>
export type AllowedToolInput = z.infer<typeof allowedToolSchema>
export type UISettingsInput = z.infer<typeof uiSettingsSchema>
export type APISettingsInput = z.infer<typeof apiSettingsSchema>
export type ClaudeSettingsInput = z.infer<typeof claudeSettingsSchema>
