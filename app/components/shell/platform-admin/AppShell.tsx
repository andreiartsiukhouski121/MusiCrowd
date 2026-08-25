'use client'

import { useState, type ReactNode } from 'react'
import { Menu, X } from 'lucide-react'
import { MainNav, type NavigationItem } from './MainNav'
import { UserMenu, type ShellUser } from './UserMenu'

export interface AppShellProps {
  children: ReactNode
  navigationItems: NavigationItem[]
  user?: ShellUser
  onNavigate?: (href: string) => void
  onLogout?: () => void
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <span className="text-lg font-bold tracking-tight" style={{ fontFamily: 'Playfair Display, serif' }}>
        <span className="text-zinc-900 dark:text-zinc-50">Music</span>
        <span className="text-red-600 dark:text-red-500">Crawd</span>
      </span>
      <span className="rounded-full border border-zinc-300 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        Admin
      </span>
    </div>
  )
}

export function AppShell({ children, navigationItems, user, onNavigate, onLogout }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const handleNavigate = (href: string) => {
    onNavigate?.(href)
    setMobileNavOpen(false)
  }

  return (
    <div
      className="flex h-screen w-full flex-col bg-stone-50 text-zinc-900 dark:bg-stone-950 dark:text-zinc-100"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-stone-200 bg-white px-4 dark:border-stone-800 dark:bg-stone-950 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation"
            className="-ml-1 rounded-md p-2 text-zinc-600 hover:bg-stone-100 lg:hidden dark:text-zinc-400 dark:hover:bg-stone-800"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <Logo />
        </div>

        {user && <UserMenu user={user} onLogout={onLogout} />}
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-white p-4 lg:flex dark:border-stone-800 dark:bg-stone-950">
          <MainNav items={navigationItems} onNavigate={handleNavigate} />
        </aside>

        {mobileNavOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setMobileNavOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute inset-y-0 left-0 flex w-72 max-w-[80%] flex-col border-r border-stone-200 bg-white p-4 shadow-xl dark:border-stone-800 dark:bg-stone-950">
              <div className="mb-4 flex items-center justify-between">
                <Logo />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation"
                  className="rounded-md p-2 text-zinc-500 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  <X className="h-5 w-5" strokeWidth={1.75} />
                </button>
              </div>
              <MainNav items={navigationItems} onNavigate={handleNavigate} />
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
