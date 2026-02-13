# Claude Code Settings Maker

AI駆動のWebアプリケーションで、Claude Code拡張機能（Skills、Custom Agents、Hooks）の設定ファイルを簡単に生成します。

## 🚀 Features

- **AI生成**: 自然言語の説明からAnthropic APIで設定ファイルを自動生成
- **プレビュー**: Monaco Editorでシンタックスハイライト付きプレビュー
- **フォーム編集**: 生成後に詳細を手動調整可能
- **使い方ガイド**: Claude Codeでの実行方法を案内
- **エクスポート**: ワンクリックでファイルダウンロード

## 📦 Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI**: Tailwind CSS, shadcn/ui, Monaco Editor
- **Backend**: Next.js API Routes (Edge Runtime)
- **AI**: Anthropic SDK
- **Validation**: Zod
- **Testing**: Vitest, Playwright
- **Deploy**: Cloudflare Pages + Workers
- **Rate Limiting**: Cloudflare KV

## 🛠️ Development

### Prerequisites

- Node.js 18+ (managed by mise)
- pnpm 10+
- Anthropic API Key

### Setup

```bash
# 依存関係インストール
pnpm install

# 環境変数設定
cp .env.example .env.local
# .env.localにANTHROPIC_API_KEYを設定

# 開発サーバー起動
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

### Scripts

```bash
pnpm dev          # 開発サーバー起動
pnpm build        # 本番ビルド
pnpm start        # 本番サーバー起動
pnpm lint         # ESLint実行
pnpm typecheck    # TypeScriptチェック
pnpm test         # 単体テスト実行
pnpm test:coverage # カバレッジ付きテスト
pnpm test:e2e     # E2Eテスト実行
```

## 📁 Project Structure

```
src/
├── app/
│   ├── api/generate/      # API Routes
│   ├── layout.tsx         # ルートレイアウト
│   └── page.tsx           # メインページ
├── components/
│   ├── ui/                # shadcn/ui コンポーネント
│   ├── layout/            # レイアウトコンポーネント
│   ├── generation/        # 生成フォーム
│   ├── preview/           # プレビューパネル
│   ├── editor/            # フォームエディター
│   └── shared/            # 共有コンポーネント
├── lib/
│   ├── prompts/           # AIプロンプトテンプレート
│   ├── parsers/           # レスポンスパーサー
│   └── generators/        # ファイル生成ロジック
├── schemas/               # Zodスキーマ
├── types/                 # TypeScript型定義
├── hooks/                 # カスタムフック
└── __tests__/             # テスト
```

## 🔒 Security

- APIキーは完全にサーバーサイド管理
- 全入力をZodでバリデーション
- レート制限（10 req/min per IP）
- Cloudflare KVで分散レート制限

## 📄 License

MIT

## 👥 Team

- Architect
- Planner
- Security Specialist
- Team Lead

**作成日**: 2026-02-13
**ステータス**: Phase 1 完了 ✅
