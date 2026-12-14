import { lazy, useEffect } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout'
import Home from './pages/Home'

// Every page except the homepage is split into its own small file and downloaded
// only when someone visits it, so the first visit loads less code.
const loadShop = () => import('./pages/Shop')
const loadProduct = () => import('./pages/ProductPage')
const Shop = lazy(loadShop)
const ProductPage = lazy(loadProduct)
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'))
const TrackOrder = lazy(() => import('./pages/TrackOrder'))
const About = lazy(() => import('./pages/About'))
const Faq = lazy(() => import('./pages/Faq'))
const Contact = lazy(() => import('./pages/Contact'))
const Policy = lazy(() => import('./pages/Policy'))
const Admin = lazy(() => import('./pages/Admin'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  // Once the first page has loaded and the browser is idle, fetch the pages people
  // open next, so those clicks feel instant.
  useEffect(() => {
    const prefetch = () => {
      loadShop()
      loadProduct()
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const t = setTimeout(prefetch, 2000)
    return () => clearTimeout(t)
  }, [])

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="product/:id" element={<ProductPage />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="order/:id" element={<OrderConfirmation />} />
        <Route path="track" element={<TrackOrder />} />
        <Route path="about" element={<About />} />
        <Route path="faq" element={<Faq />} />
        <Route path="contact" element={<Contact />} />
        <Route path="policies/:slug" element={<Policy />} />
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
