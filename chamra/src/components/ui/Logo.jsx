import { Link } from 'react-router'
import { site } from '../../config/site'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5" aria-label={`${site.name} home`}>
      <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-forest p-[3px]">
        <span className="stitch grid size-full place-items-center rounded-md font-serif text-lg font-medium text-paper">{site.name[0]}</span>
      </span>
      <span className={`text-xl font-bold tracking-tight whitespace-nowrap sm:text-2xl ${light ? 'text-paper' : 'text-forest'}`}>{site.name}</span>
    </Link>
  )
}
