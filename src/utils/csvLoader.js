import Papa from 'papaparse'
import { validateCompanyRecords } from './validateCompanies.js'

export const DEFAULT_CSV_PATH = `${import.meta.env?.BASE_URL ?? '/'}companies.csv`

/**
 * Fetches and parses the companies CSV dataset using PapaParse,
 * then validates every record without removing any rows.
 */
export async function loadCompaniesCSV(url = DEFAULT_CSV_PATH, { signal } = {}) {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new Error(
      `Failed to load CSV file (${response.status} ${response.statusText}).`
    )
  }

  const csvText = await response.text()

  if (!csvText.trim()) {
    throw new Error('The CSV file is empty.')
  }

  const contentType = response.headers.get('content-type') || ''
  if (
    contentType.includes('text/html') ||
    csvText.trimStart().toLowerCase().startsWith('<!doctype html')
  ) {
    throw new Error(
      'Expected a CSV file at public/companies.csv, but received HTML instead.'
    )
  }

  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim(),
    transform: (value) => (typeof value === 'string' ? value.trim() : value),
  })

  const headers = parsed.meta?.fields ?? []
  const records = parsed.data ?? []
  const parseErrors = parsed.errors ?? []

  if (headers.length === 0) {
    throw new Error('No CSV column headers were found.')
  }

  const validation = validateCompanyRecords(records, headers, parseErrors)

  return {
    headers,
    records,
    validation,
  }
}
