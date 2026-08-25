import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { getInstancesForClient, resolveSelectedInstanceId, GENRE_OPTIONS } from '@/lib/client-panel'
import { PlaybackRules } from '@/components/sections/client-panel/components/PlaybackRules'
import { NoInstancesEmptyState } from '../_components/NoInstancesEmptyState'
import {
  selectInstance,
  updateGenres,
  updateBpmRange,
  updateEnergyRange,
  updateGeofenceRadius,
  addBlacklistEntry,
  removeBlacklistEntry,
} from './actions'

export default async function RulesPage(props: PageProps<'/panel/rules'>) {
  const session = await requireSession('CLIENT')
  const searchParams = await props.searchParams
  const instances = await getInstancesForClient(session.clientAccountId!)
  const requested = typeof searchParams.instance === 'string' ? searchParams.instance : undefined
  const selectedInstanceId = resolveSelectedInstanceId(instances, requested)

  if (!selectedInstanceId) return <NoInstancesEmptyState />

  const [instance, blacklist] = await Promise.all([
    db.instance.findUniqueOrThrow({ where: { id: selectedInstanceId } }),
    db.blacklistEntry.findMany({ where: { instanceId: selectedInstanceId } }),
  ])

  return (
    <PlaybackRules
      instances={instances}
      selectedInstanceId={selectedInstanceId}
      onSelectInstance={selectInstance}
      genreOptions={GENRE_OPTIONS}
      playbackRule={{
        instanceId: instance.id,
        allowedGenres: JSON.parse(instance.allowedGenres) as string[],
        bpmMin: instance.bpmMin,
        bpmMax: instance.bpmMax,
        energyMin: instance.energyMin,
        energyMax: instance.energyMax,
        geofenceRadiusMeters: instance.geofenceRadiusMeters,
        blacklist: blacklist.map((b) => ({
          id: b.id,
          type: b.type.toLowerCase() as 'track' | 'artist',
          name: b.name,
          artist: b.artist ?? undefined,
        })),
      }}
      onUpdateGenres={updateGenres.bind(null, selectedInstanceId)}
      onUpdateBpmRange={updateBpmRange.bind(null, selectedInstanceId)}
      onUpdateEnergyRange={updateEnergyRange.bind(null, selectedInstanceId)}
      onUpdateGeofenceRadius={updateGeofenceRadius.bind(null, selectedInstanceId)}
      onAddBlacklistEntry={addBlacklistEntry.bind(null, selectedInstanceId)}
      onRemoveBlacklistEntry={removeBlacklistEntry}
    />
  )
}
