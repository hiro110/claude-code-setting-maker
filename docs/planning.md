# Claude Code 設定メーカー - プロジェクト計画書

## 📋 プロジェクト概要

### 目的
Webアプリベースで、ユーザーの入力によってClaude Codeの拡張機能（Skills、Custom Agents、Hooks）の設定ファイル（JSON/MD）を簡単に生成できるツールを開発する。

### コアバリュー
- **簡単さ**: ユーザーに負荷をかけず、気軽にファイルを生成
- **正確さ**: 公式リファレンスに基づいた適切なファイル生成
- **実用性**: 生成したファイルをすぐにClaude Codeで利用可能

### 主要機能
1. **AI駆動の生成**: 自然言語の説明からAnthropic APIで設定ファイルを生成
2. **2つのモード**:
   - AI生成モード（初期生成）
   - フォーム編集モード（詳細調整）
3. **リアルタイムプレビュー**: Monaco Editorでのシンタックスハイライト付きプレビュー
4. **エクスポート機能**: ワンクリックでファイルダウンロード
5. **使い方ガイド**: Claude Code上での実行方法を案内

---

## 🏗️ システムアーキテクチャ

### 技術スタック

#### フロントエンド
- **フレームワーク**: Next.js 15 (App Router)
- **言語**: TypeScript (Strict Mode)
- **スタイリング**: Tailwind CSS
- **UIコンポーネント**: shadcn/ui
- **コードエディタ**: Monaco Editor (遅延ロード)
- **フォーム管理**: React Hook Form + Zod
- **状態管理**: React Hooks (useGeneration, useFormEditor)

#### バックエンド
- **API Route**: Next.js API Routes (`/api/generate`) with Edge Runtime
- **AI API**: Anthropic SDK (@anthropic-ai/sdk)
- **バリデーション**: Zod
- **レート制限**: Cloudflare KV (Key-Value Storage)
- **YAMLパーサー**: gray-matter
- **デプロイ**: Cloudflare Pages + Workers

#### テスト・品質管理
- **単体/統合テスト**: Vitest + React Testing Library
- **E2Eテスト**: Playwright
- **カバレッジ**: 80%以上
- **リンター**: ESLint
- **フォーマッター**: Prettier

#### デプロイ・インフラ
- **ホスティング**: Cloudflare Pages
- **API**: Cloudflare Workers (Edge Runtime)
- **レート制限**: Cloudflare KV
- **CDN**: Cloudflare Edge Network (自動)

### UI/UXフロー

```
┌─────────────────────────────────────────────────────────────┐
│                     App Header                               │
│  Claude Code Settings Generator                              │
└─────────────────────────────────────────────────────────────┘
┌──────────────────────────┬──────────────────────────────────┐
│   左パネル: 入力           │   右パネル: プレビュー/編集       │
│                          │                                  │
│  1. 拡張機能タイプ選択    │  [idle] 空の状態                 │
│     ┌─────────────┐      │  - 使い方の説明                  │
│     │ Skill       │▼     │                                  │
│     └─────────────┘      │  [generating] ローディング       │
│                          │  - スケルトンUI                  │
│  2. モデル選択            │                                  │
│     ○ Opus 4.6           │  [preview] プレビュー            │
│     ● Sonnet 4.5         │  ┌──────────────────────┐       │
│     ○ Haiku 4.5          │  │ Monaco Editor        │       │
│                          │  │ (シンタックス        │       │
│  3. 目的を入力            │  │  ハイライト)         │       │
│     ┌─────────────────┐  │  └──────────────────────┘       │
│     │ Code reviewer   │  │  [Download] [Edit Details]       │
│     │ that checks for │  │  使い方ガイド:                   │
│     │ security issues │  │  1. ファイルを保存               │
│     │                 │  │  2. Claude Codeを再起動          │
│     └─────────────────┘  │                                  │
│                          │  [editing] フォーム編集          │
│     [Generate]           │  ┌──────────────────────┐       │
│                          │  │ 構造化フォーム       │       │
│                          │  │ - name: ___          │       │
│                          │  │ - description: ___   │       │
│                          │  │ - tools: [x][x]      │       │
│                          │  └──────────────────────┘       │
│                          │  [Apply] [Cancel]                │
│                          │                                  │
│                          │  [error] エラー表示              │
│                          │  - エラーメッセージ              │
│                          │  [Try Again]                     │
└──────────────────────────┴──────────────────────────────────┘
```

### データフロー

```
1. ユーザー入力
   ↓
2. フロントエンド
   - バリデーション (Zod)
   - POST /api/generate
   ↓
3. API Route
   - レート制限チェック
   - リクエストバリデーション
   - タイプ別プロンプト選択
   - Anthropic API呼び出し
   ↓
4. Anthropic API
   - AI生成
   ↓
5. API Route (レスポンス処理)
   - レスポンスパース (コードフェンス除去)
   - バリデーション (Zod)
   - ファイル名推測
   ↓
6. フロントエンド
   - プレビュー表示 (Monaco)
   - エクスポート可能に
   - フォーム編集可能に
```

### プロジェクト構造

