import { formatCurrency } from '../../utils/formatUtils'

export function ForecastTooltip({ active, label, payload }) {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((tooltipItem) => (
        <span key={tooltipItem.dataKey}>
          {tooltipItem.name}: {formatForecastValue(tooltipItem.value, tooltipItem.dataKey)}
        </span>
      ))}
    </div>
  )
}

function formatForecastValue(value, dataKey) {
  const numericValue = Number(value) || 0

  if (dataKey === 'projected_change_percent') {
    const sign = numericValue > 0 ? '+' : ''
    return `${sign}${numericValue.toFixed(1)}%`
  }

  if (dataKey === 'projected_change' && numericValue > 0) {
    return `+${formatCurrency(numericValue)}`
  }

  return formatCurrency(numericValue)
}
