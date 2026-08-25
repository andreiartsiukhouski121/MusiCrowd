import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { EngineOverview } from '@/components/sections/playlist-engine/components'
import type { EngineInstance } from '@/components/sections/playlist-engine/types'
import { selectInstance } from './actions'

export default async function PlaylistEnginePage() {
  await requireSession('ADMIN')

  const rows = await db.instance.findMany({
    include: { client: true, catalogSync: true, _count: { select: { queueEntries: true } } },
    orderBy: { name: 'asc' },
  })

  const instances: EngineInstance[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    clientName: row.client.name,
    city: row.city,
    engineStatus: row.engineStatus.toLowerCase() as EngineInstance['engineStatus'],
    queueSize: row._count.queueEntries,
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
  }))

  return <EngineOverview instances={instances} onSelectInstance={selectInstance} />
}
