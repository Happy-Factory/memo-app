import SearchIcon from './SearchIcon.jsx'

// 入力値は App が持つ（カテゴリフィルタと組み合わせて一覧を導出するため）
function SearchBar({ value = '', onChange = () => {} }) {
  return (
    <div className="memo-search" role="search">
      <SearchIcon />
      <input
        type="search"
        aria-label="メモを検索"
        placeholder="キーワードで検索（空白区切りで複数指定）"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

export default SearchBar
