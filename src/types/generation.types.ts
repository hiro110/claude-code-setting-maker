/**
 * 拡張機能のタイプ
 */
export type ExtensionType = 'skill' | 'agent' | 'hook' | 'settings'

/**
 * 利用可能なClaudeモデル
 */
export type ModelSelection =
  | 'claude-opus-4-6'
  | 'claude-sonnet-4-5-20250929'
  | 'claude-haiku-4-5-20251001'

/**
 * ワークフローの状態
 */
export type WorkflowState = 'idle' | 'generating' | 'preview' | 'editing' | 'error'

/**
 * 生成リクエスト
 */
export interface GenerateRequest {
  type: ExtensionType
  model: ModelSelection
  description: string
}

/**
 * 生成成功レスポンス
 */
export interface GenerateSuccessResponse {
  success: true
  data: {
    content: string
    filename: string
    language: 'json' | 'markdown'
  }
}

/**
 * 生成エラーレスポンス
 */
export interface GenerateErrorResponse {
  success: false
  error: string
}

/**
 * 生成レスポンス（成功または失敗）
 */
export type GenerateResponse = GenerateSuccessResponse | GenerateErrorResponse
