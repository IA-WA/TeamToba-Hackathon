import { OVERVIEW_DATA_PATHS } from '../constants/appConstants'
import { normalizeOverviewData } from '../utils/overviewDataUtils'
import { fetchJson } from './httpService'

export async function fetchOverviewData() {
  const [
    summary,
    monthlySummary,
    productSummary,
    regionalSummary,
    weekdaySummary,
  ] = await Promise.all([
    fetchJson(OVERVIEW_DATA_PATHS.SUMMARY),
    fetchJson(OVERVIEW_DATA_PATHS.MONTHLY_SUMMARY),
    fetchJson(OVERVIEW_DATA_PATHS.PRODUCT_SUMMARY),
    fetchJson(OVERVIEW_DATA_PATHS.REGIONAL_SUMMARY),
    fetchJson(OVERVIEW_DATA_PATHS.WEEKDAY_SUMMARY),
  ])

  return normalizeOverviewData({
    monthlySummary,
    productSummary,
    regionalSummary,
    summary,
    weekdaySummary,
  })
}
