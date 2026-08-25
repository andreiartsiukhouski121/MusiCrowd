import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { getInstancesForClient, resolveSelectedInstanceId } from '@/lib/client-panel'
import { NowPlaying } from '@/components/sections/client-panel/components/NowPlaying'
import { NoInstancesEmptyState } from '../_components/NoInstancesEmptyState'
import { selectInstance } from './actions'

export default async function QueuePage(props: PageProps<'/panel/queue'>) {
  const session = await requireSession('CLIENT')
  const searchParams = await props.searchParams
  const instances = await getInstancesForClient(session.clientAccountId!)
  const requested = typeof searchParams.instance === 'string' ? searchParams.instance : undefined
  const selectedInstanceId = resolveSelectedInstanceId(instances, requested)

  if (!selectedInstanceId) return <NoInstancesEmptyState />

  const selected = instances.find((i) => i.id === selectedInstanceId)!

  const [currentTrack, queueEntries] = await Promise.all([
    selected.currentTrackId ? db.track.findUnique({ where: { id: selected.currentTrackId } }) : Promise.resolve(null),
    db.queueEntry.findMany({
      where: { instanceId: selectedInstanceId, isCurrent: false },
      include: { track: true },
      orderBy: { position: 'asc' },
    }),
  ])

  return (
    <NowPlaying
      instances={instances}
      selectedInstanceId={selectedInstanceId}
      onSelectInstance={selectInstance}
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
      queue={queueEntries.map((entry) => ({
        id: entry.track.id,
        title: entry.track.title,
        artist: entry.track.artist,
        genre: entry.track.genre,
        bpm: entry.track.bpm,
        energyScore: entry.track.energyScore,
        durationSeconds: entry.track.durationSeconds,
        position: entry.position,
      }))}
    />
  )
}
