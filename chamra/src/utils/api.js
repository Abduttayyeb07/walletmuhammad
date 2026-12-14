// Talks to the order database (Supabase) with plain fetch, so customer pages don't have
// to download a client library. The admin page uses the full library instead.
import { site } from '../config/site'

const { url, publicKey } = site.backend
const MAX_FILE_MB = 8
export const PROOF_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

const messages = {
  INVALID_DETAILS: 'Some of your details look wrong. Check your name, mobile number and address.',
  INVALID_ITEMS: 'Something in your cart isn’t valid. Remove it and add it again.',
  ITEM_UNAVAILABLE: 'An item in your cart has just sold out. Remove it to continue.',
  PRICE_CHANGED: 'A price has changed since you opened this page. Refresh the page to see the new total.',
  TOO_MANY_ORDERS: 'You’ve placed several orders in the last hour. Message us on WhatsApp to order more.',
  PROOF_NOT_ACCEPTED: 'This order isn’t waiting for a payment screenshot. Refresh the page to see its status.',
}
const CONNECTION = 'We couldn’t reach our server. Check your internet and try again, or message us on WhatsApp.'

async function call(path, options) {
  let res
  try {
    res = await fetch(url + path, { ...options, headers: { apikey: publicKey, ...options.headers } })
  } catch {
    throw new Error(CONNECTION)
  }
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(messages[body?.message] || CONNECTION)
  return body
}

const rpc = (name, args) =>
  call(`/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })

export const placeOrder = (order) => rpc('place_order', { order_input: order })

// Resolves to null when no order matches both the number and the phone.
export const trackOrder = (id, phone) => rpc('track_order', { order_id: id, order_phone: phone })

export function checkProofFile(file) {
  if (!file) return 'Choose the screenshot of your payment.'
  if (!PROOF_TYPES[file.type]) return 'Use a JPG, PNG or WebP picture.'
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `That picture is over ${MAX_FILE_MB} MB. Choose a smaller one.`
  return ''
}

export async function sendPaymentProof(order, file) {
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${PROOF_TYPES[file.type]}`
  const path = `${order.uploadToken}/${name}`
  await call(`/storage/v1/object/payment-proofs/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': file.type },
    body: file,
  })
  return rpc('submit_payment_proof', { order_id: order.id, order_phone: order.customer.phone, file_path: path })
}
