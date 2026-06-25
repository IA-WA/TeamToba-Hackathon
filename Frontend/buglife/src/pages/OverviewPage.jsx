import { MonthlyRevenueChart } from '../components/charts/MonthlyRevenueChart'
import { ProductRevenueChart } from '../components/charts/ProductRevenueChart'
import { RegionalRevenueChart } from '../components/charts/RegionalRevenueChart'
import { WeekdayRevenueChart } from '../components/charts/WeekdayRevenueChart'
import { ChartCard } from '../components/common/ChartCard'
import { ChartLoading } from '../components/common/ChartLoading'
import { KpiGrid } from '../components/common/KpiGrid'
import {
  DASHBOARD_VIEW_IDS,
} from '../constants/appConstants'
import {
  fallbackKpiCards,
  fallbackRecommendations,
} from '../constants/mockDashboardData'
import { OVERVIEW_CHART_TEXT, OVERVIEW_TEXT } from '../constants/uiText'
import { useOverviewData } from '../hooks/useOverviewData'

export function OverviewPage({ onNavigateDashboard }) {
  const { error, isLoading, overviewData } = useOverviewData()
  const kpiCards = overviewData?.kpiCards ?? fallbackKpiCards

  return (
    <div className="view-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">{OVERVIEW_TEXT.HERO_EYEBROW}</p>
          <h2>{OVERVIEW_TEXT.HERO_TITLE}</h2>
        </div>
        <button
          type="button"
          onClick={() => onNavigateDashboard(DASHBOARD_VIEW_IDS.FORECASTING)}
        >
          {OVERVIEW_TEXT.VIEW_FORECAST_BUTTON}
        </button>
      </section>

      {error && <p className="data-error">{error}</p>}
      <KpiGrid items={kpiCards} />

      <section className="dashboard-grid">
        <ChartCard
          title={OVERVIEW_CHART_TEXT.REVENUE_TITLE}
          description={OVERVIEW_CHART_TEXT.REVENUE_DESCRIPTION}
          className="span-2"
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <MonthlyRevenueChart data={overviewData.monthlySeries} />
          )}
        </ChartCard>
        <ChartCard
          title={OVERVIEW_CHART_TEXT.WEEKDAY_TITLE}
          description={OVERVIEW_CHART_TEXT.WEEKDAY_DESCRIPTION}
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <WeekdayRevenueChart data={overviewData.weekdaySeries} />
          )}
        </ChartCard>
        <ChartCard
          title={OVERVIEW_CHART_TEXT.PRODUCT_TITLE}
          description={OVERVIEW_CHART_TEXT.PRODUCT_DESCRIPTION}
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <ProductRevenueChart data={overviewData.productSeries} />
          )}
        </ChartCard>
        <ChartCard
          title={OVERVIEW_CHART_TEXT.REGION_TITLE}
          description={OVERVIEW_CHART_TEXT.REGION_DESCRIPTION}
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <RegionalRevenueChart data={overviewData.regionalSeries} />
          )}
        </ChartCard>
      </section>

      <RecommendationsSection items={overviewData?.recommendations} />
    </div>
  )
}

function RecommendationsSection({ items = fallbackRecommendations }) {
  return (
    <section className="recommendations">
      <div className="section-heading">
        <p className="eyebrow">{OVERVIEW_TEXT.RECOMMENDATION_EYEBROW}</p>
        <h2>{OVERVIEW_TEXT.RECOMMENDATION_TITLE}</h2>
      </div>
      <div className="recommendation-grid">
        {items.map((recommendation) => (
          <article className="insight-card" key={recommendation.title}>
            <span className="card-meta">{recommendation.meta}</span>
            <h3>{recommendation.title}</h3>
            <p>{recommendation.body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
