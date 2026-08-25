import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { getInstancesForClient, resolveSelectedInstanceId } from '@/lib/client-panel'
import { Settings } from '@/components/sections/client-panel/components/Settings'
import { NoInstancesEmptyState } from '../_components/NoInstancesEmptyState'
import {
  selectInstance,
  updateInstanceDetails,
  connectStreaming,
  disconnectStreaming,
  updateConnectedCatalogs,
  changePlan,
  updatePaymentMethod,
} from './actions'

export default async function SettingsPage(props: PageProps<'/panel/settings'>) {
  const session = await requireSession('CLIENT')
  const searchParams = await props.searchParams
  const instances = await getInstancesForClient(session.clientAccountId!)
  const requested = typeof searchParams.instance === 'string' ? searchParams.instance : undefined
  const selectedInstanceId = resolveSelectedInstanceId(instances, requested)

  if (!selectedInstanceId) return <NoInstancesEmptyState />

  const [catalogSync, connectedCatalogs, clientAccount, paymentMethod, invoices] = await Promise.all([
    db.catalogSync.findUnique({ where: { instanceId: selectedInstanceId } }),
    db.connectedCatalog.findMany({ where: { instanceId: selectedInstanceId } }),
    db.clientAccount.findUniqueOrThrow({ where: { id: session.clientAccountId! } }),
    db.paymentMethod.findUnique({ where: { clientId: session.clientAccountId! } }),
    db.invoice.findMany({ where: { clientId: session.clientAccountId! }, orderBy: { date: 'desc' } }),
  ])

  return (
    <Settings
      instances={instances}
      selectedInstanceId={selectedInstanceId}
      onSelectInstance={selectInstance}
      streamingConnection={{
        provider: catalogSync?.provider === 'YOUTUBE_MUSIC' ? 'youtube_music' : 'spotify',
        connected: catalogSync?.connected ?? false,
        accountEmail: catalogSync?.accountEmail ?? '',
        connectedCatalogs: connectedCatalogs.map((c) => ({ id: c.id, name: c.name, trackCount: c.trackCount })),
      }}
      billing={{
        plan: clientAccount.plan.toLowerCase() as 'starter' | 'growth' | 'enterprise',
        paymentStatus: clientAccount.paymentStatus.toLowerCase() as 'paid' | 'overdue' | 'failed',
        nextPaymentDate: clientAccount.nextPaymentDate.toISOString().slice(0, 10),
        paymentMethod: paymentMethod
          ? {
              brand: paymentMethod.brand,
              last4: paymentMethod.last4,
              expMonth: paymentMethod.expMonth,
              expYear: paymentMethod.expYear,
            }
          : { brand: 'none', last4: '0000', expMonth: 1, expYear: 2030 },
        invoices: invoices.map((inv) => ({
          id: inv.id,
          date: inv.date.toISOString().slice(0, 10),
          amount: inv.amount,
          status: inv.status.toLowerCase() as 'paid' | 'failed',
          plan: inv.plan.toLowerCase() as 'starter' | 'growth' | 'enterprise',
        })),
      }}
      onUpdateInstanceDetails={updateInstanceDetails}
      onConnectStreaming={connectStreaming.bind(null, selectedInstanceId)}
      onDisconnectStreaming={disconnectStreaming.bind(null, selectedInstanceId)}
      onUpdateConnectedCatalogs={updateConnectedCatalogs.bind(null, selectedInstanceId)}
      onChangePlan={changePlan}
      onUpdatePaymentMethod={updatePaymentMethod}
    />
  )
}
