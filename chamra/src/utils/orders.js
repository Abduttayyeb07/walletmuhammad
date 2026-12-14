// Remembers which orders were placed in this browser (order number -> phone), so the
// order page can be reopened without typing the phone again. The orders themselves are
// in the database.
const KEY = 'chamra.myOrders'

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

export function rememberOrder(id, phone) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [id]: phone }))
  } catch {
    // Storage can be blocked in private windows; Track order still works.
  }
}

export function rememberedPhone(id) {
  return readAll()[id]
}

// Turns +92 300..., 0092 300... and 0300-... into 03001234567.
export function normalisePhone(phone) {
  return phone.replace(/\D/g, '').replace(/^(00)?92/, '0')
}
