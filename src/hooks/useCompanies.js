import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadCompaniesCSV } from '../utils/csvLoader'

/**
 * Loads and validates the companies CSV dataset while exposing
 * explicit loading, success, and error states plus derived option lists.
 */
export function useCompanies() {
  const [status, setStatus] = useState('loading')
  const [records, setRecords] = useState([])
  const [headers, setHeaders] = useState([])
  const [validation, setValidation] = useState(null)
  const [error, setError] = useState(null)
  const [reloadToken, setReloadToken] = useState(0)

  const retry = useCallback(() => {
    setReloadToken((token) => token + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchDataset() {
      setStatus('loading')
      setError(null)

      try {
        const result = await loadCompaniesCSV(undefined, {
          signal: controller.signal,
        })
        if (!controller.signal.aborted) {
          setRecords(result.records)
          setHeaders(result.headers)
          setValidation(result.validation)
          setStatus('success')
        }
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) {
          return
        }
        setRecords([])
        setHeaders([])
        setValidation(null)
        setError(err.message || 'Unable to load company records.')
        setStatus('error')
      }
    }

    fetchDataset()

    return () => {
      controller.abort()
    }
  }, [reloadToken])

  const availableStates = useMemo(() => {
    const states = new Set()
    for (const record of records) {
      if (record.state) states.add(record.state)
    }
    return Array.from(states).sort((a, b) => a.localeCompare(b))
  }, [records])

  const availableStatuses = useMemo(() => {
    const statuses = new Set()
    for (const record of records) {
      if (record.status) statuses.add(record.status)
    }
    return Array.from(statuses).sort((a, b) => a.localeCompare(b))
  }, [records])

  const activeCount = useMemo(() => {
    return records.filter((record) => record.status === 'Active').length
  }, [records])

  return {
    status,
    records,
    headers,
    validation,
    error,
    availableStates,
    availableStatuses,
    activeCount,
    retry,
  }
}
