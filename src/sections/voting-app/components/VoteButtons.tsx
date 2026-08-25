import { Heart, X } from 'lucide-react'
import type { VoteChoice } from '@/../product/sections/voting-app/types'

interface VoteButtonsProps {
  myVote: VoteChoice | null
  onVote?: (choice: VoteChoice) => void
}

export function VoteButtons({ myVote, onVote }: VoteButtonsProps) {
  const isLiked = myVote === 'like'
  const isDisliked = myVote === 'dislike'

  return (
    <div className="flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => onVote?.('dislike')}
        aria-pressed={isDisliked}
        className={`flex h-16 w-16 items-center justify-center rounded-full border-2 transition-all ${
          isDisliked
            ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
            : 'border-stone-300 text-zinc-500 hover:border-stone-400 hover:text-zinc-700 dark:border-stone-700 dark:text-zinc-400 dark:hover:border-stone-600 dark:hover:text-zinc-200'
        }`}
      >
        <X className="h-6 w-6" strokeWidth={2} />
      </button>

      <button
        type="button"
        onClick={() => onVote?.('like')}
        aria-pressed={isLiked}
        className={`flex h-20 w-20 items-center justify-center rounded-full border-2 transition-all ${
          isLiked
            ? 'scale-105 border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/30'
            : 'border-stone-300 text-zinc-500 hover:border-red-300 hover:text-red-500 dark:border-stone-700 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400'
        }`}
      >
        <Heart className="h-8 w-8" strokeWidth={2} fill={isLiked ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}
