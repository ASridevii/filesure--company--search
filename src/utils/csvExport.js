import Papa from 'papaparse'
import { REQUIRED_CSV_HEADERS } from './validateCompanies.js'

export const DEFAULT_EXPORT_FILENAME = 'filesure-companies.csv'
export const UTF8_BOM = '\uFEFF'

function normalizeCellValue(value) {
  if (value === null || value === undefined) return ''
  return String(value)
}

/**
 * Converts company records into an RFC-4180 CSV string using PapaParse.
 * Preserves the exact original column names, column order, and cell values,
 * excluding any UI-only fields or search metadata.
 */
export function buildCompaniesCSV(records = [], columns = REQUIRED_CSV_HEADERS) {
  const rows = records.map((record) =>
    columns.map((column) => normalizeCellValue(record?.[column]))
  )

  return Papa.unparse(
    {
      fields: columns,
      data: rows,
    },
    {
      quotes: false,
      quoteChar: '"',
      escapeChar: '"',
      delimiter: ',',
      header: true,
      newline: '\r\n',
    }
  )
}

/**
 * Triggers a browser download of the provided company records as a UTF-8 CSV
 * file (with BOM for Excel compatibility). Returns false without downloading
 * if there are no records to export.
 */
export function downloadCompaniesCSV(
  records = [],
  filename = DEFAULT_EXPORT_FILENAME
) {
  if (!Array.isArray(records) || records.length === 0) {
    return false
  }

  const csvContent = `${UTF8_BOM}${buildCompaniesCSV(records)}`
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const objectUrl = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = objectUrl
  link.setAttribute('download', filename)
  link.style.display = 'none'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  // Delay revocation slightly so browsers complete initiating the download.
  setTimeout(() => {
    URL.revokeObjectURL(objectUrl)
  }, 1000)

  return true
}
