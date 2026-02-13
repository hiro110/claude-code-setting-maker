import { safeStringify } from '@/lib/json-utils'
import type { HooksFormData } from '@/types/form-data.types'

/**
 * HooksフォームデータからJSONを生成する
 *
 * @param formData - Hooksフォームデータ
 * @returns Hook JSON文字列（成功または失敗）
 */
export function generateHooksJSON(formData: HooksFormData): {
  success: boolean
  data?: string
  error?: string
} {
  const hooksData: Record<string, unknown> = {}

  // 空でないフィールドのみ追加
  if (formData.preToolUse && formData.preToolUse.length > 0) {
    hooksData.preToolUse = formData.preToolUse
  }

  if (formData.postToolUse && formData.postToolUse.length > 0) {
    hooksData.postToolUse = formData.postToolUse
  }

  if (formData.stop && formData.stop.length > 0) {
    hooksData.stop = formData.stop
  }

  return safeStringify(hooksData, true)
}
