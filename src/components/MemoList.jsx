import MemoItem from './MemoItem.jsx'

function MemoList({
  memos = [],
  emptyMessage = 'メモはまだありません',
  onUpdate = () => {},
  onDelete = () => {},
}) {
  if (memos.length === 0) {
    return <p className="memo-empty">{emptyMessage}</p>
  }

  return (
    <ul className="memo-list">
      {memos.map((memo) => (
        <MemoItem key={memo.id} memo={memo} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </ul>
  )
}

export default MemoList
