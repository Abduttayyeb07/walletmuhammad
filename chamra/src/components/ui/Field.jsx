// Labelled form field with error and hint text wired up for screen readers.
export default function Field({ id, label, error, hint, optional, children, className = '' }) {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label} {optional && <span className="font-normal text-stone">(optional)</span>}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-sm text-stone">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-medium text-[#B3261E]">{error}</p>}
    </div>
  )
}
