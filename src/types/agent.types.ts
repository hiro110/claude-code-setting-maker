/**
 * Claude Code Custom Agent設定
 *
 * Custom Agentsは特定のタスクに特化したサブエージェント。
 * Taskツールで呼び出し可能。
 */

/**
 * 利用可能なツール
 */
export type AgentTool =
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
 * Agent Permission Mode
 */
export type AgentPermissionMode =
  | 'acceptEdits'
  | 'bypassPermissions'
  | 'default'
  | 'delegate'
  | 'dontAsk'
  | 'plan'

/**
 * Custom Agent設定（.md形式のfrontmatter）
 */
export interface AgentConfig {
  /**
   * Agentの名前
   */
  name: string

  /**
   * Agentの説明
   */
  description: string

  /**
   * 利用可能なツール
   */
  tools: AgentTool[]

  /**
   * デフォルトのPermission Mode（オプション）
   */
  defaultPermissionMode?: AgentPermissionMode

  /**
   * 使用例（オプション）
   */
  examples?: string[]

  /**
   * タグ（検索用、オプション）
   */
  tags?: string[]
}

/**
 * Agent Markdown構造
 * frontmatter + システムプロンプト本文
 */
export interface AgentMarkdown {
  /**
   * YAMLフロントマター（設定）
   */
  frontmatter: AgentConfig

  /**
   * システムプロンプト本文
   */
  content: string
}
