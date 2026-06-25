import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrencyTick } from '../../utils/formatUtils'
import { OverviewTooltip } from './OverviewTooltip'

export function MonthlyRevenueChart({ data }) {
  return (
    <div className="recharts-panel tall">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ bottom: 6, left: 2, right: 18, top: 14 }}>
          <CartesianGrid stroke="rgba(94,72,45,0.14)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickLine={false}
          />
          <YAxis
            yAxisId="revenue"
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickFormatter={formatCurrencyTick}
            tickLine={false}
            width={48}
          />
          <YAxis
            orientation="right"
            yAxisId="transactions"
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickFormatter={(value) => `${Math.round(value)}`}
            tickLine={false}
            width={42}
          />
          <Tooltip content={<OverviewTooltip />} />
          <Legend />
          <Area
            dataKey="revenue"
            fill="#dbe8e2"
            name="Revenue"
            stroke="#2f5d45"
            strokeWidth={3}
            type="monotone"
            yAxisId="revenue"
          />
          <Area
            dataKey="transactions"
            fill="transparent"
            name="Transactions"
            stroke="#c9953d"
            strokeDasharray="4 4"
            strokeWidth={2}
            type="monotone"
            yAxisId="transactions"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
