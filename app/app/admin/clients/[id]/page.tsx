import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Building2, Radio, Moon, WifiOff } from 'lucide-react'
import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { changePlan, suspendForNonPayment, reactivateClient } from './actions'

const PLAN_LABEL: Record<string, string> = {
  STARTER: 'Starter',
  GROWTH: 'Growth',
  ENTERPRISE: 'Enterprise',
}

const PLAN_OPTIONS = ['STARTER', 'GROWTH', 'ENTERPRISE'] as const

function PaymentBadge({ status }: { status: string }) {
  const isProblem = status !== 'PAID'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isProblem
          ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
          : 'bg-stone-100 text-zinc-600 dark:bg-stone-800 dark:text-zinc-400'
      }`}
    >
      {isProblem && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  )
}

function AccountStatusBadge({ status }: { status: string }) {
  const suspended = status === 'SUSPENDED'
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

function EngineStatusBadge({ status }: { status: string }) {
  if (status === 'ACTIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-stone-800 dark:text-zinc-400">
        <Radio className="h-3 w-3" strokeWidth={2} />
        Active
      </span>
    )
  }
  if (status === 'IDLE') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-500 dark:bg-stone-800 dark:text-stone-400">
        <Moon className="h-3 w-3" strokeWidth={2} />
        Idle
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-400">
      <WifiOff className="h-3 w-3" strokeWidth={2} />
      Offline
    </span>
  )
}

export default async function ClientDetailPage(props: PageProps<'/admin/clients/[id]'>) {
  await requireSession('ADMIN')
  const { id } = await props.params

  const client = await db.clientAccount.findUnique({ where: { id } })
  if (!client) notFound()

  const [invoices, instances] = await Promise.all([
    db.invoice.findMany({ where: { clientId: id }, orderBy: { date: 'desc' } }),
    db.instance.findMany({ where: { clientId: id }, orderBy: { name: 'asc' } }),
  ])

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Link
        href="/admin/clients"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-red-700 dark:text-stone-400 dark:hover:text-red-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        Back to clients
      </Link>

      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-lg border border-stone-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between dark:border-stone-800 dark:bg-stone-950">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
            <Building2 className="h-5 w-5 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
          </span>
          <div>
            <h1
              className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              {client.name}
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400">{client.contactEmail}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-stone-800 dark:text-zinc-400">
            {PLAN_LABEL[client.plan]}
          </span>
          <AccountStatusBadge status={client.accountStatus} />
        </div>
      </div>

      {/* Billing */}
      <div className="mb-6 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
        <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-zinc-50" style={{ fontFamily: 'Playfair Display, serif' }}>
          Billing
        </h2>

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
              Payment status
            </p>
            <PaymentBadge status={client.paymentStatus} />
          </div>
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
              Next payment
            </p>
            <p
              className="text-sm text-zinc-700 dark:text-zinc-300"
              style={{ fontFamily: 'IBM Plex Mono, monospace' }}
            >
              {client.nextPaymentDate.toISOString().slice(0, 10)}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
              Current plan
            </p>
            <form action={changePlan.bind(null, id)} className="flex items-center gap-2">
              <select
                name="plan"
                defaultValue={client.plan}
                className="rounded-md border border-stone-300 bg-white px-2 py-1 text-sm text-zinc-900 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-stone-700 dark:bg-stone-950 dark:text-zinc-100"
              >
                {PLAN_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {PLAN_LABEL[p]}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-md bg-red-600 px-3 py-1 text-sm font-medium text-white transition-colors hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500"
              >
                Save
              </button>
            </form>
          </div>
        </div>

        <div className="mb-5">
          {client.accountStatus === 'SUSPENDED' ? (
            <form action={reactivateClient.bind(null, id)}>
              <button
                type="submit"
                className="rounded-md border border-stone-300 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-stone-50 dark:border-stone-700 dark:text-zinc-300 dark:hover:bg-stone-800"
              >
                Reactivate account
              </button>
            </form>
          ) : (
            <form action={suspendForNonPayment.bind(null, id)}>
              <button
                type="submit"
                className="rounded-md border border-red-200 px-3.5 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30"
              >
                Suspend for non-payment
              </button>
            </form>
          )}
        </div>

        <h3 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">Invoice history</h3>
        {invoices.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400">No invoices yet.</p>
        ) : (
          <div className="overflow-hidden overflow-x-auto rounded-md border border-stone-200 dark:border-stone-800">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-medium uppercase tracking-wide text-stone-500 dark:border-stone-800 dark:text-stone-400">
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 font-medium">Plan</th>
                  <th className="px-3 py-2 font-medium">Amount</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-stone-100 last:border-0 dark:border-stone-800/80">
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-700 dark:text-zinc-300">
                      {inv.date.toISOString().slice(0, 10)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-600 dark:text-zinc-400">
                      {PLAN_LABEL[inv.plan]}
                    </td>
                    <td
                      className="whitespace-nowrap px-3 py-2 text-zinc-700 dark:text-zinc-300"
                      style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                    >
                      ${inv.amount.toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          inv.status === 'FAILED'
                            ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                            : 'bg-stone-100 text-zinc-600 dark:bg-stone-800 dark:text-zinc-400'
                        }`}
                      >
                        {inv.status === 'FAILED' ? 'Failed' : 'Paid'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Instances */}
      <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
        <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-zinc-50" style={{ fontFamily: 'Playfair Display, serif' }}>
          Instances
        </h2>
        {instances.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400">This client has no venue instances yet.</p>
        ) : (
          <div className="overflow-hidden overflow-x-auto rounded-md border border-stone-200 dark:border-stone-800">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-medium uppercase tracking-wide text-stone-500 dark:border-stone-800 dark:text-stone-400">
                  <th className="px-3 py-2 font-medium">Venue</th>
                  <th className="px-3 py-2 font-medium">City</th>
                  <th className="px-3 py-2 font-medium">Engine</th>
                  <th className="px-3 py-2 font-medium">Geofence</th>
                  <th className="px-3 py-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {instances.map((inst) => (
                  <tr key={inst.id} className="border-b border-stone-100 last:border-0 dark:border-stone-800/80">
                    <td className="whitespace-nowrap px-3 py-2 font-medium text-zinc-900 dark:text-zinc-100">
                      {inst.name}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-600 dark:text-zinc-400">{inst.city}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <EngineStatusBadge status={inst.engineStatus} />
                    </td>
                    <td
                      className="whitespace-nowrap px-3 py-2 text-zinc-700 dark:text-zinc-300"
                      style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                    >
                      {inst.geofenceRadiusMeters}m
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right">
                      <Link
                        href={`/admin/playlist-engine/${inst.id}`}
                        className="text-sm font-medium text-red-700 hover:underline dark:text-red-400"
                      >
                        View engine
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
