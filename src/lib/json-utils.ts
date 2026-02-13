import { ZodSchema } from 'zod'

/**
 * JSON文字列を安全にパースする
 *
 * @param json - JSON文字列
 * @param schema - Zodスキーマ（オプション）
 * @returns パース結果（成功または失敗）
 */
export function safeParse<T = unknown>(
  json: string,
  schema?: ZodSchema<T>
): { success: true; data: T } | { success: false; error: string } {
  try {
    const parsed = JSON.parse(json)

    // スキーマが指定されている場合はバリデーション
    if (schema) {
      const validated = schema.safeParse(parsed)

      if (!validated.success) {
        return {
          success: false,
          error: validated.error.errors
            .map((err) => `${err.path.join('.')}: ${err.message}`)
            .join(', '),
        }
      }

      return { success: true, data: validated.data }
    }

    return { success: true, data: parsed as T }
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? `JSON parse error: ${error.message}`
          : 'JSON parse error: Unknown error',
    }
  }
}

/**
 * オブジェクトを安全にJSON文字列化する
 *
 * @param data - 文字列化するデータ
 * @param pretty - 整形するかどうか（デフォルト: true）
 * @returns JSON文字列（成功または失敗）
 */
export function safeStringify(
  data: unknown,
  pretty = true
): { success: true; data: string } | { success: false; error: string } {
  try {
    const json = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)

    return { success: true, data: json }
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? `JSON stringify error: ${error.message}. This might be due to circular references.`
          : 'JSON stringify error: Unknown error',
    }
  }
}
