import { FILTER_TEXT } from '../../constants/uiText'

const DATE_RANGES = {
  '2023': { start: '2023-01-01', end: '2023-12-31', label: '2023 full year' },
  'h1':   { start: '2023-01-01', end: '2023-06-30', label: 'Jan–Jun 2023' },
  'h2':   { start: '2023-07-01', end: '2023-12-31', label: 'Jul–Dec 2023' },
  'q1':   { start: '2023-01-01', end: '2023-03-31', label: 'Q1 2023' },
  'q2':   { start: '2023-04-01', end: '2023-06-30', label: 'Q2 2023' },
  'q3':   { start: '2023-07-01', end: '2023-09-30', label: 'Q3 2023' },
  'q4':   { start: '2023-10-01', end: '2023-12-31', label: 'Q4 2023' },
}

export function FilterPanel({ context, onFiltersChange }) {
  function handleDateChange(e) {
    const range = DATE_RANGES[e.target.value]
    if (range && onFiltersChange) {
      onFiltersChange({ startDate: range.start, endDate: range.end })
    }
  }

  function handleProvinceChange(e) {
    const value = e.target.value
    if (onFiltersChange) {
      onFiltersChange({ province: value === 'all' ? null : value.toUpperCase() })
    }
  }

  return (
    <section className="filter-panel" aria-label={`${context} filters`}>
      <div>
        <p className="eyebrow">{context} filters</p>
      </div>
      <div className="filter-grid">
        <label>
          {FILTER_TEXT.DATE_RANGE}
          <select defaultValue="2023" onChange={handleDateChange}>
            <option value="2023">2023 full year</option>
            <option value="h1">Jan–Jun 2023</option>
            <option value="h2">Jul–Dec 2023</option>
            <option value="q1">Q1 2023</option>
            <option value="q2">Q2 2023</option>
            <option value="q3">Q3 2023</option>
            <option value="q4">Q4 2023</option>
          </select>
        </label>
        <label>
  {FILTER_TEXT.PRODUCT}
  <select defaultValue="all" onChange={(e) => {
    const value = e.target.value
    if (onFiltersChange) {
      onFiltersChange({ product: value === 'all' ? null : value })
    }
  }}>
    <option value="all">All products</option>
    <option value="coffee">Coffee</option>
    <option value="sandwich">Sandwich</option>
    <option value="salad">Salad</option>
    <option value="tea">Tea</option>
    <option value="refresher">Refresher</option>
    <option value="juice">Juice</option>
    <option value="cookie">Cookie</option>
    <option value="donut">Donut</option>
  </select>
</label>
        <label>
          {FILTER_TEXT.PROVINCE}
          <select defaultValue="all" onChange={handleProvinceChange}>
            <option value="all">All provinces</option>
            <option value="bc">BC</option>
            <option value="mb">MB</option>
            <option value="nl">NL</option>
            <option value="sk">SK</option>
          </select>
        </label>
      </div>
    </section>
  )
}