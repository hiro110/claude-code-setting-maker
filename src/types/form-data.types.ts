/**
 * フォーム編集用のデータ型定義
 *
 * AI生成後、ユーザーがフォームで編集したデータを表現する。
 * ジェネレーターでファイル形式に戻す際に使用。
 */

import type {
  SkillParameter,
  AgentTool,
  AgentPermissionMode,
  HookType,
  ToolName,
  PermissionMode,
} from './index'

/**
 * Skillフォームデータ
 */
export interface SkillFormData {
  name: string
  description: string
  parameters?: SkillParameter[]
  examples?: string[]
  tags?: string[]
  content: string
}

/**
 * Agentフォームデータ
 */
export interface AgentFormData {
  name: string
  description: string
  tools: AgentTool[]
  defaultPermissionMode?: AgentPermissionMode
  examples?: string[]
  tags?: string[]
  content: string
}

/**
 * 個別Hookフォームデータ
 */
export interface HookConfigFormData {
  name: string
  type: HookType
  command: string
  tool?: ToolName
  condition?: string
  description?: string
  enabled?: boolean
}

/**
 * Hooks全体フォームデータ
 */
export interface HooksFormData {
  preToolUse?: HookConfigFormData[]
  postToolUse?: HookConfigFormData[]
  stop?: HookConfigFormData[]
}

/**
 * AllowedToolフォームデータ
 */
export interface AllowedToolFormData {
  tool: string
  permission?: string
}

/**
 * UI設定フォームデータ
 */
export interface UISettingsFormData {
  theme?: 'light' | 'dark' | 'auto'
  fontSize?: number
  terminal?: {
    shell?: string
    fontFamily?: string
  }
}

/**
 * API設定フォームデータ
 */
export interface APISettingsFormData {
  apiKey?: string
  baseURL?: string
  timeout?: number
}

/**
 * Settings全体フォームデータ
 */
export interface SettingsFormData {
  permissionMode?: PermissionMode
  allowedTools?: AllowedToolFormData[]
  hooks?: HooksFormData
  ui?: UISettingsFormData
  api?: APISettingsFormData
  [key: string]: unknown // その他のカスタムフィールド
}
