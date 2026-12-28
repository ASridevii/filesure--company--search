export const DEFAULT_PAGE_SIZE = 20

/**
 * Slices a filtered list of company records into a single page and computes
 * safe display bounds and navigation flags.
 */
export function paginateRecords(
  records = [],
  requestedPage = 1,
  pageSize = DEFAULT_PAGE_SIZE
) {
  const safeList = Array.isArray(records) ? records : []
  const safePageSize =
    Number.isInteger(pageSize) && pageSize > 0 ? pageSize : DEFAULT_PAGE_SIZE
  const totalItems = safeList.length

  if (totalItems === 0) {
    return {
      items: [],
      currentPage: 1,
      totalPages: 0,
      totalItems: 0,
      rangeStart: 0,
      rangeEnd: 0,
      hasPreviousPage: false,
      hasNextPage: false,
    }
  }

  const totalPages = Math.ceil(totalItems / safePageSize)
  const numericPage = Number.isInteger(requestedPage) ? requestedPage : 1
  const currentPage = Math.min(Math.max(1, numericPage), totalPages)
  const startIndex = (currentPage - 1) * safePageSize
  const endIndex = Math.min(startIndex + safePageSize, totalItems)

  return {
    items: safeList.slice(startIndex, endIndex),
    currentPage,
    totalPages,
    totalItems,
    rangeStart: startIndex + 1,
    rangeEnd: endIndex,
    hasPreviousPage: currentPage > 1,
    hasNextPage: currentPage < totalPages,
  }
}

/**
 * Builds a compact list of page items (numbers and ellipsis tokens) showing
 * up to 5 nearby pages around `currentPage` along with first and last pages.
 * Example (15 of 30): [1, 'ellipsis-start', 13, 14, 15, 16, 17, 'ellipsis-end', 30]
 */
export function buildPageItems(currentPage, totalPages) {
  if (!Number.isInteger(totalPages) || totalPages <= 0) {
    return []
  }

  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const safeCurrent = Math.min(Math.max(1, currentPage), totalPages)
  let start
  let end

  if (safeCurrent <= 3) {
    start = 2
    end = 5
  } else if (safeCurrent === 4) {
    start = 2
    end = 6
  } else if (safeCurrent >= totalPages - 2) {
    start = totalPages - 4
    end = totalPages - 1
  } else if (safeCurrent === totalPages - 3) {
    start = totalPages - 5
    end = totalPages - 1
  } else {
    start = safeCurrent - 2
    end = safeCurrent + 2
  }

  const items = [1]

  if (start > 2) {
    items.push('ellipsis-start')
  }

  for (let page = start; page <= end; page += 1) {
    items.push(page)
  }

  if (end < totalPages - 1) {
    items.push('ellipsis-end')
  }

  items.push(totalPages)

  return items
}

/**
 * Validates raw user input for the "Go to page" field.
 * Accepts only positive whole numbers within [1, totalPages].
 */
export function parseGoToPageInput(rawInput, totalPages) {
  if (!Number.isInteger(totalPages) || totalPages < 1) {
    return {
      isValid: false,
      page: null,
      error: 'No pages are currently available.',
    }
  }

  const trimmed = typeof rawInput === 'string' ? rawInput.trim() : ''

  if (!trimmed) {
    return {
      isValid: false,
      page: null,
      error: `Enter a page number between 1 and ${totalPages}.`,
    }
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      isValid: false,
      page: null,
      error: `Enter a whole number between 1 and ${totalPages}.`,
    }
  }

  const page = Number(trimmed)
  if (!Number.isSafeInteger(page) || page < 1 || page > totalPages) {
    return {
      isValid: false,
      page: null,
      error: `Please enter a page between 1 and ${totalPages}.`,
    }
  }

  return {
    isValid: true,
    page,
    error: null,
  }
}
