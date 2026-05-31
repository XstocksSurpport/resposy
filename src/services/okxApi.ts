import {
  OKX_INST_TYPE,
  OKX_PERIOD_90D,
  OKX_PERIOD_ALL,
  TRADER_UNIQUE_CODE,
} from '../constants'
import type {
  CopyConfig,
  CopyTradersData,
  CurrencyPreference,
  LeadTraderRank,
  LeadTraderStats,
  OkxResponse,
  SubPosition,
  WeeklyPnl,
} from '../types/okx'

const API_BASE = '/api/okx'
const MS_90D = 90 * 24 * 60 * 60 * 1000

async function okxGet<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const query = new URLSearchParams(params).toString()
  const url = `${API_BASE}${path}${query ? `?${query}` : ''}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`OKX 请求失败: ${res.status}`)
  const json = (await res.json()) as OkxResponse<T>
  if (json.code !== '0') throw new Error(json.msg || `OKX 错误码 ${json.code}`)
  return json.data
}

export async function fetchLeadProfile(uniqueCode: string): Promise<LeadTraderRank> {
  for (let page = 1; page <= 30; page++) {
    const data = await okxGet<
      { ranks: LeadTraderRank[]; totalPage: string }[]
    >('/copytrading/public-lead-traders', {
      instType: OKX_INST_TYPE,
      page: String(page),
    })
    const ranks = data[0]?.ranks ?? []
    const found = ranks.find((r) => r.uniqueCode === uniqueCode)
    if (found) return found
    const totalPage = parseInt(data[0]?.totalPage ?? '1', 10)
    if (page >= totalPage) break
  }
  throw new Error('未找到带单员资料')
}

export async function fetchLeadStats(
  uniqueCode: string,
  lastDays: string,
): Promise<LeadTraderStats> {
  const data = await okxGet<LeadTraderStats[]>('/copytrading/public-stats', {
    uniqueCode,
    lastDays,
    instType: OKX_INST_TYPE,
  })
  if (!data[0]) throw new Error('暂无业绩数据')
  return data[0]
}

export async function fetchCopyTraders(uniqueCode: string): Promise<CopyTradersData> {
  const data = await okxGet<CopyTradersData[]>('/copytrading/public-copy-traders', {
    uniqueCode,
    instType: OKX_INST_TYPE,
  })
  if (!data[0]) throw new Error('暂无跟单员数据')
  return data[0]
}

export async function fetchTradeHistory(uniqueCode: string): Promise<SubPosition[]> {
  return okxGet<SubPosition[]>('/copytrading/public-subpositions-history', {
    uniqueCode,
    instType: OKX_INST_TYPE,
    limit: '100',
  })
}

export async function fetchOpenPositions(uniqueCode: string): Promise<SubPosition[]> {
  return okxGet<SubPosition[]>('/copytrading/public-current-subpositions', {
    uniqueCode,
    instType: OKX_INST_TYPE,
    limit: '50',
  })
}

export async function fetchWeeklyPnl(uniqueCode: string): Promise<WeeklyPnl[]> {
  return okxGet<WeeklyPnl[]>('/copytrading/public-weekly-pnl', {
    uniqueCode,
    instType: OKX_INST_TYPE,
  })
}

export async function fetchCurrencyPrefs(uniqueCode: string): Promise<CurrencyPreference[]> {
  return okxGet<CurrencyPreference[]>('/copytrading/public-preference-currency', {
    uniqueCode,
    instType: OKX_INST_TYPE,
  })
}

export async function fetchCopyConfig(): Promise<CopyConfig> {
  const data = await okxGet<CopyConfig[]>('/copytrading/public-config', {
    instType: OKX_INST_TYPE,
  })
  if (!data[0]) throw new Error('暂无跟单配置')
  return data[0]
}

export function calcPlRatio(history: SubPosition[], withinMs = MS_90D): string {
  const cutoff = Date.now() - withinMs
  let totalWin = 0
  let totalLoss = 0
  let winCount = 0
  let lossCount = 0

  for (const item of history) {
    const closeTs = item.closeTime ? parseInt(item.closeTime, 10) : 0
    if (closeTs && closeTs < cutoff) continue

    const pnl = parseFloat(item.pnl)
    if (pnl > 0) {
      totalWin += pnl
      winCount++
    } else if (pnl < 0) {
      totalLoss += Math.abs(pnl)
      lossCount++
    }
  }

  if (winCount === 0 || lossCount === 0 || totalLoss === 0) return '-'
  const avgWin = totalWin / winCount
  const avgLoss = totalLoss / lossCount
  return `${(avgWin / avgLoss).toFixed(2)}:1`
}

export async function fetchAllTraderData(
  uniqueCode: string = TRADER_UNIQUE_CODE,
) {
  const [
    profile,
    statsAll,
    stats90d,
    copyTraders,
    tradeHistory,
    openPositions,
    weeklyPnl,
    currencyPrefs,
    copyConfig,
  ] = await Promise.all([
    fetchLeadProfile(uniqueCode),
    fetchLeadStats(uniqueCode, OKX_PERIOD_ALL),
    fetchLeadStats(uniqueCode, OKX_PERIOD_90D),
    fetchCopyTraders(uniqueCode),
    fetchTradeHistory(uniqueCode),
    fetchOpenPositions(uniqueCode),
    fetchWeeklyPnl(uniqueCode),
    fetchCurrencyPrefs(uniqueCode),
    fetchCopyConfig(),
  ])

  return {
    profile,
    statsAll,
    stats90d,
    copyTraders,
    tradeHistory,
    openPositions,
    weeklyPnl,
    currencyPrefs,
    copyConfig,
    plRatio90d: calcPlRatio(tradeHistory),
    updatedAt: Date.now(),
  }
}
