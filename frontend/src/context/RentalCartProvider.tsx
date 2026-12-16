import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { books } from '../data/books'
import { bookFormats } from '../types/book'
import type { BookFormat, CatalogBook } from '../types/book'
import { getUserCart, saveUserCart } from '../../actions/cart.actions'
import { useAuth } from './useAuth'
import { RentalCartContext } from './rentalCartContext'
import type { RentalCartContextValue, RentalCartItem } from './rentalCartContext'

const storageKey = 'bookhouse-guest-rental-cart'

function isCatalogBook(value: unknown): value is CatalogBook {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.author === 'string' &&
    typeof candidate.description === 'string' &&
    typeof candidate.category === 'string' &&
    Array.isArray(candidate.formats) &&
    candidate.formats.every((format) => typeof format === 'string') &&
    Number.isInteger(candidate.availableCopies) &&
    typeof candidate.coverColor === 'string' &&
    (candidate.rentalFee === undefined || (typeof candidate.rentalFee === 'number' && Number.isFinite(candidate.rentalFee)))
  )
}

interface StoredCart {
  items: RentalCartItem[]
  error: string | null
}

interface CartSyncState {
  userId: string | null
  status: 'ready' | 'loading' | 'error'
}

function isRentalCartItem(value: unknown): value is RentalCartItem {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  const book = isCatalogBook(candidate.book) && candidate.book.id === candidate.bookId
    ? candidate.book
    : books.find((entry) => entry.id === candidate.bookId)

  return Boolean(
    typeof candidate.bookId === 'string' &&
    typeof candidate.format === 'string' &&
    book &&
    book.formats.includes(candidate.format as BookFormat) &&
    bookFormats.includes(candidate.format as BookFormat) &&
    Number.isInteger(candidate.quantity) &&
    (candidate.quantity as number) > 0 &&
    (candidate.quantity as number) <= book.availableCopies,
  )
}

function readGuestCart(): StoredCart {
  try {
    const stored = window.localStorage.getItem(storageKey)
    if (!stored) return { items: [], error: null }

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      return { items: [], error: 'Your saved cart could not be read. It has been cleared.' }
    }

    const items = parsed.filter(isRentalCartItem)
    return {
      items,
      error: items.length === parsed.length ? null : 'Some unavailable items were removed from your saved cart.',
    }
  } catch {
    return { items: [], error: 'Your saved cart could not be loaded. A new cart is ready.' }
  }
}

function mergeGuestCart(userItems: RentalCartItem[], guestItems: RentalCartItem[]) {
  const merged: RentalCartItem[] = []
  let droppedItems = false

  for (const userItem of userItems) {
    const availableCopies = userItem.book?.availableCopies ?? 0
    if (availableCopies === 0) {
      droppedItems = true
      continue
    }

    const quantity = Math.min(userItem.quantity, availableCopies)
    if (quantity < userItem.quantity) droppedItems = true
    merged.push({ ...userItem, quantity })
  }

  for (const guestItem of guestItems) {
    const existing = merged.find((item) => item.bookId === guestItem.bookId && item.format === guestItem.format)
    const availableCopies = existing?.book?.availableCopies ?? guestItem.book?.availableCopies ?? 0

    if (!existing) {
      if (availableCopies === 0) {
        droppedItems = true
        continue
      }
      merged.push({ ...guestItem, quantity: Math.min(guestItem.quantity, availableCopies) })
      if (guestItem.quantity > availableCopies) droppedItems = true
      continue
    }

    const quantity = Math.min(existing.quantity + guestItem.quantity, Math.max(availableCopies, existing.quantity))
    if (quantity < existing.quantity + guestItem.quantity) droppedItems = true
    existing.quantity = quantity
  }

  return { items: merged, droppedItems }
}

