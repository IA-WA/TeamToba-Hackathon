import { ChartCard } from '../components/common/ChartCard'
import { ChartLoading } from '../components/common/ChartLoading'
import { ForecastCategoryBarChart } from '../components/forecast/ForecastCategoryBarChart'
import { ForecastChangeBarChart } from '../components/forecast/ForecastChangeBarChart'
import { ForecastRevenueLineChart } from '../components/forecast/ForecastRevenueLineChart'
import { FORECASTING_TEXT } from '../constants/uiText'
import { useForecastData } from '../hooks/useForecastData'

const FORECAST_RANGES = {
  'h1-2024': { end: '2024-06-30', label: 'Jan-Jun 2024', start: '2024-01-01' },
  'h2-2024': { end: '2024-12-31', label: 'Jul-Dec 2024', start: '2024-07-01' },
  'full-2024': { end: '2024-12-31', label: 'Full Year 2024', start: '2024-01-01' },
  'q1-2024': { end: '2024-03-31', label: 'Q1 2024', start: '2024-01-01' },
  'q2-2024': { end: '2024-06-30', label: 'Q2 2024', start: '2024-04-01' },
  'q3-2024': { end: '2024-09-30', label: 'Q3 2024', start: '2024-07-01' },
  'q4-2024': { end: '2024-12-31', label: 'Q4 2024', start: '2024-10-01' },
}

const FORECAST_DIMENSIONS = {
  item: {
    breakdownDescription: 'Top products by the selected forecast metric',
    breakdownTitle: 'Product Forecast Ranking',
    label: 'Product',
    trendDescription: 'Selected product demand over time',
  },
  province: {
    breakdownDescription: 'Top provinces by the selected forecast metric',
    breakdownTitle: 'Regional Forecast Ranking',
    label: 'Province',
    trendDescription: 'Selected regional demand over time',
  },
  total: {
    breakdownDescription: 'Forecast totals compared with the 2023 baseline',
    breakdownTitle: 'Selected Period Comparison',
    label: 'Total',
    trendDescription: 'Chain-wide demand over time',
  },
}

const FORECAST_METRICS = {
  actual_2023: '2023 actual',
  predicted: 'Predicted sales',
  projected_change: 'Change vs 2023',
  projected_change_percent: 'Growth %',
}

const TIME_GRAINS = {
  day: 'Day',
  month: 'Month',
  quarter: 'Quarter',
}

export function ForecastingPage() {
  const [rangeKey, setRangeKey] = useState('h1-2024')
  const [dimension, setDimension] = useState('total')
  const [timeGrain, setTimeGrain] = useState('month')
  const [metric, setMetric] = useState('predicted')
  const [selectedItem, setSelectedItem] = useState('')
  const [selectedProvince, setSelectedProvince] = useState('')
  const [limit, setLimit] = useState(5)

  const selectedRange = FORECAST_RANGES[rangeKey]
  const { error, forecastData, forecastOptions, isLoading } = useForecastData({
    dimension,
    endDate: selectedRange.end,
    items: selectedItem ? [selectedItem] : [],
    limit,
    metric,
    provinces: selectedProvince ? [selectedProvince] : [],
    startDate: selectedRange.start,
    timeGrain,
  })

  function handleDimensionChange(e) {
    setDimension(e.target.value)
    setSelectedItem('')
    setSelectedProvince('')
  }

  const dimensionContent = FORECAST_DIMENSIONS[dimension]
  const comparisonDescription = dimension === 'total'
    ? 'Selected forecast period compared with the 2023 baseline'
    : `${dimensionContent.breakdownDescription}. Ranked by ${FORECAST_METRICS[metric].toLowerCase()}.`

  return (
    <div className="view-stack">
      <section className="filter-panel" aria-label="Forecasting filters">
        <div>
          <p className="eyebrow">Forecasting filters</p>
        </div>
        <div className="filter-grid forecast-filter-grid">
          <label>
            Date range
            <select value={rangeKey} onChange={e => setRangeKey(e.target.value)}>
              {Object.entries(FORECAST_RANGES).map(([key, range]) => (
                <option key={key} value={key}>{range.label}</option>
              ))}
            </select>
          </label>
          <label>
            View
            <select value={dimension} onChange={handleDimensionChange}>
              {Object.entries(FORECAST_DIMENSIONS).map(([key, item]) => (
                <option key={key} value={key}>{item.label}</option>
              ))}
            </select>
          </label>
          <label>
            Rank by
            <select value={metric} onChange={e => setMetric(e.target.value)}>
              {Object.entries(FORECAST_METRICS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            Time grain
            <select value={timeGrain} onChange={e => setTimeGrain(e.target.value)}>
              {Object.entries(TIME_GRAINS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          {dimension === 'item' && (
            <label>
              Product
              <select value={selectedItem} onChange={e => setSelectedItem(e.target.value)}>
                <option value="">All products</option>
                {forecastOptions.items.map(item => (
                  <option key={item} value={item}>{formatSelectLabel(item)}</option>
                ))}
              </select>
            </label>
          )}
          {dimension === 'province' && (
            <label>
              Province
              <select
                value={selectedProvince}
                onChange={e => setSelectedProvince(e.target.value)}
              >
                <option value="">All provinces</option>
                {forecastOptions.provinces.map(province => (
                  <option key={province} value={province}>{province}</option>
                ))}
              </select>
            </label>
          )}
          {dimension !== 'total' && (
            <label>
              Top results
              <select value={limit} onChange={e => setLimit(Number(e.target.value))}>
                <option value={3}>Top 3</option>
                <option value={5}>Top 5</option>
                <option value={8}>Top 8</option>
              </select>
            </label>
          )}
        </div>
      </section>

      {error && <p className="data-error">{error}</p>}

      <section className="dashboard-grid">
        <ChartCard
          className="span-2"
          description={`${dimensionContent.trendDescription}. Forecast is compared with the 2023 actual baseline.`}
          title="Forecast Trend"
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <ForecastRevenueLineChart data={forecastData?.trendSeries ?? []} />
          )}
        </ChartCard>

        <div className="insight-card featured">
          <p className="eyebrow">{FORECASTING_TEXT.PROJECTED_REVENUE_LABEL}</p>
          <strong>{forecastData?.summary.predictedDisplay ?? '$--'}</strong>
          <p>{selectedRange.label} ML prediction based on cleaned 2023 sales patterns.</p>
        </div>

        <ChartCard
          className="span-2"
          description={`Projected change by ${TIME_GRAINS[timeGrain].toLowerCase()} for the selected forecast scope.`}
          title="Difference vs 2023"
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <ForecastChangeBarChart data={forecastData?.changeSeries ?? []} />
          )}
        </ChartCard>

        <div className="insight-card">
          <p className="eyebrow">Change vs 2023</p>
          <strong>{forecastData?.summary.projectedChangeDisplay ?? '$--'}</strong>
          <p>{forecastData?.summary.projectedChangePercentDisplay ?? '--'} projected variance for the selected forecast.</p>
        </div>

        <ChartCard
          className="span-3"
          description={comparisonDescription}
          title={dimensionContent.breakdownTitle}
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <ForecastCategoryBarChart data={forecastData?.categorySeries ?? []} />
          )}
        </ChartCard>
      </section>
    </div>
  )
}

function formatSelectLabel(value) {
  if (!value) return ''

  return value.charAt(0).toUpperCase() + value.slice(1)
}
