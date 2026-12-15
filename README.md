# memo-app

React 19 + Vite 8 で作るシンプルなメモアプリ。

![メモアプリのスクリーンショット](docs/images/screenshot.png)

## 機能

- メモの追加・編集・削除
- 作成日時付きの一覧表示（新しい順）
- カテゴリ（仕事／個人／アイデア）の付与と絞り込み
- `localStorage` への自動保存（キー: `memo-app:memos`）。リロードしてもメモが残る

## 技術スタック

| 用途     | 使用技術                               |
| -------- | -------------------------------------- |
| UI       | React 19（JavaScript / JSX）           |
| ビルド   | Vite 8                                 |
| テスト   | Vitest + React Testing Library + jsdom |
| 静的解析 | Oxlint                                 |

## セットアップ

```bash
npm install
npm run dev
```

ブラウザで表示された URL（通常 http://localhost:5173 ）を開く。

## スクリプト

| コマンド             | 内容                         |
| -------------------- | ---------------------------- |
| `npm run dev`        | 開発サーバー起動             |
| `npm run build`      | 本番ビルド（`dist/` に出力） |
| `npm run preview`    | ビルド結果のプレビュー       |
| `npm run lint`       | Oxlint による静的解析        |
| `npm test`           | テストを1回実行              |
| `npm run test:watch` | テストをウォッチモードで実行 |

## ディレクトリ構成

```
memo-app/
├── public/              # 静的アセット（favicon など）
├── src/
│   ├── App.jsx          # 状態管理（メモ一覧・絞り込み）と更新処理
│   ├── categories.js    # カテゴリ定義
│   ├── components/      # 表示部品（MemoForm / MemoList / MemoItem / CategoryFilter）
│   ├── services/        # localStorage への保存・読み込み
│   ├── utils/           # 汎用関数（日時フォーマットなど）
│   └── index.css        # スタイル
└── tests/               # テスト（Vitest）
```

## ライセンス

[MIT License](LICENSE)
