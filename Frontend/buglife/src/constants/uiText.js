export const LOGIN_TEXT = {
  AUTH_ERROR: 'Could not reach the backend login endpoint.',
  CREDENTIAL_ERROR: 'Login failed. Check your credentials and try again.',
  EYEBROW: 'Verified users only',
  FORM_NOTE:
    'Use a verified Django user. Local dev credentials come from DEV_SUPERUSER_USERNAME and DEV_SUPERUSER_PASSWORD.',
  IDENTIFIER_LABEL: 'Username or email',
  IDENTIFIER_PLACEHOLDER: 'admin',
  PASSWORD_LABEL: 'Password',
  PASSWORD_PLACEHOLDER: 'Enter password',
  PRODUCT_DESCRIPTION:
    'Sales forecasting and historical performance analytics for cafe operators.',
  SIGN_IN_BUTTON: 'Sign in',
  SIGNING_IN_BUTTON: 'Signing in...',
  TITLE: 'CanAI Cafe Intelligence',
}

export const DASHBOARD_TEXT = {
  BRAND_EYEBROW: 'CanAI Cafe',
  BRAND_MARK: 'CI',
  BRAND_NAME: 'Intelligence',
  SIGN_OUT_BUTTON: 'Sign out',
  TOKEN_AUTH_BODY: 'Login is handled by Django through dj-rest-auth.',
  TOKEN_AUTH_LABEL: 'Data access',
  TOKEN_AUTH_TITLE: 'Token authenticated',
}

export const OVERVIEW_TEXT = {
  CHART_LOADING: 'Loading analysis data...',
  DATA_ERROR: 'Overview data could not be loaded.',
  HERO_EYEBROW: 'Executive summary',
  HERO_TITLE: 'Executive Summary',
  RECOMMENDATION_EYEBROW: 'Business recommendations',
  RECOMMENDATION_TITLE: 'Actions from the exported analysis layer.',
  VIEW_FORECAST_BUTTON: 'View forecast',
}

export const OVERVIEW_CHART_TEXT = {
  PRODUCT_DESCRIPTION: 'Revenue leaders',
  PRODUCT_TITLE: 'Product performance',
  REGION_DESCRIPTION: 'Province revenue',
  REGION_TITLE: 'Regional performance',
  REVENUE_DESCRIPTION:
    'Monthly revenue and transaction volume from exported analysis JSON.',
  REVENUE_TITLE: 'Revenue over time',
  WEEKDAY_DESCRIPTION: 'Revenue drops sharply on weekends.',
  WEEKDAY_TITLE: 'Weekday demand',
}

export const FORECASTING_TEXT = {
  ASSUMPTIONS_DESCRIPTION: 'Make caveats visible during demos.',
  ASSUMPTIONS_TITLE: 'Forecast assumptions',
  FORECAST_DESCRIPTION:
    'Historical values are solid bars. Projected values use a softer treatment.',
  FORECAST_TITLE: 'Six-month demand forecast',
  PROJECTED_REVENUE_BODY:
    'Baseline forecast for January through June. Treat as directional until more than one year of history is available.',
  PROJECTED_REVENUE_LABEL: 'Projected revenue',
  PROJECTED_REVENUE_VALUE: '$41.2K',
}

export const HISTORICAL_ANALYSIS_TEXT = {
  PRODUCT_DESCRIPTION: 'Revenue share by item',
  PRODUCT_TITLE: 'Products',
  REGION_DESCRIPTION: 'Province contribution',
  REGION_TITLE: 'Regions',
  REVENUE_DESCRIPTION: 'Actual monthly revenue from cleaned transactions.',
  REVENUE_TITLE: 'Historical revenue trend',
}

export const AI_QUERY_TEXT = {
  GENERATED_CHART_DESCRIPTION: 'Mock response',
  GENERATED_CHART_TITLE: 'Generated chart preview',
  EYEBROW: 'Planned LLM workflow',
  INTERPRETED_LABEL: 'Interpreted request preview',
  INTERPRETED_FILTERS: 'Filters: item is coffee, day type is weekend, date range is 2023.',
  INTERPRETED_TITLE: 'Breakdown: revenue by province',
  PLACEHOLDER: 'Example: Show weekend coffee revenue by province',
  PROMPT_LABEL: 'Ask about sales, forecasts, products, or regions',
  TITLE: 'Ask for a dashboard in natural language.',
}

export const PROMPT_CHIPS = [
  'Show coffee revenue by province',
  'Compare weekday and weekend sales',
  'Forecast sandwich demand',
  'Find underperforming regions',
]

export const FILTER_TEXT = {
  DATE_RANGE: 'Date range',
  HEADER: 'Refine the dashboard',
  INCLUDE_UNKNOWN: 'Include unknown values',
  PRODUCT: 'Product',
  PROVINCE: 'Province',
}
