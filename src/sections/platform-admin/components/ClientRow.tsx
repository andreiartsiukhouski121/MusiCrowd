import { Building2 } from 'lucide-react'
import { ClientActions } from './ClientActions'
import type { ClientAccount, PaymentStatus } from '@/../product/sections/platform-admin/types'

interface ClientRowInteractions {
  client: ClientAccount
  onView: () => void
  onEdit: () => void
  onSuspend: () => void
  onReactivate: () => void
  onDelete: () => void
}

const PLAN_LABEL: Record<ClientAccount['plan'], string> = {
  starter: 'Starter',
  growth: 'Growth',
  enterprise: 'Enterprise',
}

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  paid: 'Paid',
  overdue: 'Overdue',
  failed: 'Failed',
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  const isProblem = status !== 'paid'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isProblem
          ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
          : 'bg-stone-100 text-zinc-600 dark:bg-stone-800 dark:text-zinc-400'
      }`}
    >
      {isProblem && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
      {PAYMENT_LABEL[status]}
    </span>
  )
}

function AccountStatusBadge({ status }: { status: ClientAccount['accountStatus'] }) {
  const suspended = status === 'suspended'
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        suspended
          ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
          : 'bg-stone-100 text-zinc-600 dark:bg-stone-800 dark:text-zinc-400'
      }`}
    >
      {suspended ? 'Suspended' : 'Active'}
    </span>
  )
}

/** Desktop table row */
export function ClientRow({ client, onView, onEdit, onSuspend, onReactivate, onDelete }: ClientRowInteractions) {
  return (
    <tr className="border-b border-stone-100 last:border-0 hover:bg-stone-50/80 dark:border-stone-800/80 dark:hover:bg-stone-900/50">
      <td className="py-3 pl-4 pr-3 sm:pl-6">
        <button type="button" onClick={onView} className="group flex items-center gap-3 text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
            <Building2 className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium text-zinc-900 group-hover:text-red-700 group-hover:underline dark:text-zinc-100 dark:group-hover:text-red-400">
              {client.name}
            </span>
            <span className="block truncate text-xs text-stone-500 dark:text-stone-400">{client.contactEmail}</span>
          </span>
        </button>
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-sm text-zinc-600 dark:text-zinc-400">
        {PLAN_LABEL[client.plan]}
      </td>
      <td className="whitespace-nowrap px-3 py-3">
        <PaymentBadge status={client.paymentStatus} />
      </td>
      <td
        className="whitespace-nowrap px-3 py-3 text-sm text-zinc-700 dark:text-zinc-300"
        style={{ fontFamily: 'IBM Plex Mono, monospace' }}
      >
        {client.instanceCount}
      </td>
      <td className="whitespace-nowrap px-3 py-3">
        <AccountStatusBadge status={client.accountStatus} />
      </td>
      <td className="py-3 pl-3 pr-4 text-right sm:pr-6">
        <ClientActions
          accountStatus={client.accountStatus}
          onEdit={onEdit}
          onSuspend={onSuspend}
          onReactivate={onReactivate}
          onDelete={onDelete}
        />
      </td>
    </tr>
  )
}

/** Mobile stacked card, shown below the `md` breakpoint */
export function ClientCard({ client, onView, onEdit, onSuspend, onReactivate, onDelete }: ClientRowInteractions) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-stone-100 p-4 last:border-0 dark:border-stone-800/80">
      <button type="button" onClick={onView} className="flex min-w-0 flex-1 items-start gap-3 text-left">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
          <Building2 className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-zinc-900 dark:text-zinc-100">{client.name}</span>
          <span className="block truncate text-xs text-stone-500 dark:text-stone-400">{client.contactEmail}</span>
          <span className="mt-2 flex flex-wrap items-center gap-1.5">
            <PaymentBadge status={client.paymentStatus} />
            <AccountStatusBadge status={client.accountStatus} />
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {PLAN_LABEL[client.plan]} · {client.instanceCount} instance{client.instanceCount === 1 ? '' : 's'}
            </span>
          </span>
        </span>
      </button>
      <ClientActions
        accountStatus={client.accountStatus}
        onEdit={onEdit}
        onSuspend={onSuspend}
        onReactivate={onReactivate}
        onDelete={onDelete}
      />
    </div>
  )
}
