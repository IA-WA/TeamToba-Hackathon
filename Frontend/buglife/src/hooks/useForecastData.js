import { useEffect, useState } from 'react'
import { fetchForecastData } from '../services/forecastService'

export function useForecastData(startDate = '2024-01-01', endDate = '2024-06-30') {
  const [state, setState] = useState({
    error: '',
    isLoading: true,
    forecastData: null,
  })

  useEffect(() => {
    let ignore = false

    async function load() {
      setState(prev => ({ ...prev, isLoading: true, error: '' }))
      try {
        const data = await fetchForecastData(startDate, endDate)
        if (!ignore) setState({ error: '', isLoading: false, forecastData: data })
      } catch {
        if (!ignore) setState({ error: 'Failed to load forecast data', isLoading: false, forecastData: null })
      }
    }

    load()
    return () => { ignore = true }
  }, [startDate, endDate])

  return state
}