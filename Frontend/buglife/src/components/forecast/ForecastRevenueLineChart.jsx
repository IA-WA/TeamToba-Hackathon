import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrencyTick } from '../../utils/formatUtils'
import { ForecastTooltip } from './ForecastTooltip'

export function ForecastRevenueLineChart({ data }) {
  return (
    <div className="recharts-panel tall">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ bottom: 6, left: 2, right: 18, top: 14 }}>
          <CartesianGrid stroke="rgba(94,72,45,0.14)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickFormatter={formatCurrencyTick}
            tickLine={false}
            width={52}
          />
          <Tooltip content={<ForecastTooltip />} />
          <Legend />
          <Line
            dataKey="predicted"
            dot={{ fill: '#2f5d45', r: 3 }}
            name="2024 predicted"
            stroke="#2f5d45"
            strokeWidth={3}
            type="monotone"
          />
          <Line
            dataKey="actual_2023"
            dot={{ fill: '#c9953d', r: 3 }}
            name="2023 actual"
            stroke="#c9953d"
            strokeDasharray="5 4"
            strokeWidth={2.5}
            type="monotone"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
