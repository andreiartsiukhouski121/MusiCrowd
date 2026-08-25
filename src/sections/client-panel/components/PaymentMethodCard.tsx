import { CreditCard } from 'lucide-react'
import type { PaymentMethod } from '@/../product/sections/client-panel/types'

interface PaymentMethodCardProps {
  paymentMethod: PaymentMethod
  onUpdatePaymentMethod?: (method: PaymentMethod) => void
}

export function PaymentMethodCard({ paymentMethod, onUpdatePaymentMethod }: PaymentMethodCardProps) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
        Payment method
      </h2>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-md bg-stone-100 dark:bg-stone-800">
            <CreditCard className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
          </span>
          <div>
            <p className="text-sm font-medium capitalize text-zinc-900 dark:text-zinc-100">
              {paymentMethod.brand} •••• {paymentMethod.last4}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
              Expires {String(paymentMethod.expMonth).padStart(2, '0')}/{paymentMethod.expYear}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onUpdatePaymentMethod?.(paymentMethod)}
          className="shrink-0 rounded-md border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-stone-300 hover:text-zinc-900 dark:border-stone-800 dark:text-stone-400 dark:hover:border-stone-700 dark:hover:text-zinc-100"
        >
          Update
        </button>
      </div>
    </div>
  )
}
