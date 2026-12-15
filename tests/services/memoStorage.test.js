import { afterEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEY, loadMemos, saveMemos } from '../../src/services/memoStorage.js'

// Storage と同じ getItem / setItem を持つ最小のフェイク
function createFakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  }
}

const memo = {
  id: 'a1',
  text: '牛乳を買う',
  category: 'personal',
  createdAt: new Date(2026, 11, 15, 9, 5, 3),
}

describe('memoStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('保存したメモを読み込むと、作成日時も Date として復元される', () => {
    const storage = createFakeStorage()

    saveMemos([memo], storage)
    const loaded = loadMemos(storage)

    expect(loaded).toEqual([memo])
    expect(loaded[0].createdAt).toBeInstanceOf(Date)
  })

  it('何も保存されていなければ空配列を返す', () => {
    expect(loadMemos(createFakeStorage())).toEqual([])
  })

  it('保存データが壊れていれば空配列を返し、エラーをログに残す', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = createFakeStorage({ [STORAGE_KEY]: '{not json' })

    expect(loadMemos(storage)).toEqual([])
    expect(error).toHaveBeenCalled()
  })

  it('配列でないデータは空配列として扱う', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = createFakeStorage({ [STORAGE_KEY]: '{"id":"a1"}' })

    expect(loadMemos(storage)).toEqual([])
  })

  it('形式が不正なメモだけを除外し、正しいメモは読み込む', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const valid = { ...memo, createdAt: memo.createdAt.toISOString() }
    const storage = createFakeStorage({
      [STORAGE_KEY]: JSON.stringify([
        valid,
        { ...valid, id: 'b', category: 'unknown' },
        { ...valid, id: 'c', createdAt: 'not a date' },
        { ...valid, id: 'd', text: 123 },
        null,
      ]),
    })

    expect(loadMemos(storage)).toEqual([memo])
    expect(warn).toHaveBeenCalled()
  })

  it('保存に失敗しても例外を投げず、エラーをログに残す', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('quota exceeded', 'QuotaExceededError')
      },
    }

    expect(() => saveMemos([memo], storage)).not.toThrow()
    expect(error).toHaveBeenCalled()
  })
})
