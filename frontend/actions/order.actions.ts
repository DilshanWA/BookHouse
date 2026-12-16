import api from '../service/api'
import type { RentalOrder } from '../src/types/order'

interface OrdersResponse {
  success: boolean
  data: RentalOrder[]
}

interface CheckoutResponse {
  success: boolean
  message: string
  data: RentalOrder
  emailSent: boolean
}

export async function checkoutRentalOrder(): Promise<CheckoutResponse> {
  const response = await api.post<CheckoutResponse>('/orders/checkout')
  return response.data
}

export async function getRentalOrders(): Promise<RentalOrder[]> {
  const response = await api.get<OrdersResponse>('/orders')
  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error('The orders service returned an invalid response.')
  }
  return response.data.data
}
