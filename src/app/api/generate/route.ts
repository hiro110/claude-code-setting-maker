import { anthropic, DEFAULT_MODEL } from '@/lib/anthropic'
import { generateRequestSchema } from '@/schemas/generate-request.schema'
import { checkRateLimitMemory } from '@/lib/rate-limiter'
import {
  buildSkillPrompt,
  buildAgentPrompt,
  buildHookPrompt,
  buildSettingsPrompt,
} from '@/lib/prompts'
import {
  parseResponse,
  parseSkill,
  parseAgent,
  parseHook,
  parseSettings,
} from '@/lib/parsers'
import type { ExtensionType } from '@/types'

// Cloudflare Workers Edge Runtime
export const runtime = 'edge'

/**
 * エラーレスポンスを生成
 */
function errorResponse(error: string, status = 500, code?: string) {
  return new Response(
    JSON.stringify({
      success: false,
      error,
      code,
    }),
    {
      status,
      headers: { 'Content-Type': 'application/json' },
    }
  )
}

/**
 * POST /api/generate
 *
 * Claude APIを使用して設定ファイルを生成
 */
export async function POST(req: Request): Promise<Response> {
  // Edge Runtimeの環境変数は process.env からアクセス
  // Cloudflare Workers デプロイ時は context.env から取得
  try {
    // 1. IPアドレス取得
    const ip =
      req.headers.get('CF-Connecting-IP') ||
      req.headers.get('X-Forwarded-For') ||
      'unknown'

    // 2. レート制限チェック（開発環境ではインメモリ使用）
    const rateLimit = checkRateLimitMemory(ip)

    if (!rateLimit.allowed) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Rate limit exceeded. Please try again later.',
          code: 'RATE_LIMIT',
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(rateLimit.resetIn || 60),
          },
        }
      )
    }

    // 3. リクエストボディをパース
    const body = await req.json()

    // 4. バリデーション
    const validation = generateRequestSchema.safeParse(body)

    if (!validation.success) {
      return errorResponse(
        `Validation failed: ${validation.error.errors
          .map((err) => `${err.path.join('.')}: ${err.message}`)
          .join(', ')}`,
        400,
        'VALIDATION_ERROR'
      )
    }

    const { type, model, description } = validation.data

    // 5. プロンプト選択
    const prompt = selectPrompt(type, description)

    // 6. Anthropic API呼び出し
    const response = await anthropic.messages.create({
      model: model || DEFAULT_MODEL,
      max_tokens: 4096,
      temperature: 1.0,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    // 7. レスポンステキストを取得
    const rawContent =
      response.content[0]?.type === 'text' ? response.content[0].text : ''

    if (!rawContent) {
      return errorResponse(
        'Failed to generate content from AI',
        500,
        'AI_GENERATION_ERROR'
      )
    }

    // 8. レスポンスをパース
    const { content, filename, language } = parseResponse(rawContent, type)

    // 9. タイプ別バリデーション
    const parseResult = parseByType(type, content)

    if (!parseResult.success) {
      return errorResponse(
        `Generated content validation failed: ${parseResult.error}`,
        500,
        'VALIDATION_ERROR'
      )
    }

    // 10. 成功レスポンス
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          content,
          filename,
          language,
        },
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Remaining': String(rateLimit.remaining),
        },
      }
    )
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : 'Internal server error',
      500,
      'INTERNAL_ERROR'
    )
  }
}

/**
 * 拡張機能タイプに応じたプロンプトを選択
 */
function selectPrompt(type: ExtensionType, description: string): string {
  switch (type) {
    case 'skill':
      return buildSkillPrompt(description)
    case 'agent':
      return buildAgentPrompt(description)
    case 'hook':
      return buildHookPrompt(description)
    case 'settings':
      return buildSettingsPrompt(description)
    default:
      throw new Error(`Unknown extension type: ${type}`)
  }
}

/**
 * タイプ別パーサーでバリデーション
 */
function parseByType(
  type: ExtensionType,
  content: string
): { success: boolean; error?: string } {
  switch (type) {
    case 'skill':
      return parseSkill(content)
    case 'agent':
      return parseAgent(content)
    case 'hook':
      return parseHook(content)
    case 'settings':
      return parseSettings(content)
    default:
      return { success: false, error: `Unknown extension type: ${type}` }
  }
}
