import { z } from 'zod'

/**
 * 拡張機能タイプのスキーマ
 */
export const extensionTypeSchema = z.enum(['skill', 'agent', 'hook', 'settings'])

/**
 * モデル選択のスキーマ
 */
export const modelSelectionSchema = z.enum([
  'claude-opus-4-6',
  'claude-sonnet-4-5-20250929',
  'claude-haiku-4-5-20251001',
])

/**
 * 生成リクエストのスキーマ
 */
export const generateRequestSchema = z.object({
  type: extensionTypeSchema,
  model: modelSelectionSchema,
  description: z
    .string()
    .min(10, '説明は10文字以上入力してください')
    .max(2000, '説明は2000文字以内で入力してください')
    .trim(),
})

/**
 * 生成成功レスポンスのスキーマ
 */
export const generateSuccessResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    content: z.string(),
    filename: z.string(),
    language: z.enum(['json', 'markdown']),
  }),
})

/**
 * 生成エラーレスポンスのスキーマ
 */
export const generateErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
})

/**
 * 生成レスポンスのスキーマ（成功または失敗）
 */
export const generateResponseSchema = z.discriminatedUnion('success', [
  generateSuccessResponseSchema,
  generateErrorResponseSchema,
])

/**
 * 型推論ヘルパー
 */
export type GenerateRequestInput = z.infer<typeof generateRequestSchema>
export type GenerateSuccessResponseOutput = z.infer<typeof generateSuccessResponseSchema>
export type GenerateErrorResponseOutput = z.infer<typeof generateErrorResponseSchema>
export type GenerateResponseOutput = z.infer<typeof generateResponseSchema>
