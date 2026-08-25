import type { Invoice } from '@/../product/sections/client-panel/types'

interface InvoiceHistoryCardProps {
  invoices: Invoice[]
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function InvoiceHistoryCard({ invoices }: InvoiceHistoryCardProps) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
        Invoice history
      </h2>

      {invoices.length === 0 ? (
        <p className="py-4 text-sm text-stone-500 dark:text-stone-400">No invoices yet.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800">
          {invoices.map((invoice) => (
            <div
              key={invoice.id}
              className="flex items-center justify-between gap-3 border-b border-stone-100 bg-white px-4 py-3 last:border-b-0 dark:border-stone-900 dark:bg-stone-950"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{formatDate(invoice.date)}</p>
                <p className="text-xs capitalize text-stone-500 dark:text-stone-400">{invoice.plan} plan</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span
                  className="text-sm text-zinc-700 dark:text-zinc-300"
                  style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                >
                  ${invoice.amount.toLocaleString()}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    invoice.status === 'paid'
                      ? 'bg-stone-100 text-zinc-600 dark:bg-stone-800 dark:text-zinc-400'
                      : 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                  }`}
                >
                  {invoice.status === 'paid' ? 'Paid' : 'Failed'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
