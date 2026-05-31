import { useEffect, useRef, useState } from 'react'
import { EVM_CHAINS, SITE_NAME } from '../constants'
import {
  connectWallet,
  listenWalletChanges,
  shortenAddress,
  switchChain,
  type WalletState,
} from '../utils/wallet'

type Props = {
  wallet: WalletState | null
  onConnect: (wallet: WalletState) => void
  onDisconnect: () => void
  onChainChange: (wallet: WalletState) => void
}

export default function Header({ wallet, onConnect, onDisconnect, onChainChange }: Props) {
  const [showChains, setShowChains] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cleanup = listenWalletChanges(
      (accounts) => {
        if (accounts.length === 0) {
          onDisconnect()
        } else if (wallet) {
          connectWallet().then(onChainChange).catch(() => onDisconnect())
        }
      },
      () => {
        connectWallet().then(onChainChange).catch(() => onDisconnect())
      },
    )
    return cleanup
  }, [wallet, onDisconnect, onChainChange])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowChains(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleConnect = async () => {
    setConnecting(true)
    try {
      const state = await connectWallet()
      onConnect(state)
    } catch (err) {
      alert(err instanceof Error ? err.message : '连接失败')
    } finally {
      setConnecting(false)
    }
  }

  const handleSwitchChain = async (chainId: number) => {
    try {
      await switchChain(chainId)
      const state = await connectWallet()
      onChainChange(state)
      setShowChains(false)
    } catch (err) {
      alert(err instanceof Error ? err.message : '切换网络失败')
    }
  }

  return (
    <header className="header">
      <div className="header-logo">
        <div className="header-logo-icon">R</div>
        <span>{SITE_NAME}</span>
      </div>

      <div className="header-actions">
        {wallet && (
          <div className="chain-select-wrap" ref={dropdownRef}>
            <button
              type="button"
              className="chain-select-btn"
              onClick={() => setShowChains(!showChains)}
            >
              {wallet.chainName}
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
            </button>
            {showChains && (
              <div className="chain-dropdown">
                {EVM_CHAINS.map((chain) => (
                  <button
                    key={chain.chainId}
                    type="button"
                    className={`chain-option ${wallet.chainId === chain.chainId ? 'active' : ''}`}
                    onClick={() => handleSwitchChain(chain.chainId)}
                  >
                    {chain.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {wallet ? (
          <button type="button" className="wallet-btn connected" onClick={onDisconnect}>
            <span className="wallet-info">
              <span className="chain-badge">{wallet.chainName}</span>
              {shortenAddress(wallet.address)}
            </span>
          </button>
        ) : (
          <button
            type="button"
            className="wallet-btn"
            onClick={handleConnect}
            disabled={connecting}
          >
            {connecting ? '连接中...' : '连接钱包'}
          </button>
        )}
      </div>
    </header>
  )
}
