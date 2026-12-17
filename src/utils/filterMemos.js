import { FILTER_ALL } from '../categories.js'
import { matchesAllTerms, toSearchTerms } from './searchText.js'

// カテゴリとキーワードの両方に一致するメモを、元の並び順のまま返す（元の配列は変更しない）。
// キーワードの一致判定はハイライトと同じ searchText.js を使う。
// pinnedIds のメモは条件に関係なく残す（編集中・編集直後のメモが急に消えないようにするため）
export function filterMemos(memos, { category = FILTER_ALL, keyword = '', pinnedIds = [] } = {}) {
  const terms = toSearchTerms(keyword)
  // 絞り込み条件が無ければ同じ配列を返す（不要な配列の作り直しを避ける）
  if (category === FILTER_ALL && terms.length === 0) return memos

  const pinned = new Set(pinnedIds)
  return memos.filter((memo) => {
    if (pinned.has(memo.id)) return true
    if (category !== FILTER_ALL && memo.category !== category) return false
    return matchesAllTerms(memo.text, terms)
  })
}
