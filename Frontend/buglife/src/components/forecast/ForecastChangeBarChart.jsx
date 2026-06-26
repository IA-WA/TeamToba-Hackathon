import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrencyTick } from '../../utils/formatUtils'
import { ForecastTooltip } from './ForecastTooltip'

export function ForecastChangeBarChart({
  data,
  dataKey = 'projected_change',
  name = 'Change vs 2023',
}) {
  const isPercent = dataKey === 'projected_change_percent'

  return (
    <div className="recharts-panel">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ bottom: 4, left: 2, right: 12, top: 10 }}>
          <CartesianGrid stroke="rgba(94,72,45,0.12)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickFormatter={isPercent ? formatPercentTick : formatCurrencyTick}
            tickLine={false}
            width={52}
          />
          <Tooltip content={<ForecastTooltip />} />
          <ReferenceLine stroke="rgba(94,72,45,0.32)" y={0} />
          <Bar dataKey={dataKey} name={name} radius={[8, 8, 0, 0]}>
            {data.map((forecastPoint) => (
              <Cell
                fill={forecastPoint[dataKey] >= 0 ? '#2f5d45' : '#b85f45'}
                key={forecastPoint.key}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function formatPercentTick(value) {
  return `${value.toFixed(0)}%`
}