```
claude-code-setting-maker/
├── src/
│   ├── app/
│   │   ├── layout.tsx                   # ルートレイアウト
│   │   ├── page.tsx                     # メインページ
│   │   └── api/
│   │       └── generate/
│   │           └── route.ts             # POST /api/generate
│   │
│   ├── components/
│   │   ├── ui/                          # shadcn/ui
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx
│   │   │   └── SplitPane.tsx
│   │   ├── generation/
│   │   │   └── GenerationForm.tsx       # 左パネル
│   │   ├── preview/
│   │   │   ├── PreviewPanel.tsx         # 右パネル
│   │   │   ├── CodePreview.tsx          # Monaco
│   │   │   ├── UsageGuide.tsx
│   │   │   └── ExportButton.tsx
│   │   ├── editor/
│   │   │   ├── FormEditor.tsx
│   │   │   ├── SettingsFormEditor.tsx
│   │   │   ├── AgentFormEditor.tsx
│   │   │   ├── HookFormEditor.tsx
│   │   │   └── SkillFormEditor.tsx
│   │   └── shared/
│   │       ├── DynamicFieldArray.tsx
│   │       └── ErrorBoundary.tsx
│   │
│   ├── lib/
│   │   ├── anthropic.ts                 # Anthropic SDK
│   │   ├── prompts/
│   │   │   ├── skill.prompt.ts
│   │   │   ├── agent.prompt.ts
│   │   │   ├── hook.prompt.ts
│   │   │   └── settings.prompt.ts
│   │   ├── parsers/
│   │   │   ├── response-parser.ts
│   │   │   ├── settings.parser.ts
│   │   │   ├── agent.parser.ts
│   │   │   ├── hook.parser.ts
│   │   │   └── skill.parser.ts
│   │   ├── generators/
│   │   │   ├── settings.generator.ts
│   │   │   ├── agent.generator.ts
│   │   │   ├── hook.generator.ts
│   │   │   └── skill.generator.ts
│   │   ├── rate-limiter.ts
│   │   ├── file-utils.ts
│   │   ├── frontmatter.ts
│   │   └── json-utils.ts
│   │
│   ├── schemas/                         # Zodスキーマ
│   ├── types/                           # TypeScript型定義
│   ├── hooks/                           # カスタムフック
│   └── __tests__/                       # テスト
│
├── e2e/                                 # E2Eテスト
├── docs/                                # ドキュメント
├── .env.example
└── README.md
```

---

## 📝 実装計画

### 全体タイムライン

**総期間: 8営業日**

| フェーズ | 期間 | 内容 |
|---------|------|------|
| Phase 1 | Day 1 | プロジェクト基盤構築 |
| Phase 2 | Day 2 | 型定義とバリデーション |
| Phase 3 | Day 2-3 | プロンプトエンジニアリングとAPI統合 |
| Phase 4 | Day 3-4 | フォーム編集用ジェネレーター |
| Phase 5 | Day 4-5 | AI生成UI |
| Phase 6 | Day 5-6 | フォーム編集UI |
| Phase 7 | Day 6-7 | テスト |
| Phase 8 | Day 7-8 | 最終調整とドキュメント |

### Phase 1: プロジェクト基盤構築 (Day 1)

#### 1.1 Next.jsプロジェクト初期化
```bash
pnpm create next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

#### 1.2 TypeScript厳格モード設定
tsconfig.jsonで以下を有効化：
- `strict`
- `noUncheckedIndexedAccess`
- `noImplicitReturns`
- `noFallthroughCasesInSwitch`
- `noUnusedLocals`
- `noUnusedParameters`

#### 1.3 依存関係インストール

**ランタイム:**
```bash
pnpm add @anthropic-ai/sdk zod gray-matter @monaco-editor/react react-hook-form @hookform/resolvers
```

**開発:**
```bash
pnpm add -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event @vitejs/plugin-react jsdom @playwright/test prettier prettier-plugin-tailwindcss @vitest/coverage-v8
```

#### 1.4 shadcn/ui初期化
```bash
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button card label select textarea tabs separator toast
```

#### 1.5 テスト環境構築
- Vitest設定 (jsdom、80%カバレッジ閾値)
- Playwright設定 (localhost:3000)

#### 1.6 環境変数設定

**開発環境（`.env.local`）:**
```bash
ANTHROPIC_API_KEY=your-key-here
RATE_LIMIT_MAX_REQUESTS=10
RATE_LIMIT_WINDOW_MS=60000
```

**本番環境（Cloudflare Pages設定）:**
- Cloudflare Dashboardで設定
- Environment Variables:
  - `ANTHROPIC_API_KEY` (Secret)
- KV Namespace Bindings:
  - `RATE_LIMIT_KV` → KV namespace作成して紐付け

**`.env.example`（コミット用）:**
```bash
ANTHROPIC_API_KEY=your-key-here
RATE_LIMIT_MAX_REQUESTS=10
RATE_LIMIT_WINDOW_MS=60000
# Cloudflare KV namespace name: claude-code-maker-rate-limit
```

#### 1.7 CI/CD設定

**GitHub Actions（テスト・ビルド）:**
```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm lint
      - run: pnpm tsc --noEmit
      - run: pnpm test:coverage
      - run: pnpm build
      - run: pnpm test:e2e
