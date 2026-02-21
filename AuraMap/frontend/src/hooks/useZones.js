import { useState, useEffect, useCallback } from 'react'
import { fetchZones } from '../api/client'
import { mergeZoneData } from '../utils/zones'

export function useZones(refreshInterval = 30000) {
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updatedAt, setUpdatedAt] = useState(null)

  const load = useCallback(async () => {
    try {
      const { data } = await fetchZones()
      setZones(mergeZoneData(data.zones))
      setUpdatedAt(data.updatedAt)
      setError(null)
    } catch (err) {
      setError('Could not load zone data.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const id = setInterval(load, refreshInterval)
    return () => clearInterval(id)
  }, [load, refreshInterval])

  return { zones, loading, error, refresh: load, updatedAt }
}
