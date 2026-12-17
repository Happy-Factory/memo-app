import { useEffect, useRef, useState } from 'react'
import { FILTER_ALL } from './categories.js'
import CategoryFilter from './components/CategoryFilter.jsx'
import MemoForm from './components/MemoForm.jsx'
import MemoList from './components/MemoList.jsx'
import SearchBar from './components/SearchBar.jsx'
import { loadMemos, saveMemos } from './services/memoStorage.js'
import { createId } from './utils/createId.js'
import { filterMemos } from './utils/filterMemos.js'

// メモ自体はあるのに絞り込みで 0 件のときは、まだ何も無いと誤解させない文言にする
function getEmptyMessage(category, keyword) {
  const trimmedKeyword = keyword.trim()
  if (trimmedKeyword) return `「${trimmedKeyword}」に一致するメモはありません`
  if (category !== FILTER_ALL) return 'このカテゴリのメモはありません'
  return 'メモはまだありません'
}

// storage はテストや別の保存先に差し替えられるよう props で受け取る
function App({ storage = globalThis.localStorage }) {
  // 遅延初期化：読み込み（JSON.parse）を毎レンダーではなく初回だけにする
  const [memos, setMemos] = useState(() => loadMemos(storage))
  const [selectedCategory, setSelectedCategory] = useState(FILTER_ALL)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [hasSaveFailed, setHasSaveFailed] = useState(false)
  const loadedMemos = useRef(memos)

  // 追加・編集・削除はすべて memos を新しい配列にするので、変化を1か所で拾って保存する
  useEffect(() => {
    // 読み込んだ直後は保存しない：壊れたデータを読んで空になった場合に、元データを空で上書きしないため
    if (memos === loadedMemos.current) return
    // 保存できていないのに画面上は成功に見えると、再読み込みでメモが消えて気づくことになるため知らせる
    setHasSaveFailed(!saveMemos(memos, storage))
  }, [memos, storage])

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

  // 絞り込み結果は memos から毎回導出する（別 state に持つと追加・削除時に同期漏れが起きるため）
  const visibleMemos = filterMemos(memos, { category: selectedCategory, keyword: searchKeyword })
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
      <SearchBar value={searchKeyword} onChange={setSearchKeyword} />
      <CategoryFilter selected={selectedCategory} onChange={setSelectedCategory} />
      <MemoList
        memos={visibleMemos}
        emptyMessage={emptyMessage}
        searchKeyword={searchKeyword}
        onUpdate={updateMemo}
        onDelete={deleteMemo}
      />
    </main>
  )
}

export default App
