import { useCallback, useEffect, useRef, useState } from 'react'
import CompanyTable from '../components/CompanyTable'
import FilterBar from '../components/FilterBar'
import Footer from '../components/Footer'
import Header from '../components/Header'
import SearchHero from '../components/SearchHero'
import { useCompanies } from '../hooks/useCompanies'
import { useCompanyFilters } from '../hooks/useCompanyFilters'
import { useCompanySearch } from '../hooks/useCompanySearch'
import { usePagination } from '../hooks/usePagination'
import { MAX_QUERY_LENGTH } from '../utils/companySearch'
import {
  DEFAULT_EXPORT_FILENAME,
  downloadCompaniesCSV,
} from '../utils/csvExport'
import { DEFAULT_PAGE_SIZE } from '../utils/pagination'

const PULSE_DURATION_MS = 1000

function SummaryStat({ label, value, subtitle }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-xs">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-navy-900 tabular-nums">
        {value}
      </p>
      {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
    </div>
  )
}

function CompanySearchPage() {
  const {
    status,
    records,
    validation,
    error,
    availableStates,
    availableStatuses,
    activeCount,
    retry,
  } = useCompanies()

  const {
    inputValue,
    submittedQuery,
    isSearchActive,
    searchResults,
    wasTruncated,
    handleInputChange,
    executeSearch,
    clearSearch,
  } = useCompanySearch(records)

  const {
    selectedState,
    selectedStatus,
    hasActiveFilters,
    filteredCompanies,
    setSelectedState,
    setSelectedStatus,
    clearFilters,
  } = useCompanyFilters(searchResults)

  const paginationResetKey = `${submittedQuery}\0${selectedState}\0${selectedStatus}`
  const {
    items: paginatedCompanies,
    currentPage,
    totalPages,
    totalItems,
    rangeStart,
    rangeEnd,
    hasPreviousPage,
    hasNextPage,
    goToPage,
    goToPreviousPage,
    goToNextPage,
  } = usePagination(filteredCompanies, DEFAULT_PAGE_SIZE, paginationResetKey)

  const [activePulse, setActivePulse] = useState({
    sectionId: null,
    nonce: 0,
  })
  const pulseTimerRef = useRef(null)
  const resultsSectionRef = useRef(null)

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) {
        clearTimeout(pulseTimerRef.current)
      }
    }
  }, [])

  const handleSectionNavigate = useCallback((sectionId) => {
    if (pulseTimerRef.current) {
      clearTimeout(pulseTimerRef.current)
    }
    setActivePulse((prev) => ({
      sectionId,
      nonce: prev.nonce + 1,
    }))
    pulseTimerRef.current = setTimeout(() => {
      setActivePulse((prev) => ({
        sectionId: null,
        nonce: prev.nonce,
      }))
      pulseTimerRef.current = null
    }, PULSE_DURATION_MS)
  }, [])

  const scrollToResults = useCallback(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    window.requestAnimationFrame(() => {
      resultsSectionRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  }, [])

  const handleSearchSubmit = useCallback(() => {
    const hasQuery = inputValue.trim().length > 0
    executeSearch()

    if (!hasQuery) return
    scrollToResults()
  }, [executeSearch, inputValue, scrollToResults])

  const handlePageChange = useCallback(
    (targetPage) => {
      if (targetPage === currentPage) return
      goToPage(targetPage)
      scrollToResults()
    },
    [currentPage, goToPage, scrollToResults]
  )

  const handlePreviousPage = useCallback(() => {
    if (!hasPreviousPage) return
    goToPreviousPage()
    scrollToResults()
  }, [goToPreviousPage, hasPreviousPage, scrollToResults])

  const handleNextPage = useCallback(() => {
    if (!hasNextPage) return
    goToNextPage()
    scrollToResults()
  }, [goToNextPage, hasNextPage, scrollToResults])

  const isLoading = status === 'loading'
  const totalCount = validation?.totalRecords ?? records.length
  const formerNameCount = validation
    ? Math.max(0, totalCount - validation.missingPreviousNames)
    : 0
  const hasActiveCriteria = isSearchActive || hasActiveFilters
  const canDownloadCSV = status === 'success' && filteredCompanies.length > 0

  const handleDownloadCSV = useCallback(() => {
    if (!canDownloadCSV) return
    downloadCompaniesCSV(filteredCompanies, DEFAULT_EXPORT_FILENAME)
  }, [canDownloadCSV, filteredCompanies])

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-navy-900 px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>

      <Header onNavigate={handleSectionNavigate} />

      <main id="main-content" className="flex-1">
        <SearchHero
          inputValue={inputValue}
          onInputChange={handleInputChange}
          onSearch={handleSearchSubmit}
          onClear={clearSearch}
          maxLength={MAX_QUERY_LENGTH}
          wasTruncated={wasTruncated}
          isLoading={isLoading}
          pulseKey={
            activePulse.sectionId === 'search' ? activePulse.nonce : null
          }
        />

        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <section
            id="summary"
            aria-labelledby="summary-heading"
            className="scroll-mt-20"
          >
            <h2
              id="summary-heading"
              className="text-sm font-semibold uppercase tracking-wider text-slate-500"
            >
              <span
                key={
                  activePulse.sectionId === 'summary'
                    ? activePulse.nonce
                    : 'idle'
                }
                className={`inline-block origin-left ${
                  activePulse.sectionId === 'summary'
                    ? 'heading-scale-pulse'
                    : ''
                }`}
              >
                Registry Overview
              </span>
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryStat
                label="Total Companies"
                value={isLoading ? '—' : totalCount}
                subtitle={
                  validation
                    ? `${validation.validRecords} passed validation`
                    : 'Loaded from companies.csv'
                }
              />
              <SummaryStat
                label="Active Companies"
                value={isLoading ? '—' : activeCount}
                subtitle="Currently active status"
              />
              <SummaryStat
                label="States Covered"
                value={isLoading ? '—' : availableStates.length}
                subtitle="Indian states & UTs"
              />
              <SummaryStat
                label="With Former Name"
                value={isLoading ? '—' : formerNameCount}
                subtitle={
                  validation
                    ? `${validation.missingPreviousNames} without previous name`
                    : 'Historical name records'
                }
              />
            </div>
          </section>

          <section
            id="directory"
            ref={resultsSectionRef}
            aria-labelledby="directory-heading"
            className="scroll-mt-20 space-y-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="directory-heading"
                  className="text-lg font-semibold tracking-tight text-navy-900"
                >
                  <span
                    key={
                      activePulse.sectionId === 'directory'
                        ? activePulse.nonce
                        : 'idle'
                    }
                    className={`inline-block origin-left ${
                      activePulse.sectionId === 'directory'
                        ? 'heading-scale-pulse'
                        : ''
                    }`}
                  >
                    Company Directory
                  </span>
                </h2>
                <p className="text-sm text-slate-600">
                  Browse registered Indian company profiles from the loaded CSV
                  dataset.
                </p>
              </div>
              <div className="flex flex-col gap-1 sm:items-end">
                <button
                  type="button"
                  onClick={handleDownloadCSV}
                  disabled={!canDownloadCSV}
                  title={
                    canDownloadCSV
                      ? `Download ${filteredCompanies.length} ${filteredCompanies.length === 1 ? 'record' : 'records'} as CSV`
                      : 'No matching records available to download'
                  }
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-navy-800 bg-navy-800 px-4 text-sm font-medium text-white transition-colors hover:bg-navy-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 sm:w-auto"
                >
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3v12" />
                    <path d="M7 10l5 5 5-5" />
                    <path d="M5 21h14" />
                  </svg>
                  <span>
                    Download CSV
                    {status === 'success' ? ` (${filteredCompanies.length})` : ''}
                  </span>
                </button>
                {status === 'success' && (
                  <p className="text-xs font-medium text-slate-500">
                    {canDownloadCSV
                      ? hasActiveCriteria
                        ? 'Exports all matching records'
                        : `Exports all ${totalCount} records`
                      : 'No records to export'}
                  </p>
                )}
              </div>
            </div>

            <FilterBar
              states={availableStates}
              statuses={availableStatuses}
              selectedState={selectedState}
              selectedStatus={selectedStatus}
              onStateChange={setSelectedState}
              onStatusChange={setSelectedStatus}
              onClearFilters={clearFilters}
              hasActiveFilters={hasActiveFilters}
              totalCount={totalCount}
              matchingCount={filteredCompanies.length}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              isSearchActive={isSearchActive}
              searchQuery={submittedQuery}
              isLoading={isLoading}
            />

            <CompanyTable
              companies={paginatedCompanies}
              totalCount={totalCount}
              status={status}
              error={error}
              isSearchActive={isSearchActive}
              searchQuery={submittedQuery}
              hasActiveFilters={hasActiveFilters}
              selectedState={selectedState}
              selectedStatus={selectedStatus}
              pagination={{
                currentPage,
                totalPages,
                totalItems,
                rangeStart,
                rangeEnd,
                hasPreviousPage,
                hasNextPage,
              }}
              onPageChange={handlePageChange}
              onPreviousPage={handlePreviousPage}
              onNextPage={handleNextPage}
              onClearSearch={clearSearch}
              onClearFilters={clearFilters}
              onRetry={retry}
            />
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default CompanySearchPage
