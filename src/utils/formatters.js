const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/**
 * Formats an INR amount using Indian digit grouping (e.g., ₹1,42,00,000).
 */
export function formatINR(value) {
  if (value === null || value === undefined || value === '') return '—'
  const numeric = Number(value)
  if (!Number.isFinite(numeric) || numeric < 0) return '—'
  return inrFormatter.format(numeric)
}

/**
 * Formats an ISO YYYY-MM-DD date string in UTC to avoid timezone shifts.
 */
export function formatDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—'
  const trimmed = isoDate.trim()
  if (!ISO_DATE_PATTERN.test(trimmed)) return trimmed
  const parsed = new Date(`${trimmed}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return trimmed
  return dateFormatter.format(parsed)
}

/**
 * Safely displays optional previous company names (`old_name`).
 */
export function formatPreviousName(oldName) {
  if (typeof oldName !== 'string') return '—'
  const trimmed = oldName.trim()
  return trimmed || '—'
}
