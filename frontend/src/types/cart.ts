import type { BookFormat, CatalogBook } from './book'

export interface CartItem {
  bookId: string
  format: BookFormat
  quantity: number
  book?: CatalogBook
}
