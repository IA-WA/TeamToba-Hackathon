export function ChartCard({ title, description, className = '', children }) {
  return (
    <article className={`chart-card ${className}`}>
      <div className="card-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </article>
  )
}
