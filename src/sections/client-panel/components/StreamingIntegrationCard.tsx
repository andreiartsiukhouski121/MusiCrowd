import { useEffect, useState } from 'react'
import { Disc3, Music2, Unlink } from 'lucide-react'
import type { StreamingConnection, StreamingProvider } from '@/../product/sections/client-panel/types'

interface StreamingIntegrationCardProps {
  connection: StreamingConnection
  onConnectStreaming?: (provider: StreamingProvider) => void
  onDisconnectStreaming?: () => void
  onUpdateConnectedCatalogs?: (catalogIds: string[]) => void
}

const PROVIDER_LABEL: Record<StreamingProvider, string> = {
  spotify: 'Spotify',
  youtube_music: 'YouTube Music',
}

export function StreamingIntegrationCard({
  connection,
  onConnectStreaming,
  onDisconnectStreaming,
  onUpdateConnectedCatalogs,
}: StreamingIntegrationCardProps) {
  const [selectedCatalogIds, setSelectedCatalogIds] = useState(connection.connectedCatalogs.map((c) => c.id))

  useEffect(() => {
    setSelectedCatalogIds(connection.connectedCatalogs.map((c) => c.id))
  }, [connection.connectedCatalogs])

  const toggleCatalog = (catalogId: string) => {
    const next = selectedCatalogIds.includes(catalogId)
      ? selectedCatalogIds.filter((id) => id !== catalogId)
      : [...selectedCatalogIds, catalogId]
    setSelectedCatalogIds(next)
    onUpdateConnectedCatalogs?.(next)
  }

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
        Streaming integration
      </h2>

      {connection.connected ? (
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
                <Music2 className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {PROVIDER_LABEL[connection.provider]}
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">{connection.accountEmail}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDisconnectStreaming?.()}
              className="flex shrink-0 items-center gap-1.5 rounded-md border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-red-300 hover:text-red-600 dark:border-stone-800 dark:text-stone-400 dark:hover:border-red-800 dark:hover:text-red-400"
            >
              <Unlink className="h-3.5 w-3.5" strokeWidth={1.75} />
              Disconnect
            </button>
          </div>

          <div className="mt-4 border-t border-stone-100 pt-4 dark:border-stone-800">
            <p className="mb-2 text-xs text-stone-500 dark:text-stone-400">Catalogs feeding the engine</p>
            <div className="space-y-2">
              {connection.connectedCatalogs.map((catalog) => {
                const checked = selectedCatalogIds.includes(catalog.id)
                return (
                  <label
                    key={catalog.id}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-stone-200 px-3 py-2 dark:border-stone-800"
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCatalog(catalog.id)}
                        className="h-4 w-4 accent-zinc-900 dark:accent-zinc-100"
                      />
                      <span className="text-sm text-zinc-800 dark:text-zinc-200">{catalog.name}</span>
                    </span>
                    <span
                      className="text-xs text-stone-400 dark:text-stone-500"
                      style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                    >
                      {catalog.trackCount.toLocaleString()} tracks
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-stone-300 px-6 py-8 text-center dark:border-stone-700">
          <Disc3 className="h-6 w-6 text-stone-400 dark:text-stone-500" strokeWidth={1.5} />
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">No streaming account connected</p>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Connect a provider to feed catalogs into the recommendation engine.
            </p>
          </div>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            {(Object.keys(PROVIDER_LABEL) as StreamingProvider[]).map((provider) => (
              <button
                key={provider}
                type="button"
                onClick={() => onConnectStreaming?.(provider)}
                className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                Connect {PROVIDER_LABEL[provider]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
