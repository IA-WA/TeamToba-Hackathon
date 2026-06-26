import { API_BASE_URL, AUTH_TOKEN_STORAGE_KEY } from '../constants/appConstants'

export async function fetchHistoricalData(startDate, endDate, province = null) {
  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)

  const body = {
    start_date: startDate,
    end_date: endDate,
    metrics: ['total_sales', 'sales_by_province', 'sales_by_location', 'top_items'],
  }

  // Add province filter if selected
  if (province) {
    body.branches = [province]
  }

  const response = await fetch(`${API_BASE_URL}/historicalAnalyticsView/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) throw new Error('Failed to fetch historical data')

  const json = await response.json()
  return normalizeHistoricalData(json)
}

function normalizeHistoricalData(json) {
  const data = json.data

  const productSeries = data.top_items.map((item) => ({
    key: item.item,
    label: item.item.charAt(0).toUpperCase() + item.item.slice(1),
    value: item.total_sales,
    amount: `$${(item.total_sales / 1000).toFixed(1)}K`,
  }))
  const maxProduct = Math.max(...productSeries.map((p) => p.value))
  const productSeriesNormalized = productSeries.map((p) => ({
    ...p,
    value: Math.round((p.value / maxProduct) * 100),
  }))

  const provinceSeries = data.sales_by_province
    .filter((p) => p.province !== 'Unknown')
    .sort((a, b) => b.total_sales - a.total_sales)
    .map((p) => ({
      key: p.province,
      label: p.province,
      value: p.total_sales,
      amount: `$${(p.total_sales / 1000).toFixed(1)}K`,
      transactions: p.transactions,
    }))
  const maxProvince = Math.max(...provinceSeries.map((p) => p.value))
  const provinceSeriesNormalized = provinceSeries.map((p) => ({
    ...p,
    value: Math.round((p.value / maxProvince) * 100),
  }))

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: `$${(data.total_sales / 1000).toFixed(1)}K`,
      change: 'Stable month to month',
      tone: 'green',
    },
    {
      label: 'Top Product',
      value: productSeries[0]?.label ?? 'N/A',
      change: `$${(productSeries[0]?.value / 1000).toFixed(1)}K in revenue`,
      tone: 'brown',
    },
    {
      label: 'Top Province',
      value: provinceSeries[0]?.label ?? 'N/A',
      change: `$${(provinceSeries[0]?.value / 1000).toFixed(1)}K in revenue`,
      tone: 'gold',
    },
    {
      label: 'In-store vs Takeaway',
      value: '64.7%',
      change: 'In-store dominates',
      tone: 'green',
    },
  ]

  return { kpiCards, productSeries: productSeriesNormalized, provinceSeries: provinceSeriesNormalized }
}