export function formatCurrency(value) {
  return new Intl.NumberFormat('en-CA', {
    currency: 'CAD',
    maximumFractionDigits: value >= 1000 ? 0 : 2,
    notation: value >= 10000 ? 'compact' : 'standard',
    style: 'currency',
  }).format(value)
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-CA').format(value)
}

export function formatCurrencyTick(value) {
  return `$${Math.round(value / 1000)}K`
}

export function formatTooltipValue(dataKey, value) {
  if (dataKey === 'transactions') {
    return formatNumber(value)
  }

  return formatCurrency(value)
}
