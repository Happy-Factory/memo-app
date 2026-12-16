import { ALL_CATEGORIES, CATEGORIES } from '../categories.js'

const OPTIONS = [{ id: ALL_CATEGORIES, label: 'すべて' }, ...CATEGORIES]

function CategoryFilter({ selected = ALL_CATEGORIES, onChange = () => {} }) {
  return (
    <div className="memo-filter" role="group" aria-label="カテゴリで絞り込み">
      {OPTIONS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          className={id === selected ? 'active' : undefined}
          aria-pressed={id === selected}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export default CategoryFilter
