import { describe, expect, it } from 'vitest'
import { formatDateTime } from '../../src/utils/formatDateTime.js'

describe('formatDateTime', () => {
  it('YYYY/MM/DD HH:mm:ss 形式でゼロ埋めして返す', () => {
    expect(formatDateTime(new Date(2026, 0, 5, 7, 8, 9))).toBe('2026/01/05 07:08:09')
  })

  it('不正な日付ではエラーを投げる', () => {
    expect(() => formatDateTime(new Date('invalid'))).toThrow('formatDateTime: 不正な日付です')
  })
})
