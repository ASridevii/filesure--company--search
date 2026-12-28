function SearchHero({
  inputValue = '',
  onInputChange,
  onSearch,
  onClear,
  maxLength = 200,
  wasTruncated = false,
  isLoading = false,
  pulseKey = null,
}) {
  const handleSubmit = (event) => {
    event.preventDefault()
    if (onSearch) onSearch()
  }

  return (
    <section
      id="search"
      className="scroll-mt-16 border-b border-navy-950/20 bg-navy-900 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Corporate Intelligence Platform
          </p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            <span
              key={pulseKey ?? 'idle'}
              className={`inline-block origin-left ${
                pulseKey !== null ? 'heading-scale-pulse' : ''
              }`}
            >
              Indian Company Registry Search
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Look up registered companies, former names, Corporate Identification
            Numbers (CIN), incorporation dates, filing status, and paid-up
            capital from a structured corporate registry dataset.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-7 max-w-3xl"
          role="search"
          aria-label="Company registry search"
        >
          <div className="flex flex-col gap-2 rounded-lg bg-white p-2 shadow-sm sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <svg
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <label htmlFor="company-search-input" className="sr-only">
                Search by company name, previous name, or CIN
              </label>
              <input
                id="company-search-input"
                type="text"
                value={inputValue}
                onChange={(event) =>
                  onInputChange && onInputChange(event.target.value)
                }
                maxLength={maxLength}
                disabled={isLoading}
                autoComplete="off"
                placeholder="Search by registered name, previous name, or CIN..."
                className="h-11 w-full rounded-md bg-transparent pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700 disabled:cursor-not-allowed disabled:text-slate-400"
              />
              {inputValue.length > 0 && (
                <button
                  type="button"
                  onClick={onClear}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12" />
                    <path d="M18 6L6 18" />
                  </svg>
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="h-11 shrink-0 rounded-md bg-navy-800 px-6 text-sm font-medium text-white transition-colors hover:bg-navy-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              Search
            </button>
          </div>

          <div className="mt-2.5 flex flex-col gap-1 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Supports exact, partial, and fuzzy matching across registered
              names, previous names, and CIN numbers.
            </p>
            {(wasTruncated || inputValue.length >= maxLength) && (
              <p className="shrink-0 font-medium text-amber-200">
                Maximum query length: {maxLength} characters
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}

export default SearchHero
