import { API_BASE_URL, AUTH_TOKEN_STORAGE_KEY } from '../constants/appConstants'

export async function fetchHistoricalData(startDate, endDate, province = null, product = null) {
  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)

  const body = {
    start_date: startDate,
    end_date: endDate,
    metrics: ['total_sales', 'sales_by_province', 'sales_by_location', 'top_items'],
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
  return normalizeHistoricalData(json, product, province) 
}

function normalizeHistoricalData(json, productFilter = null, provinceFilter = null) {
  const data = json.data

  if (!data || data.total_sales === undefined) {
    return { kpiCards: [], productSeries: [], provinceSeries: [] }
  }

  // Filter products on frontend
  let items = data.top_items || []
  if (productFilter) {
    items = items.filter(item => item.item === productFilter.toLowerCase())
  }

  const productSeries = items.map((item) => ({
    key: item.item,
    label: item.item.charAt(0).toUpperCase() + item.item.slice(1),
    value: item.total_sales,
    amount: `$${(item.total_sales / 1000).toFixed(1)}K`,
  }))

  const maxProduct = productSeries.length > 0
    ? Math.max(...productSeries.map((p) => p.value))
    : 1

  const productSeriesNormalized = productSeries.map((p) => ({
    ...p,
    value: Math.round((p.value / maxProduct) * 100),
  }))

  // Filter provinces on frontend
  let provinces = (data.sales_by_province || [])
    .filter((p) => p.province !== 'Unknown')

  if (provinceFilter) {
    provinces = provinces.filter(p => p.province === provinceFilter)
  }

  const provinceSeries = provinces
    .sort((a, b) => b.total_sales - a.total_sales)
    .map((p) => ({
      key: p.province,
      label: p.province,
      value: p.total_sales,
      amount: `$${(p.total_sales / 1000).toFixed(1)}K`,
      transactions: p.transactions,
    }))

  const maxProvince = provinceSeries.length > 0
    ? Math.max(...provinceSeries.map((p) => p.value))
    : 1

  const provinceSeriesNormalized = provinceSeries.map((p) => ({
    ...p,
    value: Math.round((p.value / maxProvince) * 100),
  }))

  // Calculate total revenue from filtered province if province selected
  const totalRevenue = provinceFilter
    ? (provinces[0]?.total_sales || 0)
    : (data.total_sales || 0)

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: `$${(totalRevenue / 1000).toFixed(1)}K`,
      change: 'Stable month to month',
      tone: 'green',
    },
    {
      label: 'Top Product',
      value: productSeries[0]?.label ?? 'N/A',
      change: productSeries[0]
        ? `$${(productSeries[0].value / 1000).toFixed(1)}K in revenue`
        : 'No data',
      tone: 'brown',
    },
    {
      label: 'Top Province',
      value: provinceSeries[0]?.label ?? 'N/A',
      change: provinceSeries[0]
        ? `$${(provinceSeries[0].value / 1000).toFixed(1)}K in revenue`
        : 'No data',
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