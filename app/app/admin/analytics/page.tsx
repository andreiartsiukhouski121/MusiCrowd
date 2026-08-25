import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'

function startOfDay(d: Date) {
  const copy = new Date(d)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function daysAgo(n: number) {
  const d = startOfDay(new Date())
  d.setDate(d.getDate() - n)
  return d
}

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10)
}

export default async function AnalyticsPage() {
  await requireSession('ADMIN')

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const last30Days = daysAgo(29)
  const last14Days = daysAgo(13)

  const [
    totalClients,
    totalInstances,
    activeSessionsNow,
    votesLast30DaysAgg,
    newClientsThisMonth,
    recentPoints,
    topInstanceVotes,
  ] = await Promise.all([
    db.clientAccount.count(),
    db.instance.count(),
    db.session.count({ where: { status: 'ACTIVE' } }),
    db.voteTrendPoint.aggregate({
      _sum: { likes: true, dislikes: true },
      where: { date: { gte: last30Days } },
    }),
    db.clientAccount.count({ where: { createdAt: { gte: startOfMonth } } }),
    db.voteTrendPoint.findMany({ where: { date: { gte: last14Days } } }),
    db.voteTrendPoint.groupBy({
      by: ['instanceId'],
      where: { date: { gte: last30Days } },
      _sum: { likes: true, dislikes: true },
    }),
  ])

  const votesLast30Days = (votesLast30DaysAgg._sum.likes ?? 0) + (votesLast30DaysAgg._sum.dislikes ?? 0)

  // Bucket the 14-day trend by calendar day across ALL instances.
  const byDay = new Map<string, number>()
  for (let i = 0; i < 14; i++) {
    byDay.set(dayKey(daysAgo(13 - i)), 0)
  }
  for (const point of recentPoints) {
    const key = dayKey(startOfDay(point.date))
    if (byDay.has(key)) byDay.set(key, byDay.get(key)! + point.likes + point.dislikes)
  }
  const trend = Array.from(byDay.entries()).map(([date, votes]) => ({ date, votes }))
  const maxVotes = Math.max(1, ...trend.map((t) => t.votes))

  // Top 5 instances by vote activity in the last 30 days.
  const topIds = topInstanceVotes
    .map((row) => ({ instanceId: row.instanceId, votes: (row._sum.likes ?? 0) + (row._sum.dislikes ?? 0) }))
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 5)

  const topInstances = await db.instance.findMany({
    where: { id: { in: topIds.map((t) => t.instanceId) } },
    include: { client: { select: { name: true } } },
  })
  const topInstanceById = new Map(topInstances.map((i) => [i.id, i]))

  const metrics = [
    { label: 'Total clients', value: totalClients },
    { label: 'Total instances', value: totalInstances },
    { label: 'Active sessions now', value: activeSessionsNow },
    { label: 'Votes (30 days)', value: votesLast30Days },
    { label: 'New clients this month', value: newClientsThisMonth },
  ]

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="mb-6">
        <h1
          className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          Analytics
        </h1>
        <div className="mt-2 h-0.5 w-10 bg-red-600" />
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">Platform-wide activity across all clients</p>
      </div>

      {/* Metric cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-950"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
              {m.label}
            </p>
            <p
              className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50"
              style={{ fontFamily: 'IBM Plex Mono, monospace' }}
            >
              {m.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Vote trend bars */}
        <div className="rounded-lg border border-stone-200 bg-white p-5 lg:col-span-2 dark:border-stone-800 dark:bg-stone-950">
          <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-zinc-50" style={{ fontFamily: 'Playfair Display, serif' }}>
            Votes per day (last 14 days)
          </h2>
          <div className="flex h-40 items-end gap-1.5">
            {trend.map((t) => (
              <div key={t.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <div
                  className="w-full rounded-t bg-red-500/80 dark:bg-red-500/70"
                  style={{ height: `${Math.max(2, (t.votes / maxVotes) * 100)}%` }}
                  title={`${t.date}: ${t.votes} votes`}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-1.5 text-[10px] text-stone-400 dark:text-stone-500">
            {trend.map((t, i) => (
              <div key={t.date} className="flex-1 text-center">
                {i === 0 || i === trend.length - 1 ? new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
              </div>
            ))}
          </div>
        </div>

        {/* Top activity */}
        <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
          <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-zinc-50" style={{ fontFamily: 'Playfair Display, serif' }}>
            Top instances (30d)
          </h2>
          {topIds.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">No vote activity in the last 30 days.</p>
          ) : (
            <ol className="space-y-3">
              {topIds.map((entry, i) => {
                const instance = topInstanceById.get(entry.instanceId)
                if (!instance) return null
                return (
                  <li key={entry.instanceId} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-stone-100 text-[10px] font-medium text-zinc-500 dark:bg-stone-800 dark:text-zinc-400">
                        {i + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {instance.name}
                        </span>
                        <span className="block truncate text-xs text-stone-500 dark:text-stone-400">
                          {instance.client.name}
                        </span>
                      </span>
                    </span>
                    <span
                      className="shrink-0 text-sm font-medium text-zinc-700 dark:text-zinc-300"
                      style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                    >
                      {entry.votes.toLocaleString()}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  )
}
