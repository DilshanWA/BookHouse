export interface RentalOrderBook {
  bookId: string
  title: string
  author: string
  format: string
  quantity: number
  unitFee: number
  totalFee: number
}

export interface RentalOrder {
  id: string
  books: RentalOrderBook[]
  rentalDate: string
  dueDate: string
  totalFee: number
  orderDate: string
}