```

**Cloudflare Pages（自動デプロイ）:**
- GitHubリポジトリと連携
- mainブランチへのpush時に自動デプロイ
- プレビューデプロイ（PRごと）
- Build設定:
  - Build command: `pnpm build`
  - Build output directory: `.vercel/output/static`
  - Root directory: `/`

**成果物:**
- ✅ Next.jsプロジェクト
- ✅ 全依存関係インストール済み
- ✅ テスト・CI設定完了

---

### Phase 2: 型定義とバリデーション (Day 2)

#### 2.1 TypeScript型定義

**generation.types.ts:**
```typescript
export type ExtensionType = 'skill' | 'agent' | 'hook' | 'settings'
export type ModelSelection = 'claude-opus-4-6' | 'claude-sonnet-4-5-20250514' | 'claude-haiku-4-5-20250514'
export type WorkflowState = 'idle' | 'generating' | 'preview' | 'editing' | 'error'

export interface GenerateRequest {
  type: ExtensionType
  model: ModelSelection
  description: string
}

export interface GenerateResponse {
  success: true
  data: {
    content: string
    filename: string
    language: 'json' | 'markdown'
  }
}
```

**settings.types.ts, agent.types.ts, hook.types.ts, skill.types.ts:**
各拡張機能の型定義

#### 2.2 Zodスキーマ作成

```typescript
// generate-request.schema.ts
export const generateRequestSchema = z.object({
  type: z.enum(['skill', 'agent', 'hook', 'settings']),
  model: z.enum(['claude-opus-4-6', 'claude-sonnet-4-5-20250514', 'claude-haiku-4-5-20250514']),
  description: z.string().min(10).max(2000)
})
```

各拡張機能タイプの詳細なスキーマも作成

#### 2.3 ユーティリティ関数

- `frontmatter.ts`: YAML frontmatterパース/シリアライズ
- `json-utils.ts`: Zod付き安全なJSONパース
- `file-utils.ts`: ファイルダウンロードヘルパー
- `validation-utils.ts`: Zodエラーフォーマット

#### 2.4 TDDテスト作成

各スキーマとユーティリティのテストを**先に**書く (RED)

**成果物:**
- ✅ 完全な型定義
- ✅ Zodバリデーションスキーマ
- ✅ ユーティリティ関数
- ✅ 単体テスト (RED状態)

---

### Phase 3: プロンプトエンジニアリングとAPI統合 (Day 2-3)

#### 3.1 Anthropicクライアント作成

```typescript
// lib/anthropic.ts (server-only)
import Anthropic from '@anthropic-ai/sdk'

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})
```

#### 3.2 プロンプトテンプレート設計

各拡張機能タイプのプロンプトを作成：

**skill.prompt.ts:**
```typescript
export function buildSkillPrompt(description: string): string {
  return `You are generating a Claude Code Skill configuration.

User wants: ${description}

Format:
---
name: skill-name
description: Brief description
---

Skill instructions here...

Examples from ~/.claude/skills/:
[実際の例を含む]

Generate a valid SKILL.md file.`
}
```

**agent.prompt.ts, hook.prompt.ts, settings.prompt.ts:**
同様のプロンプトテンプレート

#### 3.3 レスポンスパーサー

```typescript
// lib/parsers/response-parser.ts
export function parseResponse(rawResponse: string) {
  // コードフェンス除去
  const content = stripCodeFences(rawResponse)
  // ファイル名推測
  const filename = inferFilename(content)
  // 言語判定
  const language = detectLanguage(content)

  return { content, filename, language }
}
```

#### 3.4 タイプ別パーサー

各拡張機能タイプのパーサーとバリデーター:
- `settings.parser.ts`
- `agent.parser.ts`
- `hook.parser.ts`
- `skill.parser.ts`

#### 3.5 レート制限実装（Cloudflare KV使用）

```typescript
// lib/rate-limiter.ts
// Cloudflare KV を使用した分散レート制限
export async function checkRateLimit(
  kv: KVNamespace,
  ip: string,
  maxRequests: number = 10,
  windowMs: number = 60000
): Promise<{ allowed: boolean; remaining: number; resetIn?: number }> {
  const key = `rate-limit:${ip}`
  const now = Date.now()

  const data = await kv.get<{ count: number; resetAt: number }>(key, 'json')

  if (!data || now > data.resetAt) {
    await kv.put(key, JSON.stringify({ count: 1, resetAt: now + windowMs }), {
      expirationTtl: Math.ceil(windowMs / 1000)
    })
    return { allowed: true, remaining: maxRequests - 1 }
  }

  if (data.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetIn: Math.ceil((data.resetAt - now) / 1000)
    }
  }

  await kv.put(key, JSON.stringify({ count: data.count + 1, resetAt: data.resetAt }), {
    expirationTtl: Math.ceil((data.resetAt - now) / 1000)
  })

  return { allowed: true, remaining: maxRequests - data.count }
}
```

**Cloudflare KVの利点:**
- ✅ グローバルに分散（エッジロケーション間で共有）
- ✅ サーバー再起動後も状態保持
- ✅ 複数インスタンス対応
- ✅ 自動TTL（期限切れ自動削除）

#### 3.6 API Route実装（Cloudflare Edge Runtime）

```typescript
// app/api/generate/route.ts
export const runtime = 'edge' // Cloudflare Workers互換

