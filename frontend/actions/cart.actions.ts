import api from '../service/api'
import { toCatalogBook } from './books.actions'
import type { CartItem } from '../src/types/cart'

interface CartBookRecord {
  id: string
  title: string
  author: string
  description: string
  category: string
  format: string
  formats?: string[]
  availableCopies: number
  rentalFee?: number | null
}

interface CartItemRecord {
  bookId: string
  format: string
  quantity: number
  book: CartBookRecord
}

interface CartResponse {
  success: boolean
  data: { items: CartItemRecord[] }
}

function toCartItem(record: CartItemRecord): CartItem {
  const book = toCatalogBook(record.book)
  if (!book.formats.includes(record.format)) {
    throw new Error('The saved cart contains a format that is no longer available.')
  }

  return {
    bookId: record.bookId,
    format: record.format as CartItem['format'],
    quantity: record.quantity,
    book,
  }
}

export async function getUserCart(): Promise<CartItem[]> {
  const response = await api.get<CartResponse>('/cart')
  if (!response.data.success || !Array.isArray(response.data.data?.items)) {
    throw new Error('The cart service returned an invalid response.')
  }
  return response.data.data.items.map(toCartItem)
}

export async function saveUserCart(items: CartItem[]): Promise<void> {
  await api.put('/cart', {
    items: items.map(({ bookId, format, quantity }) => ({ bookId, format, quantity })),
  })
}
