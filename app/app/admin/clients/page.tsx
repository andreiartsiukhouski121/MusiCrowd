import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { ClientsList } from '@/components/sections/platform-admin/components/ClientsList'
import {
  viewClient,
  createClient,
  editClient,
  suspendClient,
  reactivateClient,
  deleteClient,
} from './actions'

export default async function ClientsPage() {
  await requireSession('ADMIN')

  const clients = await db.clientAccount.findMany({
    include: { _count: { select: { instances: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <ClientsList
      clients={clients.map((c) => ({
        id: c.id,
        name: c.name,
        contactEmail: c.contactEmail,
        plan: c.plan.toLowerCase() as 'starter' | 'growth' | 'enterprise',
        paymentStatus: c.paymentStatus.toLowerCase() as 'paid' | 'overdue' | 'failed',
        nextPaymentDate: c.nextPaymentDate.toISOString().slice(0, 10),
        instanceCount: c._count.instances,
        accountStatus: c.accountStatus.toLowerCase() as 'active' | 'suspended',
        createdAt: c.createdAt.toISOString().slice(0, 10),
        notes: c.notes,
      }))}
      onViewClient={viewClient}
      onCreateClient={createClient}
      onEditClient={editClient}
      onSuspendClient={suspendClient}
      onReactivateClient={reactivateClient}
      onDeleteClient={deleteClient}
    />
  )
}
