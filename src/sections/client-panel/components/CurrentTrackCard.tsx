import { Disc3 } from 'lucide-react'
import type { Track } from '@/../product/sections/client-panel/types'

interface CurrentTrackCardProps {
  track: Track | null
  isLive: boolean
}

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function CurrentTrackCard({ track, isLive }: CurrentTrackCardProps) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
          Now playing
        </h3>
        {isLive && track && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-medium text-white">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            LIVE
          </span>
        )}
      </div>

      {track ? (
        <div className="mt-4 flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
            <Disc3 className="h-5 w-5 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{track.title}</p>
            <p className="truncate text-sm text-stone-500 dark:text-stone-400">{track.artist}</p>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">No track playing — instance is offline.</p>
      )}

      {track && (
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-stone-100 pt-4 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
          <span>{track.genre}</span>
          <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{track.bpm} BPM</span>
          <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{track.energyScore}% energy</span>
          <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{formatDuration(track.durationSeconds)}</span>
        </div>
      )}
    </div>
  )
}
