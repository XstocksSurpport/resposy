export type OkxResponse<T> = {
  code: string
  data: T
  msg: string
}

export type LeadTraderRank = {
  accCopyTraderNum: string
  aum: string
  ccy: string
  copyState: string
  copyTraderNum: string
  leadDays: string
  maxCopyTraderNum: string
  nickName: string
  pnl: string
  pnlRatio: string
  portLink: string
  uniqueCode: string
  winRatio: string
}

export type LeadTraderStats = {
  avgSubPosNotional: string
  ccy: string
  curCopyTraderPnl: string
  investAmt: string
  lossDays: string
  profitDays: string
  winRatio: string
}

export type CopyTraderEntry = {
  beginCopyTime: string
  nickName: string
  pnl: string
  portLink: string
}

export type CopyTradersData = {
  ccy: string
  copyTotalPnl: string
  copyTraderNumChg: string
  copyTraderNumChgRatio: string
  copyTraders: CopyTraderEntry[]
}

export type SubPosition = {
  ccy: string
  closeAvgPx?: string
  closeTime?: string
  instId: string
  instType: string
  lever: string
  margin: string
  mgnMode: string
  openAvgPx: string
  openTime: string
  pnl: string
  pnlRatio: string
  posSide: string
  subPos: string
  subPosId: string
  uniqueCode: string
}

export type WeeklyPnl = {
  beginTs: string
  pnl: string
  pnlRatio: string
}

export type CopyConfig = {
  maxCopyAmt: string
  minCopyAmt: string
  maxCopyRatio: string
  minCopyRatio: string
}

export type CurrencyPreference = {
  ccy: string
  ratio: string
}

export type TraderData = {
  profile: LeadTraderRank
  statsAll: LeadTraderStats
  stats90d: LeadTraderStats
  copyTraders: CopyTradersData
  tradeHistory: SubPosition[]
  openPositions: SubPosition[]
  weeklyPnl: WeeklyPnl[]
  currencyPrefs: CurrencyPreference[]
  copyConfig: CopyConfig
  plRatio90d: string
  updatedAt: number
}
