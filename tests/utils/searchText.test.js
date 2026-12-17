import { describe, expect, it } from 'vitest'
import { findMatches, matchesAllTerms, toSearchTerms } from '../../src/utils/searchText.js'

// 一致範囲 [start, end) を、元の文字列の部分文字列に戻して読みやすく比較する
const matchedTexts = (text, keyword) =>
  findMatches(text, toSearchTerms(keyword)).map(([start, end]) => text.slice(start, end))

describe('toSearchTerms', () => {
  it('空白（全角含む）で区切り、空の要素を除く', () => {
    expect(toSearchTerms('  会議　資料  ')).toHaveLength(2)
  })

  it('空文字や空白だけなら空配列', () => {
    expect(toSearchTerms('')).toEqual([])
    expect(toSearchTerms(' 　 ')).toEqual([])
  })
})

describe('findMatches', () => {
  it('キーワードに一致する範囲を、元の文字列の位置で返す', () => {
    expect(findMatches('会議の資料を作る', toSearchTerms('資料'))).toEqual([[3, 5]])
  })

  it('同じキーワードが複数回出てくれば、すべての範囲を返す', () => {
    expect(matchedTexts('会議と会食', '会')).toEqual(['会', '会'])
  })

  it('複数のキーワードの範囲を、文字列の先頭から順に返す', () => {
    expect(matchedTexts('会議の資料を作る', '作る 会議')).toEqual(['会議', '作る'])
  })

  it('重なる・隣り合う範囲は1つにまとめる', () => {
    expect(matchedTexts('勉強会に参加', '強会 勉強')).toEqual(['勉強会'])
    expect(matchedTexts('勉強会', '勉 強')).toEqual(['勉強'])
  })

  it('英字の大文字・小文字を区別せず、元の表記の範囲を返す', () => {
    expect(matchedTexts('React の勉強会', 'react')).toEqual(['React'])
  })

  it('全角・半角を区別しない', () => {
    expect(matchedTexts('React の勉強会', 'ＲＥＡＣＴ')).toEqual(['React'])
    expect(matchedTexts('ＡＢＣ商事', 'abc')).toEqual(['ＡＢＣ'])
  })

  it('半角カナの濁点付き文字も、全角の文字と一致させる', () => {
    expect(matchedTexts('ｶﾞｲﾄﾞを読む', 'ガイド')).toEqual(['ｶﾞｲﾄﾞ'])
    expect(matchedTexts('ガイドを読む', 'ｶﾞｲﾄﾞ')).toEqual(['ガイド'])
  })

  it('濁点・半濁点の有無は区別する（「は」で「ば」「ぱ」に一致させない）', () => {
    expect(matchedTexts('ばぱは', 'は')).toEqual(['は'])
    expect(matchedTexts('ﾊﾞﾊ', 'ﾊ')).toEqual(['ﾊ'])
  })

  it('キーワードが無ければ空配列', () => {
    expect(findMatches('会議の資料', [])).toEqual([])
  })

  it('一致しなければ空配列', () => {
    expect(findMatches('会議の資料', toSearchTerms('牛乳'))).toEqual([])
  })
})

describe('matchesAllTerms', () => {
  it('すべてのキーワードを含むときだけ true', () => {
    expect(matchesAllTerms('会議の資料を作る', toSearchTerms('会議 資料'))).toBe(true)
    expect(matchesAllTerms('会議の資料を作る', toSearchTerms('会議 牛乳'))).toBe(false)
  })

  it('キーワードが無ければ true', () => {
    expect(matchesAllTerms('会議', [])).toBe(true)
  })

  it('ハイライトと同じ基準で判定する（「は」は「ば」に一致しない）', () => {
    expect(matchesAllTerms('ばぱ', toSearchTerms('は'))).toBe(false)
  })
})
