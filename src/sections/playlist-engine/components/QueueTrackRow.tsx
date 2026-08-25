import type { QueuedTrack } from '@/../product/sections/playlist-engine/types'

const BREAKDOWN_METERS: { key: keyof QueuedTrack['scoreBreakdown']; label: string }[] = [
  { key: 'voteScore', label: 'Votes' },
  { key: 'historyScore', label: 'History' },
  { key: 'ruleFitScore', label: 'Rules' },
]

/** A single row in the engine-ordered queue: rank, track, score, and the weighted breakdown behind it. */
export function QueueTrackRow({ track }: { track: QueuedTrack }) {
  return (
    <li
      className={`flex flex-col gap-3 border-b border-stone-100 p-4 last:border-0 sm:flex-row sm:items-center sm:gap-5 dark:border-stone-800/80 ${
        track.isCurrent ? 'bg-red-50/60 dark:bg-red-950/10' : ''
      }`}
    >
      <div className="flex items-center gap-3 sm:w-56 sm:shrink-0">
        <span
          className="w-5 shrink-0 text-right text-sm text-stone-400 dark:text-stone-500"
          style={{ fontFamily: 'IBM Plex Mono, monospace' }}
        >
          {track.position + 1}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{track.title}</p>
            {track.isCurrent && (
              <span className="shrink-0 rounded-sm bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                Now playing
              </span>
            )}
          </div>
          <p className="truncate text-xs text-stone-500 dark:text-stone-400">{track.artist}</p>
        </div>
      </div>

      <div className="flex flex-1 items-center gap-4">
        <div className="flex-1 space-y-1.5">
          {BREAKDOWN_METERS.map(({ key, label }) => (
            <div key={key} className="flex items-center gap-2">
              <span className="w-14 shrink-0 text-[11px] uppercase tracking-wide text-stone-400 dark:text-stone-500">
                {label}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                <div
                  className="h-full rounded-full bg-zinc-700 dark:bg-zinc-400"
                  style={{ width: `${track.scoreBreakdown[key]}%` }}
                />
              </div>
              <span
                className="w-6 shrink-0 text-right text-[11px] text-stone-400 dark:text-stone-500"
                style={{ fontFamily: 'IBM Plex Mono, monospace' }}
              >
                {track.scoreBreakdown[key]}
              </span>
            </div>
          ))}
        </div>

        <div className="shrink-0 text-right">
          <p
            className={`text-2xl font-bold ${
              track.isCurrent ? 'text-red-700 dark:text-red-400' : 'text-zinc-900 dark:text-zinc-100'
            }`}
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            {track.score}
          </p>
          <p className="text-[10px] uppercase tracking-wide text-stone-400 dark:text-stone-500">score</p>
        </div>
      </div>
    </li>
  )
}
