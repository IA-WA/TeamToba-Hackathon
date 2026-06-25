import { formatTooltipValue } from '../../utils/formatUtils'

export function OverviewTooltip({ active, label, payload }) {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((tooltipItem) => (
        <span key={tooltipItem.dataKey}>
          {tooltipItem.name}: {formatTooltipValue(tooltipItem.dataKey, tooltipItem.value)}
        </span>
      ))}
    </div>
  )
}
