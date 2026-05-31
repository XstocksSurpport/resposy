import { useEffect, useState } from 'react'
import {
  COPY_MULTIPLIER_OPTIONS,
  MIN_COPY_AMOUNT,
  TRADER_DISPLAY_NAME,
} from '../constants'
import type { TraderData } from '../types/okx'
import { getUsdcBalance, payWithUsdc, type WalletState } from '../utils/wallet'

type Props = {
  wallet: WalletState | null
  traderData: TraderData | null
}

type Status = { type: 'idle' | 'pending' | 'success' | 'error'; message: string }

export default function CopyForm({ wallet, traderData }: Props) {
  const [amount, setAmount] = useState('')
  const [multiplier, setMultiplier] = useState<string>('1')
  const [takeProfit, setTakeProfit] = useState('')
  const [stopLoss, setStopLoss] = useState('')
  const [usdcBalance, setUsdcBalance] = useState('0')
  const [status, setStatus] = useState<Status>({ type: 'idle', message: '' })

  const traderName = traderData ? TRADER_DISPLAY_NAME : '-'

  useEffect(() => {
    if (!wallet) {
      setUsdcBalance('0')
      return
    }
    getUsdcBalance(wallet.address)
      .then(setUsdcBalance)
      .catch(() => setUsdcBalance('0'))
  }, [wallet])

  const parsedAmount = parseFloat(amount) || 0
  const parsedMultiplier = parseInt(multiplier, 10) || 1
  const effectiveAmount = parsedAmount * parsedMultiplier

  const isValid =
    wallet &&
    parsedAmount >= MIN_COPY_AMOUNT &&
    COPY_MULTIPLIER_OPTIONS.includes(parsedMultiplier as (typeof COPY_MULTIPLIER_OPTIONS)[number]) &&
    takeProfit !== '' &&
    stopLoss !== ''

  const handleSubmit = async () => {
    if (!isValid) return

    setStatus({ type: 'pending', message: '正在切换至 Arbitrum 并发起 USDC 支付...' })

    try {
      const txHash = await payWithUsdc(amount)
      setStatus({
        type: 'success',
        message: `跟单成功，交易哈希: ${txHash}`,
      })
      const balance = await getUsdcBalance(wallet!.address)
      setUsdcBalance(balance)
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : '支付失败',
      })
    }
  }

  return (
    <div className="copy-panel">
      <div className="card card-metal">
        <div className="card-body">
          <h2 className="copy-form-title">跟单设置</h2>
          <p className="copy-form-sub">跟随 {traderName} 合约策略</p>

          {!wallet ? (
            <div className="connect-hint">请先连接钱包以配置跟单参数</div>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label">
                  跟单金额 (USDC)
                  <span className="form-label-hint">
                    余额: {parseFloat(usdcBalance).toFixed(2)} USDC (Arb)
                  </span>
                </label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="USDC"
                  min={MIN_COPY_AMOUNT}
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">跟单倍数</label>
                <select
                  className="form-input form-select"
                  value={multiplier}
                  onChange={(e) => setMultiplier(e.target.value)}
                >
                  {COPY_MULTIPLIER_OPTIONS.map((m) => (
                    <option key={m} value={String(m)}>
                      {m}x
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">止盈 (%)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="例: 20"
                    min="1"
                    step="any"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">止损 (%)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="例: 10"
                    min="1"
                    step="any"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-summary">
                <div className="summary-row">
                  <span className="summary-label">带单员</span>
                  <span className="summary-value">{traderName}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">跟单倍数</span>
                  <span className="summary-value">{parsedMultiplier}x</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">有效跟单额</span>
                  <span className="summary-value">{effectiveAmount.toFixed(2)} USDC</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">止盈 / 止损</span>
                  <span className="summary-value">
                    {takeProfit || '-'}% / {stopLoss || '-'}%
                  </span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">支付网络</span>
                  <span className="summary-value">Arbitrum</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">支付金额</span>
                  <span className="summary-value">{parsedAmount.toFixed(2)} USDC</span>
                </div>
              </div>

              <button
                type="button"
                className="submit-btn"
                disabled={!isValid || status.type === 'pending' || !traderData}
                onClick={handleSubmit}
              >
                {status.type === 'pending' ? '支付中...' : '确认跟单并支付'}
              </button>

              {status.type !== 'idle' && (
                <div className={`status-msg ${status.type}`}>{status.message}</div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
