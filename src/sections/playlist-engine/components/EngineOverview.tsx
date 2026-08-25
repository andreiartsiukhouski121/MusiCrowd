import { useMemo } from 'react'
import { AlertTriangle, Radio } from 'lucide-react'
import { EngineInstanceRow, EngineInstanceCard } from './EngineInstanceRow'
import type { EngineOverviewProps } from '@/../product/sections/playlist-engine/types'

export function EngineOverview({ instances, onSelectInstance }: EngineOverviewProps) {
  const attentionCount = useMemo(() => instances.filter((i) => i.catalogSync.status === 'error').length, [instances])

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div className="mb-6">
        <h1
          className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          Playlist Engine
        </h1>
        <div className="mt-2 h-0.5 w-10 bg-red-600" />
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
          {instances.length} instance{instances.length === 1 ? '' : 's'}
          {attentionCount > 0 && (
            <span className="ml-2 inline-flex items-center gap-1 font-medium text-red-700 dark:text-red-400">
              <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} />
              {attentionCount} catalog sync issue{attentionCount === 1 ? '' : 's'}
            </span>
          )}
        </p>
      </div>

      {/* Content */}
      {instances.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 px-6 py-16 text-center dark:border-stone-700">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
            <Radio className="h-5 w-5 text-zinc-400" strokeWidth={1.5} />
          </div>
          <p className="mb-1 font-medium text-zinc-900 dark:text-zinc-100">No instances yet</p>
          <p className="max-w-xs text-sm text-stone-500 dark:text-stone-400">
            Instances will appear here once a client sets one up in Client Panel.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
          {/* Desktop table */}
          <table className="hidden w-full text-left md:table">
            <thead>
              <tr className="border-b border-stone-200 text-xs font-medium uppercase tracking-wide text-stone-500 dark:border-stone-800 dark:text-stone-400">
                <th className="py-3 pl-4 pr-3 font-medium sm:pl-6">Instance</th>
                <th className="px-3 py-3 font-medium">Engine</th>
                <th className="px-3 py-3 font-medium">Catalog sync</th>
                <th className="px-3 py-3 font-medium">Queue</th>
              </tr>
            </thead>
            <tbody>
              {instances.map((instance) => (
                <EngineInstanceRow
                  key={instance.id}
                  instance={instance}
                  onView={() => onSelectInstance?.(instance.id)}
                />
              ))}
            </tbody>
          </table>

          {/* Mobile cards */}
          <div className="md:hidden">
            {instances.map((instance) => (
              <EngineInstanceCard
                key={instance.id}
                instance={instance}
                onView={() => onSelectInstance?.(instance.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
