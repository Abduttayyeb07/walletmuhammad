import { site, majorCities } from '../config/site'
import { getProduct } from '../data/products'
import { addWorkingDays } from './format'

export function linePrice(line) {
  const product = getProduct(line.productId)
  if (!product) return 0
  const engraving = line.engraving ? site.engraving.price : 0
  return (product.price + engraving) * line.qty
}

// Pass the payment method to include the online-payment discount.
export function cartTotals(lines, paymentMethod = 'cod') {
  const subtotal = lines.reduce((sum, l) => sum + linePrice(l), 0)
  const itemCount = lines.reduce((sum, l) => sum + l.qty, 0)
  const freeDelivery = subtotal >= site.delivery.freeOver
  const delivery = subtotal === 0 || freeDelivery ? 0 : site.delivery.fee
  const discount = paymentMethod === 'cod' ? 0 : Math.round((subtotal * site.onlineDiscountPct) / 100)
  return { subtotal, discount, delivery, total: subtotal - discount + delivery, itemCount, freeDelivery }
}

// Estimated delivery window in working days, from the slowest item in the order.
export function deliveryEstimate(lines, city, from = new Date()) {
  const isMajor = majorCities.includes(city)
  let min = isMajor ? 2 : 4
  let max = isMajor ? 4 : 6
  const hasPreorder = lines.some((l) => getProduct(l.productId)?.status === 'pre-order')
  if (hasPreorder) {
    min = 10
    max = 14
  }
  if (lines.some((l) => l.engraving)) {
    min += site.engraving.extraDays
    max += site.engraving.extraDays
  }
  return { from: addWorkingDays(from, min), to: addWorkingDays(from, max), hasPreorder }
}
