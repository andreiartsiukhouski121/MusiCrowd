import type { GenreBreakdownEntry } from '@/../product/sections/client-panel/types'

interface GenreBreakdownBarsProps {
  entries: GenreBreakdownEntry[]
}

export function GenreBreakdownBars({ entries }: GenreBreakdownBarsProps) {
  return (
    <ul className="space-y-3">
      {entries.map((entry) => (
        <li key={entry.genre}>
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{entry.genre}</span>
            <span className="text-xs text-stone-400 dark:text-stone-500" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
              {entry.totalVotes.toLocaleString()} votes
            </span>
          </div>
          <div className="flex h-2.5 w-full items-center rounded-full bg-stone-100 dark:bg-stone-800">
            <div
              className="h-full rounded-full bg-[#2a78d6] dark:bg-[#3987e5]"
              style={{ width: `${Math.max(entry.likePercentage, 4)}%` }}
            />
            <span
              className="ml-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              style={{ fontFamily: 'IBM Plex Mono, monospace' }}
            >
              {entry.likePercentage}%
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}
