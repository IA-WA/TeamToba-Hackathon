import { fallbackKpiCards } from '../../constants/mockDashboardData'

export function KpiGrid({ items = fallbackKpiCards }) {
  return (
    <section className="kpi-grid" aria-label="Key performance indicators">
      {items.map((kpiCard) => (
        <article className={`kpi-card ${kpiCard.tone}`} key={kpiCard.label}>
          <span>{kpiCard.label}</span>
          <strong>{kpiCard.value}</strong>
          <p>{kpiCard.change}</p>
        </article>
      ))}
    </section>
  )
}
