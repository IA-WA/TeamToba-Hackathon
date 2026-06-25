import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CHART_COLORS } from '../../constants/appConstants'
import { formatCurrencyTick } from '../../utils/formatUtils'
import { OverviewTooltip } from './OverviewTooltip'

export function RegionalRevenueChart({ data }) {
  return (
    <div className="recharts-panel">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ bottom: 4, left: 2, right: 8, top: 10 }}>
          <CartesianGrid stroke="rgba(94,72,45,0.12)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#8f7d69', fontSize: 12 }}
            tickFormatter={formatCurrencyTick}
            tickLine={false}
            width={46}
          />
          <Tooltip content={<OverviewTooltip />} />
          <Bar dataKey="value" name="Revenue" radius={[10, 10, 0, 0]}>
            {data.map((provincePoint, index) => (
              <Cell
                fill={CHART_COLORS[index % CHART_COLORS.length]}
                key={provincePoint.key}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
