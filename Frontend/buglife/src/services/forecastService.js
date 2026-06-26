import { API_BASE_URL } from '../constants/appConstants'

export async function fetchForecastData(startDate = '2024-01-01', endDate = '2024-06-30') {
  const response = await fetch(`${API_BASE_URL}/MLForecastService/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      forecast_start_date: startDate,
      forecast_end_date: endDate,
      metrics: ['predicted_total_sales', 'predicted_sales_by_province', 'predicted_item_sales'],
    }),
  })

  if (!response.ok) throw new Error('Failed to fetch forecast data')

  const json = await response.json()
  return normalizeForecastData(json)
}

function normalizeForecastData(json) {
  const data = json.data

  // ── Total sales — aggregate by month ──────────────────────
  const totalByMonth = {}
  const actual2023ByMonth = {}

  for (const record of data.predicted_total_sales || []) {
    const month = record.date.slice(0, 7) // "2024-01"
    totalByMonth[month] = (totalByMonth[month] || 0) + record.predicted_total
    actual2023ByMonth[month] = (actual2023ByMonth[month] || 0) + record.expected_difference
  }

  const monthLabels = {
    '2024-01': 'Jan', '2024-02': 'Feb', '2024-03': 'Mar',
    '2024-04': 'Apr', '2024-05': 'May', '2024-06': 'Jun',
    '2024-07': 'Jul', '2024-08': 'Aug', '2024-09': 'Sep',
    '2024-10': 'Oct', '2024-11': 'Nov', '2024-12': 'Dec',
  }

  const months = Object.keys(totalByMonth).sort()
  const maxValue = Math.max(...Object.values(totalByMonth))

  // For ForecastBars component
  const forecastBars = months.map((month) => ({
    label: monthLabels[month] ?? month,
    value: Math.round((totalByMonth[month] / maxValue) * 100),
    type: 'forecast',
  }))

  // Total projected revenue
  const totalProjectedRevenue = Object.values(totalByMonth).reduce((a, b) => a + b, 0)

  // ── Items — aggregate by item ──────────────────────────────
  const itemTotals = {}
  for (const record of data.predicted_item_sales || []) {
    itemTotals[record.item] = (itemTotals[record.item] || 0) + record.predicted_total
  }

  const itemSeries = Object.entries(itemTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([item, total]) => ({
      key: item,
      label: item.charAt(0).toUpperCase() + item.slice(1),
      value: total,
      amount: `$${(total / 1000).toFixed(1)}K`,
    }))

  const maxItem = itemSeries.length > 0 ? Math.max(...itemSeries.map(i => i.value)) : 1
  const itemSeriesNormalized = itemSeries.map(i => ({
    ...i,
    value: Math.round((i.value / maxItem) * 100),
  }))

  // ── Provinces — aggregate by province ─────────────────────
  const provinceTotals = {}
  for (const record of data.predicted_sales_by_province || []) {
    if (record.province === 'Unknown') continue
    provinceTotals[record.province] = (provinceTotals[record.province] || 0) + record.predicted_total
  }

  const provinceSeries = Object.entries(provinceTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([province, total]) => ({
      key: province,
      label: province,
      value: total,
      amount: `$${(total / 1000).toFixed(1)}K`,
    }))

  const maxProvince = provinceSeries.length > 0 ? Math.max(...provinceSeries.map(p => p.value)) : 1
  const provinceSeriesNormalized = provinceSeries.map(p => ({
    ...p,
    value: Math.round((p.value / maxProvince) * 100),
  }))

  return {
    forecastBars,
    totalProjectedRevenue,
    itemSeries: itemSeriesNormalized,
    provinceSeries: provinceSeriesNormalized,
    monthlyTotals: totalByMonth,
  }
}