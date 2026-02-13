import { safeParse } from '@/lib/json-utils'
import { hooksSettingsSchema } from '@/schemas/hook.schema'

/**
 * Hook JSONをパース・バリデーションする
 *
 * @param content - Hook JSON内容
 * @returns パース・バリデーション結果
 */
export function parseHook(content: string): {
  success: boolean
  data?: Record<string, unknown>
  error?: string
} {
  // 1. JSON として解析
  const jsonResult = safeParse(content)

  if (!jsonResult.success) {
    return {
      success: false,
      error: `Hook JSON parse failed: ${jsonResult.error}`,
    }
  }

  // 2. Zodスキーマでバリデーション
  const validation = hooksSettingsSchema.safeParse(jsonResult.data)

  if (!validation.success) {
    return {
      success: false,
      error: `Hook validation failed: ${validation.error.errors
        .map((err) => `${err.path.join('.')}: ${err.message}`)
        .join(', ')}`,
    }
  }

  return {
    success: true,
    data: validation.data as Record<string, unknown>,
  }
}
