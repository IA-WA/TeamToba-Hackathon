import { ChartCard } from '../components/common/ChartCard'
import { ForecastBars } from '../components/common/ForecastBars'
import { FilterPanel } from '../components/dashboard/FilterPanel'
import { forecastRevenuePreview } from '../constants/mockDashboardData'
import { FORECASTING_TEXT } from '../constants/uiText'

export function ForecastingPage() {
  return (
    <div className="view-stack">
      <FilterPanel context="Forecasting" />
      <section className="dashboard-grid">
        <ChartCard
          title={FORECASTING_TEXT.FORECAST_TITLE}
          description={FORECASTING_TEXT.FORECAST_DESCRIPTION}
          className="span-2"
        >
          <ForecastBars data={forecastRevenuePreview} />
        </ChartCard>
        <div className="insight-card featured">
          <p className="eyebrow">{FORECASTING_TEXT.PROJECTED_REVENUE_LABEL}</p>
          <strong>{FORECASTING_TEXT.PROJECTED_REVENUE_VALUE}</strong>
          <p>{FORECASTING_TEXT.PROJECTED_REVENUE_BODY}</p>
        </div>
        <ChartCard
          title={FORECASTING_TEXT.ASSUMPTIONS_TITLE}
          description={FORECASTING_TEXT.ASSUMPTIONS_DESCRIPTION}
        >
          <ul className="plain-list">
            <li>Uses cleaned historical transaction data.</li>
            <li>Forecast should not imply exact seasonal certainty.</li>
            <li>Future versions can compare model confidence bands.</li>
          </ul>
        </ChartCard>
      </section>
    </div>
  )
}
