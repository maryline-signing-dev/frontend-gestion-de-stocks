const dateFormatter = new Intl.DateTimeFormat('fr-CM', { dateStyle: 'medium' })
const quantityFormatter = new Intl.NumberFormat('fr-CM', { maximumFractionDigits: 3 })
const priceFormatter = new Intl.NumberFormat('fr-CM', {
  style: 'currency',
  currency: 'XAF',
  maximumFractionDigits: 2,
})

export function formatProductDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

export function formatProductQuantity(value: number | string): string {
  const quantity = Number(value)
  return Number.isFinite(quantity) ? quantityFormatter.format(quantity) : '—'
}

export function formatProductPrice(value: number | string | null): string {
  if (value === null) return '—'
  const price = Number(value)
  return Number.isFinite(price) ? priceFormatter.format(price) : '—'
}
