import { describe, expect, it } from 'vitest'
import { FILTER_ALL } from '../../src/categories.js'
import { filterMemos } from '../../src/utils/filterMemos.js'

const createdAt = new Date(2026, 11, 15)
const memos = [
  { id: '1', text: '会議の資料を作る', category: 'work', createdAt },
  { id: '2', text: '牛乳を買う', category: 'personal', createdAt },
  { id: '3', text: '新サービスの企画を考える', category: 'idea', createdAt },
  { id: '4', text: 'React の勉強会に参加', category: 'work', createdAt },
]
const ids = (result) => result.map((memo) => memo.id)

describe('filterMemos', () => {
  it('カテゴリが「すべて」でキーワードが空なら全件をそのまま返す', () => {
    expect(filterMemos(memos, { category: FILTER_ALL, keyword: '' })).toBe(memos)
  })

  it('カテゴリだけで絞り込める', () => {
    expect(ids(filterMemos(memos, { category: 'work', keyword: '' }))).toEqual(['1', '4'])
  })

  it('キーワードを含むメモだけに絞り込める', () => {
    expect(ids(filterMemos(memos, { category: FILTER_ALL, keyword: '資料' }))).toEqual(['1'])
  })

  it('カテゴリとキーワードの両方に一致するメモだけを返す', () => {
    expect(ids(filterMemos(memos, { category: 'work', keyword: '会' }))).toEqual(['1', '4'])
    expect(ids(filterMemos(memos, { category: 'idea', keyword: '会' }))).toEqual([])
  })

  it('前後の空白だけのキーワードは無視する', () => {
    expect(filterMemos(memos, { category: FILTER_ALL, keyword: '   ' })).toBe(memos)
  })

  it('英字の大文字・小文字を区別しない', () => {
    expect(ids(filterMemos(memos, { category: FILTER_ALL, keyword: 'react' }))).toEqual(['4'])
  })

  it('全角・半角を区別しない', () => {
    expect(ids(filterMemos(memos, { category: FILTER_ALL, keyword: 'ＲＥＡＣＴ' }))).toEqual(['4'])
  })

  it('空白（全角含む）で区切った複数のキーワードは、すべてを含むメモだけを返す', () => {
    expect(ids(filterMemos(memos, { category: FILTER_ALL, keyword: '企画　考える' }))).toEqual(['3'])
    expect(ids(filterMemos(memos, { category: FILTER_ALL, keyword: '企画 牛乳' }))).toEqual([])
  })

  it('半角カナの濁点付き文字も全角の文字と一致させ、濁点の有無は区別する', () => {
    const kana = [
      { id: 'a', text: 'ｶﾞｲﾄﾞを読む', category: 'work', createdAt },
      { id: 'b', text: 'ばなな', category: 'work', createdAt },
    ]

    expect(ids(filterMemos(kana, { category: FILTER_ALL, keyword: 'ガイド' }))).toEqual(['a'])
    expect(ids(filterMemos(kana, { category: FILTER_ALL, keyword: 'は' }))).toEqual([])
  })

  it('pinnedIds のメモは、条件に一致しなくても元の並び順のまま残す', () => {
    const result = filterMemos(memos, { category: 'work', keyword: '会議', pinnedIds: ['2', '3'] })

    expect(ids(result)).toEqual(['1', '2', '3'])
  })

  it('pinnedIds があっても、絞り込み条件が無ければ全件をそのまま返す', () => {
    expect(filterMemos(memos, { category: FILTER_ALL, keyword: '', pinnedIds: ['1'] })).toBe(memos)
  })

  it('元の配列を変更しない', () => {
    const copy = [...memos]

    filterMemos(memos, { category: 'work', keyword: '会議' })

    expect(memos).toEqual(copy)
  })
})
