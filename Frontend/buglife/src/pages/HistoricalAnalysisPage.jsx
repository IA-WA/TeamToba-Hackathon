import { useState } from 'react'
import { ChartCard } from '../components/common/ChartCard'
import { KpiGrid } from '../components/common/KpiGrid'
import { ChartLoading } from '../components/common/ChartLoading'
import { FilterPanel } from '../components/dashboard/FilterPanel'
import { MonthlyRevenueChart } from '../components/charts/MonthlyRevenueChart'
import { ProductRevenueChart } from '../components/charts/ProductRevenueChart'
import { RegionalRevenueChart } from '../components/charts/RegionalRevenueChart'
import { HISTORICAL_ANALYSIS_TEXT } from '../constants/uiText'
import { useHistoricalData } from '../hooks/useHistoricalData'
import { useOverviewData } from '../hooks/useOverviewData'

export function HistoricalAnalysisPage() {
  const [startDate, setStartDate] = useState('2023-01-01')
  const [endDate, setEndDate] = useState('2023-12-31')
  const [province, setProvince] = useState(null)
  const [product, setProduct] = useState(null)

  const { error, isLoading, historicalData } = useHistoricalData(
    startDate, endDate, province, product
  )

  // Use overview data for the monthly revenue chart
  // since it already has the correctly formatted monthly series
  const { overviewData } = useOverviewData()

  function handleFiltersChange(newFilters) {
    if (newFilters.startDate) setStartDate(newFilters.startDate)
    if (newFilters.endDate) setEndDate(newFilters.endDate)
    if ('province' in newFilters) setProvince(newFilters.province)
    if ('product' in newFilters) setProduct(newFilters.product)
  }

  // Build product series for Ahmed's ProductRevenueChart
  const productChartData = (historicalData?.productSeries ?? []).map(p => ({
    key: p.key,
    label: p.label,
    value: p.value,
    share: p.share,
    transactions: p.transactions,
  }))

  // Build regional series for Ahmed's RegionalRevenueChart
  const regionalChartData = (historicalData?.provinceSeries ?? []).map(p => ({
    key: p.key,
    label: p.label,
    value: p.value,
    share: p.share,
    transactions: p.transactions,
  }))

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
          {isLoading || !overviewData ? (
            <ChartLoading />
          ) : (
            <MonthlyRevenueChart data={overviewData.monthlySeries} />
          )}
        </ChartCard>
        <ChartCard
          title={HISTORICAL_ANALYSIS_TEXT.PRODUCT_TITLE}
          description={HISTORICAL_ANALYSIS_TEXT.PRODUCT_DESCRIPTION}
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <ProductRevenueChart data={productChartData} />
          )}
        </ChartCard>
        <ChartCard
          title={HISTORICAL_ANALYSIS_TEXT.REGION_TITLE}
          description={HISTORICAL_ANALYSIS_TEXT.REGION_DESCRIPTION}
        >
          {isLoading ? (
            <ChartLoading />
          ) : (
            <RegionalRevenueChart data={regionalChartData} />
          )}
        </ChartCard>
      </section>
    </div>
  )
}