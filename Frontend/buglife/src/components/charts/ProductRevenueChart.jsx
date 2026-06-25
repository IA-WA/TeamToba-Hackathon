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
import { OverviewTooltip } from './OverviewTooltip'

export function ProductRevenueChart({ data }) {
  return (
    <div className="recharts-panel">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ bottom: 4, left: 4, right: 12, top: 4 }}
        >
          <CartesianGrid stroke="rgba(94,72,45,0.12)" horizontal={false} />
          <XAxis hide type="number" />
          <YAxis
            dataKey="label"
            tick={{ fill: '#5e5042', fontSize: 12 }}
            tickLine={false}
            type="category"
            width={76}
          />
          <Tooltip content={<OverviewTooltip />} />
          <Bar dataKey="value" name="Revenue" radius={[0, 10, 10, 0]}>
            {data.map((productPoint, index) => (
              <Cell
                fill={CHART_COLORS[index % CHART_COLORS.length]}
                key={productPoint.key}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
