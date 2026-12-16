import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'
import BookCover from '../components/books/BookCover'
import { useRentalCart } from '../context/useRentalCart'
import { books } from '../data/books'
import { formatDemoFee } from '../utils/formatDemoFee'

function RentalCart() {
  const { items, storageError, isLoading, retrySync, updateQuantity, removeItem } = useRentalCart()
  const cartItems = items.flatMap((item) => {
    const book = item.book ?? books.find((entry) => entry.id === item.bookId)
    return book ? [{ ...item, book }] : []
  })
  const hasCompleteFees = cartItems.every((item) => item.book.rentalFee !== undefined)
  const estimatedTotal = cartItems.reduce((total, item) => total + (item.book.rentalFee ?? 0) * item.quantity, 0)

  return (
    <section className="mx-auto w-[min(1120px,calc(100%-64px))] pb-20 pt-12 max-[700px]:w-[min(100%-36px,540px)] max-[700px]:pt-8">
      <div className="mb-8">
        <span className="text-[10px] font-bold uppercase tracking-[1.15px] text-muted">Your selections</span>
        <h1 className="mb-2 mt-2 font-display text-4xl font-medium tracking-tight">Rental <em className="text-green">cart.</em></h1>
        <p className="mb-0 text-sm text-muted">Guest carts are saved in this browser; signed-in carts are saved to your account.</p>
      </div>

      {storageError && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded border border-[#e4c4bf] bg-[#fbf0ee] px-4 py-3 text-sm text-[#913f35]" role="alert">
          <span>{storageError}</span>
          <button className="font-semibold underline underline-offset-4" type="button" onClick={retrySync}>Retry</button>
        </div>
      )}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-muted" role="status">Loading your saved cart...</p>
      ) : cartItems.length === 0 ? (
        <EmptyState
          title="Your cart is waiting for a good book"
          description="Browse the catalog and add a title to your rental cart."
          action={<Link className="inline-flex min-h-11 items-center rounded bg-green px-5 text-sm font-semibold text-white hover:bg-[#203a2c]" to="/books">Browse books</Link>}
        />
      ) : (
        <div className="grid grid-cols-[1fr_320px] items-start gap-8 max-[800px]:grid-cols-1">
          <div className="space-y-4">
            {cartItems.map((item) => (
              <article className="grid grid-cols-[92px_1fr] gap-5 rounded border border-line bg-white p-4 max-[500px]:grid-cols-[72px_1fr] max-[500px]:gap-3 max-[500px]:p-3" key={`${item.book.id}-${item.format}`}>
                <BookCover book={item.book} className="w-full p-2 text-[10px]" />
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="mb-1 font-display text-lg font-medium">{item.book.title}</h2>
                      <p className="mb-1 text-xs text-muted">by {item.book.author}</p>
                      <p className="mb-0 text-xs text-muted">{item.format}</p>
                    </div>
                    <button
                      className="shrink-0 rounded px-2 py-1 text-xs font-semibold text-[#913f35] underline underline-offset-4 hover:bg-[#fbf0ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                      type="button"
                      onClick={() => removeItem(item.book.id, item.format)}
                      aria-label={`Remove ${item.book.title} from cart`}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                    <label className="text-xs font-semibold">
                      Quantity
                      <input
                        className="mt-1 block min-h-10 w-24 rounded border border-line bg-paper px-2 text-sm outline-none focus:border-green focus:ring-2 focus:ring-green/15"
                        type="number"
                        min={1}
                        max={item.book.availableCopies}
                        value={item.quantity}
                        onChange={(event) => {
                          const nextQuantity = Number(event.target.value)
                          if (Number.isInteger(nextQuantity) && nextQuantity >= 1) {
                            updateQuantity(item.book.id, item.format, nextQuantity)
                          }
                        }}
                      />
                    </label>
                    {item.book.rentalFee !== undefined && (
                      <span className="text-xs text-muted">
                        Rental fee: {formatDemoFee(item.book.rentalFee)} / copy
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
            <Link className="inline-block pt-2 text-sm font-semibold text-green underline underline-offset-4" to="/books">← Continue browsing</Link>
          </div>

          <aside className="rounded border border-line bg-white p-5">
            <h2 className="mb-4 font-display text-xl font-medium">Cart summary</h2>
            <div className="flex justify-between gap-4 border-t border-line py-3 text-sm">
              <span className="text-muted">Books</span>
              <span>{cartItems.reduce((count, item) => count + item.quantity, 0)}</span>
            </div>
            <div className="flex justify-between gap-4 border-t border-line py-3 text-sm font-semibold">
              <span>Estimated total</span>
              <span>{hasCompleteFees ? formatDemoFee(estimatedTotal) : 'To be confirmed'}</span>
            </div>
            <p className="mb-4 text-xs leading-5 text-muted">
              {hasCompleteFees
                ? 'Rental fees are in USD. No payment is collected during mock checkout.'
                : 'Rental fees are confirmed when you place the order.'}
            </p>
            <Link className="flex min-h-11 items-center justify-center rounded bg-green px-4 text-sm font-semibold text-white transition-colors hover:bg-[#203a2c]" to="/checkout">
              Review checkout
            </Link>
          </aside>
        </div>
      )}
    </section>
  )
}

export default RentalCart
