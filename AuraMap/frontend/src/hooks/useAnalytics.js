import { useState, useEffect, useCallback } from 'react'
import { fetchAnalytics } from '../api/client'

export function useAnalytics(refreshInterval = 30000) {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const { data } = await fetchAnalytics()
      setAnalytics(data)
    } catch (err) {
      console.error('analytics error', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const id = setInterval(load, refreshInterval)
    return () => clearInterval(id)
  }, [load, refreshInterval])

  return { analytics, loading, refresh: load }
}
