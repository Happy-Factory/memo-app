// 虫眼鏡アイコン。見た目だけの飾りなので読み上げ対象から外す（検索欄の名前は input の aria-label が担う）
function SearchIcon() {
  return (
    <svg
      className="memo-search-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" />
    </svg>
  )
}

export default SearchIcon
