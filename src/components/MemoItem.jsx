import { useState } from 'react'
import { getCategoryLabel } from '../categories.js'
import { formatDateTime } from '../utils/formatDateTime.js'
import HighlightedText from './HighlightedText.jsx'

// memo は表示に必須のデータなのでデフォルト値を設けない（空の値で描画すると不具合が隠れるため）
// searchKeyword は一致箇所のハイライト用（表示だけに使い、編集欄には持ち込まない）
function MemoItem({ memo, searchKeyword = '', onUpdate = () => {}, onDelete = () => {} }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(memo.text)

  const startEditing = () => {
    // 前回キャンセルした下書きが残らないよう、毎回現在の内容から編集を始める
    setDraft(memo.text)
    setIsEditing(true)
  }

  const handleSave = (event) => {
    event.preventDefault()
    const trimmed = draft.trim()
    // 空にしてしまうと削除と区別がつかないため保存しない（削除は削除ボタンで行う）
    if (!trimmed) return
    onUpdate(memo.id, trimmed)
    setIsEditing(false)
  }

  return (
    <li className="memo-item">
      {isEditing ? (
        <form className="memo-edit-form" onSubmit={handleSave}>
          <input
            type="text"
            aria-label="メモを編集"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            // 編集ボタンを押した直後にそのまま入力できるようにするため
            autoFocus
          />
          <div className="memo-actions">
            <button type="submit">保存</button>
            <button type="button" className="secondary" onClick={() => setIsEditing(false)}>
              キャンセル
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="memo-text">
            <HighlightedText text={memo.text} keyword={searchKeyword} />
          </p>
          <div className="memo-footer">
            <div className="memo-meta">
              <span className={`memo-category memo-category-${memo.category}`}>
                {getCategoryLabel(memo.category)}
              </span>
              <time className="memo-date" dateTime={memo.createdAt.toISOString()}>
                {formatDateTime(memo.createdAt)}
              </time>
            </div>
            <div className="memo-actions">
              <button type="button" className="secondary" onClick={startEditing}>
                編集
              </button>
              <button type="button" className="danger" onClick={() => onDelete(memo.id)}>
                削除
              </button>
            </div>
          </div>
        </>
      )}
    </li>
  )
}

export default MemoItem
