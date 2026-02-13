/**
 * Claude Code Skill設定
 *
 * Skillsは特定のタスクに特化したプロンプトテンプレート。
 * ユーザーが /skill-name で呼び出せる。
 */

/**
 * Skillパラメータ定義
 */
export interface SkillParameter {
  name: string
  description: string
  required?: boolean
  default?: string
}

/**
 * Skill設定（.md形式のfrontmatter）
 */
export interface SkillConfig {
  /**
   * Skillの名前（スラッシュコマンド名になる）
   */
  name: string

  /**
   * Skillの説明
   */
  description: string

  /**
   * パラメータ定義（オプション）
   */
  parameters?: SkillParameter[]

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
 * Skill Markdown構造
 * frontmatter + プロンプトテンプレート本文
 */
export interface SkillMarkdown {
  /**
   * YAMLフロントマター（設定）
   */
  frontmatter: SkillConfig

  /**
   * プロンプトテンプレート本文
   */
  content: string
}
