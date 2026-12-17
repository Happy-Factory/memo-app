// crypto.randomUUID は HTTPS / localhost（安全なコンテキスト）でしか使えない。
// 社内で HTTP 配信されてもメモを追加できるよう、使えないときは時刻と乱数から作る
export function createId(cryptoApi = globalThis.crypto) {
  if (typeof cryptoApi?.randomUUID === 'function') {
    return cryptoApi.randomUUID()
  }
  const time = Date.now().toString(36)
  const random = Math.random().toString(36).slice(2, 12)
  return `${time}-${random}`
}
