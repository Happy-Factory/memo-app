import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App.jsx'

describe('メモの追加', () => {
  beforeEach(() => {
    // 作成日時の表示を検証するため、現在時刻を固定する（user-event が待機できるよう timer は本物のまま）
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 15, 9, 5, 3))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('入力欄と追加ボタンが表示され、最初はメモが無い', () => {
    render(<App />)

    expect(screen.getByRole('textbox', { name: 'メモ' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '追加' })).toBeInTheDocument()
    expect(screen.getByText('メモはまだありません')).toBeInTheDocument()
  })

  it('追加ボタンを押すとメモが作成日時付きで一覧に追加され、入力欄が空になる', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: 'メモ' }), '牛乳を買う')
    await user.click(screen.getByRole('button', { name: '追加' }))

    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('牛乳を買う')
    expect(items[0]).toHaveTextContent('2026/12/15 09:05:03')
    expect(screen.getByRole('textbox', { name: 'メモ' })).toHaveValue('')
  })

  it('Enter キーでも追加できる', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: 'メモ' }), '会議の準備{Enter}')

    expect(screen.getByRole('listitem')).toHaveTextContent('会議の準備')
  })

  it('新しいメモが一覧の先頭に来る', async () => {
    const user = userEvent.setup()
    render(<App />)
    const input = screen.getByRole('textbox', { name: 'メモ' })

    await user.type(input, '1つ目{Enter}')
    await user.type(input, '2つ目{Enter}')

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('2つ目')
    expect(items[1]).toHaveTextContent('1つ目')
  })

  it('空白だけの入力では追加されない', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('textbox', { name: 'メモ' }), '   ')
    await user.click(screen.getByRole('button', { name: '追加' }))

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    expect(screen.getByText('メモはまだありません')).toBeInTheDocument()
  })
})

// メモを順に追加し、一覧の <li> を新しい順で返す
async function addMemos(user, texts) {
  const input = screen.getByRole('textbox', { name: 'メモ' })
  for (const text of texts) {
    await user.type(input, `${text}{Enter}`)
  }
  return screen.getAllByRole('listitem')
}

