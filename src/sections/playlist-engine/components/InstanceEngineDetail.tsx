import { ArrowLeft, ListMusic } from 'lucide-react'
import { CatalogSyncCard } from './CatalogSyncCard'
import { QueueTrackRow } from './QueueTrackRow'
import type { InstanceEngineDetailProps } from '@/../product/sections/playlist-engine/types'

export function InstanceEngineDetail({ instance, queue, onBack }: InstanceEngineDetailProps) {
  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <button
        type="button"
        onClick={() => onBack?.()}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-red-700 dark:text-stone-400 dark:hover:text-red-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        All instances
      </button>

      <div className="mb-6">
        <h1
          className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          {instance.name}
        </h1>
        <div className="mt-2 h-0.5 w-10 bg-red-600" />
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
          {instance.clientName} · {instance.city}
        </p>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        <CatalogSyncCard sync={instance.catalogSync} />

        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3 dark:border-stone-800">
            <h2 className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
              Current queue
            </h2>
            <span
              className="text-xs text-stone-400 dark:text-stone-500"
              style={{ fontFamily: 'IBM Plex Mono, monospace' }}
            >
              {queue.length} track{queue.length === 1 ? '' : 's'}
            </span>
          </div>

          {queue.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
                <ListMusic className="h-5 w-5 text-zinc-400" strokeWidth={1.5} />
              </div>
              <p className="mb-1 font-medium text-zinc-900 dark:text-zinc-100">Queue is empty</p>
              <p className="max-w-xs text-sm text-stone-500 dark:text-stone-400">
                The engine has no tracks ranked for this instance right now.
              </p>
            </div>
          ) : (
            <ol>
              {queue.map((track) => (
                <QueueTrackRow key={track.id} track={track} />
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  )
}
