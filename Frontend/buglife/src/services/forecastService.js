import { API_BASE_URL, AUTH_TOKEN_STORAGE_KEY } from '../constants/appConstants'
import { formatCurrency } from '../utils/formatUtils'

const DEFAULT_SUMMARY = {
  actual_2023_total: 0,
  predicted_total: 0,
  projected_change: 0,
  projected_change_percent: 0,
}

const DIMENSION_LABELS = {
  item: 'Product',
  province: 'Province',
  total: 'Total',
}

const METRIC_LABELS = {
  actual_2023: '2023 actual',
  predicted: 'Predicted sales',
  projected_change: 'Change vs 2023',
  projected_change_percent: 'Growth',
}

const TIME_GRAIN_LABELS = {
  day: 'Daily',
  month: 'Monthly',
  quarter: 'Quarterly',
}

export async function fetchForecastOptions() {
  const response = await fetch(`${API_BASE_URL}/api/forecasts/options/`, {
    headers: getRequestHeaders(),
  })

  if (!response.ok) throw new Error('Failed to fetch forecast options')

  return response.json()
}

export async function fetchForecastData(params = {}) {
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

  const response = await fetch(`${API_BASE_URL}/api/forecasts/query/`, {
    body: JSON.stringify({
      date_range: {
        end: endDate,
        start: startDate,
      },
      dimension,
      filters: {
        items: dimension === 'item' && selectedItem ? [selectedItem] : [],
        provinces: dimension === 'province' && selectedProvince ? [selectedProvince] : [],
      },
      limit,
      metric,
      time_grain: timeGrain,
    }),
    headers: getRequestHeaders(),
    method: 'POST',
  })

  if (!response.ok) throw new Error('Failed to fetch forecast data')

  const json = await response.json()
  return normalizeForecastData(json, params)
}

function getRequestHeaders() {
  const headers = { 'Content-Type': 'application/json' }
  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)

  if (token) {
    headers.Authorization = `Token ${token}`
  }

  return headers
}

function normalizeForecastData(json, params) {
  const metadata = json.metadata ?? {}
  const summary = { ...DEFAULT_SUMMARY, ...(json.summary ?? {}) }
  const rows = json.data ?? []
  const dimension = metadata.dimension ?? params.dimension ?? 'total'
  const metric = metadata.metric ?? params.metric ?? 'predicted'
  const timeGrain = metadata.time_grain ?? params.timeGrain ?? 'month'
  const trendData = buildTrendData(rows, timeGrain)
  const rankedData = buildRankedData(rows, dimension, metric, timeGrain)
  const categoryChartData = dimension === 'total' ? [] : rankedData
  const topResult = rankedData[0]

  return {
    categoryChartData,
    changeData: trendData,
    dimensionLabel: DIMENSION_LABELS[dimension],
    kpiCards: buildKpiCards(summary, topResult, dimension, metric, timeGrain),
    metadata,
    metric,
    metricLabel: METRIC_LABELS[metric],
    rankedSeries: buildRankedSeries(rankedData, metric),
    summary,
    timeGrainLabel: TIME_GRAIN_LABELS[timeGrain],
    trendData,
  }
}

