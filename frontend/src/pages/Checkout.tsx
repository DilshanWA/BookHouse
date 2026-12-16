import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import EmptyState from '../components/common/EmptyState'
import { useRentalCart } from '../context/useRentalCart'
import { useAuth } from '../context/useAuth'
import { books } from '../data/books'
import { formatDemoFee } from '../utils/formatDemoFee'
import { checkoutRentalOrder } from '../../actions/order.actions'
import type { RentalOrder } from '../types/order'

function Checkout() {
  const { items, isLoading, hasUnsavedChanges, storageError, clearCart } = useRentalCart()
  const { user, isLoading: isAuthLoading } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [completedOrder, setCompletedOrder] = useState<RentalOrder | null>(null)
  const [emailSent, setEmailSent] = useState(false)
  const cartItems = items.flatMap((item) => {
    const book = item.book ?? books.find((entry) => entry.id === item.bookId)
    return book ? [{ ...item, book }] : []
  })
  const hasCompleteFees = cartItems.every((item) => item.book.rentalFee !== undefined)
  const estimatedTotal = cartItems.reduce((total, item) => total + (item.book.rentalFee ?? 0) * item.quantity, 0)

  async function handleCheckout() {
    setIsSubmitting(true)
    setErrorMessage('')
    try {
      const response = await checkoutRentalOrder()
      clearCart()
      setCompletedOrder(response.data)
      setEmailSent(response.emailSent)
    } catch (error: unknown) {
      const message = axios.isAxiosError<{ message?: unknown }>(error) &&
        typeof error.response?.data?.message === 'string'
        ? error.response.data.message
        : error instanceof Error ? error.message : 'Unable to complete checkout. Please try again.'
      setErrorMessage(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (completedOrder) {
    return (
      <section className="mx-auto w-[min(920px,calc(100%-64px))] pb-20 pt-16 max-[700px]:w-[min(100%-36px,540px)]">
        <div className="rounded border border-[#d7e5d7] bg-[#f0f6ef] p-6">
          <h1 className="mb-3 font-display text-3xl font-medium text-green">Rental confirmed</h1>
          <p className="mb-2 text-sm">Order <strong>{completedOrder.id}</strong> is confirmed.</p>
          <p className="mb-2 text-sm">Due date: {new Date(completedOrder.dueDate).toLocaleDateString()}</p>
          <p className="mb-4 text-sm">Total rental fee: {formatDemoFee(completedOrder.totalFee)}</p>
          <p className="mb-5 text-sm" role="status">
            {emailSent
              ? 'A confirmation email has been sent to your account email.'
              : 'Your order was saved, but we could not send the confirmation email. Please check the server SMTP settings.'}
          </p>
          <Link className="font-semibold text-green underline underline-offset-4" to="/rentals">View rental orders</Link>
        </div>
      </section>
    )
  }

  if (isAuthLoading || isLoading) {
    return (
      <section className="mx-auto w-[min(920px,calc(100%-64px))] py-16 text-center max-[700px]:w-[min(100%-36px,540px)]">
        <p className="text-sm text-muted" role="status">Loading your checkout...</p>
      </section>
    )
  }

  if (!user) {
    return (
      <section className="mx-auto w-[min(920px,calc(100%-64px))] py-16 max-[700px]:w-[min(100%-36px,540px)]">
        <EmptyState
          title="Sign in to place your rental"
          description="You can browse and build a guest cart, but an account is needed to save a rental order."
          action={<Link className="font-semibold text-green underline underline-offset-4" to="/login">Log in to continue</Link>}
        />
      </section>
    )
  }

  if (cartItems.length === 0) {
    return (
      <section className="mx-auto w-[min(1120px,calc(100%-64px))] py-16 max-[700px]:w-[min(100%-36px,540px)]">
        <EmptyState
          title="There’s nothing to review yet"
          description="Add a book to your rental cart before opening checkout."
          action={<Link className="font-semibold text-green underline underline-offset-4" to="/books">Browse books</Link>}
        />
      </section>
    )
  }

  return (
    <section className="mx-auto w-[min(920px,calc(100%-64px))] pb-20 pt-12 max-[700px]:w-[min(100%-36px,540px)] max-[700px]:pt-8">
      <Link className="text-sm font-semibold text-green underline-offset-4 hover:underline" to="/cart">← Back to cart</Link>
      <div className="mb-8 mt-6">
        <span className="text-[10px] font-bold uppercase tracking-[1.15px] text-muted">Final review</span>
        <h1 className="mb-2 mt-2 font-display text-4xl font-medium tracking-tight">Rental <em className="text-green">checkout.</em></h1>
        <p className="mb-0 max-w-2xl text-sm leading-6 text-muted">
          This mock checkout takes no payment. Your order is saved with a 14-day due date and the rental fee shown below.
        </p>
      </div>

      <div className="grid grid-cols-[1fr_300px] items-start gap-8 max-[700px]:grid-cols-1">
        <div className="overflow-hidden rounded border border-line bg-white">
          <h2 className="border-b border-line px-5 py-4 font-display text-xl font-medium">Rental summary</h2>
          {cartItems.map((item) => (
            <div className="flex items-start justify-between gap-5 border-b border-line px-5 py-4 last:border-b-0" key={`${item.book.id}-${item.format}`}>
              <div>
                <h3 className="mb-1 text-sm font-semibold">{item.book.title}</h3>
                <p className="mb-0 text-xs text-muted">{item.format} · Quantity {item.quantity}</p>
              </div>
              <span className="whitespace-nowrap text-sm">
                {item.book.rentalFee === undefined
                  ? 'Fee to be confirmed'
                  : formatDemoFee(item.book.rentalFee * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <aside className="rounded border border-line bg-white p-5">
          <h2 className="mb-4 font-display text-xl font-medium">Estimate</h2>
          <div className="mb-4 flex justify-between border-t border-line py-3 text-sm font-semibold">
            <span>Total rental fee</span>
            <span>{hasCompleteFees ? formatDemoFee(estimatedTotal) : 'To be confirmed'}</span>
          </div>
          <p className="mb-5 text-xs leading-5 text-muted">USD rental fees. No real payment is taken.</p>
          {storageError && <p className="mb-4 text-xs text-[#913f35]" role="alert">{storageError}</p>}
          {errorMessage && <p className="mb-4 text-sm text-[#913f35]" role="alert">{errorMessage}</p>}
          <button
            className="min-h-11 w-full rounded bg-green px-4 text-sm font-semibold text-white transition-colors hover:bg-[#203a2c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            onClick={() => void handleCheckout()}
            disabled={isSubmitting || isLoading || hasUnsavedChanges}
          >
            {isSubmitting ? 'Placing rental...' : 'Place rental order'}
          </button>
        </aside>
      </div>
    </section>
  )
}

export default Checkout
