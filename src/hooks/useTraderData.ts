import { useCallback, useEffect, useState } from 'react'
import { TRADER_UNIQUE_CODE } from '../constants'
import { fetchAllTraderData } from '../services/okxApi'
import type { TraderData } from '../types/okx'

const REFRESH_MS = 60_000

export function useTraderData() {
  const [data, setData] = useState<TraderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setError(null)
      const result = await fetchAllTraderData(TRADER_UNIQUE_CODE)
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : '数据加载失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const timer = setInterval(refresh, REFRESH_MS)
    return () => clearInterval(timer)
  }, [refresh])

  return { data, loading, error, refresh }
}
