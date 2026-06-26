import { useState } from 'react'
import { ChartCard } from '../components/common/ChartCard'
import { ForecastBars } from '../components/common/ForecastBars'
import { BarList } from '../components/common/BarList'
import { ChartLoading } from '../components/common/ChartLoading'
import { FORECASTING_TEXT } from '../constants/uiText'
import { useForecastData } from '../hooks/useForecastData'

const FORECAST_RANGES = {
  'h1-2024': { start: '2024-01-01', end: '2024-06-30', label: 'Jan–Jun 2024' },
  'h2-2024': { start: '2024-07-01', end: '2024-12-31', label: 'Jul–Dec 2024' },
  'full-2024': { start: '2024-01-01', end: '2024-12-31', label: 'Full Year 2024' },
  'q1-2024': { start: '2024-01-01', end: '2024-03-31', label: 'Q1 2024' },
  'q2-2024': { start: '2024-04-01', end: '2024-06-30', label: 'Q2 2024' },
  'q3-2024': { start: '2024-07-01', end: '2024-09-30', label: 'Q3 2024' },
  'q4-2024': { start: '2024-10-01', end: '2024-12-31', label: 'Q4 2024' },
}

export function ForecastingPage() {
  const [startDate, setStartDate] = useState('2024-01-01')
  const [endDate, setEndDate] = useState('2024-06-30')

  const { error, isLoading, forecastData } = useForecastData(startDate, endDate)

  function handleRangeChange(e) {
    const range = FORECAST_RANGES[e.target.value]
    if (range) {
      setStartDate(range.start)
      setEndDate(range.end)
    }
  }

  const projectedRevenue = forecastData?.totalProjectedRevenue
    ? `$${(forecastData.totalProjectedRevenue / 1000).toFixed(1)}K`
    : '$—'

  return (
    <div className="view-stack">

      {/* Filter */}
      <section className="filter-panel" aria-label="Forecasting filters">
        <div>
          <p className="eyebrow">Forecasting filters</p>
        </div>
        <div className="filter-grid">
          <label>
            Date range
            <select defaultValue="h1-2024" onChange={handleRangeChange}>
              <option value="h1-2024">Jan–Jun 2024</option>
              <option value="h2-2024">Jul–Dec 2024</option>
              <option value="full-2024">Full Year 2024</option>
              <option value="q1-2024">Q1 2024</option>
              <option value="q2-2024">Q2 2024</option>
              <option value="q3-2024">Q3 2024</option>
              <option value="q4-2024">Q4 2024</option>
            </select>
          </label>
        </div>
      </section>

      {error && <p className="data-error">{error}</p>}

      <section className="dashboard-grid">

        {/* Main forecast bar chart */}
        <ChartCard
          title={FORECASTING_TEXT.FORECAST_TITLE}
          description="Monthly predicted revenue from ML model"
          className="span-2"
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <ForecastBars data={forecastData?.forecastBars ?? []} />
          )}
        </ChartCard>

        {/* Projected revenue KPI */}
        <div className="insight-card featured">
          <p className="eyebrow">{FORECASTING_TEXT.PROJECTED_REVENUE_LABEL}</p>
          <strong>{projectedRevenue}</strong>
          <p>ML model prediction for selected period. Based on 2023 historical patterns.</p>
        </div>

        {/* Product forecast */}
        <ChartCard
          title="Predicted Product Revenue"
          description="Top items by forecasted sales"
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <BarList data={forecastData?.itemSeries ?? []} />
          )}
        </ChartCard>

        {/* Province forecast */}
        <ChartCard
          title="Predicted Regional Revenue"
          description="Forecast by province"
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <BarList data={forecastData?.provinceSeries ?? []} />
          )}
        </ChartCard>

        {/* Assumptions */}
        <ChartCard
          title={FORECASTING_TEXT.ASSUMPTIONS_TITLE}
          description={FORECASTING_TEXT.ASSUMPTIONS_DESCRIPTION}
        >
          <ul className="plain-list">
            <li>Uses cleaned 2023 historical transaction data as training baseline.</li>
            <li>Model captures weekly and seasonal patterns from past performance.</li>
            <li>Projected growth column shows expected change vs same period in 2023.</li>
            <li>Forecast should be treated as directional, not exact.</li>
          </ul>
        </ChartCard>

      </section>
    </div>
  )
}