// Cloudflare環境変数の型定義
interface Env {
  ANTHROPIC_API_KEY: string
  RATE_LIMIT_KV: KVNamespace
}

export async function POST(req: Request, context: { env: Env }) {
  const { env } = context

  // 1. IPアドレス取得（Cloudflare提供）
  const ip = req.headers.get('CF-Connecting-IP') || 'unknown'

  // 2. レート制限チェック (Cloudflare KV)
  const rateLimit = await checkRateLimit(env.RATE_LIMIT_KV, ip)
  if (!rateLimit.allowed) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Rate limit exceeded',
      code: 'RATE_LIMIT'
    }), {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': String(rateLimit.resetIn)
      }
    })
  }

  // 3. リクエストバリデーション (Zod)
  // 4. プロンプト選択
  // 5. Anthropic API呼び出し（env.ANTHROPIC_API_KEY使用）
  // 6. レスポンスパース
  // 7. バリデーション
  // 8. レスポンス返却
}
```

#### 3.7 統合テスト

モックAnthropicクライアントでAPIルートをテスト

**成果物:**
- ✅ Anthropicクライアント
- ✅ 4つのプロンプトテンプレート
- ✅ レスポンスパーサー
- ✅ レート制限
- ✅ `/api/generate` エンドポイント
- ✅ 統合テスト

---

### Phase 4: フォーム編集用ジェネレーター (Day 3-4)

#### 4.1 ジェネレーター実装

AI生成後、フォーム編集したデータから元のファイル形式に戻すジェネレーター:

```typescript
// lib/generators/agent.generator.ts
export function generateAgentMarkdown(formData: AgentFormData): string {
  const frontmatter = yaml.stringify({
    name: formData.name,
    description: formData.description,
    tools: formData.tools,
    model: formData.model,
  })

  return `---\n${frontmatter}---\n\n${formData.body}`
}
```

**他のジェネレーター:**
- `settings.generator.ts`
- `hook.generator.ts`
- `skill.generator.ts`

#### 4.2 ラウンドトリップテスト

パース → フォーム → ジェネレート → パース の一貫性をテスト

**成果物:**
- ✅ 4つのジェネレーター
- ✅ ラウンドトリップテスト

---

### Phase 5: AI生成UI (Day 4-5)

#### 5.1 レイアウトコンポーネント

```typescript
// components/layout/AppHeader.tsx
export function AppHeader() {
  return (
    <header className="border-b">
      <h1>Claude Code Settings Generator</h1>
      <a href="https://code.claude.com/docs">Docs</a>
    </header>
  )
}

// components/layout/SplitPane.tsx
export function SplitPane({ left, right }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>{left}</div>
      <div>{right}</div>
    </div>
  )
}
```

#### 5.2 GenerationForm

```typescript
// components/generation/GenerationForm.tsx
export function GenerationForm({ onGenerate }) {
  const [type, setType] = useState<ExtensionType>('skill')
  const [model, setModel] = useState<ModelSelection>('claude-sonnet-4-5-20250514')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  // フォーム送信ロジック
}
```

#### 5.3 useGeneration Hook

```typescript
// hooks/useGeneration.ts
export function useGeneration() {
  const [state, setState] = useState<WorkflowState>('idle')
  const [content, setContent] = useState('')

  async function generate(request: GenerateRequest) {
    setState('generating')
    const response = await fetch('/api/generate', { /* ... */ })
    const data = await response.json()
    setContent(data.content)
    setState('preview')
  }

  return { state, content, generate, /* ... */ }
}
```

#### 5.4 PreviewPanel

状態に応じて表示切り替え:
- idle: 空の状態
- generating: ローディング
- preview: CodePreview + ExportButton + UsageGuide
- editing: FormEditor
- error: エラー表示

#### 5.5 CodePreview (Monaco Editor)

```typescript
// components/preview/CodePreview.tsx
import dynamic from 'next/dynamic'

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => <Skeleton />
})

