# AGENTS.md

React 19 + Vite + JavaScript（TypeScript不使用）のメモ管理アプリ。サーバーやDBはなく、データはlocalStorageに保存する。

このファイルはレビューとPRの方針をまとめたもの。設計の詳細は [CLAUDE.md](CLAUDE.md)、コーディング規約は [docs/coding-style.md](docs/coding-style.md) を参照し、食い違う場合はそちらを優先する。

## Code Quality

### Review Policy

コードレビューはConventional Commentsのラベルを使う。

- `issue:` 修正必須（解消するまでApprove不可）
- `suggestion:` 改善提案（任意、判断はレビュイーに委ねる）
- `nitpick:` 些細な改善（任意、余裕があれば対応）
- `question:` 質問（攻撃ではない）
- `praise:` 良いコードへの称賛（忘れずに）

### Approval Criteria

次の条件を満たせばApproveする。完璧を求めない。

1. 機能要件を満たしている
2. テストが書かれている（ハッピーパス + 異常系）
3. `npm run lint`、`npm test`、`npm run build` が通る
4. 下の「Code Direction」に沿っている

### Code Direction

**増やしたいパターン:**

- 純粋関数（副作用なし）によるロジックの切り出し → `src/utils/filterMemos.js` を参照
- localStorageの読み書きを `src/services/` に集約する → `src/services/memoStorage.js` を参照
- 保存の失敗や壊れたデータを握りつぶさず、呼び出し側に伝えるか退避する → `saveMemos` / `loadMemos` を参照
- 状態は `src/App.jsx` で一元管理し、子コンポーネントはコールバックを呼ぶだけにする

**減らしたいパターン:**

- コンポーネントからlocalStorageを直接読み書きする
- 既存の状態から導出できる値を、別のstateとして持つ
- stateや引数の配列・オブジェクトを直接変更する
- キーワードの一致判定を `src/utils/searchText.js` 以外に書く
- `console.log` やグローバル変数を本番コードに残す
- 800行を超えるソースファイル（責務を分割すること。テストは対象外）

### PR Guidelines

- PRは300行以下を目標にする
- リファクタリングと機能追加は別PRにする
- PRの説明には「何を変えたか」と「なぜ変えたか」を書く
- コミットメッセージは日本語で書く
- 既存のテストを削除しない

## レビューコメントテンプレート

### issue（修正必須）

```text
issue: [何が問題か]
[なぜ問題か]
[どう直すか]
参考: [URL]（任意）
```

### suggestion（改善提案）

```text
suggestion: [何を改善できるか]
[なぜ改善した方が良いか]
[具体的な改善案]
判断はお任せします。
```

### praise（称賛）

```text
praise: [何が良いか]
[なぜ良いか]
```
