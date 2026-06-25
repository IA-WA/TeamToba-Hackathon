export function ForecastBars({ data }) {
  return (
    <div className="forecast-chart">
      {data.map((forecastPoint) => (
        <div className="forecast-column" key={forecastPoint.label}>
          <div
            className={`forecast-bar ${forecastPoint.type}`}
            style={{ height: `${forecastPoint.value}%` }}
          />
          <span>{forecastPoint.label}</span>
        </div>
      ))}
    </div>
  )
}
