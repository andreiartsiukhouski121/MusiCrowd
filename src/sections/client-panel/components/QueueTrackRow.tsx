import type { QueueTrack } from '@/../product/sections/client-panel/types'

interface QueueTrackRowProps {
  track: QueueTrack
}

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function QueueTrackRow({ track }: QueueTrackRowProps) {
  return (
    <div className="flex items-center gap-4 border-b border-stone-100 bg-white px-4 py-3 last:border-b-0 dark:border-stone-900 dark:bg-stone-950 sm:px-5">
      <span
        className="w-6 shrink-0 text-right text-sm text-stone-400 dark:text-stone-600"
        style={{ fontFamily: 'Playfair Display, serif' }}
      >
        {track.position}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{track.title}</p>
        <p className="truncate text-xs text-stone-500 dark:text-stone-400">{track.artist}</p>
      </div>
      <div className="hidden shrink-0 items-center gap-3 text-xs text-stone-400 dark:text-stone-500 sm:flex">
        <span className="text-stone-500 dark:text-stone-400" style={{ fontFamily: 'Inter, sans-serif' }}>
          {track.genre}
        </span>
        <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{track.bpm} BPM</span>
        <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{formatDuration(track.durationSeconds)}</span>
      </div>
    </div>
  )
}
