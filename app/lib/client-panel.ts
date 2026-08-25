import 'server-only'
import { db } from '@/lib/db'
import type { Instance as ClientPanelInstance } from '@/components/sections/client-panel/types'

export const GENRE_OPTIONS = [
  'House', 'Techno', 'Pop', 'Hip-Hop', 'R&B', 'Indie', 'Latin', 'Top 40',
  'Deep House', 'Disco', 'Jazz', 'Lo-Fi', 'Trap', 'Country', 'Rock',
]

function shareableLinkFor(slug: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3100'
  return `${base}/vote/${slug}`
}

export async function getInstancesForClient(clientAccountId: string): Promise<ClientPanelInstance[]> {
  const instances = await db.instance.findMany({
    where: { clientId: clientAccountId },
    orderBy: { name: 'asc' },
  })

  const sessionCounts = await db.session.groupBy({
    by: ['instanceId'],
    where: { instanceId: { in: instances.map((i) => i.id) }, status: 'ACTIVE' },
    _count: { _all: true },
  })
  const countByInstance = new Map(sessionCounts.map((s) => [s.instanceId, s._count._all]))

  return instances.map((inst) => ({
    id: inst.id,
    name: inst.name,
    city: inst.city,
    status: inst.engineStatus === 'OFFLINE' ? 'offline' : 'online',
    activeSessions: countByInstance.get(inst.id) ?? 0,
    currentTrackId: inst.currentTrackId,
    geofenceRadiusMeters: inst.geofenceRadiusMeters,
    shareableLink: shareableLinkFor(inst.shareableSlug),
    qrCodeUrl: `/api/qr?slug=${inst.shareableSlug}`,
  }))
}

/** Resolves the selected instance id from a search param, falling back to the client's first instance. */
export function resolveSelectedInstanceId(instances: ClientPanelInstance[], requested?: string) {
  if (requested && instances.some((i) => i.id === requested)) return requested
  return instances[0]?.id ?? null
}

export async function assertOwnsInstance(clientAccountId: string, instanceId: string) {
  const instance = await db.instance.findFirst({ where: { id: instanceId, clientId: clientAccountId } })
  if (!instance) throw new Error('Forbidden: instance does not belong to this client account')
  return instance
}
