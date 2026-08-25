import type { TopTrack } from '@/../product/sections/client-panel/types'

interface TrackRankListProps {
  tracks: TopTrack[]
}

export function TrackRankList({ tracks }: TrackRankListProps) {
  const maxVotes = Math.max(...tracks.map((t) => t.likes + t.dislikes), 1)

  return (
    <ol className="divide-y divide-stone-100 dark:divide-stone-800/80">
      {tracks.map((track, index) => {
        const total = track.likes + track.dislikes
        const likeWidth = total > 0 ? (track.likes / maxVotes) * 100 : 0
        const dislikeWidth = total > 0 ? (track.dislikes / maxVotes) * 100 : 0
        return (
          <li key={track.trackId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <span
              className="w-4 shrink-0 text-right text-xs text-stone-400 dark:text-stone-500"
              style={{ fontFamily: 'IBM Plex Mono, monospace' }}
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{track.title}</p>
              <p className="truncate text-xs text-stone-500 dark:text-stone-400">{track.artist}</p>
            </div>
            <div className="hidden w-24 shrink-0 sm:block">
              <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                <div
                  className="h-full bg-[#2a78d6] dark:bg-[#3987e5]"
                  style={{ width: `${likeWidth}%`, marginRight: dislikeWidth > 0 ? 2 : 0 }}
                />
                <div className="h-full bg-[#e34948] dark:bg-[#e66767]" style={{ width: `${dislikeWidth}%` }} />
              </div>
            </div>
            <div
              className="flex shrink-0 gap-3 text-right text-xs"
              style={{ fontFamily: 'IBM Plex Mono, monospace' }}
            >
              <span className="flex items-center gap-1 text-stone-600 dark:text-stone-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2a78d6] dark:bg-[#3987e5]" />
                {track.likes.toLocaleString()}
              </span>
              <span className="flex items-center gap-1 text-stone-600 dark:text-stone-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e34948] dark:bg-[#e66767]" />
                {track.dislikes.toLocaleString()}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
