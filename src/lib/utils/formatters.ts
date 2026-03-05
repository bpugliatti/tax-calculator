export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatPercent(rate: number, decimals = 1): string {
  return `${(rate * 100).toFixed(decimals)} %`
}

export function formatDate(dateStr: string): string {
  // Parse as local noon to avoid UTC-midnight shifting to the previous day
  // in timezones west of UTC (e.g. "2026-03-05" → March 4 in UTC-5)
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${dateStr}T12:00:00`))
}

export function parseNumberInput(value: string): number {
  const cleaned = value.replace(/\s/g, "").replace(",", ".")
  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? 0 : parsed
}
