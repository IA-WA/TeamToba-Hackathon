import { useEffect, useState } from 'react'
import { OVERVIEW_TEXT } from '../constants/uiText'
import { fetchOverviewData } from '../services/overviewDataService'

export function useOverviewData() {
  const [overviewState, setOverviewState] = useState({
    error: '',
    isLoading: true,
    overviewData: null,
  })

  useEffect(() => {
    let shouldIgnoreResponse = false

    async function loadOverviewData() {
      try {
        const overviewData = await fetchOverviewData()

        if (!shouldIgnoreResponse) {
          setOverviewState({
            error: '',
            isLoading: false,
            overviewData,
          })
        }
      } catch {
        if (!shouldIgnoreResponse) {
          setOverviewState({
            error: OVERVIEW_TEXT.DATA_ERROR,
            isLoading: false,
            overviewData: null,
          })
        }
      }
    }

    loadOverviewData()

    return () => {
      shouldIgnoreResponse = true
    }
  }, [])

  return overviewState
}
