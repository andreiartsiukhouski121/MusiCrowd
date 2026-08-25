import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { getInstancesForClient, resolveSelectedInstanceId } from '@/lib/client-panel'
import { Dashboard } from '@/components/sections/client-panel/components/Dashboard'
import { NoInstancesEmptyState } from '../_components/NoInstancesEmptyState'
import { dismissAlert, selectInstance } from './actions'

export default async function DashboardPage(props: PageProps<'/panel/dashboard'>) {
  const session = await requireSession('CLIENT')
  const searchParams = await props.searchParams
  const instances = await getInstancesForClient(session.clientAccountId!)
  const requested = typeof searchParams.instance === 'string' ? searchParams.instance : undefined
  const selectedInstanceId = resolveSelectedInstanceId(instances, requested)

  if (!selectedInstanceId) return <NoInstancesEmptyState />

  const selected = instances.find((i) => i.id === selectedInstanceId)!

  const [alerts, currentTrack] = await Promise.all([
    db.alert.findMany({ where: { instanceId: selectedInstanceId, dismissed: false }, orderBy: { createdAt: 'desc' } }),
    selected.currentTrackId
      ? db.track.findUnique({ where: { id: selected.currentTrackId } })
      : Promise.resolve(null),
  ])

  return (
    <Dashboard
      instances={instances}
      selectedInstanceId={selectedInstanceId}
      onSelectInstance={selectInstance}
      alerts={alerts.map((a) => ({
        id: a.id,
        severity: a.severity.toLowerCase() as 'info' | 'warning' | 'critical',
        message: a.message,
        createdAt: a.createdAt.toISOString(),
      }))}
      currentTrack={
        currentTrack
          ? {
              id: currentTrack.id,
              title: currentTrack.title,
              artist: currentTrack.artist,
              genre: currentTrack.genre,
              bpm: currentTrack.bpm,
              energyScore: currentTrack.energyScore,
              durationSeconds: currentTrack.durationSeconds,
            }
          : null
      }
      onDismissAlert={dismissAlert}
    />
  )
}
