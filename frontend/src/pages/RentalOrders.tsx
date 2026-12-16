import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getRentalOrders } from '../../actions/order.actions'
import EmptyState from '../components/common/EmptyState'
import { useAuth } from '../context/useAuth'
import { formatDemoFee } from '../utils/formatDemoFee'
import type { RentalOrder } from '../types/order'

interface OrdersRequestState {
  key: string
  orders: RentalOrder[]
  error?: string
}

function RentalOrders() {
  const { user, isLoading: isAuthLoading } = useAuth()
  const [requestState, setRequestState] = useState<OrdersRequestState | null>(null)
  const [retryToken, setRetryToken] = useState(0)
  const userId = user?.id ?? ''
  const requestKey = `${userId}:${retryToken}`
  const isLoading = isAuthLoading || Boolean(userId && requestState?.key !== requestKey)
  const orders = requestState?.key === requestKey ? requestState.orders : []
  const errorMessage = requestState?.key === requestKey ? requestState.error ?? '' : ''

  useEffect(() => {
    if (isAuthLoading || !userId) return

    let isCurrentRequest = true
    getRentalOrders()
      .then((result) => {
        if (isCurrentRequest) setRequestState({ key: requestKey, orders: result })
      })
      .catch((error: unknown) => {
        if (isCurrentRequest) {
          setRequestState({
            key: requestKey,
            orders: [],
            error: error instanceof Error ? error.message : 'Unable to load your rental orders.',
          })
        }
      })

    return () => {
      isCurrentRequest = false
    }
  }, [isAuthLoading, requestKey, userId])

  if (isAuthLoading) {
    return <p className="py-16 text-center text-sm text-muted" role="status">Loading your account...</p>
  }

  if (!user) {
    return (
      <section className="mx-auto w-[min(920px,calc(100%-64px))] pb-20 pt-12 max-[700px]:w-[min(100%-36px,540px)] max-[700px]:pt-8">
        <EmptyState
          title="Sign in to view your rental orders"
          description="Rental history is saved to your BookHouse account."
          action={<Link className="font-semibold text-green underline underline-offset-4" to="/login">Log in</Link>}
        />
      </section>
    )
  }

  return (
    <section className="mx-auto w-[min(920px,calc(100%-64px))] pb-20 pt-12 max-[700px]:w-[min(100%-36px,540px)] max-[700px]:pt-8">
      <div className="mb-8">
        <h1 className="mb-2 mt-2 font-display text-4xl font-medium tracking-tight">My rental orders</h1>
        <p className="mb-0 max-w-2xl text-sm leading-6 text-muted">Confirmed rentals and due dates for {user.name}.</p>
      </div>

      {errorMessage && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded border border-[#e4c4bf] bg-[#fbf0ee] px-4 py-3 text-sm text-[#913f35]" role="alert">
          <span>{errorMessage}</span>
          <button className="font-semibold underline underline-offset-4" type="button" onClick={() => setRetryToken((token) => token + 1)}>Retry</button>
        </div>
      )}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-muted" role="status">Loading rental orders...</p>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No rental orders yet"
          description="Place a rental order from your cart and it will appear here."
          action={<Link className="font-semibold text-green underline underline-offset-4" to="/books">Browse books</Link>}
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article className="rounded border border-line bg-white p-5" key={order.id}>
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                <div>
                  <h2 className="mb-1 font-display text-xl font-medium">Order {order.id}</h2>
                  <p className="mb-0 text-xs text-muted">Placed {new Date(order.orderDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="mb-1 font-semibold">{formatDemoFee(order.totalFee)}</p>
                  <p className="mb-0 text-xs text-muted">Due {new Date(order.dueDate).toLocaleDateString()}</p>
                </div>
              </div>
              <ul className="mb-0 space-y-3 pl-5">
                {order.books.map((book) => (
                  <li className="text-sm" key={`${book.bookId}-${book.format}`}>
                    <span className="font-semibold">{book.title}</span>
                    <span className="text-muted"> · {book.format} × {book.quantity} · {formatDemoFee(book.totalFee)}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default RentalOrders
