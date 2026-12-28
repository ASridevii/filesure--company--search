export const REQUIRED_CSV_HEADERS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
]

const CIN_PATTERN = /^[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const NON_NEGATIVE_NUMBER_PATTERN = /^\d+(\.\d+)?$/

function toTrimmedString(value) {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

function isValidIsoDate(value) {
  if (!ISO_DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return false
  return date.toISOString().slice(0, 10) === value
}

function isValidPaidUpCapital(value) {
  if (!NON_NEGATIVE_NUMBER_PATTERN.test(value)) return false
  const numericValue = Number(value)
  return Number.isFinite(numericValue) && numericValue >= 0
}

/**
 * Validates parsed CSV records without removing any record.
 * Missing `old_name` values are tracked separately as informational
 * and do not mark a record as invalid.
 */
export function validateCompanyRecords(
  records = [],
  headers = [],
  parseErrors = []
) {
  const missingHeaders = REQUIRED_CSV_HEADERS.filter(
    (header) => !headers.includes(header)
  )

  const summary = {
    totalRecords: records.length,
    validRecords: 0,
    missingCompanyNames: 0,
    missingCompanyNumbers: 0,
    missingPreviousNames: 0,
    missingStates: 0,
    missingIncorporationDates: 0,
    missingStatuses: 0,
    missingPaidUpCapital: 0,
    duplicateCompanyNumbers: 0,
    duplicateCinList: [],
    malformedRecords: [],
    missingHeaders,
    parseErrors,
  }

  const cinCounts = new Map()
  for (const record of records) {
    const cin = toTrimmedString(record?.company_number)
    if (cin) {
      cinCounts.set(cin, (cinCounts.get(cin) ?? 0) + 1)
    }
  }

  const duplicateSet = new Set()
  for (const [cin, count] of cinCounts.entries()) {
    if (count > 1) {
      duplicateSet.add(cin)
      summary.duplicateCompanyNumbers += count - 1
    }
  }
  summary.duplicateCinList = Array.from(duplicateSet)

  const parseErrorRows = new Set(
    parseErrors
      .filter((error) => typeof error?.row === 'number')
      .map((error) => error.row)
  )

  records.forEach((record, index) => {
    const reasons = []

    const companyNumber = toTrimmedString(record?.company_number)
    const name = toTrimmedString(record?.name)
    const oldName = toTrimmedString(record?.old_name)
    const state = toTrimmedString(record?.state)
    const incorporated = toTrimmedString(record?.incorporated)
    const status = toTrimmedString(record?.status)
    const paidUpCapital = toTrimmedString(record?.paid_up_capital_inr)

    if (!companyNumber) {
      summary.missingCompanyNumbers += 1
      reasons.push('Missing company_number')
    } else if (!CIN_PATTERN.test(companyNumber)) {
      reasons.push(`Invalid CIN format: "${companyNumber}"`)
    } else if (duplicateSet.has(companyNumber)) {
      reasons.push(`Duplicate company_number: "${companyNumber}"`)
    }

    if (!name) {
      summary.missingCompanyNames += 1
      reasons.push('Missing name')
    }

    if (!oldName) {
      summary.missingPreviousNames += 1
    }

    if (!state) {
      summary.missingStates += 1
      reasons.push('Missing state')
    }

    if (!incorporated) {
      summary.missingIncorporationDates += 1
      reasons.push('Missing incorporated date')
    } else if (!isValidIsoDate(incorporated)) {
      reasons.push(`Invalid incorporated date: "${incorporated}"`)
    }

    if (!status) {
      summary.missingStatuses += 1
      reasons.push('Missing status')
    }

    if (!paidUpCapital) {
      summary.missingPaidUpCapital += 1
      reasons.push('Missing paid_up_capital_inr')
    } else if (!isValidPaidUpCapital(paidUpCapital)) {
      reasons.push(`Invalid paid_up_capital_inr: "${paidUpCapital}"`)
    }

    if (Array.isArray(record?.__parsed_extra) && record.__parsed_extra.length > 0) {
      reasons.push('Unexpected extra CSV columns')
    }

    if (parseErrorRows.has(index)) {
      reasons.push('CSV parser reported an error on this row')
    }

    if (reasons.length === 0) {
      summary.validRecords += 1
    } else {
      summary.malformedRecords.push({
        rowNumber: index + 2, // 1-based line number accounting for header row
        companyNumber: companyNumber || '(missing)',
        reasons,
      })
    }
  })

  return summary
}
