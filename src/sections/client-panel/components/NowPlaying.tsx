import { Disc3 } from 'lucide-react'
import { InstanceSwitcher } from './InstanceSwitcher'
import { QueueTrackRow } from './QueueTrackRow'
import type { NowPlayingProps } from '@/../product/sections/client-panel/types'

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function NowPlaying({
  instances,
  selectedInstanceId,
  currentTrack,
  queue,
  onSelectInstance,
}: NowPlayingProps) {
  const selectedInstance = instances.find((instance) => instance.id === selectedInstanceId) ?? instances[0]
  const isLive = selectedInstance?.status === 'online' && !!currentTrack

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Now Playing <span className="text-red-600">/</span> Queue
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

      {/* Now playing hero */}
      <div className="overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
        {currentTrack ? (
          <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
              <Disc3 className="h-9 w-9 text-zinc-400 dark:text-zinc-500" strokeWidth={1.25} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center gap-2.5">
                <span className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
                  Now playing
                </span>
                {isLive && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-medium text-white">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                    LIVE
                  </span>
                )}
              </div>
              <h2
                className="truncate text-2xl font-bold text-zinc-900 dark:text-zinc-50 sm:text-3xl"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                {currentTrack.title}
              </h2>
              <p className="mt-1 truncate text-sm text-stone-500 dark:text-stone-400">{currentTrack.artist}</p>

              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-stone-100 pt-4 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
                <span>{currentTrack.genre}</span>
                <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{currentTrack.bpm} BPM</span>
                <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{currentTrack.energyScore}% energy</span>
                <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
                  {formatDuration(currentTrack.durationSeconds)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center">
            <p className="text-sm text-stone-500 dark:text-stone-400">No track playing — instance is offline.</p>
          </div>
        )}
      </div>

      {/* Queue */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Up next <span className="text-stone-400 dark:text-stone-500">({queue.length})</span>
          </h2>
          <p className="text-right text-xs text-stone-400 dark:text-stone-500">Ordered by the recommendation engine</p>
        </div>

        {queue.length > 0 ? (
          <div className="overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800">
            {queue.map((track) => (
              <QueueTrackRow key={track.id} track={track} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-stone-200 bg-white p-8 text-center dark:border-stone-800 dark:bg-stone-950">
            <p className="text-sm text-stone-500 dark:text-stone-400">The queue is empty right now.</p>
          </div>
        )}
      </div>
    </div>
  )
}
