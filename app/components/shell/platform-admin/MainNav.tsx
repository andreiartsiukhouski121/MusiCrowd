'use client'

import {
  Circle,
  Building2,
  Radio,
  BarChart3,
  CreditCard,
  Settings,
  Music,
  type LucideIcon,
} from 'lucide-react'

export interface NavigationItem {
  label: string
  href: string
  isActive?: boolean
}

interface MainNavProps {
  items: NavigationItem[]
  onNavigate?: (href: string) => void
  className?: string
}

const ICONS_BY_HREF: Record<string, LucideIcon> = {
  '/admin/clients': Building2,
  '/admin/instances': Radio,
  '/admin/playlist-engine': Music,
  '/admin/analytics': BarChart3,
  '/admin/billing': CreditCard,
  '/admin/settings': Settings,
}

export function MainNav({ items, onNavigate, className }: MainNavProps) {
  return (
    <nav className={className}>
      <ul className="space-y-1">
        {items.map((item) => {
          const Icon = ICONS_BY_HREF[item.href] ?? Circle
          return (
            <li key={item.href}>
              <button
                type="button"
                onClick={() => onNavigate?.(item.href)}
                aria-current={item.isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-left text-sm font-medium transition-colors ${
                  item.isActive
                    ? 'border-red-600 bg-red-50 text-red-700 dark:border-red-500 dark:bg-red-950/40 dark:text-red-400'
                    : 'border-transparent text-zinc-600 hover:bg-stone-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-stone-800 dark:hover:text-zinc-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    item.isActive ? 'text-red-600 dark:text-red-500' : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                  strokeWidth={1.75}
                />
                {item.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
