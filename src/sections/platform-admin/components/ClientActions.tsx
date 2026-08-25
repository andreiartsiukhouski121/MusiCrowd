import { useEffect, useRef, useState } from 'react'
import { MoreHorizontal, Pencil, Ban, RotateCcw, Trash2 } from 'lucide-react'
import type { AccountStatus } from '@/../product/sections/platform-admin/types'

interface ClientActionsProps {
  accountStatus: AccountStatus
  onEdit: () => void
  onSuspend: () => void
  onReactivate: () => void
  onDelete: () => void
}

export function ClientActions({ accountStatus, onEdit, onSuspend, onReactivate, onDelete }: ClientActionsProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const runAndClose = (action: () => void) => {
    setOpen(false)
    action()
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Client actions"
        className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-stone-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-stone-800 dark:hover:text-zinc-100"
      >
        <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-1 w-44 overflow-hidden rounded-lg border border-stone-200 bg-white py-1 shadow-lg dark:border-stone-800 dark:bg-stone-900"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => runAndClose(onEdit)}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-stone-50 dark:text-zinc-300 dark:hover:bg-stone-800"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
            Edit
          </button>

          {accountStatus === 'active' ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => runAndClose(onSuspend)}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-stone-50 dark:text-zinc-300 dark:hover:bg-stone-800"
            >
              <Ban className="h-3.5 w-3.5" strokeWidth={1.75} />
              Suspend
            </button>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => runAndClose(onReactivate)}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-stone-50 dark:text-zinc-300 dark:hover:bg-stone-800"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              Reactivate
            </button>
          )}

          <div className="my-1 h-px bg-stone-100 dark:bg-stone-800" />

          <button
            type="button"
            role="menuitem"
            onClick={() => runAndClose(onDelete)}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            Delete
          </button>
        </div>
      )}
    </div>
  )
}
