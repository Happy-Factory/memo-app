# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 概要

React 19 + Vite 8 で作るメモアプリ（`memo-app`）。現在の機能はメモの追加・編集・削除、作成日時付きの一覧表示、カテゴリ（仕事／個人／アイデア）の付与と絞り込み。メモは `App` の state に保持し、`localStorage`（キー `memo-app:memos`）に永続化する。

## コマンド

```bash
npm install        # 依存関係のインストール
npm run dev        # 開発サーバー起動（Vite）
npm run build      # 本番ビルド → dist/
npm run preview    # ビルド結果のプレビュー
npm run lint       # Oxlint による静的解析
npm test           # Vitest を1回実行
npm run test:watch # Vitest ウォッチモード
npx vitest run tests/App.test.jsx   # 単一ファイル
npx vitest run -t 'Enter キー'      # テスト名で絞り込み
```

- テストは Vitest + React Testing Library + jsdom（設定は `vite.config.js` の `test`、初期化は `tests/setup.js`）。テストは `src/` ではなく `tests/` 配下に置く。
- Vitest の `globals` は無効なので、`describe` / `it` / `expect` / `vi` は `vitest` から明示的に import する。
- 日時に依存するテストは `vi.useFakeTimers({ toFake: ['Date'] })` で Date だけを固定する（タイマーまで偽装すると user-event の待機が止まる）。
- リンタは ESLint ではなく **Oxlint**（設定は `.oxlintrc.json`）。違反時の重大度は `react/rules-of-hooks` がエラー、`react/only-export-components` が警告。

## 構成

- **TypeScript ではなく JavaScript（`.jsx`）**。`@types/react` は devDependencies にあるがエディタ補完用のみ。
- エントリポイント: `index.html` → `src/main.jsx`（`StrictMode` で `App` をマウント）→ `src/App.jsx`。
- 状態は `App` が `memos: { id, text, category, createdAt: Date }[]` として一元管理し（新しい順）。カテゴリ定義（id と表示名）は `src/categories.js`、絞り込み状態 `filter` も `App` が持ち、表示用の配列は `memos` から都度導出して `src/components/` の表示部品に props で渡す。更新系は `App` の `addMemo` / `updateMemo` / `deleteMemo` に集約し、子はコールバック（`onAdd(text, category)` / `onUpdate(id, text)` / `onDelete(id)`）を呼ぶだけ。編集中かどうか・下書きは `MemoItem` のローカル state。編集しても `createdAt` は更新しない。汎用関数は `src/utils/`。
- 永続化は `src/services/memoStorage.js` の `loadMemos` / `saveMemos`（storage を引数で注入可能、`App` も `storage` prop で差し替え可）。`App` は初回に読み込み、`memos` が変わるたびに `useEffect` で保存する（起動直後は保存しない＝壊れたデータを空で上書きしない）。`createdAt` は ISO 文字列で保存し読み込み時に Date へ戻す。不正なエントリは読み飛ばす。
- テストでは `tests/setup.js` が毎回 `localStorage.clear()` するので、テスト間でメモは残らない。
- スタイルは `src/index.css` の1ファイルにクラスセレクタ（`.memo-*`）で書く。CSS フレームワーク・CSS Modules は未使用。
- 静的アセットは `public/`（`/favicon.svg` などルートパスで参照）。
- UI 文言・`<html lang="ja">` は日本語。
- コードスタイルはテンプレートに準拠：セミコロンなし、シングルクォート、末尾カンマあり。
