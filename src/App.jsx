import { useEffect, useRef, useState } from 'react'
import { FILTER_ALL } from './categories.js'
import CategoryFilter from './components/CategoryFilter.jsx'
import MemoForm from './components/MemoForm.jsx'
import MemoList from './components/MemoList.jsx'
import SearchBar from './components/SearchBar.jsx'
import { STORAGE_KEY, getDefaultStorage, loadMemos, saveMemos } from './services/memoStorage.js'
import { createId } from './utils/createId.js'
import { filterMemos } from './utils/filterMemos.js'

// メモ自体はあるのに絞り込みで 0 件のときは、まだ何も無いと誤解させない文言にする
function getEmptyMessage(category, keyword) {
  const trimmedKeyword = keyword.trim()
  if (trimmedKeyword) return `「${trimmedKeyword}」に一致するメモはありません`
  if (category !== FILTER_ALL) return 'このカテゴリのメモはありません'
  return 'メモはまだありません'
}

// storage はテストや別の保存先に差し替えられるよう props で受け取る（使えない環境では null）
function App({ storage = getDefaultStorage() }) {
  // 遅延初期化：読み込み（JSON.parse）を毎レンダーではなく初回だけにする
  const [memos, setMemos] = useState(() => loadMemos(storage))
  const [selectedCategory, setSelectedCategory] = useState(FILTER_ALL)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [hasSaveFailed, setHasSaveFailed] = useState(false)
  // 編集中のメモと、編集を終えた直後のメモ。絞り込み条件に一致しなくなっても一覧から急に消さない
  const [editingIds, setEditingIds] = useState([])
  const [pinnedIds, setPinnedIds] = useState([])
  // ストレージの内容と同じであることが分かっている memos（読み込んだ直後・別タブから取り込んだ直後）
  const storedMemosRef = useRef(memos)

  // 追加・編集・削除はすべて memos を新しい配列にするので、変化を1か所で拾って保存する
  useEffect(() => {
    // ストレージと同じ内容は保存しない：壊れたデータを読んで空になった場合に元データを空で上書きしない、
    // 別のタブから取り込んだ内容をそのまま書き戻さないため
    if (memos === storedMemosRef.current) return
    // 保存できていないのに画面上は成功に見えると、再読み込みでメモが消えて気づくことになるため知らせる
    setHasSaveFailed(!saveMemos(memos, storage))
  }, [memos, storage])

  // 別のタブで保存されたら読み直す（後から保存した側が、もう一方の変更を上書きしてしまわないように）
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.storageArea !== storage) return
      // key が null なのは別のタブで clear() されたとき
      if (event.key !== null && event.key !== STORAGE_KEY) return
      const latest = loadMemos(storage)
      storedMemosRef.current = latest
      setMemos(latest)
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [storage])

  const addMemo = (text, category) => {
    const memo = { id: createId(), text, category, createdAt: new Date() }
    // 最新のメモを先頭に表示するため前に追加する
    setMemos((prev) => [memo, ...prev])
  }

  // 作成日時は「いつ書き始めたか」を残すため、編集しても更新しない
  const updateMemo = (id, text) => {
    setMemos((prev) => prev.map((memo) => (memo.id === id ? { ...memo, text } : memo)))
  }

  const deleteMemo = (id) => {
    setMemos((prev) => prev.filter((memo) => memo.id !== id))
  }

  // 編集を終えたメモは、検索条件を変えるまで表示し続ける（保存した瞬間に消えて戸惑わないように）
  const handleEditingChange = (id, isEditing) => {
    if (isEditing) {
      setEditingIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
      return
    }
    setEditingIds((prev) => prev.filter((editingId) => editingId !== id))
    setPinnedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  // 検索条件を変えたら、編集を終えたメモの表示の固定を解く（編集中のメモは引き続き表示する）
  const handleKeywordChange = (keyword) => {
    setSearchKeyword(keyword)
    setPinnedIds([])
  }

  const handleCategoryChange = (category) => {
    setSelectedCategory(category)
    setPinnedIds([])
  }

  // 絞り込み結果は memos から毎回導出する（別 state に持つと追加・削除時に同期漏れが起きるため）
  const visibleMemos = filterMemos(memos, {
    category: selectedCategory,
    keyword: searchKeyword,
    pinnedIds: [...editingIds, ...pinnedIds],
  })
  const emptyMessage = getEmptyMessage(selectedCategory, searchKeyword)

  return (
    <main className="app">
      <h1>メモアプリ</h1>
      {hasSaveFailed && (
        <p className="memo-alert" role="alert">
          メモを保存できませんでした。このまま再読み込みすると変更が失われます（ブラウザの保存容量やプライベートモードを確認してください）。
        </p>
      )}
      <MemoForm onAdd={addMemo} />
      <SearchBar value={searchKeyword} onChange={handleKeywordChange} />
      <CategoryFilter value={selectedCategory} onChange={handleCategoryChange} />
      <MemoList
        memos={visibleMemos}
        emptyMessage={emptyMessage}
        searchKeyword={searchKeyword}
        onUpdate={updateMemo}
        onDelete={deleteMemo}
        onEditingChange={handleEditingChange}
      />
    </main>
  )
}

export default App
