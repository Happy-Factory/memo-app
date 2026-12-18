# memo-app

[![CI](https://github.com/Happy-Factory/memo-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Happy-Factory/memo-app/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/github/license/Happy-Factory/memo-app)](LICENSE)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/tested_with-Vitest-6E9F18?logo=vitest&logoColor=white)
![Oxlint](https://img.shields.io/badge/linted_with-Oxlint-32F3E9)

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

## ラベルの強制力マトリクス
|ラベル|修正必須？|PRブロック|
|-----|--------|---------|
|issue|○|○|
|suggestion|×|×|
|nitpick|×|×|
|question|△(回答必須)|△|
|praise|ー|ー|
|thought|×|×|

## ライセンス

[MIT License](LICENSE)
