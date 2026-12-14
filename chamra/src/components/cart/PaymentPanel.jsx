import { useEffect, useState } from 'react'
import Icon from '../ui/Icon'
import { site } from '../../config/site'
import { formatPrice } from '../../utils/format'
import { checkProofFile, PROOF_TYPES, sendPaymentProof } from '../../utils/api'

function CopyRow({ label, value, copy }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Copying can be blocked; the value is still on screen to type or select.
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <dt className="text-sm text-stone">{label}</dt>
        <dd className="text-xl font-bold tabular-nums">{value}</dd>
      </div>
      <button type="button" onClick={handleCopy} className="rounded-full border-[1.5px] border-forest px-4 py-2 text-sm font-semibold text-forest hover:bg-forest hover:text-paper">
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        <span className="sr-only"> {label}</span>
      </button>
    </div>
  )
}

function Step({ number, title, children }) {
  return (
    <li className="flex gap-4">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-forest text-sm font-bold text-paper">{number}</span>
      <div className="min-w-0 flex-1 pt-1">
        <h3 className="font-semibold">{title}</h3>
        {children}
      </div>
    </li>
  )
}

// Shown on orders paid by Easypaisa or NayaPay: where to send the money, then the upload.
export default function PaymentPanel({ order, onUpdate }) {
  const account = site.payments[order.paymentMethod]
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (!file) return setPreview('')
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  if (!account || order.orderStatus === 'cancelled') return null

  if (order.paymentStatus === 'paid' || order.paymentStatus === 'review') {
    const paid = order.paymentStatus === 'paid'
    return (
      <section role="status" className="flex gap-4 rounded-2xl bg-forest p-6 text-paper">
        <Icon name={paid ? 'check' : 'shield'} className="size-7 shrink-0 text-thread" />
        <div>
          <h2 className="text-xl font-bold">{paid ? 'Payment received' : 'We’re checking your payment'}</h2>
          <p className="mt-1 text-paper/85">
            {paid
              ? `We’ve received ${formatPrice(order.totals.total)} and your order is confirmed.`
              : 'We have your screenshot. Our team checks that the money has arrived, then confirms your order. Come back to this page to see the result.'}
          </p>
        </div>
      </section>
    )
  }

  const chooseFile = (e) => {
    const picked = e.target.files?.[0]
    if (!picked) return
    const problem = checkProofFile(picked)
    setError(problem)
    setFile(problem ? null : picked)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const problem = checkProofFile(file)
    setError(problem)
    if (problem) return
    setSending(true)
    try {
      onUpdate(await sendPaymentProof(order, file))
    } catch (err) {
      setError(err.message)
      setSending(false)
    }
  }

  return (
    <section aria-labelledby="pay-title" className="rounded-2xl border-2 border-forest bg-white p-5 sm:p-7">
      <h2 id="pay-title" className="text-2xl font-bold text-forest">Pay {formatPrice(order.totals.total)} with {account.name}</h2>
      {order.paymentStatus === 'rejected' ? (
        <p role="alert" className="mt-3 rounded-xl bg-[#FBEAE8] px-4 py-3 text-[#8C1D18]">
          <strong>We couldn’t confirm your payment.</strong> {order.message || 'Check the amount and account number, then upload the screenshot again.'}
        </p>
      ) : (
        <p className="mt-1 text-stone">Your order is saved. We confirm it once your payment has been checked.</p>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <ol className="mt-6 space-y-6">
          <Step number={1} title={`Send the money to this ${account.name} account`}>
            <dl className="mt-2 divide-y divide-line rounded-xl bg-mist px-4">
              <CopyRow label={`${account.name} number`} value={account.number} copy={account.number.replace(/\s/g, '')} />
              {account.accountTitle && (
                <div className="py-3"><dt className="text-sm text-stone">Account name</dt><dd className="text-xl font-bold">{account.accountTitle}</dd></div>
              )}
              <CopyRow label="Exact amount" value={formatPrice(order.totals.total)} copy={String(order.totals.total)} />
            </dl>
          </Step>

          <Step number={2} title="Take a screenshot of the payment">
            <p className="mt-1 text-stone">It should show the amount, the date and the transaction ID.</p>
          </Step>

          <Step number={3} title="Upload the screenshot">
            <div className="mt-3 flex flex-wrap items-center gap-4">
              {preview && <img src={preview} alt="Your payment screenshot" className="max-h-56 max-w-full rounded-xl border border-line" />}
              <label className="btn btn-outline cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-hide">
                {file ? 'Choose another picture' : 'Choose picture'}
                <input type="file" accept={Object.keys(PROOF_TYPES).join(',')} onChange={chooseFile} disabled={sending} className="sr-only" aria-invalid={Boolean(error)} aria-describedby={error ? 'proof-error' : undefined} />
              </label>
            </div>
            {error && <p id="proof-error" role="alert" className="mt-3 text-sm font-medium text-[#B3261E]">{error}</p>}
            <button type="submit" disabled={sending || !file} className="btn btn-tan mt-5 w-full sm:w-auto">
              {sending ? 'Sending screenshot…' : 'Send screenshot'}
            </button>
          </Step>
        </ol>
      </form>
      <p className="mt-6 border-t border-line pt-4 text-sm text-stone">We never ask for your PIN, password or OTP. Please don’t share them with anyone.</p>
    </section>
  )
}
