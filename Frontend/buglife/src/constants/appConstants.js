export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export const AUTH_TOKEN_STORAGE_KEY = 'canaiAuthToken'

export const DASHBOARD_VIEW_IDS = {
  AI_QUERY: 'ai',
  FORECASTING: 'forecasting',
  HISTORICAL_ANALYSIS: 'historical',
  OVERVIEW: 'overview',
}

export const NAVIGATION_ITEMS = [
  {
    eyebrow: 'Executive view',
    id: DASHBOARD_VIEW_IDS.OVERVIEW,
    label: 'Overview',
  },
  {
    eyebrow: 'Future demand',
    id: DASHBOARD_VIEW_IDS.FORECASTING,
    label: 'Forecasting',
  },
  {
    eyebrow: 'Past performance',
    id: DASHBOARD_VIEW_IDS.HISTORICAL_ANALYSIS,
    label: 'Historical Analysis',
  },
  {
    eyebrow: 'Natural language',
    id: DASHBOARD_VIEW_IDS.AI_QUERY,
    label: 'AI Query',
  },
]

export const CHART_COLORS = ['#2f5d45', '#7b4a2d', '#c9953d', '#627d4d', '#b85f45']

export const OVERVIEW_DATA_PATHS = {
  MONTHLY_SUMMARY: '/data/Monthly_Summary.json',
  PRODUCT_SUMMARY: '/data/by_products.json',
  RECOMMENDATIONS: '/data/recommendations.json',
  REGIONAL_SUMMARY: '/data/Regional_Summary.json',
  SUMMARY: '/data/Summary.json',
  WEEKDAY_SUMMARY: '/data/by_days_of_Week.json',
}
