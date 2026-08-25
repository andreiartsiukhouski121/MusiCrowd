import { LocationPulse } from './LocationPulse'
import type { JoinScreenProps } from '@/../product/sections/voting-app/types'

export function JoinScreen({ venue }: JoinScreenProps) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-6 py-10 text-center dark:bg-stone-950"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <span className="mb-10 text-lg font-bold tracking-tight" style={{ fontFamily: 'Playfair Display, serif' }}>
        <span className="text-zinc-900 dark:text-zinc-50">Music</span>
        <span className="text-red-600 dark:text-red-500">Crawd</span>
      </span>

      <LocationPulse />

      <h1
        className="mt-8 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
        style={{ fontFamily: 'Playfair Display, serif' }}
      >
        {venue.name}
      </h1>
      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Checking your location…</p>
      <p className="mt-6 max-w-xs text-xs text-stone-400 dark:text-stone-500">
        Make sure location services are enabled to join the vote.
      </p>
    </div>
  )
}
