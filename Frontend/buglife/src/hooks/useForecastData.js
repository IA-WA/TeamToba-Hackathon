import { useEffect, useState } from 'react'
import {
  fetchForecastData,
  fetchForecastOptions,
} from '../services/forecastService'

const DEFAULT_FILTERS = {
  dimension: 'total',
  endDate: '2024-06-30',
  items: [],
  limit: 5,
  metric: 'predicted',
  provinces: [],
  startDate: '2024-01-01',
  timeGrain: 'month',
}

export function useForecastData(filters = DEFAULT_FILTERS) {
  const normalizedFilters = { ...DEFAULT_FILTERS, ...filters }
  const dimension = normalizedFilters.dimension
  const endDate = normalizedFilters.endDate
  const itemFilterKey = normalizedFilters.items.join('|')
  const limit = normalizedFilters.limit
  const metric = normalizedFilters.metric
  const provinceFilterKey = normalizedFilters.provinces.join('|')
  const startDate = normalizedFilters.startDate
  const timeGrain = normalizedFilters.timeGrain
  const [state, setState] = useState({
    error: '',
    forecastData: null,
    forecastOptions: {
      date_range: { end: '2024-12-31', start: '2024-01-01' },
      items: [],
      provinces: [],
    },
    isLoading: true,
  })

  useEffect(() => {
    let ignore = false

    async function load() {
      setState(prev => ({ ...prev, error: '', isLoading: true }))
      try {
        const requestFilters = {
          dimension,
          endDate,
          items: itemFilterKey ? itemFilterKey.split('|') : [],
          limit,
          metric,
          provinces: provinceFilterKey ? provinceFilterKey.split('|') : [],
          startDate,
          timeGrain,
        }
        const [forecastOptions, forecastData] = await Promise.all([
          fetchForecastOptions(),
          fetchForecastData(requestFilters),
        ])
        if (!ignore) {
          setState({
            error: '',
            forecastData,
            forecastOptions,
            isLoading: false,
          })
        }
      } catch {
        if (!ignore) {
          setState(prev => ({
            ...prev,
            error: 'Failed to load forecast data',
            forecastData: null,
            isLoading: false,
          }))
        }
      }
    }

    load()
    return () => { ignore = true }
  }, [
    dimension,
    endDate,
    itemFilterKey,
    limit,
    metric,
    provinceFilterKey,
    startDate,
    timeGrain,
  ])

  return state
}
