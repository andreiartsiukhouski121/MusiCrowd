import { useEffect, useState } from 'react'
import { Check, MapPin, Pencil, Radio, WifiOff } from 'lucide-react'
import type { Instance } from '@/../product/sections/client-panel/types'

interface InstanceDetailsCardProps {
  instance: Instance
  onUpdateInstanceDetails?: (instanceId: string, updates: { name?: string }) => void
}

export function InstanceDetailsCard({ instance, onUpdateInstanceDetails }: InstanceDetailsCardProps) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(instance.name)

  useEffect(() => {
    setName(instance.name)
    setEditing(false)
  }, [instance.id, instance.name])

  const handleSave = () => {
    const trimmed = name.trim()
    if (trimmed && trimmed !== instance.name) {
      onUpdateInstanceDetails?.(instance.id, { name: trimmed })
    }
    setEditing(false)
  }

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
        Instance details
      </h2>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs text-stone-500 dark:text-stone-400">Instance name</label>
          {editing ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                autoFocus
                className="w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-stone-800 dark:bg-stone-950 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={handleSave}
                className="shrink-0 rounded-md bg-zinc-900 px-3 py-2 text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                aria-label="Save instance name"
              >
                <Check className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-md border border-stone-200 px-3 py-2 dark:border-stone-800">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{instance.name}</span>
              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label="Edit instance name"
                className="rounded-md p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-zinc-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-zinc-300"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-stone-100 pt-4 text-sm text-stone-500 dark:border-stone-800 dark:text-stone-400">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
            {instance.city}
          </span>
          <span className="flex items-center gap-1.5">
            {instance.status === 'online' ? (
              <Radio className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" strokeWidth={1.75} />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-red-500" strokeWidth={1.75} />
            )}
            {instance.status === 'online' ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>
    </div>
  )
}
