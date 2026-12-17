import { CATEGORIES } from '../categories.js'

// 他アプリと同じオリジンで動いてもキーが衝突しないよう、アプリ名を前置する
export const STORAGE_KEY = 'memo-app:memos'

// 読めなかったデータの退避先。次の保存で STORAGE_KEY が上書きされても、ここから手で復旧できる
export const BACKUP_KEY = `${STORAGE_KEY}:backup`

const CATEGORY_IDS = new Set(CATEGORIES.map((category) => category.id))

// Cookie を無効にしたブラウザなどでは、localStorage を参照しただけで SecurityError になる。
// 起動時に画面ごと落ちないよう、使えなければ null を返す（null のときは読み書きせずに続ける）
export function getDefaultStorage(scope = globalThis) {
  try {
    return scope.localStorage ?? null
  } catch {
    return null
  }
}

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
  if (typeof createdAt !== 'string') return null
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return null
  return { id, text, category, createdAt: date }
}

// 退避に失敗しても読み込み自体は続けられるよう、例外は投げずにログだけ残す
function backupRaw(json, storage) {
  try {
    storage.setItem(BACKUP_KEY, json)
  } catch (error) {
    console.error(`[memoStorage] 読めなかったデータを退避できませんでした (key=${BACKUP_KEY})`, error)
  }
}

// 読めなかったデータがあれば元の文字列を BACKUP_KEY に退避する（STORAGE_KEY は書き換えない）
// 同じ id のメモは React の key や編集・削除の対象が衝突するので、最初の1件だけを残す
function dropDuplicateIds(memos) {
  const seen = new Set()
  return memos.filter((memo) => {
    if (seen.has(memo.id)) return false
    seen.add(memo.id)
    return true
  })
}

export function loadMemos(storage = getDefaultStorage()) {
  if (!storage) return []
  let json
  let parsed
  try {
    json = storage.getItem(STORAGE_KEY)
    if (json === null) return []
    parsed = JSON.parse(json)
  } catch (error) {
    console.error(`[memoStorage] loadMemos: 保存データを読み込めませんでした (key=${STORAGE_KEY})`, error)
    if (typeof json === 'string') backupRaw(json, storage)
    return []
  }

  if (!Array.isArray(parsed)) {
    console.error(`[memoStorage] loadMemos: 保存データが配列ではありません (key=${STORAGE_KEY})`, parsed)
    backupRaw(json, storage)
    return []
  }

  const memos = dropDuplicateIds(parsed.map(fromStored).filter(Boolean))
  if (memos.length !== parsed.length) {
    console.warn(
      `[memoStorage] loadMemos: 形式が不正なメモ・id が重複したメモを ${parsed.length - memos.length} 件読み飛ばしました（元データは ${BACKUP_KEY} に退避）`,
    )
    backupRaw(json, storage)
  }
  return memos
}

// 保存に失敗しても（容量超過・プライベートモード等）画面上の操作は続けられるよう、例外は投げずに結果を返す
export function saveMemos(memos, storage = getDefaultStorage()) {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(memos.map(toStored)))
    return true
  } catch (error) {
    console.error(
      `[memoStorage] saveMemos: 保存に失敗しました (key=${STORAGE_KEY}, count=${memos.length})`,
      error,
    )
    return false
  }
}
