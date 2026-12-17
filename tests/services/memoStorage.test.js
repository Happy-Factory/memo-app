import { afterEach, describe, expect, it, vi } from 'vitest'
import { BACKUP_KEY, STORAGE_KEY, getDefaultStorage, loadMemos, saveMemos } from '../../src/services/memoStorage.js'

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

  it('保存に成功すると true、失敗すると false を返す', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const failing = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('quota exceeded', 'QuotaExceededError')
      },
    }

    expect(saveMemos([memo], createFakeStorage())).toBe(true)
    expect(saveMemos([memo], failing)).toBe(false)
  })
})

describe('memoStorage の id 重複とストレージが使えない環境', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('同じ id のメモは最初の1件だけを読み込み、元データを退避する', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const valid = { ...memo, createdAt: memo.createdAt.toISOString() }
    const raw = JSON.stringify([valid, { ...valid, text: '重複' }])
    const storage = createFakeStorage({ [STORAGE_KEY]: raw })

    expect(loadMemos(storage)).toEqual([memo])
    expect(storage.getItem(BACKUP_KEY)).toBe(raw)
  })

  it('getDefaultStorage は localStorage を参照しただけで例外になる環境では null を返す', () => {
    const blocked = {
      get localStorage() {
        throw new DOMException('denied', 'SecurityError')
      },
    }

    expect(getDefaultStorage(blocked)).toBeNull()
    expect(getDefaultStorage({})).toBeNull()
    expect(getDefaultStorage({ localStorage: createFakeStorage() })).not.toBeNull()
  })

  it('storage が null なら、読み込みは空配列・保存は false を返し、例外を投げない', () => {
    expect(loadMemos(null)).toEqual([])
    expect(saveMemos([memo], null)).toBe(false)
  })
})

describe('memoStorage のバックアップ', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('保存データが壊れていれば、元の文字列をバックアップ用キーに退避する', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = createFakeStorage({ [STORAGE_KEY]: '{not json' })

    loadMemos(storage)

    expect(storage.getItem(BACKUP_KEY)).toBe('{not json')
  })

  it('配列でないデータも退避する', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = createFakeStorage({ [STORAGE_KEY]: '{"id":"a1"}' })

    loadMemos(storage)

    expect(storage.getItem(BACKUP_KEY)).toBe('{"id":"a1"}')
  })

  it('一部のメモを読み飛ばしたときも、元の文字列を退避する', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const valid = { ...memo, createdAt: memo.createdAt.toISOString() }
    const raw = JSON.stringify([valid, { ...valid, id: 'b', category: 'unknown' }])
    const storage = createFakeStorage({ [STORAGE_KEY]: raw })

    loadMemos(storage)

    expect(storage.getItem(BACKUP_KEY)).toBe(raw)
  })

  it('すべて正しく読めたときは退避しない', () => {
    const storage = createFakeStorage()
    saveMemos([memo], storage)

    loadMemos(storage)

    expect(storage.getItem(BACKUP_KEY)).toBeNull()
  })

  it('退避に失敗しても読み込みは続け、エラーをログに残す', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = {
      getItem: () => '{not json',
      setItem: () => {
        throw new DOMException('quota exceeded', 'QuotaExceededError')
      },
    }

    expect(loadMemos(storage)).toEqual([])
    expect(error).toHaveBeenCalledWith(expect.stringContaining(BACKUP_KEY), expect.anything())
  })
})
