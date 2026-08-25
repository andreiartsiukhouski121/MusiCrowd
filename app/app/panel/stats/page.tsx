import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { getInstancesForClient, resolveSelectedInstanceId } from '@/lib/client-panel'
import { VotingStats } from '@/components/sections/client-panel/components/VotingStats'
import { NoInstancesEmptyState } from '../_components/NoInstancesEmptyState'
import { selectInstance } from './actions'

export default async function StatsPage(props: PageProps<'/panel/stats'>) {
  const session = await requireSession('CLIENT')
  const searchParams = await props.searchParams
  const instances = await getInstancesForClient(session.clientAccountId!)
  const requested = typeof searchParams.instance === 'string' ? searchParams.instance : undefined
  const selectedInstanceId = resolveSelectedInstanceId(instances, requested)

  if (!selectedInstanceId) return <NoInstancesEmptyState />

  const [voteTrend, sessionVolume, trackStats] = await Promise.all([
    db.voteTrendPoint.findMany({ where: { instanceId: selectedInstanceId }, orderBy: { date: 'asc' } }),
    db.sessionVolumePoint.findMany({ where: { instanceId: selectedInstanceId }, orderBy: { date: 'asc' } }),
    db.trackStat.findMany({ where: { instanceId: selectedInstanceId }, include: { track: true } }),
  ])

  const sortedByLikes = [...trackStats].sort((a, b) => b.likes - a.likes)
  const sortedByDislikeRatio = [...trackStats].sort(
    (a, b) => b.dislikes - b.likes - (a.dislikes - a.likes)
  )

  const genreTotals = new Map<string, { likes: number; dislikes: number }>()
  for (const stat of trackStats) {
    const current = genreTotals.get(stat.track.genre) ?? { likes: 0, dislikes: 0 }
    current.likes += stat.likes
    current.dislikes += stat.dislikes
    genreTotals.set(stat.track.genre, current)
  }

  return (
    <VotingStats
      instances={instances}
      selectedInstanceId={selectedInstanceId}
      onSelectInstance={selectInstance}
      votingStats={{
        voteTrend: voteTrend.map((p) => ({
          date: p.date.toISOString().slice(0, 10),
          likes: p.likes,
          dislikes: p.dislikes,
        })),
        sessionVolume: sessionVolume.map((p) => ({
          date: p.date.toISOString().slice(0, 10),
          sessions: p.sessions,
        })),
        topTracks: sortedByLikes.slice(0, 5).map((s) => ({
          trackId: s.track.id,
          title: s.track.title,
          artist: s.track.artist,
          likes: s.likes,
          dislikes: s.dislikes,
        })),
        bottomTracks: sortedByDislikeRatio.slice(0, 5).map((s) => ({
          trackId: s.track.id,
          title: s.track.title,
          artist: s.track.artist,
          likes: s.likes,
          dislikes: s.dislikes,
        })),
        genreBreakdown: Array.from(genreTotals.entries())
          .map(([genre, totals]) => ({
            genre,
            likePercentage: Math.round((totals.likes / Math.max(totals.likes + totals.dislikes, 1)) * 100),
            totalVotes: totals.likes + totals.dislikes,
          }))
          .sort((a, b) => b.totalVotes - a.totalVotes),
      }}
    />
  )
}
