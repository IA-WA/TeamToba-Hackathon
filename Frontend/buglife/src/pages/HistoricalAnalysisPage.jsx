import { ChartCard } from '../components/common/ChartCard'
import { KpiGrid } from '../components/common/KpiGrid'
import { BarList } from '../components/common/BarList'
import { MiniLineChart } from '../components/common/MiniLineChart'
import { FilterPanel } from '../components/dashboard/FilterPanel'
import {
  monthlyRevenuePreview,
  productRevenuePreview,
  provinceRevenuePreview,
} from '../constants/mockDashboardData'
import { HISTORICAL_ANALYSIS_TEXT } from '../constants/uiText'

export function HistoricalAnalysisPage() {
  return (
    <div className="view-stack">
      <FilterPanel context="Historical analysis" />
      <KpiGrid />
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
          <BarList data={productRevenuePreview} />
        </ChartCard>
        <ChartCard
          title={HISTORICAL_ANALYSIS_TEXT.REGION_TITLE}
          description={HISTORICAL_ANALYSIS_TEXT.REGION_DESCRIPTION}
        >
          <BarList data={provinceRevenuePreview} />
        </ChartCard>
      </section>
    </div>
  )
}
