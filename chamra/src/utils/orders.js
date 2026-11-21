// Simulated order storage for the class demo. Orders are saved only in this
// browser's localStorage. No payment is taken and nothing is sent to a server.

const KEY = 'chamra.orders'

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

export function saveOrder(order) {
  const orders = readAll()
  orders.unshift(order)
  try {
    localStorage.setItem(KEY, JSON.stringify(orders.slice(0, 20)))
  } catch {
    // Storage can be blocked in private windows; the confirmation page still works from state.
  }
}

export function findOrder(id) {
  return readAll().find((o) => o.id === id.trim().toUpperCase())
}

export function newOrderId() {
  const n = Math.floor(100000 + Math.random() * 900000)
  return `CH-${n}`
}

export function normalisePhone(phone) {
  return phone.replace(/[^\d]/g, '').replace(/^92/, '0')
}
