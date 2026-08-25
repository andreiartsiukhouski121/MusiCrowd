import { MapPin } from 'lucide-react'
import { AlbumArt } from './AlbumArt'
import { VoteTallyBar } from './VoteTallyBar'
import { VoteButtons } from './VoteButtons'
import type { VotingScreenProps } from '@/../product/sections/voting-app/types'

export function VotingScreen({ venue, track, voteTally, myVote, onVote }: VotingScreenProps) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-6 py-10 dark:bg-stone-950"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-5 flex items-center justify-center gap-1.5 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
          <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
          {venue.name}
        </div>

        <AlbumArt isLive />

        <div className="mt-6 text-center">
          <h1
            className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            {track.title}
          </h1>
          <p className="mt-1 text-base text-stone-500 dark:text-stone-400">{track.artist}</p>

          <div className="mt-3 flex items-center justify-center gap-3 text-xs text-stone-500 dark:text-stone-400">
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 dark:bg-stone-800">{track.genre}</span>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{track.bpm} BPM</span>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{track.energyScore}% energy</span>
          </div>
        </div>

        <div className="mt-8">
          <VoteTallyBar voteTally={voteTally} />
        </div>

        <div className="mt-8">
          <VoteButtons myVote={myVote} onVote={onVote} />
        </div>
      </div>
    </div>
  )
}
