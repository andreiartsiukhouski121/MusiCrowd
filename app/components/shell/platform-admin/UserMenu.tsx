'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronDown, LogOut } from 'lucide-react'

export interface ShellUser {
  name: string
  avatarUrl?: string
}

interface UserMenuProps {
  user: ShellUser
  onLogout?: () => void
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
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

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-stone-100 dark:hover:bg-stone-800"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-900 text-xs font-semibold text-stone-50 dark:bg-zinc-100 dark:text-zinc-900">
          {user.avatarUrl ? (
            <Image src={user.avatarUrl} alt={user.name} width={32} height={32} className="h-full w-full object-cover" />
          ) : (
            initials
          )}
        </span>
        <span className="hidden text-sm font-medium text-zinc-800 sm:block dark:text-zinc-200">
          {user.name}
        </span>
        <ChevronDown
          className={`hidden h-3.5 w-3.5 text-zinc-400 transition-transform sm:block ${open ? 'rotate-180' : ''}`}
          strokeWidth={1.75}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-lg border border-stone-200 bg-white shadow-lg dark:border-stone-800 dark:bg-stone-900"
        >
          <div className="border-b border-stone-100 px-3 py-2.5 dark:border-stone-800">
            <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{user.name}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onLogout?.()
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-stone-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-stone-800 dark:hover:text-red-400"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
            Log out
          </button>
        </div>
      )}
    </div>
  )
}
