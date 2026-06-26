import { useState } from 'react'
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
  const [startDate, setStartDate] = useState('2023-01-01')
  const [endDate, setEndDate] = useState('2023-12-31')
  const [province, setProvince] = useState(null)
  const [product, setProduct] = useState(null)

  const { error, isLoading, historicalData } = useHistoricalData(
    startDate, endDate, province, product
  )

  function handleFiltersChange(newFilters) {
    if (newFilters.startDate) setStartDate(newFilters.startDate)
    if (newFilters.endDate) setEndDate(newFilters.endDate)
    if ('province' in newFilters) setProvince(newFilters.province)
    if ('product' in newFilters) setProduct(newFilters.product)
  }

  return (
    <div className="view-stack">
      <FilterPanel context="Historical analysis" onFiltersChange={handleFiltersChange} />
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
          {isLoading ? <ChartLoading /> : <BarList data={historicalData?.productSeries ?? []} />}
        </ChartCard>
        <ChartCard
          title={HISTORICAL_ANALYSIS_TEXT.REGION_TITLE}
          description={HISTORICAL_ANALYSIS_TEXT.REGION_DESCRIPTION}
        >
          {isLoading ? <ChartLoading /> : <BarList data={historicalData?.provinceSeries ?? []} />}
        </ChartCard>
      </section>
    </div>
  )
}