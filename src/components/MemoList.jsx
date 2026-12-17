import MemoItem from './MemoItem.jsx'

function MemoList({
  memos = [],
  emptyMessage = 'メモはまだありません',
  searchKeyword = '',
  onUpdate = () => {},
  onDelete = () => {},
  onEditingChange = () => {},
}) {
  if (memos.length === 0) {
    return <p className="memo-empty">{emptyMessage}</p>
  }

  return (
    <ul className="memo-list">
      {memos.map((memo) => (
        <MemoItem
          key={memo.id}
          memo={memo}
          searchKeyword={searchKeyword}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onEditingChange={onEditingChange}
        />
      ))}
    </ul>
  )
}

export default MemoList
