/**
 * Claude Code Hooks設定
 *
 * Hooksはツール実行時やセッション終了時に自動実行されるシェルコマンド。
 * ~/.claude/settings.json の hooks セクションで定義。
 */

/**
 * Hookタイプ
 */
export type HookType = 'preToolUse' | 'postToolUse' | 'stop'

/**
 * ツール名
 */
export type ToolName =
  | 'Read'
  | 'Write'
  | 'Edit'
  | 'Bash'
  | 'Grep'
  | 'Glob'
  | 'WebFetch'
  | 'WebSearch'
  | 'Task'
  | 'AskUserQuestion'

/**
 * Hook設定
 */
export interface HookConfig {
  /**
   * Hook名（識別用）
   */
  name: string

  /**
   * Hookタイプ
   */
  type: HookType

  /**
   * 実行するシェルコマンド
   */
  command: string

  /**
   * 対象ツール（preToolUse/postToolUseの場合）
   */
  tool?: ToolName

  /**
   * 実行条件（オプション）
   * 例: "file_path endsWith .ts"
   */
  condition?: string

  /**
   * 説明
   */
  description?: string

  /**
   * 有効/無効
   */
  enabled?: boolean
}

/**
 * Hooks設定全体（settings.jsonの hooks セクション）
 */
export interface HooksSettings {
  preToolUse?: HookConfig[]
  postToolUse?: HookConfig[]
  stop?: HookConfig[]
}
