# memo-app

## 概要
社内メモ管理アプリ。メモの追加・編集・削除・カテゴリ分類（仕事／個人／アイデア）と、カテゴリ・キーワードでの絞り込みができる。
データはlocalStorage（キー `memo-app:memos`）に保存される。

## 技術スタック
- React 19（UIライブラリ）
- JavaScript（`.jsx`。TypeScriptは不使用。`@types/react` はエディタ補完用のみ）
- Vite 8（ビルドツール）
- Oxlint（静的解析。設定は `.oxlintrc.json`）
- Vitest + React Testing Library + jsdom（テスト）
- localStorage（データ永続化）

## ディレクトリ構造
```
src/
├── App.jsx              # メインのアプリケーションコンポーネント（状態を一元管理）
├── main.jsx             # エントリーポイント
├── index.css            # グローバルスタイル
├── categories.js        # カテゴリ定義（id と表示名）
├── components/          # 表示用コンポーネント
│   ├── CategoryFilter.jsx
│   ├── HighlightedText.jsx  # 検索キーワードに一致する箇所を <mark> で表示
│   ├── MemoForm.jsx
│   ├── MemoItem.jsx
│   ├── MemoList.jsx
│   ├── SearchBar.jsx
│   └── SearchIcon.jsx   # 検索欄の虫眼鏡アイコン（aria-hidden）
├── services/
│   └── memoStorage.js   # localStorage への読み書き（loadMemos / saveMemos）
└── utils/
    ├── createId.js
    ├── filterMemos.js   # カテゴリ＋キーワードでの絞り込み（純粋関数）
    ├── searchText.js    # キーワードの一致判定（絞り込みとハイライトで共通）
    └── formatDateTime.js
tests/                   # テストは src/ ではなくここに置く
├── setup.js             # 初期化（毎回 localStorage.clear()）
├── App.test.jsx
├── services/
└── utils/
```

## 開発コマンド
- `npm run dev` - 開発サーバー起動
- `npm run build` - 本番ビルド
- `npm run preview` - ビルド結果のプレビュー
- `npm run lint` - Oxlintチェック
- `npm test` - テストを1回実行
- `npm run test:watch` - テストをウォッチモードで実行
- `npx vitest run tests/App.test.jsx` - 単一ファイルのテスト

## 設計
- 状態は `App` が `memos: { id, text, category, createdAt: Date }[]`（新しい順）と絞り込み中のカテゴリ `selectedCategory`（すべては `FILTER_ALL`）、検索キーワード `searchKeyword`、保存失敗フラグ `hasSaveFailed` として持つ。表示用の配列は `filterMemos(memos, { category, keyword })` で毎回導出する（カテゴリとキーワードは AND、キーワードは空白区切りの AND・全角半角／大小文字を区別しない）
- キーワードの一致判定は `utils/searchText.js` に集約し、絞り込み（`filterMemos`）とハイライト（`HighlightedText`）で同じ基準を使う。1文字ずつ NFKD 正規化して元の位置に戻せるようにし、濁点・半濁点の有無は区別する
- 更新は `App` の `addMemo` / `updateMemo` / `deleteMemo` に集約する。子コンポーネントはコールバック（`onAdd` / `onUpdate` / `onDelete`）を呼ぶだけ
- 編集しても `createdAt` は更新しない
- `storage` は `App` の props や `loadMemos` / `saveMemos` の引数で差し替えられる（テスト用）
- 起動直後は保存しない（壊れたデータを読んで空になったとき、元データを空で上書きしないため）
- 読めなかった保存データは `loadMemos` が元の文字列のまま `memo-app:memos:backup` に退避する（操作後に上書きされても手で復旧できるように）
- `saveMemos` は成否を boolean で返し、失敗時は `App` が `role="alert"` で警告を出す
- ID は `utils/createId.js` で作る（HTTP 配信では `crypto.randomUUID` が使えないため）

## テストの注意
- Vitest の `globals` は無効なので、`describe` / `it` / `expect` / `vi` は `vitest` から import する
- 日時に依存するテストでは `vi.useFakeTimers({ toFake: ['Date'] })` で Date だけを固定する（タイマーまで偽装すると user-event の待機が止まる）

## コーディング規約
@docs/coding-style.md

## 禁止事項
- console.logを本番コードに残さないでください
- 既存のテストを削除しないでください
- グローバル変数を使用しないでください
