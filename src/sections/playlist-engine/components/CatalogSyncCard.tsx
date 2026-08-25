import { AlertTriangle, Disc3, ListMusic, Youtube } from 'lucide-react'
import { CatalogSyncBadge } from './EngineInstanceRow'
import type { CatalogSync, StreamingProvider } from '@/../product/sections/playlist-engine/types'

function formatProviderName(provider: StreamingProvider) {
  return provider === 'spotify' ? 'Spotify' : 'YouTube Music'
}

function formatSyncTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export function CatalogSyncCard({ sync }: { sync: CatalogSync }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
          Catalog sync
        </h2>
        <CatalogSyncBadge sync={sync} />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
          {sync.provider === 'spotify' ? (
            <Disc3 className="h-5 w-5 text-zinc-600 dark:text-zinc-400" strokeWidth={1.75} />
          ) : (
            <Youtube className="h-5 w-5 text-zinc-600 dark:text-zinc-400" strokeWidth={1.75} />
          )}
        </span>
        <div className="min-w-0">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">{formatProviderName(sync.provider)}</p>
          <p className="truncate text-xs text-stone-500 dark:text-stone-400">
            {sync.status === 'error' ? 'Last successful sync ' : 'Synced '}
            {formatSyncTime(sync.lastSyncedAt)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-stone-100 pt-4 text-sm dark:border-stone-800/80">
        <ListMusic className="h-3.5 w-3.5 text-stone-400" strokeWidth={1.75} />
        <span className="text-zinc-700 dark:text-zinc-300" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
          {sync.trackCount.toLocaleString()}
        </span>
        <span className="text-stone-500 dark:text-stone-400">tracks in catalog</span>
      </div>

      {sync.status === 'error' && sync.errorMessage && (
        <div className="mt-4 flex gap-2 rounded-md bg-red-50 p-3 text-xs text-red-800 dark:bg-red-950/30 dark:text-red-300">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          <p>{sync.errorMessage}</p>
        </div>
      )}
    </div>
  )
}