export function RentalCartProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: isAuthLoading } = useAuth()
  const [initialCart] = useState(readGuestCart)
  const [items, setItems] = useState(initialCart.items)
  const [storageError, setStorageError] = useState<string | null>(initialCart.error)
  const [syncState, setSyncState] = useState<CartSyncState>({ userId: null, status: 'ready' })
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)
  const [retryToken, setRetryToken] = useState(0)
  const saveQueue = useRef<Promise<void>>(Promise.resolve())
  const saveVersion = useRef(0)
  const userId = user?.id ?? null
  const isLoading = isAuthLoading || syncState.userId !== userId || syncState.status === 'loading'
  const isUserCartReady = Boolean(user && syncState.userId === user.id && syncState.status === 'ready')

  const retrySync = useCallback(() => {
    if (user && loadedUserId === user.id) {
      setSyncState({ userId: user.id, status: 'loading' })
      setHasUnsavedChanges(true)
      const version = ++saveVersion.current
      saveQueue.current = saveQueue.current
        .then(() => saveUserCart(items))
        .then(() => {
          setStorageError(null)
          if (version === saveVersion.current) {
            setHasUnsavedChanges(false)
            setSyncState({ userId: user.id, status: 'ready' })
            try {
              window.localStorage.removeItem(storageKey)
            } catch {
              setStorageError('Your account cart was saved, but the guest cart could not be cleared from this browser.')
            }
          }
        })
        .catch((error: unknown) => {
          console.error('Unable to retry saving the account cart:', error)
          setStorageError('Your cart still could not be saved to your account.')
          if (version === saveVersion.current) {
            setHasUnsavedChanges(true)
            setSyncState({ userId: user.id, status: 'error' })
          }
        })
      return
    }
    setSyncState({ userId, status: 'loading' })
    setRetryToken((token) => token + 1)
  }, [items, loadedUserId, user, userId])

  useEffect(() => {
    if (isAuthLoading) return

    let isCurrentRequest = true
    const synchronizeCart = async () => {
      await Promise.resolve()
      const guestCart = readGuestCart()
      if (!userId) {
        if (!isCurrentRequest) return
        setItems(guestCart.items)
        setStorageError(guestCart.error)
        setHasUnsavedChanges(false)
        setLoadedUserId(null)
        setSyncState({ userId: null, status: 'ready' })
        return
      }

      let remoteItemsLoaded = false
      try {
        const userItems = await getUserCart()
        if (!isCurrentRequest) return
        remoteItemsLoaded = true
        const merged = mergeGuestCart(userItems, guestCart.items)
        setItems(merged.items)
        setLoadedUserId(userId)
        setHasUnsavedChanges(true)
        await saveUserCart(merged.items)
        if (!isCurrentRequest) return
        setHasUnsavedChanges(false)
        setSyncState({ userId, status: 'ready' })
        setStorageError(
          merged.droppedItems
            ? 'Some guest cart quantities were adjusted to current availability.'
            : guestCart.error,
        )
        try {
          window.localStorage.removeItem(storageKey)
        } catch {
          setStorageError('Your account cart was saved, but the guest cart could not be cleared from this browser.')
        }
      } catch (error: unknown) {
        if (!isCurrentRequest) return
        console.error('Unable to load the account cart:', error)
        if (!remoteItemsLoaded) setItems(guestCart.items)
        setStorageError('Unable to load or merge your saved cart. Try again before changing cart items.')
        setHasUnsavedChanges(true)
        setSyncState({ userId, status: 'error' })
      }
    }

    void synchronizeCart()

    return () => {
      isCurrentRequest = false
    }
  }, [isAuthLoading, retryToken, userId])

  const saveGuestCart = useCallback((nextItems: RentalCartItem[]) => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextItems))
      setStorageError(null)
    } catch {
      setStorageError('Your cart is available for this visit but could not be saved in this browser.')
    }
  }, [])

  const commitItems = useCallback((nextItems: RentalCartItem[]) => {
    setItems(nextItems)
    if (!user) {
      saveGuestCart(nextItems)
      return
    }

    setHasUnsavedChanges(true)
    const version = ++saveVersion.current
    saveQueue.current = saveQueue.current
      .then(() => saveUserCart(nextItems))
      .then(() => {
        setStorageError(null)
        if (version === saveVersion.current) {
          setHasUnsavedChanges(false)
          setSyncState({ userId: user.id, status: 'ready' })
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to save the account cart:', error)
        setStorageError('Your cart changed, but we could not save it to your account. Try again.')
        if (version === saveVersion.current) {
          setHasUnsavedChanges(true)
          setSyncState({ userId: user.id, status: 'error' })
        }
      })
  }, [saveGuestCart, user])

  const addItem = useCallback<RentalCartContextValue['addItem']>((bookId, format, quantity, bookSnapshot) => {
    if (isLoading || (user && !isUserCartReady)) {
      return storageError ?? 'Your cart is still syncing. Try again shortly.'
    }
    const book = bookSnapshot?.id === bookId
      ? bookSnapshot
      : books.find((entry) => entry.id === bookId)
    if (!book) return 'This book is not available in the catalog.'
    if (!book.formats.includes(format)) return 'That format is not available for this book.'
    if (!Number.isInteger(quantity) || quantity < 1) return 'Choose a quantity of at least one.'

    const existing = items.find((item) => item.bookId === bookId && item.format === format)
    const nextQuantity = (existing?.quantity ?? 0) + quantity
    if (nextQuantity > book.availableCopies) {
      return `Only ${book.availableCopies} ${book.availableCopies === 1 ? 'copy is' : 'copies are'} available.`
    }

    const nextItems = existing
      ? items.map((item) =>
          item.bookId === bookId && item.format === format
            ? { ...item, quantity: nextQuantity, book: bookSnapshot ?? item.book ?? book }
            : item,
        )
      : [...items, { bookId, format, quantity, book: bookSnapshot ?? book }]
    commitItems(nextItems)
    return null
  }, [commitItems, isLoading, isUserCartReady, items, storageError, user])

  const updateQuantity = useCallback<RentalCartContextValue['updateQuantity']>((bookId, format, quantity) => {
    if (isLoading || (user && !isUserCartReady)) return false
    const item = items.find((entry) => entry.bookId === bookId && entry.format === format)
    const book = item?.book ?? books.find((entry) => entry.id === bookId)
    if (!book || !Number.isInteger(quantity) || quantity < 1 || quantity > book.availableCopies) return false

    commitItems(items.map((entry) =>
      entry.bookId === bookId && entry.format === format ? { ...entry, quantity } : entry,
    ))
    return true
  }, [commitItems, isLoading, isUserCartReady, items, user])

  const removeItem = useCallback<RentalCartContextValue['removeItem']>((bookId, format) => {
    if (isLoading || (user && !isUserCartReady)) return
    commitItems(items.filter((item) => item.bookId !== bookId || item.format !== format))
  }, [commitItems, isLoading, isUserCartReady, items, user])

  const clearCart = useCallback(() => {
    if (isLoading || (user && !isUserCartReady)) return
    commitItems([])
  }, [commitItems, isLoading, isUserCartReady, user])

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      storageError,
      isLoading,
      hasUnsavedChanges,
      retrySync,
      clearCart,
      addItem,
      updateQuantity,
      removeItem,
    }),
    [items, storageError, isLoading, hasUnsavedChanges, retrySync, clearCart, addItem, updateQuantity, removeItem],
  )

  return <RentalCartContext.Provider value={value}>{children}</RentalCartContext.Provider>
}
