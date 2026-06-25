export function MiniLineChart({ data }) {
  const chartValues = data.map((chartPoint) => chartPoint.value)
  const minValue = Math.min(...chartValues)
  const maxValue = Math.max(...chartValues)
  const valueRange = maxValue - minValue || 1
  const linePoints = data
    .map((chartPoint, index) => {
      const x = (index / (data.length - 1)) * 100
      const y = 82 - ((chartPoint.value - minValue) / valueRange) * 58
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div className="line-chart">
      <svg viewBox="0 0 100 92" role="img" aria-label="Revenue line chart">
        <polyline className="area-line" points={`0,88 ${linePoints} 100,88`} />
        <polyline className="revenue-line" points={linePoints} />
      </svg>
      <div className="axis-labels">
        {data.map((chartPoint) => (
          <span key={chartPoint.label}>{chartPoint.label}</span>
        ))}
      </div>
    </div>
  )
}
