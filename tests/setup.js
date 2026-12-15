import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// globals を有効にしていないため RTL の自動 cleanup が効かない。明示的に後始末する
afterEach(() => {
  cleanup()
  // メモは localStorage に保存されるため、消さないと前のテストのメモが次のテストに残る
  localStorage.clear()
})
