import { API_BASE_URL } from '../constants/appConstants'
import { formatCurrency } from '../utils/formatUtils'
import { fetchJson } from './httpService'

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

export async function fetchForecastOptions() {
  return fetchJson(`${API_BASE_URL}/api/forecasts/options/`, {
    method: 'GET',
  })
}

export async function fetchForecastData(filters = DEFAULT_FILTERS) {
  const normalizedFilters = { ...DEFAULT_FILTERS, ...filters }
  const response = await fetchJson(`${API_BASE_URL}/api/forecasts/query/`, {
    body: JSON.stringify({
      date_range: {
        end: normalizedFilters.endDate,
        start: normalizedFilters.startDate,
      },
      dimension: normalizedFilters.dimension,
      filters: {
        items: normalizedFilters.items,
        provinces: normalizedFilters.provinces,
      },
      limit: normalizedFilters.limit,
      metric: normalizedFilters.metric,
      time_grain: normalizedFilters.timeGrain,
    }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  })

  return normalizeForecastData(response)
}

function normalizeForecastData(response) {
  const metric = response.metadata?.metric ?? 'predicted'
  const timeGrain = response.metadata?.time_grain ?? 'month'
  const summary = response.summary ?? {}
  const trendSeries = aggregateByDate(response.data ?? [], timeGrain)
  const forecastBars = normalizeBars(
    trendSeries.map(row => ({
      amount: formatMetricAmount(getMetricValue(row, metric), metric),
      label: row.label,
      rawValue: getMetricValue(row, metric),
      type: getMetricValue(row, metric) < 0 ? 'decline' : 'forecast',
    })),
  )
  const categoryRows = response.breakdown?.length
    ? response.breakdown
    : [{ ...summary, key: 'total', label: 'Selected period' }]
  const categorySeries = categoryRows.map(row => ({
    actual_2023: row.actual_2023 ?? 0,
    key: row.item ?? row.province ?? row.key ?? 'forecast',
    label: row.label ?? formatCategoryLabel(row.item ?? row.province ?? 'Forecast'),
    predicted: row.predicted ?? 0,
    projected_change: row.projected_change ?? 0,
    projected_change_percent: row.projected_change_percent ?? 0,
  }))
  const breakdownSeries = normalizeBarList(categorySeries.map(row => ({
    amount: formatMetricAmount(getMetricValue(row, metric), metric),
    key: row.key,
    label: row.label,
    rawValue: getMetricValue(row, metric),
  })))
  const comparisonSeries = normalizeBarList([
    {
      amount: formatMetricAmount(summary.predicted ?? 0, 'predicted'),
      key: 'predicted',
      label: 'Predicted sales',
      rawValue: summary.predicted ?? 0,
    },
    {
      amount: formatMetricAmount(summary.actual_2023 ?? 0, 'actual_2023'),
      key: 'actual_2023',
      label: '2023 actual',
      rawValue: summary.actual_2023 ?? 0,
    },
    {
      amount: formatMetricAmount(summary.projected_change ?? 0, 'projected_change'),
      key: 'projected_change',
      label: 'Change vs 2023',
      rawValue: summary.projected_change ?? 0,
    },
  ])

  return {
    breakdownSeries,
    categorySeries,
    changeSeries: trendSeries,
    comparisonSeries,
    forecastBars,
    metadata: response.metadata,
    summary: {
      actual2023: summary.actual_2023 ?? 0,
      actual2023Display: formatMetricAmount(summary.actual_2023 ?? 0, 'actual_2023'),
      predicted: summary.predicted ?? 0,
      predictedDisplay: formatMetricAmount(summary.predicted ?? 0, 'predicted'),
      projectedChange: summary.projected_change ?? 0,
      projectedChangeDisplay: formatMetricAmount(
        summary.projected_change ?? 0,
        'projected_change',
      ),
      projectedChangePercent: summary.projected_change_percent ?? 0,
      projectedChangePercentDisplay: formatMetricAmount(
        summary.projected_change_percent ?? 0,
        'projected_change_percent',
      ),
    },
    trendSeries,
  }
}

function aggregateByDate(rows, timeGrain) {
  const totalsByDate = {}

  for (const row of rows) {
    if (!row.date) continue

    totalsByDate[row.date] ??= {
      actual_2023: 0,
      predicted: 0,
      projected_change: 0,
    }
    totalsByDate[row.date].actual_2023 += row.actual_2023 ?? 0
    totalsByDate[row.date].predicted += row.predicted ?? 0
    totalsByDate[row.date].projected_change += row.projected_change ?? 0
  }

  return Object.entries(totalsByDate)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([date, row]) => ({
      date,
      key: date,
      label: formatPeriodLabel(date, timeGrain),
      ...row,
      projected_change_percent: getMetricValue(row, 'projected_change_percent'),
    }))
}

function normalizeBars(rows) {
  const maxValue = getMaxMagnitude(rows)

  return rows.map(row => ({
    ...row,
    value: Math.max(8, Math.round((Math.abs(row.rawValue) / maxValue) * 100)),
  }))
}

function normalizeBarList(rows) {
  const maxValue = getMaxMagnitude(rows)

  return rows.map(row => ({
    ...row,
    value: Math.max(4, Math.round((Math.abs(row.rawValue) / maxValue) * 100)),
  }))
}

function getMaxMagnitude(rows) {
  const values = rows.map(row => Math.abs(row.rawValue ?? 0))
  return Math.max(...values, 1)
}

function getMetricValue(row, metric) {
  if (metric === 'projected_change_percent') {
    if ('projected_change_percent' in row) return row.projected_change_percent ?? 0
    if (!row.actual_2023) return 0
    return (row.projected_change / row.actual_2023) * 100
  }

  return row[metric] ?? 0
}

function formatMetricAmount(value, metric) {
  if (metric === 'projected_change_percent') {
    const sign = value > 0 ? '+' : ''
    return `${sign}${value.toFixed(1)}%`
  }

  if (metric === 'projected_change' && value > 0) {
    return `+${formatCurrency(value)}`
  }

  return formatCurrency(value)
}

function formatPeriodLabel(date, timeGrain) {
  if (!date) return 'Forecast'

  const [year, month] = date.split('-')
  if (timeGrain === 'quarter') {
    const quarter = Math.floor((Number(month) - 1) / 3) + 1
    return `Q${quarter} ${year}`
  }

  if (timeGrain === 'day') {
    return `${month}/${date.slice(8, 10)}`
  }

  const dateValue = new Date(`${date}T00:00:00`)
  return dateValue.toLocaleString('en-CA', { month: 'short' })
}

function formatCategoryLabel(value) {
  if (!value) return 'Forecast'

  return value.charAt(0).toUpperCase() + value.slice(1)
}