export function CodePreview({ content, language }) {
  return (
    <MonacoEditor
      value={content}
      language={language}
      options={{ readOnly: true }}
    />
  )
}
```

#### 5.6 UsageGuide

```typescript
// components/preview/UsageGuide.tsx
export function UsageGuide({ type, filename }) {
  const instructions = {
    skill: [
      `1. Create directory: ~/.claude/skills/${filename}/`,
      `2. Save as: ~/.claude/skills/${filename}/SKILL.md`,
      `3. Restart Claude Code`,
      `4. Use with /skill-name or let Claude auto-invoke`
    ],
    agent: [
      `1. Save as: ~/.claude/agents/${filename}.md`,
      `2. Restart Claude Code`,
      `3. Use with "use the ${filename} subagent"`
    ],
    // ...
  }

  return <ol>{instructions[type].map(/* ... */)}</ol>
}
```

#### 5.7 メインページ組み立て

```typescript
// app/page.tsx
export default function HomePage() {
  const generation = useGeneration()

  return (
    <>
      <AppHeader />
      <SplitPane
        left={<GenerationForm onGenerate={generation.generate} />}
        right={<PreviewPanel state={generation.state} content={generation.content} />}
      />
    </>
  )
}
```

#### 5.8 コンポーネントテスト

React Testing Libraryで全コンポーネントをテスト

**成果物:**
- ✅ レイアウトコンポーネント
- ✅ GenerationForm
- ✅ useGeneration Hook
- ✅ PreviewPanel
- ✅ CodePreview (Monaco)
- ✅ UsageGuide
- ✅ メインページ
- ✅ コンポーネントテスト

---

### Phase 6: フォーム編集UI (Day 5-6)

#### 6.1 FormEditor

```typescript
// components/editor/FormEditor.tsx
export function FormEditor({ type, content, onApply }) {
  const editors = {
    skill: SkillFormEditor,
    agent: AgentFormEditor,
    hook: HookFormEditor,
    settings: SettingsFormEditor,
  }

  const Editor = editors[type]
  return <Editor content={content} onApply={onApply} />
}
```

#### 6.2 各フォームエディター

**AgentFormEditor:**
```typescript
export function AgentFormEditor({ content, onApply }) {
  const { frontmatter, body } = parseFrontmatter(content)
  const { register, handleSubmit } = useForm({
    defaultValues: { ...frontmatter, body }
  })

  const onSubmit = (data) => {
    const newContent = generateAgentMarkdown(data)
    onApply(newContent)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input {...register('name')} />
      <Textarea {...register('description')} />
      <MultiSelect {...register('tools')} />
      <RadioGroup {...register('model')} />
      <Textarea {...register('body')} />
      <Button type="submit">Apply Changes</Button>
    </form>
  )
}
```

**他のエディター:**
- `SettingsFormEditor`: 環境変数、permissions、hooks
- `HookFormEditor`: PreToolUse/PostToolUse/Stop セクション
- `SkillFormEditor`: name, description, body

#### 6.3 DynamicFieldArray

配列フィールドの追加/削除用の再利用可能コンポーネント

```typescript
// components/shared/DynamicFieldArray.tsx
export function DynamicFieldArray({ fields, append, remove }) {
  return (
    <>
      {fields.map((field, index) => (
        <div key={field.id}>
          <Input {...register(`items.${index}.value`)} />
          <Button onClick={() => remove(index)}>Remove</Button>
        </div>
      ))}
      <Button onClick={() => append({ value: '' })}>Add</Button>
    </>
  )
}
```

#### 6.4 useFormEditor Hook

```typescript
// hooks/useFormEditor.ts
export function useFormEditor(content: string, type: ExtensionType) {
  const [formData, setFormData] = useState(() => parseContent(content, type))

  function applyChanges(newData) {
    const newContent = generateContent(newData, type)
    return newContent
  }

  return { formData, applyChanges }
}
```

#### 6.5 フォームエディターテスト

全フォームエディターのレンダリング、データフロー、不変性をテスト

**成果物:**
- ✅ FormEditor
- ✅ 4つのフォームエディター
- ✅ DynamicFieldArray
- ✅ useFormEditor Hook
- ✅ フォームエディターテスト

---

### Phase 7: テスト (Day 6-7)

#### 7.1 統合テスト

```typescript
// __tests__/integration/generation-flow.test.ts
describe('Full generation flow', () => {
  it('generates valid skill from description', async () => {
    const request = {
      type: 'skill',
      model: 'claude-sonnet-4-5-20250514',
      description: 'Code reviewer for security issues'
    }

    // モックAnthropicクライアント
    // APIルートを呼び出し
    // レスポンスをバリデーション
    // パースとバリデーションを検証
  })
})
```

#### 7.2 E2Eテスト

```typescript
// e2e/generation-flow.spec.ts
test('generate and preview skill', async ({ page }) => {
  await page.goto('/')
  await page.selectOption('[name="type"]', 'skill')
  await page.selectOption('[name="model"]', 'claude-sonnet-4-5-20250514')
  await page.fill('[name="description"]', 'Code reviewer')
  await page.click('text=Generate')

  await expect(page.locator('.monaco-editor')).toBeVisible()
  await expect(page.locator('text=Download')).toBeVisible()
})

// e2e/preview-export.spec.ts
test('copy to clipboard and download', async ({ page }) => {
  // ...
})

// e2e/form-editing.spec.ts
test('switch to form mode and edit', async ({ page }) => {
  // ...
})
```

#### 7.3 カバレッジチェック

```bash
pnpm vitest --coverage
```

80%以上を確認

**成果物:**
- ✅ 統合テスト
- ✅ E2Eテスト (3シナリオ)
- ✅ 80%以上のカバレッジ

---

### Phase 8: 最終調整とドキュメント (Day 7-8)

#### 8.1 ローディング状態と遷移

- スケルトンローディング
- スピナー
- フェード遷移
- トースト通知

#### 8.2 レスポンシブデザイン

- モバイル対応レイアウト
- 縦スタック
- タッチフレンドリーボタン

#### 8.3 アクセシビリティ

- ARIAラベル
- キーボードナビゲーション
- フォーカス管理
- スクリーンリーダー対応

#### 8.4 README作成

- プロジェクト説明
- セットアップガイド
- アーキテクチャ概要
- デプロイガイド

**成果物:**
- ✅ ローディング状態
- ✅ レスポンシブUI
- ✅ アクセシビリティ対応
- ✅ README.md

---

## ☁️ Cloudflareデプロイ構成

### Cloudflare Pages設定

#### 1. GitHubリポジトリ連携

1. Cloudflare Dashboard → Pages → Create a project
2. GitHubアカウント接続
3. リポジトリ選択: `claude-code-setting-maker`

#### 2. ビルド設定

```yaml
Framework preset: Next.js
Build command: pnpm build
Build output directory: .vercel/output/static
Root directory: /
Node version: 18
```

#### 3. 環境変数設定

**Settings → Environment variables:**

```bash
# Production
ANTHROPIC_API_KEY=sk-ant-xxxxx (Secret)
RATE_LIMIT_MAX_REQUESTS=10
RATE_LIMIT_WINDOW_MS=60000
NODE_ENV=production

