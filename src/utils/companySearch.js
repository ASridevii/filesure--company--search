import Fuse from 'fuse.js'

export const MAX_QUERY_LENGTH = 200

/**
 * Weighted Fuse.js configuration tuned against the 600-company dataset.
 * - `name` carries the highest weight (0.60)
 * - `old_name` handles previous company names (0.25)
 * - `company_number` handles exact, partial, and near-match CINs (0.15)
 * - `ignoreLocation: true` matches substrings anywhere in each field
 * - `threshold: 0.22` catches minor typos without flooding unrelated results
 */
export const FUSE_OPTIONS = {
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 2,
  threshold: 0.22,
  keys: [
    { name: 'name', weight: 0.6 },
    { name: 'old_name', weight: 0.25 },
    { name: 'company_number', weight: 0.15 },
  ],
}

function normalizeComparable(value) {
  if (value === null || value === undefined) return ''
  return String(value).trim().replace(/\s+/g, ' ').toLowerCase()
}

function getRecordKey(record) {
  const cin = normalizeComparable(record?.company_number)
  return cin || record
}

function deduplicateRecords(records) {
  const seen = new Set()
  const unique = []
  for (const record of records) {
    const key = getRecordKey(record)
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(record)
    }
  }
  return unique
}

function hasSubstringMatch(record, normalizedQuery) {
  const name = normalizeComparable(record?.name)
  const oldName = normalizeComparable(record?.old_name)
  const cin = normalizeComparable(record?.company_number)

  return (
    name.includes(normalizedQuery) ||
    (oldName !== '' && oldName.includes(normalizedQuery)) ||
    cin.includes(normalizedQuery)
  )
}

/**
 * Safely trims, normalizes whitespace, and caps a search query at 200 chars.
 */
export function normalizeSearchQuery(rawQuery) {
  if (typeof rawQuery !== 'string') {
    return { query: '', isEmpty: true, wasTruncated: false }
  }

  const trimmed = rawQuery.trim().replace(/\s+/g, ' ')
  if (!trimmed) {
    return { query: '', isEmpty: true, wasTruncated: false }
  }

  const wasTruncated = trimmed.length > MAX_QUERY_LENGTH
  const query = wasTruncated ? trimmed.slice(0, MAX_QUERY_LENGTH) : trimmed

  return { query, isEmpty: false, wasTruncated }
}

/**
 * Builds a reusable Fuse.js search index from loaded company records.
 */
export function createCompanySearchIndex(companies = []) {
  return new Fuse(companies, FUSE_OPTIONS)
}

/**
 * Tiered company search:
 * 1. Exact full-field matches (CIN -> registered name -> previous name).
 *    When any exact match exists, only deduplicated exact matches are returned.
 * 2. Otherwise, Fuse.js handles partial and fuzzy matching, with exact
 *    substring (partial) matches ranked ahead of fuzzy typo matches and
 *    deduplicated by company CIN.
 */
export function searchCompanies(fuseIndex, companies = [], rawQuery = '') {
  const { query, isEmpty, wasTruncated } = normalizeSearchQuery(rawQuery)

  if (isEmpty) {
    return {
      query: '',
      isSearchActive: false,
      wasTruncated: false,
      matchType: 'none',
      results: companies,
    }
  }

  if (!/[\p{L}\p{N}]/u.test(query)) {
    return {
      query,
      isSearchActive: true,
      wasTruncated,
      matchType: 'none',
      results: [],
    }
  }

  const normalizedQuery = normalizeComparable(query)

  const exactCinMatches = []
  const exactNameMatches = []
  const exactOldNameMatches = []

  for (const company of companies) {
    const cin = normalizeComparable(company?.company_number)
    const name = normalizeComparable(company?.name)
    const oldName = normalizeComparable(company?.old_name)

    if (cin === normalizedQuery) {
      exactCinMatches.push(company)
    } else if (name === normalizedQuery) {
      exactNameMatches.push(company)
    } else if (oldName !== '' && oldName === normalizedQuery) {
      exactOldNameMatches.push(company)
    }
  }

  const exactMatches = deduplicateRecords([
    ...exactCinMatches,
    ...exactNameMatches,
    ...exactOldNameMatches,
  ])

  if (exactMatches.length > 0) {
    return {
      query,
      isSearchActive: true,
      wasTruncated,
      matchType: 'exact',
      results: exactMatches,
    }
  }

  if (!fuseIndex) {
    return {
      query,
      isSearchActive: true,
      wasTruncated,
      matchType: 'none',
      results: [],
    }
  }

  const fuseMatches = fuseIndex.search(query)
  const partialMatches = []
  const fuzzyMatches = []

  for (const match of fuseMatches) {
    if (hasSubstringMatch(match.item, normalizedQuery)) {
      partialMatches.push(match.item)
    } else {
      fuzzyMatches.push(match.item)
    }
  }

  const orderedResults = deduplicateRecords([
    ...partialMatches,
    ...fuzzyMatches,
  ])

  let matchType = 'none'
  if (partialMatches.length > 0) {
    matchType = 'partial'
  } else if (fuzzyMatches.length > 0) {
    matchType = 'fuzzy'
  }

  return {
    query,
    isSearchActive: true,
    wasTruncated,
    matchType,
    results: orderedResults,
  }
}
