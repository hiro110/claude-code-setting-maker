import { ZodError, ZodSchema } from 'zod'

/**
 * ZodErrorを人間が読める形式にフォーマットする
 *
 * @param error - ZodError
 * @returns フォーマットされたエラーメッセージ
 */
export function formatZodError(error: ZodError): string {
  return error.errors
    .map((err) => {
      const path = err.path.length > 0 ? `${err.path.join('.')}: ` : ''
      return `${path}${err.message}`
    })
    .join('; ')
}

/**
 * データをZodスキーマでバリデーションする
 *
 * @param data - バリデーション対象のデータ
 * @param schema - Zodスキーマ
 * @returns バリデーション結果（成功または失敗）
 */
export function validateWithSchema<T>(
  data: unknown,
  schema: ZodSchema<T>
): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(data)

  if (!result.success) {
    return {
      success: false,
      error: formatZodError(result.error),
    }
  }

  return {
    success: true,
    data: result.data,
  }
}
