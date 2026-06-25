import { ChartCard } from '../components/common/ChartCard'
import { BarList } from '../components/common/BarList'
import { provinceRevenuePreview } from '../constants/mockDashboardData'
import { AI_QUERY_TEXT, PROMPT_CHIPS } from '../constants/uiText'

export function AiQueryPage() {
  return (
    <div className="view-stack">
      <section className="ai-panel">
        <div>
          <p className="eyebrow">{AI_QUERY_TEXT.EYEBROW}</p>
          <h2>{AI_QUERY_TEXT.TITLE}</h2>
        </div>
        <label className="prompt-box">
          {AI_QUERY_TEXT.PROMPT_LABEL}
          <textarea placeholder={AI_QUERY_TEXT.PLACEHOLDER} rows="4" />
        </label>
        <div className="chip-row">
          {PROMPT_CHIPS.map((promptChip) => (
            <button key={promptChip} type="button" className="chip">
              {promptChip}
            </button>
          ))}
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="interpreted-card">
          <p className="eyebrow">{AI_QUERY_TEXT.INTERPRETED_LABEL}</p>
          <strong>{AI_QUERY_TEXT.INTERPRETED_TITLE}</strong>
          <p>{AI_QUERY_TEXT.INTERPRETED_FILTERS}</p>
        </div>
        <ChartCard
          title={AI_QUERY_TEXT.GENERATED_CHART_TITLE}
          description={AI_QUERY_TEXT.GENERATED_CHART_DESCRIPTION}
        >
          <BarList data={provinceRevenuePreview.slice(0, 4)} />
        </ChartCard>
      </section>
    </div>
  )
}
