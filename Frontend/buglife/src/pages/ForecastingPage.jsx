import { useState } from 'react'
import { BarList } from '../components/common/BarList'
import { ChartCard } from '../components/common/ChartCard'
import { ChartLoading } from '../components/common/ChartLoading'
import { KpiGrid } from '../components/common/KpiGrid'
import { ForecastCategoryBarChart } from '../components/forecast/ForecastCategoryBarChart'
import { ForecastChangeBarChart } from '../components/forecast/ForecastChangeBarChart'
import { ForecastRevenueLineChart } from '../components/forecast/ForecastRevenueLineChart'
import { useForecastData } from '../hooks/useForecastData'

const FORECAST_RANGES = {
  'q1-2024': { end: '2024-03-31', label: 'Q1 2024', start: '2024-01-01' },
  'q2-2024': { end: '2024-06-30', label: 'Q2 2024', start: '2024-04-01' },
  'q3-2024': { end: '2024-09-30', label: 'Q3 2024', start: '2024-07-01' },
  'q4-2024': { end: '2024-12-31', label: 'Q4 2024', start: '2024-10-01' },
  'h1-2024': { end: '2024-06-30', label: 'H1 2024', start: '2024-01-01' },
  'h2-2024': { end: '2024-12-31', label: 'H2 2024', start: '2024-07-01' },
  'full-2024': { end: '2024-12-31', label: 'Full Year 2024', start: '2024-01-01' },
}

const FORECAST_VIEWS = {
  item: 'Product',
  province: 'Province',
  total: 'Total',
}

const TIME_GRAINS = {
  day: 'Day',
  month: 'Month',
  quarter: 'Quarter',
}

const METRICS = {
  actual_2023: '2023 actual',
  predicted: 'Predicted sales',
  projected_change: 'Change vs 2023',
  projected_change_percent: 'Growth %',
}

const LIMIT_OPTIONS = [3, 5, 8, 10]

export function ForecastingPage() {
  const [rangeKey, setRangeKey] = useState('full-2024')
  const [dimension, setDimension] = useState('total')
  const [timeGrain, setTimeGrain] = useState('month')
  const [metric, setMetric] = useState('predicted')
  const [selectedItem, setSelectedItem] = useState('')
  const [selectedProvince, setSelectedProvince] = useState('')
  const [limit, setLimit] = useState(5)
  const selectedRange = FORECAST_RANGES[rangeKey]
  const { error, forecastData, forecastOptions, isLoading, isOptionsLoading } = useForecastData({
    dimension,
    endDate: selectedRange.end,
    limit,
    metric,
    selectedItem,
    selectedProvince,
    startDate: selectedRange.start,
    timeGrain,
  })
  const hasTrendData = (forecastData?.trendData?.length ?? 0) > 0
  const hasRankedData = (forecastData?.rankedSeries?.length ?? 0) > 0
  const hasCategoryData = dimension !== 'total' && (forecastData?.categoryChartData?.length ?? 0) > 0
  const changeDataKey = metric === 'projected_change_percent'
    ? 'projected_change_percent'
    : 'projected_change'
  const changeTitle = changeDataKey === 'projected_change_percent'
    ? 'Growth vs 2023'
    : 'Change vs 2023'

  function handleDimensionChange(event) {
    setDimension(event.target.value)
    setSelectedItem('')
    setSelectedProvince('')
  }

  return (
    <div className="view-stack">
      <section className="filter-panel" aria-label="Forecasting filters">
        <div>
          <p className="eyebrow">Forecasting filters</p>
        </div>
        <div className="filter-grid">
          <label>
            Date range
            <select value={rangeKey} onChange={(event) => setRangeKey(event.target.value)}>
              {Object.entries(FORECAST_RANGES).map(([key, range]) => (
                <option key={key} value={key}>{range.label}</option>
              ))}
            </select>
          </label>
          <label>
            Forecast view
            <select value={dimension} onChange={handleDimensionChange}>
              {Object.entries(FORECAST_VIEWS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            Time grain
            <select value={timeGrain} onChange={(event) => setTimeGrain(event.target.value)}>
              {Object.entries(TIME_GRAINS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            Metric
            <select value={metric} onChange={(event) => setMetric(event.target.value)}>
              {Object.entries(METRICS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          {dimension === 'item' && (
            <label>
              Product
              <select
                disabled={isOptionsLoading}
                value={selectedItem}
                onChange={(event) => setSelectedItem(event.target.value)}
              >
                <option value="">All products</option>
                {(forecastOptions.items ?? []).map((item) => (
                  <option key={item} value={item}>{formatFilterLabel(item)}</option>
                ))}
              </select>
            </label>
          )}
          {dimension === 'province' && (
            <label>
              Province
              <select
                disabled={isOptionsLoading}
                value={selectedProvince}
                onChange={(event) => setSelectedProvince(event.target.value)}
              >
                <option value="">All provinces</option>
                {(forecastOptions.provinces ?? []).map((province) => (
                  <option key={province} value={province}>{province}</option>
                ))}
              </select>
            </label>
          )}
          {dimension !== 'total' && (
            <label>
              Top N
              <select
                value={limit}
                onChange={(event) => setLimit(Number(event.target.value))}
              >
                {LIMIT_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      </section>

      {error && <p className="data-error">{error}</p>}
      {forecastData?.kpiCards?.length ? <KpiGrid items={forecastData.kpiCards} /> : null}

      <section className="dashboard-grid">
        <ChartCard
          title={`${FORECAST_VIEWS[dimension]} forecast trend`}
          description={`${selectedRange.label} ${TIME_GRAINS[timeGrain].toLowerCase()} forecast compared with 2023 actuals`}
          className="span-2"
        >
          {isLoading ? (
            <ChartLoading />
          ) : hasTrendData ? (
            <ForecastRevenueLineChart data={forecastData.trendData} />
          ) : (
            <p className="empty-state">No forecast data found for the selected filters.</p>
          )}
        </ChartCard>

        <ChartCard
          title={dimension === 'total' ? 'Peak forecast periods' : `${FORECAST_VIEWS[dimension]} ranking`}
          description={`${METRICS[metric]} for the selected forecast window`}
        >
          {isLoading ? (
            <ChartLoading />
          ) : hasRankedData ? (
            <BarList data={forecastData.rankedSeries} />
          ) : (
            <p className="empty-state">No ranked forecast data available.</p>
          )}
        </ChartCard>

        {dimension !== 'total' && (
          <ChartCard
            title={`2024 vs 2023 by ${FORECAST_VIEWS[dimension].toLowerCase()}`}
            description={`Top ${limit} forecasted ${FORECAST_VIEWS[dimension].toLowerCase()} values`}
            className="span-2"
          >
            {isLoading ? (
              <ChartLoading />
            ) : hasCategoryData ? (
              <ForecastCategoryBarChart data={forecastData.categoryChartData} />
            ) : (
              <p className="empty-state">No category forecast data available.</p>
            )}
          </ChartCard>
        )}

        <ChartCard
          title={changeTitle}
          description={`${selectedRange.label} variance from the matching 2023 baseline`}
          className={dimension === 'total' ? 'span-2' : ''}
        >
          {isLoading ? (
            <ChartLoading />
          ) : hasTrendData ? (
            <ForecastChangeBarChart
              data={forecastData.changeData}
              dataKey={changeDataKey}
              name={changeTitle}
            />
          ) : (
            <p className="empty-state">No variance data available.</p>
          )}
        </ChartCard>
      </section>
    </div>
  )
}

function formatFilterLabel(value) {
  return value
    .split(' ')
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ')
}
