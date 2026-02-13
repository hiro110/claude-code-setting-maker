/**
 * Cloudflare KV Namespace型定義
 * 実際の型はCloudflare Workersランタイムで提供される
 */
export interface KVNamespace {
  get<T = unknown>(
    key: string,
    type?: 'text' | 'json' | 'arrayBuffer' | 'stream'
  ): Promise<T | null>
  put(
    key: string,
    value: string,
    options?: { expirationTtl?: number }
  ): Promise<void>
}

/**
 * レート制限結果
 */
export interface RateLimitResult {
  /**
   * リクエストが許可されたか
   */
  allowed: boolean

  /**
   * 残りリクエスト数
   */
  remaining: number

  /**
   * リセットまでの秒数（制限超過時のみ）
   */
  resetIn?: number
}

/**
 * Cloudflare KVを使用した分散レート制限
 *
 * @param kv - Cloudflare KV Namespace
 * @param ip - クライアントIPアドレス
 * @param maxRequests - 最大リクエスト数（デフォルト: 10）
 * @param windowMs - 時間ウィンドウ（ミリ秒、デフォルト: 60000 = 1分）
 * @returns レート制限結果
 */
export async function checkRateLimit(
  kv: KVNamespace,
  ip: string,
  maxRequests = 10,
  windowMs = 60000
): Promise<RateLimitResult> {
  const key = `rate-limit:${ip}`
  const now = Date.now()

  try {
    // KVから現在のレート制限データを取得
    const data = await kv.get<{
      count: number
      resetAt: number
    }>(key, 'json')

    // データが存在しない、または期限切れの場合は新規作成
    if (!data || now > data.resetAt) {
      await kv.put(
        key,
        JSON.stringify({ count: 1, resetAt: now + windowMs }),
        {
          expirationTtl: Math.ceil(windowMs / 1000),
        }
      )

      return {
        allowed: true,
        remaining: maxRequests - 1,
      }
    }

    // レート制限超過チェック
    if (data.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetIn: Math.ceil((data.resetAt - now) / 1000),
      }
    }

    // カウントをインクリメント
    await kv.put(
      key,
      JSON.stringify({ count: data.count + 1, resetAt: data.resetAt }),
      {
        expirationTtl: Math.ceil((data.resetAt - now) / 1000),
      }
    )

    return {
      allowed: true,
      remaining: maxRequests - data.count - 1,
    }
  } catch (_error) {
    // KVエラー時はフェイルオープン（リクエストを許可）
    // ログ記録などは実装環境に応じて追加
    return {
      allowed: true,
      remaining: maxRequests,
    }
  }
}

/**
 * インメモリフォールバック（開発環境用）
 *
 * Cloudflare KVが利用できない環境でのフォールバック。
 * 本番環境では使用しないこと。
 */
const memoryStore = new Map<
  string,
  { count: number; resetAt: number }
>()

/**
 * インメモリレート制限（開発環境用）
 *
 * @param ip - クライアントIPアドレス
 * @param maxRequests - 最大リクエスト数
 * @param windowMs - 時間ウィンドウ（ミリ秒）
 * @returns レート制限結果
 */
export function checkRateLimitMemory(
  ip: string,
  maxRequests = 10,
  windowMs = 60000
): RateLimitResult {
  const key = `rate-limit:${ip}`
  const now = Date.now()

  const data = memoryStore.get(key)

  // データが存在しない、または期限切れの場合は新規作成
  if (!data || now > data.resetAt) {
    memoryStore.set(key, { count: 1, resetAt: now + windowMs })

    // 期限切れエントリを定期クリーンアップ
    setTimeout(() => {
      const entry = memoryStore.get(key)
      if (entry && Date.now() > entry.resetAt) {
        memoryStore.delete(key)
      }
    }, windowMs)

    return {
      allowed: true,
      remaining: maxRequests - 1,
    }
  }

  // レート制限超過チェック
  if (data.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetIn: Math.ceil((data.resetAt - now) / 1000),
    }
  }

  // カウントをインクリメント
  data.count += 1
  memoryStore.set(key, data)

  return {
    allowed: true,
    remaining: maxRequests - data.count,
  }
}
