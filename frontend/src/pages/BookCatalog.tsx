import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import BookCard from '../components/books/BookCard'
import EmptyState from '../components/common/EmptyState'
import Pagination from '../components/common/Pagination'
import { getBooks } from '../../actions/books.actions'
import type { CatalogBook } from '../types/book'
import { bookCategories, bookFormats } from '../types/book'

const pageSize = 10

interface CatalogRequestState {
  key: string
  books: CatalogBook[]
  totalBooks: number
  totalPages: number
  error?: string
}

function BookCatalog() {
  const [requestState, setRequestState] = useState<CatalogRequestState | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? ''
  const format = searchParams.get('format') ?? ''
  const availability = searchParams.get('availability') ?? 'all'
  const requestedPage = Math.max(1, Number(searchParams.get('page')) || 1)
  const requestKey = JSON.stringify([query, category, format, availability, requestedPage, reloadToken])
  const isLoading = requestState?.key !== requestKey
  const loadError = !isLoading ? requestState?.error ?? '' : ''
  const books = !isLoading && !loadError ? requestState?.books ?? [] : []
  const totalBooks = !isLoading && !loadError ? requestState?.totalBooks ?? 0 : 0
  const totalPages = !isLoading && !loadError ? requestState?.totalPages ?? 1 : 1

  useEffect(() => {
    let isCurrentRequest = true

    getBooks({
      search: query,
      category,
      format,
      availability: availability === 'available' ? 'available' : 'all',
      page: requestedPage,
      limit: pageSize,
    })
      .then((result) => {
        if (!isCurrentRequest) return
        setRequestState({
          key: requestKey,
          books: result.books,
          totalBooks: result.pagination.totalBooks,
          totalPages: result.pagination.totalPages,
        })
        if (result.pagination.currentPage !== requestedPage) {
          setSearchParams((current) => {
            const next = new URLSearchParams(current)
            next.set('page', String(result.pagination.currentPage))
            next.set('limit', String(pageSize))
            return next
          }, { replace: true })
        }
      })
      .catch((error: unknown) => {
        if (!isCurrentRequest) return
        setRequestState({
          key: requestKey,
          books: [],
          totalBooks: 0,
          totalPages: 1,
          error: error instanceof Error ? error.message : 'Unable to load books from the database.',
        })
      })

    return () => {
      isCurrentRequest = false
    }
  }, [availability, category, format, query, reloadToken, requestedPage, requestKey, setSearchParams])

  const page = requestedPage

  function updateFilter(key: string, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set(key, value)
      else next.delete(key)
      next.set('page', '1')
      next.set('limit', String(pageSize))
      return next
    })
  }

  function changePage(nextPage: number) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      next.set('page', String(nextPage))
      next.set('limit', String(pageSize))
      return next
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function clearFilters() {
    setSearchParams({ page: '1', limit: String(pageSize) })
  }

  return (
    <section className="mx-auto w-[min(1120px,calc(100%-64px))] pb-20 pt-12 max-[700px]:w-[min(100%-36px,540px)] max-[700px]:pt-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="mb-2 mt-2 font-display text-4xl font-medium tracking-tight">Find a book</h1>
          <p className="mb-0 text-sm text-muted">Search the database catalog and explore available formats.</p>
        </div>
        <Link className="text-sm font-semibold text-green underline-offset-4 hover:underline" to="/rentals">My rentals</Link>
      </div>

      <div className="mb-8 rounded border border-line bg-white p-4">
        <div className="grid grid-cols-4 gap-3 max-[700px]:grid-cols-1">
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink">
            Search books
            <input
              className="min-h-11 rounded border border-line bg-paper px-3 text-sm font-normal outline-none focus:border-green focus:ring-2 focus:ring-green/15"
              type="search"
              value={query}
              onChange={(event) => updateFilter('q', event.target.value)}
              placeholder="Title, author, or description"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink">
            Category
            <select className="min-h-11 rounded border border-line bg-paper px-3 text-sm font-normal outline-none focus:border-green focus:ring-2 focus:ring-green/15" value={category} onChange={(event) => updateFilter('category', event.target.value)}>
              <option value="">All categories</option>
              {bookCategories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink">
            Format
            <select className="min-h-11 rounded border border-line bg-paper px-3 text-sm font-normal outline-none focus:border-green focus:ring-2 focus:ring-green/15" value={format} onChange={(event) => updateFilter('format', event.target.value)}>
              <option value="">All formats</option>
              {bookFormats.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink">
            Availability
            <select className="min-h-11 rounded border border-line bg-paper px-3 text-sm font-normal outline-none focus:border-green focus:ring-2 focus:ring-green/15" value={availability} onChange={(event) => updateFilter('availability', event.target.value)}>
              <option value="all">All books</option>
              <option value="available">Available now</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <p className="mb-0 text-xs text-muted" aria-live="polite">
            {totalBooks} {totalBooks === 1 ? 'book' : 'books'} in the catalog
          </p>
          {(query || category || format || availability !== 'all') && (
            <button className="text-xs font-semibold text-green underline underline-offset-4" type="button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <p className="py-12 text-center text-sm text-muted" role="status">Loading books...</p>
      ) : loadError ? (
        <div className="rounded border border-[#e4c4bf] bg-[#fbf0ee] px-5 py-6 text-center" role="alert">
          <p className="mb-4 text-sm text-[#913f35]">{loadError}</p>
          <button
            className="font-semibold text-green underline underline-offset-4"
            type="button"
            onClick={() => setReloadToken((token) => token + 1)}
          >
            Try again
          </button>
        </div>
      ) : books.length > 0 ? (
        <div className="grid grid-cols-3 gap-x-6 gap-y-10 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
          {books.map((book) => <BookCard key={book.id} book={book} />)}
        </div>
      ) : (
        <EmptyState title="No books found" description="Try a different search or clear some filters to see more books." action={<button className="font-semibold text-green underline underline-offset-4" type="button" onClick={clearFilters}>Clear filters</button>} />
      )}

      {!isLoading && !loadError && books.length > 0 && (
        <Pagination page={page} totalPages={totalPages} onPageChange={changePage} />
      )}
      <p className="mb-0 mt-8 text-center text-xs text-muted">
        Book details, availability, and rental fees are loaded from the database.
      </p>
    </section>
  )
}

export default BookCatalog
