import { useEffect, useState } from 'react'
import { fetchHistoricalData } from '../services/historicalDataService'

export function useHistoricalData(startDate = '2023-01-01', endDate = '2023-12-31', province = null) {
  const [state, setState] = useState({
    error: '',
    isLoading: true,
    historicalData: null,
  })

  useEffect(() => {
    let ignore = false

    async function load() {
      setState(prev => ({ ...prev, isLoading: true, error: '' }))
      try {
        const data = await fetchHistoricalData(startDate, endDate, province)
        if (!ignore) setState({ error: '', isLoading: false, historicalData: data })
      } catch {
        if (!ignore) setState({ error: 'Failed to load historical data', isLoading: false, historicalData: null })
      }
    }

    load()
    return () => { ignore = true }
  }, [startDate, endDate, province])

  return state
}