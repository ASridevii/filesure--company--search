import { useState } from 'react'
import StatusBadge from './StatusBadge'
import {
  formatDate,
  formatINR,
  formatPreviousName,
} from '../utils/formatters'
import {
  buildPageItems,
  parseGoToPageInput,
} from '../utils/pagination'

function LoadingSkeleton() {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-xs">
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
        <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-2">
              <div className="h-4 w-56 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-40 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="flex gap-3">
              <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-6 py-8 text-center"
    >
      <h3 className="text-sm font-semibold text-red-800">
        Unable to load company records
      </h3>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
        >
          Retry Loading
        </button>
      )}
    </div>
  )
}

function EmptyState({
  isSearchActive = false,
  searchQuery = '',
  hasActiveFilters = false,
  selectedState = '',
  selectedStatus = '',
  onClearSearch,
  onClearFilters,
}) {
  const hasActiveCriteria = isSearchActive || hasActiveFilters
  const activeFilterLabels = []
  if (selectedState) activeFilterLabels.push(`State: ${selectedState}`)
  if (selectedStatus) activeFilterLabels.push(`Status: ${selectedStatus}`)

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center shadow-xs">
      <svg
        className="mx-auto h-10 w-10 text-slate-300"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <h3 className="mt-3 text-sm font-semibold text-slate-900">
        {hasActiveCriteria
          ? 'No matching companies found'
          : 'No company records available'}
      </h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
        {hasActiveCriteria ? (
          <>
            We couldn&apos;t find any company matching
            {isSearchActive && (
              <>
                {' '}
                <span className="break-all font-medium text-slate-700">
                  &ldquo;{searchQuery}&rdquo;
                </span>
              </>
            )}
            {isSearchActive && hasActiveFilters && ' with '}
            {hasActiveFilters && (
              <span className="font-medium text-slate-700">
                {activeFilterLabels.join(' and ')}
              </span>
            )}
            . Try adjusting your filters, checking your spelling, or searching
            by a previous name or partial CIN.
          </>
        ) : (
          'The dataset did not return any records to display.'
        )}
      </p>
      {hasActiveCriteria && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {hasActiveFilters && onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/20"
            >
              Clear filters
            </button>
          )}
          {isSearchActive && onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/20"
            >
              Clear search
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function GoToPageForm({ totalPages, onPageChange }) {
  const [pageInput, setPageInput] = useState('')
  const [validationError, setValidationError] = useState(null)

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = parseGoToPageInput(pageInput, totalPages)
    if (!result.isValid) {
      setValidationError(result.error)
      return
    }
    setValidationError(null)
    setPageInput('')
    if (onPageChange) onPageChange(result.page)
  }

  return (
    <div className="flex flex-col items-center gap-1.5 border-t border-slate-200/70 pt-3">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-wrap items-center justify-center gap-2"
      >
        <label
          htmlFor="go-to-page-input"
          className="text-xs font-medium text-slate-600"
        >
          Go to page
        </label>
        <input
          id="go-to-page-input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={pageInput}
          onChange={(event) => {
            setPageInput(event.target.value)
            if (validationError) setValidationError(null)
          }}
          placeholder={`1–${totalPages}`}
          aria-invalid={Boolean(validationError)}
          aria-describedby={validationError ? 'go-to-page-error' : undefined}
          className={`h-9 w-20 rounded-md border bg-white px-2.5 text-center text-xs text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 ${
            validationError
              ? 'border-red-400 focus-visible:ring-red-200'
              : 'border-slate-300 focus:border-navy-700 focus-visible:ring-navy-700/20'
          }`}
        />
        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center rounded-md border border-navy-800 bg-navy-800 px-3.5 text-xs font-medium text-white transition-colors hover:bg-navy-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700 focus-visible:ring-offset-1"
        >
          Go
        </button>
      </form>
      {validationError && (
        <p
          id="go-to-page-error"
          role="alert"
          className="text-center text-xs font-medium text-red-600"
        >
          {validationError}
        </p>
      )}
    </div>
  )
}

function CompanyTable({
  companies = [],
  totalCount = 0,
  status = 'loading',
  error = null,
  isSearchActive = false,
  searchQuery = '',
  hasActiveFilters = false,
  selectedState = '',
  selectedStatus = '',
  pagination = null,
  onPageChange,
  onPreviousPage,
  onNextPage,
  onClearSearch,
  onClearFilters,
  onRetry,
}) {
  const hasActiveCriteria = isSearchActive || hasActiveFilters
  const rangeStart = pagination?.rangeStart ?? (companies.length > 0 ? 1 : 0)
  const rangeEnd = pagination?.rangeEnd ?? companies.length
  const totalMatching = pagination?.totalItems ?? companies.length
  const currentPage = pagination?.currentPage ?? 1
  const totalPages = pagination?.totalPages ?? (companies.length > 0 ? 1 : 0)
  const hasPreviousPage = pagination?.hasPreviousPage ?? false
  const hasNextPage = pagination?.hasNextPage ?? false
  const pageItems = buildPageItems(currentPage, totalPages)

  if (status === 'loading') {
    return <LoadingSkeleton />
  }

  if (status === 'error') {
    return <ErrorState message={error} onRetry={onRetry} />
  }

  if (companies.length === 0) {
    return (
      <EmptyState
        isSearchActive={isSearchActive}
        searchQuery={searchQuery}
        hasActiveFilters={hasActiveFilters}
        selectedState={selectedState}
        selectedStatus={selectedStatus}
        onClearSearch={onClearSearch}
        onClearFilters={onClearFilters}
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
      {/* Desktop & Tablet structured table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th
                scope="col"
                className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Company Name
              </th>
              <th
                scope="col"
                className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                CIN
              </th>
              <th
                scope="col"
                className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Previous Name
              </th>
              <th
                scope="col"
                className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                State
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Incorporated
              </th>
              <th
                scope="col"
                className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Status
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Paid-Up Capital
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {companies.map((company, index) => (
              <tr
                key={`${company.company_number || 'row'}-${index}`}
                className="transition-colors hover:bg-slate-50/80"
              >
                <td className="px-5 py-4 font-medium text-navy-900">
                  {company.name}
                </td>
                <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-slate-700 tabular-nums">
                  {company.company_number}
                </td>
                <td
                  className={`px-4 py-4 ${
                    company.old_name ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  {formatPreviousName(company.old_name)}
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                  {company.state}
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-slate-700 tabular-nums">
                  {formatDate(company.incorporated)}
                </td>
                <td className="whitespace-nowrap px-4 py-4">
                  <StatusBadge status={company.status} />
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-slate-900 tabular-nums">
                  {formatINR(company.paid_up_capital_inr)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked corporate cards */}
      <ul className="divide-y divide-slate-200 md:hidden">
        {companies.map((company, index) => (
          <li
            key={`${company.company_number || 'row'}-${index}`}
            className="space-y-3 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words text-sm font-semibold text-navy-900">
                  {company.name}
                </h3>
                <p className="mt-0.5 break-all font-mono text-xs text-slate-600 tabular-nums">
                  {company.company_number}
                </p>
              </div>
              <div className="shrink-0">
                <StatusBadge status={company.status} />
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div className="col-span-2">
                <dt className="font-medium uppercase tracking-wide text-slate-500">
                  Previous Name
                </dt>
                <dd
                  className={`mt-0.5 break-words ${
                    company.old_name ? 'text-slate-800' : 'text-slate-400'
                  }`}
                >
                  {formatPreviousName(company.old_name)}
                </dd>
              </div>
              <div>
                <dt className="font-medium uppercase tracking-wide text-slate-500">
                  State
                </dt>
                <dd className="mt-0.5 text-slate-800">{company.state}</dd>
              </div>
              <div>
                <dt className="font-medium uppercase tracking-wide text-slate-500">
                  Incorporated
                </dt>
                <dd className="mt-0.5 text-slate-800 tabular-nums">
                  {formatDate(company.incorporated)}
                </dd>
              </div>
              <div className="col-span-2 border-t border-slate-100 pt-2">
                <div className="flex items-center justify-between">
                  <dt className="font-medium uppercase tracking-wide text-slate-500">
                    Paid-Up Capital
                  </dt>
                  <dd className="text-sm font-semibold text-slate-900 tabular-nums">
                    {formatINR(company.paid_up_capital_inr)}
                  </dd>
                </div>
              </div>
            </dl>
          </li>
        ))}
      </ul>

      <div className="space-y-3 border-t border-slate-200 bg-slate-50 px-4 py-3.5 text-xs text-slate-600 sm:px-5">
        <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[1fr_auto_1fr]">
          {/* Left: current record range & total */}
          <p className="text-center lg:justify-self-start lg:text-left">
            {hasActiveCriteria ? (
              <>
                Displaying{' '}
                <strong className="tabular-nums">
                  {rangeStart}–{rangeEnd}
                </strong>{' '}
                of <strong className="tabular-nums">{totalMatching}</strong>{' '}
                matching {totalMatching === 1 ? 'record' : 'records'}.
              </>
            ) : (
              <>
                Displaying{' '}
                <strong className="tabular-nums">
                  {rangeStart}–{rangeEnd}
                </strong>{' '}
                of <strong className="tabular-nums">{totalCount}</strong>{' '}
                records.
              </>
            )}
          </p>

          {/* Center: numbered pagination controls */}
          <nav
            aria-label="Pagination"
            className="flex flex-wrap items-center justify-center gap-1.5 justify-self-center"
          >
            <button
              type="button"
              onClick={onPreviousPage}
              disabled={!hasPreviousPage}
              aria-label="Previous page"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 hover:text-navy-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/30 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-300"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            {pageItems.map((item) => {
              if (typeof item === 'string') {
                return (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="inline-flex h-9 w-6 select-none items-center justify-center text-xs font-medium text-slate-400"
                  >
                    …
                  </span>
                )
              }

              const isActive = item === currentPage
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange && onPageChange(item)}
                  aria-label={`Page ${item}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex h-9 min-w-9 shrink-0 items-center justify-center rounded-md border px-2 text-xs font-medium tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/30 ${
                    isActive
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:text-navy-900'
                  }`}
                >
                  {item}
                </button>
              )
            })}

            <button
              type="button"
              onClick={onNextPage}
              disabled={!hasNextPage}
              aria-label="Next page"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 hover:text-navy-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/30 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-300"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>

            <span className="sr-only" aria-live="polite">
              Page {currentPage} of {totalPages}
            </span>
          </nav>

          {/* Right: CSV export note or clear actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-self-end lg:justify-end">
            {hasActiveCriteria ? (
              <>
                {hasActiveFilters && onClearFilters && (
                  <button
                    type="button"
                    onClick={onClearFilters}
                    className="font-medium text-navy-800 hover:text-navy-900 hover:underline"
                  >
                    Clear filters
                  </button>
                )}
                {isSearchActive && onClearSearch && (
                  <button
                    type="button"
                    onClick={onClearSearch}
                    className="font-medium text-navy-800 hover:text-navy-900 hover:underline"
                  >
                    Clear search
                  </button>
                )}
              </>
            ) : (
              <span className="text-center text-slate-500 lg:text-right">
                Use Download CSV above to export all {totalCount} records.
              </span>
            )}
          </div>
        </div>

        {totalPages > 1 && (
          <GoToPageForm
            key={totalPages}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        )}
      </div>
    </div>
  )
}

export default CompanyTable
