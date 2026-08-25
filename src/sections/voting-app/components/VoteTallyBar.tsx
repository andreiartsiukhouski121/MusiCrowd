import type { VoteTally } from '@/../product/sections/voting-app/types'

interface VoteTallyBarProps {
  voteTally: VoteTally
}

export function VoteTallyBar({ voteTally }: VoteTallyBarProps) {
  const total = voteTally.likes + voteTally.dislikes

  if (total === 0) {
    return <p className="text-center text-sm text-stone-500 dark:text-stone-400">No votes yet — be the first</p>
  }

  const likePercent = Math.round((voteTally.likes / total) * 100)

  return (
    <div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
        <div className="h-full bg-red-600" style={{ width: `${likePercent}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
        <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{voteTally.likes} likes</span>
        <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{voteTally.dislikes} dislikes</span>
      </div>
    </div>
  )
}
