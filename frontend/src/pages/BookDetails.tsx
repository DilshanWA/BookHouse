import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BookCover from '../components/books/BookCover'
import { BookNotFoundError, getBookById } from '../../actions/books.actions'
import { useRentalCart } from '../context/useRentalCart'
import { useAuth } from '../context/useAuth'
import type { BookFormat, CatalogBook } from '../types/book'

type BookDetailsState =
  | { bookId: string; status: 'not-found' }
  | { bookId: string; status: 'error'; message: string }
  | { bookId: string; status: 'loaded'; book: CatalogBook }

function BookDetails() {
  const { bookId } = useParams()
  const [pageState, setPageState] = useState<BookDetailsState | null>(null)
  const [retryToken, setRetryToken] = useState(0)

  useEffect(() => {
    if (!bookId) return

    let isCurrentRequest = true
    getBookById(bookId)
      .then((book) => {
        if (isCurrentRequest) setPageState({ bookId, status: 'loaded', book })
      })
      .catch((error: unknown) => {
        if (!isCurrentRequest) return
        if (error instanceof BookNotFoundError) {
          setPageState({ bookId, status: 'not-found' })
        } else {
          setPageState({
            bookId,
            status: 'error',
            message: error instanceof Error ? error.message : 'Unable to load this book.',
          })
        }
      })

    return () => {
      isCurrentRequest = false
    }
  }, [bookId, retryToken])

  const { addItem } = useRentalCart()
  const { user } = useAuth()
  const [selectedFormat, setSelectedFormat] = useState<BookFormat | ''>('')
  const [quantity, setQuantity] = useState(1)
  const [feedback, setFeedback] = useState('')
  const currentState = pageState?.bookId === bookId
    ? pageState
    : null

  if (!bookId || !currentState) {
    return (
      <section className="mx-auto w-[min(1120px,calc(100%-64px))] py-16 text-center max-[700px]:w-[min(100%-36px,540px)]">
        <p className="text-sm text-muted" role="status">Loading book details...</p>
      </section>
    )
  }

  if (currentState.status === 'not-found') {
    return (
      <section className="mx-auto w-[min(1120px,calc(100%-64px))] py-16 max-[700px]:w-[min(100%-36px,540px)]">
        <h1 className="font-display text-3xl">We couldn&apos;t find that book.</h1>
        <Link className="font-semibold text-green underline underline-offset-4" to="/books">Back to the catalog</Link>
      </section>
    )
  }

  if (currentState.status === 'error') {
    return (
      <section className="mx-auto w-[min(1120px,calc(100%-64px))] py-16 max-[700px]:w-[min(100%-36px,540px)]">
        <p className="mb-4 text-sm text-[#913f35]" role="alert">{currentState.message}</p>
        <button
          className="mr-5 font-semibold text-green underline underline-offset-4"
          type="button"
          onClick={() => {
            setPageState(null)
            setRetryToken((token) => token + 1)
          }}
        >
          Try again
        </button>
        <Link className="font-semibold text-green underline underline-offset-4" to="/books">Back to the catalog</Link>
      </section>
    )
  }

  const book = currentState.book
  const format = book.formats.includes(selectedFormat) ? selectedFormat : book.formats[0] ?? ''

  function handleAdd() {
    if (!format) return
    const error = addItem(book.id, format as BookFormat, quantity, book)
    setFeedback(error ?? `${quantity} ${quantity === 1 ? 'copy' : 'copies'} added to your ${user ? 'account' : 'guest'} cart.`)
  }

  return (
    <section className="mx-auto w-[min(1120px,calc(100%-64px))] pb-20 pt-10 max-[700px]:w-[min(100%-36px,540px)]">
      <Link className="text-sm font-semibold text-green underline-offset-4 hover:underline" to="/books">← Back to catalog</Link>
      <div className="mt-8 grid grid-cols-[minmax(220px,0.7fr)_1.3fr] items-start gap-12 max-[700px]:grid-cols-1 max-[700px]:gap-7">
        <BookCover book={book} className="mx-auto w-full max-w-[330px]" />
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">{book.category}</span>
          <h1 className="mb-2 mt-3 font-display text-4xl font-medium leading-tight tracking-tight">{book.title}</h1>
          <p className="mb-6 text-base text-muted">by {book.author}</p>
          <p className="max-w-2xl text-sm leading-7 text-ink">{book.description}</p>
          <div className="my-7 flex flex-wrap gap-2">
            {book.formats.map((item) => (
              <span className="rounded-full border border-line bg-white px-3 py-1.5 text-xs text-ink" key={item}>{item}</span>
            ))}
          </div>
          <p className={`mb-6 text-sm font-semibold ${book.availableCopies > 0 ? 'text-green' : 'text-[#913f35]'}`}>
            {book.availableCopies > 0
              ? `${book.availableCopies} ${book.availableCopies === 1 ? 'copy' : 'copies'} available in the database`
              : 'No copies currently available'}
          </p>

          <div className="max-w-md rounded border border-line bg-white p-5">
            <label className="mb-2 block text-xs font-semibold" htmlFor="book-format">Choose a format</label>
            <select
              className="mb-4 min-h-11 w-full rounded border border-line bg-paper px-3 text-sm outline-none focus:border-green focus:ring-2 focus:ring-green/15"
              id="book-format"
              value={format}
              onChange={(event) => setSelectedFormat(event.target.value as BookFormat)}
            >
              {book.formats.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <label className="mb-2 block text-xs font-semibold" htmlFor="book-quantity">Quantity</label>
            <input
              className="mb-4 min-h-11 w-full rounded border border-line bg-paper px-3 text-sm outline-none focus:border-green focus:ring-2 focus:ring-green/15 disabled:opacity-50"
              id="book-quantity"
              type="number"
              min={1}
              max={book.availableCopies}
              value={quantity}
              disabled={book.availableCopies === 0}
              onChange={(event) => setQuantity(Math.min(book.availableCopies, Math.max(1, Number(event.target.value) || 1)))}
            />
            <button
              className="min-h-11 w-full rounded bg-green px-4 text-sm font-semibold text-white transition-colors hover:bg-[#203a2c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              disabled={book.availableCopies === 0 || !format}
              onClick={handleAdd}
            >
              Add to rental cart
            </button>
            <p className="mb-0 mt-3 text-xs leading-5 text-muted" role="status" aria-live="polite">{feedback}</p>
          </div>
          <p className="mb-0 mt-5 text-xs leading-5 text-muted">
            Rental fees are charged per copy for a 14-day rental. Mock checkout does not collect payment.
          </p>
        </div>
      </div>
    </section>
  )
}

export default BookDetails
