import { useEffect, useState } from 'react'
import { fetchForecastData, fetchForecastOptions } from '../services/forecastService'

const DEFAULT_OPTIONS = {
  date_range: {
    end: '2024-12-31',
    start: '2024-01-01',
  },
  items: [],
  provinces: [],
}

export function useForecastData(params = {}) {
  const {
    dimension = 'total',
    endDate = '2024-06-30',
    limit = 5,
    metric = 'predicted',
    selectedItem = '',
    selectedProvince = '',
    startDate = '2024-01-01',
    timeGrain = 'month',
  } = params
  const [state, setState] = useState({
    error: '',
    forecastData: null,
    forecastOptions: DEFAULT_OPTIONS,
    isLoading: true,
    isOptionsLoading: true,
  })

  useEffect(() => {
    let ignore = false

    async function loadOptions() {
      try {
        const options = await fetchForecastOptions()
        if (!ignore) {
          setState((prev) => ({
            ...prev,
            forecastOptions: options,
            isOptionsLoading: false,
          }))
        }
      } catch {
        if (!ignore) {
          setState((prev) => ({
            ...prev,
            error: 'Failed to load forecast filter options',
            isOptionsLoading: false,
          }))
        }
      }
    }

    loadOptions()
    return () => { ignore = true }
  }, [])

  useEffect(() => {
    let ignore = false

    async function loadForecast() {
      setState((prev) => ({ ...prev, error: '', isLoading: true }))
      try {
        const data = await fetchForecastData({
          dimension,
          endDate,
          limit,
          metric,
          selectedItem,
          selectedProvince,
          startDate,
          timeGrain,
        })
        if (!ignore) {
          setState((prev) => ({
            ...prev,
            error: '',
            forecastData: data,
            isLoading: false,
          }))
        }
      } catch {
        if (!ignore) {
          setState((prev) => ({
            ...prev,
            error: 'Failed to load forecast data',
            forecastData: null,
            isLoading: false,
          }))
        }
      }
    }

    loadForecast()
    return () => { ignore = true }
  }, [
    dimension,
    endDate,
    limit,
    metric,
    selectedItem,
    selectedProvince,
    startDate,
    timeGrain,
  ])

  return state
}
