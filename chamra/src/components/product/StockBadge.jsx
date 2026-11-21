import { statusInfo } from '../../data/products'

const tones = {
  ok: 'bg-forest text-paper',
  warn: 'bg-thread text-ink',
  muted: 'bg-ink/75 text-paper',
}

export default function StockBadge({ status, className = '' }) {
  const info = statusInfo[status]
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[info.tone]} ${className}`}>
      {info.label}
    </span>
  )
}
