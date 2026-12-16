const demoCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'LKR',
})

export function formatDemoFee(amount: number) {
  return demoCurrency.format(amount)
}
