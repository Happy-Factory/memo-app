import { CATEGORIES } from '../categories.js'

// 他アプリと同じオリジンで動いてもキーが衝突しないよう、アプリ名を前置する
export const STORAGE_KEY = 'memo-app:memos'

const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id))

// JSON では Date が文字列になるため、保存時は ISO 文字列にして読み込み時に Date へ戻す
function toStored(memo) {
  return { ...memo, createdAt: memo.createdAt.toISOString() }
}

// 手で書き換えられた・古い形式のデータが混ざっても画面が落ちないよう、1件ずつ検証する
function fromStored(raw) {
  if (raw === null || typeof raw !== 'object') return null
  const { id, text, category, createdAt } = raw
  if (typeof id !== 'string' || typeof text !== 'string') return null
  if (!CATEGORY_IDS.has(category)) return null
  const date = new Date(createdAt)
  if (typeof createdAt !== 'string' || Number.isNaN(date.getTime())) return null
  return { id, text, category, createdAt: date }
}

export function loadMemos(storage = globalThis.localStorage) {
  let parsed
  try {
    const json = storage.getItem(STORAGE_KEY)
    if (json === null) return []
    parsed = JSON.parse(json)
  } catch (error) {
    console.error(`[memoStorage] loadMemos: 保存データを読み込めませんでした (key=${STORAGE_KEY})`, error)
    return []
  }

  if (!Array.isArray(parsed)) {
    console.error(`[memoStorage] loadMemos: 保存データが配列ではありません (key=${STORAGE_KEY})`, parsed)
    return []
  }

  const memos = parsed.map(fromStored).filter(Boolean)
  if (memos.length !== parsed.length) {
    console.warn(
      `[memoStorage] loadMemos: 形式が不正なメモを ${parsed.length - memos.length} 件読み飛ばしました`,
    )
  }
  return memos
}

// 保存に失敗しても（容量超過・プライベートモード等）画面上の操作は続けられるよう、例外は投げずにログだけ残す
export function saveMemos(memos, storage = globalThis.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(memos.map(toStored)))
  } catch (error) {
    console.error(
      `[memoStorage] saveMemos: 保存に失敗しました (key=${STORAGE_KEY}, count=${memos.length})`,
      error,
    )
  }
}
