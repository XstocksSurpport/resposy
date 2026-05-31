export function formatNum(value: string | number, decimals = 2): string {
  const n = typeof value === 'string' ? parseFloat(value) : value
  if (Number.isNaN(n)) return '-'
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatPct(ratio: string | number, decimals = 2): string {
  const n = typeof ratio === 'string' ? parseFloat(ratio) : ratio
  if (Number.isNaN(n)) return '-'
  return `${(n * 100).toFixed(decimals)}%`
}

export function formatTs(ts: string): string {
  const n = parseInt(ts, 10)
  if (Number.isNaN(n)) return '-'
  return new Date(n).toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export function formatWeekTs(ts: string): string {
  const n = parseInt(ts, 10)
  if (Number.isNaN(n)) return '-'
  const d = new Date(n)
  const pad = (v: number) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function sideLabel(posSide: string): string {
  return posSide === 'long' ? '多' : posSide === 'short' ? '空' : posSide
}

export function pnlClass(pnl: string | number): string {
  const n = typeof pnl === 'string' ? parseFloat(pnl) : pnl
  if (n > 0) return 'pnl-pos'
  if (n < 0) return 'pnl-neg'
  return ''
}

export function formatPnl(pnl: string | number): string {
  const n = typeof pnl === 'string' ? parseFloat(pnl) : pnl
  if (Number.isNaN(n)) return '-'
  const prefix = n >= 0 ? '+' : ''
  return `${prefix}${formatNum(n)}`
}

export function formatLever(lever: string): string {
  const n = parseFloat(lever)
  if (Number.isNaN(n)) return lever
  return `${Math.round(n)}x`
}

export function mgnModeLabel(mode: string): string {
  return mode === 'isolated' ? '逐仓' : mode === 'cross' ? '全仓' : mode
}

export function formatSubPos(subPos: string, instId: string): string {
  const n = parseFloat(subPos)
  if (instId.startsWith('BTC')) return `${(n / 100).toFixed(0)} BTC`
  if (instId.startsWith('ETH')) return `${(n / 10).toFixed(1)} ETH`
  return subPos
}
