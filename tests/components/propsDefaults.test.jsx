import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import CategoryFilter from '../../src/components/CategoryFilter.jsx'
import MemoForm from '../../src/components/MemoForm.jsx'
import MemoItem from '../../src/components/MemoItem.jsx'
import MemoList from '../../src/components/MemoList.jsx'

// 省略可能な props を渡さなくても、描画や操作でエラーにならないことを確かめる
describe('props を省略したときの振る舞い', () => {
  it('MemoList は memos を省略すると空メッセージを表示する', () => {
    render(<MemoList />)

    expect(screen.getByText('メモはまだありません')).toBeInTheDocument()
  })

  it('MemoForm は onAdd を省略しても追加操作でエラーにならず、入力欄が空になる', async () => {
    const user = userEvent.setup()
    render(<MemoForm />)

    await user.type(screen.getByRole('textbox', { name: 'メモ' }), '牛乳を買う')
    await user.click(screen.getByRole('button', { name: '追加' }))

    expect(screen.getByRole('textbox', { name: 'メモ' })).toHaveValue('')
  })

  it('CategoryFilter は selected を省略すると「すべて」が選択状態になる', () => {
    render(<CategoryFilter />)

    expect(screen.getByRole('button', { name: 'すべて' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('CategoryFilter は onChange を省略してもクリックでエラーにならない', async () => {
    const user = userEvent.setup()
    render(<CategoryFilter />)

    await user.click(screen.getByRole('button', { name: '仕事' }))

    expect(screen.getByRole('button', { name: '仕事' })).toBeInTheDocument()
  })

  it('MemoItem は onUpdate / onDelete を省略しても保存・削除操作でエラーにならない', async () => {
    const user = userEvent.setup()
    const memo = { id: '1', text: '牛乳を買う', category: 'work', createdAt: new Date() }
    render(<MemoItem memo={memo} />)

    await user.click(screen.getByRole('button', { name: '編集' }))
    await user.click(screen.getByRole('button', { name: '保存' }))
    await user.click(screen.getByRole('button', { name: '削除' }))

    expect(screen.getByText('牛乳を買う')).toBeInTheDocument()
  })
})