# Preview (オプション)
ANTHROPIC_API_KEY=sk-ant-test-xxxxx (Secret)
RATE_LIMIT_MAX_REQUESTS=100  # 開発用に緩和
```

#### 4. KV Namespace作成と紐付け

**Workers & Pages → KV:**

1. Create namespace: `claude-code-maker-rate-limit`
2. Pages設定 → Settings → Functions → KV namespace bindings
3. Add binding:
   - Variable name: `RATE_LIMIT_KV`
   - KV namespace: `claude-code-maker-rate-limit`

#### 5. デプロイトリガー

- **本番デプロイ**: `main` ブランチへのpush
- **プレビューデプロイ**: Pull Requestごとに自動生成
- **ロールバック**: Dashboard から過去のデプロイに即座に切り替え可能

### Cloudflare固有の最適化

#### Edge Runtimeの活用

```typescript
// app/api/generate/route.ts
export const runtime = 'edge' // Cloudflare Workers互換

export async function POST(req: Request, context: { env: Env }) {
  // Cloudflare提供のリクエスト情報
  const ip = req.headers.get('CF-Connecting-IP')
  const country = req.headers.get('CF-IPCountry')

  // KV namespace利用
  const { env } = context
  await env.RATE_LIMIT_KV.put(key, value)
}
```

#### パフォーマンス最適化

- **CDN自動配信**: 全アセットをCloudflareのエッジネットワークから配信
- **グローバルレート制限**: KVで世界中のエッジロケーション間で制限状態を共有
- **低レイテンシ**: ユーザーに最も近いエッジロケーションで処理

### デプロイチェックリスト

**デプロイ前:**
- [ ] `.env.local` が `.gitignore` に含まれている
- [ ] `next.config.ts` でEdge Runtime設定済み
- [ ] API Routeで `export const runtime = 'edge'` 指定
- [ ] Zodスキーマが全入出力を検証
- [ ] テストが全て通過（80%+ coverage）

**デプロイ時:**
- [ ] Cloudflare DashboardでAPIキー設定
- [ ] KV namespace作成＆バインディング設定
- [ ] ビルドコマンド確認: `pnpm build`
- [ ] 初回デプロイ成功確認

**デプロイ後:**
- [ ] ヘルスチェック（テストリクエスト送信）
- [ ] レート制限動作確認（11リクエスト/分でテスト）
- [ ] エラーログ確認（Workers → Logs）
- [ ] Anthropic APIダッシュボードで使用量モニタリング

### トラブルシューティング

**ビルド失敗:**
```bash
# ローカルでビルド確認
pnpm build

