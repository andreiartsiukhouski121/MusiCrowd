import { RefreshCw } from 'lucide-react'
import type { RejoinScreenProps } from '@/../product/sections/voting-app/types'

export function RejoinScreen({ venue, onRejoin }: RejoinScreenProps) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-6 py-10 text-center dark:bg-stone-950"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <span className="mb-10 text-lg font-bold tracking-tight" style={{ fontFamily: 'Playfair Display, serif' }}>
        <span className="text-zinc-900 dark:text-zinc-50">Music</span>
        <span className="text-red-600 dark:text-red-500">Crawd</span>
      </span>

      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-stone-200 dark:bg-stone-800">
        <RefreshCw className="h-9 w-9 text-stone-400 dark:text-stone-500" strokeWidth={1.75} />
      </div>

      <h1
        className="mt-8 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
        style={{ fontFamily: 'Playfair Display, serif' }}
      >
        Your session has ended
      </h1>
      <p className="mt-2 max-w-xs text-sm text-stone-500 dark:text-stone-400">
        Check in again to keep voting at {venue.name}.
      </p>

      <button
        type="button"
        onClick={() => onRejoin?.()}
        className="mt-8 rounded-full bg-red-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-transform active:scale-95"
      >
        Rejoin
      </button>
    </div>
  )
}
