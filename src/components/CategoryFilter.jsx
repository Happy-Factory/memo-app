import { CATEGORIES, FILTER_ALL } from '../categories.js'

const OPTIONS = [{ id: FILTER_ALL, label: 'すべて' }, ...CATEGORIES]

// 選択中の値は App が持つ。SearchBar と同じく value / onChange で受け渡す
function CategoryFilter({ value = FILTER_ALL, onChange = () => {} }) {
  return (
    <div className="memo-filter" role="group" aria-label="カテゴリで絞り込み">
      {OPTIONS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          className={id === value ? 'is-active' : undefined}
          aria-pressed={id === value}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export default CategoryFilter
