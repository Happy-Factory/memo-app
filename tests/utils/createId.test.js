import { describe, expect, it } from 'vitest'
import { createId } from '../../src/utils/createId.js'

describe('createId', () => {
  it('crypto.randomUUID が使えるときはその値を返す', () => {
    const cryptoApi = { randomUUID: () => 'uuid-from-crypto' }

    expect(createId(cryptoApi)).toBe('uuid-from-crypto')
  })

  it('randomUUID が無い環境（HTTP 配信など）でも空でない一意な文字列を返す', () => {
    const ids = Array.from({ length: 1000 }, () => createId({}))

    expect(ids.every((id) => typeof id === 'string' && id.length > 0)).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('crypto 自体が無くても ID を返す', () => {
    expect(createId(undefined)).toEqual(expect.any(String))
  })
})
