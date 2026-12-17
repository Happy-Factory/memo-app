// キーワード検索の一致判定。絞り込み（filterMemos）とハイライト（HighlightedText）で同じ基準を使い、
// 「一覧には出るのにハイライトされない」といった食い違いを防ぐ。
//
// 公開する関数（ファイル末尾）:
// - toSearchTerms(keyword)       キーワードを正規化して空白で区切る
// - findMatches(text, terms)     いずれかのキーワードに一致する範囲 [start, end) の配列
// - matchesAllTerms(text, terms) すべてのキーワードを含むか（AND 検索）

const COMBINING_MARK = /\p{M}/u
const ONLY_COMBINING_MARKS = /^\p{M}+$/u
// ハングル音節（가〜힣）。NFKD で字母に分けると「하」が「한」の前半に一致してしまうので分解しない
const HANGUL_SYLLABLE = /^[\uAC00-\uD7A3]$/u

// 全角・半角（ＡＢＣ / ABC、ｶﾞ / ガ）と英字の大文字・小文字の違いを吸収する
function normalizeChar(char) {
  if (HANGUL_SYLLABLE.test(char)) return char
  return char.normalize('NFKD').toLowerCase()
}

// 1 文字（コードポイント）ずつ正規化し、正規化後の各位置が元の文字列のどこに当たるかを記録する。
// 1 文字ずつ処理するので、正規化で長さが変わっても（ｶﾞ → カ＋濁点）元の位置に戻せる
function normalizeWithMap(text) {
  const starts = []
  const ends = []
  let normalized = ''
  let index = 0
  for (const char of text) {
    const converted = normalizeChar(char)
    for (let i = 0; i < converted.length; i += 1) {
      starts.push(index)
      ends.push(index + char.length)
    }
    normalized += converted
    index += char.length
  }
  return { normalized, starts, ends }
}

// NFKD では「ば」が「は＋濁点」に分かれるため、「は」で検索すると「ば」の前半に一致してしまう。
// 一致の直後に結合文字（濁点など）が続く場合は、別の文字の一部とみなして除外する
function isWholeCharacterMatch(normalized, term, end) {
  const next = normalized[end]
  if (next === undefined || !COMBINING_MARK.test(next)) return true
  return COMBINING_MARK.test(term.at(-1))
}

// 1 つのキーワードに一致する範囲を、元の文字列の位置 [start, end) で返す
function findTermRanges(mapped, term) {
  const { normalized, starts, ends } = mapped
  const ranges = []
  let position = normalized.indexOf(term)
  while (position !== -1) {
    const end = position + term.length
    if (isWholeCharacterMatch(normalized, term, end)) {
      ranges.push([starts[position], ends[end - 1]])
    }
    position = normalized.indexOf(term, position + 1)
  }
  return ranges
}

// 重なる・隣り合う範囲を 1 つにまとめる（同じ箇所を二重にハイライトしないため）。
// 一致が大量にあっても一致数に比例する時間で済むよう、この関数の中で作った配列にだけ追記する
function mergeRanges(ranges) {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const merged = []
  for (const [start, end] of sorted) {
    const last = merged.at(-1)
    if (last && start <= last[1]) {
      merged[merged.length - 1] = [last[0], Math.max(last[1], end)]
    } else {
      merged.push([start, end])
    }
  }
  return merged
}

// キーワードは空白（全角含む）で区切り、それぞれを本文と同じ方法で正規化する。
// 濁点・半濁点だけの語は、濁点付きの文字すべてに一致してしまうので除く
export function toSearchTerms(keyword) {
  return normalizeWithMap(keyword)
    .normalized.split(/\s+/)
    .filter((term) => term && !ONLY_COMBINING_MARKS.test(term))
}

// いずれかのキーワードに一致する範囲を、元の文字列の位置 [start, end) で先頭から順に返す
export function findMatches(text, terms) {
  if (terms.length === 0) return []
  const mapped = normalizeWithMap(text)
  return mergeRanges(terms.flatMap((term) => findTermRanges(mapped, term)))
}

// すべてのキーワードを含むか（AND 検索）。キーワードが無ければ true
export function matchesAllTerms(text, terms) {
  if (terms.length === 0) return true
  const mapped = normalizeWithMap(text)
  return terms.every((term) => findTermRanges(mapped, term).length > 0)
}