describe('メモの編集', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 15, 9, 5, 3))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('各メモに編集ボタンと削除ボタンがある', async () => {
    const user = userEvent.setup()
    render(<App />)

    const items = await addMemos(user, ['1つ目', '2つ目'])

    for (const item of items) {
      expect(within(item).getByRole('button', { name: '編集' })).toBeInTheDocument()
      expect(within(item).getByRole('button', { name: '削除' })).toBeInTheDocument()
    }
  })

  it('編集ボタンを押すと現在の内容が入った編集欄が表示される', async () => {
    const user = userEvent.setup()
    render(<App />)
    const [item] = await addMemos(user, ['牛乳を買う'])

    await user.click(within(item).getByRole('button', { name: '編集' }))

    expect(within(item).getByRole('textbox', { name: 'メモを編集' })).toHaveValue('牛乳を買う')
  })

  it('内容を修正して保存すると一覧に反映され、作成日時は変わらない', async () => {
    const user = userEvent.setup()
    render(<App />)
    const [item] = await addMemos(user, ['牛乳を買う'])

    vi.setSystemTime(new Date(2026, 11, 16, 10, 0, 0))
    await user.click(within(item).getByRole('button', { name: '編集' }))
    const editInput = within(item).getByRole('textbox', { name: 'メモを編集' })
    await user.clear(editInput)
    await user.type(editInput, '豆乳を買う')
    await user.click(within(item).getByRole('button', { name: '保存' }))

    const updated = screen.getByRole('listitem')
    expect(updated).toHaveTextContent('豆乳を買う')
    expect(updated).not.toHaveTextContent('牛乳を買う')
    expect(updated).toHaveTextContent('2026/12/15 09:05:03')
    expect(within(updated).queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('編集欄で Enter キーを押しても保存できる', async () => {
    const user = userEvent.setup()
    render(<App />)
    const [item] = await addMemos(user, ['牛乳を買う'])

    await user.click(within(item).getByRole('button', { name: '編集' }))
    const editInput = within(item).getByRole('textbox', { name: 'メモを編集' })
    await user.clear(editInput)
    await user.type(editInput, '豆乳を買う{Enter}')

    expect(screen.getByRole('listitem')).toHaveTextContent('豆乳を買う')
  })

  it('キャンセルすると変更は破棄され、元の内容に戻る', async () => {
    const user = userEvent.setup()
    render(<App />)
    const [item] = await addMemos(user, ['牛乳を買う'])

    await user.click(within(item).getByRole('button', { name: '編集' }))
    const editInput = within(item).getByRole('textbox', { name: 'メモを編集' })
    await user.clear(editInput)
    await user.type(editInput, '豆乳を買う')
    await user.click(within(item).getByRole('button', { name: 'キャンセル' }))

    expect(screen.getByRole('listitem')).toHaveTextContent('牛乳を買う')
    expect(within(item).queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('編集欄で Esc キーを押すとキャンセルされ、元の内容に戻る', async () => {
    const user = userEvent.setup()
    render(<App />)
    const [item] = await addMemos(user, ['牛乳を買う'])

    await user.click(within(item).getByRole('button', { name: '編集' }))
    await user.type(within(item).getByRole('textbox', { name: 'メモを編集' }), '（追記）{Escape}')

    expect(within(item).queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent('牛乳を買う')
    expect(screen.getByRole('listitem')).not.toHaveTextContent('追記')
  })

  it('空白だけの内容では保存されず、編集を続けられる', async () => {
    const user = userEvent.setup()
    render(<App />)
    const [item] = await addMemos(user, ['牛乳を買う'])

    await user.click(within(item).getByRole('button', { name: '編集' }))
    const editInput = within(item).getByRole('textbox', { name: 'メモを編集' })
    await user.clear(editInput)
    await user.type(editInput, '   ')
    await user.click(within(item).getByRole('button', { name: '保存' }))

    expect(within(item).getByRole('textbox', { name: 'メモを編集' })).toBeInTheDocument()
    await user.click(within(item).getByRole('button', { name: 'キャンセル' }))
    expect(screen.getByRole('listitem')).toHaveTextContent('牛乳を買う')
  })

  it('編集したメモ以外は変わらない', async () => {
    const user = userEvent.setup()
    render(<App />)
    const [second] = await addMemos(user, ['1つ目', '2つ目'])

    await user.click(within(second).getByRole('button', { name: '編集' }))
    const editInput = within(second).getByRole('textbox', { name: 'メモを編集' })
    await user.clear(editInput)
    await user.type(editInput, '2つ目（修正）{Enter}')

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('2つ目（修正）')
    expect(items[1]).toHaveTextContent('1つ目')
  })
})

describe('メモの削除', () => {
  it('削除ボタンを押したメモだけが一覧から消える', async () => {
    const user = userEvent.setup()
    render(<App />)
    const [second] = await addMemos(user, ['1つ目', '2つ目'])

    await user.click(within(second).getByRole('button', { name: '削除' }))

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('1つ目')
  })

  it('最後のメモを削除すると空の表示に戻る', async () => {
    const user = userEvent.setup()
    render(<App />)
    const [item] = await addMemos(user, ['牛乳を買う'])

    await user.click(within(item).getByRole('button', { name: '削除' }))

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    expect(screen.getByText('メモはまだありません')).toBeInTheDocument()
  })
})

// カテゴリを選んでメモを1件追加する
async function addMemoWithCategory(user, text, category) {
  await user.selectOptions(screen.getByRole('combobox', { name: 'カテゴリ' }), category)
  await user.type(screen.getByRole('textbox', { name: 'メモ' }), `${text}{Enter}`)
}

describe('カテゴリ', () => {
  it('カテゴリは「仕事」「個人」「アイデア」から選べ、初期値は「仕事」', () => {
    render(<App />)

    const select = screen.getByRole('combobox', { name: 'カテゴリ' })
    const options = within(select).getAllByRole('option').map((option) => option.textContent)
    expect(options).toEqual(['仕事', '個人', 'アイデア'])
    expect(select).toHaveDisplayValue('仕事')
  })

  it('選んだカテゴリがメモに表示される', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addMemoWithCategory(user, '企画を考える', 'アイデア')

    expect(screen.getByRole('listitem')).toHaveTextContent('アイデア')
  })

  it('追加後も選んだカテゴリは保持される（続けて同じカテゴリで書けるように）', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addMemoWithCategory(user, '洗濯', '個人')

    expect(screen.getByRole('combobox', { name: 'カテゴリ' })).toHaveDisplayValue('個人')
  })
})

describe('カテゴリでの絞り込み', () => {
  async function setup() {
    const user = userEvent.setup()
    render(<App />)
    await addMemoWithCategory(user, '資料作成', '仕事')
    await addMemoWithCategory(user, '洗濯', '個人')
    await addMemoWithCategory(user, '新サービス案', 'アイデア')
    await addMemoWithCategory(user, '会議', '仕事')
    return user
  }

  const filterButton = (name) =>
    within(screen.getByRole('group', { name: 'カテゴリで絞り込み' })).getByRole('button', { name })

  it('「すべて」と各カテゴリのフィルタボタンがあり、最初は「すべて」が選択されている', () => {
    render(<App />)

    for (const name of ['すべて', '仕事', '個人', 'アイデア']) {
      expect(filterButton(name)).toBeInTheDocument()
    }
    expect(filterButton('すべて')).toHaveAttribute('aria-pressed', 'true')
    expect(filterButton('仕事')).toHaveAttribute('aria-pressed', 'false')
  })

  it('カテゴリのボタンを押すとそのカテゴリのメモだけが新しい順で表示される', async () => {
    const user = await setup()

    await user.click(filterButton('仕事'))

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('会議')
    expect(items[1]).toHaveTextContent('資料作成')
    expect(filterButton('仕事')).toHaveAttribute('aria-pressed', 'true')
    expect(filterButton('すべて')).toHaveAttribute('aria-pressed', 'false')
  })

  it('「すべて」を押すと全件表示に戻る', async () => {
    const user = await setup()

    await user.click(filterButton('個人'))
    await user.click(filterButton('すべて'))

    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })

  it('該当するメモが無いカテゴリでは専用の空表示になる', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addMemoWithCategory(user, '資料作成', '仕事')

    await user.click(filterButton('アイデア'))

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    expect(screen.getByText('このカテゴリのメモはありません')).toBeInTheDocument()
  })
})

describe('キーワード検索', () => {
  const searchBox = () => screen.getByRole('searchbox', { name: 'メモを検索' })
  const filterButton = (name) =>
    within(screen.getByRole('group', { name: 'カテゴリで絞り込み' })).getByRole('button', { name })

  async function setup() {
    const user = userEvent.setup()
    render(<App />)
    await addMemoWithCategory(user, '会議の資料を作る', '仕事')
    await addMemoWithCategory(user, '牛乳を買う', '個人')
    await addMemoWithCategory(user, '勉強会に参加', '仕事')
    await addMemoWithCategory(user, '会社のロゴ案', 'アイデア')
    return user
  }

  it('検索欄がメモ一覧の上に表示され、最初は空', () => {
    render(<App />)

    expect(searchBox()).toHaveValue('')
    expect(
      searchBox().compareDocumentPosition(screen.getByText('メモはまだありません')) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('キーワードを入力すると内容に含むメモだけが新しい順で表示される', async () => {
    const user = await setup()

    await user.type(searchBox(), '会')

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('会社のロゴ案')
    expect(items[1]).toHaveTextContent('勉強会に参加')
    expect(items[2]).toHaveTextContent('会議の資料を作る')
  })

  it('カテゴリフィルタと併用すると、両方に一致するメモだけが表示される', async () => {
    const user = await setup()

    await user.type(searchBox(), '会')
    await user.click(filterButton('仕事'))

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('勉強会に参加')
    expect(items[1]).toHaveTextContent('会議の資料を作る')
  })

  it('キーワードを消すとカテゴリだけの絞り込みに戻る', async () => {
    const user = await setup()
    await user.click(filterButton('仕事'))
    await user.type(searchBox(), '資料')

    await user.clear(searchBox())

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('一致するメモが無いときは、キーワードを含む専用の空表示になる', async () => {
    const user = await setup()

    await user.type(searchBox(), '存在しない')

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    expect(screen.getByText('「存在しない」に一致するメモはありません')).toBeInTheDocument()
  })

  it('検索欄の左に虫眼鏡アイコンがあり、読み上げの対象にはならない', () => {
    render(<App />)

    const searchRegion = screen.getByRole('search')
    const icon = searchRegion.querySelector('svg')
    expect(icon).not.toBeNull()
    expect(icon).toHaveAttribute('aria-hidden', 'true')
    expect(searchBox()).toHaveAccessibleName('メモを検索')
  })

  it('検索結果のメモで、キーワードに一致する箇所がハイライトされる', async () => {
    const user = await setup()

    await user.type(searchBox(), '会')

    const items = screen.getAllByRole('listitem')
    for (const item of items) {
      const marks = [...item.querySelectorAll('mark')].map((mark) => mark.textContent)
      expect(marks.length).toBeGreaterThan(0)
      expect(marks.every((text) => text === '会')).toBe(true)
    }
    expect(items[2]).toHaveTextContent('会議の資料を作る')
  })

  it('キーワードを消すとハイライトも消える', async () => {
    const user = await setup()
    await user.type(searchBox(), '会')

    await user.clear(searchBox())

    expect(screen.getByRole('list').querySelector('mark')).toBeNull()
  })

  it('編集欄にはハイライトを持ち込まず、元の文字列を編集できる', async () => {
    const user = await setup()
    await user.type(searchBox(), '資料')
    const [item] = screen.getAllByRole('listitem')

    await user.click(within(item).getByRole('button', { name: '編集' }))

    expect(within(item).getByRole('textbox', { name: 'メモを編集' })).toHaveValue('会議の資料を作る')
  })

  it('編集中に検索条件を変えて一致しなくなっても、編集欄と書きかけの内容が残る', async () => {
    const user = await setup()
    const [item] = screen.getAllByRole('listitem')
    await user.click(within(item).getByRole('button', { name: '編集' }))
    await user.type(within(item).getByRole('textbox', { name: 'メモを編集' }), '（書きかけ）')

    await user.type(searchBox(), '牛乳')

    expect(screen.getByRole('textbox', { name: 'メモを編集' })).toHaveValue('会社のロゴ案（書きかけ）')
  })

  it('保存して一致しなくなったメモは、検索条件を変えるまで表示され続ける', async () => {
    const user = await setup()
    await user.type(searchBox(), '会')
    const [item] = screen.getAllByRole('listitem')

    await user.click(within(item).getByRole('button', { name: '編集' }))
    const editInput = within(item).getByRole('textbox', { name: 'メモを編集' })
    await user.clear(editInput)
    await user.type(editInput, 'ロゴ案{Enter}')

    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('ロゴ案')
    expect(screen.getAllByRole('listitem')).toHaveLength(3)

    await user.type(searchBox(), '議')

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByRole('listitem')).toHaveTextContent('会議の資料を作る')
  })

  it('検索中に追加したメモも、キーワードに一致すれば表示される', async () => {
    const user = await setup()
    await user.type(searchBox(), '牛乳')

    await addMemos(user, ['牛乳をもう一本'])

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})

describe('ローカルストレージへの保存', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 15, 9, 5, 3))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // ブラウザを閉じて開き直した状態を、アンマウント → 再描画で再現する
  function reopen(unmount) {
    unmount()
    render(<App />)
  }

  it('追加したメモは開き直してもカテゴリ・作成日時ごと残る', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    await addMemoWithCategory(user, '企画を考える', 'アイデア')

    reopen(unmount)

    const item = screen.getByRole('listitem')
    expect(item).toHaveTextContent('企画を考える')
    expect(item).toHaveTextContent('アイデア')
    expect(item).toHaveTextContent('2026/12/15 09:05:03')
  })

  it('編集した内容は開き直しても残る', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    const [item] = await addMemos(user, ['牛乳を買う'])
    await user.click(within(item).getByRole('button', { name: '編集' }))
    const editInput = within(item).getByRole('textbox', { name: 'メモを編集' })
    await user.clear(editInput)
    await user.type(editInput, '豆乳を買う{Enter}')

    reopen(unmount)

    expect(screen.getByRole('listitem')).toHaveTextContent('豆乳を買う')
  })

  it('削除したメモは開き直しても戻らない', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    const [second] = await addMemos(user, ['1つ目', '2つ目'])
    await user.click(within(second).getByRole('button', { name: '削除' }))

    reopen(unmount)

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('1つ目')
  })

  it('保存データが壊れていても空の一覧で起動し、操作するまで元データを上書きしない', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    localStorage.setItem('memo-app:memos', '{broken')

    render(<App />)

    expect(screen.getByText('メモはまだありません')).toBeInTheDocument()
    expect(localStorage.getItem('memo-app:memos')).toBe('{broken')
    vi.restoreAllMocks()
  })

  it('一部のメモが不正でも、操作後にバックアップから元データを取り出せる', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const raw = JSON.stringify([
      { id: 'a1', text: '残るメモ', category: 'work', createdAt: '2026-12-01T00:00:00.000Z' },
      { id: 'b2', text: '壊れたメモ', category: 'unknown', createdAt: '2026-12-01T00:00:00.000Z' },
    ])
    localStorage.setItem('memo-app:memos', raw)
    const user = userEvent.setup()
    render(<App />)

    await addMemos(user, ['新しいメモ'])

    expect(localStorage.getItem('memo-app:memos:backup')).toBe(raw)
    vi.restoreAllMocks()
  })

  it('開き直しても新しい順が保たれる', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    await addMemos(user, ['1つ目', '2つ目'])

    reopen(unmount)

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('2つ目')
    expect(items[1]).toHaveTextContent('1つ目')
  })
})

