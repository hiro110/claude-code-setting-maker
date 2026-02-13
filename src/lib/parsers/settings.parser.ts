import { safeParse } from '@/lib/json-utils'
import { claudeSettingsSchema } from '@/schemas/settings.schema'

/**
 * Settings JSONをパース・バリデーションする
 *
 * @param content - Settings JSON内容
 * @returns パース・バリデーション結果
 */
export function parseSettings(content: string): {
  success: boolean
  data?: Record<string, unknown>
  error?: string
} {
  // 1. JSON として解析
  const jsonResult = safeParse(content)

  if (!jsonResult.success) {
    return {
      success: false,
      error: `Settings JSON parse failed: ${jsonResult.error}`,
    }
  }

  // 2. Zodスキーマでバリデーション
  const validation = claudeSettingsSchema.safeParse(jsonResult.data)

  if (!validation.success) {
    return {
      success: false,
      error: `Settings validation failed: ${validation.error.errors
        .map((err) => `${err.path.join('.')}: ${err.message}`)
        .join(', ')}`,
    }
  }

  return {
    success: true,
    data: validation.data as Record<string, unknown>,
  }
}
