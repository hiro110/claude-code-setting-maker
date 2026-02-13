/**
 * Claude Code Settings設定
 *
 * ~/.claude/settings.json の全体設定
 */

import type { HooksSettings } from './hook.types'

/**
 * Permission Mode
 */
export type PermissionMode =
  | 'ask'
  | 'acceptEdits'
  | 'bypassPermissions'
  | 'delegate'
  | 'dontAsk'

/**
 * 自動承認ツール設定
 */
export interface AllowedTool {
  tool: string
  permission?: string
}

/**
 * UI設定
 */
export interface UISettings {
  /**
   * カラーテーマ
   */
  theme?: 'light' | 'dark' | 'auto'

  /**
   * フォントサイズ
   */
  fontSize?: number

  /**
   * ターミナル設定
   */
  terminal?: {
    shell?: string
    fontFamily?: string
  }
}

/**
 * API設定
 */
export interface APISettings {
  /**
   * APIキー（通常は環境変数で管理）
   */
  apiKey?: string

  /**
   * ベースURL（オプション）
   */
  baseURL?: string

  /**
   * タイムアウト（ミリ秒）
   */
  timeout?: number
}

/**
 * Claude Code全体設定
 */
export interface ClaudeSettings {
  /**
   * デフォルトのPermission Mode
   */
  permissionMode?: PermissionMode

  /**
   * 自動承認するツール
   */
  allowedTools?: AllowedTool[]

  /**
   * Hooks設定
   */
  hooks?: HooksSettings

  /**
   * UI設定
   */
  ui?: UISettings

  /**
   * API設定
   */
  api?: APISettings

  /**
   * その他の設定（拡張可能）
   */
  [key: string]: unknown
}
