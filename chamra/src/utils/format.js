const formatter = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })

export function formatPrice(amount) {
  return `PKR ${formatter.format(amount)}`
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' })
}

// Adds working days (skips Sundays, which most Pakistani couriers do not deliver on).
export function addWorkingDays(from, days) {
  const d = new Date(from)
  let added = 0
  while (added < days) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0) added++
  }
  return d
}
