import { FILTER_ALL } from '../categories.js'

// 全角・半角（ＡＢＣ / ABC、ｶﾀｶﾅ / カタカナ）と英字の大文字・小文字の違いで取りこぼさないよう揃える
const normalizeForSearch = (text) => text.normalize('NFKC').toLowerCase()

// キーワードは空白（全角含む）で区切り、すべてを含むメモに絞る（AND 検索）
function toSearchTerms(keyword) {
  return normalizeForSearch(keyword).split(/\s+/).filter(Boolean)
}

// カテゴリとキーワードの両方に一致するメモを、元の並び順のまま返す（元の配列は変更しない）
export function filterMemos(memos, { category = FILTER_ALL, keyword = '' } = {}) {
  const terms = toSearchTerms(keyword)
  // 絞り込み条件が無ければ同じ配列を返す（不要な配列の作り直しを避ける）
  if (category === FILTER_ALL && terms.length === 0) return memos

  return memos.filter((memo) => {
    if (category !== FILTER_ALL && memo.category !== category) return false
    const text = normalizeForSearch(memo.text)
    return terms.every((term) => text.includes(term))
  })
}
