import { useState } from 'react'
import CopyForm from './components/CopyForm'
import Header from './components/Header'
import TraderProfile from './components/TraderProfile'
import { useTraderData } from './hooks/useTraderData'
import type { WalletState } from './utils/wallet'
import './styles/app.css'

export default function App() {
  const [wallet, setWallet] = useState<WalletState | null>(null)
  const { data, loading, error, refresh } = useTraderData()

  return (
    <div className="app">
      <Header
        wallet={wallet}
        onConnect={setWallet}
        onDisconnect={() => setWallet(null)}
        onChainChange={setWallet}
      />

      <main className="main">
        <div className="page-grid">
          <TraderProfile
            data={data}
            loading={loading}
            error={error}
            onRetry={refresh}
          />
          <CopyForm wallet={wallet} traderData={data} />
        </div>
      </main>
    </div>
  )
}