function buildTrendData(rows, timeGrain) {
  const totalsByPeriod = new Map()

  for (const row of rows) {
    const period = row.date
    const aggregate = getAggregate(totalsByPeriod, period, formatPeriodLabel(period, timeGrain))
    addForecastValues(aggregate, row)
  }

  return Array.from(totalsByPeriod.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map(addChangePercent)
}

function buildRankedData(rows, dimension, metric, timeGrain) {
  if (dimension === 'total') {
    return buildTrendData(rows, timeGrain)
      .sort((a, b) => getMetricValue(b, metric) - getMetricValue(a, metric))
  }

  const entityField = dimension === 'province' ? 'province' : 'item'
  const totalsByEntity = new Map()

  for (const row of rows) {
    const entity = row[entityField] ?? 'Unknown'
    const aggregate = getAggregate(totalsByEntity, entity, formatEntityLabel(entity, dimension))
    addForecastValues(aggregate, row)
  }

  return Array.from(totalsByEntity.values())
    .map(addChangePercent)
    .sort((a, b) => getMetricValue(b, metric) - getMetricValue(a, metric))
}

function buildRankedSeries(rankedData, metric) {
  const maxValue = Math.max(
    ...rankedData.map((item) => Math.abs(getMetricValue(item, metric))),
    0
  )

  return rankedData.map((item) => ({
    amount: formatMetricValue(getMetricValue(item, metric), metric),
    key: item.key,
    label: item.label,
    value: maxValue ? Math.round((Math.abs(getMetricValue(item, metric)) / maxValue) * 100) : 0,
  }))
}

function buildKpiCards(summary, topResult, dimension, metric, timeGrain) {
  return [
    {
      change: `${TIME_GRAIN_LABELS[timeGrain]} forecast view`,
      label: 'Projected Sales',
      tone: 'green',
      value: formatCurrency(summary.predicted_total),
    },
    {
      change: 'Same period last year',
      label: '2023 Baseline',
      tone: 'gold',
      value: formatCurrency(summary.actual_2023_total),
    },
    {
      change: `${formatSignedPercent(summary.projected_change_percent)} vs 2023`,
      label: 'Change vs 2023',
      tone: summary.projected_change >= 0 ? 'green' : 'brown',
      value: formatSignedCurrency(summary.projected_change),
    },
    {
      change: topResult
        ? `${formatMetricValue(getMetricValue(topResult, metric), metric)} ${METRIC_LABELS[metric].toLowerCase()}`
        : 'No forecast records',
      label: getTopResultLabel(dimension),
      tone: 'brown',
      value: topResult?.label ?? 'No data',
    },
  ]
}

function getAggregate(map, key, label) {
  if (!map.has(key)) {
    map.set(key, {
      actual_2023: 0,
      key,
      label,
      predicted: 0,
      projected_change: 0,
      projected_change_percent: 0,
    })
  }

  return map.get(key)
}

function addForecastValues(aggregate, row) {
  aggregate.predicted += Number(row.predicted) || 0
  aggregate.actual_2023 += Number(row.actual_2023) || 0
  aggregate.projected_change += Number(row.projected_change) || 0
}

function addChangePercent(item) {
  return {
    ...item,
    projected_change_percent: item.actual_2023
      ? (item.projected_change / item.actual_2023) * 100
      : 0,
  }
}

function getMetricValue(item, metric) {
  if (metric === 'actual_2023') return item.actual_2023
  if (metric === 'projected_change') return item.projected_change
  if (metric === 'projected_change_percent') return item.projected_change_percent

  return item.predicted
}

function getTopResultLabel(dimension) {
  if (dimension === 'item') return 'Top Product'
  if (dimension === 'province') return 'Top Province'

  return 'Peak Period'
}

function formatMetricValue(value, metric) {
  if (metric === 'projected_change_percent') return formatSignedPercent(value)
  if (metric === 'projected_change') return formatSignedCurrency(value)

  return formatCurrency(value)
}

function formatSignedCurrency(value) {
  if (value > 0) return `+${formatCurrency(value)}`

  return formatCurrency(value)
}

function formatSignedPercent(value) {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

function formatPeriodLabel(period, timeGrain) {
  const date = new Date(`${period}T00:00:00`)

  if (timeGrain === 'quarter') {
    return `Q${Math.floor(date.getMonth() / 3) + 1} ${date.getFullYear()}`
  }

  if (timeGrain === 'day') {
    return date.toLocaleDateString('en-CA', { day: 'numeric', month: 'short' })
  }

  return date.toLocaleDateString('en-CA', { month: 'short' })
}

function formatEntityLabel(value, dimension) {
  if (dimension === 'province') return value

  return value
    .split(' ')
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ')
}
