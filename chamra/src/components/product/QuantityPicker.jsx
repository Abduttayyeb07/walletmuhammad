import Icon from '../ui/Icon'
import { MAX_QTY } from '../../context/CartContext'

export default function QuantityPicker({ value, onChange, label = 'Quantity', small = false }) {
  const btn = `grid place-items-center rounded-full hover:bg-mist disabled:opacity-40 ${small ? 'size-8' : 'size-11'}`
  return (
    <div className={`inline-flex items-center rounded-full border-[1.5px] border-line bg-white ${small ? 'p-0.5' : 'p-1'}`} role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Icon name="minus" className="size-4" />
      </button>
      <span className={`text-center font-semibold tabular-nums ${small ? 'w-6 text-sm' : 'w-8'}`} aria-live="polite">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Increase quantity">
        <Icon name="plus" className="size-4" />
      </button>
    </div>
  )
}
