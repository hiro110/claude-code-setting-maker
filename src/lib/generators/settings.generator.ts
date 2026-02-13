import { safeStringify } from '@/lib/json-utils'
import type { SettingsFormData } from '@/types/form-data.types'

/**
 * SettingsフォームデータからJSONを生成する
 *
 * @param formData - Settingsフォームデータ
 * @returns Settings JSON文字列（成功または失敗）
 */
export function generateSettingsJSON(formData: SettingsFormData): {
  success: boolean
  data?: string
  error?: string
} {
  const settingsData: Record<string, unknown> = {}

  // 各フィールドを追加（undefinedでないもののみ）
  if (formData.permissionMode !== undefined) {
    settingsData.permissionMode = formData.permissionMode
  }

  if (formData.allowedTools && formData.allowedTools.length > 0) {
    settingsData.allowedTools = formData.allowedTools
  }

  if (formData.hooks) {
    settingsData.hooks = formData.hooks
  }

  if (formData.ui) {
    settingsData.ui = formData.ui
  }

  if (formData.api) {
    settingsData.api = formData.api
  }

  // その他のカスタムフィールドを追加
  Object.keys(formData).forEach((key) => {
    if (
      !['permissionMode', 'allowedTools', 'hooks', 'ui', 'api'].includes(key)
    ) {
      settingsData[key] = formData[key]
    }
  })

  return safeStringify(settingsData, true)
}
