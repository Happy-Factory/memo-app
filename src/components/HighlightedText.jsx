import { Fragment } from 'react'
import { findMatches, toSearchTerms } from '../utils/searchText.js'

// 一致範囲 [start, end) の配列を、「一致しない部分」と「一致した部分」の並びに分ける
function toSegments(text, ranges) {
  const segments = ranges.flatMap(([start, end], index) => {
    const previousEnd = index === 0 ? 0 : ranges[index - 1][1]
    return [
      { start: previousEnd, end: start, isMatch: false },
      { start, end, isMatch: true },
    ]
  })
  const lastEnd = ranges.at(-1)?.[1] ?? 0
  return [...segments, { start: lastEnd, end: text.length, isMatch: false }].filter(
    (segment) => segment.end > segment.start,
  )
}

// text は表示に必須なのでデフォルト値を設けない。
// 文字列は React のテキストとして描画する（HTML として解釈しないので、メモの内容がそのまま安全に表示される）
function HighlightedText({ text, keyword = '' }) {
  const ranges = findMatches(text, toSearchTerms(keyword))
  if (ranges.length === 0) return text

  return toSegments(text, ranges).map(({ start, end, isMatch }) =>
    isMatch ? (
      <mark key={start} className="memo-highlight">
        {text.slice(start, end)}
      </mark>
    ) : (
      <Fragment key={start}>{text.slice(start, end)}</Fragment>
    ),
  )
}

export default HighlightedText
