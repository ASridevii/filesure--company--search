function normalizeFilterValue(value) {
  if (value === null || value === undefined) return ''
  return String(value).trim().toLowerCase()
}

/**
 * Filters company records by optional state and status values.
 * Comparisons are trimmed and case-insensitive. Empty filter values
 * act as "All" and do not exclude records.
 */
export function filterCompanies(companies = [], { state = '', status = '' } = {}) {
  const normalizedState = normalizeFilterValue(state)
  const normalizedStatus = normalizeFilterValue(status)

  if (!normalizedState && !normalizedStatus) {
    return companies
  }

  return companies.filter((company) => {
    if (normalizedState) {
      const companyState = normalizeFilterValue(company?.state)
      if (companyState !== normalizedState) return false
    }

    if (normalizedStatus) {
      const companyStatus = normalizeFilterValue(company?.status)
      if (companyStatus !== normalizedStatus) return false
    }

    return true
  })
}
