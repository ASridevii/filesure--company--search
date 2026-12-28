function FilterBar({
  states = [],
  statuses = [],
  selectedState = '',
  selectedStatus = '',
  onStateChange,
  onStatusChange,
  onClearFilters,
  hasActiveFilters = false,
  totalCount = 0,
  matchingCount = 0,
  rangeStart = 0,
  rangeEnd = 0,
  isSearchActive = false,
  searchQuery = '',
  isLoading = false,
}) {
  const hasActiveCriteria = isSearchActive || hasActiveFilters
  const criteriaParts = []

  if (isSearchActive) {
    const truncated =
      searchQuery.length > 28 ? `${searchQuery.slice(0, 28)}…` : searchQuery
    criteriaParts.push(`“${truncated}”`)
  }
  if (selectedState) criteriaParts.push(selectedState)
  if (selectedStatus) criteriaParts.push(selectedStatus)

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-end lg:gap-4">
          <div className="flex flex-col gap-1.5 sm:min-w-48">
            <label
              htmlFor="state-filter"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              State
            </label>
            <select
              id="state-filter"
              value={selectedState}
              onChange={(event) =>
                onStateChange && onStateChange(event.target.value)
              }
              disabled={isLoading}
              className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-colors hover:border-slate-400 focus:border-navy-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
            >
              <option value="">All States ({states.length})</option>
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5 sm:min-w-48">
            <label
              htmlFor="status-filter"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Company Status
            </label>
            <select
              id="status-filter"
              value={selectedStatus}
              onChange={(event) =>
                onStatusChange && onStatusChange(event.target.value)
              }
              disabled={isLoading}
              className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-colors hover:border-slate-400 focus:border-navy-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
            >
              <option value="">All Statuses ({statuses.length})</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={onClearFilters}
              disabled={isLoading || !hasActiveFilters}
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-navy-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700/20 disabled:cursor-not-allowed disabled:opacity-50 lg:w-auto"
            >
              Clear Filters
            </button>
          </div>
        </div>

        <div
          aria-live="polite"
          className="flex flex-col gap-0.5 border-t border-slate-100 pt-3 text-left lg:border-t-0 lg:pt-0 lg:text-right"
        >
          <p className="text-sm font-medium text-slate-800">
            {isLoading
              ? 'Loading directory…'
              : hasActiveCriteria
                ? `${matchingCount} ${matchingCount === 1 ? 'result' : 'results'} found`
                : `Showing ${rangeStart}–${rangeEnd} of ${totalCount} records`}
          </p>
          <p className="break-words text-xs text-slate-500">
            {hasActiveCriteria
              ? `Matching ${criteriaParts.join(' • ')}`
              : 'Use arrows below the table to browse all records.'}
          </p>
        </div>
      </div>
    </div>
  )
}

export default FilterBar
