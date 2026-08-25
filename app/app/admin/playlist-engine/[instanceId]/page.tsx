import { notFound } from 'next/navigation'
import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { InstanceEngineDetail } from '@/components/sections/playlist-engine/components'
import type { EngineInstance, QueuedTrack } from '@/components/sections/playlist-engine/types'
import { goBackToOverview } from '../actions'

export default async function PlaylistEngineInstanceDetailPage(props: PageProps<'/admin/playlist-engine/[instanceId]'>) {
  await requireSession('ADMIN')
  const { instanceId } = await props.params

  const row = await db.instance.findUnique({
    where: { id: instanceId },
    include: { client: true, catalogSync: true },
  })

  if (!row) notFound()

  const instance: EngineInstance = {
    id: row.id,
    name: row.name,
    clientName: row.client.name,
    city: row.city,
    engineStatus: row.engineStatus.toLowerCase() as EngineInstance['engineStatus'],
    queueSize: 0,
    catalogSync: row.catalogSync
      ? {
          provider: row.catalogSync.provider.toLowerCase() as EngineInstance['catalogSync']['provider'],
          status: row.catalogSync.status.toLowerCase() as EngineInstance['catalogSync']['status'],
          lastSyncedAt: row.catalogSync.lastSyncedAt.toISOString(),
          trackCount: row.catalogSync.trackCount,
          errorMessage: row.catalogSync.errorMessage,
        }
      : {
          provider: 'spotify',
          status: 'error',
          lastSyncedAt: row.createdAt.toISOString(),
          trackCount: 0,
          errorMessage: 'No catalog connected',
        },
  }

  const entries = await db.queueEntry.findMany({
    where: { instanceId },
    include: { track: true },
    orderBy: { position: 'asc' },
  })

  const queue: QueuedTrack[] = entries.map((entry) => ({
    id: entry.track.id,
    title: entry.track.title,
    artist: entry.track.artist,
    position: entry.position,
    isCurrent: entry.isCurrent,
    score: entry.score,
    scoreBreakdown: {
      voteScore: entry.voteScore,
      historyScore: entry.historyScore,
      ruleFitScore: entry.ruleFitScore,
    },
  }))

  instance.queueSize = queue.length

  return <InstanceEngineDetail instance={instance} queue={queue} onBack={goBackToOverview} />
}
