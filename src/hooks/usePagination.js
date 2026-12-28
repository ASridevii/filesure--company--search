import { useCallback, useMemo, useState } from 'react'
import { DEFAULT_PAGE_SIZE, paginateRecords } from '../utils/pagination.js'

/**
 * Manages client-side pagination on top of already searched and filtered
 * records. Automatically returns to page 1 on the very same render whenever
 * `resetKey` (search query or filter values) changes.
 */
export function usePagination(
  records = [],
  pageSize = DEFAULT_PAGE_SIZE,
  resetKey = ''
) {
  const [pageState, setPageState] = useState({
    key: resetKey,
    page: 1,
  })

  const activePage = pageState.key === resetKey ? pageState.page : 1

  const pagination = useMemo(() => {
    return paginateRecords(records, activePage, pageSize)
  }, [records, activePage, pageSize])

  const goToPage = useCallback(
    (targetPage) => {
      const maxPage = Math.max(1, Math.ceil(records.length / pageSize))
      const numeric = Number.isInteger(targetPage) ? targetPage : 1
      const clamped = Math.min(Math.max(1, numeric), maxPage)
      setPageState({
        key: resetKey,
        page: clamped,
      })
    },
    [resetKey, records.length, pageSize]
  )

  const goToPreviousPage = useCallback(() => {
    setPageState((prev) => {
      const current = prev.key === resetKey ? prev.page : 1
      return {
        key: resetKey,
        page: Math.max(1, current - 1),
      }
    })
  }, [resetKey])

  const goToNextPage = useCallback(() => {
    setPageState((prev) => {
      const current = prev.key === resetKey ? prev.page : 1
      const maxPage = Math.max(1, Math.ceil(records.length / pageSize))
      return {
        key: resetKey,
        page: Math.min(maxPage, current + 1),
      }
    })
  }, [resetKey, records.length, pageSize])

  const resetPage = useCallback(() => {
    setPageState({ key: resetKey, page: 1 })
  }, [resetKey])

  return {
    ...pagination,
    goToPage,
    goToPreviousPage,
    goToNextPage,
    resetPage,
  }
}