# Edge Runtime互換性チェック
pnpm next build --debug
```

**KV接続エラー:**
- Bindingの変数名が `RATE_LIMIT_KV` であることを確認
- KV namespaceが正しくバインドされているか確認（Settings → Functions）

**API呼び出し失敗:**
- 環境変数 `ANTHROPIC_API_KEY` が設定されているか確認
- APIキーが有効か確認（Anthropicダッシュボード）

---

## 🔒 セキュリティ要件

> 詳細は `docs/security-requirements.md` を参照

### 重要な脅威と対策

| 脅威 | リスクレベル | 対策 |
|------|-------------|------|
| **APIキー漏洩** | 🔴 CRITICAL | サーバーサイド専用、環境変数管理、pre-commitフック |
| **AIプロンプトインジェクション** | 🔴 CRITICAL | 危険パターンのブロックリスト、入力サニタイゼーション |
| **XSS攻撃** | 🟡 MEDIUM | Monaco Editor、CSP、入力検証 |
| **レート制限回避** | 🟡 MEDIUM | IP/User-Agentベースの制限 (10req/min) |
| **ファイルダウンロード攻撃** | 🟡 MEDIUM | ファイル名サニタイゼーション、拡張子検証 |
| **依存関係の脆弱性** | 🟡 ONGOING | pnpm audit、CI統合、Dependabot |

### セキュリティヘッダー

```typescript
// next.config.ts
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline';"
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains'
  }
]
```

### 入力検証ルール

```typescript
// schemas/generate-request.schema.ts
const DANGEROUS_PATTERNS = [
  /eval\(/i,
  /exec\(/i,
  /<script/i,
  /javascript:/i,
  /data:text\/html/i,
  /\$\(.*\)/,  // Command injection
]

export const generateRequestSchema = z.object({
  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description must be at most 2000 characters')
    .refine(
      (val) => !DANGEROUS_PATTERNS.some(pattern => pattern.test(val)),
      'Description contains potentially dangerous patterns'
    )
})
```

### セキュリティチェックリスト

**開発前:**
- [x] 環境変数設定 (.env.example作成)
- [x] .gitignore設定 (.env.local除外)
- [x] Zodスキーマ設計

**開発中:**
- [ ] APIキーをサーバーサイド専用に
- [ ] 入力バリデーション実装
- [ ] レート制限実装
- [ ] セキュリティヘッダー設定
- [ ] ログのサニタイゼーション

**テスト:**
- [ ] XSSテスト
- [ ] レート制限テスト
- [ ] APIキー漏洩チェック
- [ ] 依存関係スキャン

**デプロイ前:**
- [ ] 環境変数設定
- [ ] HTTPS有効化
- [ ] セキュリティヘッダー確認
- [ ] ログ確認

**デプロイ後:**
- [ ] モニタリング設定
- [ ] アラート設定
- [ ] 定期的な依存関係更新

---

## 🎯 API仕様

### POST /api/generate

#### リクエスト

```typescript
{
  "type": "skill" | "agent" | "hook" | "settings",
  "model": "claude-opus-4-6" | "claude-sonnet-4-5-20250514" | "claude-haiku-4-5-20250514",
  "description": "string (10-2000文字)"
}
```

#### 成功レスポンス (200)

```typescript
{
  "success": true,
  "data": {
    "content": "string (生成されたファイルの内容)",
    "filename": "string (推奨ファイル名)",
    "language": "json" | "markdown"
  }
}
```

#### エラーレスポンス

- **400 Bad Request**: 無効なリクエストボディ
- **429 Too Many Requests**: レート制限超過
- **502 Bad Gateway**: Anthropic API失敗
- **500 Internal Server Error**: サーバーエラー

#### レスポンスヘッダー

- `X-RateLimit-Remaining`: 残りリクエスト数
- `X-RateLimit-Reset`: レート制限リセットまでの秒数 (429のみ)

---

## ⚠️ リスクと対策

### リスク1: AI出力フォーマットの変動
**影響**: パース失敗、バリデーションエラー

**対策:**
- 堅牢なパーサー（コードフェンス除去、寛容なバリデーター）
- バリデーション失敗時、警告付きで生コンテンツ表示
- プロンプトのバージョニング

### リスク2: APIキー漏洩
**影響**: CRITICAL - 金銭的損失、悪用

**対策:**
- サーバーサイドAPI Route専用
- `.env.local` gitignore
- レスポンスにキーを含めない
- セキュリティテストでクライアントインポートを検証

### リスク3: APIコストの増大
**影響**: 予期しない課金

**対策:**
- レート制限 (10 req/min)
- max_tokens上限 (4096)
- デフォルトモデルをSonnetに

### リスク4: Monaco Editorのバンドルサイズ
**影響**: 初期ロード遅延

**対策:**
- `next/dynamic`で遅延ロード
- SSR無効化
- ローディング中はスケルトン表示

### リスク5: プロンプトエンジニアリングの品質
**影響**: 低品質な生成結果

**対策:**
- プロンプトのバージョニング
- 実例を`~/.claude/`から取得
- 反復的改善

### リスク6: Cloudflare KVのレイテンシ
**影響**: レート制限チェックで若干の遅延（~10-50ms）

**対策:**
- ✅ Cloudflare KV使用で状態永続化（再起動後も保持）
- ✅ グローバル分散で複数インスタンス対応
- レイテンシは許容範囲内（total < 10秒）

### リスク7: フォーム→コンテンツのラウンドトリップでのデータ損失
**影響**: ユーザーの編集内容が失われる

**対策:**
- フォームモード切り替え時に警告
- 元のコンテンツを保持

### リスク8: Cloudflare Workers制限
**影響**: Edge Runtimeの制約（Node.js API未対応）

**対策:**
- ✅ API Routeで `export const runtime = 'edge'` 指定
- ✅ Node.js固有API（`fs`, `path`等）を使用しない
- ✅ gray-matter等、Edge互換ライブラリを選定
- 開発時にローカルでEdge Runtimeテスト

---

## ✅ 成功基準

### 機能要件
- [ ] 4つの設定タイプをテキスト説明から生成可能（<10秒）
- [ ] AI生成された設定が有効（Zodバリデーション通過）
- [ ] 生成された設定を正しいファイル名でダウンロード可能
- [ ] ユーザーが構造化フォームで詳細調整可能
- [ ] 使い方ガイドが明確で実行可能

### セキュリティ要件
- [ ] APIキーがクライアントに漏洩しない
- [ ] レート制限が悪用を防ぐ（10 req/min per IP）
- [ ] Cloudflare KVで分散レート制限が機能

### パフォーマンス要件
- [ ] レスポンス時間 < 10秒（AI生成含む）
- [ ] Edge Networkからの配信（グローバル低レイテンシ）
- [ ] Monaco Editor遅延ロード（初期バンドル最小化）

### 品質要件
- [ ] 80%以上のテストカバレッジ
- [ ] 全ファイル < 800行、全関数 < 50行
- [ ] ミューテーション操作なし（不変性）
- [ ] TypeScript strict mode

### デプロイ要件
- [ ] Cloudflare Pagesでビルドとデプロイが成功
- [ ] Edge Runtime互換性確認
- [ ] KV namespace正しくバインド
- [ ] 環境変数正しく設定

---

## 📚 次のステップ

### 即座に開始

1. **Phase 1の実行**: プロジェクト基盤を構築
   ```bash
   pnpm create next-app@latest . --typescript --tailwind --eslint --app --src-dir
   ```

2. **環境変数設定**: Anthropic APIキーを取得して`.env.local`に設定
   ```bash
   echo "ANTHROPIC_API_KEY=your-key-here" > .env.local
   echo "RATE_LIMIT_MAX_REQUESTS=10" >> .env.local
   echo "RATE_LIMIT_WINDOW_MS=60000" >> .env.local
   ```

3. **依存関係インストール**: 全ての必要なパッケージをインストール

4. **Cloudflare KVセットアップ**（本番デプロイ時）:
   ```bash
   # Cloudflare Dashboard で実行
   # 1. Workers & Pages → KV → Create namespace
   # 2. Name: "claude-code-maker-rate-limit"
   # 3. Pages設定でKV Binding追加: RATE_LIMIT_KV → 作成したnamespace
   ```

5. **next.config.ts設定**: Edge Runtime対応
   ```typescript
   /** @type {import('next').NextConfig} */
   const nextConfig = {
     // Cloudflare Pages用設定
     images: {
       unoptimized: true, // Cloudflare Images使用の場合は不要
     },
   }
   export default nextConfig
   ```

### 開発中の留意点

1. **プロンプトエンジニアリングが最重要**: AI生成の品質はプロンプトの質に依存
   - 実際の例を`~/.claude/`から使用
   - few-shot examplesを含める
   - 明確な出力フォーマット指示

2. **セキュリティファースト**: APIキーは絶対にクライアントに漏洩させない
   - サーバーサイドのみ
   - 環境変数管理
   - pre-commitフック設定

3. **ハイブリッドアプローチ**: AI生成 + フォーム編集の両方を提供
   - ベストオブボスワールド
   - ユーザーに選択肢を提供

4. **Single Source of Truth**: Zodスキーマで型とバリデーションを同期
   - `z.infer<>`でTypeScript型を生成
   - 一貫性を保つ

5. **不変性の徹底**: 全ての状態変更は不変パターンで
   - ミューテーションなし
   - `map`, `filter`, `reduce`を使用

6. **コスト意識**: デフォルトでSonnet、トークン上限、レート制限

7. **実例の重要性**: 実際のファイルを使用
   - プロンプト
   - テスト
   - バリデーション

8. **Cloudflare Edge Runtime対応**:
   - API Routeで `export const runtime = 'edge'` を指定
   - Node.js固有APIは使用不可（`fs`, `path`等）
   - 環境変数は `context.env` から取得
   - Cloudflare KVは非同期API（`await` 必須）

### マイルストーン

- **Week 1 (Day 1-4)**: 基盤、型、API統合、ジェネレーター
- **Week 2 (Day 5-8)**: UI実装、テスト、最終調整

### 参考リソース

**Claude Code:**
- [Claude Code Skills ドキュメント](https://code.claude.com/docs/ja/skills)
- [Claude Code Hooks ドキュメント](https://code.claude.com/docs/ja/hooks)
- [Claude Code Custom Agents ドキュメント](https://code.claude.com/docs/ja/sub-agents)
- [Claude Code Best Practices](https://code.claude.com/docs/ja/best-practices)

**API・技術:**
- [Anthropic API ドキュメント](https://docs.anthropic.com/)
- [Next.js ドキュメント](https://nextjs.org/docs)
- [Zod ドキュメント](https://zod.dev/)

**Cloudflare:**
- [Cloudflare Pages ドキュメント](https://developers.cloudflare.com/pages/)
- [Cloudflare Workers ドキュメント](https://developers.cloudflare.com/workers/)
- [Cloudflare KV ドキュメント](https://developers.cloudflare.com/kv/)
- [Next.js on Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/nextjs/)

---

## 📝 まとめ

このプロジェクトは、Claude Codeの拡張機能作成を劇的に簡単にするWebアプリケーションです。**AI駆動の生成**と**手動編集**のハイブリッドアプローチにより、初心者でも簡単に、上級者は詳細な調整が可能です。

**鍵となる設計判断:**
- AI生成によるユーザーフレンドリーさ
- サーバーサイドAPIでセキュリティ確保（Cloudflare Workers）
- Monaco Editorでプロフェッショナルなプレビュー
- フォーム編集で詳細調整可能
- 80%テストカバレッジで品質保証
- Cloudflare KVで分散レート制限
- エッジネットワークで世界中から低レイテンシアクセス

8営業日で実装可能な、明確で段階的な計画です。各フェーズはテスト駆動開発（TDD）で進め、品質と保守性を確保します。

---

**作成日**: 2026-02-13
**チーム**: Architect, Planner, Security Specialist, Team Lead
**ステータス**: 計画完了、実装準備完了
