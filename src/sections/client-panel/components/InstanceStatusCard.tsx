import { MapPin, Radar } from 'lucide-react'
import type { Instance } from '@/../product/sections/client-panel/types'

interface InstanceStatusCardProps {
  instance: Instance
}

export function InstanceStatusCard({ instance }: InstanceStatusCardProps) {
  const isOnline = instance.status === 'online'

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
          Instance status
        </h3>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            isOnline
              ? 'bg-stone-100 text-zinc-600 dark:bg-stone-800 dark:text-zinc-400'
              : 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
          }`}
        >
          {!isOnline && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
          {isOnline ? 'Online' : 'Offline'}
        </span>
      </div>

      <div className="mt-4 flex items-end gap-1.5">
        <span
          className="text-3xl font-bold text-zinc-900 dark:text-zinc-50"
          style={{ fontFamily: 'IBM Plex Mono, monospace' }}
        >
          {instance.activeSessions}
        </span>
        <span className="pb-1 text-sm text-stone-500 dark:text-stone-400">
          active session{instance.activeSessions === 1 ? '' : 's'}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-4 border-t border-stone-100 pt-4 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
          {instance.city}
        </span>
        <span className="flex items-center gap-1.5">
          <Radar className="h-3.5 w-3.5" strokeWidth={1.75} />
          {instance.geofenceRadiusMeters}m geofence
        </span>
      </div>
    </div>
  )
}
