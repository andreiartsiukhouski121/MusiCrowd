import { AlertOctagon, AlertTriangle, Info, ShieldCheck, X } from 'lucide-react'
import type { Alert, AlertSeverity } from '@/../product/sections/client-panel/types'

interface AlertsListProps {
  alerts: Alert[]
  onDismiss?: (alertId: string) => void
}

const SEVERITY_ICON: Record<AlertSeverity, typeof Info> = {
  critical: AlertOctagon,
  warning: AlertTriangle,
  info: Info,
}

function formatAlertDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function AlertsList({ alerts, onDismiss }: AlertsListProps) {
  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 px-6 py-10 text-center dark:border-stone-700">
        <ShieldCheck className="mb-2 h-5 w-5 text-zinc-400" strokeWidth={1.5} />
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">No alerts</p>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Everything looks good for this instance.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
      {alerts.map((alert) => {
        const Icon = SEVERITY_ICON[alert.severity]
        const isUrgent = alert.severity !== 'info'
        return (
          <div
            key={alert.id}
            className="flex items-start gap-3 border-b border-stone-100 p-4 last:border-0 dark:border-stone-800/80"
          >
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                isUrgent ? 'text-red-600 dark:text-red-500' : 'text-zinc-400 dark:text-zinc-500'
              }`}
              strokeWidth={1.75}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{alert.message}</p>
              <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">{formatAlertDate(alert.createdAt)}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss?.(alert.id)}
              aria-label="Dismiss alert"
              className="shrink-0 rounded-md p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-zinc-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-zinc-300"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
