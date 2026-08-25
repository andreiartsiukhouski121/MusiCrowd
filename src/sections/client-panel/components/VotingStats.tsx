import { TrendingUp } from 'lucide-react'
import { InstanceSwitcher } from './InstanceSwitcher'
import { VoteTrendChart } from './VoteTrendChart'
import { SessionVolumeChart } from './SessionVolumeChart'
import { TrackRankList } from './TrackRankList'
import { GenreBreakdownBars } from './GenreBreakdownBars'
import type { VotingStatsProps } from '@/../product/sections/client-panel/types'

export function VotingStats({ instances, selectedInstanceId, votingStats, onSelectInstance }: VotingStatsProps) {
  const selectedInstance = instances.find((instance) => instance.id === selectedInstanceId) ?? instances[0]

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Voting Stats
          </h1>
          <div className="mt-2 h-0.5 w-10 bg-red-600" />
        </div>

        {instances.length > 1 && selectedInstance && (
          <InstanceSwitcher
            instances={instances}
            selectedInstanceId={selectedInstance.id}
            onSelectInstance={onSelectInstance}
          />
        )}
      </div>

      <div className="space-y-6">
        {/* Vote trend */}
        <section className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
              <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.75} />
              Vote trend
            </h2>
            <span className="text-xs text-stone-400 dark:text-stone-500">Rolling 3-month window</span>
          </div>
          <VoteTrendChart data={votingStats.voteTrend} />
        </section>

        {/* Session volume */}
        <section className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
          <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Session volume
          </h2>
          <SessionVolumeChart data={votingStats.sessionVolume} />
        </section>

        {/* Top / bottom tracks */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
              Top tracks
            </h2>
            <TrackRankList tracks={votingStats.topTracks} />
          </section>

          <section className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
              Bottom tracks
            </h2>
            <TrackRankList tracks={votingStats.bottomTracks} />
          </section>
        </div>

        {/* Genre breakdown */}
        <section className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
          <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Genre preference breakdown
          </h2>
          <GenreBreakdownBars entries={votingStats.genreBreakdown} />
        </section>
      </div>
    </div>
  )
}
