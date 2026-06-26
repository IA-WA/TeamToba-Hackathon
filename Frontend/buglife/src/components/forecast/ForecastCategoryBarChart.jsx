import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrencyTick } from '../../utils/formatUtils'
import { ForecastTooltip } from './ForecastTooltip'

export function ForecastCategoryBarChart({ data }) {
  return (
    <div className="recharts-panel tall">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ bottom: 4, left: 6, right: 12, top: 10 }}
        >
          <CartesianGrid horizontal={false} stroke="rgba(94,72,45,0.12)" />
          <XAxis
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickFormatter={formatCurrencyTick}
            tickLine={false}
            type="number"
          />
          <YAxis
            dataKey="label"
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickLine={false}
            type="category"
            width={88}
          />
          <Tooltip content={<ForecastTooltip />} />
          <Legend />
          <Bar
            dataKey="predicted"
            fill="#2f5d45"
            name="2024 predicted"
            radius={[0, 8, 8, 0]}
          />
          <Bar
            dataKey="actual_2023"
            fill="#c9953d"
            name="2023 actual"
            radius={[0, 8, 8, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
