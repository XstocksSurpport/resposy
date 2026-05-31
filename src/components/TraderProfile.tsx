import { useState } from 'react'
import { TRADER_ALIAS, TRADER_DISPLAY_NAME, TRADER_PROFIT_SHARE } from '../constants'
import type { TraderData } from '../types/okx'
import {
  formatLever,
  formatNum,
  formatPct,
  formatPnl,
  formatSubPos,
  formatTs,
  formatWeekTs,
  mgnModeLabel,
  pnlClass,
  sideLabel,
} from '../utils/format'

const TABS = ['概览', '合约交易', '业绩', '当前委托'] as const
type Tab = (typeof TABS)[number]

type Props = {
  data: TraderData | null
  loading: boolean
  error: string | null
  onRetry: () => void
}

export default function TraderProfile({ data, loading, error, onRetry }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('概览')

  if (loading && !data) {
    return (
      <div className="card card-metal">
        <div className="state-panel">正在从 OKX 加载带单员数据...</div>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="card card-metal">
        <div className="state-panel error">
          <p>{error}</p>
          <button type="button" className="retry-btn" onClick={onRetry}>
            重新加载
          </button>
        </div>
      </div>
    )
  }

  if (!data) return null

  const { profile, statsAll, stats90d, copyTraders, tradeHistory, openPositions, weeklyPnl, currencyPrefs } =
    data
  const fillPercent =
    (parseInt(profile.copyTraderNum, 10) / parseInt(profile.maxCopyTraderNum, 10)) * 100
  const topCopyTraders = copyTraders.copyTraders.slice(0, 5)
  const recentWeekly = weeklyPnl.slice(0, 11)

  return (
    <div>
      <div className="card card-metal">
        <div className="trader-hero">
          <div className="trader-bg" />
          <div className="trader-content">
            {profile.portLink ? (
              <img className="trader-avatar-img" src={profile.portLink} alt="" />
            ) : (
              <div className="trader-avatar">{TRADER_DISPLAY_NAME.charAt(0)}</div>
            )}
            <h1 className="trader-name">{TRADER_DISPLAY_NAME}</h1>
            <p className="trader-alias">{TRADER_ALIAS}</p>
            <div className="trader-meta">
              <div className="trader-meta-item">
                带单天数 <span>{profile.leadDays}</span>
              </div>
              <div className="trader-meta-item">
                90日收益率 <span>{formatPct(profile.pnlRatio)}</span>
              </div>
              <div className="trader-meta-item">
                分润比例 <span>{TRADER_PROFIT_SHARE}%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="tabs">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === '概览' && (
          <>
            <div className="card-header">
              <h2 className="card-title">带单员总览</h2>
              <span className="data-source">OKX 实时</span>
            </div>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-label">带单天数</div>
                <div className="stat-value">{profile.leadDays}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">带单资产 (USDT)</div>
                <div className="stat-value">{formatNum(statsAll.investAmt)}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">带单规模 AUM</div>
                <div className="stat-value">{formatNum(profile.aum)}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">当前跟单用户收益</div>
                <div className="stat-value green">{formatNum(statsAll.curCopyTraderPnl)}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">跟单人数</div>
                <div className="stat-value">
                  {profile.copyTraderNum}/{profile.maxCopyTraderNum}
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-label">累计跟单用户</div>
                <div className="stat-value">{formatNum(profile.accCopyTraderNum, 0)}</div>
              </div>
            </div>
            <div className="progress-bar-wrap">
              <div className="progress-label">
                <span>
                  近7日新增 {copyTraders.copyTraderNumChg} ({formatPct(copyTraders.copyTraderNumChgRatio)})
                </span>
                <span>
                  跟单员 {profile.copyTraderNum}/{profile.maxCopyTraderNum}
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${fillPercent}%` }} />
              </div>
            </div>

            <div className="card-header">
              <h2 className="card-title">币种偏好</h2>
              <span className="data-source">近30日</span>
            </div>
            <div className="prefs-list">
              {currencyPrefs.map((p) => (
                <div className="pref-row" key={p.ccy}>
                  <span className="pref-label">{p.ccy === 'Other' ? '其他' : p.ccy}</span>
                  <div className="pref-bar-wrap">
                    <div
                      className="pref-bar-fill"
                      style={{ width: `${parseFloat(p.ratio) * 100}%` }}
                    />
                  </div>
                  <span className="pref-value">{formatPct(p.ratio)}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === '合约交易' && (
          <div className="tab-panel">
            <div className="card-header">
              <h2 className="card-title">历史带单</h2>
              <span className="data-source">共 {tradeHistory.length} 条</span>
            </div>
            {tradeHistory.length === 0 ? (
              <div className="state-panel">暂无历史成交</div>
            ) : (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>合约</th>
                      <th>方向</th>
                      <th>模式</th>
                      <th>杠杆</th>
                      <th>开仓价</th>
                      <th>平仓价</th>
                      <th>平仓量</th>
                      <th>盈亏</th>
                      <th>收益率</th>
                      <th>开仓时间</th>
                      <th>平仓时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tradeHistory.map((t) => (
                      <tr key={t.subPosId}>
                        <td>{t.instId.replace('-SWAP', ' 永续')}</td>
                        <td className={t.posSide === 'long' ? 'side-long' : 'side-short'}>
                          {sideLabel(t.posSide)}
                        </td>
                        <td>{mgnModeLabel(t.mgnMode)}</td>
                        <td>{formatLever(t.lever)}</td>
                        <td>{formatNum(t.openAvgPx)}</td>
                        <td>{t.closeAvgPx ? formatNum(t.closeAvgPx) : '-'}</td>
                        <td>{formatSubPos(t.subPos, t.instId)}</td>
                        <td className={pnlClass(t.pnl)}>{formatPnl(t.pnl)}</td>
                        <td className={pnlClass(t.pnlRatio)}>{formatPct(t.pnlRatio)}</td>
                        <td className="text-muted">{formatTs(t.openTime)}</td>
                        <td className="text-muted">{t.closeTime ? formatTs(t.closeTime) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === '业绩' && (
          <div className="tab-panel">
            <div className="card-header">
              <h2 className="card-title">带单情况</h2>
              <span className="data-source">近90日</span>
            </div>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-label">90日收益率</div>
                <div className={`stat-value ${parseFloat(profile.pnlRatio) >= 0 ? 'green' : 'red'}`}>
                  {formatPct(profile.pnlRatio)}
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-label">盈利天数</div>
                <div className="stat-value green">{stats90d.profitDays}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">亏损天数</div>
                <div className="stat-value red">{stats90d.lossDays}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">胜率</div>
                <div className="stat-value green">{formatPct(stats90d.winRatio)}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">盈亏比</div>
                <div className="stat-value">{data.plRatio90d}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">平均仓位价值</div>
                <div className="stat-value">{formatNum(stats90d.avgSubPosNotional)}</div>
              </div>
            </div>
            <div className="card-header">
              <h2 className="card-title">收益额周表现</h2>
            </div>
            {recentWeekly.length === 0 ? (
              <div className="state-panel">暂无周度数据</div>
            ) : (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>周期</th>
                      <th>盈亏 (USDT)</th>
                      <th>收益率</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentWeekly.map((w) => (
                      <tr key={w.beginTs}>
                        <td>{formatWeekTs(w.beginTs)}</td>
                        <td className={pnlClass(w.pnl)}>{formatPnl(w.pnl)}</td>
                        <td className={pnlClass(w.pnlRatio)}>{formatPct(w.pnlRatio)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === '当前委托' && (
          <div className="tab-panel">
            <div className="card-header">
              <h2 className="card-title">当前带单</h2>
              <span className="data-source">共 {openPositions.length} 条</span>
            </div>
            {openPositions.length === 0 ? (
              <div className="state-panel">暂无当前带单</div>
            ) : (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>合约</th>
                      <th>方向</th>
                      <th>数量</th>
                      <th>开仓价</th>
                      <th>保证金</th>
                      <th>未实现盈亏</th>
                      <th>杠杆</th>
                    </tr>
                  </thead>
                  <tbody>
                    {openPositions.map((o) => (
                      <tr key={o.subPosId}>
                        <td>{o.instId}</td>
                        <td className={o.posSide === 'long' ? 'side-long' : 'side-short'}>
                          {sideLabel(o.posSide)}
                        </td>
                        <td>{o.subPos}</td>
                        <td>{formatNum(o.openAvgPx)}</td>
                        <td>{formatNum(o.margin)}</td>
                        <td className={pnlClass(o.pnl)}>{formatPnl(o.pnl)}</td>
                        <td>{formatLever(o.lever)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {activeTab === '概览' && (
        <div className="card section-gap">
          <div className="card-header">
            <h2 className="card-title">跟单员排行</h2>
          </div>
          <div className="copy-traders-list">
            {topCopyTraders.map((t, i) => (
              <div className="copy-trader-row" key={`${t.nickName}-${t.beginCopyTime}`}>
                <span className="copy-trader-rank">{i + 1}</span>
                <span className="copy-trader-name">{t.nickName || '匿名'}</span>
                <span className={`copy-trader-pnl ${pnlClass(t.pnl)}`}>{formatPnl(t.pnl)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="refresh-hint error">
          数据刷新失败: {error}
          <button type="button" className="link-btn" onClick={onRetry}>
            重试
          </button>
        </div>
      )}
    </div>
  )
}
