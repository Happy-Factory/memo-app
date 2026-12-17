// id は保存・比較用、label は表示用。表示文言を変えてもデータ側に影響しないよう分けている
export const CATEGORIES = [
  { id: 'work', label: '仕事' },
  { id: 'personal', label: '個人' },
  { id: 'idea', label: 'アイデア' },
]

export const DEFAULT_CATEGORY = CATEGORIES[0].id

// 絞り込みの「すべて」を表す値（カテゴリの一覧ではない）。カテゴリ id と衝突しない値にする
export const FILTER_ALL = 'all'

export function getCategoryLabel(id) {
  const category = CATEGORIES.find((category) => category.id === id)
  if (!category) {
    throw new RangeError(`getCategoryLabel: 未知のカテゴリです (${String(id)})`)
  }
  return category.label
}
