import { Check } from 'lucide-react'
import type { PaymentStatus, SubscriptionPlan } from '@/../product/sections/client-panel/types'

interface BillingPlanCardProps {
  plan: SubscriptionPlan
  paymentStatus: PaymentStatus
  nextPaymentDate: string
  onChangePlan?: (plan: SubscriptionPlan) => void
}

const PLANS: { id: SubscriptionPlan; label: string; price: string }[] = [
  { id: 'starter', label: 'Starter', price: '$99/mo' },
  { id: 'growth', label: 'Growth', price: '$149/mo' },
  { id: 'enterprise', label: 'Enterprise', price: '$399/mo' },
]

const STATUS_STYLE: Record<PaymentStatus, string> = {
  paid: 'bg-stone-100 text-zinc-600 dark:bg-stone-800 dark:text-zinc-400',
  overdue: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
  failed: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400',
}

const STATUS_LABEL: Record<PaymentStatus, string> = {
  paid: 'Paid',
  overdue: 'Overdue',
  failed: 'Payment failed',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function BillingPlanCard({ plan, paymentStatus, nextPaymentDate, onChangePlan }: BillingPlanCardProps) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
          Subscription plan
        </h2>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[paymentStatus]}`}>
          {STATUS_LABEL[paymentStatus]}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {PLANS.map((option) => {
          const active = option.id === plan
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChangePlan?.(option.id)}
              className={`relative rounded-lg border p-3 text-left transition-colors ${
                active
                  ? 'border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-stone-900'
                  : 'border-stone-200 hover:border-stone-300 dark:border-stone-800 dark:hover:border-stone-700'
              }`}
            >
              {active && (
                <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-900 dark:bg-zinc-100">
                  <Check className="h-2.5 w-2.5 text-white dark:text-zinc-900" strokeWidth={2.5} />
                </span>
              )}
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{option.label}</p>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
                {option.price}
              </p>
            </button>
          )
        })}
      </div>

      <p className="mt-3 text-xs text-stone-400 dark:text-stone-500">
        Next payment on {formatDate(nextPaymentDate)}
      </p>
    </div>
  )
}
