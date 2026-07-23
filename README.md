# 岩倉 iwakura

> 人生の混乱期、体調やメンタルの不調に、**まず受け止める**AIカウンセリングの居場所。

神道の「磐座（いわくら）＝神が降り立つ場所」に由来。自分を超えた拠り所へグラウンディングするための場所です。医療の場ではなく、受け止め・整理・適切な窓口への橋渡しを行います。

## 技術スタック
- **Next.js 15（App Router）+ TypeScript + Tailwind CSS**
- **Anthropic Claude API**（擬人化カウンセラーの応答生成）
- **Supabase**（Postgres + pgvector + Auth）
- ホスティング：**Vercel** / ソース：**GitHub**

詳しい設計は [`docs/`](./docs) を参照：
- [`01-サイト構成案.md`](./docs/01-サイト構成案.md)
- [`02-アーキテクチャ.md`](./docs/02-アーキテクチャ.md)
- [`03-DB設計.md`](./docs/03-DB設計.md)

## 主な機能（MVP）
- トップページ埋め込みのチャット相談（`src/components/ChatWidget.tsx`）
- 回答前のセーフティ判定（危機／機微情報）で「一旦受け止める」（`src/lib/safety.ts`）
- 応答主体バッジ（AI／保留／人）と「稼働プロンプト表示」による透明性
- 緊急窓口への誘導（`/safety`）
- 管理ダッシュボード（`/admin`・要認証追加）

## ローカル開発
```bash
npm install
cp .env.example .env.local   # 値を設定
npm run dev                  # http://localhost:3000
```

## 環境変数
`.env.example` を参照。`ANTHROPIC_API_KEY` と `SUPABASE_SERVICE_ROLE_KEY` はサーバー専用（公開しない）。

## デプロイ / DB セットアップ
- Vercel に GitHub リポジトリを接続し、環境変数を設定するとデプロイされます。
- Supabase では `supabase/migrations/0001_init.sql` を SQL Editor で実行してスキーマを作成します。

## 免責
本サービスは医療行為・診断を行いません。緊急時は 119 / 110、または `/safety` の窓口をご利用ください。
