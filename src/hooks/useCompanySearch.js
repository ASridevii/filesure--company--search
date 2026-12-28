import { useCallback, useMemo, useState } from 'react'
import {
  createCompanySearchIndex,
  MAX_QUERY_LENGTH,
  searchCompanies,
} from '../utils/companySearch'

/**
 * Manages company search input, submitted query state, and memoized
 * Fuse.js indexing/execution separate from page layout components.
 */
export function useCompanySearch(companies = []) {
  const [inputValue, setInputValue] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [inputTruncated, setInputTruncated] = useState(false)

  const fuseIndex = useMemo(() => {
    if (!companies.length) return null
    return createCompanySearchIndex(companies)
  }, [companies])

  const searchOutcome = useMemo(() => {
    return searchCompanies(fuseIndex, companies, submittedQuery)
  }, [fuseIndex, companies, submittedQuery])

  const handleInputChange = useCallback((value) => {
    const safeValue = typeof value === 'string' ? value : ''
    if (safeValue.length > MAX_QUERY_LENGTH) {
      setInputValue(safeValue.slice(0, MAX_QUERY_LENGTH))
      setInputTruncated(true)
    } else {
      setInputValue(safeValue)
      setInputTruncated(false)
    }
  }, [])

  const executeSearch = useCallback(
    (explicitQuery) => {
      const target = explicitQuery !== undefined ? explicitQuery : inputValue
      setSubmittedQuery(typeof target === 'string' ? target : '')
    },
    [inputValue]
  )

  const clearSearch = useCallback(() => {
    setInputValue('')
    setSubmittedQuery('')
    setInputTruncated(false)
  }, [])

  return {
    inputValue,
    submittedQuery: searchOutcome.query,
    isSearchActive: searchOutcome.isSearchActive,
    searchResults: searchOutcome.results,
    wasTruncated: inputTruncated || searchOutcome.wasTruncated,
    handleInputChange,
    executeSearch,
    clearSearch,
  }
}
