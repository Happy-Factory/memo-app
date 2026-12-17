import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import HighlightedText from '../../src/components/HighlightedText.jsx'

const marks = (container) => [...container.querySelectorAll('mark')].map((m) => m.textContent)

describe('HighlightedText', () => {
  it('キーワードに一致する箇所を <mark> で囲み、全体の文字列は変えない', () => {
    const { container } = render(<HighlightedText text="会議の資料を作る" keyword="資料" />)

    expect(marks(container)).toEqual(['資料'])
    expect(container).toHaveTextContent('会議の資料を作る')
  })

  it('複数のキーワード・複数回の一致をすべてハイライトする', () => {
    const { container } = render(<HighlightedText text="会議と会食の資料" keyword="会 資料" />)

    expect(marks(container)).toEqual(['会', '会', '資料'])
  })

  it('元の表記のままハイライトする（大文字・小文字、全角・半角の違いを吸収）', () => {
    const { container } = render(<HighlightedText text="React の勉強会" keyword="ｒｅａｃｔ" />)

    expect(marks(container)).toEqual(['React'])
  })

  it('keyword を省略したり空白だけのときはハイライトしない', () => {
    const { container: omitted } = render(<HighlightedText text="会議の資料" />)
    const { container: blank } = render(<HighlightedText text="会議の資料" keyword="  " />)

    expect(marks(omitted)).toEqual([])
    expect(omitted).toHaveTextContent('会議の資料')
    expect(marks(blank)).toEqual([])
  })

  it('一致しない部分は余計な要素で包まない', () => {
    const { container } = render(<HighlightedText text="会議の資料を作る" keyword="資料" />)

    expect(container.querySelectorAll('span')).toHaveLength(0)
    expect(container.childNodes).toHaveLength(3)
  })

  it('HTML として解釈せず、文字列のまま表示する', () => {
    const { container } = render(<HighlightedText text="<b>太字</b>" keyword="太字" />)

    expect(container.querySelector('b')).toBeNull()
    expect(container).toHaveTextContent('<b>太字</b>')
  })
})
