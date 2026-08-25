import { useMemo, useState } from 'react'
import { Plus, AlertTriangle, Building2 } from 'lucide-react'
import { ClientRow, ClientCard } from './ClientRow'
import { ClientFormModal } from './ClientFormModal'
import { ConfirmDialog } from './ConfirmDialog'
import type { ClientsListProps, ClientAccount } from '@/../product/sections/platform-admin/types'

export function ClientsList({
  clients,
  onViewClient,
  onCreateClient,
  onEditClient,
  onSuspendClient,
  onReactivateClient,
  onDeleteClient,
}: ClientsListProps) {
  const [formModal, setFormModal] = useState<{ mode: 'create' } | { mode: 'edit'; client: ClientAccount } | null>(
    null
  )
  const [pendingDelete, setPendingDelete] = useState<ClientAccount | null>(null)

  const needsAttentionCount = useMemo(
    () => clients.filter((c) => c.paymentStatus !== 'paid' || c.accountStatus === 'suspended').length,
    [clients]
  )

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Clients
          </h1>
          <div className="mt-2 h-0.5 w-10 bg-red-600" />
          <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
            {clients.length} account{clients.length === 1 ? '' : 's'}
            {needsAttentionCount > 0 && (
              <span className="ml-2 inline-flex items-center gap-1 font-medium text-red-700 dark:text-red-400">
                <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} />
                {needsAttentionCount} need{needsAttentionCount === 1 ? 's' : ''} attention
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create' })}
          className="inline-flex items-center justify-center gap-2 self-start rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          New Client
        </button>
      </div>

      {/* Content */}
      {clients.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 px-6 py-16 text-center dark:border-stone-700">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
            <Building2 className="h-5 w-5 text-zinc-400" strokeWidth={1.5} />
          </div>
          <p className="mb-1 font-medium text-zinc-900 dark:text-zinc-100">No clients yet</p>
          <p className="mb-4 max-w-xs text-sm text-stone-500 dark:text-stone-400">
            Create your first client account to start onboarding a venue.
          </p>
          <button
            type="button"
            onClick={() => setFormModal({ mode: 'create' })}
            className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            New Client
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
          {/* Desktop table */}
          <table className="hidden w-full text-left md:table">
            <thead>
              <tr className="border-b border-stone-200 text-xs font-medium uppercase tracking-wide text-stone-500 dark:border-stone-800 dark:text-stone-400">
                <th className="py-3 pl-4 pr-3 font-medium sm:pl-6">Client</th>
                <th className="px-3 py-3 font-medium">Plan</th>
                <th className="px-3 py-3 font-medium">Payment</th>
                <th className="px-3 py-3 font-medium">Instances</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="py-3 pl-3 pr-4 sm:pr-6" />
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <ClientRow
                  key={client.id}
                  client={client}
                  onView={() => onViewClient?.(client.id)}
                  onEdit={() => setFormModal({ mode: 'edit', client })}
                  onSuspend={() => onSuspendClient?.(client.id)}
                  onReactivate={() => onReactivateClient?.(client.id)}
                  onDelete={() => setPendingDelete(client)}
                />
              ))}
            </tbody>
          </table>

          {/* Mobile cards */}
          <div className="md:hidden">
            {clients.map((client) => (
              <ClientCard
                key={client.id}
                client={client}
                onView={() => onViewClient?.(client.id)}
                onEdit={() => setFormModal({ mode: 'edit', client })}
                onSuspend={() => onSuspendClient?.(client.id)}
                onReactivate={() => onReactivateClient?.(client.id)}
                onDelete={() => setPendingDelete(client)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Create / Edit modal */}
      {formModal && (
        <ClientFormModal
          mode={formModal.mode}
          initialValues={
            formModal.mode === 'edit'
              ? { name: formModal.client.name, contactEmail: formModal.client.contactEmail, plan: formModal.client.plan }
              : undefined
          }
          onCancel={() => setFormModal(null)}
          onSubmit={(values) => {
            if (formModal.mode === 'create') {
              onCreateClient?.(values)
            } else {
              onEditClient?.(formModal.client.id, { name: values.name, contactEmail: values.contactEmail })
            }
            setFormModal(null)
          }}
        />
      )}

      {/* Delete confirmation */}
      {pendingDelete && (
        <ConfirmDialog
          title="Delete client account?"
          description={`This permanently removes ${pendingDelete.name} and cannot be undone. Their instances will stop working immediately.`}
          confirmLabel="Delete client"
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            onDeleteClient?.(pendingDelete.id)
            setPendingDelete(null)
          }}
        />
      )}
    </div>
  )
}
