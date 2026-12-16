# memo-app

## 概要
社内メモ管理アプリ。メモの追加・編集・削除・カテゴリ分類ができる。
データはlocalStorageに保存される。
## 技術スタック
- React 19（UIライブラリ）
- JavaScript
- Vite 7（ビルドツール）
- ESLint 9（静的解析）
- localStorage（データ永続化）

## ディレクトリ構造
src/
├── App.jsx　　　　# メインのアプリケーションコンポーネント
├── main.jsx　　　 # エントリーポイント
└── index.css　　　# グローバルスタイル

## 開発コマンド
- `npm run dev` - 開発サーバー起動
- `npm run build` - 本番ビルド
- `npm run preview` - ビルド結果のプレビュー
- `npm run lint` - ESLintチェック

## コーディング規約
@docs/coding-style.md

## 禁止事項
- console.logを本番コードに残さないでください
- 既存のテストを削除しないでください
- グローバル変数を使用しないでください
