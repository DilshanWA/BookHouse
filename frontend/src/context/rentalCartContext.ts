import { createContext } from 'react'
import type { BookFormat } from '../types/book'
import type { CatalogBook } from '../types/book'
import type { CartItem } from '../types/cart'

export type RentalCartItem = CartItem

export interface RentalCartContextValue {
  items: RentalCartItem[]
  itemCount: number
  storageError: string | null
  isLoading: boolean
  hasUnsavedChanges: boolean
  retrySync: () => void
  clearCart: () => void
  addItem: (bookId: string, format: BookFormat, quantity: number, book?: CatalogBook) => string | null
  updateQuantity: (bookId: string, format: BookFormat, quantity: number) => boolean
  removeItem: (bookId: string, format: BookFormat) => void
}

export const RentalCartContext = createContext<RentalCartContextValue | null>(null)
