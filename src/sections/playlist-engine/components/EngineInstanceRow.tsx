import { AlertTriangle, CheckCircle2, Moon, Radio, RefreshCw, Router, WifiOff } from 'lucide-react'
import type { CatalogSync, EngineInstance, EngineStatus } from '@/../product/sections/playlist-engine/types'

interface EngineInstanceRowInteractions {
  instance: EngineInstance
  onView: () => void
}

function formatSyncTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export function EngineStatusBadge({ status }: { status: EngineStatus }) {
  if (status === 'active') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-stone-800 dark:text-zinc-400">
        <Radio className="h-3 w-3" strokeWidth={2} />
        Active
      </span>
    )
  }
  if (status === 'idle') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-500 dark:bg-stone-800 dark:text-stone-400">
        <Moon className="h-3 w-3" strokeWidth={2} />
        Idle
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-400">
      <WifiOff className="h-3 w-3" strokeWidth={2} />
      Offline
    </span>
  )
}

export function CatalogSyncBadge({ sync }: { sync: CatalogSync }) {
  if (sync.status === 'synced') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-stone-800 dark:text-zinc-400">
        <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
        Synced
      </span>
    )
  }
  if (sync.status === 'syncing') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-stone-800 dark:text-zinc-400">
        <RefreshCw className="h-3 w-3 animate-spin" strokeWidth={2} />
        Syncing
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-400">
      <AlertTriangle className="h-3 w-3" strokeWidth={2} />
      Sync error
    </span>
  )
}

/** Desktop table row */
export function EngineInstanceRow({ instance, onView }: EngineInstanceRowInteractions) {
  return (
    <tr className="border-b border-stone-100 last:border-0 hover:bg-stone-50/80 dark:border-stone-800/80 dark:hover:bg-stone-900/50">
      <td className="py-3 pl-4 pr-3 sm:pl-6">
        <button type="button" onClick={onView} className="group flex items-center gap-3 text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
            <Router className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium text-zinc-900 group-hover:text-red-700 group-hover:underline dark:text-zinc-100 dark:group-hover:text-red-400">
              {instance.name}
            </span>
            <span className="block truncate text-xs text-stone-500 dark:text-stone-400">
              {instance.clientName} · {instance.city}
            </span>
          </span>
        </button>
      </td>
      <td className="whitespace-nowrap px-3 py-3">
        <EngineStatusBadge status={instance.engineStatus} />
      </td>
      <td className="whitespace-nowrap px-3 py-3">
        <div>
          <CatalogSyncBadge sync={instance.catalogSync} />
          <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">
            {instance.catalogSync.status === 'error' ? 'Last ok: ' : 'Synced '}
            {formatSyncTime(instance.catalogSync.lastSyncedAt)}
          </p>
        </div>
      </td>
      <td
        className="whitespace-nowrap px-3 py-3 text-sm text-zinc-700 dark:text-zinc-300"
        style={{ fontFamily: 'IBM Plex Mono, monospace' }}
      >
        {instance.queueSize}
      </td>
    </tr>
  )
}

/** Mobile stacked card, shown below the `md` breakpoint */
export function EngineInstanceCard({ instance, onView }: EngineInstanceRowInteractions) {
  return (
    <button
      type="button"
      onClick={onView}
      className="flex w-full items-start justify-between gap-3 border-b border-stone-100 p-4 text-left last:border-0 dark:border-stone-800/80"
    >
      <span className="flex min-w-0 flex-1 items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
          <Router className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-zinc-900 dark:text-zinc-100">{instance.name}</span>
          <span className="block truncate text-xs text-stone-500 dark:text-stone-400">
            {instance.clientName} · {instance.city}
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-1.5">
            <EngineStatusBadge status={instance.engineStatus} />
            <CatalogSyncBadge sync={instance.catalogSync} />
            <span
              className="text-xs text-stone-500 dark:text-stone-400"
              style={{ fontFamily: 'IBM Plex Mono, monospace' }}
            >
              {instance.queueSize} queued
            </span>
          </span>
        </span>
      </span>
    </button>
  )
}