describe('保存失敗の通知', () => {
  // setItem の成否を切り替えられるフェイク
  function createSwitchableStorage() {
    const data = new Map()
    const storage = {
      shouldFail: false,
      getItem: (key) => (data.has(key) ? data.get(key) : null),
      setItem: (key, value) => {
        if (storage.shouldFail) throw new DOMException('quota exceeded', 'QuotaExceededError')
        data.set(key, String(value))
      },
    }
    return storage
  }

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('最初は警告が出ていない', () => {
    render(<App storage={createSwitchableStorage()} />)

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('保存に失敗すると警告が表示され、次に成功すると消える', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = createSwitchableStorage()
    const user = userEvent.setup()
    render(<App storage={storage} />)

    storage.shouldFail = true
    await addMemos(user, ['1つ目'])
    expect(screen.getByRole('alert')).toHaveTextContent('保存できませんでした')

    storage.shouldFail = false
    await addMemos(user, ['2つ目'])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('別のタブでの変更', () => {
  const storedMemo = (text) => ({
    id: text,
    text,
    category: 'work',
    createdAt: '2026-12-01T00:00:00.000Z',
  })

  // 別のタブが localStorage を書き換えたときに届く storage イベントを再現する
  function changeInOtherTab(memos) {
    const newValue = JSON.stringify(memos)
    localStorage.setItem('memo-app:memos', newValue)
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: 'memo-app:memos', newValue, storageArea: localStorage }),
      )
    })
    return newValue
  }

  it('別のタブで保存された内容に一覧が更新され、それを上書きし直さない', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addMemos(user, ['このタブのメモ'])

    const otherTabValue = changeInOtherTab([storedMemo('別タブのメモ'), storedMemo('このタブのメモ')])

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('別タブのメモ')
    expect(localStorage.getItem('memo-app:memos')).toBe(otherTabValue)
  })

  it('別のタブの変更を取り込んだあとの操作は、その内容を引き継いで保存する', async () => {
    const user = userEvent.setup()
    render(<App />)
    changeInOtherTab([storedMemo('別タブのメモ')])

    await addMemos(user, ['追加したメモ'])

    const saved = JSON.parse(localStorage.getItem('memo-app:memos')).map((memo) => memo.text)
    expect(saved).toEqual(['追加したメモ', '別タブのメモ'])
  })

  it('関係のないキーの変更では一覧を読み直さない', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addMemos(user, ['このタブのメモ'])

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'other-app', storageArea: localStorage }))
    })

    expect(screen.getByRole('listitem')).toHaveTextContent('このタブのメモ')
  })
})

describe('ストレージが使えない環境', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('起動でき、操作すると保存できない旨の警告が出る', async () => {
    const user = userEvent.setup()
    render(<App storage={null} />)

    await addMemos(user, ['メモ'])

    expect(screen.getByRole('listitem')).toHaveTextContent('メモ')
    expect(screen.getByRole('alert')).toHaveTextContent('保存できませんでした')
  })
})

describe('HTTP 配信など crypto.randomUUID が使えない環境', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('メモを追加できる', async () => {
    vi.stubGlobal('crypto', {})
    const user = userEvent.setup()
    render(<App />)

    await addMemos(user, ['1つ目', '2つ目'])

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})
