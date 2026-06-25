import { FILTER_TEXT } from '../../constants/uiText'

export function FilterPanel({ context }) {
  return (
    <section className="filter-panel" aria-label={`${context} filters`}>
      <div>
        <p className="eyebrow">{context} filters</p>
        {/*<h2>{FILTER_TEXT.HEADER}</h2>*/}
      </div>
      <div className="filter-grid">
        <label>
          {FILTER_TEXT.DATE_RANGE}
          <select defaultValue="2023">
            <option value="2023">2023 full year</option>
            <option value="h1">Jan-Jun</option>
            <option value="h2">Jul-Dec</option>
          </select>
        </label>
        <label>
          {FILTER_TEXT.PRODUCT}
          <select defaultValue="all">
            <option value="all">All products</option>
            <option value="coffee">Coffee</option>
            <option value="sandwich">Sandwich</option>
            <option value="salad">Salad</option>
          </select>
        </label>
        <label>
          {FILTER_TEXT.PROVINCE}
          <select defaultValue="all">
            <option value="all">All provinces</option>
            <option value="bc">BC</option>
            <option value="mb">MB</option>
            <option value="nl">NL</option>
            <option value="sk">SK</option>
          </select>
        </label>
        {/*<label className="toggle-row">
          <input type="checkbox" defaultChecked />
          {FILTER_TEXT.INCLUDE_UNKNOWN}
        </label>*/}
      </div>
    </section>
  )
}
