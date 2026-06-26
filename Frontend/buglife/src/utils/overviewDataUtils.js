import { fallbackRecommendations } from '../constants/mockDashboardData'
import { formatMonth } from './dateUtils'
import { formatCurrency, formatNumber } from './formatUtils'
import { titleCase } from './stringUtils'

export function normalizeOverviewData({
  monthlySummary,
  productSummary,
  recommendations,
  regionalSummary,
  summary,
  weekdaySummary,
}) {
  return {
    kpiCards: buildOverviewKpiCards(summary),
    monthlySeries: buildMonthlySeries(monthlySummary),
    productSeries: buildProductSeries(productSummary),
    recommendations: buildRecommendationCards(recommendations),
    regionalSeries: buildRegionalSeries(regionalSummary),
    weekdaySeries: buildWeekdaySeries(weekdaySummary),
  }
}

function buildOverviewKpiCards(summary) {
  return [
    {
      change: `Best month: ${formatMonth(summary.best_month)}`,
      label: 'Total revenue',
      tone: 'green',
      value: formatCurrency(summary.total_revenue),
    },
    {
      change: `${summary.num_products} products across ${summary.num_provinces} provinces`,
      label: 'Transactions',
      tone: 'gold',
      value: formatNumber(summary.total_transactions),
    },
    {
      change: `${formatCurrency(summary.top_product_revenue)} in revenue`,
      label: 'Top product',
      tone: 'brown',
      value: titleCase(summary.top_product),
    },
    {
      change: `Top province: ${summary.top_province}`,
      label: 'Avg. order value',
      tone: 'green',
      value: formatCurrency(summary.average_order_value),
    },
  ]
}

function buildMonthlySeries(monthlySummary) {
  return Object.entries(monthlySummary.revenue).map(([period, revenue]) => ({
    growth: monthlySummary.monthly_growth[period],
    label: formatMonth(period),
    period,
    revenue,
    transactions: monthlySummary.transactions[period],
  }))
}

function buildProductSeries(productSummary) {
  return entriesToSortedSeries(productSummary.revenue_by_product)
    .map((product) => ({
      ...product,
      share: productSummary.revenue_share_pct[product.key],
      transactions: productSummary.transactions_by_product[product.key],
    }))
    .slice(0, 8) 
}

function buildRegionalSeries(regionalSummary) {
  return entriesToSortedSeries(regionalSummary.revenue_by_province)
    .filter((province) => province.key !== 'Unknown') // add this line
    .map((province) => ({
      ...province,
      share: regionalSummary.revenue_share_pct[province.key],
      transactions: regionalSummary.transactions_by_province[province.key],
    }))
}

function buildWeekdaySeries(weekdaySummary) {
  return Object.entries(weekdaySummary.revenue).map(([weekday, revenue]) => ({
    avgOrder: weekdaySummary.avg_order[weekday],
    label: weekday.slice(0, 3),
    revenue,
    transactions: weekdaySummary.transactions[weekday],
  }))
}

function buildRecommendationCards(recommendations) {
  return recommendations?.slice(0, 3).map((recommendation) => ({
    body: recommendation.action,
    meta: `${recommendation.category} / ${recommendation.impact} impact`,
    title: recommendation.title,
  })) ?? fallbackRecommendations
}

function entriesToSortedSeries(valuesByKey) {
  return Object.entries(valuesByKey)
    .map(([key, value]) => ({
      key,
      label: titleCase(key),
      value,
    }))
    .sort((firstItem, secondItem) => secondItem.value - firstItem.value)
}
