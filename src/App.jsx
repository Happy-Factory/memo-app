import { useEffect, useRef, useState } from 'react'
import { ALL_CATEGORIES } from './categories.js'
import CategoryFilter from './components/CategoryFilter.jsx'
import MemoForm from './components/MemoForm.jsx'
import MemoList from './components/MemoList.jsx'
import { loadMemos, saveMemos } from './services/memoStorage.js'

// storage はテストや別の保存先に差し替えられるよう props で受け取る
function App({ storage = globalThis.localStorage }) {
  // 遅延初期化：読み込み（JSON.parse）を毎レンダーではなく初回だけにする
  const [memos, setMemos] = useState(() => loadMemos(storage))
  const [filter, setFilter] = useState(ALL_CATEGORIES)
  const loadedMemos = useRef(memos)

  // 追加・編集・削除はすべて memos を新しい配列にするので、変化を1か所で拾って保存する
  useEffect(() => {
    // 読み込んだ直後は保存しない：壊れたデータを読んで空になった場合に、元データを空で上書きしないため
    if (memos === loadedMemos.current) return
    saveMemos(memos, storage)
  }, [memos, storage])

  const addMemo = (text, category) => {
    const memo = { id: crypto.randomUUID(), text, category, createdAt: new Date() }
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

  // 絞り込み結果は memos から毎回導出する（別 state に持つと追加・削除時に同期漏れが起きるため）
  const visibleMemos =
    filter === ALL_CATEGORIES ? memos : memos.filter((memo) => memo.category === filter)

  return (
    <main className="app">
      <h1>メモアプリ</h1>
      <MemoForm onAdd={addMemo} />
      <CategoryFilter selected={filter} onChange={setFilter} />
      <MemoList
        memos={visibleMemos}
        // メモ自体はあるのに絞り込みで 0 件のときは、まだ何も無いと誤解させない文言にする
        emptyMessage={
          filter === ALL_CATEGORIES ? 'メモはまだありません' : 'このカテゴリのメモはありません'
        }
        onUpdate={updateMemo}
        onDelete={deleteMemo}
      />
    </main>
  )
}

export default App
