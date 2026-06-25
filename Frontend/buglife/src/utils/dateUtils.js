export function formatMonth(period) {
  const [year, month] = period.split('-')
  const date = new Date(Number(year), Number(month) - 1)

  return new Intl.DateTimeFormat('en-CA', { month: 'short' }).format(date)
}
