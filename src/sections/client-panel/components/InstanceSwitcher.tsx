import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Radio, WifiOff } from 'lucide-react'
import type { Instance } from '@/../product/sections/client-panel/types'

interface InstanceSwitcherProps {
  instances: Instance[]
  selectedInstanceId: string
  onSelectInstance?: (instanceId: string) => void
}

export function InstanceSwitcher({ instances, selectedInstanceId, onSelectInstance }: InstanceSwitcherProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const selected = instances.find((instance) => instance.id === selectedInstanceId) ?? instances[0]

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  if (!selected) return null

  return (
    <div ref={containerRef} className="relative w-full sm:w-64">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-2.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-left transition-colors hover:border-stone-300 dark:border-stone-800 dark:bg-stone-950 dark:hover:border-stone-700"
      >
        {selected.status === 'online' ? (
          <Radio className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" strokeWidth={1.75} />
        ) : (
          <WifiOff className="h-3.5 w-3.5 shrink-0 text-red-500" strokeWidth={1.75} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{selected.name}</span>
          <span className="block truncate text-xs text-stone-500 dark:text-stone-400">{selected.city}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-stone-400 transition-transform ${open ? 'rotate-180' : ''}`}
          strokeWidth={1.75}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-20 mt-1.5 overflow-hidden rounded-lg border border-stone-200 bg-white py-1 shadow-lg dark:border-stone-800 dark:bg-stone-950">
          {instances.map((instance) => (
            <button
              key={instance.id}
              type="button"
              onClick={() => {
                onSelectInstance?.(instance.id)
                setOpen(false)
              }}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors ${
                instance.id === selected.id
                  ? 'bg-stone-100 dark:bg-stone-800'
                  : 'hover:bg-stone-50 dark:hover:bg-stone-900'
              }`}
            >
              {instance.status === 'online' ? (
                <Radio className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" strokeWidth={1.75} />
              ) : (
                <WifiOff className="h-3.5 w-3.5 shrink-0 text-red-500" strokeWidth={1.75} />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-zinc-900 dark:text-zinc-100">{instance.name}</span>
                <span className="block truncate text-xs text-stone-500 dark:text-stone-400">{instance.city}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
