import { useContext } from 'react'
import { RentalCartContext } from './rentalCartContext'

export function useRentalCart() {
  const context = useContext(RentalCartContext)
  if (!context) throw new Error('useRentalCart must be used within a RentalCartProvider')
  return context
}
