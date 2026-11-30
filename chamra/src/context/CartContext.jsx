import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { getProduct } from '../data/products'
import { cartTotals } from '../utils/pricing'

const CartContext = createContext(null)
const STORAGE_KEY = 'chamra.cart'
export const MAX_QTY = 10

const lineKey = (productId, engraving = '') => `${productId}|${engraving.trim()}`

function reducer(lines, action) {
  switch (action.type) {
    case 'add': {
      const key = lineKey(action.productId, action.engraving)
      const existing = lines.find((l) => l.key === key)
      if (existing) {
        return lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + action.qty) } : l))
      }
      return [...lines, { key, productId: action.productId, engraving: action.engraving.trim(), qty: Math.min(MAX_QTY, action.qty) }]
    }
    case 'setQty':
      return lines.map((l) => (l.key === action.key ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, action.qty)) } : l))
    case 'remove':
      return lines.filter((l) => l.key !== action.key)
    case 'clear':
      return []
    case 'load':
      return action.lines
    default:
      return lines
  }
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    // Drop anything that no longer exists in the catalogue or is sold out.
    return saved.filter((l) => {
      const p = getProduct(l.productId)
      return p && p.status !== 'sold-out'
    })
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  // Start empty so the first render matches the prebuilt HTML, then restore the
  // saved cart straight after the page loads. `ready` tells pages when that's done.
  const [lines, dispatch] = useReducer(reducer, [])
  const [ready, setReady] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState(null)
  const openDrawer = useCallback(() => setDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  useEffect(() => {
    dispatch({ type: 'load', lines: loadCart() })
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return // don't overwrite the saved cart before it has been read
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      // Cart still works for this visit if storage is blocked.
    }
  }, [lines, ready])

  const value = useMemo(
    () => ({
      lines,
      ready,
      totals: cartTotals(lines),
      drawerOpen,
      lastAdded,
      openDrawer,
      closeDrawer,
      addItem: (productId, { qty = 1, engraving = '' } = {}) => {
        dispatch({ type: 'add', productId, qty, engraving })
        setLastAdded({ productId, at: Date.now() })
        setDrawerOpen(true)
      },
      setQty: (key, qty) => dispatch({ type: 'setQty', key, qty }),
      removeItem: (key) => dispatch({ type: 'remove', key }),
      clearCart: () => dispatch({ type: 'clear' }),
    }),
    [lines, ready, drawerOpen, lastAdded, openDrawer, closeDrawer],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
