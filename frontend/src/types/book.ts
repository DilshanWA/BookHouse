export const bookCategories = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'] as const
export const bookFormats = ['Hardcover', 'Paperback', 'E-Book'] as const

export type BookCategory = (typeof bookCategories)[number]
export type BookFormat = (typeof bookFormats)[number]

export interface Book {
  id: string
  title: string
  author: string
  description: string
  category: BookCategory
  formats: BookFormat[]
  availableCopies: number
  rentalFee: number
  coverColor: string
}

export interface CatalogBook {
  id: string
  title: string
  author: string
  description: string
  category: string
  formats: string[]
  availableCopies: number
  coverColor: string
  rentalFee?: number
  coverUrl?: string
}
