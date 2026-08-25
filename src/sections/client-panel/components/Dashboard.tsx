import { InstanceSwitcher } from './InstanceSwitcher'
import { InstanceStatusCard } from './InstanceStatusCard'
import { CurrentTrackCard } from './CurrentTrackCard'
import { AlertsList } from './AlertsList'
import type { DashboardProps } from '@/../product/sections/client-panel/types'

export function Dashboard({
  instances,
  selectedInstanceId,
  alerts,
  currentTrack,
  onSelectInstance,
  onDismissAlert,
}: DashboardProps) {
  const selectedInstance = instances.find((instance) => instance.id === selectedInstanceId) ?? instances[0]

  if (!selectedInstance) {
    return (
      <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
        <p className="text-sm text-stone-500 dark:text-stone-400">No instance selected.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Dashboard
          </h1>
          <div className="mt-2 h-0.5 w-10 bg-red-600" />
        </div>

        {instances.length > 1 && (
          <InstanceSwitcher
            instances={instances}
            selectedInstanceId={selectedInstance.id}
            onSelectInstance={onSelectInstance}
          />
        )}
      </div>

      {/* Status + now playing */}
      <div className="grid gap-4 sm:grid-cols-2">
        <InstanceStatusCard instance={selectedInstance} />
        <CurrentTrackCard track={currentTrack} isLive={selectedInstance.status === 'online'} />
      </div>

      {/* Alerts */}
      <div className="mt-6">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
          Alerts &amp; notices
        </h2>
        <AlertsList alerts={alerts} onDismiss={onDismissAlert} />
      </div>
    </div>
  )
}
