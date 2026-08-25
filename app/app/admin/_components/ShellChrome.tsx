'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useTransition, type ReactNode } from 'react'
import { AppShell, type NavigationItem, type ShellUser } from '@/components/shell/platform-admin'

interface ShellChromeProps {
  navItems: { label: string; href: string }[]
  user: ShellUser
  logoutAction: () => Promise<void>
  children: ReactNode
}

export function ShellChrome({ navItems, user, logoutAction, children }: ShellChromeProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [, startTransition] = useTransition()

  const items: NavigationItem[] = navItems.map((item) => ({
    ...item,
    isActive: pathname === item.href || pathname.startsWith(`${item.href}/`),
  }))

  return (
    <AppShell
      navigationItems={items}
      user={user}
      onNavigate={(href) => router.push(href)}
      onLogout={() => startTransition(() => { void logoutAction() })}
    >
      {children}
    </AppShell>
  )
}
