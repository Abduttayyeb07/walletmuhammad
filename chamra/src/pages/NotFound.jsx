import { Link } from 'react-router'
import Seo from '../components/ui/Seo'

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <Seo title="Page not found" />
      <h1 className="text-4xl font-bold text-forest">This page doesn’t exist.</h1>
      <p className="mt-3 font-serif text-lg text-stone">The link may be old, or the product may have been removed.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/" className="btn btn-outline">Go home</Link>
        <Link to="/shop" className="btn btn-primary">Browse the shop</Link>
      </div>
    </div>
  )
}
