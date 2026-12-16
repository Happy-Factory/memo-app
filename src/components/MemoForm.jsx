import { useState } from 'react'
import { CATEGORIES, DEFAULT_CATEGORY } from '../categories.js'

function MemoForm({ onAdd = () => {} }) {
  const [text, setText] = useState('')
  // 追加後もリセットしない：同じカテゴリのメモを続けて書くことが多いため
  const [category, setCategory] = useState(DEFAULT_CATEGORY)

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = text.trim()
    // 空白だけのメモは一覧のノイズになるので追加しない
    if (!trimmed) return
    onAdd(trimmed, category)
    setText('')
  }

  return (
    <form className="memo-form" onSubmit={handleSubmit}>
      <select
        aria-label="カテゴリ"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
      >
        {CATEGORIES.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
      <input
        type="text"
        aria-label="メモ"
        placeholder="メモを入力"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">追加</button>
    </form>
  )
}

export default MemoForm
