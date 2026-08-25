import Link from 'next/link'
import { Router } from 'lucide-react'
import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'

function formatLastActive(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export default async function InstancesPage() {
  await requireSession('ADMIN')

  const [instances, activeSessionCounts, lastActiveByInstance] = await Promise.all([
    db.instance.findMany({
      include: { client: { select: { name: true } } },
      orderBy: { name: 'asc' },
    }),
    db.session.groupBy({ by: ['instanceId'], where: { status: 'ACTIVE' }, _count: { _all: true } }),
    db.session.groupBy({ by: ['instanceId'], _max: { joinedAt: true } }),
  ])

  const activeCountByInstance = new Map(activeSessionCounts.map((row) => [row.instanceId, row._count._all]))
  const lastActiveMap = new Map(lastActiveByInstance.map((row) => [row.instanceId, row._max.joinedAt]))

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="mb-6">
        <h1
          className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          Instances
        </h1>
        <div className="mt-2 h-0.5 w-10 bg-red-600" />
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
          {instances.length} venue instance{instances.length === 1 ? '' : 's'} across all clients
        </p>
      </div>

      {instances.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 px-6 py-16 text-center dark:border-stone-700">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
            <Router className="h-5 w-5 text-zinc-400" strokeWidth={1.5} />
          </div>
          <p className="font-medium text-zinc-900 dark:text-zinc-100">No instances yet</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs font-medium uppercase tracking-wide text-stone-500 dark:border-stone-800 dark:text-stone-400">
                <th className="py-3 pl-4 pr-3 font-medium sm:pl-6">Venue</th>
                <th className="px-3 py-3 font-medium">Client</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">Active sessions</th>
                <th className="px-3 py-3 font-medium">Last active</th>
                <th className="py-3 pl-3 pr-4 sm:pr-6" />
              </tr>
            </thead>
            <tbody>
              {instances.map((inst) => {
                const isOnline = inst.engineStatus !== 'OFFLINE'
                const lastActive = lastActiveMap.get(inst.id) ?? null
                return (
                  <tr
                    key={inst.id}
                    className="border-b border-stone-100 last:border-0 hover:bg-stone-50/80 dark:border-stone-800/80 dark:hover:bg-stone-900/50"
                  >
                    <td className="py-3 pl-4 pr-3 sm:pl-6">
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
                          <Router className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-zinc-900 dark:text-zinc-100">
                            {inst.name}
                          </span>
                          <span className="block truncate text-xs text-stone-500 dark:text-stone-400">
                            {inst.city}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                      {inst.client.name}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isOnline
                            ? 'bg-stone-100 text-zinc-600 dark:bg-stone-800 dark:text-zinc-400'
                            : 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${isOnline ? 'bg-zinc-500' : 'bg-red-500'}`} />
                        {isOnline ? 'Online' : 'Offline'}
                      </span>
                    </td>
                    <td
                      className="whitespace-nowrap px-3 py-3 text-sm text-zinc-700 dark:text-zinc-300"
                      style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                    >
                      {activeCountByInstance.get(inst.id) ?? 0}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-sm text-stone-500 dark:text-stone-400">
                      {formatLastActive(lastActive ? lastActive.toISOString() : null)}
                    </td>
                    <td className="whitespace-nowrap py-3 pl-3 pr-4 text-right sm:pr-6">
                      <Link
                        href={`/admin/playlist-engine/${inst.id}`}
                        className="text-sm font-medium text-red-700 hover:underline dark:text-red-400"
                      >
                        View engine
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
