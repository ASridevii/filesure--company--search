import { useCallback, useMemo, useState } from 'react'
import { filterCompanies } from '../utils/companyFilters'

/**
 * Manages State and Status filter selections and derives filtered records
 * from the currently searched company list without rebuilding the Fuse index.
 */
export function useCompanyFilters(companies = []) {
  const [selectedState, setSelectedState] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  const hasActiveFilters = Boolean(selectedState || selectedStatus)

  const filteredCompanies = useMemo(() => {
    return filterCompanies(companies, {
      state: selectedState,
      status: selectedStatus,
    })
  }, [companies, selectedState, selectedStatus])

  const clearFilters = useCallback(() => {
    setSelectedState('')
    setSelectedStatus('')
  }, [])

  return {
    selectedState,
    selectedStatus,
    hasActiveFilters,
    filteredCompanies,
    setSelectedState,
    setSelectedStatus,
    clearFilters,
  }
}
