export function BarList({ data }) {
  return (
    <div className="bar-list">
      {data.map((barItem) => (
        <div className="bar-row" key={barItem.label}>
          <div className="bar-meta">
            <span>{barItem.label}</span>
            <strong>{barItem.amount}</strong>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${barItem.value}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}
