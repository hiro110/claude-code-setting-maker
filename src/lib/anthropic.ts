import 'server-only'
import Anthropic from '@anthropic-ai/sdk'

/**
 * Anthropic APIクライアント
 *
 * サーバーサイドでのみ使用可能。
 * APIキーは環境変数から取得。
 */
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

/**
 * デフォルトモデル設定
 */
export const DEFAULT_MODEL = 'claude-sonnet-4-5-20250929' as const

/**
 * APIパラメータのデフォルト値
 */
export const DEFAULT_API_PARAMS = {
  max_tokens: 4096,
  temperature: 1.0,
} as const
