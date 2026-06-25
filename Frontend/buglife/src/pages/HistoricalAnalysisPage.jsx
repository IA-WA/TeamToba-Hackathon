import { ChartCard } from '../components/common/ChartCard'
import { KpiGrid } from '../components/common/KpiGrid'
import { BarList } from '../components/common/BarList'
import { MiniLineChart } from '../components/common/MiniLineChart'
import { ChartLoading } from '../components/common/ChartLoading'
import { FilterPanel } from '../components/dashboard/FilterPanel'
import { monthlyRevenuePreview } from '../constants/mockDashboardData'
import { HISTORICAL_ANALYSIS_TEXT } from '../constants/uiText'
import { useHistoricalData } from '../hooks/useHistoricalData'

export function HistoricalAnalysisPage() {
  const { error, isLoading, historicalData } = useHistoricalData()

  return (
    <div className="view-stack">
      <FilterPanel context="Historical analysis" />

      {error && <p className="data-error">{error}</p>}

      <KpiGrid items={historicalData?.kpiCards} />

      <section className="dashboard-grid">
        <ChartCard
          title={HISTORICAL_ANALYSIS_TEXT.REVENUE_TITLE}
          description={HISTORICAL_ANALYSIS_TEXT.REVENUE_DESCRIPTION}
          className="span-2"
        >
          <MiniLineChart data={monthlyRevenuePreview} />
        </ChartCard>

        <ChartCard
          title={HISTORICAL_ANALYSIS_TEXT.PRODUCT_TITLE}
          description={HISTORICAL_ANALYSIS_TEXT.PRODUCT_DESCRIPTION}
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <BarList data={historicalData?.productSeries ?? []} />
          )}
        </ChartCard>

        <ChartCard
          title={HISTORICAL_ANALYSIS_TEXT.REGION_TITLE}
          description={HISTORICAL_ANALYSIS_TEXT.REGION_DESCRIPTION}
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <BarList data={historicalData?.provinceSeries ?? []} />
          )}
        </ChartCard>
      </section>
    </div>
  )
}