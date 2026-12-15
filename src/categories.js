// id は保存・比較用、label は表示用。表示文言を変えてもデータ側に影響しないよう分けている
export const CATEGORIES = [
  { id: 'work', label: '仕事' },
  { id: 'personal', label: '個人' },
  { id: 'idea', label: 'アイデア' },
]

export const DEFAULT_CATEGORY = CATEGORIES[0].id

// フィルタの「すべて」用。カテゴリ id と衝突しない値にする
export const ALL_CATEGORIES = 'all'

export function getCategoryLabel(id) {
  const category = CATEGORIES.find((c) => c.id === id)
  if (!category) {
    throw new RangeError(`getCategoryLabel: 未知のカテゴリです (${String(id)})`)
  }
  return category.label
}
